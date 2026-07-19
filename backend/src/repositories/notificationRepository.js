const Notification = require('../models/Notification');

class NotificationRepository {
  async create(data) {
    return Notification.create(data);
  }

  async findAll({ skip, limit, filter = {} }) {
    const [items, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter),
    ]);
    return { items, total };
  }

  async markStatus(id, status) {
    return Notification.findByIdAndUpdate(id, { $set: { status } }, { new: true });
  }
}

module.exports = new NotificationRepository();
