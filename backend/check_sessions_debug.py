
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import models

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:Rohit1257@localhost:5432/attendance_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

sessions = db.query(models.AttendanceSession).all()
print(f"Total sessions: {len(sessions)}")
for s in sessions:
    print(f"ID: {s.attendance_session_id}, Date: {s.session_date}, Subject: {s.subject_id}")
db.close()
