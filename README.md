# 🎓 LearnTrack — Smart LMS Onboarding & Compliance Tracker

A full-stack Learning Management System built from scratch to solve new-employee onboarding delays, tracking issues, and compliance failures.

---

## 📁 Project Structure

```
lms-system/
├── backend/                  # Node.js + Express REST API
│   ├── server.js             # Main entry point
│   ├── db.js                 # SQLite connection & init
│   ├── .env.example          # Environment variables template
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   └── routes/
│       ├── auth.js           # Login, register, logout
│       ├── courses.js        # Course CRUD + stats
│       ├── enrollments.js    # Enroll, track progress
│       ├── users.js          # User management
│       └── analytics.js      # Dashboard analytics + notifications
│
├── frontend/
│   └── index.html            # Complete SPA (no build step needed)
│
└── database/
    ├── schema.sql            # Full SQL schema (14 tables, 2 views, indexes)
    ├── seed.sql              # Demo data (users, courses, enrollments)
    └── lms.db                # SQLite database (auto-created on first run)
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18 or higher
- **npm** v8 or higher

### 1. Install Backend Dependencies

```bash
cd lms-system/backend
npm install
```

### 2. Start the Backend Server

```bash
npm start
# or for auto-reload during development:
npm run dev
```

The server starts at **http://localhost:3001**  
The database is **auto-created and seeded** on first run — no manual setup needed.

### 3. Open the Frontend

Simply open `frontend/index.html` in your browser:

```bash
# Option A — direct open
open ../frontend/index.html

# Option B — serve with any static server
npx serve ../frontend -p 3000
# then visit http://localhost:3000
```

> **Note:** The frontend works in **demo mode** even without the backend running, using built-in mock data.

---

## 🔑 Demo Credentials

| Role     | Email               | Password   |
|----------|---------------------|------------|
| Admin    | admin@lms.com       | Admin@123  |
| Manager  | manager@lms.com     | Admin@123  |
| Employee | john@lms.com        | Admin@123  |
| Employee | priya@lms.com       | Admin@123  |
| Employee | ravi@lms.com        | Admin@123  |

---

## 🗄️ Database Schema

The SQLite database (`database/lms.db`) is created automatically using `database/schema.sql`.

### Tables (14 total)

| Table                   | Purpose                                      |
|-------------------------|----------------------------------------------|
| `departments`           | Company departments                          |
| `users`                 | Employees, managers, admins                  |
| `courses`               | Course catalogue with metadata               |
| `modules`               | Course content modules (video/doc/quiz)      |
| `quiz_questions`        | Quiz questions with options & answers        |
| `learning_paths`        | Ordered sets of courses                      |
| `learning_path_courses` | Junction table for learning path → course    |
| `assignments`           | Course assignments to users/departments      |
| `enrollments`           | User–course enrollment + progress tracking   |
| `module_progress`       | Per-module completion tracking               |
| `quiz_attempts`         | Individual quiz attempts with answers        |
| `certificates`          | Issued completion certificates               |
| `notifications`         | In-app notification system                   |
| `activity_logs`         | Full audit trail of user actions             |
| `compliance_policies`   | Compliance rules with renewal periods        |

### Views

| View                    | Purpose                                      |
|-------------------------|----------------------------------------------|
| `v_employee_dashboard`  | Per-employee aggregated progress stats       |
| `v_course_completion`   | Per-course enrollment & completion rates     |

---

## 🌐 API Endpoints

### Auth
```
POST   /api/auth/login          Login with email & password
POST   /api/auth/register       Register new user
GET    /api/auth/me             Get current user profile
POST   /api/auth/logout         Logout (logs activity)
```

### Courses
```
GET    /api/courses             List all published courses
GET    /api/courses/:id         Get course with modules & quiz
POST   /api/courses             Create course (admin/manager)
PUT    /api/courses/:id         Update course (admin/manager)
GET    /api/courses/:id/stats   Course analytics (admin/manager)
```

### Enrollments
```
POST   /api/enrollments         Enroll user in course
GET    /api/enrollments/my      Get my enrollments
GET    /api/enrollments/team    Get all team enrollments (admin/manager)
PATCH  /api/enrollments/:id/progress  Update progress & status
DELETE /api/enrollments/:id     Remove enrollment (admin/manager)
```

### Users
```
GET    /api/users               List all users (admin/manager)
GET    /api/users/:id           Get user with enrollments & certs
PATCH  /api/users/:id           Update user profile
```

### Analytics
```
GET    /api/analytics/overview    Admin dashboard stats
GET    /api/analytics/compliance  Mandatory course compliance report
```

### Notifications
```
GET    /api/notifications                  Get my notifications
GET    /api/notifications/unread-count     Count unread
PATCH  /api/notifications/:id/read        Mark one as read
PATCH  /api/notifications/read-all        Mark all as read
```

### Misc
```
GET    /api/departments         List all departments
GET    /api/health              API health check
```

---

## 🖥️ Frontend Features

### All Roles
- 🔐 Secure login / registration
- 📊 Personalized dashboard
- 📚 Course library with category filters & search
- 🎬 Simulated course player with progress tracking
- 🏅 Certificate gallery
- 🔔 Real-time notification panel
- 📱 Responsive design

### Employee
- View assigned & mandatory courses
- Filter courses by status (not started / in progress / completed)
- Track progress with visual bars
- Take simulated quizzes
- Earn & download certificates

### Manager
- Team overview table with progress per employee
- Compliance status dashboard
- Department analytics charts

### Admin
- Full analytics dashboard
- Manage all courses (create, view, publish)
- User management table
- Overdue employee tracking
- Compliance policy reports

---

## 🛠️ Resetting the Database

To start fresh with seed data:

```bash
cd backend
npm run reset-db   # deletes lms.db
npm start          # recreates and reseeds automatically
```

---

## 🏗️ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | Vanilla HTML/CSS/JS (no framework)|
| Backend    | Node.js + Express.js              |
| Database   | SQLite via better-sqlite3         |
| Auth       | JWT (jsonwebtoken) + bcryptjs     |
| Fonts      | Syne + DM Sans (Google Fonts)     |

---

## 🔒 Security Features

- JWT-based stateless authentication (24h expiry)
- Password hashing with bcrypt (10 rounds)
- Role-based access control (employee / manager / admin)
- Foreign key constraints enforced
- Activity audit log for all key actions
- WAL journal mode for SQLite concurrency

---

## 📈 Problem → Solution Map

| Problem                          | Solution                                          |
|----------------------------------|---------------------------------------------------|
| Employees don't know what to do  | Personalized dashboard with assigned course list  |
| Tracking progress manually       | Automatic progress % + completion timestamps      |
| Missing compliance deadlines     | Due date tracking + overdue alerts + notifications|
| No certificate management        | Auto-issued certs with expiry tracking            |
| No visibility for managers       | Team overview + department analytics + reports    |
| Technical LMS failures           | Offline-capable frontend with mock data fallback  |
| No audit trail                   | Full activity log table with all key events       |

---

## 📦 Production Deployment Tips

1. Set `NODE_ENV=production` and a strong `JWT_SECRET` in `.env`
2. Use a process manager like PM2: `pm2 start server.js`
3. Put behind Nginx or Caddy as a reverse proxy
4. Schedule a cron job to send deadline reminder notifications
5. Back up `database/lms.db` regularly (it's just a file!)
6. For scale: migrate SQLite → PostgreSQL by swapping `better-sqlite3` for `pg`
