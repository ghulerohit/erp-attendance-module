import database
import models
from datetime import date, datetime

def fix_attendance():
    db = database.SessionLocal()
    try:
        # Subject and Students mapping
        subject_id = 301 # Java Programming
        student_ids = {
            1: 2001, # Sunny Kumar Deol
            2: 2002, # Monu Kumar Verma
            3: 2003, # S Kumar Deshmukh
            4: 2004, # Vikram Kumar Rathod
            5: 2005, # Anjali Kumar Iyer
            6: 2006, # Suresh Kumar Gupta
            7: 2007, # Pooja Kumar Malhotra
            8: 2008, # Deepak Kumar Kulkarni
        }

        dates = [
            date(2026, 4, 1),
            date(2026, 4, 2),
            date(2026, 4, 3),
            date(2026, 4, 4),
            date(2026, 4, 5),
            date(2026, 4, 6),
        ]

        # Ensure sessions exist
        session_map = {} # date -> session_id
        for d in dates:
            session = db.query(models.AttendanceSession).filter(
                models.AttendanceSession.session_date == d,
                models.AttendanceSession.subject_id == subject_id
            ).first()
            
            if not session:
                print(f"Creating session for {d}...")
                session = models.AttendanceSession(
                    session_date=d,
                    subject_id=subject_id,
                    session_type="Lecture",
                    attendance_for="Student",
                    status="Completed",
                    remarks="Manually created from OCR correction",
                    created_at=datetime.now()
                )
                db.add(session)
                db.flush()
            
            session_map[d] = session.attendance_session_id

        # Attendance data from image (P=Present, A=Absent)
        # Row index corresponds to roll number
        attendance_matrix = {
            1: ["P", "A", "P", "A", "P", "P"],
            2: ["P", "A", "P", "P", "P", "A"],
            3: ["P", "P", "P", "A", "P", "A"],
            4: ["P", "P", "P", "P", "A", "P"],
            5: ["P", "A", "A", "P", "A", "P"],
            6: ["P", "P", "P", "A", "P", "A"],
            7: ["A", "A", "A", "A", "A", "A"],
            8: ["A", "A", "A", "A", "A", "A"],
        }

        for roll_no, statuses in attendance_matrix.items():
            student_id = student_ids[roll_no]
            for idx, status_code in enumerate(statuses):
                d = dates[idx]
                session_id = session_map[d]
                status = "Present" if status_code == "P" else "Absent"

                # Check if record exists
                att = db.query(models.StudentAttendance).filter(
                    models.StudentAttendance.student_id == student_id,
                    models.StudentAttendance.attendance_session_id == session_id
                ).first()

                if att:
                    print(f"Updating Roll {roll_no} for {d}: {status}")
                    att.status = status
                    att.source = "Manual Fix (OCR Corr)"
                    att.marked_at = datetime.now()
                else:
                    print(f"Creating Roll {roll_no} for {d}: {status}")
                    att = models.StudentAttendance(
                        student_id=student_id,
                        attendance_session_id=session_id,
                        status=status,
                        source="Manual Fix (OCR Corr)",
                        marked_at=datetime.now()
                    )
                    db.add(att)
        
        db.commit()
        print("Database updated successfully.")

    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    fix_attendance()
