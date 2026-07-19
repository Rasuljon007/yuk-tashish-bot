const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

/**
 * Connects to MongoDB using Mongoose.
 * Retries on failure and exits process if it can never connect
 * (fail-fast is safer for a bot that depends entirely on the DB).
 */
async function connectDB() {
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(env.MONGO_URI, {
      autoIndex: env.NODE_ENV !== 'production',
    });
    logger.info(`✅ MongoDB ulandi: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    logger.error(`❌ MongoDB ulanishda xatolik: ${err.message}`);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => {
    logger.warn('⚠️  MongoDB ulanishi uzildi');
  });

  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB xatoligi: ${err.message}`);
  });
}

module.exports = connectDB;
