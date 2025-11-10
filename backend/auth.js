const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./db');

const JWT_SECRET = process.env.JWT_SECRET;

async function createDefaultAdmin() {
  const email = 'admin@factory.local';
  const password = 'admin123';
  const name = 'Admin';
  const role = 'admin';

  const { rows } = await db.query('SELECT * FROM users WHERE email=$1', [email]);
  if (rows.length) return;

  const hash = await bcrypt.hash(password, 10);
  await db.query(
    'INSERT INTO users(name, email, password_hash, role) VALUES($1,$2,$3,$4)',
    [name, email, hash, role]
  );
  console.log('Seeded default admin:', email, 'password:', password);
}

function createToken(user) {
  return jwt.sign({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  }, JWT_SECRET, { expiresIn: '12h' });
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : (req.query.token || null);
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { createDefaultAdmin, createToken, authMiddleware };
