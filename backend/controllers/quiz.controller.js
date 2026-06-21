const db = require('../config/db');
const { getRemainingSeconds, isTimerExpired } = require('../services/timer.service');

// Helper: group options by question_id from a flat options array
const groupOptions = (questions, options) => {
  const map = {};
  for (const q of questions) map[q.id] = { ...q, options: [] };
  for (const o of options) {
    if (map[o.question_id]) map[o.question_id].options.push(o);
  }
  return Object.values(map);
};

// Helper: check and award achievements
const checkAchievements = async (userId) => {
  try {
    const [qcRows] = await db.query(
      "SELECT COUNT(*) as quiz_count FROM quiz_attempts WHERE user_id = ? AND status IN ('submitted','timed_out')",
      [userId]
    );
    const quiz_count = qcRows[0].quiz_count;

    const [spRows] = await db.query('SELECT streak_days FROM user_profiles WHERE user_id = ?', [userId]);
    const streak_days = spRows[0] ? spRows[0].streak_days : 0;

    const [pfRows] = await db.query(
      "SELECT COUNT(*) as cnt FROM quiz_attempts WHERE user_id = ? AND percentage >= 100 AND status = 'submitted'",
      [userId]
    );
    const perfect_cnt = pfRows[0].cnt;

    const [hpRows] = await db.query(
      `SELECT COUNT(*) as cnt FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       WHERE qa.user_id = ? AND qa.passed = 1 AND q.difficulty = 'hard'`,
      [userId]
    );
    const hard_cnt = hpRows[0].cnt;

    const [allAchievements] = await db.query('SELECT * FROM achievements');
    const [earned] = await db.query('SELECT achievement_id FROM user_achievements WHERE user_id = ?', [userId]);
    const earnedIds = new Set(earned.map(e => e.achievement_id));

    const toAward = [];
    for (const ach of allAchievements) {
      if (earnedIds.has(ach.id)) continue;
      let shouldAward = false;
      switch (ach.criteria_type) {
        case 'first_quiz':   shouldAward = quiz_count >= 1; break;
        case 'quiz_count':   shouldAward = quiz_count >= ach.criteria_value; break;
        case 'perfect_score': shouldAward = perfect_cnt >= 1; break;
        case 'streak':       shouldAward = (streak_days || 0) >= ach.criteria_value; break;
        case 'pass_hard':    shouldAward = hard_cnt >= 1; break;
      }
      if (shouldAward) toAward.push(ach);
    }

    for (const ach of toAward) {
      await db.query('INSERT OR IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, ?)', [userId, ach.id]);
      await db.query(
        `INSERT INTO notifications (user_id, title, message, type, related_achievement_id)
         VALUES (?, ?, ?, 'achievement', ?)`,
        [userId, `🏆 Achievement Unlocked: ${ach.name}`, ach.description, ach.id]
      );
    }

    return toAward;
  } catch (err) {
    console.error('Achievement check error:', err);
    return [];
  }
};

// GET /api/quiz — list quizzes
const listQuizzes = async (req, res) => {
  try {
    const { subject_id, topic_id, difficulty, life_stage_id, search, page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = 'q.is_active = 1';
    const condParams = [];

    if (subject_id)    { conditions += ' AND q.subject_id = ?';    condParams.push(subject_id); }
    if (topic_id)      { conditions += ' AND q.topic_id = ?';       condParams.push(topic_id); }
    if (difficulty)    { conditions += ' AND q.difficulty = ?';     condParams.push(difficulty); }
    if (life_stage_id) { conditions += ' AND q.life_stage_id = ?';  condParams.push(life_stage_id); }
    if (search)        { conditions += ' AND q.title LIKE ?';       condParams.push(`%${search}%`); }

    const countQuery = `SELECT COUNT(*) as total FROM quizzes q WHERE ${conditions}`;
    const [countRows] = await db.query(countQuery, condParams);
    const total = countRows[0].total;

    const listQuery = `
      SELECT q.*, sub.name as subject_name, sub.icon as subject_icon, sub.color as subject_color,
             ls.name as stage_name, g.name as grade_name,
             (SELECT COUNT(*) FROM quiz_questions WHERE quiz_id = q.id) as question_count,
             (SELECT COUNT(*) FROM quiz_attempts WHERE quiz_id = q.id AND user_id = ? AND status IN ('submitted','timed_out')) as user_attempts
      FROM quizzes q
      LEFT JOIN subjects sub ON q.subject_id = sub.id
      LEFT JOIN life_stages ls ON q.life_stage_id = ls.id
      LEFT JOIN grades g ON q.grade_id = g.id
      WHERE ${conditions}
      ORDER BY q.created_at DESC LIMIT ? OFFSET ?`;

    const listParams = [req.user.id, ...condParams, parseInt(limit), offset];
    const [quizzes] = await db.query(listQuery, listParams);

    res.json({ success: true, quizzes, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch quizzes.' });
  }
};

// GET /api/quiz/:id
const getQuiz = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT q.*, sub.name as subject_name, sub.icon as subject_icon, sub.color as subject_color,
              ls.name as stage_name, g.name as grade_name,
              (SELECT COUNT(*) FROM quiz_questions WHERE quiz_id = q.id) as question_count,
              (SELECT COUNT(*) FROM quiz_attempts WHERE quiz_id = q.id AND user_id = ?) as user_attempts
       FROM quizzes q
       LEFT JOIN subjects sub ON q.subject_id = sub.id
       LEFT JOIN life_stages ls ON q.life_stage_id = ls.id
       LEFT JOIN grades g ON q.grade_id = g.id
       WHERE q.id = ? AND q.is_active = 1`,
      [req.user.id, req.params.id]
    );

    if (!rows.length) return res.status(404).json({ success: false, message: 'Quiz not found.' });
    const quiz = rows[0];

    if (quiz.max_attempts > 0 && quiz.user_attempts >= quiz.max_attempts) {
      return res.json({ success: true, quiz, can_attempt: false, reason: 'Maximum attempts reached.' });
    }

    const [inProgress] = await db.query(
      "SELECT id FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND status = 'in_progress'",
      [req.user.id, req.params.id]
    );

    res.json({ success: true, quiz, can_attempt: true, in_progress_attempt: inProgress[0] || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch quiz.' });
  }
};

// Helper: fetch questions + options for a quiz (no is_correct exposed)
const fetchQuestionsForQuiz = async (quizId, includeCorrect = false) => {
  const [questions] = await db.query(
    `SELECT q.id, q.question_text, q.question_type, q.difficulty, q.image_url,
            qq.marks, qq.sort_order
     FROM quiz_questions qq
     JOIN questions q ON qq.question_id = q.id
     WHERE qq.quiz_id = ?
     ORDER BY qq.sort_order`,
    [quizId]
  );

  if (!questions.length) return [];

  const qIds = questions.map(q => q.id);
  const placeholders = qIds.map(() => '?').join(',');

  const optFields = includeCorrect
    ? 'id, question_id, option_text, is_correct, sort_order'
    : 'id, question_id, option_text, sort_order';

  const [options] = await db.query(
    `SELECT ${optFields} FROM options WHERE question_id IN (${placeholders}) ORDER BY sort_order`,
    qIds
  );

  return groupOptions(questions, options);
};

// POST /api/quiz/:id/start
const startQuiz = async (req, res) => {
  const quizId = req.params.id;
  const userId = req.user.id;

  try {
    const [quizRows] = await db.query('SELECT * FROM quizzes WHERE id = ? AND is_active = 1', [quizId]);
    if (!quizRows.length) return res.status(404).json({ success: false, message: 'Quiz not found.' });
    const quiz = quizRows[0];

    // Check for existing in-progress attempt
    const [existing] = await db.query(
      "SELECT * FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND status = 'in_progress'",
      [userId, quizId]
    );

    if (existing.length > 0) {
      const attempt = existing[0];
      if (isTimerExpired(attempt.start_time, quiz.duration_seconds)) {
        await db.query(
          "UPDATE quiz_attempts SET status = 'timed_out', end_time = CURRENT_TIMESTAMP WHERE id = ?",
          [attempt.id]
        );
      } else {
        const remaining = getRemainingSeconds(attempt.start_time, quiz.duration_seconds);
        const formattedQs = await fetchQuestionsForQuiz(quizId, false);
        return res.json({
          success: true,
          attempt_id: attempt.id,
          remaining_seconds: Math.max(0, remaining),
          questions: formattedQs,
          quiz_title: quiz.title,
          quiz: { duration_seconds: quiz.duration_seconds, negative_marking: quiz.negative_marking, negative_marks_per_wrong: quiz.negative_marks_per_wrong }
        });
      }
    }

    // Check attempts limit
    const [acRows] = await db.query(
      "SELECT COUNT(*) as attempt_count FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND status IN ('submitted','timed_out')",
      [userId, quizId]
    );
    if (quiz.max_attempts > 0 && acRows[0].attempt_count >= quiz.max_attempts) {
      return res.status(403).json({ success: false, message: 'Maximum attempts reached for this quiz.' });
    }

    // Create new attempt
    const [result] = await db.query(
      'INSERT INTO quiz_attempts (user_id, quiz_id, total_marks, status, start_time) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)',
      [userId, quizId, quiz.total_marks, 'in_progress']
    );
    const attemptId = result.insertId;

    const formattedQs = await fetchQuestionsForQuiz(quizId, false);

    res.status(201).json({
      success: true,
      attempt_id: attemptId,
      remaining_seconds: quiz.duration_seconds,
      questions: formattedQs,
      quiz_title: quiz.title,
      quiz: { duration_seconds: quiz.duration_seconds, negative_marking: quiz.negative_marking, negative_marks_per_wrong: quiz.negative_marks_per_wrong }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to start quiz.' });
  }
};

// POST /api/quiz/:id/submit
const submitQuiz = async (req, res) => {
  const quizId = req.params.id;
  const userId = req.user.id;
  const { attempt_id, answers } = req.body;

  try {
    const [attemptRows] = await db.query(
      "SELECT * FROM quiz_attempts WHERE id = ? AND user_id = ? AND status = 'in_progress'",
      [attempt_id, userId]
    );
    if (!attemptRows.length) {
      return res.status(400).json({ success: false, message: 'No active attempt found or already submitted.' });
    }
    const attempt = attemptRows[0];

    const [quizRows] = await db.query('SELECT * FROM quizzes WHERE id = ?', [quizId]);
    const quiz = quizRows[0];

    const timedOut = isTimerExpired(attempt.start_time, quiz.duration_seconds);
    const status = timedOut ? 'timed_out' : 'submitted';

    // Fetch questions with correct answers (server-side)
    const quizQuestions = await fetchQuestionsForQuiz(quizId, true);

    const answersMap = {};
    if (Array.isArray(answers)) {
      for (const a of answers) answersMap[a.question_id] = a;
    }

    let totalScore = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    const answerRecords = [];

    for (const qq of quizQuestions) {
      const correctOpt = qq.options.find(o => o.is_correct);
      const userAnswer = answersMap[qq.id];

      let isCorrect = false;
      let marksEarned = 0;
      let selectedOptionId = null;
      let fillBlankAnswer = null;

      if (!userAnswer || (!userAnswer.selected_option_id && !userAnswer.fill_blank_answer)) {
        skippedCount++;
      } else if (qq.question_type === 'fill_blank') {
        fillBlankAnswer = userAnswer.fill_blank_answer;
        if (correctOpt && fillBlankAnswer &&
            fillBlankAnswer.trim().toLowerCase() === correctOpt.option_text.trim().toLowerCase()) {
          isCorrect = true;
          marksEarned = parseFloat(qq.marks);
          correctCount++;
        } else {
          wrongCount++;
          if (quiz.negative_marking) marksEarned = -parseFloat(quiz.negative_marks_per_wrong || 0);
        }
      } else {
        selectedOptionId = userAnswer.selected_option_id;
        const selectedOpt = qq.options.find(o => o.id === selectedOptionId);
        if (selectedOpt && selectedOpt.is_correct) {
          isCorrect = true;
          marksEarned = parseFloat(qq.marks);
          correctCount++;
        } else {
          wrongCount++;
          if (quiz.negative_marking) marksEarned = -parseFloat(quiz.negative_marks_per_wrong || 0);
        }
      }

      totalScore += marksEarned;
      answerRecords.push([attempt_id, qq.id, selectedOptionId, fillBlankAnswer, isCorrect ? 1 : 0, marksEarned]);
    }

    totalScore = Math.max(0, totalScore);
    const percentage = quiz.total_marks > 0 ? (totalScore / quiz.total_marks) * 100 : 0;
    const passed = percentage >= quiz.pass_percentage;

    // Save answers individually (SQLite doesn't support bulk VALUES ?)
    for (const rec of answerRecords) {
      await db.query(
        'INSERT OR IGNORE INTO attempt_answers (attempt_id, question_id, selected_option_id, fill_blank_answer, is_correct, marks_earned) VALUES (?, ?, ?, ?, ?, ?)',
        rec
      );
    }

    // Update attempt
    await db.query(
      `UPDATE quiz_attempts SET
        end_time = CURRENT_TIMESTAMP, score = ?, percentage = ?, status = ?,
        passed = ?, correct_count = ?, wrong_count = ?, skipped_count = ?
       WHERE id = ?`,
      [totalScore, percentage, status, passed ? 1 : 0, correctCount, wrongCount, skippedCount, attempt_id]
    );

    // Update user profile stats
    await db.query(
      `UPDATE user_profiles SET
        total_quizzes_taken = total_quizzes_taken + 1,
        total_score_earned = total_score_earned + ?
       WHERE user_id = ?`,
      [totalScore, userId]
    );

    // Upsert leaderboard (SQLite compatible)
    await db.query(
      `INSERT INTO leaderboard (quiz_id, user_id, best_score, best_percentage, attempt_id)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(quiz_id, user_id) DO UPDATE SET
         best_score = MAX(best_score, excluded.best_score),
         best_percentage = MAX(best_percentage, excluded.best_percentage),
         attempt_id = CASE WHEN excluded.best_score > best_score THEN excluded.attempt_id ELSE attempt_id END`,
      [quizId, userId, totalScore, percentage, attempt_id]
    );

    // Send result notification
    await db.query(
      `INSERT INTO notifications (user_id, title, message, type, related_quiz_id) VALUES (?, ?, ?, 'result', ?)`,
      [userId, `Quiz Result: ${quiz.title}`, `You scored ${totalScore.toFixed(1)} / ${quiz.total_marks} (${percentage.toFixed(1)}%) — ${passed ? '✅ Passed!' : '❌ Not Passed'}`, quizId]
    );

    const newAchievements = await checkAchievements(userId);

    // Return detailed results with correct answers
    const [detailedQs] = await db.query(
      `SELECT q.id, q.question_text, q.question_type, q.explanation, q.difficulty,
              aa.selected_option_id, aa.fill_blank_answer, aa.is_correct, aa.marks_earned
       FROM quiz_questions qq
       JOIN questions q ON qq.question_id = q.id
       LEFT JOIN attempt_answers aa ON aa.question_id = q.id AND aa.attempt_id = ?
       WHERE qq.quiz_id = ?
       ORDER BY qq.sort_order`,
      [attempt_id, quizId]
    );

    const qIds = detailedQs.map(q => q.id);
    let detailedOptions = [];
    if (qIds.length) {
      const ph = qIds.map(() => '?').join(',');
      const [opts] = await db.query(
        `SELECT id, question_id, option_text, is_correct, sort_order FROM options WHERE question_id IN (${ph}) ORDER BY sort_order`,
        qIds
      );
      detailedOptions = opts;
    }

    const formattedResults = detailedQs.map(q => ({
      ...q,
      options: detailedOptions.filter(o => o.question_id === q.id)
    }));

    res.json({
      success: true,
      result: {
        attempt_id, quiz_id: quizId,
        score: totalScore, total_marks: quiz.total_marks,
        percentage: parseFloat(percentage.toFixed(2)),
        passed, status,
        correct_count: correctCount, wrong_count: wrongCount, skipped_count: skippedCount,
        pass_percentage: quiz.pass_percentage,
        timed_out: timedOut
      },
      questions: formattedResults,
      new_achievements: newAchievements
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to submit quiz.' });
  }
};

module.exports = { listQuizzes, getQuiz, startQuiz, submitQuiz };
