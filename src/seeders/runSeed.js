require('dotenv').config();

const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const { seedDefaultUser } = require('./defaultUserSeeder');

(async () => {
  try {
    await connectDatabase();
    const result = await seedDefaultUser();
    console.log(
      result.created
        ? 'Seeder: default admin user was created.'
        : 'Seeder: default admin user already exists; skipped.'
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
