const { validationResult } = require('express-validator');

/**
 * Runs after express-validator chains; short-circuits with 400 and a
 * clean list of field errors if any validation failed.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Kiritilgan ma\'lumotlarda xatolik bor',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
}

module.exports = validate;
