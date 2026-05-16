import requests

# Test the BULK notification endpoint we just created
url = "http://localhost:8000/api/notifications/bulk"
payload = {
    "event_type": "Low Attendance Alert",
    "title": "Attendance Warning",
    "message": "Your attendance is below 75%",
    "recipient_roles": ["student"],
    "delivery_modes": ["email", "sms", "whatsapp"],
    "department": "BSc CS"
}

print("Sending test notification to our Attendance Backend...")
try:
    response = requests.post(url, json=payload)
    response.raise_for_status()
    print("Success! Response from backend:")
    print(response.json())
except Exception as e:
    print(f"Error: {e}")
    if hasattr(e, 'response') and e.response is not None:
        print(e.response.text)
