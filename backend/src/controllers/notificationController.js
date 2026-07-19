const notificationService = require('../services/notificationService');
const userRepository = require('../repositories/userRepository');
const { asyncHandler } = require('../utils/helpers');

const listNotifications = asyncHandler(async (req, res) => {
  const { page, limit, type } = req.query;
  const filter = {};
  if (type) filter.type = type;
  const result = await notificationService.list(page, limit, filter);
  res.json({ success: true, data: result });
});

const sendBroadcast = asyncHandler(async (req, res) => {
  const { message, audience } = req.body; // audience: 'all' | 'users' | 'drivers'
  if (!message) return res.status(400).json({ success: false, message: 'Xabar matni talab qilinadi' });

  const filter = {};
  if (audience === 'drivers') filter.role = 'haydovchi';
  if (audience === 'users') filter.role = 'yuk_egasi';
  filter.isBlocked = false;

  const recipients = await userRepository.findAllTelegramIds(filter);
  const telegramIds = recipients.map((r) => r.telegramId);

  // Fire-and-track: respond immediately with recipient count, send in background
  res.json({ success: true, data: { queued: telegramIds.length } });
  notificationService.broadcast(telegramIds, message, req.admin?.username || 'admin').catch(() => {});
});

module.exports = { listNotifications, sendBroadcast };
