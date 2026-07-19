const { customAlphabet } = require('nanoid');
const env = require('../config/env');

// Unique, human-readable order IDs, e.g. "ORD-7X9K2P"
const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 6);

function generateOrderId() {
  return `ORD-${nanoid()}`;
}

function generateDriverId() {
  return `DRV-${nanoid()}`;
}

/**
 * Builds a Google Maps link from lat/lng coordinates (Telegram location share).
 */
function buildGoogleMapsLink(latitude, longitude) {
  if (!latitude || !longitude) return null;
  return `${env.GOOGLE_MAPS_BASE_URL}${latitude},${longitude}`;
}

/**
 * Standard pagination helper for Mongoose queries.
 */
function getPagination(page = 1, limit = 5) {
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.max(parseInt(limit, 10) || 5, 1);
  const skip = (pageNum - 1) * limitNum;
  return { skip, limit: limitNum, page: pageNum };
}

/**
 * Wraps async Express route handlers so thrown errors are
 * forwarded to the centralized error handler middleware.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Uzbek phone number validator/normalizer: +998XXXXXXXXX
 */
function normalizePhone(rawPhone) {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/[^\d]/g, '');
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  if (digits.length === 13 && rawPhone.trim().startsWith('+998')) return rawPhone.trim();
  return rawPhone.trim();
}

function isValidUzPhone(phone) {
  return /^\+998\d{9}$/.test(phone);
}

module.exports = {
  generateOrderId,
  generateDriverId,
  buildGoogleMapsLink,
  getPagination,
  asyncHandler,
  normalizePhone,
  isValidUzPhone,
};
