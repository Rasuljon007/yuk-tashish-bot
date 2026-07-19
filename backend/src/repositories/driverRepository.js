const Driver = require('../models/Driver');

class DriverRepository {
  async create(data) {
    return Driver.create(data);
  }

  async findByDriverId(driverId) {
    return Driver.findOne({ driverId });
  }

  async findByTelegramId(telegramId) {
    return Driver.findOne({ telegramId: String(telegramId) }).sort({ createdAt: -1 });
  }

  async updateByDriverId(driverId, updates) {
    return Driver.findOneAndUpdate({ driverId }, { $set: updates }, { new: true });
  }

  async findAll({ skip, limit, filter = {} }) {
    const [items, total] = await Promise.all([
      Driver.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Driver.countDocuments(filter),
    ]);
    return { items, total };
  }

  /**
   * Finds active, approved drivers whose current region matches the
   * cargo's origin region OR whose declared routes mention it — used
   * for auto-notifying drivers when new cargo is posted.
   */
  async findMatchingDrivers({ fromRegion, toRegion }) {
    return Driver.find({
      isApproved: true,
      isBlocked: false,
      isActive: true,
      $or: [
        { 'currentLocation.region': fromRegion },
        { routes: { $regex: fromRegion, $options: 'i' } },
        { routes: { $regex: toRegion, $options: 'i' } },
      ],
    });
  }

  async setApproved(driverId, isApproved) {
    return Driver.findOneAndUpdate({ driverId }, { $set: { isApproved } }, { new: true });
  }

  async setBlocked(driverId, isBlocked) {
    return Driver.findOneAndUpdate({ driverId }, { $set: { isBlocked } }, { new: true });
  }

  async deleteByDriverId(driverId) {
    return Driver.findOneAndUpdate({ driverId }, { $set: { isActive: false } }, { new: true });
  }

  async countAll() {
    return Driver.countDocuments();
  }

  async countSince(date) {
    return Driver.countDocuments({ createdAt: { $gte: date } });
  }
}

module.exports = new DriverRepository();
