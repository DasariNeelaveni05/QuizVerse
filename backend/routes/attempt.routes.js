const router = require('express').Router();
const verifyToken = require('../middleware/auth');
const { listAttempts, getAttempt } = require('../controllers/attempt.controller');

router.use(verifyToken);

router.get('/', listAttempts);
router.get('/:id', getAttempt);

module.exports = router;
