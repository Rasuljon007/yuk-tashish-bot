const mongoose = require('mongoose');

/**
 * Users collection - represents Telegram bot end-users (cargo owners
 * primarily, but also used as the base identity for drivers since a
 * single Telegram account can both post cargo and register as a driver).
 */
const userSchema = new mongoose.Schema(
  {
    telegramId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    fullName: { type: String, trim: true },
    username: { type: String, trim: true }, // telegram @username, may be empty
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ['yuk_egasi', 'haydovchi'],
      default: 'yuk_egasi',
    },
    language: { type: String, default: 'uz' },
    isBlocked: { type: Boolean, default: false },
    blockedReason: { type: String, default: null },
    ordersCount: { type: Number, default: 0 },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);
