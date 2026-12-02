const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');
const { sendNotificationEmail } = require('../utils/mailer');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

function parseHobbies(str) {
  if (!str) return [];
  return str
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function computeCompatibilityLocal(me, other) {
  let studyScore = me.study_habit && other.study_habit ? (me.study_habit === other.study_habit ? 98 : 72) : 75;
  let sleepScore = me.sleep_time && other.sleep_time ? (me.sleep_time === other.sleep_time ? 96 : 66) : 75;
  let cleanScore = 80;
  if (me.cleanliness_level && other.cleanliness_level) {
    const diff = Math.abs(Number(me.cleanliness_level) - Number(other.cleanliness_level));
    cleanScore = Math.max(35, Math.round(100 - diff * 16));
  }
  let socialScore =
    me.social_preference && other.social_preference
      ? me.social_preference === other.social_preference
        ? 95
        : 76
      : 75;

  const myHobbies = parseHobbies(me.hobbies);
  const otherHobbies = parseHobbies(other.hobbies);
  const sharedHobbies = myHobbies.filter((h) => otherHobbies.includes(h));
  let hobbyScore = myHobbies.length > 0 && otherHobbies.length > 0 ? Math.min(98, 60 + sharedHobbies.length * 15) : 65;

  const total = Math.round(
    studyScore * 0.25 + sleepScore * 0.2 + cleanScore * 0.2 + socialScore * 0.2 + hobbyScore * 0.15
  );

  const reasons = [];
  const conflicts = [];
  if (studyScore >= 90) reasons.push(`Matching study style (${other.study_habit})`);
  if (sleepScore >= 90) reasons.push(`Aligned sleep schedule (${other.sleep_time})`);
  if (cleanScore >= 85 && other.cleanliness_level) reasons.push(`Compatible cleanliness (${other.cleanliness_level}/5)`);
  if (sharedHobbies.length > 0) reasons.push(`Shared interests: ${sharedHobbies.join(', ')}`);
  if (reasons.length === 0) reasons.push('Balanced lifestyle compatibility across criteria');

  if (me.smoking_preference && other.smoking_preference && me.smoking_preference !== other.smoking_preference) {
    conflicts.push(`Smoking preference differs (${other.smoking_preference})`);
  }
  if (me.sleep_time && other.sleep_time && me.sleep_time !== other.sleep_time) {
    conflicts.push(`Different sleep schedule (${other.sleep_time})`);
  }

  return {
    id: other.id,
    score: total,
    breakdown: {
      'Study Habits': studyScore,
      'Sleep Schedule': sleepScore,
      Cleanliness: cleanScore,
      'Social Preferences': socialScore,
      'Hobbies & Interests': hobbyScore,
    },
    reasons,
    conflicts,
  };
}

async function scoreWithAiService(me, candidates) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${AI_SERVICE_URL}/match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ me, candidates }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('AI service error');
    const data = await res.json();
    if (data.success && Array.isArray(data.results)) {
      return { results: data.results, engine: 'python-ai-service' };
    }
  } catch {
    // Graceful fallback to local scoring
  }
  return {
    results: candidates.map((c) => computeCompatibilityLocal(me, c)),
    engine: 'node-fallback',
  };
}

// GET /api/matches
router.get('/', protect, async (req, res) => {
  try {
    const [myPrefRows] = await db.query('SELECT * FROM preferences WHERE user_id = ?', [req.user.id]);
    const myPref = myPrefRows[0] || {};

    const [candidates] = await db.query(
      `SELECT u.id, u.email, p.first_name, p.last_name, p.gender, p.course_of_study,
              p.year_of_study, p.student_number, p.bio, p.profile_photo_url,
              pref.sleep_time, pref.wake_time, pref.study_habit, pref.cleanliness_level,
              pref.social_preference, pref.noise_tolerance, pref.visitor_preference,
              pref.smoking_preference, pref.pet_preference, pref.hobbies, pref.personality_type,
              res.name AS residence_name, r.room_number
       FROM users u
       JOIN profiles p ON p.user_id = u.id
       LEFT JOIN preferences pref ON pref.user_id = u.id
       LEFT JOIN room_assignments ra ON ra.user_id = u.id AND ra.status = 'Active'
       LEFT JOIN rooms r ON r.id = ra.room_id
       LEFT JOIN residences res ON res.id = r.residence_id
       WHERE u.id != ? AND u.role = 'student' AND u.is_active = 1`,
      [req.user.id]
    );

    const { results: scoredList, engine } = await scoreWithAiService(myPref, candidates);
    const scoreMap = new Map(scoredList.map((s) => [s.id, s]));

    const [requests] = await db.query(
      'SELECT * FROM roommate_requests WHERE sender_id = ? OR receiver_id = ?',
      [req.user.id, req.user.id]
    );
    const [confirmed] = await db.query(
      'SELECT * FROM confirmed_roommates WHERE student_a_id = ? OR student_b_id = ?',
      [req.user.id, req.user.id]
    );

    const matches = candidates.map((c) => {
      const calc = scoreMap.get(c.id) || computeCompatibilityLocal(myPref, c);
      let requestStatus = 'none';
      let requestId = null;
      let agreementId = null;

      const isConfirmed = confirmed.find((cr) => cr.student_a_id === c.id || cr.student_b_id === c.id);
      if (isConfirmed) {
        requestStatus = 'accepted';
        agreementId = isConfirmed.id;
      } else {
        const sent = requests.find((r) => r.sender_id === req.user.id && r.receiver_id === c.id);
        const incoming = requests.find((r) => r.sender_id === c.id && r.receiver_id === req.user.id);
        if (incoming && incoming.status === 'pending') {
          requestStatus = 'incoming';
          requestId = incoming.id;
        } else if (sent && sent.status === 'pending') {
          requestStatus = 'sent';
          requestId = sent.id;
        }
      }

      return {
        id: c.id,
        name: `${c.first_name || 'Student'} ${c.last_name || ''}`.trim(),
        email: c.email,
        studentNumber: c.student_number,
        course: c.course_of_study || 'Undeclared',
        yearOfStudy: c.year_of_study || 1,
        residence: c.residence_name ? `${c.residence_name}${c.room_number ? ` • ${c.room_number}` : ''}` : 'Unassigned',
        photo: c.profile_photo_url,
        bio: c.bio,
        tags: [c.study_habit, c.smoking_preference, c.sleep_time, c.social_preference].filter(Boolean),
        score: calc.score,
        breakdown: calc.breakdown,
        reasons: calc.reasons,
        conflicts: calc.conflicts,
        requestStatus,
        requestId,
        agreementId,
      };
    });

    matches.sort((a, b) => b.score - a.score);
    return res.json({ success: true, engine, matches });
  } catch (err) {
    console.error('Get matches error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/matches/requests
router.get('/requests', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT rr.*,
              sp.first_name AS sender_first_name, sp.last_name AS sender_last_name, sp.course_of_study AS sender_course,
              rp.first_name AS receiver_first_name, rp.last_name AS receiver_last_name, rp.course_of_study AS receiver_course
       FROM roommate_requests rr
       LEFT JOIN profiles sp ON sp.user_id = rr.sender_id
       LEFT JOIN profiles rp ON rp.user_id = rr.receiver_id
       WHERE rr.sender_id = ? OR rr.receiver_id = ?
       ORDER BY rr.created_at DESC`,
      [req.user.id, req.user.id]
    );
    const [confirmed] = await db.query(
      `SELECT cr.*,
              pa.first_name AS a_first_name, pa.last_name AS a_last_name,
              pb.first_name AS b_first_name, pb.last_name AS b_last_name
       FROM confirmed_roommates cr
       LEFT JOIN profiles pa ON pa.user_id = cr.student_a_id
       LEFT JOIN profiles pb ON pb.user_id = cr.student_b_id
       WHERE cr.student_a_id = ? OR cr.student_b_id = ?`,
      [req.user.id, req.user.id]
    );
    return res.json({ success: true, requests: rows, confirmed });
  } catch (err) {
    console.error('Get requests error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/matches/request
router.post('/request', protect, async (req, res) => {
  const { receiver_id, message = '', compatibility_score = null } = req.body;
  if (!receiver_id || Number(receiver_id) === req.user.id) {
    return res.status(400).json({ success: false, message: 'Invalid receiver_id.' });
  }

  try {
    await db.query(
      `INSERT INTO roommate_requests (sender_id, receiver_id, compatibility_score, message, status)
       VALUES (?, ?, ?, ?, 'pending')
       ON DUPLICATE KEY UPDATE status = 'pending', message = VALUES(message), compatibility_score = VALUES(compatibility_score)`,
      [req.user.id, receiver_id, compatibility_score, message]
    );

    const [[receiver]] = await db.query('SELECT email FROM users WHERE id = ?', [receiver_id]);
    if (receiver?.email) {
      await sendNotificationEmail({
        to: receiver.email,
        subject: 'New ResMate Roommate Request',
        text: `You received a new roommate request from ${req.user.email} (${compatibility_score || '--'}% match). Log in to ResMate to review.`,
      });
    }

    return res.status(201).json({ success: true, message: 'Roommate request sent!' });
  } catch (err) {
    console.error('Send request error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/matches/request/:id
router.put('/request/:id', protect, async (req, res) => {
  const { action } = req.body;
  if (!['accept', 'decline'].includes(action)) {
    return res.status(400).json({ success: false, message: 'Action must be accept or decline.' });
  }

  const conn = await db.getConnection();
  try {
    const [rows] = await conn.query('SELECT * FROM roommate_requests WHERE id = ? AND receiver_id = ?', [
      req.params.id,
      req.user.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const reqRow = rows[0];
    await conn.beginTransaction();

    const newStatus = action === 'accept' ? 'accepted' : 'declined';
    await conn.query('UPDATE roommate_requests SET status = ? WHERE id = ?', [newStatus, reqRow.id]);

    if (action === 'accept') {
      await conn.query('INSERT INTO confirmed_roommates (student_a_id, student_b_id) VALUES (?, ?)', [
        reqRow.sender_id,
        reqRow.receiver_id,
      ]);
      const [[sender]] = await conn.query('SELECT email FROM users WHERE id = ?', [reqRow.sender_id]);
      if (sender?.email) {
        await sendNotificationEmail({
          to: sender.email,
          subject: 'Your ResMate Roommate Request Was Accepted!',
          text: `${req.user.email} accepted your roommate request! Log in to ResMate to customize and sign your roommate agreement.`,
        });
      }
    }

    await conn.commit();
    return res.json({ success: true, message: `Request ${newStatus}!` });
  } catch (err) {
    await conn.rollback();
    console.error('Respond request error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  } finally {
    conn.release();
  }
});

// GET /api/matches/agreement/:id
router.get('/agreement/:id', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT cr.*,
              pa.first_name AS a_first_name, pa.last_name AS a_last_name, ua.email AS a_email,
              pb.first_name AS b_first_name, pb.last_name AS b_last_name, ub.email AS b_email
       FROM confirmed_roommates cr
       LEFT JOIN profiles pa ON pa.user_id = cr.student_a_id
       LEFT JOIN users ua ON ua.id = cr.student_a_id
       LEFT JOIN profiles pb ON pb.user_id = cr.student_b_id
       LEFT JOIN users ub ON ub.id = cr.student_b_id
       WHERE cr.id = ? AND (cr.student_a_id = ? OR cr.student_b_id = ?)`,
      [req.params.id, req.user.id, req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Agreement not found.' });
    }
    return res.json({ success: true, agreement: rows[0] });
  } catch (err) {
    console.error('Get agreement error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/matches/agreement/:id
router.put('/agreement/:id', protect, async (req, res) => {
  const { quiet_hours, cleaning_schedule, guest_policy, shared_expenses, sign } = req.body;
  try {
    const [rows] = await db.query(
      'SELECT * FROM confirmed_roommates WHERE id = ? AND (student_a_id = ? OR student_b_id = ?)',
      [req.params.id, req.user.id, req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Agreement not found.' });
    }
    const ag = rows[0];
    const isA = ag.student_a_id === req.user.id;
    const aSigned = sign ? (isA ? 1 : ag.student_a_signed) : ag.student_a_signed;
    const bSigned = sign ? (!isA ? 1 : ag.student_b_signed) : ag.student_b_signed;
    const bothSigned = aSigned && bSigned ? 1 : 0;

    await db.query(
      `UPDATE confirmed_roommates
       SET quiet_hours = COALESCE(?, quiet_hours),
           cleaning_schedule = COALESCE(?, cleaning_schedule),
           guest_policy = COALESCE(?, guest_policy),
           shared_expenses = COALESCE(?, shared_expenses),
           student_a_signed = ?,
           student_b_signed = ?,
           agreement_signed = ?
       WHERE id = ?`,
      [
        quiet_hours ?? null,
        cleaning_schedule ?? null,
        guest_policy ?? null,
        shared_expenses ?? null,
        aSigned,
        bSigned,
        bothSigned,
        ag.id,
      ]
    );

    return res.json({ success: true, message: sign ? 'Agreement signed!' : 'Agreement clauses updated!' });
  } catch (err) {
    console.error('Update agreement error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/matches/agreement/:id/sign (backwards-compatible)
router.put('/agreement/:id/sign', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM confirmed_roommates WHERE id = ? AND (student_a_id = ? OR student_b_id = ?)',
      [req.params.id, req.user.id, req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Agreement not found.' });
    }
    const ag = rows[0];
    const isA = ag.student_a_id === req.user.id;
    const aSigned = isA ? 1 : ag.student_a_signed;
    const bSigned = !isA ? 1 : ag.student_b_signed;
    await db.query(
      'UPDATE confirmed_roommates SET student_a_signed = ?, student_b_signed = ?, agreement_signed = ? WHERE id = ?',
      [aSigned, bSigned, aSigned && bSigned ? 1 : 0, ag.id]
    );
    return res.json({ success: true, message: 'Roommate agreement signed!' });
  } catch (err) {
    console.error('Sign agreement error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
