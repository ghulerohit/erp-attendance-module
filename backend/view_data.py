import database
import models

def view_data():
    db = database.SessionLocal()
    try:
        print("\n--- VIEWING SESSIONS ---")
        sessions = db.query(models.AttendanceSession).all()
        for session in sessions:
            print(f"Session ID: {session.attendance_session_id} | Type: {session.session_type} | Date: {session.session_date} | For: {session.attendance_for}")

        print("\n--- RECENT STUDENT ATTENDANCE (Latest 20) ---")
        student_att = db.query(models.StudentAttendance, models.Student).outerjoin(
            models.Student, models.StudentAttendance.student_id == models.Student.student_id
        ).order_by(models.StudentAttendance.marked_at.desc()).limit(20).all()
        
        if not student_att:
            print("No student attendance records found.")
        
        # Display as a formatted table
        print(f"{'ID':<5} | {'Session':<8} | {'Roll No':<8} | {'Student Name':<25} | {'Status':<10} | {'Source':<10} | {'Marked At'}")
        print("-" * 100)
        for att, student in student_att:
            roll_no = student.roll_no if student else "N/A"
            name = student.full_name if student else "Unknown"
            print(f"{att.student_attendance_id:<5} | S-{att.attendance_session_id:<6} | {roll_no:<8} | {name:<25} | {att.status:<10} | {att.source:<10} | {str(att.marked_at)[:19]}")

        print("\n--- RECENT EMPLOYEE ATTENDANCE ---")
        employee_att = db.query(models.EmployeeAttendance).order_by(models.EmployeeAttendance.marked_at.desc()).limit(10).all()
        if not employee_att:
            print("No employee attendance records found.")
        for att in employee_att:
            print(f"ID: {att.employee_attendance_id} | Session: {att.attendance_session_id} | Emp ID: {att.employee_id} | Status: {att.status} | Source: {att.source}")
            
    finally:
        db.close()

if __name__ == "__main__":
    view_data()
