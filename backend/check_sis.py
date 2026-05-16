import requests

url = 'https://enactment-commode-configure.ngrok-free.dev/api/v1/students/'
r = requests.get(url, headers={'ngrok-skip-browser-warning': 'true'})
students = r.json()
print(f"Total from SIS: {len(students)}")
for s in students[:5]:
    sid = s.get('student_id')
    first = s.get('first_name', '')
    last = s.get('last_name', '')
    roll = s.get('roll_number')
    email = s.get('email_id')
    cls = (s.get('enrollment') or {}).get('class_name') or s.get('apply_for_class')
    print(f"  ID:{sid} | {first} {last} | Roll:{roll} | Email:{email} | Class:{cls}")
