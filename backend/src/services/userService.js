const userRepository = require('../repositories/userRepository');

class UserService {
  /**
   * Ensures a User document exists for a Telegram chat, creating one on
   * first contact ("/start"). Called at the top of almost every handler.
   */
  async findOrCreateFromTelegram(ctx) {
    const telegramId = String(ctx.from.id);
    let user = await userRepository.findByTelegramId(telegramId);

    if (!user) {
      user = await userRepository.create({
        telegramId,
        fullName: [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(' '),
        username: ctx.from.username || '',
        language: ctx.from.language_code || 'uz',
      });
    } else {
      await userRepository.updateByTelegramId(telegramId, { lastActivityAt: new Date() });
    }

    return user;
  }

  async getProfile(telegramId) {
    return userRepository.findByTelegramId(telegramId);
  }

  async updateProfile(telegramId, updates) {
    return userRepository.updateByTelegramId(telegramId, updates);
  }

  async isBlocked(telegramId) {
    const user = await userRepository.findByTelegramId(telegramId);
    return Boolean(user?.isBlocked);
  }

  async listUsers(page, limit, filter) {
    const { getPagination } = require('../utils/helpers');
    const { skip, limit: lim, page: p } = getPagination(page, limit);
    const { items, total } = await userRepository.findAll({ skip, limit: lim, filter });
    return { items, total, page: p, pages: Math.ceil(total / lim) };
  }

  async blockUser(telegramId, reason) {
    return userRepository.setBlocked(telegramId, true, reason);
  }

  async unblockUser(telegramId) {
    return userRepository.setBlocked(telegramId, false, null);
  }
}

module.exports = new UserService();
