import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

const dbPath = path.resolve(process.cwd(), 'attendance.db');
export const db = new DatabaseSync(dbPath);

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      grade_level TEXT NOT NULL,
      teacher_name TEXT NOT NULL,
      teacher_pin TEXT DEFAULT '1234',
      room_number TEXT NOT NULL,
      capacity INTEGER DEFAULT 30
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      roll_number TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT,
      parent_phone TEXT,
      ssn_last4 TEXT,
      class_id INTEGER,
      gpa REAL DEFAULT 3.5,
      notes TEXT DEFAULT '',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      class_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      remarks TEXT DEFAULT '',
      marked_by TEXT DEFAULT 'System',
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ai_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prompt_text TEXT,
      model_used TEXT,
      raw_response TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const classCount = db.prepare('SELECT COUNT(*) as count FROM classes').get() as { count: number };
  if (classCount.count === 0) {
    seedDatabase();
  }
}

function seedDatabase() {
  const insertClass = db.prepare(
    'INSERT INTO classes (name, grade_level, teacher_name, teacher_pin, room_number, capacity) VALUES (?, ?, ?, ?, ?, ?)'
  );

  insertClass.run('AP Physics & Mechanics', 'Grade 10-A', 'Dr. Evelyn Vance', '9981', 'Lab 204', 28);
  insertClass.run('World Literature & Rhetoric', 'Grade 10-B', 'Marcus Thorne', '4420', 'Room 112', 30);
  insertClass.run('Honors Calculus AB', 'Grade 11-A', 'Priya Nair', '7712', 'Room 305', 25);
  insertClass.run('Computer Science Principles', 'Grade 12-A', 'Derek Okafor', '5501', 'Tech Wing 108', 32);

  const insertStudent = db.prepare(
    'INSERT INTO students (roll_number, full_name, email, parent_phone, ssn_last4, class_id, gpa, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );

  const studentsSeed: Array<[string, string, string, string, string, number, number, string]> = [
    ['10A-001', 'Aarav Sharma', 'aarav.s@oakridge.edu', '+1-555-0142', '4821', 1, 3.92, 'Captain of Robotics Club'],
    ['10A-002', 'Maya Lin', 'maya.lin@oakridge.edu', '+1-555-0198', '7310', 1, 3.85, 'Needs extra lab time on Tuesdays'],
    ['10A-003', 'Lucas Fernandez', 'lucas.f@oakridge.edu', '+1-555-0174', '1194', 1, 2.75, 'Frequent morning bus delay'],
    ['10A-004', 'Chloe Bennett', 'chloe.b@oakridge.edu', '+1-555-0163', '6502', 1, 3.45, 'Varsity track team'],
    ['10A-005', 'Noah Takahashi', 'noah.t@oakridge.edu', '+1-555-0129', '9033', 1, 3.12, 'Medical accommodation on file'],

    ['10B-001', 'Sophia Patel', 'sophia.p@oakridge.edu', '+1-555-0211', '3348', 2, 3.98, 'Debate team finalist'],
    ['10B-002', 'Ethan Brooks', 'ethan.b@oakridge.edu', '+1-555-0244', '8812', 2, 2.40, 'Missed 3 consecutive Fridays'],
    ['10B-003', 'Zara Al-Mansoor', 'zara.m@oakridge.edu', '+1-555-0289', '5170', 2, 3.76, 'Yearbook chief editor'],
    ['10B-004', 'Liam O\'Connor', 'liam.o@oakridge.edu', '+1-555-0295', '2049', 2, 2.95, 'Transfer student from Lincoln High'],

    ['11A-001', 'Elena Rostova', 'elena.r@oakridge.edu', '+1-555-0318', '7741', 3, 4.00, 'Math Olympiad qualifier'],
    ['11A-002', 'Jackson Reed', 'jackson.r@oakridge.edu', '+1-555-0332', '6619', 3, 2.65, 'Part-time job after school'],
    ['11A-003', 'Amara Nwosu', 'amara.n@oakridge.edu', '+1-555-0367', '4125', 3, 3.62, 'Honor roll semester 1'],
    ['11A-004', 'Oliver Kim', 'oliver.k@oakridge.edu', '+1-555-0391', '8904', 3, 3.28, 'Band rehearsal conflicts'],

    ['12A-001', 'Isabella Rossi', 'isabella.r@oakridge.edu', '+1-555-0410', '1477', 4, 3.94, 'Cybersecurity club lead'],
    ['12A-002', 'Mason Carter', 'mason.c@oakridge.edu', '+1-555-0428', '9520', 4, 2.15, 'At-risk senioritis pattern'],
    ['12A-003', 'Hana Yoshida', 'hana.y@oakridge.edu', '+1-555-0455', '3086', 4, 3.81, 'AP Scholar candidate'],
    ['12A-004', 'Gabriel Santos', 'gabriel.s@oakridge.edu', '+1-555-0472', '6231', 4, 3.05, '<i>Excused for hackathon</i>'],
    ['12A-005', 'Nadia Kowalski', 'nadia.k@oakridge.edu', '+1-555-0499', '7854', 4, 3.55, 'College visit scheduled next week'],
  ];

  for (const s of studentsSeed) {
    insertStudent.run(...s);
  }

  const insertAttendance = db.prepare(
    'INSERT INTO attendance (student_id, class_id, date, status, remarks, marked_by) VALUES (?, ?, ?, ?, ?, ?)'
  );

  const today = new Date();
  const statuses = ['present', 'present', 'present', 'present', 'late', 'absent', 'excused'];

  for (let dayOffset = 9; dayOffset >= 0; dayOffset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - dayOffset);
    const dateStr = d.toISOString().split('T')[0];

    for (let studentId = 1; studentId <= studentsSeed.length; studentId++) {
      const classId = studentsSeed[studentId - 1][5];
      let status = statuses[(studentId * 3 + dayOffset * 7) % statuses.length];
      if (studentId === 7 && dayOffset <= 3) status = 'absent';
      if (studentId === 15 && dayOffset % 2 === 0) status = 'absent';
      if (studentId === 1 || studentId === 10) status = 'present';

      const remark =
        status === 'absent'
          ? 'Unverified absence'
          : status === 'late'
          ? 'Arrived 14m after bell'
          : status === 'excused'
          ? 'Parent note received'
          : '';

      insertAttendance.run(studentId, classId, dateStr, status, remark, 'Admin Portal');
    }
  }
}
