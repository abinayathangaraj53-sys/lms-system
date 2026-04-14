const express = require('express');
const router = express.Router();
const { getDb } = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.get('/', authMiddleware, requireRole('admin','manager'), (req, res) => {
  try {
    const db = getDb();
    res.json(db.getAll(`SELECT u.id,u.email,u.full_name,u.role,u.job_title,u.hire_date,u.is_active,u.last_login,u.created_at,d.name as department_name,
      (SELECT COUNT(*) FROM enrollments e WHERE e.user_id=u.id) as total_courses,
      (SELECT COUNT(*) FROM enrollments e WHERE e.user_id=u.id AND e.status='completed') as completed_courses
      FROM users u LEFT JOIN departments d ON u.department_id=d.id ORDER BY u.created_at DESC`));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', authMiddleware, (req, res) => {
  try {
    if (req.user.role==='employee' && req.user.id!==req.params.id) return res.status(403).json({ error: 'Access denied' });
    const db = getDb();
    const user = db.getRow('SELECT u.id,u.email,u.full_name,u.role,u.job_title,u.hire_date,u.last_login,d.name as department_name FROM users u LEFT JOIN departments d ON u.department_id=d.id WHERE u.id=?', [req.params.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.enrollments = db.getAll('SELECT e.*,c.title,c.category,c.is_mandatory FROM enrollments e JOIN courses c ON e.course_id=c.id WHERE e.user_id=?', [req.params.id]);
    user.certificates = db.getAll('SELECT cert.*,c.title as course_title FROM certificates cert JOIN courses c ON cert.course_id=c.id WHERE cert.user_id=?', [req.params.id]);
    res.json(user);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id', authMiddleware, (req, res) => {
  try {
    if (req.user.role==='employee' && req.user.id!==req.params.id) return res.status(403).json({ error: 'Access denied' });
    const { full_name, job_title, department_id, is_active, role } = req.body;
    const db = getDb();
    const sets=['updated_at=?']; const params=[new Date().toISOString()];
    if (full_name) { sets.push('full_name=?'); params.push(full_name); }
    if (job_title) { sets.push('job_title=?'); params.push(job_title); }
    if (department_id) { sets.push('department_id=?'); params.push(department_id); }
    if (is_active!==undefined && req.user.role==='admin') { sets.push('is_active=?'); params.push(is_active?1:0); }
    if (role && req.user.role==='admin') { sets.push('role=?'); params.push(role); }
    params.push(req.params.id);
    db.execute('UPDATE users SET '+sets.join(',')+' WHERE id=?', params);
    res.json({ message: 'User updated' });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
