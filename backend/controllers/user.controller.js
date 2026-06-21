const db = require('../config/db');

// GET /api/user/profile
const getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.name, u.email, u.role, u.created_at,
              up.life_stage_id, up.board_id, up.grade_id, up.stream_id,
              up.streak_days, up.last_active_date, up.total_quizzes_taken,
              up.total_score_earned, up.avatar_url, up.bio,
              ls.name as stage_name, ls.slug as stage_slug,
              b.name as board_name, g.name as grade_name,
              st.name as stream_name
       FROM users u
       LEFT JOIN user_profiles up ON u.id = up.user_id
       LEFT JOIN life_stages ls ON up.life_stage_id = ls.id
       LEFT JOIN boards b ON up.board_id = b.id
       LEFT JOIN grades g ON up.grade_id = g.id
       LEFT JOIN streams st ON up.stream_id = st.id
       WHERE u.id = ?`,
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Profile not found.' });
    res.json({ success: true, profile: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
};

// PUT /api/user/profile
const updateProfile = async (req, res) => {
  const { name, life_stage_id, board_id, grade_id, stream_id, bio, subject_ids } = req.body;
  try {
    if (name) {
      await db.query('UPDATE users SET name = ? WHERE id = ?', [name.trim(), req.user.id]);
    }

    await db.query(
      `UPDATE user_profiles SET
        life_stage_id = COALESCE(?, life_stage_id),
        board_id = COALESCE(?, board_id),
        grade_id = COALESCE(?, grade_id),
        stream_id = COALESCE(?, stream_id),
        bio = COALESCE(?, bio)
       WHERE user_id = ?`,
      [life_stage_id || null, board_id || null, grade_id || null, stream_id || null, bio || null, req.user.id]
    );

    // Update subject selections
    if (Array.isArray(subject_ids)) {
      await db.query('DELETE FROM user_subjects WHERE user_id = ?', [req.user.id]);
      for (const sid of subject_ids) {
        await db.query('INSERT OR IGNORE INTO user_subjects (user_id, subject_id) VALUES (?, ?)', [req.user.id, sid]);
      }
    }

    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

// GET /api/user/subjects
const getSubjects = async (req, res) => {
  try {
    const [profile] = await db.query(
      'SELECT life_stage_id, grade_id, stream_id FROM user_profiles WHERE user_id = ?',
      [req.user.id]
    );

    let query = 'SELECT * FROM subjects WHERE is_active = 1';
    const params = [];

    if (profile.length > 0 && profile[0].life_stage_id) {
      query += ' AND (life_stage_id = ? OR life_stage_id IS NULL)';
      params.push(profile[0].life_stage_id);

      if (profile[0].stream_id) {
        query += ' AND (stream_id = ? OR stream_id IS NULL)';
        params.push(profile[0].stream_id);
      }
    }

    query += ' ORDER BY name';
    const [subjects] = await db.query(query, params);
    res.json({ success: true, subjects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch subjects.' });
  }
};

// GET /api/user/history
const getHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [attempts] = await db.query(
      `SELECT qa.*, q.title as quiz_title, q.total_marks as quiz_total_marks,
              q.duration_seconds, q.difficulty,
              sub.name as subject_name, sub.icon as subject_icon, sub.color as subject_color
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       LEFT JOIN subjects sub ON q.subject_id = sub.id
       WHERE qa.user_id = ?
       ORDER BY qa.created_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.id, limit, offset]
    );

    const [totalRows] = await db.query(
      'SELECT COUNT(*) as total FROM quiz_attempts WHERE user_id = ?',
      [req.user.id]
    );
    const total = totalRows[0].total;

    res.json({ success: true, attempts, total, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch history.' });
  }
};

// GET /api/user/dashboard
const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Profile + streak
    const [profileRows] = await db.query(
      `SELECT up.streak_days, up.total_quizzes_taken, up.total_score_earned,
              ls.name as stage_name, ls.slug as stage_slug, ls.next_stage_id,
              b.name as board_name, g.name as grade_name
       FROM user_profiles up
       LEFT JOIN life_stages ls ON up.life_stage_id = ls.id
       LEFT JOIN boards b ON up.board_id = b.id
       LEFT JOIN grades g ON up.grade_id = g.id
       WHERE up.user_id = ?`,
      [userId]
    );

    // Stats
    const [statsRows] = await db.query(
      `SELECT
        COUNT(*) as total_attempts,
        AVG(percentage) as avg_percentage,
        MAX(percentage) as best_percentage,
        SUM(CASE WHEN passed = 1 THEN 1 ELSE 0 END) as passed_count,
        SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END) as completed_count
       FROM quiz_attempts WHERE user_id = ? AND status IN ('submitted','timed_out')`,
      [userId]
    );
    const stats = statsRows[0] || {};

    // Recent attempts
    const [recentAttempts] = await db.query(
      `SELECT qa.id, qa.score, qa.percentage, qa.status, qa.passed, qa.created_at,
              q.title, q.difficulty,
              sub.name as subject_name, sub.icon, sub.color
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       LEFT JOIN subjects sub ON q.subject_id = sub.id
       WHERE qa.user_id = ? AND qa.status IN ('submitted','timed_out')
       ORDER BY qa.created_at DESC LIMIT 5`,
      [userId]
    );

    // Recommended quizzes
    const [userSubjs] = await db.query('SELECT subject_id FROM user_subjects WHERE user_id = ?', [userId]);
    const userSubjIds = userSubjs.map(us => us.subject_id);

    const profile = profileRows[0] || {};
    let recommendedQuery = `
      SELECT q.*, sub.name as subject_name, sub.icon, sub.color,
             (SELECT COUNT(*) FROM quiz_questions WHERE quiz_id = q.id) as question_count
      FROM quizzes q
      LEFT JOIN subjects sub ON q.subject_id = sub.id
      WHERE q.is_active = 1`;
    const rParams = [];

    if (profile.stage_name) {
      recommendedQuery += ' AND (q.life_stage_id = (SELECT id FROM life_stages WHERE name = ?) OR q.life_stage_id IS NULL)';
      rParams.push(profile.stage_name);
    }

    if (userSubjIds.length > 0) {
      const placeholders = userSubjIds.map(() => '?').join(',');
      recommendedQuery += ` ORDER BY CASE WHEN q.subject_id IN (${placeholders}) THEN 0 ELSE 1 END, RANDOM() LIMIT 6`;
      rParams.push(...userSubjIds);
    } else {
      recommendedQuery += ' ORDER BY RANDOM() LIMIT 6';
    }
    const [recommended] = await db.query(recommendedQuery, rParams);

    // Subject progress
    const [subjectProgress] = await db.query(
      `SELECT sub.name, sub.icon, sub.color,
              COUNT(DISTINCT qa.id) as attempts,
              AVG(qa.percentage) as avg_score
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       JOIN subjects sub ON q.subject_id = sub.id
       WHERE qa.user_id = ? AND qa.status = 'submitted'
       GROUP BY sub.id, sub.name, sub.icon, sub.color
       ORDER BY attempts DESC LIMIT 5`,
      [userId]
    );

    // Unread notifications count
    const [unreadRows] = await db.query(
      'SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = ? AND is_read = 0',
      [userId]
    );
    const unread_count = unreadRows[0].unread_count;

    res.json({
      success: true,
      profile: profile,
      stats: {
        total_attempts: stats.total_attempts || 0,
        avg_percentage: parseFloat(stats.avg_percentage || 0).toFixed(1),
        best_percentage: parseFloat(stats.best_percentage || 0).toFixed(1),
        passed_count: stats.passed_count || 0,
        completed_count: stats.completed_count || 0
      },
      recent_attempts: recentAttempts,
      recommended_quizzes: recommended,
      subject_progress: subjectProgress,
      unread_notifications: unread_count
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to load dashboard.' });
  }
};

// GET /api/user/achievements
const getAchievements = async (req, res) => {
  try {
    const [earned] = await db.query(
      `SELECT a.*, ua.earned_at
       FROM achievements a
       JOIN user_achievements ua ON a.id = ua.achievement_id
       WHERE ua.user_id = ?
       ORDER BY ua.earned_at DESC`,
      [req.user.id]
    );

    const [all] = await db.query('SELECT * FROM achievements ORDER BY criteria_value ASC');

    res.json({ success: true, earned, all });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch achievements.' });
  }
};

// GET /api/user/notifications
const getNotifications = async (req, res) => {
  try {
    const [notifications] = await db.query(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
      [req.user.id]
    );
    res.json({ success: true, notifications });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
};

// PUT /api/user/notifications/:id/read
const markNotificationRead = async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
};

// GET /api/user/meta — life stages, boards, grades, streams for onboarding
const getMeta = async (req, res) => {
  try {
    const [life_stages] = await db.query('SELECT * FROM life_stages ORDER BY sort_order');
    const [boards] = await db.query('SELECT * FROM boards ORDER BY name');
    const [grades] = await db.query('SELECT * FROM grades ORDER BY life_stage_id, sort_order');
    const [streams] = await db.query('SELECT * FROM streams ORDER BY name');
    const [subjects] = await db.query('SELECT * FROM subjects WHERE is_active = 1 ORDER BY name');
    res.json({ success: true, life_stages, boards, grades, streams, subjects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch meta.' });
  }
};

module.exports = {
  getProfile, updateProfile, getSubjects, getHistory,
  getDashboard, getAchievements, getNotifications,
  markNotificationRead, getMeta
};
