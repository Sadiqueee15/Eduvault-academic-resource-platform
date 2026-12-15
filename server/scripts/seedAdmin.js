const mongoose = require('mongoose');
const { env } = require('../src/config/env');
const { connectDB } = require('../src/config/db');
const User = require('../src/models/User');
const { seedDefaultTaxonomies } = require('../src/utils/seedDefaults');

const seedAdmin = async () => {
  try {
    if (!env.admin.email || !env.admin.password) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in server/.env');
    }

    await connectDB();
    await seedDefaultTaxonomies();

    const existing = await User.findOne({ email: env.admin.email.toLowerCase() });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        existing.isActive = true;
        await existing.save();
        console.log(`Updated existing account (${existing.email}) to admin role.`);
      } else {
        console.log(`Admin account already exists: ${existing.email}`);
      }
    } else {
      await User.create({
        name: env.admin.name,
        email: env.admin.email.toLowerCase(),
        password: env.admin.password,
        college: 'EduVault Administration',
        branch: 'Administration',
        semester: 1,
        role: 'admin',
        isActive: true,
      });
      console.log(`Admin account created successfully: ${env.admin.email}`);
    }
  } catch (error) {
    console.error('Admin seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
};

seedAdmin();
