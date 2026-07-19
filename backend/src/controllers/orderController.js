const orderService = require('../services/orderService');
const matchService = require('../services/matchService');
const exportService = require('../services/exportService');
const orderRepository = require('../repositories/orderRepository');
const { asyncHandler } = require('../utils/helpers');

const listOrders = asyncHandler(async (req, res) => {
  const result = await orderService.listOrdersForAdmin(req.query);
  res.json({ success: true, data: result });
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.params.orderId);
  if (!order) return res.status(404).json({ success: false, message: 'Buyurtma topilmadi' });
  res.json({ success: true, data: order });
});

const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.body);
  res.status(201).json({ success: true, data: order });
});

const updateStatus = asyncHandler(async (req, res) => {
  const order = await orderService.changeStatus(req.params.orderId, req.body.status, req.admin?.username || 'admin');
  res.json({ success: true, data: order });
});

const approveOrder = asyncHandler(async (req, res) => {
  const order = await orderService.approveOrder(req.params.orderId);
  if (order) matchService.notifyDriversAboutNewOrder(order).catch(() => {});
  res.json({ success: true, data: order });
});

const deleteOrder = asyncHandler(async (req, res) => {
  const order = await orderService.deleteOrder(req.params.orderId);
  res.json({ success: true, data: order });
});

const exportExcel = asyncHandler(async (req, res) => {
  const filter = orderRepository.buildFilter(req.query);
  const orders = await orderRepository.findAllForExport(filter);
  const buffer = await exportService.ordersToExcel(orders);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="buyurtmalar.xlsx"');
  res.send(buffer);
});

const exportPdf = asyncHandler(async (req, res) => {
  const filter = orderRepository.buildFilter(req.query);
  const orders = await orderRepository.findAllForExport(filter);
  const buffer = await exportService.ordersToPDF(orders);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="buyurtmalar.pdf"');
  res.send(buffer);
});

module.exports = {
  listOrders,
  getOrder,
  createOrder,
  updateStatus,
  approveOrder,
  deleteOrder,
  exportExcel,
  exportPdf,
};
