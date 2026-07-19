/**
 * Central place for app-wide constants/enums.
 * Keeping these in one file avoids "magic string" bugs across
 * bot handlers, services and the REST API.
 */

const ORDER_STATUS = {
  PENDING: 'kutilmoqda',
  CONFIRMED: 'tasdiqlandi',
  ON_WAY: 'yolda',
  DELIVERED: 'yetkazildi',
  CANCELLED: 'bekor_qilindi',
};

const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.PENDING]: '🟡 Kutilmoqda',
  [ORDER_STATUS.CONFIRMED]: '🔵 Tasdiqlandi',
  [ORDER_STATUS.ON_WAY]: '🚚 Yo\'lda',
  [ORDER_STATUS.DELIVERED]: '🟢 Yetkazildi',
  [ORDER_STATUS.CANCELLED]: '🔴 Bekor qilindi',
};

const CARGO_TYPES = [
  'Oziq-ovqat',
  'Qurilish materiallari',
  'Mebel',
  'Maishiy texnika',
  'Kiyim-kechak',
  'Sanoat uskunalari',
  'Qishloq xo\'jaligi mahsulotlari',
  'Boshqa',
];

const VEHICLE_TYPES = [
  'Kichik yuk mashinasi (Damas/Labo)',
  'O\'rta tonnajli (3-5 tonna)',
  'Katta tonnajli (10-20 tonna)',
  'Fura (Tент)',
  'Refrijerator (Muzlatgich)',
  'Manipulyator',
  'Boshqa',
];

const REGIONS_UZ = [
  'Toshkent shahri',
  'Toshkent viloyati',
  'Andijon',
  'Farg\'ona',
  'Namangan',
  'Samarqand',
  'Buxoro',
  'Navoiy',
  'Qashqadaryo',
  'Surxondaryo',
  'Jizzax',
  'Sirdaryo',
  'Xorazm',
  'Qoraqalpog\'iston',
];

const USER_ROLES = {
  CARGO_OWNER: 'yuk_egasi',
  DRIVER: 'haydovchi',
};

const NOTIFICATION_TYPE = {
  NEW_ORDER: 'yangi_yuk',
  NEW_DRIVER: 'yangi_haydovchi',
  ORDER_STATUS_CHANGE: 'holat_ozgardi',
  BROADCAST: 'ommaviy_xabar',
  SYSTEM: 'tizim',
};

const ADMIN_ROLES = {
  SUPER_ADMIN: 'super_admin',
  MODERATOR: 'moderator',
};

const PAGE_SIZE = 5;

module.exports = {
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  CARGO_TYPES,
  VEHICLE_TYPES,
  REGIONS_UZ,
  USER_ROLES,
  NOTIFICATION_TYPE,
  ADMIN_ROLES,
  PAGE_SIZE,
};
