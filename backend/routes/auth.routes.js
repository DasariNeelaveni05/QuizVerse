const router = require('express').Router();
const { register, login, getMe, registerValidation, loginValidation } = require('../controllers/auth.controller');
const verifyToken = require('../middleware/auth');

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', verifyToken, getMe);

module.exports = router;
