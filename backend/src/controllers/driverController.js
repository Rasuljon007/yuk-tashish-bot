const driverService = require('../services/driverService');
const matchService = require('../services/matchService');
const { asyncHandler } = require('../utils/helpers');

const listDrivers = asyncHandler(async (req, res) => {
  const result = await driverService.listDrivers(req.query);
  res.json({ success: true, data: result });
});

const registerDriver = asyncHandler(async (req, res) => {
  const driver = await driverService.registerDriver(req.body);
  res.status(201).json({ success: true, data: driver });
});

const approveDriver = asyncHandler(async (req, res) => {
  const driver = await driverService.approveDriver(req.params.driverId);
  if (!driver) return res.status(404).json({ success: false, message: 'Haydovchi topilmadi' });
  matchService.notifyOwnersAboutNewDriver(driver).catch(() => {});
  res.json({ success: true, data: driver });
});

const blockDriver = asyncHandler(async (req, res) => {
  const driver = await driverService.blockDriver(req.params.driverId);
  res.json({ success: true, data: driver });
});

const unblockDriver = asyncHandler(async (req, res) => {
  const driver = await driverService.unblockDriver(req.params.driverId);
  res.json({ success: true, data: driver });
});

const deleteDriver = asyncHandler(async (req, res) => {
  const driver = await driverService.deleteDriver(req.params.driverId);
  res.json({ success: true, data: driver });
});

module.exports = { listDrivers, registerDriver, approveDriver, blockDriver, unblockDriver, deleteDriver };
