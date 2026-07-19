const userService = require('../../services/userService');
const { mainMenuKeyboard, cancelKeyboard, contactRequestKeyboard } = require('../keyboards/mainMenu');
const { Markup } = require('telegraf');
const { normalizePhone, isValidUzPhone } = require('../../utils/helpers');

const editProfileKeyboard = Markup.inlineKeyboard([
  [Markup.button.callback('✏️ Ismni o\'zgartirish', 'edit_profile:name')],
  [Markup.button.callback('📱 Telefonni o\'zgartirish', 'edit_profile:phone')],
]);

function registerProfileHandlers(bot) {
  bot.hears('👤 Profil', async (ctx) => {
    const user = await userService.getProfile(ctx.from.id);
    if (!user) {
      await ctx.reply('Profil topilmadi. Iltimos, /start buyrug\'ini yuboring.');
      return;
    }

    const text =
      `👤 <b>Profil ma'lumotlari</b>\n\n` +
      `Ism: ${user.fullName || '-'}\n` +
      `Telefon: ${user.phone || 'kiritilmagan'}\n` +
      `Rol: ${user.role === 'haydovchi' ? 'Haydovchi' : 'Yuk egasi'}\n` +
      `Buyurtmalar soni: ${user.ordersCount}\n` +
      `Ro'yxatdan o'tgan sana: ${new Date(user.createdAt).toLocaleDateString('uz-UZ')}`;

    await ctx.replyWithHTML(text, editProfileKeyboard);
  });

  bot.action(/^edit_profile:(name|phone)$/, async (ctx) => {
    const field = ctx.match[1];
    await ctx.answerCbQuery();
    ctx.session.editingProfileField = field;

    if (field === 'name') {
      await ctx.reply('✏️ Yangi ismingizni kiriting:', cancelKeyboard);
    } else {
      await ctx.reply('📱 Yangi telefon raqamingizni yuboring:', contactRequestKeyboard);
    }
  });

  bot.on(['text', 'contact'], async (ctx, next) => {
    if (!ctx.session.editingProfileField) return next();

    const field = ctx.session.editingProfileField;

    if (ctx.message?.text === '❌ Bekor qilish') {
      ctx.session.editingProfileField = null;
      await ctx.reply('Bekor qilindi.', mainMenuKeyboard);
      return;
    }

    if (field === 'name') {
      const name = (ctx.message?.text || '').trim();
      if (name.length < 2) {
        await ctx.reply('❗️ Iltimos, to\'g\'ri ism kiriting.');
        return;
      }
      await userService.updateProfile(ctx.from.id, { fullName: name });
      ctx.session.editingProfileField = null;
      await ctx.reply('✅ Ism muvaffaqiyatli yangilandi.', mainMenuKeyboard);
      return;
    }

    if (field === 'phone') {
      let phone = ctx.message?.contact?.phone_number || ctx.message?.text;
      phone = normalizePhone(phone);
      if (!phone || !isValidUzPhone(phone)) {
        await ctx.reply('❗️ Telefon raqam noto\'g\'ri. Masalan: +998901234567');
        return;
      }
      await userService.updateProfile(ctx.from.id, { phone });
      ctx.session.editingProfileField = null;
      await ctx.reply('✅ Telefon raqam muvaffaqiyatli yangilandi.', mainMenuKeyboard);
      return;
    }

    return next();
  });
}

module.exports = { registerProfileHandlers };
