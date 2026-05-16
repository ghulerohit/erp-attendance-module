
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import models

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:Rohit1257@localhost:5432/attendance_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

students = db.query(models.Student).all()
print(f"Total students: {len(students)}")
for s in students:
    print(f"ID: {s.student_id}, Roll: {s.roll_no}, Name: {s.full_name}")
db.close()
