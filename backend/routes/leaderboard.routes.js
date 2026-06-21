const router = require('express').Router();
const verifyToken = require('../middleware/auth');
const { getLeaderboard } = require('../controllers/leaderboard.controller');

router.use(verifyToken);
router.get('/:quizId', getLeaderboard);

module.exports = router;
