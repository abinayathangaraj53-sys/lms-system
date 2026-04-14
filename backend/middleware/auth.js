const jwt = require('jsonwebtoken');
const { getDb } = require('../db');
const JWT_SECRET = process.env.JWT_SECRET || 'lms-super-secret-key-2024';

function authMiddleware(req, res, next) {
  const token = (req.headers['authorization'] || '').split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();
    const user = db.getRow('SELECT id,email,full_name,role,department_id,is_active FROM users WHERE id=?', [decoded.userId]);
    if (!user || !user.is_active) return res.status(401).json({ error: 'Invalid or inactive user' });
    req.user = user;
    next();
  } catch(err) { return res.status(403).json({ error: 'Invalid or expired token' }); }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Insufficient permissions' });
    next();
  };
}

function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '24h' });
}

module.exports = { authMiddleware, requireRole, generateToken };
