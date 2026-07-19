const { Scenes, Markup } = require('telegraf');
const orderService = require('../../services/orderService');
const {
  mainMenuKeyboard,
  cancelKeyboard,
  contactRequestKeyboard,
  locationRequestKeyboard,
  skipOrCancelKeyboard,
} = require('../keyboards/mainMenu');
const { cargoTypeKeyboard, regionKeyboard, confirmKeyboard } = require('../keyboards/inline');
const { CARGO_TYPES, REGIONS_UZ } = require('../../utils/constants');
const { normalizePhone, isValidUzPhone, buildGoogleMapsLink } = require('../../utils/helpers');
const logger = require('../../utils/logger');

const CANCEL_TEXTS = ['❌ Bekor qilish', '/cancel'];

async function isCancel(ctx) {
  return ctx.message?.text && CANCEL_TEXTS.includes(ctx.message.text);
}

async function leaveWithCancel(ctx) {
  await ctx.reply('🚫 Yuk joylash bekor qilindi.', mainMenuKeyboard);
  return ctx.scene.leave();
}

/**
 * Step-by-step wizard implementing spec section 2 ("Yuk joylash"):
 * cargoType -> weight -> volume -> from -> to -> date -> phone -> comment -> photo -> save
 */
const loadCargoScene = new Scenes.WizardScene(
  'LOAD_CARGO_SCENE',

  // Step 0: ask cargo type
  async (ctx) => {
    ctx.wizard.state.order = {};
    await ctx.reply('📦 Yuk turini tanlang:', cargoTypeKeyboard('cargo_type'));
    return ctx.wizard.next();
  },

  // Step 1: receive cargo type -> ask weight
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);

    if (!ctx.callbackQuery) {
      await ctx.reply('Iltimos, yuqoridagi tugmalardan birini tanlang 👆');
      return;
    }
    const idx = parseInt(ctx.callbackQuery.data.split(':')[1], 10);
    ctx.wizard.state.order.cargoType = CARGO_TYPES[idx];
    await ctx.answerCbQuery();
    await ctx.editMessageText(`📦 Yuk turi: ${CARGO_TYPES[idx]} ✅`);

    await ctx.reply('⚖️ Yukning og\'irligini kiriting (tonnada), masalan: 5', cancelKeyboard);
    return ctx.wizard.next();
  },

  // Step 2: receive weight -> ask volume
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);

    const weight = parseFloat((ctx.message?.text || '').replace(',', '.'));
    if (!weight || weight <= 0) {
      await ctx.reply('❗️ Iltimos, to\'g\'ri son kiriting, masalan: 5 yoki 5.5');
      return;
    }
    ctx.wizard.state.order.weightTon = weight;

    await ctx.reply('📐 Yukning hajmini kiriting (masalan: 3x2x2 m yoki "10 kub"):', skipOrCancelKeyboard);
    return ctx.wizard.next();
  },

  // Step 3: receive volume -> ask "from" region
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);

    if (ctx.message?.text === '⏭️ O\'tkazib yuborish') {
      ctx.wizard.state.order.volume = '';
    } else {
      ctx.wizard.state.order.volume = (ctx.message?.text || '').trim();
    }

    await ctx.reply('📍 Yuk qayerdan olinadi? Viloyatni tanlang:', regionKeyboard('from_region'));
    return ctx.wizard.next();
  },

  // Step 4: receive "from" region -> ask "from" city
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    if (!ctx.callbackQuery) {
      await ctx.reply('Iltimos, yuqoridagi tugmalardan birini tanlang 👆');
      return;
    }
    const idx = parseInt(ctx.callbackQuery.data.split(':')[1], 10);
    ctx.wizard.state.order.fromRegion = REGIONS_UZ[idx];
    await ctx.answerCbQuery();
    await ctx.editMessageText(`📍 Qayerdan: ${REGIONS_UZ[idx]} ✅`);

    await ctx.reply('🏙️ Shahar/tuman nomini kiriting (ixtiyoriy, o\'tkazib yuborishingiz mumkin):', skipOrCancelKeyboard);
    return ctx.wizard.next();
  },

  // Step 5: receive "from" city -> ask "to" region
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    ctx.wizard.state.order.fromCity = ctx.message?.text === '⏭️ O\'tkazib yuborish' ? '' : (ctx.message?.text || '').trim();

    await ctx.reply('📍 Yuk qayerga olib boriladi? Viloyatni tanlang:', regionKeyboard('to_region'));
    return ctx.wizard.next();
  },

  // Step 6: receive "to" region -> ask "to" city
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    if (!ctx.callbackQuery) {
      await ctx.reply('Iltimos, yuqoridagi tugmalardan birini tanlang 👆');
      return;
    }
    const idx = parseInt(ctx.callbackQuery.data.split(':')[1], 10);
    ctx.wizard.state.order.toRegion = REGIONS_UZ[idx];
    await ctx.answerCbQuery();
    await ctx.editMessageText(`📍 Qayerga: ${REGIONS_UZ[idx]} ✅`);

    await ctx.reply('🏙️ Shahar/tuman nomini kiriting (ixtiyoriy):', skipOrCancelKeyboard);
    return ctx.wizard.next();
  },

  // Step 7: receive "to" city -> ask loading date
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    ctx.wizard.state.order.toCity = ctx.message?.text === '⏭️ O\'tkazib yuborish' ? '' : (ctx.message?.text || '').trim();

    await ctx.reply('📅 Yuklash sanasini kiriting (KKKK-OO-YY yoki KK.OO.YYYY), masalan: 25.07.2026', cancelKeyboard);
    return ctx.wizard.next();
  },

  // Step 8: receive date -> ask phone
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);

    const raw = (ctx.message?.text || '').trim();
    const normalized = raw.includes('.') ? raw.split('.').reverse().join('-') : raw;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) {
      await ctx.reply('❗️ Sana formati noto\'g\'ri. Masalan: 25.07.2026 yoki 2026-07-25');
      return;
    }
    ctx.wizard.state.order.loadingDate = date;

    await ctx.reply(
      '📱 Telefon raqamingizni yuboring (tugma orqali yoki qo\'lda kiriting: +998901234567):',
      contactRequestKeyboard
    );
    return ctx.wizard.next();
  },

  // Step 9: receive phone -> ask comment
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);

    let phone = ctx.message?.contact?.phone_number || ctx.message?.text;
    phone = normalizePhone(phone);

    if (!phone || !isValidUzPhone(phone)) {
      await ctx.reply('❗️ Telefon raqam noto\'g\'ri. Masalan: +998901234567');
      return;
    }
    ctx.wizard.state.order.phone = phone;

    await ctx.reply('💬 Qo\'shimcha izoh qoldirmoqchimisiz? (ixtiyoriy)', skipOrCancelKeyboard);
    return ctx.wizard.next();
  },

  // Step 10: receive comment -> ask photo
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    ctx.wizard.state.order.comment = ctx.message?.text === '⏭️ O\'tkazib yuborish' ? '' : (ctx.message?.text || '').trim();

    await ctx.reply('📷 Yuk rasmini yuboring (ixtiyoriy):', skipOrCancelKeyboard);
    return ctx.wizard.next();
  },

  // Step 11: receive photo -> confirm & save
  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);

    let photoUrl = null;
    if (ctx.message?.photo?.length) {
      const largest = ctx.message.photo[ctx.message.photo.length - 1];
      photoUrl = largest.file_id; // storing Telegram file_id; resolved to a link on demand
    }
    ctx.wizard.state.order.photoUrl = photoUrl;

    const o = ctx.wizard.state.order;
    const summary =
      `📋 <b>Buyurtma ma'lumotlarini tekshiring:</b>\n\n` +
      `📦 Turi: ${o.cargoType}\n` +
      `⚖️ Og'irligi: ${o.weightTon} tonna\n` +
      `📐 Hajmi: ${o.volume || '-'}\n` +
      `📍 Qayerdan: ${o.fromRegion}${o.fromCity ? ', ' + o.fromCity : ''}\n` +
      `📍 Qayerga: ${o.toRegion}${o.toCity ? ', ' + o.toCity : ''}\n` +
      `📅 Sana: ${o.loadingDate.toLocaleDateString('uz-UZ')}\n` +
      `📱 Tel: ${o.phone}\n` +
      `💬 Izoh: ${o.comment || '-'}\n` +
      `📷 Rasm: ${photoUrl ? 'biriktirilgan ✅' : 'yo\'q'}`;

    await ctx.replyWithHTML(summary, confirmKeyboard);
    return ctx.wizard.next();
  },

  // Step 12: handle confirm/cancel -> persist to MongoDB
  async (ctx) => {
    if (!ctx.callbackQuery) {
      await ctx.reply('Iltimos, "Tasdiqlash" yoki "Bekor qilish" tugmasini bosing 👆');
      return;
    }
    await ctx.answerCbQuery();

    if (ctx.callbackQuery.data === 'confirm:no') {
      await ctx.editMessageText('🚫 Buyurtma bekor qilindi.');
      await ctx.reply('Bosh menyu:', mainMenuKeyboard);
      return ctx.scene.leave();
    }

    const o = ctx.wizard.state.order;
    try {
      await orderService.createOrder({
        cargoType: o.cargoType,
        weightTon: o.weightTon,
        volume: o.volume,
        fromLocation: { region: o.fromRegion, city: o.fromCity },
        toLocation: { region: o.toRegion, city: o.toCity },
        loadingDate: o.loadingDate,
        comment: o.comment,
        photoUrl: o.photoUrl,
        owner: {
          telegramId: String(ctx.from.id),
          fullName: [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(' '),
          phone: o.phone,
        },
      });

      await ctx.editMessageText('✅ Buyurtmangiz muvaffaqiyatli qabul qilindi.\n\nAdministrator tasdiqlagach, haydovchilarga ko\'rinadi.');
    } catch (err) {
      logger.error(`Buyurtma yaratishda xatolik: ${err.message}`);
      await ctx.editMessageText('❌ Xatolik yuz berdi. Iltimos, qaytadan urinib ko\'ring.');
    }

    await ctx.reply('Bosh menyu:', mainMenuKeyboard);
    return ctx.scene.leave();
  }
);

loadCargoScene.hears(CANCEL_TEXTS, leaveWithCancel);

module.exports = loadCargoScene;
