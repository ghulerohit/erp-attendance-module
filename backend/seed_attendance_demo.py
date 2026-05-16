"""
Seed script to populate the ERP Attendance Module with demo data
from the physical attendance register:

PVG's College of Science & Commerce, Pune-09
Class: SY | Academic Year: 2025-26
Subject: JAVA | Teacher: VANITA MASAKE
Students: 8 | Dates: 1/4/2026 - 6/4/2026
"""

import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

from datetime import datetime, date, time
from sqlalchemy.orm import Session
from sqlalchemy import func, text
import models
from database import SessionLocal, engine

# Ensure tables exist
models.Base.metadata.create_all(bind=engine)

# -- Student Data from the register --
STUDENTS = [
    {"student_id": 2001, "full_name": "Sunny Kumar Deol",     "email": "sunny.deol@pvg.edu",     "class_name": "SY",  "roll_no": 1},
    {"student_id": 2002, "full_name": "Monu Kumar Verma",     "email": "monu.verma@pvg.edu",     "class_name": "SY",  "roll_no": 2},
    {"student_id": 2003, "full_name": "S Kumar Deshmukh",     "email": "s.deshmukh@pvg.edu",     "class_name": "SY",  "roll_no": 3},
    {"student_id": 2004, "full_name": "Vikram Kumar Rathod",  "email": "vikram.rathod@pvg.edu",  "class_name": "SY",  "roll_no": 4},
    {"student_id": 2005, "full_name": "Anjali Kumar Iyer",    "email": "anjali.iyer@pvg.edu",    "class_name": "SY",  "roll_no": 5},
    {"student_id": 2006, "full_name": "Suresh Kumar Gupta",   "email": "suresh.gupta@pvg.edu",   "class_name": "SY",  "roll_no": 6},
    {"student_id": 2007, "full_name": "Pooja Kumar Malhotra",  "email": "pooja.malhotra@pvg.edu", "class_name": "SY",  "roll_no": 7},
    {"student_id": 2008, "full_name": "Deepak Kumar Kulkarni", "email": "deepak.kulkarni@pvg.edu","class_name": "SY",  "roll_no": 8},
]

# -- Subject --
SUBJECT = {"subject_id": 301, "subject_code": "JAVA", "subject_name": "Java Programming", "department": "Computer Science"}

# -- Teacher user --
TEACHER_USER = {
    "username": "vanita.masake",
    "email": "vanita.masake@pvg.edu",
    "full_name": "Vanita Masake",
    "hashed_password": "faculty123",
    "role": "Faculty",
}

# -- Attendance Sessions (one per date) --
# Session IDs 11-16 to avoid conflicts with existing seed data (1-10)
SESSIONS = [
    {"id": 11, "date": date(2026, 4, 1), "start": time(10, 0), "end": time(11, 0)},
    {"id": 12, "date": date(2026, 4, 2), "start": time(10, 0), "end": time(11, 0)},
    {"id": 13, "date": date(2026, 4, 3), "start": time(10, 0), "end": time(11, 0)},
    {"id": 14, "date": date(2026, 4, 4), "start": time(10, 0), "end": time(11, 0)},
    {"id": 15, "date": date(2026, 4, 5), "start": time(10, 0), "end": time(11, 0)},
    {"id": 16, "date": date(2026, 4, 6), "start": time(10, 0), "end": time(11, 0)},
]

# -- Attendance Data (read from the physical register signatures) --
# P = Present (signature found), A = Absent (no signature)
# Format: { session_id: { roll_no: status } }
ATTENDANCE = {
    11: {1: "Present", 2: "Present", 3: "Present", 4: "Present", 5: "Present", 6: "Present", 7: "Present", 8: "Absent"},   # 1/4/2026
    12: {1: "Present", 2: "Absent",  3: "Present", 4: "Absent",  5: "Present", 6: "Present", 7: "Present", 8: "Absent"},   # 2/4/2026
    13: {1: "Present", 2: "Present", 3: "Present", 4: "Present", 5: "Absent",  6: "Absent",  7: "Absent",  8: "Present"},  # 3/4/2026
    14: {1: "Present", 2: "Present", 3: "Absent",  4: "Present", 5: "Absent",  6: "Absent",  7: "Absent",  8: "Absent"},   # 4/4/2026
    15: {1: "Present", 2: "Present", 3: "Present", 4: "Absent",  5: "Present", 6: "Absent",  7: "Absent",  8: "Present"},  # 5/4/2026
    16: {1: "Present", 2: "Absent",  3: "Absent",  4: "Present", 5: "Absent",  6: "Absent",  7: "Absent",  8: "Absent"},   # 6/4/2026
}


def seed_all():
    db = SessionLocal()
    now = datetime.now()
    
    try:
        # -- 1. Seed Subject --
        existing_subject = db.query(models.Subject).filter(models.Subject.subject_id == SUBJECT["subject_id"]).first()
        if not existing_subject:
            db.add(models.Subject(**SUBJECT))
            print(f"[OK] Added subject: {SUBJECT['subject_name']} ({SUBJECT['subject_code']})")
        else:
            print(f"[SKIP] Subject already exists: {existing_subject.subject_name}")

        # -- 2. Seed Teacher User --
        existing_teacher = db.query(models.User).filter(models.User.username == TEACHER_USER["username"]).first()
        teacher_id = None
        if not existing_teacher:
            new_teacher = models.User(**TEACHER_USER, created_at=now)
            db.add(new_teacher)
            db.flush()
            teacher_id = new_teacher.user_id
            print(f"[OK] Added teacher: {TEACHER_USER['full_name']} (user_id={teacher_id})")
        else:
            teacher_id = existing_teacher.user_id
            print(f"[SKIP] Teacher already exists: {existing_teacher.full_name} (user_id={teacher_id})")

        # -- 3. Seed Students --
        for s in STUDENTS:
            existing = db.query(models.Student).filter(models.Student.student_id == s["student_id"]).first()
            if not existing:
                db.add(models.Student(
                    student_id=s["student_id"],
                    full_name=s["full_name"],
                    email=s["email"],
                    class_name=s["class_name"],
                    roll_no=s["roll_no"],
                    status="Active",
                    last_sync_at=now
                ))
                print(f"  [OK] Added student: Roll {s['roll_no']} - {s['full_name']}")
            else:
                print(f"  [SKIP] Student exists: Roll {s['roll_no']} - {existing.full_name}")

        # -- 4. Seed Attendance Sessions --
        for sess in SESSIONS:
            existing = db.query(models.AttendanceSession).filter(
                models.AttendanceSession.attendance_session_id == sess["id"]
            ).first()
            if not existing:
                db.add(models.AttendanceSession(
                    attendance_session_id=sess["id"],
                    source_session_id=sess["id"] + 100,
                    session_type="Lecture",
                    attendance_for="Student",
                    subject_id=SUBJECT["subject_id"],
                    class_id=20,  # SY class
                    section_id=1,
                    planned_teacher_id=teacher_id,
                    actual_taken_by_id=teacher_id,
                    session_date=sess["date"],
                    start_time=sess["start"],
                    end_time=sess["end"],
                    attendance_mode="Manual",
                    status="Completed",
                    remarks=f"JAVA Lecture - {sess['date'].strftime('%d/%m/%Y')}",
                    created_at=datetime.combine(sess["date"], sess["start"]),
                    updated_at=datetime.combine(sess["date"], sess["end"]),
                ))
                print(f"  [OK] Added session: {sess['date'].strftime('%d/%m/%Y')} (ID={sess['id']})")
            else:
                print(f"  [SKIP] Session exists: {existing.session_date} (ID={sess['id']})")

        # -- 5. Seed Student Attendance Records --
        max_att_id = db.query(func.max(models.StudentAttendance.student_attendance_id)).scalar() or 0
        att_id = max_att_id + 1
        records_added = 0

        for session_id, rolls in ATTENDANCE.items():
            session_obj = db.query(models.AttendanceSession).filter(
                models.AttendanceSession.attendance_session_id == session_id
            ).first()

            for roll_no, status in rolls.items():
                student_id = 2000 + roll_no  # Maps roll 1 -> student_id 2001, etc.

                # Check if record already exists
                existing = db.query(models.StudentAttendance).filter(
                    models.StudentAttendance.attendance_session_id == session_id,
                    models.StudentAttendance.student_id == student_id
                ).first()

                if not existing:
                    db.add(models.StudentAttendance(
                        student_attendance_id=att_id,
                        attendance_session_id=session_id,
                        student_id=student_id,
                        status=status,
                        source="OCR",
                        marked_at=datetime.combine(session_obj.session_date, session_obj.start_time) if session_obj else now,
                        marked_by=teacher_id,
                        is_modified=False,
                        remarks=f"{'Signed' if status == 'Present' else 'No signature'} - Roll {roll_no}",
                        created_at=now,
                        updated_at=now
                    ))
                    att_id += 1
                    records_added += 1

        print(f"\n  [OK] Added {records_added} student attendance records")

        # -- Commit everything --
        db.commit()
        
        # -- Summary --
        total_sessions = db.query(models.AttendanceSession).count()
        total_students = db.query(models.Student).count()
        total_records = db.query(models.StudentAttendance).count()
        
        print(f"\n{'='*60}")
        print(f"  DATABASE SUMMARY")
        print(f"{'='*60}")
        print(f"  Total Sessions:            {total_sessions}")
        print(f"  Total Students:            {total_students}")
        print(f"  Total Attendance Records:  {total_records}")
        print(f"{'='*60}")
        
        # Per-student summary
        print(f"\n  STUDENT-WISE ATTENDANCE (JAVA - April 2026):")
        print(f"  {'Roll':<6} {'Name':<25} {'Present':<10} {'Absent':<10} {'%':<8}")
        print(f"  {'-'*59}")
        for s in STUDENTS:
            present = sum(1 for sid, rolls in ATTENDANCE.items() if rolls[s['roll_no']] == "Present")
            absent = 6 - present
            pct = round((present / 6) * 100)
            print(f"  {s['roll_no']:<6} {s['full_name']:<25} {present:<10} {absent:<10} {pct}%")
        
        print(f"\n[OK] Seeding complete!")

    except Exception as e:
        db.rollback()
        print(f"\n[ERROR] {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()


if __name__ == "__main__":
    seed_all()
