const notificationRepository = require('../repositories/notificationRepository');
const logger = require('../utils/logger');

/**
 * Wraps Telegraf's bot.telegram.sendMessage with logging + DB persistence,
 * so every notification the bot sends is auditable from the admin panel.
 * The bot instance is injected lazily (set by bot/index.js on startup) to
 * avoid a circular require between the bot and the services layer.
 */
class NotificationService {
  constructor() {
    this.botInstance = null;
  }

  attachBot(botInstance) {
    this.botInstance = botInstance;
  }

  async send({ type, recipientTelegramId, title, message, relatedOrderId = null, relatedDriverId = null, sentBy = 'system', extra = {} }) {
    let status = 'kutilmoqda';
    try {
      if (this.botInstance) {
        await this.botInstance.telegram.sendMessage(recipientTelegramId, message, {
          parse_mode: 'HTML',
          ...extra,
        });
        status = 'yuborildi';
      } else {
        status = 'xatolik';
        logger.warn('NotificationService: bot instance not attached yet');
      }
    } catch (err) {
      status = 'xatolik';
      logger.error(`Xabar yuborishda xatolik (${recipientTelegramId}): ${err.message}`);
    }

    return notificationRepository.create({
      type,
      recipientTelegramId,
      title,
      message,
      relatedOrderId,
      relatedDriverId,
      status,
      sentBy,
    });
  }

  async broadcast(telegramIds, message, sentBy = 'admin') {
    const results = [];
    for (const telegramId of telegramIds) {
      // Sequential sending (with tiny delay) to respect Telegram rate limits
      // eslint-disable-next-line no-await-in-loop
      const res = await this.send({
        type: 'ommaviy_xabar',
        recipientTelegramId: telegramId,
        title: 'Ommaviy xabar',
        message,
        sentBy,
      });
      results.push(res);
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    return results;
  }

  async list(page, limit, filter) {
    const { getPagination } = require('../utils/helpers');
    const { skip, limit: lim, page: p } = getPagination(page, limit);
    const { items, total } = await notificationRepository.findAll({ skip, limit: lim, filter });
    return { items, total, page: p, pages: Math.ceil(total / lim) };
  }
}

module.exports = new NotificationService();
