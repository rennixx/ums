-- Initial database setup
-- Run this script to create necessary extensions and initial data

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create initial roles if they don't exist
INSERT INTO "roles" (id, name, description, permissions, created_at, updated_at) 
VALUES 
  (gen_random_uuid(), 'SUPER_ADMIN', 'Super Administrator with full system access', '[]'::json[], NOW(), NOW()),
  (gen_random_uuid(), 'ADMIN', 'Administrator with administrative privileges', '[]'::json[], NOW(), NOW()),
  (gen_random_uuid(), 'FACULTY', 'Faculty member with teaching privileges', '[]'::json[], NOW(), NOW()),
  (gen_random_uuid(), 'STUDENT', 'Student with learning privileges', '[]'::json[], NOW(), NOW())
ON CONFLICT (name) DO NOTHING;

-- Create initial departments
INSERT INTO "departments" (id, code, name, description, created_at, updated_at)
VALUES
  (gen_random_uuid(), 'CS', 'Computer Science', 'Department of Computer Science and Engineering', NOW(), NOW()),
  (gen_random_uuid(), 'MATH', 'Mathematics', 'Department of Mathematics', NOW(), NOW()),
  (gen_random_uuid(), 'ENG', 'English', 'Department of English Literature', NOW(), NOW()),
  (gen_random_uuid(), 'PHYS', 'Physics', 'Department of Physics', NOW(), NOW()),
  (gen_random_uuid(), 'CHEM', 'Chemistry', 'Department of Chemistry', NOW(), NOW())
ON CONFLICT (code) DO NOTHING;

-- Create initial programs
INSERT INTO "programs" (id, department_id, code, name, description, degree_type, credit_hours, created_at, updated_at)
SELECT 
  gen_random_uuid(),
  d.id,
  'BS-' || d.code,
  'Bachelor of Science in ' || d.name,
  'Undergraduate program in ' || d.name,
  'BACHELOR'::degree_type,
  120,
  NOW(),
  NOW()
FROM "departments" d
WHERE d.code IN ('CS', 'MATH', 'PHYS', 'CHEM')
ON CONFLICT (code) DO NOTHING;

-- Create sample courses
WITH dept_cs AS (SELECT id FROM "departments" WHERE code = 'CS' LIMIT 1),
     dept_math AS (SELECT id FROM "departments" WHERE code = 'MATH' LIMIT 1)
INSERT INTO "courses" (id, department_id, code, name, description, credit_hours, created_at, updated_at)
SELECT * FROM (
  VALUES
    (gen_random_uuid(), (SELECT id FROM dept_cs), 'CS101', 'Introduction to Programming', 'Basic programming concepts and problem solving', 3, NOW(), NOW()),
    (gen_random_uuid(), (SELECT id FROM dept_cs), 'CS201', 'Data Structures', 'Fundamental data structures and algorithms', 3, NOW(), NOW()),
    (gen_random_uuid(), (SELECT id FROM dept_cs), 'CS301', 'Database Systems', 'Database design and management', 3, NOW(), NOW()),
    (gen_random_uuid(), (SELECT id FROM dept_math), 'MATH101', 'Calculus I', 'Differential calculus', 4, NOW(), NOW()),
    (gen_random_uuid(), (SELECT id FROM dept_math), 'MATH201', 'Calculus II', 'Integral calculus', 4, NOW(), NOW())
) AS v(id, department_id, code, name, description, credit_hours, created_at, updated_at)
ON CONFLICT (code) DO NOTHING;

-- Create current semester
INSERT INTO "semesters" (id, name, type, year, start_date, end_date, is_active, is_current, created_at, updated_at)
VALUES
  (gen_random_uuid(), 'Fall 2024', 'FALL'::semester_type, 2024, '2024-08-26', '2024-12-15', true, true, NOW(), NOW())
ON CONFLICT (type, year) DO NOTHING;