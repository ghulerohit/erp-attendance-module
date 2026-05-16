import database, models
from sqlalchemy import text

def fix_sequences():
    db = database.SessionLocal()
    try:
        tables = [
            "student_attendance", 
            "employee_attendance", 
            "attendance_sessions", 
            "attendance_audit_logs",
            "users",
            "students",
            "subjects",
            "timetable_entries"
        ]
        
        for table in tables:
            # Correct primary key column names from models.py
            pk_col = f"{table}_id"
            if table == "student_attendance": pk_col = "student_attendance_id"
            elif table == "employee_attendance": pk_col = "employee_attendance_id"
            elif table == "attendance_sessions": pk_col = "attendance_session_id"
            elif table == "attendance_audit_logs": pk_col = "log_id"
            elif table == "timetable_entries": pk_col = "timetable_id"
            elif table == "users": pk_col = "user_id"
            elif table == "students": pk_col = "student_id"
            elif table == "subjects": pk_col = "subject_id"
            
            seq_name = f"{table}_{pk_col}_seq"
            
            print(f"Fixing sequence for {table}...")
            # Command to sync sequence with max ID
            sql = f"SELECT setval('{seq_name}', (SELECT COALESCE(MAX({pk_col}), 0) + 1 FROM {table}), false)"
            db.execute(text(sql))
        
        db.commit()
        print("\nAll database sequences have been synchronized!")
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    fix_sequences()
