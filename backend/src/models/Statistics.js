const mongoose = require('mongoose');

/**
 * Statistics collection - daily aggregated snapshots used to power
 * the admin dashboard charts without recomputing heavy aggregations
 * from raw Orders/Users/Drivers on every request.
 * One document per calendar day (upserted).
 */
const statisticsSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true, index: true }, // "YYYY-MM-DD"
    newUsers: { type: Number, default: 0 },
    newDrivers: { type: Number, default: 0 },
    newOrders: { type: Number, default: 0 },
    completedOrders: { type: Number, default: 0 },
    cancelledOrders: { type: Number, default: 0 },
    totalUsers: { type: Number, default: 0 },
    totalDrivers: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Statistics', statisticsSchema);
