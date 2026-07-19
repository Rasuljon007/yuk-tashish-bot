const userService = require('../services/userService');
const { asyncHandler } = require('../utils/helpers');

const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, isBlocked, role } = req.query;
  const filter = {};
  if (isBlocked !== undefined) filter.isBlocked = isBlocked === 'true';
  if (role) filter.role = role;

  const result = await userService.listUsers(page, limit, filter);
  res.json({ success: true, data: result });
});

const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.params.telegramId);
  if (!user) return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
  res.json({ success: true, data: user });
});

const blockUser = asyncHandler(async (req, res) => {
  const user = await userService.blockUser(req.params.telegramId, req.body.reason || 'Admin tomonidan bloklandi');
  res.json({ success: true, data: user });
});

const unblockUser = asyncHandler(async (req, res) => {
  const user = await userService.unblockUser(req.params.telegramId);
  res.json({ success: true, data: user });
});

module.exports = { listUsers, getUser, blockUser, unblockUser };
