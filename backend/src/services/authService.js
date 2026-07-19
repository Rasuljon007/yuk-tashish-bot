const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const env = require('../config/env');

class AuthService {
  async login(username, password) {
    const admin = await Admin.findOne({ username, isActive: true });
    if (!admin) {
      const err = new Error('Login yoki parol noto\'g\'ri');
      err.statusCode = 401;
      throw err;
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      const err = new Error('Login yoki parol noto\'g\'ri');
      err.statusCode = 401;
      throw err;
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    return {
      accessToken: this.generateAccessToken(admin),
      refreshToken: this.generateRefreshToken(admin),
      admin: {
        id: admin._id,
        username: admin.username,
        fullName: admin.fullName,
        role: admin.role,
      },
    };
  }

  generateAccessToken(admin) {
    return jwt.sign({ sub: admin._id.toString(), role: admin.role, username: admin.username }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    });
  }

  generateRefreshToken(admin) {
    return jwt.sign({ sub: admin._id.toString() }, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    });
  }

  verifyAccessToken(token) {
    return jwt.verify(token, env.JWT_SECRET);
  }

  async refresh(refreshToken) {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    const admin = await Admin.findById(payload.sub);
    if (!admin || !admin.isActive) {
      const err = new Error('Ruxsat berilmagan');
      err.statusCode = 401;
      throw err;
    }
    return { accessToken: this.generateAccessToken(admin) };
  }
}

module.exports = new AuthService();
