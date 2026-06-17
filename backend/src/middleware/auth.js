const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const { findById } = require('../repositories/userRepository');


function getTokenFromHeader(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return null;
  }

  return token;
}

async function authenticate(req, res, next) {

  const token = getTokenFromHeader(req);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Missing bearer token.' });
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    const user = await findById(payload.sub);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }

    req.user = {
      id: user.id,
      role: user.role,
      email: user.email,
      name: user.name
    };
    return next();
  } catch {

    return res.status(401).json({ success: false, message: 'Token expired or invalid.' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions.' });
    }

    return next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles
};

