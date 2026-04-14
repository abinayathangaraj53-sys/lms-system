const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const { category, search } = req.query;
    let sql = `SELECT c.*,
      (SELECT COUNT(*) FROM modules m WHERE m.course_id=c.id) as module_count,
      (SELECT COUNT(*) FROM enrollments e WHERE e.course_id=c.id) as enrolled_count
      FROM courses c WHERE c.is_published=1`;
    const params = [];
    if (category) { sql += ' AND c.category=?'; params.push(category); }
    if (search) { sql += ' AND (c.title LIKE ? OR c.description LIKE ?)'; params.push('%'+search+'%','%'+search+'%'); }
    sql += ' ORDER BY c.created_at DESC';
    const courses = db.getAll(sql, params);
    if (req.user.role === 'employee') {
      courses.forEach(c => { c.enrollment = db.getRow('SELECT * FROM enrollments WHERE user_id=? AND course_id=?', [req.user.id, c.id]) || null; });
    }
    res.json(courses);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const course = db.getRow('SELECT * FROM courses WHERE id=?', [req.params.id]);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    course.modules = db.getAll('SELECT * FROM modules WHERE course_id=? ORDER BY order_index', [req.params.id]);
    course.module_count = course.modules.length;
    if (req.user.role === 'employee') {
      course.enrollment = db.getRow('SELECT * FROM enrollments WHERE user_id=? AND course_id=?', [req.user.id, req.params.id]) || null;
    }
    res.json(course);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/', authMiddleware, requireRole('admin','manager'), (req, res) => {
  try {
    const { title, description, category, difficulty, duration_minutes, is_mandatory, passing_score } = req.body;
    if (!title || !category || !difficulty) return res.status(400).json({ error: 'title, category, difficulty required' });
    const db = getDb();
    const id = uuidv4();
    db.execute('INSERT INTO courses (id,title,description,category,difficulty,duration_minutes,is_mandatory,passing_score,created_by,is_published) VALUES (?,?,?,?,?,?,?,?,?,1)',
      [id, title, description||'', category, difficulty, duration_minutes||60, is_mandatory?1:0, passing_score||80, req.user.id]);
    res.status(201).json(db.getRow('SELECT * FROM courses WHERE id=?', [id]));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id/stats', authMiddleware, requireRole('admin','manager'), (req, res) => {
  try {
    const db = getDb();
    const stats = db.getRow(`SELECT COUNT(*) as total_enrolled,
      SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status='in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status='not_started' THEN 1 ELSE 0 END) as not_started,
      ROUND(AVG(CASE WHEN score IS NOT NULL THEN score END),1) as avg_score
      FROM enrollments WHERE course_id=?`, [req.params.id]);
    res.json(stats);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
