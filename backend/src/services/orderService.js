const orderRepository = require('../repositories/orderRepository');
const userRepository = require('../repositories/userRepository');
const { generateOrderId, getPagination } = require('../utils/helpers');
const { ORDER_STATUS } = require('../utils/constants');

class OrderService {
  async createOrder(payload) {
    const orderId = generateOrderId();
    const order = await orderRepository.create({
      orderId,
      ...payload,
      statusHistory: [{ status: ORDER_STATUS.PENDING, changedBy: 'system' }],
    });
    await userRepository.incrementOrdersCount(payload.owner.telegramId);
    return order;
  }

  async getOrder(orderId) {
    return orderRepository.findByOrderId(orderId);
  }

  async listOrdersForBot({ page = 1, limit = 5, ...filters }) {
    const { skip, limit: lim, page: p } = getPagination(page, limit);
    const filter = orderRepository.buildFilter(filters);
    filter.isApproved = true;
    filter.status = filter.status || ORDER_STATUS.PENDING;
    const { items, total } = await orderRepository.findAll({ skip, limit: lim, filter });
    return { items, total, page: p, pages: Math.ceil(total / lim) };
  }

  async listOrdersForAdmin({ page = 1, limit = 10, ...filters }) {
    const { skip, limit: lim, page: p } = getPagination(page, limit);
    const filter = orderRepository.buildFilter(filters);
    const { items, total } = await orderRepository.findAll({ skip, limit: lim, filter });
    return { items, total, page: p, pages: Math.ceil(total / lim) };
  }

  async myOrders(telegramId) {
    return orderRepository.findByOwner(telegramId);
  }

  async changeStatus(orderId, status, changedBy = 'admin') {
    return orderRepository.pushStatusHistory(orderId, status, changedBy);
  }

  async assignDriver(orderId, driver) {
    return orderRepository.updateByOrderId(orderId, {
      assignedDriver: {
        driverId: driver.driverId,
        fullName: driver.fullName,
        phone: driver.phone,
      },
      status: ORDER_STATUS.CONFIRMED,
    });
  }

  async approveOrder(orderId) {
    return orderRepository.updateByOrderId(orderId, { isApproved: true });
  }

  async deleteOrder(orderId) {
    return orderRepository.softDelete(orderId);
  }

  async searchByRoute(fromRegion, toRegion) {
    const filter = orderRepository.buildFilter({ fromRegion, toRegion });
    filter.isApproved = true;
    filter.status = ORDER_STATUS.PENDING;
    return orderRepository.findAll({ skip: 0, limit: 20, filter });
  }
}

module.exports = new OrderService();
