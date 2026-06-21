const router = require('express').Router();
const verifyToken = require('../middleware/auth');
const { listQuizzes, getQuiz, startQuiz, submitQuiz } = require('../controllers/quiz.controller');

router.use(verifyToken);

router.get('/', listQuizzes);
router.get('/:id', getQuiz);
router.post('/:id/start', startQuiz);
router.post('/:id/submit', submitQuiz);

module.exports = router;
