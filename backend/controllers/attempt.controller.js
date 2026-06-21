const db = require('../config/db');

// GET /api/attempt — user's attempt list
const listAttempts = async (req, res) => {
  try {
    const [attempts] = await db.query(
      `SELECT qa.*, q.title, q.total_marks as quiz_total_marks
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       WHERE qa.user_id = ? ORDER BY qa.created_at DESC LIMIT 20`,
      [req.user.id]
    );
    res.json({ success: true, attempts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch attempts.' });
  }
};

// GET /api/attempt/:id — full attempt with answers (only owner)
const getAttempt = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT qa.*, q.title, q.total_marks as quiz_total_marks, q.pass_percentage,
              q.negative_marking, q.negative_marks_per_wrong, q.duration_seconds
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       WHERE qa.id = ? AND qa.user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Attempt not found.' });

    // Fetch answers
    const [answers] = await db.query(
      `SELECT aa.*, q.question_text, q.question_type, q.explanation
       FROM attempt_answers aa
       JOIN questions q ON aa.question_id = q.id
       WHERE aa.attempt_id = ?`,
      [req.params.id]
    );

    // Fetch options for all questions in this attempt
    const qIds = answers.map(a => a.question_id);
    let options = [];
    if (qIds.length) {
      const ph = qIds.map(() => '?').join(',');
      const [opts] = await db.query(
        `SELECT id, question_id, option_text, is_correct, sort_order FROM options WHERE question_id IN (${ph}) ORDER BY sort_order`,
        qIds
      );
      options = opts;
    }

    const formattedAnswers = answers.map(a => ({
      ...a,
      options: options.filter(o => o.question_id === a.question_id)
    }));

    res.json({ success: true, attempt: rows[0], answers: formattedAnswers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch attempt.' });
  }
};

module.exports = { listAttempts, getAttempt };
