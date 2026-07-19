const mongoose = require('mongoose');
const { ORDER_STATUS } = require('../utils/constants');

/**
 * Orders collection - a cargo posting made by a user ("yuk joylash").
 */
const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true }, // ORD-XXXXXX
    owner: {
      telegramId: { type: String, required: true, index: true },
      fullName: { type: String, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    cargoType: { type: String, required: true },
    weightTon: { type: Number, required: true, min: 0 },
    volume: { type: String, trim: true }, // e.g. "3x2x2 m" - free text since units vary
    fromLocation: {
      region: { type: String, required: true },
      city: { type: String, trim: true },
      latitude: { type: Number },
      longitude: { type: Number },
    },
    toLocation: {
      region: { type: String, required: true },
      city: { type: String, trim: true },
      latitude: { type: Number },
      longitude: { type: Number },
    },
    loadingDate: { type: Date, required: true },
    comment: { type: String, trim: true, default: '' },
    photoUrl: { type: String, default: null },
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
    },
    assignedDriver: {
      driverId: { type: String, default: null },
      fullName: { type: String, default: null },
      phone: { type: String, default: null },
    },
    isApproved: { type: Boolean, default: false }, // admin tomonidan tasdiqlangan e'lon
    isDeleted: { type: Boolean, default: false }, // soft delete
    statusHistory: [
      {
        status: { type: String },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: String }, // 'system' | 'admin' | telegramId
      },
    ],
  },
  { timestamps: true }
);

orderSchema.index({ 'fromLocation.region': 1, 'toLocation.region': 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ loadingDate: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
