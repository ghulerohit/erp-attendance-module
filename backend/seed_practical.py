import database
import models
from datetime import date, time, datetime

def create_practical_sessions():
    db = database.SessionLocal()
    try:
        dates = [date(2026, 4, i) for i in range(1, 7)]
        sessions = []
        for i, d in enumerate(dates):
            # Check if session already exists
            existing = db.query(models.AttendanceSession).filter(
                models.AttendanceSession.session_date == d,
                models.AttendanceSession.session_type == 'Practical'
            ).first()
            
            if not existing:
                sessions.append(models.AttendanceSession(
                    attendance_session_id=100 + i,
                    source_session_id=200 + i,
                    session_type='Practical',
                    attendance_for='Student',
                    subject_id=301,
                    class_id=20,
                    section_id=1,
                    session_date=d,
                    start_time=time(14, 0),
                    end_time=time(16, 0),
                    status='Completed',
                    created_at=datetime.now(),
                    updated_at=datetime.now()
                ))
        
        if sessions:
            db.add_all(sessions)
            db.commit()
            print(f"Created {len(sessions)} April Practical sessions.")
        else:
            print("Practical sessions already exist.")
            
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_practical_sessions()
