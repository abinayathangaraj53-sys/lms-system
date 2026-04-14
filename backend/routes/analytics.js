const express = require('express');
const router = express.Router();
const { getDb } = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');

router.get('/overview', authMiddleware, requireRole('admin','manager'), (req, res) => {
  try {
    const db = getDb();
    const totals = db.getRow(`SELECT
      (SELECT COUNT(*) FROM users WHERE role='employee' AND is_active=1) as total_employees,
      (SELECT COUNT(*) FROM courses WHERE is_published=1) as total_courses,
      (SELECT COUNT(*) FROM enrollments) as total_enrollments,
      (SELECT COUNT(*) FROM enrollments WHERE status='completed') as total_completions,
      (SELECT COUNT(*) FROM certificates WHERE is_valid=1) as total_certificates,
      ROUND(100.0*(SELECT COUNT(*) FROM enrollments WHERE status='completed')/MAX((SELECT COUNT(*) FROM enrollments),1),1) as overall_completion_rate`);
    const byCategory = db.getAll(`SELECT c.category, COUNT(e.id) as enrollments,
      SUM(CASE WHEN e.status='completed' THEN 1 ELSE 0 END) as completions,
      ROUND(AVG(e.progress_pct),1) as avg_progress
      FROM courses c LEFT JOIN enrollments e ON c.id=e.course_id WHERE c.is_published=1 GROUP BY c.category`);
    const complianceStatus = db.getAll(`SELECT c.title, COUNT(e.id) as total_enrolled,
      SUM(CASE WHEN e.status='completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN e.due_date < date('now') AND e.status!='completed' THEN 1 ELSE 0 END) as overdue
      FROM courses c LEFT JOIN enrollments e ON c.id=e.course_id WHERE c.is_mandatory=1 GROUP BY c.id ORDER BY overdue DESC`);
    const departmentStats = db.getAll(`SELECT d.name as department, COUNT(DISTINCT u.id) as employee_count,
      COUNT(e.id) as total_enrollments,
      SUM(CASE WHEN e.status='completed' THEN 1 ELSE 0 END) as completions,
      ROUND(100.0*SUM(CASE WHEN e.status='completed' THEN 1 ELSE 0 END)/MAX(COUNT(e.id),1),1) as completion_rate
      FROM departments d LEFT JOIN users u ON u.department_id=d.id AND u.role='employee' AND u.is_active=1
      LEFT JOIN enrollments e ON e.user_id=u.id GROUP BY d.id ORDER BY completion_rate DESC`);
    const overdueEmployees = db.getAll(`SELECT u.full_name,u.email,d.name as department,COUNT(*) as overdue_count
      FROM enrollments e JOIN users u ON e.user_id=u.id LEFT JOIN departments d ON u.department_id=d.id
      WHERE e.due_date < date('now') AND e.status NOT IN ('completed') GROUP BY u.id ORDER BY overdue_count DESC LIMIT 10`);
    res.json({ totals, byCategory, complianceStatus, overdueEmployees, departmentStats });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/compliance', authMiddleware, requireRole('admin','manager'), (req, res) => {
  try {
    const db = getDb();
    res.json(db.getAll(`SELECT u.full_name,u.email,d.name as department,c.title as course_title,c.category,
      e.status,e.progress_pct,e.score,e.due_date,e.completed_at,
      CASE WHEN e.status='completed' THEN 'COMPLIANT'
           WHEN e.due_date < date('now') THEN 'OVERDUE'
           WHEN e.due_date BETWEEN date('now') AND date('now','+7 days') THEN 'DUE_SOON'
           ELSE 'IN_PROGRESS' END as compliance_flag
      FROM enrollments e JOIN users u ON e.user_id=u.id JOIN courses c ON e.course_id=c.id
      LEFT JOIN departments d ON u.department_id=d.id WHERE c.is_mandatory=1
      ORDER BY compliance_flag DESC, e.due_date ASC`));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

const notifRouter = express.Router();
notifRouter.get('/', authMiddleware, (req, res) => {
  try { res.json(getDb().getAll('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50', [req.user.id])); }
  catch(e) { res.status(500).json({ error: e.message }); }
});
notifRouter.get('/unread-count', authMiddleware, (req, res) => {
  try { res.json(getDb().getRow('SELECT COUNT(*) as count FROM notifications WHERE user_id=? AND is_read=0', [req.user.id])); }
  catch(e) { res.status(500).json({ error: e.message }); }
});
notifRouter.patch('/read-all', authMiddleware, (req, res) => {
  try { getDb().execute('UPDATE notifications SET is_read=1 WHERE user_id=?', [req.user.id]); res.json({ message: 'Done' }); }
  catch(e) { res.status(500).json({ error: e.message }); }
});
notifRouter.patch('/:id/read', authMiddleware, (req, res) => {
  try { getDb().execute('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?', [req.params.id, req.user.id]); res.json({ message: 'Done' }); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = { analyticsRouter: router, notifRouter };
