const path = require('path');

const backendRoot = path.resolve(__dirname, '..');

module.exports = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  dataDir: path.resolve(backendRoot, process.env.DATA_DIR || 'data'),
  usersFile: path.resolve(backendRoot, process.env.DATA_DIR || 'data', 'users.json'),
  complaintsFile: path.resolve(backendRoot, process.env.DATA_DIR || 'data', 'complaints.json')
};
