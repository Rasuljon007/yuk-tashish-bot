const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');

const env = require('./config/env');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');
const { apiLimiter } = require('./middlewares/rateLimiter');
const logger = require('./utils/logger');

const app = express();

// --- Security & core middlewares ---
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGINS,
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// --- Logging ---
app.use(
  morgan('combined', {
    stream: { write: (message) => logger.http?.(message.trim()) ?? logger.info(message.trim()) },
  })
);

// --- Static files (uploaded cargo photos) ---
app.use(`/${env.UPLOAD_DIR}`, express.static(path.join(__dirname, '..', env.UPLOAD_DIR)));

// --- Rate limiting (API routes only) ---
app.use('/api', apiLimiter);

// --- Routes ---
app.use('/api', routes);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Yuk Tashish Boti API ishlamoqda 🚛' });
});

// --- 404 + error handling (must be last) ---
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
