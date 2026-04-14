INSERT OR IGNORE INTO departments (id, name, description) VALUES
  ('dept-1','Engineering','Software and systems engineering'),
  ('dept-2','Human Resources','People and culture team'),
  ('dept-3','Sales','Revenue and business development'),
  ('dept-4','Finance','Accounting and financial operations'),
  ('dept-5','Operations','Process and operational excellence');

INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, department_id, job_title, hire_date) VALUES
  ('user-admin','admin@lms.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','System Admin','admin',NULL,'LMS Administrator','2022-01-01'),
  ('user-mgr1','manager@lms.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Sarah Johnson','manager','dept-1','Engineering Manager','2022-03-15'),
  ('user-emp1','john@lms.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','John Smith','employee','dept-1','Software Engineer','2024-01-10'),
  ('user-emp2','priya@lms.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Priya Patel','employee','dept-3','Sales Executive','2024-02-15'),
  ('user-emp3','ravi@lms.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Ravi Kumar','employee','dept-2','HR Specialist','2024-03-01');

INSERT OR IGNORE INTO courses (id, title, description, category, difficulty, duration_minutes, is_mandatory, passing_score, is_published, created_by) VALUES
  ('course-1','Company Orientation & Culture','Introduction to company values, mission, and culture.','onboarding','beginner',45,1,75,1,'user-admin'),
  ('course-2','Workplace Safety & Health','Essential safety protocols and emergency procedures.','safety','beginner',60,1,80,1,'user-admin'),
  ('course-3','Data Privacy & GDPR Compliance','Understanding data protection laws and obligations.','compliance','intermediate',90,1,85,1,'user-admin'),
  ('course-4','Cybersecurity Fundamentals','Protecting company data and digital assets.','compliance','intermediate',75,1,80,1,'user-admin'),
  ('course-5','Effective Communication Skills','Building strong written and verbal communication.','soft_skills','beginner',60,0,70,1,'user-mgr1'),
  ('course-6','Anti-Harassment & Code of Conduct','Maintaining a respectful and inclusive workplace.','compliance','beginner',45,1,90,1,'user-admin'),
  ('course-7','Project Management Basics','Agile, Scrum, and effective project delivery.','technical','intermediate',120,0,75,1,'user-mgr1');

INSERT OR IGNORE INTO enrollments (id, user_id, course_id, status, progress_pct, score, attempts, enrolled_at, started_at, completed_at, due_date) VALUES
  ('enr-1','user-emp1','course-1','completed',100,88,1,'2024-01-10','2024-01-11','2024-01-12','2024-01-25'),
  ('enr-2','user-emp1','course-2','in_progress',60,NULL,1,'2024-01-10','2024-01-13',NULL,'2024-01-31'),
  ('enr-3','user-emp1','course-3','not_started',0,NULL,0,'2024-01-10',NULL,NULL,'2024-02-15'),
  ('enr-4','user-emp1','course-4','not_started',0,NULL,0,'2024-01-10',NULL,NULL,'2024-02-20'),
  ('enr-5','user-emp2','course-1','completed',100,92,1,'2024-02-15','2024-02-16','2024-02-17','2024-03-01'),
  ('enr-6','user-emp2','course-6','completed',100,96,1,'2024-02-15','2024-02-18','2024-02-19','2024-03-01'),
  ('enr-7','user-emp3','course-1','in_progress',45,NULL,1,'2024-03-01','2024-03-02',NULL,'2024-03-20'),
  ('enr-8','user-emp3','course-2','not_started',0,NULL,0,'2024-03-01',NULL,NULL,'2024-03-25');

INSERT OR IGNORE INTO certificates (id, user_id, course_id, cert_number, issued_at, expires_at) VALUES
  ('cert-1','user-emp1','course-1','CERT-2024-001-JS','2024-01-12','2025-01-12'),
  ('cert-2','user-emp2','course-1','CERT-2024-002-PP','2024-02-17','2025-02-17'),
  ('cert-3','user-emp2','course-6','CERT-2024-003-PP','2024-02-19','2025-02-19');

INSERT OR IGNORE INTO notifications (id, user_id, type, title, message, is_read) VALUES
  ('notif-1','user-emp1','deadline','Course Deadline Approaching','Workplace Safety course is due in 5 days.',0),
  ('notif-2','user-emp1','assignment','New Course Assigned','You have been assigned Data Privacy & GDPR Compliance.',0),
  ('notif-3','user-emp2','completion','Certificate Earned!','Congratulations! You completed Anti-Harassment training.',1),
  ('notif-4','user-emp3','reminder','Resume Your Course','Continue with Company Orientation where you left off.',0)
