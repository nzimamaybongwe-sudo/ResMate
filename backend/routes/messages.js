const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// GET /api/messages/:userId - Fetch conversation with another student
router.get('/:userId', protect, async (req, res) => {
  const otherId = Number(req.params.userId);
  if (!otherId) {
    return res.status(400).json({ success: false, message: 'Invalid user ID.' });
  }

  try {
    const [rows] = await db.query(
      `SELECT m.*, p.first_name AS sender_first_name, p.last_name AS sender_last_name
       FROM messages m
       LEFT JOIN profiles p ON p.user_id = m.sender_id
       WHERE (m.sender_id = ? AND m.receiver_id = ?)
          OR (m.sender_id = ? AND m.receiver_id = ?)
       ORDER BY m.created_at ASC`,
      [req.user.id, otherId, otherId, req.user.id]
    );

    await db.query(
      'UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ? AND is_read = 0',
      [otherId, req.user.id]
    );

    return res.json({ success: true, messages: rows });
  } catch (err) {
    console.error('Get messages error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/messages/:userId - Send a chat message
router.post('/:userId', protect, async (req, res) => {
  const otherId = Number(req.params.userId);
  const body = (req.body.body || '').trim();

  if (!otherId || otherId === req.user.id || !body) {
    return res.status(400).json({ success: false, message: 'Valid recipient and message body are required.' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO messages (sender_id, receiver_id, body) VALUES (?, ?, ?)',
      [req.user.id, otherId, body]
    );
    return res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    console.error('Send message error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
