const db = require('../config/db');
const multer = require('multer');
const { parse } = require('csv-parse/sync');
const path = require('path');
const fs = require('fs');

// Multer config for CSV upload
const upload = multer({
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || path.extname(file.originalname).toLowerCase() === '.csv') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files allowed'));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }
});

// ─── QUESTIONS ────────────────────────────────────────────────

const getQuestions = async (req, res) => {
  try {
    const { subject_id, topic_id, difficulty, type, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = '1=1';
    const params = [];
    if (subject_id) { conditions += ' AND q.subject_id = ?'; params.push(subject_id); }
    if (topic_id)   { conditions += ' AND q.topic_id = ?';   params.push(topic_id); }
    if (difficulty) { conditions += ' AND q.difficulty = ?'; params.push(difficulty); }
    if (type)       { conditions += ' AND q.question_type = ?'; params.push(type); }
    if (search)     { conditions += ' AND q.question_text LIKE ?'; params.push(`%${search}%`); }

    const [countRows] = await db.query(`SELECT COUNT(*) as total FROM questions q WHERE ${conditions}`, params);
    const total = countRows[0].total;

    const [questions] = await db.query(
      `SELECT q.*, sub.name as subject_name, t.name as topic_name,
             (SELECT COUNT(*) FROM options WHERE question_id = q.id) as option_count
       FROM questions q
       LEFT JOIN subjects sub ON q.subject_id = sub.id
       LEFT JOIN topics t ON q.topic_id = t.id
       WHERE ${conditions}
       ORDER BY q.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({ success: true, questions, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch questions.' });
  }
};

const getQuestion = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT q.*, sub.name as subject_name, t.name as topic_name
       FROM questions q
       LEFT JOIN subjects sub ON q.subject_id = sub.id
       LEFT JOIN topics t ON q.topic_id = t.id
       WHERE q.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Question not found.' });
    const [options] = await db.query('SELECT * FROM options WHERE question_id = ? ORDER BY sort_order', [req.params.id]);
    res.json({ success: true, question: rows[0], options });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch question.' });
  }
};

const createQuestion = async (req, res) => {
  const { topic_id, subject_id, question_text, question_type, difficulty, explanation, options } = req.body;
  if (!topic_id || !subject_id || !question_text || !options || !Array.isArray(options)) {
    return res.status(400).json({ success: false, message: 'topic_id, subject_id, question_text, and options are required.' });
  }
  const correctCount = options.filter(o => o.is_correct).length;
  if (question_type !== 'fill_blank' && correctCount !== 1) {
    return res.status(400).json({ success: false, message: 'Exactly one correct option required.' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [topic_id, subject_id, question_text, question_type || 'mcq', difficulty || 'medium', explanation || null, req.user.id]
    );
    const questionId = result.insertId;
    for (let i = 0; i < options.length; i++) {
      const o = options[i];
      await db.query(
        'INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES (?, ?, ?, ?)',
        [questionId, o.text, o.is_correct ? 1 : 0, i]
      );
    }
    res.status(201).json({ success: true, message: 'Question created.', question_id: questionId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to create question.' });
  }
};

const updateQuestion = async (req, res) => {
  const { question_text, question_type, difficulty, explanation, options } = req.body;
  try {
    await db.query(
      'UPDATE questions SET question_text = ?, question_type = ?, difficulty = ?, explanation = ? WHERE id = ?',
      [question_text, question_type, difficulty, explanation, req.params.id]
    );
    if (Array.isArray(options)) {
      await db.query('DELETE FROM options WHERE question_id = ?', [req.params.id]);
      for (let i = 0; i < options.length; i++) {
        const o = options[i];
        await db.query(
          'INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES (?, ?, ?, ?)',
          [req.params.id, o.text, o.is_correct ? 1 : 0, i]
        );
      }
    }
    res.json({ success: true, message: 'Question updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update question.' });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    await db.query('DELETE FROM questions WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Question deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete question.' });
  }
};

const bulkUploadQuestions = async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'CSV file required.' });
  try {
    const content = fs.readFileSync(req.file.path, 'utf8');
    const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });
    fs.unlinkSync(req.file.path);

    let inserted = 0;
    const errors = [];

    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      try {
        const [qResult] = await db.query(
          'INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [r.topic_id, r.subject_id, r.question_text, r.question_type || 'mcq', r.difficulty || 'medium', r.explanation || null, req.user.id]
        );
        const qId = qResult.insertId;
        const correctIdx = parseInt(r.correct_option || 1);
        const optTexts = [r.option1, r.option2, r.option3, r.option4].filter(Boolean);
        for (let idx = 0; idx < optTexts.length; idx++) {
          await db.query(
            'INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES (?, ?, ?, ?)',
            [qId, optTexts[idx], idx + 1 === correctIdx ? 1 : 0, idx]
          );
        }
        inserted++;
      } catch (e) {
        errors.push({ row: i + 2, error: e.message });
      }
    }

    res.json({ success: true, message: `Inserted ${inserted} questions.`, inserted, errors });
  } catch (err) {
    console.error(err);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ success: false, message: 'CSV processing failed.' });
  }
};

// ─── QUIZZES ─────────────────────────────────────────────────

const getAdminQuizzes = async (req, res) => {
  try {
    const [quizzes] = await db.query(
      `SELECT q.*, sub.name as subject_name,
              (SELECT COUNT(*) FROM quiz_questions WHERE quiz_id = q.id) as question_count,
              (SELECT COUNT(*) FROM quiz_attempts WHERE quiz_id = q.id) as attempt_count
       FROM quizzes q LEFT JOIN subjects sub ON q.subject_id = sub.id
       ORDER BY q.created_at DESC`
    );
    res.json({ success: true, quizzes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch quizzes.' });
  }
};

const getAdminQuiz = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM quizzes WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Quiz not found.' });
    const [questions] = await db.query(
      `SELECT qq.*, q.question_text, q.question_type, q.difficulty
       FROM quiz_questions qq JOIN questions q ON qq.question_id = q.id
       WHERE qq.quiz_id = ? ORDER BY qq.sort_order`,
      [req.params.id]
    );
    res.json({ success: true, quiz: rows[0], questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch quiz.' });
  }
};

const createQuiz = async (req, res) => {
  const { title, description, subject_id, topic_id, life_stage_id, grade_id, duration_seconds,
    total_marks, pass_percentage, negative_marking, negative_marks_per_wrong, max_attempts, difficulty, question_ids } = req.body;
  if (!title || !duration_seconds) {
    return res.status(400).json({ success: false, message: 'title and duration_seconds are required.' });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO quizzes (title, description, subject_id, topic_id, life_stage_id, grade_id,
        duration_seconds, total_marks, pass_percentage, negative_marking, negative_marks_per_wrong,
        max_attempts, difficulty, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description || null, subject_id || null, topic_id || null,
       life_stage_id || null, grade_id || null, parseInt(duration_seconds),
       parseFloat(total_marks || 100), parseFloat(pass_percentage || 40),
       negative_marking ? 1 : 0, parseFloat(negative_marks_per_wrong || 0.25),
       parseInt(max_attempts || 3), difficulty || 'mixed', req.user.id]
    );
    const quizId = result.insertId;
    if (Array.isArray(question_ids) && question_ids.length > 0) {
      for (let i = 0; i < question_ids.length; i++) {
        await db.query(
          'INSERT OR IGNORE INTO quiz_questions (quiz_id, question_id, marks, sort_order) VALUES (?, ?, ?, ?)',
          [quizId, question_ids[i], 1, i]
        );
      }
    }
    res.status(201).json({ success: true, message: 'Quiz created.', quiz_id: quizId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to create quiz.' });
  }
};

const updateQuiz = async (req, res) => {
  const { title, description, duration_seconds, total_marks, pass_percentage,
    negative_marking, negative_marks_per_wrong, max_attempts, difficulty, is_active, question_ids } = req.body;
  try {
    await db.query(
      `UPDATE quizzes SET title=?, description=?, duration_seconds=?, total_marks=?,
        pass_percentage=?, negative_marking=?, negative_marks_per_wrong=?,
        max_attempts=?, difficulty=?, is_active=? WHERE id=?`,
      [title, description, duration_seconds, total_marks, pass_percentage,
       negative_marking ? 1 : 0, negative_marks_per_wrong, max_attempts, difficulty, is_active !== false ? 1 : 0, req.params.id]
    );
    if (Array.isArray(question_ids)) {
      await db.query('DELETE FROM quiz_questions WHERE quiz_id = ?', [req.params.id]);
      for (let i = 0; i < question_ids.length; i++) {
        await db.query(
          'INSERT OR IGNORE INTO quiz_questions (quiz_id, question_id, marks, sort_order) VALUES (?, ?, ?, ?)',
          [req.params.id, question_ids[i], 1, i]
        );
      }
    }
    res.json({ success: true, message: 'Quiz updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update quiz.' });
  }
};

const deleteQuiz = async (req, res) => {
  try {
    await db.query('DELETE FROM quizzes WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Quiz deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to delete quiz.' });
  }
};

// ─── ANALYTICS ────────────────────────────────────────────────

const getAnalyticsOverview = async (req, res) => {
  try {
    const [usersRows] = await db.query('SELECT COUNT(*) as total FROM users WHERE role = "student"');
    const [quizzesRows] = await db.query('SELECT COUNT(*) as total FROM quizzes WHERE is_active = 1');
    const [questionsRows] = await db.query('SELECT COUNT(*) as total FROM questions WHERE is_active = 1');
    const [attemptsRows] = await db.query('SELECT COUNT(*) as total FROM quiz_attempts WHERE status IN ("submitted","timed_out")');
    const [avgRows] = await db.query('SELECT AVG(percentage) as avg FROM quiz_attempts WHERE status = "submitted"');
    const [passRows] = await db.query(
      'SELECT (CAST(SUM(passed) AS REAL)/COUNT(*)*100) as rate FROM quiz_attempts WHERE status IN ("submitted","timed_out")'
    );

    const [recentUsers] = await db.query(
      `SELECT date(created_at) as date, COUNT(*) as count
       FROM users WHERE created_at >= date('now', '-7 days')
       GROUP BY date(created_at) ORDER BY date`
    );

    const [topQuizzes] = await db.query(
      `SELECT q.id, q.title, COUNT(qa.id) as attempts, AVG(qa.percentage) as avg_score
       FROM quizzes q LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id
       WHERE qa.status IN ('submitted','timed_out')
       GROUP BY q.id, q.title ORDER BY attempts DESC LIMIT 5`
    );

    const [subjectDist] = await db.query(
      `SELECT sub.name, sub.color, COUNT(qa.id) as attempts
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       JOIN subjects sub ON q.subject_id = sub.id
       WHERE qa.status IN ('submitted','timed_out')
       GROUP BY sub.id, sub.name, sub.color ORDER BY attempts DESC LIMIT 8`
    );

    res.json({
      success: true,
      stats: {
        total_students: usersRows[0].total,
        total_quizzes: quizzesRows[0].total,
        total_questions: questionsRows[0].total,
        total_attempts: attemptsRows[0].total,
        avg_score: parseFloat(avgRows[0].avg || 0).toFixed(1),
        pass_rate: parseFloat(passRows[0].rate || 0).toFixed(1)
      },
      recent_registrations: recentUsers,
      top_quizzes: topQuizzes,
      subject_distribution: subjectDist
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
};

const getQuizAnalytics = async (req, res) => {
  try {
    const [quizRows] = await db.query('SELECT * FROM quizzes WHERE id = ?', [req.params.id]);
    if (!quizRows.length) return res.status(404).json({ success: false, message: 'Quiz not found.' });
    const quiz = quizRows[0];

    const [statsRows] = await db.query(
      `SELECT COUNT(*) as attempts, AVG(percentage) as avg_score,
              MAX(percentage) as best_score, MIN(percentage) as worst_score,
              SUM(passed) as passed_count,
              AVG(correct_count) as avg_correct, AVG(wrong_count) as avg_wrong
       FROM quiz_attempts WHERE quiz_id = ? AND status IN ('submitted','timed_out')`,
      [req.params.id]
    );
    const stats = statsRows[0];

    const [distribution] = await db.query(
      `SELECT
        SUM(CASE WHEN percentage >= 90 THEN 1 ELSE 0 END) as "A+",
        SUM(CASE WHEN percentage >= 75 AND percentage < 90 THEN 1 ELSE 0 END) as "A",
        SUM(CASE WHEN percentage >= 60 AND percentage < 75 THEN 1 ELSE 0 END) as "B",
        SUM(CASE WHEN percentage >= 40 AND percentage < 60 THEN 1 ELSE 0 END) as "C",
        SUM(CASE WHEN percentage < 40 THEN 1 ELSE 0 END) as "F"
       FROM quiz_attempts WHERE quiz_id = ? AND status IN ('submitted','timed_out')`,
      [req.params.id]
    );

    const [questionStats] = await db.query(
      `SELECT q.id, q.question_text, q.difficulty,
              COUNT(aa.id) as total_answered,
              SUM(CASE WHEN aa.is_correct = 1 THEN 1 ELSE 0 END) as correct_count,
              (1 - CAST(SUM(CASE WHEN aa.is_correct = 1 THEN 1 ELSE 0 END) AS REAL)/COUNT(aa.id)) * 100 as wrong_rate
       FROM quiz_questions qq
       JOIN questions q ON qq.question_id = q.id
       LEFT JOIN attempt_answers aa ON aa.question_id = q.id
       WHERE qq.quiz_id = ?
       GROUP BY q.id, q.question_text, q.difficulty
       ORDER BY wrong_rate DESC`,
      [req.params.id]
    );

    res.json({ success: true, quiz, stats, distribution: distribution[0], question_stats: questionStats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch quiz analytics.' });
  }
};

const getUsersAnalytics = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let conditions = "u.role = 'student'";
    const params = [];
    if (search) { conditions += ' AND (u.name LIKE ? OR u.email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    const [countRows] = await db.query(`SELECT COUNT(*) as total FROM users u WHERE ${conditions}`, params);
    const total = countRows[0].total;

    const [users] = await db.query(
      `SELECT u.id, u.name, u.email, u.created_at, u.is_active,
             up.streak_days, up.total_quizzes_taken, up.total_score_earned,
             ls.name as stage_name
       FROM users u
       LEFT JOIN user_profiles up ON u.id = up.user_id
       LEFT JOIN life_stages ls ON up.life_stage_id = ls.id
       WHERE ${conditions}
       ORDER BY u.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({ success: true, users, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

const getAdminMeta = async (req, res) => {
  try {
    const [subjects] = await db.query('SELECT * FROM subjects WHERE is_active = 1 ORDER BY name');
    const [topics] = await db.query('SELECT t.*, s.name as subject_name FROM topics t JOIN subjects s ON t.subject_id = s.id ORDER BY s.name, t.name');
    const [life_stages] = await db.query('SELECT * FROM life_stages ORDER BY sort_order');
    const [grades] = await db.query('SELECT * FROM grades ORDER BY life_stage_id, sort_order');
    res.json({ success: true, subjects, topics, life_stages, grades });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch admin meta.' });
  }
};

module.exports = {
  getQuestions, getQuestion, createQuestion, updateQuestion, deleteQuestion, bulkUploadQuestions, upload,
  getAdminQuizzes, getAdminQuiz, createQuiz, updateQuiz, deleteQuiz,
  getAnalyticsOverview, getQuizAnalytics, getUsersAnalytics, getAdminMeta
};
