from sqlalchemy import Column, Integer, String, Boolean, Date, Time, Text, TIMESTAMP, ForeignKey, JSON
from database import Base

class AttendanceSession(Base):
    __tablename__ = "attendance_sessions"

    attendance_session_id = Column(Integer, primary_key=True, index=True)
    source_session_id = Column(Integer)
    session_type = Column(String(50))
    attendance_for = Column(String(50))
    subject_id = Column(Integer)
    class_id = Column(Integer)
    section_id = Column(Integer)
    planned_teacher_id = Column(Integer)
    actual_taken_by_id = Column(Integer)
    session_date = Column(Date, index=True)
    start_time = Column(Time)
    end_time = Column(Time)
    attendance_mode = Column(String(50))
    status = Column(String(50))

    remarks = Column(Text)
    created_at = Column(TIMESTAMP)
    updated_at = Column(TIMESTAMP)


class Student(Base):
    __tablename__ = "students"

    student_id = Column(Integer, primary_key=True, index=True) # Usually the SIS unique ID
    full_name = Column(String(100))
    email = Column(String(100), unique=True)
    class_name = Column(String(50))
    roll_no = Column(Integer, index=True)
    status = Column(String(20), default="Active")
    last_sync_at = Column(TIMESTAMP)


class Subject(Base):
    __tablename__ = "subjects"
    subject_id = Column(Integer, primary_key=True)
    subject_code = Column(String(20), unique=True)
    subject_name = Column(String(100))
    department = Column(String(100))





class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True)
    email = Column(String(100), unique=True, index=True)
    full_name = Column(String(100))
    hashed_password = Column(String(255))
    role = Column(String(50)) # 'Administrator', 'Faculty', 'Student'
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP)





class StudentAttendance(Base):
    __tablename__ = "student_attendance"

    student_attendance_id = Column(Integer, primary_key=True, index=True)
    attendance_session_id = Column(Integer, ForeignKey("attendance_sessions.attendance_session_id"))
    student_id = Column(Integer)
    status = Column(String(20))
    source = Column(String(50))
    marked_at = Column(TIMESTAMP)
    marked_by = Column(Integer)
    is_modified = Column(Boolean)
    modified_at = Column(TIMESTAMP)
    modified_by = Column(Integer)
    modification_reason = Column(String(255))
    signature_raw = Column(Text)
    remarks = Column(Text)
    created_at = Column(TIMESTAMP)
    updated_at = Column(TIMESTAMP)


class EmployeeAttendance(Base):
    __tablename__ = "employee_attendance"

    employee_attendance_id = Column(Integer, primary_key=True, index=True)
    attendance_session_id = Column(Integer, ForeignKey("attendance_sessions.attendance_session_id"))
    employee_id = Column(Integer)
    employee_type = Column(String(50))
    attendance_date = Column(Date)
    check_in_time = Column(Time)
    check_out_time = Column(Time)
    status = Column(String(20))
    source = Column(String(50))
    marked_by = Column(Integer)
    marked_at = Column(TIMESTAMP)
    remarks = Column(Text)
    created_at = Column(TIMESTAMP)
    updated_at = Column(TIMESTAMP)



class AttendanceAuditLog(Base):
    __tablename__ = "attendance_audit_logs"

    log_id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String(100))
    entity_id = Column(Integer)
    action = Column(String(20))
    old_value = Column(JSON)
    new_value = Column(JSON)
    changed_by = Column(Integer)
    changed_at = Column(TIMESTAMP)
    reason = Column(String(255))
