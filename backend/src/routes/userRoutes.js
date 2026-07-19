const express = require('express');
const userController = require('../controllers/userController');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.get('/', userController.listUsers);
router.get('/:telegramId', userController.getUser);
router.patch('/:telegramId/block', userController.blockUser);
router.patch('/:telegramId/unblock', userController.unblockUser);

module.exports = router;
