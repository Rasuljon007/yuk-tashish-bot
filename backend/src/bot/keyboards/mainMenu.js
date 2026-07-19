const { Markup } = require('telegraf');

/**
 * Main persistent reply keyboard shown after /start (spec section 1).
 */
const mainMenuKeyboard = Markup.keyboard([
  ['🏠 Yuk joylash', '🚛 Haydovchi qidirish'],
  ['📦 Buyurtmalarim', '👤 Profil'],
  ['☎️ Admin bilan bog\'lanish', 'ℹ️ Yordam'],
]).resize();

const cancelKeyboard = Markup.keyboard([['❌ Bekor qilish']]).resize();

const contactRequestKeyboard = Markup.keyboard([
  [Markup.button.contactRequest('📱 Telefon raqamni yuborish')],
  ['❌ Bekor qilish'],
]).resize();

const locationRequestKeyboard = Markup.keyboard([
  [Markup.button.locationRequest('📍 Joylashuvni yuborish')],
  ['⌨️ Qo\'lda kiritish'],
  ['❌ Bekor qilish'],
]).resize();

const skipOrCancelKeyboard = Markup.keyboard([['⏭️ O\'tkazib yuborish'], ['❌ Bekor qilish']]).resize();

module.exports = {
  mainMenuKeyboard,
  cancelKeyboard,
  contactRequestKeyboard,
  locationRequestKeyboard,
  skipOrCancelKeyboard,
};
