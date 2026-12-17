import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../database/db.js';
import { env } from '../config/env.js';

function createToken(user) {
  return jwt.sign(
    { email: user.email },
    env.JWT_SECRET,
    { subject: String(user.id), expiresIn: env.JWT_EXPIRES_IN }
  );
}

export function signup(req, res) {
  const { name, email, password } = req.validatedBody;
  const normalizedEmail = email.toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

  const passwordHash = bcrypt.hashSync(password, 12);
  const result = db.prepare(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
  ).run(name, normalizedEmail, passwordHash);

  const user = { id: Number(result.lastInsertRowid), name, email: normalizedEmail };
  return res.status(201).json({ message: 'Account created successfully.', token: createToken(user), user });
}

export function login(req, res) {
  const { email, password } = req.validatedBody;
  const user = db.prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?')
    .get(email.toLowerCase());

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }

  const safeUser = { id: user.id, name: user.name, email: user.email };
  return res.json({ message: 'Signed in successfully.', token: createToken(safeUser), user: safeUser });
}

export function me(req, res) {
  const user = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(401).json({ error: 'Account no longer exists.' });
  return res.json({ user });
}
