const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
require('dotenv').config();

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register
const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, email, password } = req.body;

  try {
    // Check existing user
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const password_hash = await bcrypt.hash(password, 12);

    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name.trim(), email.toLowerCase(), password_hash, 'student']
    );

    const userId = result.insertId;

    // Create empty profile
    await db.query('INSERT INTO user_profiles (user_id) VALUES (?)', [userId]);

    const [users] = await db.query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [userId]);
    const user = users[0];
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    const [users] = await db.query('SELECT * FROM users WHERE email = ? AND is_active = TRUE', [email.toLowerCase()]);
    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Update last active
    await db.query(
      `UPDATE user_profiles SET last_active_date = date('now'),
       streak_days = CASE
         WHEN last_active_date = date('now', '-1 day') THEN streak_days + 1
         WHEN last_active_date = date('now') THEN streak_days
         ELSE 1
       END
       WHERE user_id = ?`,
      [user.id]
    );

    const token = generateToken(user);

    // Fetch profile
    const [profiles] = await db.query(
      `SELECT up.*, ls.name as stage_name, b.name as board_name, g.name as grade_name, s.name as stream_name
       FROM user_profiles up
       LEFT JOIN life_stages ls ON up.life_stage_id = ls.id
       LEFT JOIN boards b ON up.board_id = b.id
       LEFT JOIN grades g ON up.grade_id = g.id
       LEFT JOIN streams s ON up.stream_id = s.id
       WHERE up.user_id = ?`,
      [user.id]
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id, name: user.name, email: user.email, role: user.role,
        profile: profiles[0] || null
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ? AND is_active = TRUE',
      [req.user.id]
    );
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const [profiles] = await db.query(
      `SELECT up.*, ls.name as stage_name, ls.slug as stage_slug,
              b.name as board_name, g.name as grade_name, s.name as stream_name
       FROM user_profiles up
       LEFT JOIN life_stages ls ON up.life_stage_id = ls.id
       LEFT JOIN boards b ON up.board_id = b.id
       LEFT JOIN grades g ON up.grade_id = g.id
       LEFT JOIN streams s ON up.stream_id = s.id
       WHERE up.user_id = ?`,
      [req.user.id]
    );

    res.json({
      success: true,
      user: { ...users[0], profile: profiles[0] || null }
    });
  } catch (err) {
    console.error('GetMe error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch user.' });
  }
};

// Validation rules
const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 150 }).withMessage('Name must be 2-150 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required')
];

module.exports = { register, login, getMe, registerValidation, loginValidation };
