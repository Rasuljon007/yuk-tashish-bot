const { Scenes } = require('telegraf');
const driverService = require('../../services/driverService');
const { mainMenuKeyboard, cancelKeyboard, contactRequestKeyboard, skipOrCancelKeyboard } = require('../keyboards/mainMenu');
const { vehicleTypeKeyboard, regionKeyboard, confirmKeyboard } = require('../keyboards/inline');
const { VEHICLE_TYPES, REGIONS_UZ } = require('../../utils/constants');
const { normalizePhone, isValidUzPhone } = require('../../utils/helpers');
const logger = require('../../utils/logger');

const CANCEL_TEXTS = ['❌ Bekor qilish', '/cancel'];

async function isCancel(ctx) {
  return ctx.message?.text && CANCEL_TEXTS.includes(ctx.message.text);
}

async function leaveWithCancel(ctx) {
  await ctx.reply('🚫 Ro\'yxatdan o\'tish bekor qilindi.', mainMenuKeyboard);
  return ctx.scene.leave();
}

/**
 * Step-by-step wizard implementing spec section 3 ("Haydovchi qidirish" -
 * i.e. driver self-registration): name -> phone -> vehicleType -> capacity
 * -> currentLocation -> routes -> availableFrom -> confirm -> save.
 */
const findDriverScene = new Scenes.WizardScene(
  'FIND_DRIVER_SCENE',

  async (ctx) => {
    ctx.wizard.state.driver = {};
    await ctx.reply('👤 To\'liq ismingizni kiriting:', cancelKeyboard);
    return ctx.wizard.next();
  },

  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    const name = (ctx.message?.text || '').trim();
    if (name.length < 2) {
      await ctx.reply('❗️ Iltimos, to\'liq ismingizni kiriting.');
      return;
    }
    ctx.wizard.state.driver.fullName = name;

    await ctx.reply('📱 Telefon raqamingizni yuboring:', contactRequestKeyboard);
    return ctx.wizard.next();
  },

  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    let phone = ctx.message?.contact?.phone_number || ctx.message?.text;
    phone = normalizePhone(phone);
    if (!phone || !isValidUzPhone(phone)) {
      await ctx.reply('❗️ Telefon raqam noto\'g\'ri. Masalan: +998901234567');
      return;
    }
    ctx.wizard.state.driver.phone = phone;

    await ctx.reply('🚚 Mashina turini tanlang:', vehicleTypeKeyboard('vehicle_type'));
    return ctx.wizard.next();
  },

  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    if (!ctx.callbackQuery) {
      await ctx.reply('Iltimos, yuqoridagi tugmalardan birini tanlang 👆');
      return;
    }
    const idx = parseInt(ctx.callbackQuery.data.split(':')[1], 10);
    ctx.wizard.state.driver.vehicleType = VEHICLE_TYPES[idx];
    await ctx.answerCbQuery();
    await ctx.editMessageText(`🚚 Mashina turi: ${VEHICLE_TYPES[idx]} ✅`);

    await ctx.reply('⚖️ Mashinangiz sig\'imini kiriting (tonnada), masalan: 10', cancelKeyboard);
    return ctx.wizard.next();
  },

  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    const capacity = parseFloat((ctx.message?.text || '').replace(',', '.'));
    if (!capacity || capacity <= 0) {
      await ctx.reply('❗️ Iltimos, to\'g\'ri son kiriting, masalan: 10');
      return;
    }
    ctx.wizard.state.driver.capacityTon = capacity;

    await ctx.reply('📍 Hozirgi joylashuvingiz (viloyat) ni tanlang:', regionKeyboard('driver_region'));
    return ctx.wizard.next();
  },

  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    if (!ctx.callbackQuery) {
      await ctx.reply('Iltimos, yuqoridagi tugmalardan birini tanlang 👆');
      return;
    }
    const idx = parseInt(ctx.callbackQuery.data.split(':')[1], 10);
    ctx.wizard.state.driver.region = REGIONS_UZ[idx];
    await ctx.answerCbQuery();
    await ctx.editMessageText(`📍 Joylashuv: ${REGIONS_UZ[idx]} ✅`);

    await ctx.reply(
      '🛣️ Qaysi yo\'nalishlarga qatnaysiz? Vergul bilan ajratib yozing.\nMasalan: Toshkent-Samarqand, Samarqand-Buxoro',
      cancelKeyboard
    );
    return ctx.wizard.next();
  },

  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    const routesText = (ctx.message?.text || '').trim();
    if (!routesText) {
      await ctx.reply('❗️ Iltimos, kamida bitta yo\'nalish kiriting.');
      return;
    }
    ctx.wizard.state.driver.routes = routesText.split(',').map((r) => r.trim()).filter(Boolean);

    await ctx.reply('📅 Qachondan bo\'sh bo\'lasiz? Sanani kiriting (masalan: 25.07.2026):', cancelKeyboard);
    return ctx.wizard.next();
  },

  async (ctx) => {
    if (await isCancel(ctx)) return leaveWithCancel(ctx);
    const raw = (ctx.message?.text || '').trim();
    const normalized = raw.includes('.') ? raw.split('.').reverse().join('-') : raw;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) {
      await ctx.reply('❗️ Sana formati noto\'g\'ri. Masalan: 25.07.2026');
      return;
    }
    ctx.wizard.state.driver.availableFrom = date;

    const d = ctx.wizard.state.driver;
    const summary =
      `📋 <b>Ma'lumotlarni tekshiring:</b>\n\n` +
      `👤 Ism: ${d.fullName}\n` +
      `📱 Tel: ${d.phone}\n` +
      `🚚 Mashina: ${d.vehicleType}\n` +
      `⚖️ Sig'im: ${d.capacityTon} tonna\n` +
      `📍 Joylashuv: ${d.region}\n` +
      `🛣️ Yo'nalishlar: ${d.routes.join(', ')}\n` +
      `📅 Bo'sh sana: ${d.availableFrom.toLocaleDateString('uz-UZ')}`;

    await ctx.replyWithHTML(summary, confirmKeyboard);
    return ctx.wizard.next();
  },

  async (ctx) => {
    if (!ctx.callbackQuery) {
      await ctx.reply('Iltimos, "Tasdiqlash" yoki "Bekor qilish" tugmasini bosing 👆');
      return;
    }
    await ctx.answerCbQuery();

    if (ctx.callbackQuery.data === 'confirm:no') {
      await ctx.editMessageText('🚫 Ro\'yxatdan o\'tish bekor qilindi.');
      await ctx.reply('Bosh menyu:', mainMenuKeyboard);
      return ctx.scene.leave();
    }

    const d = ctx.wizard.state.driver;
    try {
      await driverService.registerDriver({
        telegramId: String(ctx.from.id),
        fullName: d.fullName,
        phone: d.phone,
        vehicleType: d.vehicleType,
        capacityTon: d.capacityTon,
        currentLocation: { region: d.region },
        routes: d.routes,
        availableFrom: d.availableFrom,
      });
      await require('../../services/userService').updateProfile(ctx.from.id, { role: 'haydovchi' });

      await ctx.editMessageText(
        '✅ Siz haydovchi sifatida ro\'yxatdan o\'tdingiz.\n\nAdministrator tasdiqlagach, yuk egalariga ko\'rinasiz.'
      );
    } catch (err) {
      logger.error(`Haydovchi ro'yxatdan o'tishda xatolik: ${err.message}`);
      await ctx.editMessageText('❌ Xatolik yuz berdi. Iltimos, qaytadan urinib ko\'ring.');
    }

    await ctx.reply('Bosh menyu:', mainMenuKeyboard);
    return ctx.scene.leave();
  }
);

findDriverScene.hears(CANCEL_TEXTS, leaveWithCancel);

module.exports = findDriverScene;
