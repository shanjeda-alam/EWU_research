-- Run after all previous scripts.
USE ewu_research_hub;

-- A. Inspect tables.
SHOW TABLES;

-- B. Check users and role profiles.
SELECT user_id, email, role, is_active FROM users;
SELECT * FROM students;
SELECT * FROM faculty;

-- C. Student: find faculty whose domains match the student's interests.
-- Change 1 to the desired student_id.
SELECT DISTINCT
    faculty_id, faculty_name, department, domain_name
FROM vw_student_faculty_interest_matches
WHERE student_id = 1;

-- D. Student: view applications and faculty responses.
SELECT *
FROM vw_student_application_details
WHERE student_id = 1
ORDER BY applied_at DESC;

-- E. Faculty: see projects and available seats.
SELECT *
FROM vw_project_seat_summary
WHERE faculty_id = 1;

-- F. Faculty: view accepted team members.
SELECT *
FROM vw_project_team_members
WHERE faculty_id = 1;

-- G. Faculty: find interested students in their domains.
SELECT DISTINCT
    student_id, student_no, student_name, domain_name
FROM vw_student_faculty_interest_matches
WHERE faculty_id = 1;

-- H. Inspect application decision history.
SELECT *
FROM application_status_history
WHERE application_id = 1
ORDER BY changed_at;

-- I. Test duplicate application protection.
-- Expected: duplicate-key error because student 1 already applied to project 1.
-- INSERT INTO applications (student_id, project_id)
-- VALUES (1, 1);

-- J. Test invalid role protection.
-- Expected: CHECK constraint error.
-- INSERT INTO users (email, password_hash, role)
-- VALUES ('bad-role@example.local', 'not-a-real-hash', 'TEACHER');

-- K. Test role/profile consistency.
-- Expected: trigger error because user 1 is ADMIN, not STUDENT.
-- INSERT INTO students (user_id, student_no, full_name, department)
-- VALUES (1, 'BAD-001', 'Invalid Profile', 'CSE');

-- L. Test faculty decision through the controlled procedure.
-- Demo faculty user_id = 2. This accepts application 1 if a seat is available.
-- CALL sp_review_application(1, 2, 'ACCEPTED', 'Welcome to the research team.');

-- M. After accepting, inspect available seats and team membership.
-- SELECT * FROM vw_project_seat_summary WHERE project_id = 1;
-- SELECT * FROM vw_project_team_members WHERE project_id = 1;

-- N. Test over-capacity.
-- Accept pending applications through the procedure until capacity is full.
-- A further acceptance must fail with "No available seats".
