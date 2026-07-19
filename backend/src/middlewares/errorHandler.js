const logger = require('../utils/logger');

/**
 * 404 handler - must be registered after all routes.
 */
function notFoundHandler(req, res, next) {
  res.status(404).json({ success: false, message: `Manzil topilmadi: ${req.originalUrl}` });
}

/**
 * Central error handler - must be registered last (4-arg signature is
 * what tells Express this is an error middleware).
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    logger.error(err.stack || err.message);
  } else {
    logger.warn(`[${statusCode}] ${err.message}`);
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Serverda ichki xatolik yuz berdi',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}

module.exports = { notFoundHandler, errorHandler };
