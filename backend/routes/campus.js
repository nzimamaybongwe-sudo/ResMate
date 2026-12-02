const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');
const { sendNotificationEmail } = require('../utils/mailer');

// GET /api/campus/timetable
router.get('/timetable', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM timetable WHERE user_id = ? ORDER BY FIELD(day_of_week,"Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"), start_time',
      [req.user.id]
    );
    return res.json({ success: true, timetable: rows });
  } catch (err) {
    console.error('Get timetable error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/campus/timetable
router.post('/timetable', protect, async (req, res) => {
  const { subject_name, subject_code, day_of_week, start_time, end_time, venue, lecturer } = req.body;
  if (!subject_name) {
    return res.status(400).json({ success: false, message: 'Subject name is required.' });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO timetable (user_id, subject_name, subject_code, day_of_week, start_time, end_time, venue, lecturer)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, subject_name, subject_code || null, day_of_week || 'Monday', start_time || null, end_time || null, venue || null, lecturer || null]
    );
    return res.status(201).json({ success: true, id: result.insertId, message: 'Class added to timetable.' });
  } catch (err) {
    console.error('Add timetable error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/campus/timetable/:id
router.delete('/timetable/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM timetable WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    return res.json({ success: true, message: 'Class removed.' });
  } catch (err) {
    console.error('Delete timetable error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/campus/announcements
router.get('/announcements', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.*, p.first_name, p.last_name
       FROM announcements a
       LEFT JOIN profiles p ON p.user_id = a.posted_by
       ORDER BY a.is_pinned DESC, a.created_at DESC`
    );
    return res.json({ success: true, announcements: rows });
  } catch (err) {
    console.error('Get announcements error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/campus/events
router.get('/events', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM events ORDER BY event_date ASC, start_time ASC');
    return res.json({ success: true, events: rows });
  } catch (err) {
    console.error('Get events error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/campus/residences
router.get('/residences', protect, async (req, res) => {
  try {
    const [residences] = await db.query(
      `SELECT res.*, COUNT(r.id) AS room_count,
              COALESCE(SUM(r.capacity), 0) AS total_capacity,
              COALESCE(SUM(r.current_occupancy), 0) AS total_occupied
       FROM residences res
       LEFT JOIN rooms r ON r.residence_id = res.id
       GROUP BY res.id`
    );
    return res.json({ success: true, residences });
  } catch (err) {
    console.error('Get residences error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/campus/conflicts
router.get('/conflicts', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT cr.*, p.first_name AS reported_first_name, p.last_name AS reported_last_name
       FROM conflict_reports cr
       LEFT JOIN profiles p ON p.user_id = cr.reported_user_id
       WHERE cr.reporter_id = ?
       ORDER BY cr.created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, conflicts: rows });
  } catch (err) {
    console.error('Get conflicts error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/campus/conflicts
router.post('/conflicts', protect, async (req, res) => {
  const { reported_user_id, category, description } = req.body;
  if (!reported_user_id || !description) {
    return res.status(400).json({ success: false, message: 'Reported student and description are required.' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO conflict_reports (reporter_id, reported_user_id, category, description) VALUES (?, ?, ?, ?)',
      [req.user.id, reported_user_id, category || 'General', description]
    );
    return res.status(201).json({ success: true, id: result.insertId, message: 'Conflict report submitted to Residence Office.' });
  } catch (err) {
    console.error('Create conflict error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/campus/rooms - List rooms with occupancy & current occupants
router.get('/rooms', protect, async (req, res) => {
  try {
    const [rooms] = await db.query(
      `SELECT r.*, res.name AS residence_name, res.gender_restriction, res.address
       FROM rooms r
       JOIN residences res ON res.id = r.residence_id
       ORDER BY res.name, r.floor, r.room_number`
    );
    const [assignments] = await db.query(
      `SELECT ra.room_id, ra.user_id, p.first_name, p.last_name
       FROM room_assignments ra
       LEFT JOIN profiles p ON p.user_id = ra.user_id
       WHERE ra.status = 'Active'`
    );
    const occMap = new Map();
    for (const a of assignments) {
      if (!occMap.has(a.room_id)) occMap.set(a.room_id, []);
      occMap.get(a.room_id).push({
        user_id: a.user_id,
        name: `${a.first_name || 'Student'} ${a.last_name || ''}`.trim(),
      });
    }
    const enriched = rooms.map((r) => ({
      ...r,
      occupants: occMap.get(r.id) || [],
    }));
    return res.json({ success: true, rooms: enriched });
  } catch (err) {
    console.error('Get rooms error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/campus/rooms/:id/reserve - Student self-selects a room/bed
router.post('/rooms/:id/reserve', protect, async (req, res) => {
  const roomId = Number(req.params.id);
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [roomRows] = await conn.query(
      `SELECT r.*, res.name AS residence_name, res.gender_restriction
       FROM rooms r
       JOIN residences res ON res.id = r.residence_id
       WHERE r.id = ? FOR UPDATE`,
      [roomId]
    );
    if (roomRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Room not found.' });
    }
    const room = roomRows[0];
    if (room.current_occupancy >= room.capacity) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'This room is already full.' });
    }

    const [[profile]] = await conn.query('SELECT gender FROM profiles WHERE user_id = ?', [req.user.id]);
    if (
      room.gender_restriction &&
      room.gender_restriction !== 'No Restriction' &&
      profile?.gender &&
      profile.gender.toLowerCase() !== room.gender_restriction.toLowerCase()
    ) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: `${room.residence_name} is restricted to ${room.gender_restriction} students.`,
      });
    }

    const [prevRows] = await conn.query("SELECT * FROM room_assignments WHERE user_id = ? AND status = 'Active'", [
      req.user.id,
    ]);
    if (prevRows.length > 0) {
      await conn.query('UPDATE rooms SET current_occupancy = GREATEST(0, current_occupancy - 1), is_available = 1 WHERE id = ?', [
        prevRows[0].room_id,
      ]);
      await conn.query('DELETE FROM room_assignments WHERE user_id = ?', [req.user.id]);
    }

    await conn.query("INSERT INTO room_assignments (room_id, user_id, start_date, status) VALUES (?, ?, CURDATE(), 'Active')", [
      roomId,
      req.user.id,
    ]);
    const newOcc = room.current_occupancy + 1;
    await conn.query('UPDATE rooms SET current_occupancy = ?, is_available = ? WHERE id = ?', [
      newOcc,
      newOcc < room.capacity ? 1 : 0,
      roomId,
    ]);

    await conn.commit();

    await sendNotificationEmail({
      to: req.user.email,
      subject: 'ResMate Room Reservation Confirmed',
      text: `You have reserved ${room.residence_name} — Room ${room.room_number}.`,
    });

    return res.json({ success: true, message: `Reserved ${room.residence_name} • Room ${room.room_number}!` });
  } catch (err) {
    await conn.rollback();
    console.error('Reserve room error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  } finally {
    conn.release();
  }
});

// ─── MAINTENANCE REQUESTS (Fix-It Tracker) ───────────────────────────────────
router.get('/maintenance', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM maintenance_requests WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    return res.json({ success: true, requests: rows });
  } catch (err) {
    console.error('Get maintenance error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.post('/maintenance', protect, async (req, res) => {
  const { room_number, category, urgency = 'Normal', description } = req.body;
  if (!category || !description) {
    return res.status(400).json({ success: false, message: 'Category and description are required.' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO maintenance_requests (user_id, room_number, category, urgency, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, room_number || 'Unspecified', category, urgency, description]
    );
    return res.status(201).json({ success: true, id: result.insertId, message: 'Maintenance ticket submitted!' });
  } catch (err) {
    console.error('Create maintenance error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── STUDENT TASKS (Assignment & Deadline Planner) ───────────────────────────
router.get('/tasks', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM student_tasks WHERE user_id = ? ORDER BY is_done ASC, due_date ASC, created_at DESC',
      [req.user.id]
    );
    return res.json({ success: true, tasks: rows });
  } catch (err) {
    console.error('Get tasks error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.post('/tasks', protect, async (req, res) => {
  const { title, course_code, due_date, priority = 'Medium' } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, message: 'Task title is required.' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO student_tasks (user_id, title, course_code, due_date, priority) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, title.trim(), course_code || null, due_date || null, priority]
    );
    return res.status(201).json({ success: true, id: result.insertId, message: 'Task added!' });
  } catch (err) {
    console.error('Create task error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.put('/tasks/:id/toggle', protect, async (req, res) => {
  try {
    await db.query(
      'UPDATE student_tasks SET is_done = NOT is_done WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    return res.json({ success: true });
  } catch (err) {
    console.error('Toggle task error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.delete('/tasks/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM student_tasks WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    return res.json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    console.error('Delete task error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
