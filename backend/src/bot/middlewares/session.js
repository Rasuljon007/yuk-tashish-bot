const { session } = require('telegraf');
const userService = require('../../services/userService');
const logger = require('../../utils/logger');

/**
 * Telegraf's built-in in-memory session store. For a production
 * deployment with multiple bot instances, swap this for a Mongo/Redis
 * backed session store (telegraf-session-mongodb, etc.) — the rest of
 * the app only relies on `ctx.session`, so the swap is a one-line change.
 */
const sessionMiddleware = session({
  defaultSession: () => ({}),
});

/**
 * Ensures a User record exists and attaches it to ctx.state.user on
 * every update. Also blocks banned users at the gate.
 */
async function attachUser(ctx, next) {
  try {
    if (!ctx.from) return next();

    const user = await userService.findOrCreateFromTelegram(ctx);
    ctx.state.user = user;

    if (user.isBlocked) {
      await ctx.reply(
        `🚫 Siz botdan foydalanishdan bloklangansiz.\nSabab: ${user.blockedReason || 'ko\'rsatilmagan'}\n\nSavollar bo'yicha admin bilan bog'laning.`
      );
      return; // stop the update from reaching further handlers
    }

    return next();
  } catch (err) {
    logger.error(`attachUser xatolik: ${err.message}`);
    return next();
  }
}

module.exports = { sessionMiddleware, attachUser };
