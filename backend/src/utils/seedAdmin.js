/**
 * Run with: npm run seed:admin
 * Creates (or updates the password of) the super admin account defined
 * in .env (SUPER_ADMIN_USERNAME / SUPER_ADMIN_PASSWORD).
 */
const mongoose = require('mongoose');
const env = require('../config/env');
const Admin = require('../models/Admin');
const { ADMIN_ROLES } = require('../utils/constants');
const logger = require('./logger');

async function seed() {
  await mongoose.connect(env.MONGO_URI);

  const passwordHash = await Admin.hashPassword(env.SUPER_ADMIN_PASSWORD);

  const admin = await Admin.findOneAndUpdate(
    { username: env.SUPER_ADMIN_USERNAME },
    {
      $set: {
        passwordHash,
        fullName: env.SUPER_ADMIN_FULLNAME,
        role: ADMIN_ROLES.SUPER_ADMIN,
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );

  logger.info(`✅ Super admin tayyor: ${admin.username} (parol .env faylidagi SUPER_ADMIN_PASSWORD)`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  logger.error(`Admin seed xatolik: ${err.message}`);
  process.exit(1);
});
