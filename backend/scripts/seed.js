const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function seed() {
  const conn = await db.getConnection();
  try {
    console.log('Seeding ResMate database...');
    await conn.beginTransaction();

    const passwordHash = await bcrypt.hash('password123', 10);

    // 1. Ensure Demo University exists
    const [unis] = await conn.query('SELECT id FROM universities LIMIT 1');
    let uniId = unis[0]?.id;
    if (!uniId) {
      const [uRes] = await conn.query(
        "INSERT INTO universities (name, short_name, country, city, website) VALUES ('Demo University', 'DEMO', 'South Africa', 'Johannesburg', 'https://demo.university.ac.za')"
      );
      uniId = uRes.insertId;
    }

    // 2. Residences & Rooms
    await conn.query('DELETE FROM conflict_reports');
    await conn.query('DELETE FROM confirmed_roommates');
    await conn.query('DELETE FROM roommate_requests');
    await conn.query('DELETE FROM timetable');
    await conn.query('DELETE FROM announcements');
    await conn.query('DELETE FROM events');
    await conn.query('DELETE FROM room_assignments');
    await conn.query('DELETE FROM rooms');
    await conn.query('DELETE FROM residences');
    await conn.query('DELETE FROM preferences');
    await conn.query('DELETE FROM profiles');
    await conn.query('DELETE FROM users');

    const [res1] = await conn.query(
      "INSERT INTO residences (university_id, name, address, total_rooms, gender_restriction, description) VALUES (?, 'Tugwell Hall', 'North Campus, Ring Road', 40, 'No Restriction', 'Modern residence close to Computer Science & Library.')",
      [uniId]
    );
    const [res2] = await conn.query(
      "INSERT INTO residences (university_id, name, address, total_rooms, gender_restriction, description) VALUES (?, 'Leo Marquard Hall', 'Upper Campus East', 35, 'Male', 'Quiet academic-focused residence near Commerce.')",
      [uniId]
    );
    const [res3] = await conn.query(
      "INSERT INTO residences (university_id, name, address, total_rooms, gender_restriction, description) VALUES (?, 'Fuller Hall', 'Middle Campus Avenue', 30, 'Female', 'Historic residence with 24/7 study lounges.')",
      [uniId]
    );

    const [r1] = await conn.query(
      "INSERT INTO rooms (residence_id, room_number, floor, capacity, current_occupancy, room_type, is_available, monthly_cost, amenities) VALUES (?, 'B204', 2, 2, 1, 'Double', 1, 4200.00, 'Wi-Fi, Desk, Wardrobe, Heater')",
      [res1.insertId]
    );
    const [r2] = await conn.query(
      "INSERT INTO rooms (residence_id, room_number, floor, capacity, current_occupancy, room_type, is_available, monthly_cost, amenities) VALUES (?, 'B205', 2, 2, 1, 'Double', 1, 4200.00, 'Wi-Fi, Desk, Wardrobe')",
      [res1.insertId]
    );
    const [r3] = await conn.query(
      "INSERT INTO rooms (residence_id, room_number, floor, capacity, current_occupancy, room_type, is_available, monthly_cost, amenities) VALUES (?, 'A102', 1, 2, 1, 'Double', 1, 3900.00, 'Wi-Fi, Desk, Balcony')",
      [res2.insertId]
    );
    const [r4] = await conn.query(
      "INSERT INTO rooms (residence_id, room_number, floor, capacity, current_occupancy, room_type, is_available, monthly_cost, amenities) VALUES (?, 'C301', 3, 2, 1, 'Double', 1, 4100.00, 'Wi-Fi, En-suite, Desk')",
      [res3.insertId]
    );

    // 3. Users, Profiles, Preferences
    const usersData = [
      {
        email: 'teststudent@demo.ac.za',
        role: 'student',
        first_name: 'Alex',
        last_name: 'Ndlovu',
        gender: 'Male',
        course: 'BSc Computer Science & Data Analytics',
        year: 2,
        studentNo: 'NDLALE001',
        photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
        bio: 'Second-year CS student who enjoys coding, gym, and quiet study evenings.',
        roomId: r1.insertId,
        pref: {
          sleep_time: '23:00 - 07:00',
          study_habit: 'Quiet / Night Owl',
          cleanliness_level: 5,
          social_preference: 'Ambivert',
          noise_tolerance: 'Low',
          smoking_preference: 'Non-Smoker',
          pet_preference: 'No Pets',
          hobbies: 'Coding, Gym, Gaming, Coffee',
        },
      },
      {
        email: 'sarah.mitchell@demo.ac.za',
        role: 'student',
        first_name: 'Sarah',
        last_name: 'Mitchell',
        gender: 'Female',
        course: 'BSc Computer Science',
        year: 2,
        studentNo: 'MTCSAR002',
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
        bio: 'Focused CS student looking for a tidy, respectful roommate.',
        roomId: r2.insertId,
        pref: {
          sleep_time: '23:00 - 07:00',
          study_habit: 'Quiet / Night Owl',
          cleanliness_level: 5,
          social_preference: 'Ambivert',
          noise_tolerance: 'Low',
          smoking_preference: 'Non-Smoker',
          pet_preference: 'No Pets',
          hobbies: 'Coding, Gym, Coffee, Reading',
        },
      },
      {
        email: 'david.khumalo@demo.ac.za',
        role: 'student',
        first_name: 'David',
        last_name: 'Khumalo',
        gender: 'Male',
        course: 'BCom Accounting',
        year: 1,
        studentNo: 'KHMDA005',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
        bio: 'First-year accounting student, plays acoustic guitar on weekends.',
        roomId: r3.insertId,
        pref: {
          sleep_time: '22:00 - 06:00',
          study_habit: 'Background Music',
          cleanliness_level: 4,
          social_preference: 'Extrovert',
          noise_tolerance: 'Moderate',
          smoking_preference: 'Non-Smoker',
          pet_preference: 'No Pets',
          hobbies: 'Gym, Gaming, Music, Sports',
        },
      },
      {
        email: 'amina.patel@demo.ac.za',
        role: 'student',
        first_name: 'Amina',
        last_name: 'Patel',
        gender: 'Female',
        course: 'BEng Electrical & Mechatronics',
        year: 2,
        studentNo: 'PTLAMI009',
        photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
        bio: 'Engineering student who values quiet study hours and clean shared spaces.',
        roomId: r4.insertId,
        pref: {
          sleep_time: '00:00 - 08:00',
          study_habit: 'Quiet / Night Owl',
          cleanliness_level: 5,
          social_preference: 'Introvert',
          noise_tolerance: 'Low',
          smoking_preference: 'Non-Smoker',
          pet_preference: 'No Pets',
          hobbies: 'Reading, Robotics, Coffee',
        },
      },
      {
        email: 'admin@demo.ac.za',
        role: 'residence_officer',
        first_name: 'Dr. K.',
        last_name: 'Mthembu',
        gender: 'Female',
        course: 'Residence Administration',
        year: null,
        studentNo: 'STAFF001',
        photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
        bio: 'Senior Residence Warden & Housing Officer.',
        roomId: null,
        pref: null,
      },
    ];

    const userIds = {};
    for (const u of usersData) {
      const [uRes] = await conn.query(
        'INSERT INTO users (university_id, email, password, role) VALUES (?, ?, ?, ?)',
        [uniId, u.email, passwordHash, u.role]
      );
      const uid = uRes.insertId;
      userIds[u.email] = uid;

      await conn.query(
        `INSERT INTO profiles (user_id, first_name, last_name, gender, profile_photo_url, bio, course_of_study, year_of_study, student_number, is_profile_complete)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [uid, u.first_name, u.last_name, u.gender, u.photo, u.bio, u.course, u.year, u.studentNo]
      );

      if (u.pref) {
        await conn.query(
          `INSERT INTO preferences (user_id, sleep_time, study_habit, cleanliness_level, social_preference, noise_tolerance, smoking_preference, pet_preference, hobbies)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uid,
            u.pref.sleep_time,
            u.pref.study_habit,
            u.pref.cleanliness_level,
            u.pref.social_preference,
            u.pref.noise_tolerance,
            u.pref.smoking_preference,
            u.pref.pet_preference,
            u.pref.hobbies,
          ]
        );
      }

      if (u.roomId) {
        await conn.query(
          "INSERT INTO room_assignments (room_id, user_id, start_date, status) VALUES (?, ?, CURDATE(), 'Active')",
          [u.roomId, uid]
        );
      }
    }

    // 4. Incoming roommate request from David to Alex
    await conn.query(
      "INSERT INTO roommate_requests (sender_id, receiver_id, compatibility_score, message, status) VALUES (?, ?, 84.00, 'Hey Alex! Would love to team up for Tugwell Hall this semester.', 'pending')",
      [userIds['david.khumalo@demo.ac.za'], userIds['teststudent@demo.ac.za']]
    );

    // 5. Timetable for Alex
    const alexId = userIds['teststudent@demo.ac.za'];
    await conn.query(
      `INSERT INTO timetable (user_id, subject_name, subject_code, day_of_week, start_time, end_time, venue, lecturer) VALUES
       (?, 'Computer Science Algorithms', 'CSC2001F', 'Monday', '09:00:00', '10:45:00', 'Leslie Social 2A', 'Prof. M. Johnson'),
       (?, 'Systems Analysis & Design', 'INF2009F', 'Monday', '11:15:00', '12:45:00', 'Commerce Building 102', 'Dr. K. Naidoo'),
       (?, 'Applied Mathematics & Linear Algebra', 'MAM2000W', 'Tuesday', '14:00:00', '15:30:00', 'Mathematics Hall B', 'Dr. S. Botha')`,
      [alexId, alexId, alexId]
    );

    // 6. Announcements & Events
    const adminId = userIds['admin@demo.ac.za'];
    await conn.query(
      `INSERT INTO announcements (university_id, posted_by, title, body, category, is_pinned) VALUES
       (?, ?, 'Semester 1 Roommate Agreement Window Open', 'All students in residence must confirm mutual roommate selections before March 15th to guarantee room allocations.', 'Accommodation', 1),
       (?, ?, 'Annual Societies & Sports Festival', 'Join sports clubs, coding societies, and campus initiatives on University Plaza this Thursday.', 'Campus Life', 0),
       (?, ?, 'Library 24/7 Study Hours', 'Main library quiet study zones and computer terminals will remain open 24 hours during test weeks.', 'Academic', 0)`,
      [uniId, adminId, uniId, adminId, uniId, adminId]
    );

    await conn.query(
      `INSERT INTO events (university_id, title, description, venue, event_date, start_time, end_time, organizer, is_free) VALUES
       (?, 'ResMate Welcome Mixer', 'Meet fellow residence students and potential roommates over coffee.', 'Tugwell Dining Hall', DATE_ADD(CURDATE(), INTERVAL 3 DAY), '17:00:00', '19:00:00', 'Residence Committee', 1),
       (?, 'CS & Tech Society Hackathon', '24-hour student coding challenge with prizes.', 'Leslie Social 1A', DATE_ADD(CURDATE(), INTERVAL 7 DAY), '09:00:00', '17:00:00', 'TechSoc', 1)`,
      [uniId, uniId]
    );

    // 7. Sample conflict report
    await conn.query(
      "INSERT INTO conflict_reports (reporter_id, reported_user_id, category, description, status) VALUES (?, ?, 'Noise', 'Late night music past quiet hours in B-block.', 'open')",
      [userIds['amina.patel@demo.ac.za'], userIds['david.khumalo@demo.ac.za']]
    );

    // 8. Sample student tasks & maintenance ticket for Alex
    await conn.query(
      `INSERT INTO student_tasks (user_id, title, course_code, due_date, priority, is_done) VALUES
       (?, 'Submit Algorithms Lab 3', 'CSC2001F', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'High', 0),
       (?, 'Sign Semester 1 Roommate Agreement', 'RES', DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'Medium', 0),
       (?, 'Read Systems Analysis Chapter 4', 'INF2009F', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Low', 1)`,
      [alexId, alexId, alexId]
    );

    await conn.query(
      `INSERT INTO maintenance_requests (user_id, room_number, category, urgency, description, status) VALUES
       (?, 'Tugwell Hall • B204', 'Wi-Fi / Network', 'High', 'Desk Ethernet port is loose and Wi-Fi drops near window.', 'in_progress')`,
      [alexId]
    );

    await conn.commit();
    console.log('Seed completed successfully!');
    console.log('Demo Student: teststudent@demo.ac.za / password123');
    console.log('Demo Admin:   admin@demo.ac.za / password123');
  } catch (err) {
    await conn.rollback();
    console.error('Seed error:', err);
    process.exitCode = 1;
  } finally {
    conn.release();
    process.exit();
  }
}

seed();
