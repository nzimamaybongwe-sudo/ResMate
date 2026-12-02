const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// GET /api/profile
router.get('/', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, u.email, u.role, u.university_id,
              uni.name AS university_name, uni.short_name AS university_short_name
       FROM profiles p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN universities uni ON uni.id = u.university_id
       WHERE p.user_id = ?`,
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    const [prefRows] = await db.query('SELECT * FROM preferences WHERE user_id = ?', [req.user.id]);
    const [roomRows] = await db.query(
      `SELECT ra.*, r.room_number, r.floor, r.room_type, r.capacity, r.current_occupancy,
              res.name AS residence_name, res.address AS residence_address
       FROM room_assignments ra
       JOIN rooms r ON r.id = ra.room_id
       JOIN residences res ON res.id = r.residence_id
       WHERE ra.user_id = ? AND ra.status = 'Active'
       LIMIT 1`,
      [req.user.id]
    );

    return res.json({
      success: true,
      profile: rows[0],
      preferences: prefRows[0] || null,
      roomAssignment: roomRows[0] || null,
    });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/profile
router.put('/', protect, async (req, res) => {
  const {
    first_name = null,
    last_name = null,
    date_of_birth = null,
    gender = null,
    phone = null,
    profile_photo_url = null,
    bio = null,
    course_of_study = null,
    year_of_study = null,
    graduation_year = null,
    student_number = null,
  } = req.body;

  const isComplete = Boolean(first_name && last_name && course_of_study) ? 1 : 0;

  try {
    await db.query(
      `UPDATE profiles
       SET first_name = COALESCE(?, first_name),
           last_name = COALESCE(?, last_name),
           date_of_birth = COALESCE(?, date_of_birth),
           gender = COALESCE(?, gender),
           phone = COALESCE(?, phone),
           profile_photo_url = COALESCE(?, profile_photo_url),
           bio = COALESCE(?, bio),
           course_of_study = COALESCE(?, course_of_study),
           year_of_study = COALESCE(?, year_of_study),
           graduation_year = COALESCE(?, graduation_year),
           student_number = COALESCE(?, student_number),
           is_profile_complete = ?
       WHERE user_id = ?`,
      [
        first_name,
        last_name,
        date_of_birth,
        gender,
        phone,
        profile_photo_url,
        bio,
        course_of_study,
        year_of_study,
        graduation_year,
        student_number,
        isComplete,
        req.user.id,
      ]
    );

    return res.json({ success: true, message: 'Profile updated successfully!' });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/profile/preferences
router.get('/preferences', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM preferences WHERE user_id = ?', [req.user.id]);
    return res.json({ success: true, preferences: rows[0] || null });
  } catch (err) {
    console.error('Get preferences error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/profile/preferences
router.put('/preferences', protect, async (req, res) => {
  const fields = [
    'sleep_time',
    'wake_time',
    'study_habit',
    'study_time',
    'cleanliness_level',
    'social_preference',
    'noise_tolerance',
    'visitor_preference',
    'smoking_preference',
    'pet_preference',
    'hobbies',
    'personality_type',
    'preferred_gender',
    'preferred_study_habit',
    'preferred_sleep_time',
    'preferred_cleanliness',
    'shared_spaces_preference',
  ];

  const values = fields.map((f) => (req.body[f] !== undefined ? req.body[f] : null));

  try {
    const [existing] = await db.query('SELECT id FROM preferences WHERE user_id = ?', [req.user.id]);
    if (existing.length === 0) {
      await db.query(
        `INSERT INTO preferences (user_id, ${fields.join(', ')}) VALUES (?, ${fields.map(() => '?').join(', ')})`,
        [req.user.id, ...values]
      );
    } else {
      const setClause = fields.map((f) => `${f} = COALESCE(?, ${f})`).join(', ');
      await db.query(`UPDATE preferences SET ${setClause} WHERE user_id = ?`, [...values, req.user.id]);
    }
    return res.json({ success: true, message: 'Preferences saved and matching updated!' });
  } catch (err) {
    console.error('Update preferences error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
