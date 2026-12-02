const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect, requireRole } = require('../middleware/auth');

const adminOnly = [protect, requireRole('residence_officer', 'admin', 'system_admin')];

// GET /api/admin/overview
router.get('/overview', ...adminOnly, async (req, res) => {
  try {
    const [[{ total_students }]] = await db.query("SELECT COUNT(*) AS total_students FROM users WHERE role = 'student'");
    const [[{ total_rooms, total_capacity, total_occupied }]] = await db.query(
      'SELECT COUNT(*) AS total_rooms, COALESCE(SUM(capacity),0) AS total_capacity, COALESCE(SUM(current_occupancy),0) AS total_occupied FROM rooms'
    );
    const [[{ open_conflicts }]] = await db.query("SELECT COUNT(*) AS open_conflicts FROM conflict_reports WHERE status = 'open'");
    const [[{ confirmed_pairs }]] = await db.query('SELECT COUNT(*) AS confirmed_pairs FROM confirmed_roommates');

    return res.json({
      success: true,
      stats: { total_students, total_rooms, total_capacity, total_occupied, open_conflicts, confirmed_pairs },
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/admin/students
router.get('/students', ...adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.email, u.is_active, u.created_at,
              p.first_name, p.last_name, p.student_number, p.course_of_study, p.year_of_study, p.gender,
              r.id AS room_id, r.room_number, res.name AS residence_name
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       LEFT JOIN room_assignments ra ON ra.user_id = u.id AND ra.status = 'Active'
       LEFT JOIN rooms r ON r.id = ra.room_id
       LEFT JOIN residences res ON res.id = r.residence_id
       WHERE u.role = 'student'
       ORDER BY u.created_at DESC`
    );
    return res.json({ success: true, students: rows });
  } catch (err) {
    console.error('Admin students error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/admin/rooms
router.get('/rooms', ...adminOnly, async (req, res) => {
  try {
    const [rooms] = await db.query(
      `SELECT r.*, res.name AS residence_name, res.gender_restriction
       FROM rooms r
       JOIN residences res ON res.id = r.residence_id
       ORDER BY res.name, r.room_number`
    );
    return res.json({ success: true, rooms });
  } catch (err) {
    console.error('Admin rooms error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/admin/rooms/assign
router.post('/rooms/assign', ...adminOnly, async (req, res) => {
  const { user_id, room_id } = req.body;
  if (!user_id || !room_id) {
    return res.status(400).json({ success: false, message: 'user_id and room_id are required.' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [roomRows] = await conn.query('SELECT * FROM rooms WHERE id = ? FOR UPDATE', [room_id]);
    if (roomRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }
    const room = roomRows[0];
    if (room.current_occupancy >= room.capacity) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Room is already at full capacity.' });
    }

    const [prevRows] = await conn.query("SELECT * FROM room_assignments WHERE user_id = ? AND status = 'Active'", [user_id]);
    if (prevRows.length > 0) {
      await conn.query('UPDATE rooms SET current_occupancy = GREATEST(0, current_occupancy - 1), is_available = 1 WHERE id = ?', [
        prevRows[0].room_id,
      ]);
      await conn.query('DELETE FROM room_assignments WHERE user_id = ?', [user_id]);
    }

    await conn.query("INSERT INTO room_assignments (room_id, user_id, start_date, status) VALUES (?, ?, CURDATE(), 'Active')", [
      room_id,
      user_id,
    ]);

    const newOcc = room.current_occupancy + 1;
    await conn.query('UPDATE rooms SET current_occupancy = ?, is_available = ? WHERE id = ?', [
      newOcc,
      newOcc < room.capacity ? 1 : 0,
      room_id,
    ]);

    await conn.commit();
    return res.json({ success: true, message: 'Student assigned to room!' });
  } catch (err) {
    await conn.rollback();
    console.error('Assign room error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  } finally {
    conn.release();
  }
});

// GET /api/admin/conflicts
router.get('/conflicts', ...adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT cr.*,
              p1.first_name AS reporter_first_name, p1.last_name AS reporter_last_name,
              p2.first_name AS reported_first_name, p2.last_name AS reported_last_name
       FROM conflict_reports cr
       LEFT JOIN profiles p1 ON p1.user_id = cr.reporter_id
       LEFT JOIN profiles p2 ON p2.user_id = cr.reported_user_id
       ORDER BY FIELD(cr.status, 'open', 'in_review', 'resolved'), cr.created_at DESC`
    );
    return res.json({ success: true, conflicts: rows });
  } catch (err) {
    console.error('Admin conflicts error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/admin/conflicts/:id
router.put('/conflicts/:id', ...adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!['open', 'in_review', 'resolved'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status.' });
  }
  try {
    await db.query(
      `UPDATE conflict_reports
       SET status = ?, resolved_by = ?, resolved_at = CASE WHEN ? = 'resolved' THEN NOW() ELSE NULL END
       WHERE id = ?`,
      [status, req.user.id, status, req.params.id]
    );
    return res.json({ success: true, message: 'Conflict status updated.' });
  } catch (err) {
    console.error('Update conflict error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/admin/announcements
router.post('/announcements', ...adminOnly, async (req, res) => {
  const { title, body, category = 'General', is_pinned = 0 } = req.body;
  if (!title || !body) {
    return res.status(400).json({ success: false, message: 'Title and body are required.' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO announcements (university_id, posted_by, title, body, category, is_pinned) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.university_id || 1, req.user.id, title, body, category, is_pinned ? 1 : 0]
    );
    return res.status(201).json({ success: true, id: result.insertId, message: 'Announcement published!' });
  } catch (err) {
    console.error('Create announcement error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/admin/announcements/:id
router.delete('/announcements/:id', ...adminOnly, async (req, res) => {
  try {
    await db.query('DELETE FROM announcements WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Announcement deleted.' });
  } catch (err) {
    console.error('Delete announcement error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/admin/maintenance
router.get('/maintenance', ...adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT mr.*, p.first_name, p.last_name, u.email
       FROM maintenance_requests mr
       LEFT JOIN profiles p ON p.user_id = mr.user_id
       LEFT JOIN users u ON u.id = mr.user_id
       ORDER BY FIELD(mr.status, 'open', 'in_progress', 'resolved'), mr.created_at DESC`
    );
    return res.json({ success: true, requests: rows });
  } catch (err) {
    console.error('Admin maintenance error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/admin/maintenance/:id
router.put('/maintenance/:id', ...adminOnly, async (req, res) => {
  const { status, admin_notes } = req.body;
  if (!['open', 'in_progress', 'resolved'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status.' });
  }
  try {
    await db.query(
      `UPDATE maintenance_requests
       SET status = ?, admin_notes = COALESCE(?, admin_notes),
           resolved_at = CASE WHEN ? = 'resolved' THEN NOW() ELSE NULL END
       WHERE id = ?`,
      [status, admin_notes ?? null, status, req.params.id]
    );
    return res.json({ success: true, message: 'Maintenance ticket updated.' });
  } catch (err) {
    console.error('Update maintenance error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
