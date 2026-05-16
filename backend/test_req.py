import urllib.request
import json

url = "https://fiscally-unshipped-scoff.ngrok-free.dev/sessions"
data = {
    "session_type": "Lecture", 
    "subject_id": 1, 
    "class_id": 1, 
    "section_id": 1, 
    "session_date": "2026-04-21", 
    "start_time": "09:00:00", 
    "end_time": "10:30:00", 
    "attendance_mode": "Manual", 
    "status": "Scheduled"
}

req = urllib.request.Request(url, json.dumps(data).encode('utf-8'), {'Content-Type': 'application/json'})
try:
    response = urllib.request.urlopen(req)
    print(response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print(e.read().decode('utf-8'))
