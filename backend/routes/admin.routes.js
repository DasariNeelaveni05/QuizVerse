const router = require('express').Router();
const verifyToken = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');
const {
  getQuestions, getQuestion, createQuestion, updateQuestion, deleteQuestion, bulkUploadQuestions, upload,
  getAdminQuizzes, getAdminQuiz, createQuiz, updateQuiz, deleteQuiz,
  getAnalyticsOverview, getQuizAnalytics, getUsersAnalytics, getAdminMeta
} = require('../controllers/admin.controller');

router.use(verifyToken, requireAdmin);

// Meta
router.get('/meta', getAdminMeta);

// Questions
router.get('/questions', getQuestions);
router.get('/questions/:id', getQuestion);
router.post('/questions', createQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);
router.post('/questions/bulk-upload', upload.single('csv'), bulkUploadQuestions);

// Quizzes
router.get('/quizzes', getAdminQuizzes);
router.get('/quizzes/:id', getAdminQuiz);
router.post('/quizzes', createQuiz);
router.put('/quizzes/:id', updateQuiz);
router.delete('/quizzes/:id', deleteQuiz);

// Analytics
router.get('/analytics/overview', getAnalyticsOverview);
router.get('/analytics/quiz/:id', getQuizAnalytics);
router.get('/analytics/users', getUsersAnalytics);

module.exports = router;
