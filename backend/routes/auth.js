const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { protect } = require('../middleware/auth');
require('dotenv').config();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { email, password, first_name, last_name, university_id } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const conn = await db.getConnection();

  try {
    const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    await conn.beginTransaction();
    const hashedPassword = await bcrypt.hash(password, 10);
    const uniId = university_id || 1;

    const [result] = await conn.query(
      'INSERT INTO users (university_id, email, password, role) VALUES (?, ?, ?, ?)',
      [uniId, normalizedEmail, hashedPassword, 'student']
    );

    const userId = result.insertId;
    await conn.query(
      'INSERT INTO profiles (user_id, first_name, last_name) VALUES (?, ?, ?)',
      [userId, first_name ? first_name.trim() : null, last_name ? last_name.trim() : null]
    );
    await conn.query('INSERT INTO preferences (user_id) VALUES (?)', [userId]);

    await conn.commit();

    const token = jwt.sign(
      { id: userId, email: normalizedEmail, role: 'student', university_id: uniId },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: userId,
        email: normalizedEmail,
        role: 'student',
        university_id: uniId,
        first_name: first_name ? first_name.trim() : null,
        last_name: last_name ? last_name.trim() : null,
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  } finally {
    conn.release();
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    const [users] = await db.query(
      `SELECT u.*, p.first_name, p.last_name, p.student_number, p.course_of_study,
              p.year_of_study, p.profile_photo_url, p.is_profile_complete,
              uni.name AS university_name, uni.short_name AS university_short_name
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       LEFT JOIN universities uni ON uni.id = u.university_id
       WHERE u.email = ?`,
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = users[0];
    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Contact residence administration.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, university_id: user.university_id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        university_id: user.university_id,
        university_name: user.university_name,
        university_short_name: user.university_short_name,
        first_name: user.first_name,
        last_name: user.last_name,
        student_number: user.student_number,
        course_of_study: user.course_of_study,
        year_of_study: user.year_of_study,
        profile_photo_url: user.profile_photo_url,
        is_profile_complete: Boolean(user.is_profile_complete),
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.email, u.role, u.university_id, u.is_active,
              p.first_name, p.last_name, p.student_number, p.course_of_study,
              p.year_of_study, p.graduation_year, p.gender, p.phone, p.bio,
              p.profile_photo_url, p.is_profile_complete,
              uni.name AS university_name, uni.short_name AS university_short_name
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       LEFT JOIN universities uni ON uni.id = u.university_id
       WHERE u.id = ?`,
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error('Auth me error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
