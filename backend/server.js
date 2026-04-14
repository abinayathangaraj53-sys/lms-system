const express = require('express');
const cors = require('cors');
const path = require('path');

const { initDb } = require('./db');
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');
const userRoutes = require('./routes/users');
const { analyticsRouter, notifRouter } = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use('/api/auth',          authRoutes);
app.use('/api/courses',       courseRoutes);
app.use('/api/enrollments',   enrollmentRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/analytics',     analyticsRouter);
app.use('/api/notifications', notifRouter);

app.get('/api/departments', async (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = await getDb();
    res.json(await db.all('SELECT * FROM departments ORDER BY name'));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), service: 'Smart LMS API' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log('\n========================================');
    console.log('  Smart LMS Backend Running!');
    console.log('  http://localhost:' + PORT);
    console.log('  Health: http://localhost:' + PORT + '/api/health');
    console.log('========================================');
    console.log('\n  Demo Logins (password: Admin@123)');
    console.log('  Admin:    admin@lms.com');
    console.log('  Manager:  manager@lms.com');
    console.log('  Employee: john@lms.com\n');
  });
}

start().catch(console.error);
module.exports = app;
