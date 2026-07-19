const mongoose = require('mongoose');
const { NOTIFICATION_TYPE } = require('../utils/constants');

/**
 * Notifications collection - a log of every message the bot has sent
 * (or attempted to send) to users/drivers, for audit + the admin panel's
 * "Notifications" page.
 */
const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPE),
      required: true,
    },
    recipientTelegramId: { type: String, required: true, index: true },
    title: { type: String, trim: true },
    message: { type: String, required: true },
    relatedOrderId: { type: String, default: null },
    relatedDriverId: { type: String, default: null },
    status: {
      type: String,
      enum: ['yuborildi', 'xatolik', 'kutilmoqda'],
      default: 'kutilmoqda',
    },
    sentBy: { type: String, default: 'system' }, // 'system' | admin username
  },
  { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
