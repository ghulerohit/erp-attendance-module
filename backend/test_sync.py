import requests

# Trigger sync via our backend
r = requests.post('https://fiscally-unshipped-scoff.ngrok-free.dev/sync/students')
print(f"Sync response: {r.status_code} - {r.json()}")

# Now check DB count
import database, models
db = database.SessionLocal()
count = db.query(models.Student).count()
students = db.query(models.Student).all()
print(f"\nStudents in DB after sync: {count}")
for s in students:
    print(f"  ID:{s.student_id} | {s.full_name} | Roll:{s.roll_no} | Class:{s.class_name} | Email:{s.email}")
db.close()
