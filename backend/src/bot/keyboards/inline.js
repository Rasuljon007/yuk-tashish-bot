const { Markup } = require('telegraf');
const { REGIONS_UZ, CARGO_TYPES, VEHICLE_TYPES } = require('../../utils/constants');

/**
 * Builds a paged inline keyboard from a flat list of string options
 * (used for region/cargo-type/vehicle-type single-choice steps in scenes).
 */
function optionsKeyboard(options, prefix, columns = 2) {
  const rows = [];
  for (let i = 0; i < options.length; i += columns) {
    rows.push(
      options.slice(i, i + columns).map((opt, idx) => Markup.button.callback(opt, `${prefix}:${i + idx}`))
    );
  }
  return Markup.inlineKeyboard(rows);
}

const regionKeyboard = (prefix) => optionsKeyboard(REGIONS_UZ, prefix);
const cargoTypeKeyboard = (prefix) => optionsKeyboard(CARGO_TYPES, prefix, 1);
const vehicleTypeKeyboard = (prefix) => optionsKeyboard(VEHICLE_TYPES, prefix, 1);

/**
 * Renders "Bog'lanish" + pagination controls for a single order card
 * shown in the "Buyurtmalar" (driver-facing order list) flow.
 */
function orderCardKeyboard(order, page, totalPages) {
  const navRow = [];
  if (page > 1) navRow.push(Markup.button.callback('⬅️ Oldingi', `orders_page:${page - 1}`));
  if (page < totalPages) navRow.push(Markup.button.callback('Keyingi ➡️', `orders_page:${page + 1}`));

  const rows = [[Markup.button.callback('☎️ Bog\'lanish', `contact_owner:${order.orderId}`)]];
  if (navRow.length) rows.push(navRow);
  return Markup.inlineKeyboard(rows);
}

function orderFilterKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🌍 Viloyat bo\'yicha', 'filter:region')],
    [Markup.button.callback('🏙️ Shahar bo\'yicha', 'filter:city')],
    [Markup.button.callback('📅 Sana bo\'yicha', 'filter:date')],
    [Markup.button.callback('⚖️ Og\'irlik bo\'yicha', 'filter:weight')],
    [Markup.button.callback('🚚 Mashina turi bo\'yicha', 'filter:vehicle')],
    [Markup.button.callback('🔄 Filtrni tozalash', 'filter:clear')],
  ]);
}

const confirmKeyboard = Markup.inlineKeyboard([
  [Markup.button.callback('✅ Tasdiqlash', 'confirm:yes')],
  [Markup.button.callback('❌ Bekor qilish', 'confirm:no')],
]);

module.exports = {
  optionsKeyboard,
  regionKeyboard,
  cargoTypeKeyboard,
  vehicleTypeKeyboard,
  orderCardKeyboard,
  orderFilterKeyboard,
  confirmKeyboard,
};
