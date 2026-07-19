const { Markup } = require('telegraf');
const env = require('../../config/env');
const orderService = require('../../services/orderService');
const driverService = require('../../services/driverService');
const matchService = require('../../services/matchService');
const statisticsService = require('../../services/statisticsService');
const Order = require('../../models/Order');
const Driver = require('../../models/Driver');

function isAdmin(ctx) {
  return env.ADMIN_TELEGRAM_IDS.includes(String(ctx.from.id));
}

function registerAdminHandlers(bot) {
  // "☎️ Admin bilan bog'lanish" — cargo owners/drivers reaching out for support
  bot.hears('☎️ Admin bilan bog\'lanish', async (ctx) => {
    const adminId = env.ADMIN_TELEGRAM_IDS[0];
    const text = adminId
      ? `☎️ Administrator bilan bog'lanish uchun: tg://user?id=${adminId}\n\nYoki savolingizni shu yerga yozing, administratorga yetkazamiz.`
      : '☎️ Administrator kontaktlari hozircha sozlanmagan. Iltimos, keyinroq urinib ko\'ring.';
    await ctx.reply(text);
  });

  // --- Lightweight admin-only commands (full management lives in the React admin panel) ---

  bot.command('admin', async (ctx) => {
    if (!isAdmin(ctx)) return;
    const summary = await statisticsService.getDashboardSummary();
    await ctx.replyWithHTML(
      `🛠 <b>Admin panel (bot orqali qisqacha)</b>\n\n` +
        `👥 Foydalanuvchilar: ${summary.totalUsers}\n` +
        `🚛 Haydovchilar: ${summary.totalDrivers}\n` +
        `📦 Buyurtmalar: ${summary.totalOrders}\n` +
        `🟡 Kutilmoqda: ${summary.ordersByStatus.pending}\n` +
        `🟢 Yetkazilgan: ${summary.ordersByStatus.delivered}\n\n` +
        `Buyruqlar:\n` +
        `/pending_orders — tasdiqlanmagan buyurtmalar\n` +
        `/pending_drivers — tasdiqlanmagan haydovchilar`
    );
  });

  bot.command('pending_orders', async (ctx) => {
    if (!isAdmin(ctx)) return;
    const orders = await Order.find({ isApproved: false, isDeleted: false }).limit(10);
    if (!orders.length) {
      await ctx.reply('✅ Tasdiqlanmagan buyurtmalar yo\'q.');
      return;
    }
    for (const order of orders) {
      // eslint-disable-next-line no-await-in-loop
      await ctx.replyWithHTML(
        `🆔 ${order.orderId}\n📦 ${order.cargoType} | ⚖️ ${order.weightTon}t\n` +
          `📍 ${order.fromLocation.region} ➡️ ${order.toLocation.region}\n📱 ${order.owner.phone}`,
        Markup.inlineKeyboard([[Markup.button.callback('✅ Tasdiqlash', `approve_order:${order.orderId}`)]])
      );
    }
  });

  bot.action(/^approve_order:(.+)$/, async (ctx) => {
    if (!isAdmin(ctx)) return ctx.answerCbQuery('Ruxsat yo\'q');
    const order = await orderService.approveOrder(ctx.match[1]);
    await ctx.answerCbQuery('Tasdiqlandi ✅');
    if (order) {
      await matchService.notifyDriversAboutNewOrder(order);
      await ctx.editMessageText(`✅ ${order.orderId} tasdiqlandi va haydovchilarga xabar yuborildi.`);
    }
  });

  bot.command('pending_drivers', async (ctx) => {
    if (!isAdmin(ctx)) return;
    const drivers = await Driver.find({ isApproved: false }).limit(10);
    if (!drivers.length) {
      await ctx.reply('✅ Tasdiqlanmagan haydovchilar yo\'q.');
      return;
    }
    for (const driver of drivers) {
      // eslint-disable-next-line no-await-in-loop
      await ctx.replyWithHTML(
        `🆔 ${driver.driverId}\n👤 ${driver.fullName}\n🚚 ${driver.vehicleType} (${driver.capacityTon}t)\n📱 ${driver.phone}`,
        Markup.inlineKeyboard([[Markup.button.callback('✅ Tasdiqlash', `approve_driver:${driver.driverId}`)]])
      );
    }
  });

  bot.action(/^approve_driver:(.+)$/, async (ctx) => {
    if (!isAdmin(ctx)) return ctx.answerCbQuery('Ruxsat yo\'q');
    const driver = await driverService.approveDriver(ctx.match[1]);
    await ctx.answerCbQuery('Tasdiqlandi ✅');
    if (driver) {
      await matchService.notifyOwnersAboutNewDriver(driver);
      await ctx.editMessageText(`✅ ${driver.driverId} tasdiqlandi va mos yuk egalariga xabar yuborildi.`);
    }
  });
}

module.exports = { registerAdminHandlers, isAdmin };
