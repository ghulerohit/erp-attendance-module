CREATE TABLE IF NOT EXISTS attendance_sessions (
    attendance_session_id INT PRIMARY KEY,
    source_session_id INT,
    session_type VARCHAR(50),
    attendance_for VARCHAR(50),
    subject_id INT,
    class_id INT,
    section_id INT,
    planned_teacher_id INT,
    actual_taken_by_id INT,
    session_date DATE,
    start_time TIME,
    end_time TIME,
    attendance_mode VARCHAR(50),
    status VARCHAR(50),

    remarks TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

INSERT INTO attendance_sessions (
    attendance_session_id, source_session_id, session_type, attendance_for, subject_id, class_id, section_id,
    planned_teacher_id, actual_taken_by_id, session_date, start_time, end_time, attendance_mode, status,
    remarks, created_at, updated_at
) VALUES
(1,101,'Lecture','Student',201,10,1,501,501,'2026-03-10','10:00:00','11:00:00','Manual','Completed','Normal class','2026-03-10 09:50:00','2026-03-10 11:05:00'),
(2,102,'Lecture','Student',202,10,1,502,502,'2026-03-11','11:00:00','12:00:00','Manual','Completed','Math lecture','2026-03-11 10:50:00','2026-03-11 12:05:00'),
(3,103,'Lab','Student',203,10,2,503,504,'2026-03-12','09:00:00','11:00:00','Manual','Completed','Lab session','2026-03-12 08:50:00','2026-03-12 11:10:00'),
(4,104,'Lecture','Student',204,11,1,505,505,'2026-03-13','12:00:00','13:00:00','Online','Completed','Physics class','2026-03-13 11:50:00','2026-03-13 13:05:00'),
(5,105,'Tutorial','Student',205,11,2,506,506,'2026-03-14','13:00:00','14:00:00','Manual','Completed','Doubt solving','2026-03-14 12:50:00','2026-03-14 14:05:00'),
(6,106,'Lecture','Student',206,12,1,507,508,'2026-03-15','10:00:00','11:00:00','Manual','Completed','Chemistry','2026-03-15 09:45:00','2026-03-15 11:10:00'),
(7,107,'Lab','Student',207,12,2,509,509,'2026-03-16','09:00:00','11:00:00','Manual','Cancelled','Lab cancelled','2026-03-16 08:50:00','2026-03-16 09:10:00'),
(8,108,'Lecture','Student',208,10,1,501,501,'2026-03-17','14:00:00','15:00:00','Online','Completed','Revision class','2026-03-17 13:50:00','2026-03-17 15:05:00'),
(9,109,'Seminar','Student',209,11,1,510,510,'2026-03-18','15:00:00','16:30:00','Manual','Completed','Guest lecture','2026-03-18 14:50:00','2026-03-18 16:35:00'),
(10,110,'Lecture','Student',210,12,1,511,511,'2026-03-19','11:00:00','12:00:00','Manual','Completed','Regular class','2026-03-19 10:50:00','2026-03-19 12:05:00');

CREATE TABLE IF NOT EXISTS student_attendance (
    student_attendance_id INT PRIMARY KEY,
    attendance_session_id INT,
    student_id INT,
    status VARCHAR(20),
    source VARCHAR(50),
    marked_at TIMESTAMP,
    marked_by INT,
    is_modified BOOLEAN,
    modified_at TIMESTAMP,
    modified_by INT,
    modification_reason VARCHAR(255),
    remarks TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (attendance_session_id) REFERENCES attendance_sessions(attendance_session_id)
);

INSERT INTO student_attendance (
    student_attendance_id, attendance_session_id, student_id, status, source, marked_at, marked_by,
    is_modified, modified_at, modified_by, modification_reason, remarks, created_at, updated_at
) VALUES
(2,2,1002,'Absent','Teacher','2026-03-11 11:05:00',502,FALSE,NULL,NULL,NULL,'Sick leave','2026-03-11 11:05:00','2026-03-11 11:05:00'),
(3,2,1003,'Present','Teacher','2026-03-11 11:06:00',502,FALSE,NULL,NULL,NULL,'On time','2026-03-11 11:06:00','2026-03-11 11:06:00'),
(4,3,1004,'Late','Teacher','2026-03-12 09:10:00',503,FALSE,NULL,NULL,NULL,'Arrived late','2026-03-12 09:10:00','2026-03-12 09:10:00'),
(5,3,1005,'Present','Teacher','2026-03-12 09:05:00',503,FALSE,NULL,NULL,NULL,'On time','2026-03-12 09:05:00','2026-03-12 09:05:00'),
(6,4,1006,'Absent','Teacher','2026-03-13 10:10:00',504,TRUE,'2026-03-13 11:00:00',504,'Medical certificate submitted','Was sick','2026-03-13 10:10:00','2026-03-13 11:00:00'),
(7,4,1007,'Present','Teacher','2026-03-13 10:02:00',504,FALSE,NULL,NULL,NULL,'On time','2026-03-13 10:02:00','2026-03-13 10:02:00'),
(8,5,1008,'Present','Teacher','2026-03-14 12:02:00',505,FALSE,NULL,NULL,NULL,'On time','2026-03-14 12:02:00','2026-03-14 12:02:00'),
(9,5,1009,'Absent','Teacher','2026-03-14 12:10:00',505,FALSE,NULL,NULL,NULL,'Personal reason','2026-03-14 12:10:00','2026-03-14 12:10:00'),
(10,6,1010,'Late','Teacher','2026-03-15 09:15:00',506,FALSE,NULL,NULL,NULL,'Traffic delay','2026-03-15 09:15:00','2026-03-15 09:15:00'),
(11,6,1011,'Present','Teacher','2026-03-15 09:01:00',506,FALSE,NULL,NULL,NULL,'On time','2026-03-15 09:01:00','2026-03-15 09:01:00');

CREATE TABLE IF NOT EXISTS employee_attendance (
    employee_attendance_id INT PRIMARY KEY,
    attendance_session_id INT,
    employee_id INT,
    employee_type VARCHAR(50),
    attendance_date DATE,
    check_in_time TIME,
    check_out_time TIME,
    status VARCHAR(20),
    source VARCHAR(50),
    marked_by INT,
    marked_at TIMESTAMP,
    remarks TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (attendance_session_id) REFERENCES attendance_sessions(attendance_session_id)
);

INSERT INTO employee_attendance (
    employee_attendance_id, attendance_session_id, employee_id, employee_type, attendance_date,
    check_in_time, check_out_time, status, source, marked_by, marked_at, remarks, created_at, updated_at
) VALUES
(12,2,512,'Teacher','2026-03-11','10:50:00','12:00:00','Present','Biometric',1,'2026-03-11 10:50:00','Extra class','2026-03-11 10:50:00','2026-03-11 12:00:00'),
(13,3,513,'Teacher','2026-03-12','09:05:00','10:30:00','Late','Biometric',1,'2026-03-12 09:05:00','Late arrival','2026-03-12 09:05:00','2026-03-12 10:30:00'),
(14,4,514,'Teacher','2026-03-13','09:45:00','11:00:00','Present','Biometric',1,'2026-03-13 09:45:00','Regular class','2026-03-13 09:45:00','2026-03-13 11:00:00'),
(15,5,515,'Teacher','2026-03-14','12:05:00','13:00:00','Late','Manual',1,'2026-03-14 12:05:00','Traffic delay','2026-03-14 12:05:00','2026-03-14 13:00:00'),
(16,6,516,'Teacher','2026-03-15','08:45:00','10:00:00','Present','Biometric',1,'2026-03-15 08:45:00','Geography lecture','2026-03-15 08:45:00','2026-03-15 10:00:00'),
(17,7,517,'Teacher','2026-03-16','10:10:00','11:00:00','Absent','Manual',1,'2026-03-16 10:10:00','Leave taken','2026-03-16 10:10:00','2026-03-16 11:00:00'),
(18,8,518,'Teacher','2026-03-17','10:55:00','12:00:00','Present','Biometric',1,'2026-03-17 10:55:00','Chemistry lecture','2026-03-17 10:55:00','2026-03-17 12:00:00'),
(19,9,519,'Teacher','2026-03-18','11:45:00','13:00:00','Present','Biometric',1,'2026-03-18 11:45:00','Biology class','2026-03-18 11:45:00','2026-03-18 13:00:00'),
(20,10,520,'Teacher','2026-03-19','12:50:00','14:00:00','Present','Biometric',1,'2026-03-19 12:50:00','Computer lab','2026-03-19 12:50:00','2026-03-19 14:00:00');



CREATE TABLE IF NOT EXISTS attendance_audit_logs (
    log_id INT PRIMARY KEY,
    entity_type VARCHAR(100),
    entity_id INT,
    action VARCHAR(20),
    old_value JSON,
    new_value JSON,
    changed_by INT,
    changed_at TIMESTAMP,
    reason VARCHAR(255)
);

INSERT INTO attendance_audit_logs (
    log_id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at, reason
) VALUES
(2,'student_attendance',2,'UPDATE','{"status":"Present"}','{"status":"Absent"}',502,'2026-03-11 11:10:00','Marked incorrectly'),
(3,'student_attendance',3,'UPDATE','{"status":"Absent"}','{"status":"Present"}',502,'2026-03-11 11:12:00','Late entry correction'),
(4,'student_attendance',4,'UPDATE','{"status":"Late"}','{"status":"Present"}',503,'2026-03-12 09:20:00','Adjusted attendance'),
(5,'employee_attendance',2,'UPDATE','{"status":"Absent"}','{"status":"Present"}',1,'2026-03-11 12:10:00','Biometric sync'),
(6,'employee_attendance',3,'UPDATE','{"check_in_time":"09:10:00"}','{"check_in_time":"08:55:00"}',1,'2026-03-12 10:40:00','Corrected time'),
(7,'attendance_sessions',2,'UPDATE','{"status":"Scheduled"}','{"status":"Completed"}',9001,'2026-03-11 12:05:00','Session completed'),
(8,'attendance_sessions',3,'UPDATE','{"actual_taken_by_id":503}','{"actual_taken_by_id":513}',9002,'2026-03-12 10:30:00','Substitute updated'),

(10,'student_attendance',6,'UPDATE','{"status":"Absent"}','{"status":"Present"}',504,'2026-03-13 11:10:00','Medical proof submitted'),
(11,'employee_attendance',7,'UPDATE','{"status":"Late"}','{"status":"Present"}',1,'2026-03-16 11:10:00','Grace applied');
