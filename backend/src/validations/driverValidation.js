const { body } = require('express-validator');

const registerDriverRules = [
  body('fullName').trim().notEmpty().withMessage('Ism kiritilishi shart'),
  body('phone')
    .matches(/^\+998\d{9}$/)
    .withMessage('Telefon raqam +998XXXXXXXXX formatida bo\'lishi kerak'),
  body('vehicleType').trim().notEmpty().withMessage('Mashina turi kiritilishi shart'),
  body('capacityTon').isFloat({ min: 0.1 }).withMessage('Sig\'im musbat son bo\'lishi kerak'),
  body('currentLocation.region').trim().notEmpty().withMessage('Joylashuv (viloyat) kiritilishi shart'),
  body('availableFrom').isISO8601().withMessage('Bo\'sh sana noto\'g\'ri formatda'),
];

module.exports = { registerDriverRules };
