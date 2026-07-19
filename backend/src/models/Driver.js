const mongoose = require('mongoose');

/**
 * Drivers collection - registered transport providers.
 * Linked to a User by telegramId so a driver's chat can be messaged directly.
 */
const driverSchema = new mongoose.Schema(
  {
    driverId: { type: String, required: true, unique: true, index: true }, // DRV-XXXXXX
    telegramId: { type: String, required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    vehicleType: { type: String, required: true },
    capacityTon: { type: Number, required: true, min: 0 },
    currentLocation: {
      region: { type: String, required: true },
      city: { type: String, trim: true },
      latitude: { type: Number },
      longitude: { type: Number },
    },
    routes: [{ type: String, trim: true }], // e.g. ["Toshkent -> Samarqand", "Samarqand -> Buxoro"]
    availableFrom: { type: Date, required: true },
    isApproved: { type: Boolean, default: false }, // admin tasdig'i
    isBlocked: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }, // driver ni vaqtincha faolsizlantirish
    rating: { type: Number, default: 0, min: 0, max: 5 },
    completedOrders: { type: Number, default: 0 },
  },
  { timestamps: true }
);

driverSchema.index({ 'currentLocation.region': 1 });
driverSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Driver', driverSchema);
