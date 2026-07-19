const User = require('../models/User');

/**
 * Repository layer: the ONLY place in the app that talks to the
 * User collection directly. Services call these methods instead of
 * importing the Mongoose model, so the persistence layer can be
 * swapped/mocked without touching business logic.
 */
class UserRepository {
  async findByTelegramId(telegramId) {
    return User.findOne({ telegramId: String(telegramId) });
  }

  async create(data) {
    return User.create(data);
  }

  async updateByTelegramId(telegramId, updates) {
    return User.findOneAndUpdate(
      { telegramId: String(telegramId) },
      { $set: updates },
      { new: true }
    );
  }

  async incrementOrdersCount(telegramId) {
    return User.findOneAndUpdate(
      { telegramId: String(telegramId) },
      { $inc: { ordersCount: 1 }, $set: { lastActivityAt: new Date() } },
      { new: true }
    );
  }

  async findAll({ skip, limit, filter = {} }) {
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    return { items, total };
  }

  async setBlocked(telegramId, isBlocked, reason = null) {
    return User.findOneAndUpdate(
      { telegramId: String(telegramId) },
      { $set: { isBlocked, blockedReason: reason } },
      { new: true }
    );
  }

  async countAll() {
    return User.countDocuments();
  }

  async countSince(date) {
    return User.countDocuments({ createdAt: { $gte: date } });
  }

  async findAllTelegramIds(filter = {}) {
    return User.find(filter).select('telegramId -_id');
  }
}

module.exports = new UserRepository();
