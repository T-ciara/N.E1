require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');
const User = require('../models/User');

const seeds = [
  {
    firstName: 'Admin',
    lastName: 'TZW',
    email: 'ciaramuzora@gmail.com',
    password: 'Admin@1234',
    role: 'admin',
    isVerified: true,
    isActive: true,
  },
  {
    firstName: 'John',
    lastName: 'Mutabazi',
    email: 'tetaciara616@gmail.com',
    password: 'Inspector@1234',
    role: 'inspector',
    isVerified: true,
    isActive: true,
  },
  {
    firstName: 'Sarah',
    lastName: 'Kamau',
    email: 'sarah.kamau@tzwltd.com',
    password: 'Inspector@1234',
    role: 'inspector',
    isVerified: true,
    isActive: true,
  },
  {
    firstName: 'David',
    lastName: 'Osei',
    email: 'david.osei@tzwltd.com',
    password: 'Inspector@1234',
    role: 'inspector',
    isVerified: true,
    isActive: true,
  },
];

const run = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    for (const seed of seeds) {
      const exists = await User.findOne({ where: { email: seed.email } });
      if (exists) {
        console.log(`⚠️  Skipped — ${seed.email} already exists`);
        continue;
      }
      seed.password = await bcrypt.hash(seed.password, 12);
      await User.create(seed);
      console.log(`✅  Created ${seed.role}: ${seed.email}`);
    }

    console.log('\nSeeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
};

run();
