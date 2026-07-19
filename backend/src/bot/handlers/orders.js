const orderService = require('../../services/orderService');
const { orderCardKeyboard, orderFilterKeyboard } = require('../keyboards/inline');
const { ORDER_STATUS_LABELS } = require('../../utils/constants');
const { mainMenuKeyboard } = require('../keyboards/mainMenu');

function formatOrderCard(order) {
  return (
    `🆔 <b>${order.orderId}</b>\n` +
    `📦 ${order.cargoType} | ⚖️ ${order.weightTon} tonna\n` +
    `📍 ${order.fromLocation.region}${order.fromLocation.city ? ', ' + order.fromLocation.city : ''} ➡️ ` +
    `${order.toLocation.region}${order.toLocation.city ? ', ' + order.toLocation.city : ''}\n` +
    `📅 ${new Date(order.loadingDate).toLocaleDateString('uz-UZ')}\n` +
    `📱 ${order.owner.phone}\n` +
    `Holat: ${ORDER_STATUS_LABELS[order.status] || order.status}`
  );
}

async function sendOrdersPage(ctx, page = 1) {
  const filters = ctx.session.orderFilters || {};
  const result = await orderService.listOrdersForBot({ page, limit: 1, ...filters });

  if (!result.total) {
    await ctx.reply('😔 Hozircha mos keladigan yuk topilmadi.', mainMenuKeyboard);
    return;
  }

  const order = result.items[0];
  const text = formatOrderCard(order) + `\n\n📄 ${page}/${result.pages}`;
  const keyboard = orderCardKeyboard(order, page, result.pages);

  if (ctx.callbackQuery) {
    await ctx.editMessageText(text, { parse_mode: 'HTML', ...keyboard });
  } else {
    await ctx.replyWithHTML(text, keyboard);
  }
}

function registerOrdersHandlers(bot) {
  // "📦 Buyurtmalarim" — cargo owner's own posted orders
  bot.hears('📦 Buyurtmalarim', async (ctx) => {
    const orders = await orderService.myOrders(ctx.from.id);
    if (!orders.length) {
      await ctx.reply('Sizda hali joylashtirilgan buyurtmalar yo\'q.', mainMenuKeyboard);
      return;
    }
    for (const order of orders.slice(0, 10)) {
      // eslint-disable-next-line no-await-in-loop
      await ctx.replyWithHTML(formatOrderCard(order));
    }
  });

  // /orders — browse available cargo (for drivers), with filter + pagination
  bot.command('orders', async (ctx) => {
    ctx.session.orderFilters = {};
    await ctx.reply('🔍 Mavjud yuklar bo\'yicha filtr tanlang (yoki filtrsiz ko\'rish uchun pastdagi ro\'yxatga o\'ting):', orderFilterKeyboard());
    await sendOrdersPage(ctx, 1);
  });

  bot.action(/^orders_page:(\d+)$/, async (ctx) => {
    const page = parseInt(ctx.match[1], 10);
    await ctx.answerCbQuery();
    await sendOrdersPage(ctx, page);
  });

  bot.action(/^contact_owner:(.+)$/, async (ctx) => {
    const orderId = ctx.match[1];
    const order = await orderService.getOrder(orderId);
    await ctx.answerCbQuery();
    if (!order) {
      await ctx.reply('Buyurtma topilmadi yoki o\'chirilgan.');
      return;
    }
    await ctx.replyWithHTML(
      `☎️ <b>Bog\'lanish ma\'lumotlari</b>\n\n👤 ${order.owner.fullName || 'Noma\'lum'}\n📱 ${order.owner.phone}`
    );
  });

  // Simple filter flow: ask for a value via a follow-up text message
  bot.action(/^filter:(region|city|date|weight|vehicle|clear)$/, async (ctx) => {
    const type = ctx.match[1];
    await ctx.answerCbQuery();

    if (type === 'clear') {
      ctx.session.orderFilters = {};
      await ctx.reply('🔄 Filtr tozalandi.');
      await sendOrdersPage(ctx, 1);
      return;
    }

    ctx.session.awaitingFilter = type;
    const prompts = {
      region: 'Viloyat nomini kiriting (masalan: Samarqand):',
      city: 'Shahar nomini kiriting:',
      date: 'Sanani kiriting (masalan: 25.07.2026):',
      weight: 'Maksimal og\'irlikni kiriting (tonnada):',
      vehicle: 'Mashina turini kiriting:',
    };
    await ctx.reply(prompts[type]);
  });

  // Catches the text reply for whichever filter was requested above
  bot.on('text', async (ctx, next) => {
    if (!ctx.session.awaitingFilter) return next();

    const type = ctx.session.awaitingFilter;
    ctx.session.orderFilters = ctx.session.orderFilters || {};

    if (type === 'region') ctx.session.orderFilters.region = ctx.message.text.trim();
    if (type === 'city') ctx.session.orderFilters.city = ctx.message.text.trim();
    if (type === 'date') ctx.session.orderFilters.date = ctx.message.text.trim();
    if (type === 'weight') ctx.session.orderFilters.weightMax = parseFloat(ctx.message.text.trim());
    if (type === 'vehicle') ctx.session.orderFilters.vehicleType = ctx.message.text.trim();

    ctx.session.awaitingFilter = null;
    await ctx.reply('✅ Filtr qo\'llandi.');
    await sendOrdersPage(ctx, 1);
  });
}

module.exports = { registerOrdersHandlers };
