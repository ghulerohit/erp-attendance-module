import requests
import database, models
from datetime import datetime

# Fetch all 16 students directly from SIS
sis_url = 'https://enactment-commode-configure.ngrok-free.dev/api/v1/students/'
print(f"Fetching from SIS: {sis_url}")
r = requests.get(sis_url, headers={'ngrok-skip-browser-warning': 'true'})
students_data = r.json()
print(f"Got {len(students_data)} students from SIS")

# Write directly to DB
db = database.SessionLocal()
synced = 0
skipped = 0

for item in students_data:
    s_id = item.get('student_id')
    if not s_id:
        skipped += 1
        continue

    first = item.get('first_name', '')
    middle = item.get('middle_name', '')
    last = item.get('last_name', '')
    full_name = f"{first} {middle} {last}".replace("  ", " ").strip() or 'Unknown'

    email = item.get('email_id') or item.get('email')
    enrollment = item.get('enrollment') or {}
    class_name = enrollment.get('class_name') or item.get('apply_for_class') or 'N/A'

    raw_roll = item.get('roll_number') or item.get('roll', 0)
    try:
        roll_no = int(str(raw_roll).replace('SIS', '').replace('2026', '').strip()) if raw_roll else 0
    except:
        roll_no = 0

    student = db.query(models.Student).filter(models.Student.student_id == s_id).first()
    if student:
        student.full_name = full_name
        student.email = email
        student.class_name = class_name
        student.roll_no = roll_no
    else:
        new_student = models.Student(
            student_id=s_id,
            full_name=full_name,
            email=email,
            class_name=class_name,
            roll_no=roll_no,
            status='Active'
        )
        db.add(new_student)
    synced += 1

db.commit()

# Print final result
print(f"\nSynced: {synced} | Skipped: {skipped}")
count = db.query(models.Student).count()
print(f"Total students in DB now: {count}")
for s in db.query(models.Student).all():
    print(f"  ID:{s.student_id} | {s.full_name} | Roll:{s.roll_no} | Class:{s.class_name}")
db.close()
