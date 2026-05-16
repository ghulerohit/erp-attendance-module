import os
import random
from datetime import datetime, timedelta, date, time
from database import SessionLocal
import models

def seed_employees():
    db = SessionLocal()
    try:
        # Create 5 dummy employees (Users with role != 'Student')
        dummy_employees = [
            {"un": "emp1", "em": "emp1@pvg.edu", "fn": "Amit Verma", "pw": "emp123", "rl": "Faculty"},
            {"un": "emp2", "em": "emp2@pvg.edu", "fn": "Priya Sharma", "pw": "emp123", "rl": "Faculty"},
            {"un": "emp3", "em": "emp3@pvg.edu", "fn": "Rohan Desai", "pw": "emp123", "rl": "Staff"},
            {"un": "emp4", "em": "emp4@pvg.edu", "fn": "Kavita Iyer", "pw": "emp123", "rl": "Staff"},
            {"un": "emp5", "em": "emp5@pvg.edu", "fn": "Suresh Patel", "pw": "emp123", "rl": "Faculty"}
        ]
        
        emp_users = []
        for u in dummy_employees:
            user = db.query(models.User).filter(models.User.username == u["un"]).first()
            if not user:
                user = models.User(
                    username=u["un"],
                    email=u["em"],
                    full_name=u["fn"],
                    hashed_password=u["pw"],
                    role=u["rl"],
                    created_at=datetime.now()
                )
                db.add(user)
                db.commit()
                db.refresh(user)
            emp_users.append(user)
            
        # Create dates for the last 5 days
        today = date.today()
        dates = [today - timedelta(days=i) for i in range(4, -1, -1)]
        
        for d in dates:
            # Check or create an Employee attendance session for the date
            session = db.query(models.AttendanceSession).filter(
                models.AttendanceSession.session_date == d,
                models.AttendanceSession.attendance_for == 'Employee'
            ).first()
            
            if not session:
                session = models.AttendanceSession(
                    session_date=d,
                    attendance_for="Employee",
                    session_type="Working Day",
                    status="Completed",
                    created_at=datetime.now()
                )
                db.add(session)
                db.commit()
                db.refresh(session)
                
            # Create attendance records for each employee
            for emp in emp_users:
                # Check if record already exists
                existing_att = db.query(models.EmployeeAttendance).filter(
                    models.EmployeeAttendance.employee_id == emp.user_id,
                    models.EmployeeAttendance.attendance_date == d
                ).first()
                
                if not existing_att:
                    # Randomize presence (80% present, 10% late, 10% absent)
                    rand = random.random()
                    if rand < 0.8:
                        status = "Present"
                        # Random check-in around 09:00 AM +/- 15 mins
                        in_minute = random.randint(45, 59) if random.random() < 0.5 else random.randint(0, 15)
                        in_hour = 8 if in_minute >= 45 else 9
                        check_in = time(in_hour, in_minute)
                        # Random check-out around 05:00 PM +/- 30 mins
                        out_minute = random.randint(0, 59)
                        out_hour = 16 if out_minute < 30 else 17
                        check_out = time(out_hour, out_minute)
                    elif rand < 0.9:
                        status = "Late"
                        # Late check-in after 09:30 AM
                        check_in = time(9, random.randint(30, 59))
                        check_out = time(17, random.randint(0, 30))
                    else:
                        status = "Absent"
                        check_in = None
                        check_out = None
                        
                    att = models.EmployeeAttendance(
                        attendance_session_id=session.attendance_session_id,
                        employee_id=emp.user_id,
                        employee_type=emp.role,
                        attendance_date=d,
                        check_in_time=check_in,
                        check_out_time=check_out,
                        status=status,
                        source="System Seeder",
                        marked_at=datetime.now()
                    )
                    db.add(att)
            
        db.commit()
        print("Successfully seeded 5 dummy employees and their attendance records.")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding data: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_employees()
