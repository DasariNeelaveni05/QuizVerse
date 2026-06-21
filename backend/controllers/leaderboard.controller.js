const db = require('../config/db');

// GET /api/leaderboard/:quizId
const getLeaderboard = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT l.rank_position, l.best_score, l.best_percentage, l.updated_at,
              u.id as user_id, u.name, up.avatar_url,
              ls.name as stage_name
       FROM leaderboard l
       JOIN users u ON l.user_id = u.id
       LEFT JOIN user_profiles up ON u.id = up.user_id
       LEFT JOIN life_stages ls ON up.life_stage_id = ls.id
       WHERE l.quiz_id = ?
       ORDER BY l.best_percentage DESC, l.best_score DESC, l.updated_at ASC
       LIMIT 10`,
      [req.params.quizId]
    );

    // Add rank numbers
    const ranked = rows.map((r, i) => ({ ...r, rank: i + 1 }));

    // Find current user's rank
    const [myRankRows] = await db.query(
      `SELECT COUNT(*) + 1 as rank FROM leaderboard
       WHERE quiz_id = ? AND best_percentage > (
         SELECT COALESCE(best_percentage, -1) FROM leaderboard WHERE quiz_id = ? AND user_id = ?
       )`,
      [req.params.quizId, req.params.quizId, req.user.id]
    );
    const myRank = myRankRows[0] || null;

    const [myScore] = await db.query(
      'SELECT best_score, best_percentage FROM leaderboard WHERE quiz_id = ? AND user_id = ?',
      [req.params.quizId, req.user.id]
    );

    res.json({
      success: true,
      leaderboard: ranked,
      my_rank: myRank ? myRank.rank : null,
      my_score: myScore[0] || null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch leaderboard.' });
  }
};

module.exports = { getLeaderboard };
