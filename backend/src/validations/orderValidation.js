const { body, query } = require('express-validator');
const { ORDER_STATUS } = require('../utils/constants');

const createOrderRules = [
  body('cargoType').trim().notEmpty().withMessage('Yuk turi kiritilishi shart'),
  body('weightTon').isFloat({ min: 0.01 }).withMessage('Og\'irlik musbat son bo\'lishi kerak'),
  body('fromLocation.region').trim().notEmpty().withMessage('Qayerdan (viloyat) kiritilishi shart'),
  body('toLocation.region').trim().notEmpty().withMessage('Qayerga (viloyat) kiritilishi shart'),
  body('loadingDate').isISO8601().withMessage('Yuklash sanasi noto\'g\'ri formatda'),
  body('owner.phone')
    .matches(/^\+998\d{9}$/)
    .withMessage('Telefon raqam +998XXXXXXXXX formatida bo\'lishi kerak'),
];

const updateStatusRules = [
  body('status')
    .isIn(Object.values(ORDER_STATUS))
    .withMessage(`Holat quyidagilardan biri bo'lishi kerak: ${Object.values(ORDER_STATUS).join(', ')}`),
];

const listOrdersQueryRules = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

module.exports = { createOrderRules, updateStatusRules, listOrdersQueryRules };
