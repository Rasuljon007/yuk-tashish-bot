const express = require('express');
const notificationController = require('../controllers/notificationController');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.get('/', notificationController.listNotifications);
router.post('/broadcast', notificationController.sendBroadcast);

module.exports = router;
