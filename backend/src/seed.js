const bcrypt = require('bcryptjs');

async function createSeedData() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  return {
    users: [
      {
        id: 'usr_admin_1',
        name: 'Municipal Admin',
        email: 'admin@decode-labs.local',
        phone: '9999999999',
        role: 'admin',
        passwordHash,
        createdAt: new Date().toISOString()
      },
      {
        id: 'usr_citizen_1',
        name: 'Demo Citizen',
        email: 'citizen@decode-labs.local',
        phone: '8888888888',
        role: 'citizen',
        passwordHash,
        createdAt: new Date().toISOString()
      }
    ],
    complaints: []
  };
}

module.exports = {
  createSeedData
};
