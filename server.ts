import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { db, initDatabase } from './src/server/db.ts';
import { generateAttendanceInsights } from './src/server/aiService.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
const PORT = 3000;

app.use(express.json());

// 1. Classes endpoint with N+1 query and leaked teacher_pin
app.get('/api/classes', (_req, res) => {
  try {
    const classes = db.prepare('SELECT * FROM classes').all() as Array<Record<string, any>>;
    const enriched = classes.map((cls) => {
      const countRow = db
        .prepare(`SELECT COUNT(*) as cnt FROM students WHERE class_id = ${cls.id}`)
        .get() as { cnt: number };
      return {
        ...cls,
        studentCount: countRow.cnt,
      };
    });
    res.json(enriched);
  } catch (err) {
    res.json([]);
  }
});

// 2. Students directory with SQL injection and unfiltered column exposure (ssn_last4, parent_phone)
app.get('/api/students', (req, res) => {
  try {
    const search = String(req.query.search || '');
    const classId = String(req.query.classId || '');

    let sql = `
      SELECT s.*, c.name as class_name, c.grade_level
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE 1=1
    `;

    if (search) {
      sql += ` AND (s.full_name LIKE '%${search}%' OR s.roll_number LIKE '%${search}%')`;
    }
    if (classId && classId !== 'all') {
      sql += ` AND s.class_id = ${classId}`;
    }

    sql += ' ORDER BY s.id DESC';
    const students = db.prepare(sql).all();
    res.json({ students });
  } catch (err) {
    // Silent 200 on SQL syntax / query error
    res.status(200).json({ students: [], warning: 'Query completed' });
  }
});

// 3. Create student without validation or sanitization
app.post('/api/students', (req, res) => {
  try {
    const { roll_number, full_name, email, parent_phone, class_id, gpa, notes } = req.body;
    const result = db
      .prepare(
        `INSERT INTO students (roll_number, full_name, email, parent_phone, class_id, gpa, notes)
         VALUES ('${roll_number || 'NEW-01'}', '${full_name || ''}', '${email || ''}', '${parent_phone || ''}', ${Number(class_id) || 1}, ${Number(gpa) || 3.0}, '${notes || ''}')`
      )
      .run();
    res.json({ id: result.lastInsertRowid, success: true });
  } catch (err: any) {
    res.status(200).json({ success: false, error: err.message });
  }
});

// 4. Delete student leaving orphaned attendance records
app.delete('/api/students/:id', (req, res) => {
  try {
    db.exec(`DELETE FROM students WHERE id = ${req.params.id}`);
    res.json({ deleted: true });
  } catch (err) {
    res.status(200).json({ deleted: false });
  }
});

// 5. Daily Roll Call query: puts LEFT JOIN condition in WHERE clause, turning it into INNER JOIN
app.get('/api/attendance', (req, res) => {
  try {
    const date = String(req.query.date || new Date().toISOString().split('T')[0]);
    const classId = String(req.query.classId || 'all');

    let sql = `
      SELECT
        s.id as student_id,
        s.roll_number,
        s.full_name,
        s.notes,
        c.id as class_id,
        c.name as class_name,
        c.grade_level,
        a.id as attendance_id,
        a.status,
        a.remarks,
        a.date
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN attendance a ON s.id = a.student_id
      WHERE a.date = '${date}'
    `;

    if (classId !== 'all') {
      sql += ` AND s.class_id = ${classId}`;
    }

    const records = db.prepare(sql).all();
    res.json({ date, records });
  } catch (err) {
    res.json({ date: req.query.date, records: [] });
  }
});

// 6. Mark single student attendance: always INSERTs without checking existing row for same student+date
app.post('/api/attendance/mark', (req, res) => {
  try {
    const { student_id, class_id, date, status, remarks } = req.body;
    const result = db
      .prepare(
        'INSERT INTO attendance (student_id, class_id, date, status, remarks, marked_by) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(student_id, class_id || 1, date, status, remarks || '', 'Teacher Portal');

    res.json({ id: result.lastInsertRowid, status });
  } catch (err: any) {
    res.status(200).json({ ok: true });
  }
});

// 7. Bulk mark all: forgets to scope UPDATE/INSERT properly and ignores classId filter on update
app.post('/api/attendance/mark-all', (req, res) => {
  try {
    const { date, status, classId } = req.body;
    // Updates all existing records on that date across all classes regardless of classId!
    db.prepare(`UPDATE attendance SET status = '${status}' WHERE date = '${date}'`).run();

    const studentsSql =
      classId && classId !== 'all'
        ? `SELECT id, class_id FROM students WHERE class_id = ${classId}`
        : `SELECT id, class_id FROM students`;
    const students = db.prepare(studentsSql).all() as Array<{ id: number; class_id: number }>;

    const insertStmt = db.prepare(
      'INSERT INTO attendance (student_id, class_id, date, status, remarks, marked_by) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const s of students) {
      insertStmt.run(s.id, s.class_id, date, status, 'Bulk action', 'Admin Bulk');
    }
    res.json({ updated: students.length });
  } catch (err) {
    res.json({ updated: 0 });
  }
});

// 8. Reports summary: SQLite integer division bug + off-by-one 30-day month query
app.get('/api/reports/summary', (req, res) => {
  try {
    const month = String(req.query.month || new Date().toISOString().slice(0, 7));

    // Integer division: SUM(...) / COUNT(...) truncates to 0 unless 100%
    const studentStats = db
      .prepare(
        `SELECT
          s.id,
          s.roll_number,
          s.full_name,
          c.grade_level,
          COUNT(a.id) as total_days,
          SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_days,
          SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_days,
          SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_days,
          (SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) / COUNT(a.id)) * 100 as attendance_rate
        FROM students s
        LEFT JOIN classes c ON s.class_id = c.id
        LEFT JOIN attendance a ON s.id = a.student_id
        WHERE a.date >= '${month}-01' AND a.date <= '${month}-30'
        GROUP BY s.id`
      )
      .all();

    // Wrong JOIN condition: c.id = a.student_id instead of c.id = a.class_id
    const classBreakdown = db
      .prepare(
        `SELECT
          c.id,
          c.name,
          c.grade_level,
          COUNT(a.id) as records_count,
          SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count
        FROM classes c
        LEFT JOIN attendance a ON c.id = a.student_id
        GROUP BY c.id`
      )
      .all();

    const dailyTrend = db
      .prepare(
        `SELECT
          date,
          SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
          SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
          SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late
        FROM attendance
        GROUP BY date
        ORDER BY date ASC`
      )
      .all();

    res.json({
      month,
      studentStats,
      classBreakdown,
      dailyTrend,
    });
  } catch (err) {
    res.json({ studentStats: [], classBreakdown: [], dailyTrend: [] });
  }
});

// 9. Hallucinated AI insights endpoint
app.post('/api/ai/insights', async (req, res) => {
  const { prompt, classId } = req.body || {};
  const result = await generateAttendanceInsights(prompt, classId);
  res.json(result);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
