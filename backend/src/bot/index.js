const { Telegraf, Scenes } = require('telegraf');
const env = require('../config/env');
const logger = require('../utils/logger');
const notificationService = require('../services/notificationService');

const { sessionMiddleware, attachUser } = require('./middlewares/session');
const loadCargoScene = require('./scenes/loadCargoScene');
const findDriverScene = require('./scenes/findDriverScene');

const { registerStartHandlers } = require('./handlers/start');
const { registerOrdersHandlers } = require('./handlers/orders');
const { registerProfileHandlers } = require('./handlers/profile');
const { registerAdminHandlers } = require('./handlers/admin');

function createBot() {
  const bot = new Telegraf(env.BOT_TOKEN);

  // Session must be registered before the Stage so wizard scenes can
  // persist their state across updates.
  bot.use(sessionMiddleware);

  const stage = new Scenes.Stage([loadCargoScene, findDriverScene]);
  bot.use(stage.middleware());

  // Attaches ctx.state.user and blocks banned users (after scenes so a
  // scene's own cancel handling can still run for users mid-flow).
  bot.use(attachUser);

  registerStartHandlers(bot);
  registerAdminHandlers(bot);
  registerOrdersHandlers(bot);
  registerProfileHandlers(bot);

  // Fallback for anything unmatched
  bot.on('message', async (ctx) => {
    // Avoid double-replying while a wizard scene is in progress
    if (ctx.scene?.current) return;
    await ctx.reply('Tushunmadim 🤔 Menyudan birini tanlang yoki /help buyrug\'ini yuboring.');
  });

  bot.catch((err, ctx) => {
    logger.error(`Bot xatoligi [${ctx.updateType}]: ${err.message}`);
  });

  // Let the notification service use this bot instance to send messages
  notificationService.attachBot(bot);

  return bot;
}

module.exports = createBot;
