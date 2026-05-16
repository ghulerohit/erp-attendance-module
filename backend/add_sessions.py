
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import models
from datetime import date

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:Rohit1257@localhost:5432/attendance_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

# Subject ID 301 is JAVA (based on previous logs)
subject_id = 301
missing_dates = [
    date(2026, 4, 3),
    date(2026, 4, 4),
    date(2026, 4, 5),
    date(2026, 4, 6)
]

for d in missing_dates:
    exists = db.query(models.AttendanceSession).filter(
        models.AttendanceSession.session_date == d,
        models.AttendanceSession.subject_id == subject_id
    ).first()
    
    if not exists:
        session = models.AttendanceSession(
            subject_id=subject_id,
            session_date=d,
            session_type="Lecture",
            attendance_for="Student"
        )
        db.add(session)
        print(f"Added session for {d}")
    else:
        print(f"Session for {d} already exists")

db.commit()
db.close()
