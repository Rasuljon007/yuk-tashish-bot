const { mainMenuKeyboard } = require('../keyboards/mainMenu');

const WELCOME_TEXT =
  '👋 <b>Yuk Tashish Botiga xush kelibsiz!</b>\n\n' +
  'Bu bot orqali siz:\n' +
  '📦 Yukingizni joylashtirishingiz\n' +
  '🚛 Haydovchi sifatida ro\'yxatdan o\'tishingiz\n' +
  '📋 Mavjud yuk va haydovchilarni ko\'rishingiz mumkin.\n\n' +
  'Quyidagi menyudan kerakli bo\'limni tanlang 👇';

const HELP_TEXT =
  'ℹ️ <b>Yordam</b>\n\n' +
  '🏠 <b>Yuk joylash</b> — yukingiz haqida ma\'lumot kiritib, e\'lon joylashtirasiz.\n' +
  '🚛 <b>Haydovchi qidirish</b> — haydovchi sifatida ro\'yxatdan o\'tasiz, mos yuklar haqida xabar olasiz.\n' +
  '📦 <b>Buyurtmalarim</b> — joylashtirgan buyurtmalaringiz ro\'yxati va holati.\n' +
  '👤 <b>Profil</b> — ma\'lumotlaringizni ko\'rish va tahrirlash.\n' +
  '☎️ <b>Admin bilan bog\'lanish</b> — savol/muammolar bo\'yicha administratorga murojaat.\n\n' +
  'Mavjud yuklarni ko\'rish uchun: /orders\n' +
  'Bekor qilish uchun istalgan vaqtda: ❌ Bekor qilish';

function registerStartHandlers(bot) {
  bot.start(async (ctx) => {
    await ctx.replyWithHTML(WELCOME_TEXT, mainMenuKeyboard);
  });

  bot.help(async (ctx) => {
    await ctx.replyWithHTML(HELP_TEXT, mainMenuKeyboard);
  });

  bot.hears('ℹ️ Yordam', async (ctx) => {
    await ctx.replyWithHTML(HELP_TEXT, mainMenuKeyboard);
  });

  bot.hears('🏠 Yuk joylash', async (ctx) => {
    await ctx.scene.enter('LOAD_CARGO_SCENE');
  });

  bot.hears('🚛 Haydovchi qidirish', async (ctx) => {
    await ctx.scene.enter('FIND_DRIVER_SCENE');
  });
}

module.exports = { registerStartHandlers, WELCOME_TEXT, HELP_TEXT };
