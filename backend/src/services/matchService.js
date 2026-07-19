const driverService = require('./driverService');
const userRepository = require('../repositories/userRepository');
const notificationService = require('./notificationService');
const { NOTIFICATION_TYPE } = require('../utils/constants');

/**
 * Implements feature #7 (Bildirishnomalar):
 *  - When new cargo is posted -> notify matching drivers
 *  - When a new driver registers -> notify matching cargo owners
 */
class MatchService {
  async notifyDriversAboutNewOrder(order) {
    const drivers = await driverService.findMatchingDriversForCargo(order);

    const message =
      `🆕 <b>Yangi yuk topildi!</b>\n\n` +
      `📦 Turi: ${order.cargoType}\n` +
      `⚖️ Og'irligi: ${order.weightTon} tonna\n` +
      `📍 Qayerdan: ${order.fromLocation.region}${order.fromLocation.city ? ', ' + order.fromLocation.city : ''}\n` +
      `📍 Qayerga: ${order.toLocation.region}${order.toLocation.city ? ', ' + order.toLocation.city : ''}\n` +
      `📅 Sana: ${new Date(order.loadingDate).toLocaleDateString('uz-UZ')}\n` +
      `☎️ Tel: ${order.owner.phone}\n\n` +
      `🆔 Buyurtma: ${order.orderId}`;

    return Promise.all(
      drivers.map((driver) =>
        notificationService.send({
          type: NOTIFICATION_TYPE.NEW_ORDER,
          recipientTelegramId: driver.telegramId,
          title: 'Yangi yuk',
          message,
          relatedOrderId: order.orderId,
        })
      )
    );
  }

  async notifyOwnersAboutNewDriver(driver) {
    // Notify recent cargo owners whose orders are still pending in a
    // matching region — a lightweight heuristic without needing a
    // separate "subscriptions" collection.
    const Order = require('../models/Order');
    const relatedOrders = await Order.find({
      isDeleted: false,
      status: 'kutilmoqda',
      $or: [
        { 'fromLocation.region': driver.currentLocation.region },
        { 'toLocation.region': { $in: driver.routes } },
      ],
    }).limit(50);

    const uniqueOwners = [...new Map(relatedOrders.map((o) => [o.owner.telegramId, o])).values()];

    const message =
      `🚛 <b>Yangi haydovchi ro'yxatdan o'tdi!</b>\n\n` +
      `👤 Ism: ${driver.fullName}\n` +
      `🚚 Mashina: ${driver.vehicleType} (${driver.capacityTon} tonna)\n` +
      `📍 Joylashuv: ${driver.currentLocation.region}\n` +
      `🛣️ Yo'nalishlar: ${driver.routes.join(', ')}\n` +
      `☎️ Tel: ${driver.phone}`;

    return Promise.all(
      uniqueOwners.map((order) =>
        notificationService.send({
          type: NOTIFICATION_TYPE.NEW_DRIVER,
          recipientTelegramId: order.owner.telegramId,
          title: 'Yangi haydovchi',
          message,
          relatedDriverId: driver.driverId,
        })
      )
    );
  }
}

module.exports = new MatchService();
