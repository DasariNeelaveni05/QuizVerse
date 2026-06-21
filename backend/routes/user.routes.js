const router = require('express').Router();
const verifyToken = require('../middleware/auth');
const {
  getProfile, updateProfile, getSubjects, getHistory,
  getDashboard, getAchievements, getNotifications,
  markNotificationRead, getMeta
} = require('../controllers/user.controller');

router.use(verifyToken);

router.get('/meta', getMeta);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/subjects', getSubjects);
router.get('/history', getHistory);
router.get('/dashboard', getDashboard);
router.get('/achievements', getAchievements);
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationRead);

module.exports = router;
