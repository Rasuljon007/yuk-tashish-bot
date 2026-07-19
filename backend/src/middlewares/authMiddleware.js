const authService = require('../services/authService');
const { ADMIN_ROLES } = require('../utils/constants');

/**
 * Verifies the "Authorization: Bearer <token>" header issued at admin
 * login. Attaches the decoded payload to req.admin for downstream use.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Token topilmadi' });
  }

  try {
    const payload = authService.verifyAccessToken(token);
    req.admin = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token yaroqsiz yoki muddati o\'tgan' });
  }
}

/**
 * Restricts a route to super_admin only (e.g. deleting admins,
 * dangerous broadcast operations).
 */
function requireSuperAdmin(req, res, next) {
  if (req.admin?.role !== ADMIN_ROLES.SUPER_ADMIN) {
    return res.status(403).json({ success: false, message: 'Ruxsat yo\'q: faqat bosh administrator' });
  }
  return next();
}

module.exports = { requireAuth, requireSuperAdmin };
