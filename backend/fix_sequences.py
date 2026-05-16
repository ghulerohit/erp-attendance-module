import database
from sqlalchemy import text

def fix_sequences():
    db = database.SessionLocal()
    try:
        # Fix student_attendance sequence
        result = db.execute(text("""
            SELECT MAX(student_attendance_id) FROM student_attendance;
        """))
        max_id = result.scalar()
        
        if max_id:
            print(f"Found max student_attendance_id: {max_id}")
            # Reset the sequence to the max ID + 1
            db.execute(text(f"""
                SELECT setval('student_attendance_student_attendance_id_seq', {max_id}, true);
            """))
            print(f"Sequence reset to {max_id}")
        else:
            # If no records, reset to 1
            db.execute(text("""
                SELECT setval('student_attendance_student_attendance_id_seq', 1, false);
            """))
            print("No records found, sequence reset to 1")
        
        # Also check employee_attendance
        result = db.execute(text("""
            SELECT MAX(employee_attendance_id) FROM employee_attendance;
        """))
        max_emp_id = result.scalar()
        
        if max_emp_id:
            print(f"Found max employee_attendance_id: {max_emp_id}")
            db.execute(text(f"""
                SELECT setval('employee_attendance_employee_attendance_id_seq', {max_emp_id}, true);
            """))
            print(f"Employee sequence reset to {max_emp_id}")
        
        # Check attendance_sessions
        result = db.execute(text("""
            SELECT MAX(attendance_session_id) FROM attendance_sessions;
        """))
        max_session_id = result.scalar()
        
        if max_session_id:
            print(f"Found max attendance_session_id: {max_session_id}")
            db.execute(text(f"""
                SELECT setval('attendance_sessions_attendance_session_id_seq', {max_session_id}, true);
            """))
            print(f"Session sequence reset to {max_session_id}")
        
        db.commit()
        print("\nAll sequences fixed successfully!")
        
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    fix_sequences()
