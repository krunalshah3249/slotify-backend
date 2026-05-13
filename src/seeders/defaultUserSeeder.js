const bcrypt = require('bcrypt');
const User = require('../models/User');

const SEED_USER = {
  name: 'Admin User',
  email: 'admin@gmail.com',
  password: 'Admin@123',
};

async function generateUniqueBookingSlug() {
  for (let i = 0; i < 20; i += 1) {
    const suffix = Math.floor(100 + Math.random() * 900);
    const bookingSlug = `slotify-admin-${suffix}`;
    const exists = await User.exists({ bookingSlug });
    if (!exists) {
      return bookingSlug;
    }
  }
  throw new Error('Could not generate unique bookingSlug');
}

async function seedDefaultUser() {
  const existing = await User.findOne({ email: SEED_USER.email });
  if (existing) {
    return { created: false };
  }
  const hashedPassword = await bcrypt.hash(SEED_USER.password, 10);
  const bookingSlug = await generateUniqueBookingSlug();
  await User.create({
    name: SEED_USER.name,
    email: SEED_USER.email,
    password: hashedPassword,
    bookingSlug,
  });
  return { created: true };
}

module.exports = { seedDefaultUser };
