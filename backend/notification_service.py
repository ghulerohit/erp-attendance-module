import requests
import logging

logger = logging.getLogger(__name__)

NOTIFICATION_URL = "https://tapering-gradation-quickness.ngrok-free.dev/api/module-notification"
API_KEY = "ATT_KEY_2026"
MODULE_NAME = "Attendance System"

def send_bulk_notification(event_type: str, title: str, message: str, recipient_roles: list, delivery_modes: list, department: str = None):
    payload = {
        "api_key": API_KEY,
        "module_name": MODULE_NAME,
        "event_type": event_type,
        "title": title,
        "message": message,
        "recipient_roles": recipient_roles,
        "delivery_modes": delivery_modes
    }
    if department:
        payload["department"] = department
        
    try:
        response = requests.post(NOTIFICATION_URL, json=payload, timeout=10)
        response.raise_for_status()
        logger.info(f"Bulk notification sent successfully: {response.json()}")
        return response.json()
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to send bulk notification: {e}")
        return {"error": str(e)}

def send_single_notification(event_type: str, title: str, message: str, recipient_emails: list, delivery_modes: list):
    payload = {
        "api_key": API_KEY,
        "module_name": MODULE_NAME,
        "event_type": event_type,
        "title": title,
        "message": message,
        "recipient_emails": recipient_emails,
        "delivery_modes": delivery_modes
    }
    
    try:
        response = requests.post(NOTIFICATION_URL, json=payload, timeout=10)
        response.raise_for_status()
        logger.info(f"Single notification sent successfully: {response.json()}")
        return response.json()
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to send single notification: {e}")
        return {"error": str(e)}
