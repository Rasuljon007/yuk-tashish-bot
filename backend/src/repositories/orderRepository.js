const Order = require('../models/Order');

class OrderRepository {
  async create(data) {
    return Order.create(data);
  }

  async findByOrderId(orderId) {
    return Order.findOne({ orderId, isDeleted: false });
  }

  async updateByOrderId(orderId, updates) {
    return Order.findOneAndUpdate({ orderId }, { $set: updates }, { new: true });
  }

  async pushStatusHistory(orderId, status, changedBy) {
    return Order.findOneAndUpdate(
      { orderId },
      {
        $set: { status },
        $push: { statusHistory: { status, changedBy, changedAt: new Date() } },
      },
      { new: true }
    );
  }

  async softDelete(orderId) {
    return Order.findOneAndUpdate({ orderId }, { $set: { isDeleted: true } }, { new: true });
  }

  async findAll({ skip, limit, filter = {} }) {
    const query = { isDeleted: false, ...filter };
    const [items, total] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(query),
    ]);
    return { items, total };
  }

  /**
   * Search/filter used both by the bot ("Buyurtmalar" + filter) and
   * the REST API. Builds a dynamic Mongo filter from optional params.
   */
  buildFilter({ region, city, fromRegion, toRegion, date, weightMin, weightMax, vehicleType, status }) {
    const filter = {};
    if (fromRegion) filter['fromLocation.region'] = fromRegion;
    if (toRegion) filter['toLocation.region'] = toRegion;
    if (region) {
      filter.$or = [{ 'fromLocation.region': region }, { 'toLocation.region': region }];
    }
    if (city) {
      filter.$or = [
        ...(filter.$or || []),
        { 'fromLocation.city': new RegExp(city, 'i') },
        { 'toLocation.city': new RegExp(city, 'i') },
      ];
    }
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.loadingDate = { $gte: start, $lt: end };
    }
    if (weightMin || weightMax) {
      filter.weightTon = {};
      if (weightMin) filter.weightTon.$gte = Number(weightMin);
      if (weightMax) filter.weightTon.$lte = Number(weightMax);
    }
    if (vehicleType) filter.vehicleType = vehicleType;
    if (status) filter.status = status;
    return filter;
  }

  async findByOwner(telegramId) {
    return Order.find({ 'owner.telegramId': String(telegramId), isDeleted: false }).sort({
      createdAt: -1,
    });
  }

  async countAll() {
    return Order.countDocuments({ isDeleted: false });
  }

  async countByStatus(status) {
    return Order.countDocuments({ status, isDeleted: false });
  }

  async countSince(date) {
    return Order.countDocuments({ createdAt: { $gte: date }, isDeleted: false });
  }

  async countCompletedSince(date) {
    return Order.countDocuments({ status: 'yetkazildi', updatedAt: { $gte: date }, isDeleted: false });
  }

  async countCancelledSince(date) {
    return Order.countDocuments({ status: 'bekor_qilindi', updatedAt: { $gte: date }, isDeleted: false });
  }

  async findAllForExport(filter = {}) {
    return Order.find({ isDeleted: false, ...filter }).sort({ createdAt: -1 });
  }
}

module.exports = new OrderRepository();
