const express = require('express');
const authController = require('../controllers/authController');
const { loginRules } = require('../validations/authValidation');
const validate = require('../middlewares/validate');
const { loginLimiter } = require('../middlewares/rateLimiter');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/login', loginLimiter, loginRules, validate, authController.login);
router.post('/refresh', authController.refresh);
router.get('/me', requireAuth, authController.me);

module.exports = router;
