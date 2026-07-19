const userRepository = require('../repositories/userRepository');
const driverRepository = require('../repositories/driverRepository');
const orderRepository = require('../repositories/orderRepository');
const Statistics = require('../models/Statistics');
const { ORDER_STATUS } = require('../utils/constants');

function todayStr(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

class StatisticsService {
  /**
   * Real-time dashboard numbers (admin panel "Dashboard" page).
   */
  async getDashboardSummary() {
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      totalDrivers,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      onWayOrders,
      deliveredOrders,
      cancelledOrders,
      newUsers24h,
      newOrders24h,
      newOrders7d,
    ] = await Promise.all([
      userRepository.countAll(),
      driverRepository.countAll(),
      orderRepository.countAll(),
      orderRepository.countByStatus(ORDER_STATUS.PENDING),
      orderRepository.countByStatus(ORDER_STATUS.CONFIRMED),
      orderRepository.countByStatus(ORDER_STATUS.ON_WAY),
      orderRepository.countByStatus(ORDER_STATUS.DELIVERED),
      orderRepository.countByStatus(ORDER_STATUS.CANCELLED),
      userRepository.countSince(since24h),
      orderRepository.countSince(since24h),
      orderRepository.countSince(since7d),
    ]);

    return {
      totalUsers,
      totalDrivers,
      totalOrders,
      ordersByStatus: {
        pending: pendingOrders,
        confirmed: confirmedOrders,
        onWay: onWayOrders,
        delivered: deliveredOrders,
        cancelled: cancelledOrders,
      },
      newUsers24h,
      newOrders24h,
      newOrders7d,
    };
  }

  /**
   * Upserts today's Statistics document. Intended to be called on a
   * schedule (e.g. cron every hour) to keep historical trend charts.
   */
  async snapshotToday() {
    const date = todayStr();
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [newUsers, newDrivers, newOrders, completedOrders, cancelledOrders, totalUsers, totalDrivers, totalOrders] =
      await Promise.all([
        userRepository.countSince(since24h),
        driverRepository.countSince(since24h),
        orderRepository.countSince(since24h),
        orderRepository.countCompletedSince(since24h),
        orderRepository.countCancelledSince(since24h),
        userRepository.countAll(),
        driverRepository.countAll(),
        orderRepository.countAll(),
      ]);

    return Statistics.findOneAndUpdate(
      { date },
      {
        $set: {
          newUsers,
          newDrivers,
          newOrders,
          completedOrders,
          cancelledOrders,
          totalUsers,
          totalDrivers,
          totalOrders,
        },
      },
      { upsert: true, new: true }
    );
  }

  async getHistory(days = 14) {
    return Statistics.find().sort({ date: -1 }).limit(days);
  }
}

module.exports = new StatisticsService();
