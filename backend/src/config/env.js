/**
 * Environment configuration loader.
 * Centralizes all process.env access so the rest of the app never
 * touches process.env directly (single source of truth).
 */
require('dotenv').config();

const required = (key, fallback = undefined) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    // eslint-disable-next-line no-console
    console.warn(`[env] Ogohlantirish: ${key} o'rnatilmagan (.env faylini tekshiring)`);
  }
  return value;
};

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:5000',

  MONGO_URI: required('MONGO_URI', 'mongodb://127.0.0.1:27017/yuk_tashish_bot'),

  BOT_TOKEN: required('BOT_TOKEN'),
  BOT_USERNAME: process.env.BOT_USERNAME || 'YukTashishBot',
  ADMIN_TELEGRAM_IDS: (process.env.ADMIN_TELEGRAM_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean),

  JWT_SECRET: required('JWT_SECRET', 'insecure_dev_secret'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET', 'insecure_dev_refresh_secret'),
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '30d',

  SUPER_ADMIN_USERNAME: process.env.SUPER_ADMIN_USERNAME || 'admin',
  SUPER_ADMIN_PASSWORD: process.env.SUPER_ADMIN_PASSWORD || 'ChangeMe123!',
  SUPER_ADMIN_FULLNAME: process.env.SUPER_ADMIN_FULLNAME || 'Bosh Administrator',

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),

  UPLOAD_DIR: process.env.UPLOAD_DIR || 'uploads',
  MAX_FILE_SIZE_MB: parseInt(process.env.MAX_FILE_SIZE_MB || '5', 10),

  CORS_ORIGINS: (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim()),

  SMS_API_KEY: process.env.SMS_API_KEY || '',
  SMS_API_URL: process.env.SMS_API_URL || '',
  GOOGLE_MAPS_BASE_URL: process.env.GOOGLE_MAPS_BASE_URL || 'https://www.google.com/maps?q=',
};
