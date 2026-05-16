from sqlalchemy.orm import Session
from sqlalchemy import func
import models

def get_attendance_sessions(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.AttendanceSession).offset(skip).limit(limit).all()

def get_student_attendance(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.StudentAttendance).offset(skip).limit(limit).all()

def get_employee_attendance(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.EmployeeAttendance).offset(skip).limit(limit).all()



def get_audit_logs(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.AttendanceAuditLog).offset(skip).limit(limit).all()

def create_session(db: Session, data):
    record = models.AttendanceSession(**data.dict())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

def delete_session(db: Session, session_id: int):
    # First, delete all related attendance records to avoid Foreign Key errors
    db.query(models.StudentAttendance).filter(models.StudentAttendance.attendance_session_id == session_id).delete()
    db.query(models.EmployeeAttendance).filter(models.EmployeeAttendance.attendance_session_id == session_id).delete()

    
    # Now delete the session itself
    record = db.query(models.AttendanceSession).filter(models.AttendanceSession.attendance_session_id == session_id).first()
    if record:
        db.delete(record)
        db.commit()
        return True
    db.commit() # Commit the deletions even if record not found (unlikely)
    return False

def update_session(db: Session, session_id: int, data):
    record = db.query(models.AttendanceSession).filter(models.AttendanceSession.attendance_session_id == session_id).first()
    if record:
        for key, value in data.dict().items():
            setattr(record, key, value)
        db.commit()
        db.refresh(record)
        return record
    return None

def create_student_attendance(db: Session, data):
    from datetime import datetime
    
    # Check if record already exists
    existing = db.query(models.StudentAttendance).filter(
        models.StudentAttendance.attendance_session_id == data.attendance_session_id,
        models.StudentAttendance.student_id == data.student_id
    ).first()

    if existing:
        existing.status = data.status
        existing.source = data.source or existing.source
        existing.marked_at = datetime.now()
        existing.remarks = data.remarks or existing.remarks
        db.commit()
        db.refresh(existing)
        return existing
    
    record_data = data.dict()
    record_data["marked_at"] = datetime.now()
    
    record = models.StudentAttendance(**record_data)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

def create_employee_attendance(db, data):
    from datetime import datetime
    
    record_data = data.dict()
    record_data["marked_at"] = datetime.now()
    record_data["source"] = record_data.get("source") or "Manual"
    
    record = models.EmployeeAttendance(**record_data)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record



def create_audit_log(db, data):
    from datetime import datetime
    record_data = data.dict()
    record_data["changed_at"] = datetime.now()
    
    record = models.AttendanceAuditLog(**record_data)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record