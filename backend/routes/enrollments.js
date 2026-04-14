const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.post('/', authMiddleware, (req, res) => {
  try {
    const { course_id, user_id, due_date } = req.body;
    const db = getDb();
    const targetUserId = (req.user.role !== 'employee' && user_id) ? user_id : req.user.id;
    if (db.getRow('SELECT id FROM enrollments WHERE user_id=? AND course_id=?', [targetUserId, course_id])) return res.status(409).json({ error: 'Already enrolled' });
    const course = db.getRow('SELECT id,title FROM courses WHERE id=? AND is_published=1', [course_id]);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const id = uuidv4();
    db.execute('INSERT INTO enrollments (id,user_id,course_id,status,progress_pct,due_date) VALUES (?,?,?,?,0,?)', [id, targetUserId, course_id, 'not_started', due_date||null]);
    db.execute('INSERT INTO notifications (id,user_id,type,title,message) VALUES (?,?,?,?,?)', [uuidv4(), targetUserId, 'assignment', 'New Course Assigned', 'You have been enrolled in "'+course.title+'".']);
    res.status(201).json(db.getRow('SELECT * FROM enrollments WHERE id=?', [id]));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/my', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    res.json(db.getAll('SELECT e.*,c.title,c.category,c.duration_minutes,c.is_mandatory,c.passing_score,c.difficulty FROM enrollments e JOIN courses c ON e.course_id=c.id WHERE e.user_id=? ORDER BY e.enrolled_at DESC', [req.user.id]));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/team', authMiddleware, requireRole('admin','manager'), (req, res) => {
  try {
    const db = getDb();
    res.json(db.getAll('SELECT e.*,c.title as course_title,c.category,c.is_mandatory,u.full_name as employee_name,u.email,d.name as department FROM enrollments e JOIN courses c ON e.course_id=c.id JOIN users u ON e.user_id=u.id LEFT JOIN departments d ON u.department_id=d.id ORDER BY e.enrolled_at DESC'));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id/progress', authMiddleware, (req, res) => {
  try {
    const { progress_pct, status, score } = req.body;
    const db = getDb();
    const enrollment = db.getRow('SELECT * FROM enrollments WHERE id=?', [req.params.id]);
    if (!enrollment) return res.status(404).json({ error: 'Not found' });
    if (enrollment.user_id !== req.user.id && req.user.role === 'employee') return res.status(403).json({ error: 'Not your enrollment' });
    const sets = ['updated_at=?']; const params = [new Date().toISOString()];
    if (progress_pct !== undefined) { sets.push('progress_pct=?'); params.push(Math.min(100, Math.max(0, progress_pct))); }
    if (status) { sets.push('status=?'); params.push(status); }
    if (score !== undefined) { sets.push('score=?'); params.push(score); }
    if (!enrollment.started_at) { sets.push('started_at=?'); params.push(new Date().toISOString()); sets.push('attempts=attempts+1'); }
    if (status === 'completed') {
      sets.push('completed_at=?'); params.push(new Date().toISOString());
      sets.push('progress_pct=100');
      try {
        const certNum = 'CERT-'+new Date().getFullYear()+'-'+Math.random().toString(36).substr(2,6).toUpperCase();
        db.execute('INSERT INTO certificates (id,user_id,course_id,cert_number,expires_at) VALUES (?,?,?,?,?)', [uuidv4(), enrollment.user_id, enrollment.course_id, certNum, new Date(Date.now()+365*24*60*60*1000).toISOString().split('T')[0]]);
        const c = db.getRow('SELECT title FROM courses WHERE id=?', [enrollment.course_id]);
        db.execute('INSERT INTO notifications (id,user_id,type,title,message) VALUES (?,?,?,?,?)', [uuidv4(), enrollment.user_id, 'completion', 'Course Completed!', 'You completed "'+(c?c.title:'')+'"! Certificate issued.']);
      } catch(e) {}
    }
    params.push(req.params.id);
    db.execute('UPDATE enrollments SET '+sets.join(',')+' WHERE id=?', params);
    res.json(db.getRow('SELECT * FROM enrollments WHERE id=?', [req.params.id]));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', authMiddleware, requireRole('admin','manager'), (req, res) => {
  try {
    const db = getDb();
    db.execute('DELETE FROM enrollments WHERE id=?', [req.params.id]);
    res.json({ message: 'Removed' });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
