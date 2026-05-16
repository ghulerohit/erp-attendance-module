from pydantic import BaseModel
from datetime import date, time,datetime

class SessionCreate(BaseModel):
    session_type: str
    subject_id: int
    class_id: int
    section_id: int
    session_date: date
    start_time: time
    end_time: time
    attendance_mode: str
    status: str
    
    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "session_type": "Lecture",
                    "subject_id": 1,
                    "class_id": 1,
                    "section_id": 1,
                    "session_date": "2026-04-21",
                    "start_time": "09:00:00",
                    "end_time": "10:30:00",
                    "attendance_mode": "Manual",
                    "status": "Scheduled"
                }
            ]
        }
    }

class StudentAttendanceCreate(BaseModel):
    attendance_session_id: int
    student_id: int
    status: str
    source: str = "Manual"
    marked_by: int | None = None
    remarks: str | None = None

class EmployeeAttendanceCreate(BaseModel):
    attendance_session_id: int
    employee_id: int
    employee_type: str = "Faculty"
    attendance_date: date
    check_in_time: time | None = None
    check_out_time: time | None = None
    status: str
    remarks: str | None = None
    
    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "attendance_session_id": 1,
                    "employee_id": 1,
                    "employee_type": "Faculty",
                    "attendance_date": "2026-04-21",
                    "check_in_time": "09:00:00",
                    "check_out_time": "17:00:00",
                    "status": "Present",
                    "remarks": "Regular day"
                }
            ]
        }
    }



class AuditLogCreate(BaseModel):
    entity_type: str
    entity_id: int
    action: str
    old_value: dict | None = None
    new_value: dict | None = None
    changed_by: int
    reason: str | None = None

class LoginRequest(BaseModel):
    email: str
    password: str
    
    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "email": "admin@erp.com",
                    "password": "admin123"
                }
            ]
        }
    }

class NotificationBulkRequest(BaseModel):
    event_type: str
    title: str
    message: str
    recipient_roles: list[str]
    delivery_modes: list[str]
    department: str | None = None

class NotificationSingleRequest(BaseModel):
    event_type: str
    title: str
    message: str
    recipient_emails: list[str]
    delivery_modes: list[str]