const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/database');
const createBot = require('./bot');
const logger = require('./utils/logger');

async function bootstrap() {
  await connectDB();

  // --- Start REST API ---
  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 API server ${env.PORT}-portda ishga tushdi (${env.NODE_ENV})`);
  });

  // --- Start Telegram bot (long polling) ---
  const bot = createBot();
  await bot.launch();
  logger.info(`🤖 Telegram bot ishga tushdi: @${env.BOT_USERNAME}`);

  // --- Graceful shutdown ---
  const shutdown = (signal) => {
    logger.info(`${signal} qabul qilindi, tizim to'xtatilmoqda...`);
    bot.stop(signal);
    server.close(() => {
      logger.info('Server to\'xtatildi.');
      process.exit(0);
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  logger.error(`Ishga tushirishda xatolik: ${err.stack || err.message}`);
  process.exit(1);
});
