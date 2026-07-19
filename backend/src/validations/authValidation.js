const { body } = require('express-validator');

const loginRules = [
  body('username').trim().notEmpty().withMessage('Login kiritilishi shart'),
  body('password').notEmpty().withMessage('Parol kiritilishi shart'),
];

module.exports = { loginRules };
