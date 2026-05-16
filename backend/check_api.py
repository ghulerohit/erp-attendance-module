import requests
r = requests.get('https://fiscally-unshipped-scoff.ngrok-free.dev/api/students')
data = r.json()
print(f"Total via API: {len(data)}")
for s in data:
    print(f"  ID:{s['student_id']} | {s['full_name']} | {s['class_name']} | Roll:{s['roll_no']}")
