const express = require('express');
const statisticsController = require('../controllers/statisticsController');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.get('/dashboard', statisticsController.getDashboard);
router.get('/history', statisticsController.getHistory);

module.exports = router;
