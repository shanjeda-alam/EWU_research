-- Run after 05_views.sql
USE ewu_research_hub;

DELIMITER $$

-- Ensure student profile belongs to a STUDENT account.
CREATE TRIGGER trg_students_role_bi
BEFORE INSERT ON students
FOR EACH ROW
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users
        WHERE user_id = NEW.user_id AND role = 'STUDENT'
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Student profile requires a STUDENT user account';
    END IF;
END$$

CREATE TRIGGER trg_students_role_bu
BEFORE UPDATE ON students
FOR EACH ROW
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users
        WHERE user_id = NEW.user_id AND role = 'STUDENT'
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Student profile requires a STUDENT user account';
    END IF;
END$$

-- Ensure faculty profile belongs to a FACULTY account.
CREATE TRIGGER trg_faculty_role_bi
BEFORE INSERT ON faculty
FOR EACH ROW
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users
        WHERE user_id = NEW.user_id AND role = 'FACULTY'
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Faculty profile requires a FACULTY user account';
    END IF;
END$$

CREATE TRIGGER trg_faculty_role_bu
BEFORE UPDATE ON faculty
FOR EACH ROW
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users
        WHERE user_id = NEW.user_id AND role = 'FACULTY'
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Faculty profile requires a FACULTY user account';
    END IF;
END$$

-- Only faculty accounts may create research domains.
CREATE TRIGGER trg_domains_creator_bi
BEFORE INSERT ON research_domains
FOR EACH ROW
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users
        WHERE user_id = NEW.created_by_user_id
          AND role = 'FACULTY'
          AND is_active = 1
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'A domain creator must be an active FACULTY user';
    END IF;
END$$

-- Prevent changing a user's role while a matching profile exists.
CREATE TRIGGER trg_users_role_bu
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    IF NEW.role <> OLD.role THEN
        IF EXISTS (SELECT 1 FROM students WHERE user_id = OLD.user_id)
           OR EXISTS (SELECT 1 FROM faculty WHERE user_id = OLD.user_id) THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Remove or migrate the role profile before changing user role';
        END IF;
    END IF;
END$$

-- Record application submission in the history table.
CREATE TRIGGER trg_applications_history_ai
AFTER INSERT ON applications
FOR EACH ROW
BEGIN
    INSERT INTO application_status_history
        (application_id, old_status, new_status, changed_by_user_id, note)
    VALUES
        (NEW.application_id, NULL, NEW.status, NULL, 'Application submitted');
END$$

-- Validate decisions and preserve status history.
-- Capacity must be enforced through sp_review_application below, which locks
-- the project row. Do not accept applications with an ad-hoc UPDATE.
CREATE TRIGGER trg_applications_review_bu
BEFORE UPDATE ON applications
FOR EACH ROW
BEGIN
    IF NEW.status <> OLD.status THEN
        IF NEW.status IN ('ACCEPTED', 'REJECTED') THEN
            IF NEW.reviewed_by_user_id IS NULL OR NEW.responded_at IS NULL THEN
                SIGNAL SQLSTATE '45000'
                    SET MESSAGE_TEXT = 'A reviewed application requires reviewer and response timestamp';
            END IF;

            IF NOT EXISTS (
                SELECT 1
                FROM research_projects p
                JOIN faculty f ON f.faculty_id = p.faculty_id
                JOIN users u ON u.user_id = f.user_id
                WHERE p.project_id = NEW.project_id
                  AND u.user_id = NEW.reviewed_by_user_id
                  AND u.role = 'FACULTY'
                  AND u.is_active = 1
            ) THEN
                SIGNAL SQLSTATE '45000'
                    SET MESSAGE_TEXT = 'Only the owning active faculty member may review this application';
            END IF;
        END IF;
    END IF;
END$$

CREATE TRIGGER trg_applications_history_au
AFTER UPDATE ON applications
FOR EACH ROW
BEGIN
    IF NEW.status <> OLD.status THEN
        INSERT INTO application_status_history
            (application_id, old_status, new_status, changed_by_user_id, note)
        VALUES
            (NEW.application_id, OLD.status, NEW.status,
             NEW.reviewed_by_user_id, NEW.faculty_response);
    END IF;
END$$

DELIMITER ;

-- Controlled acceptance procedure.
-- Call this procedure from the backend for faculty decisions.
-- It locks the project row to prevent two simultaneous approvals from taking
-- the final seat. The caller must handle SQL errors and show a useful message.
DELIMITER $$

CREATE PROCEDURE sp_review_application(
    IN p_application_id BIGINT UNSIGNED,
    IN p_faculty_user_id BIGINT UNSIGNED,
    IN p_decision VARCHAR(10),
    IN p_response TEXT
)
BEGIN
    DECLARE v_project_id BIGINT UNSIGNED;
    DECLARE v_owner_user_id BIGINT UNSIGNED;
    DECLARE v_capacity INT;
    DECLARE v_accepted INT DEFAULT 0;
    DECLARE v_status VARCHAR(10);
    DECLARE v_found INT DEFAULT 1;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_found = 0;

    IF p_decision NOT IN ('ACCEPTED', 'REJECTED') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Decision must be ACCEPTED or REJECTED';
    END IF;

    START TRANSACTION;

    -- Find application and project.
    SELECT a.project_id, a.status
      INTO v_project_id, v_status
    FROM applications a
    WHERE a.application_id = p_application_id
    FOR UPDATE;

    IF v_found = 0 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Application not found';
    END IF;

    -- Lock project row; all approvals for this project serialize here.
    SELECT p.team_capacity, u.user_id
      INTO v_capacity, v_owner_user_id
    FROM research_projects p
    JOIN faculty f ON f.faculty_id = p.faculty_id
    JOIN users u ON u.user_id = f.user_id
    WHERE p.project_id = v_project_id
    FOR UPDATE;

    IF v_owner_user_id <> p_faculty_user_id THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Only the project-owning faculty member may review';
    END IF;

    IF v_status <> 'PENDING' THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Only pending applications can be reviewed';
    END IF;

    IF p_decision = 'ACCEPTED' THEN
        SELECT COUNT(*) INTO v_accepted
        FROM applications
        WHERE project_id = v_project_id
          AND status = 'ACCEPTED';

        IF v_accepted >= v_capacity THEN
            ROLLBACK;
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'No available seats in this research project';
        END IF;
    END IF;

    UPDATE applications
    SET status = p_decision,
        faculty_response = p_response,
        reviewed_by_user_id = p_faculty_user_id,
        responded_at = CURRENT_TIMESTAMP
    WHERE application_id = p_application_id;

    COMMIT;
END$$

DELIMITER ;
