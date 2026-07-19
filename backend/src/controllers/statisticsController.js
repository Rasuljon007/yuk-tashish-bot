const statisticsService = require('../services/statisticsService');
const { asyncHandler } = require('../utils/helpers');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await statisticsService.getDashboardSummary();
  res.json({ success: true, data });
});

const getHistory = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.days || '14', 10);
  const data = await statisticsService.getHistory(days);
  res.json({ success: true, data });
});

module.exports = { getDashboard, getHistory };
