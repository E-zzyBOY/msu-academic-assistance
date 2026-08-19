'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();
    const passwordHash = await bcrypt.hash('ChangeMe123!', 10);

    await queryInterface.bulkInsert('users', [
      {
        email: 'admin@msu.edu.ph',
        passwordHash,
        firstName: 'System',
        lastName: 'Admin',
        phone: null,
        role: 'admin',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    await queryInterface.bulkInsert('subjects', [
      { name: 'Mathematics', createdAt: now, updatedAt: now },
      { name: 'Programming', createdAt: now, updatedAt: now },
      { name: 'Physics', createdAt: now, updatedAt: now },
      { name: 'English', createdAt: now, updatedAt: now },
      { name: 'Statistics', createdAt: now, updatedAt: now },
    ]);
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('subjects', null, {});
    await queryInterface.bulkDelete('users', { email: 'admin@msu.edu.ph' }, {});
  },
};
