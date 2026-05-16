from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Request
from fastapi.responses import StreamingResponse, FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
import io
import csv
import re
import os
from datetime import datetime, date, time
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

import models
import crud
import database
import schemas
from database import engine
import pytesseract
from pytesseract import Output
import notification_service

# FastAPI app initialization
import logging

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("server.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("erp-backend")

app = FastAPI(title="College Attendance Module API")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global Exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error. Please check server logs."},
    )

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "College ERP Attendance Module"}

@app.post("/login")
def login(request: schemas.LoginRequest, db: Session = Depends(database.get_db)):
    email = request.email.strip().lower()
    password = request.password.strip()
    print(f"Login attempt: {email}")
    
    # Query the user from database
    user = db.query(models.User).filter(
        (models.User.email == email) | (models.User.username == email)
    ).first()

    if user and user.hashed_password == password: # In production, use password hashing!
        return {
            "success": True, 
            "message": "Login successful", 
            "token": f"session-{user.username}-token",
            "user": {
                "id": user.user_id, 
                "name": user.full_name, 
                "role": user.role,
                "username": user.username
            }
        }
    else:
        raise HTTPException(status_code=401, detail="Invalid email or password")


# Configuration for External APIs (Default placeholders)
IDENTITY_API_URL = "https://fiscally-unshipped-scoff.ngrok-free.dev/api/users"
SIS_API_URL = "https://enactment-commode-configure.ngrok-free.dev/api/v1/students/"

@app.post("/sync/users")
async def sync_users(users_data: list[dict] = None, sync_url: str = None, db: Session = Depends(database.get_db)):
    """
    Syncs users from Central Identity System.
    If users_data is not provided, it fetches from sync_url or IDENTITY_API_URL.
    """
    if not users_data:
        target_url = sync_url or IDENTITY_API_URL
        try:
            import requests
            logger.info(f"Fetching user data from: {target_url}")
            headers = {'ngrok-skip-browser-warning': 'true'}
            response = requests.get(target_url, headers=headers, timeout=10)
            response.raise_for_status()
            users_data = response.json()
        except Exception as e:
            logger.error(f"Failed to fetch from Identity System: {e}")
            # Fallback to dummy data for development
            users_data = [
                { "username": "admin", "email": "admin@erp.com", "name": "Admin User", "pass": "admin123", "role": "Administrator" },
                { "username": "faculty", "email": "faculty@erp.com", "name": "Dr. Smith", "pass": "faculty123", "role": "Faculty" },
                { "username": "student", "email": "student@erp.com", "name": "Rajesh Kumar", "pass": "student123", "role": "Student" },
            ]

    for item in users_data:
        user = db.query(models.User).filter(models.User.username == item['username']).first()
        if user:
            user.full_name = item['name']
            user.role = item['role']
            user.hashed_password = item['pass']
        else:
            new_user = models.User(
                username=item['username'],
                email=item['email'],
                full_name=item['name'],
                hashed_password=item['pass'],
                role=item['role'],
                created_at=datetime.now()
            )
            db.add(new_user)
    
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        logger.error(f"Database sync error: {e}")
        raise HTTPException(status_code=500, detail="Database sync failed")
        
    return {"success": True, "message": "Users synced successfully"}


# OCR libraries
import pytesseract
from PIL import Image, ImageOps

# Tesseract path - adjust this to your system or ensure Tesseract is in PATH
# Windows default: r"C:\Program Files\Tesseract-OCR\tesseract.exe"
# Linux/Mac: "tesseract" (if in PATH)
import shutil
tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
if shutil.which("tesseract"):
    pytesseract.pytesseract.tesseract_cmd = "tesseract"
    logger.info("Using system Tesseract from PATH")
elif os.path.exists(tesseract_cmd):
    pytesseract.pytesseract.tesseract_cmd = tesseract_cmd
    logger.info(f"Using Tesseract from fixed path: {tesseract_cmd}")
else:
    logger.error("Tesseract not found! OCR functionality will not work.")

# Create tables
models.Base.metadata.create_all(bind=engine)

# Auto-seed initial users if missing
def seed_initial_users():
    db = database.SessionLocal()
    try:
        default_users = [
            {"un": "admin", "em": "admin@erp.com", "fn": "System Administrator", "pw": "admin123", "rl": "Administrator"},
            {"un": "faculty", "em": "faculty@erp.com", "fn": "Dr. Smith", "pw": "faculty123", "rl": "Faculty"},
            {"un": "student", "em": "student@erp.com", "fn": "Rajesh Kumar", "pw": "student123", "rl": "Student"}
        ]
        
        for u in default_users:
            exists = db.query(models.User).filter(models.User.username == u["un"]).first()
            if not exists:
                print(f"Seeding {u['rl']} account ({u['un']})...")
                new_user = models.User(
                    username=u["un"],
                    email=u["em"],
                    full_name=u["fn"],
                    hashed_password=u["pw"],
                    role=u["rl"],
                    created_at=datetime.now()
                )
                db.add(new_user)
        db.commit()
    finally:
        db.close()

seed_initial_users()




@app.get("/sessions")
def read_sessions(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    sessions = crud.get_attendance_sessions(db, skip=skip, limit=limit)
    return sessions

@app.get("/attendance/students")
def read_student_attendance(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    attendance = crud.get_student_attendance(db, skip=skip, limit=limit)
    return attendance

@app.get("/attendance/employees")
def read_employee_attendance(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    attendance = crud.get_employee_attendance(db, skip=skip, limit=limit)
    return attendance

@app.post("/sessions", response_model=schemas.SessionCreate)
def create_session(session: schemas.SessionCreate, db: Session = Depends(database.get_db)):
    return crud.create_session(db, data=session)

@app.put("/sessions/{session_id}")
def update_session(session_id: int, session: schemas.SessionCreate, db: Session = Depends(database.get_db)):
    updated = crud.update_session(db, session_id=session_id, data=session)
    if not updated:
        raise HTTPException(status_code=404, detail="Session not found")
    return updated

@app.delete("/sessions/{session_id}")
def delete_session(session_id: int, db: Session = Depends(database.get_db)):
    success = crud.delete_session(db, session_id=session_id)
    if not success:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"success": True}

@app.get("/attendance/students/register")
def get_student_attendance_register(
    start_date: str = None,
    end_date: str = None,
    session_type: str = None,
    db: Session = Depends(database.get_db)
):
    """
    Returns attendance data in a register-style format:
    - List of unique dates (columns)
    - List of students with their attendance per date (rows)
    """
    # 1. Fetch all students
    all_students = db.query(models.Student).order_by(models.Student.roll_no).all()
    
    # 2. Fetch all sessions for this range/subject
    session_query = db.query(models.AttendanceSession)
    if start_date:
        session_query = session_query.filter(models.AttendanceSession.session_date >= start_date)
    if end_date:
        session_query = session_query.filter(models.AttendanceSession.session_date <= end_date)
    if session_type:
        session_query = session_query.filter(models.AttendanceSession.session_type == session_type)

    # Optional: Filter by subject if we want to be specific, but for now we show all
    sessions = session_query.order_by(models.AttendanceSession.session_date).all()
    
    if not sessions:
        return {"dates": [], "students": [], "summary": {}}

    # 3. Fetch all attendance records for these sessions
    session_ids = [s.attendance_session_id for s in sessions]
    attendance_records = db.query(models.StudentAttendance).filter(
        models.StudentAttendance.attendance_session_id.in_(session_ids)
    ).all()

    # Map attendance for quick lookup
    att_map = {} # (student_id, session_id) -> record
    for att in attendance_records:
        att_map[(att.student_id, att.attendance_session_id)] = att

    # 4. Construct response
    dates_list = []
    for s in sessions:
        dates_list.append({
            "date": str(s.session_date),
            "session_id": s.attendance_session_id,
            "subject_id": s.subject_id,
            "remarks": s.remarks
        })

    students_list = []
    for student in all_students:
        s_data = {
            "student_id": student.student_id,
            "roll_no": student.roll_no,
            "full_name": student.full_name,
            "class_name": student.class_name,
            "attendance": {}
        }
        
        for s in sessions:
            att = att_map.get((student.student_id, s.attendance_session_id))
            if att:
                s_data["attendance"][str(s.session_date)] = {
                    "status": att.status,
                    "source": att.source,
                    "marked_at": str(att.marked_at) if att.marked_at else None,
                    "remarks": att.remarks
                }
            else:
                # Default to Absent if no record exists
                s_data["attendance"][str(s.session_date)] = {
                    "status": "Absent",
                    "source": "None",
                    "marked_at": None,
                    "remarks": ""
                }
        students_list.append(s_data)

    # 5. Summary
    total_records = len(all_students) * len(sessions)
    # Actually, we should check status
    present_count = sum(1 for att in attendance_records if att.status == 'Present')
    
    summary = {
        "total_students": len(all_students),
        "total_dates": len(sessions),
        "total_records": total_records,
        "present": present_count,
        "absent": total_records - present_count
    }

    return {
        "dates": dates_list,
        "students": students_list,
        "summary": summary
    }

@app.get("/attendance/employees/register")
def get_employee_attendance_register(
    start_date: str = None,
    end_date: str = None,
    db: Session = Depends(database.get_db)
):
    # Fetch all employees (users not Students)
    employees = db.query(models.User).filter(models.User.role != 'Student').order_by(models.User.user_id).all()
    
    # Fetch distinct sessions or dates
    session_query = db.query(models.AttendanceSession).filter(models.AttendanceSession.attendance_for == 'Employee')
    if start_date:
        session_query = session_query.filter(models.AttendanceSession.session_date >= start_date)
    if end_date:
        session_query = session_query.filter(models.AttendanceSession.session_date <= end_date)
    
    sessions = session_query.order_by(models.AttendanceSession.session_date).all()
    
    if not sessions:
        dates_query = db.query(models.EmployeeAttendance.attendance_date).distinct()
        if start_date: dates_query = dates_query.filter(models.EmployeeAttendance.attendance_date >= start_date)
        if end_date: dates_query = dates_query.filter(models.EmployeeAttendance.attendance_date <= end_date)
        dates = sorted([d[0] for d in dates_query.all()])
        dates_list = [{"date": str(d), "session_id": None} for d in dates]
    else:
        dates_list = [{"date": str(s.session_date), "session_id": s.attendance_session_id} for s in sessions]

    attendance_records = db.query(models.EmployeeAttendance).all()
    att_map = {} 
    for att in attendance_records:
        if att.attendance_date:
            att_map[(att.employee_id, str(att.attendance_date))] = att
        
    employees_list = []
    present_count = 0
    total_records = 0

    for emp in employees:
        e_data = {
            "employee_id": emp.user_id,
            "full_name": emp.full_name,
            "role": emp.role,
            "attendance": {}
        }
        for d in dates_list:
            date_str = d["date"]
            total_records += 1
            att = att_map.get((emp.user_id, date_str))
            if att:
                e_data["attendance"][date_str] = {
                    "status": att.status,
                    "check_in": str(att.check_in_time) if att.check_in_time else "--",
                    "check_out": str(att.check_out_time) if att.check_out_time else "--"
                }
                if att.status in ['Present', 'Late']:
                    present_count += 1
            else:
                e_data["attendance"][date_str] = {
                    "status": "Absent",
                    "check_in": "--",
                    "check_out": "--"
                }
        employees_list.append(e_data)
        
    summary = {
        "total_employees": len(employees),
        "total_dates": len(dates_list),
        "total_records": total_records,
        "present": present_count,
        "absent": total_records - present_count
    }

    return {
        "dates": dates_list,
        "employees": employees_list,
        "summary": summary
    }

@app.post("/attendance/students")
def create_student_attendance(attendance: schemas.StudentAttendanceCreate, db: Session = Depends(database.get_db)):
    return crud.create_student_attendance(db, attendance)

@app.post("/attendance/employees")
def create_employee_attendance(attendance: schemas.EmployeeAttendanceCreate, db: Session = Depends(database.get_db)):
    return crud.create_employee_attendance(db, attendance)



@app.get("/audit-logs")
def read_audit_logs(db: Session = Depends(database.get_db)):
    return db.query(models.AttendanceAuditLog).all()

@app.post("/ocr")
async def extract_text(session_id: int = 0, file: UploadFile = File(...), db: Session = Depends(database.get_db)):
    try:
        # Check if Tesseract is configured properly
        tess_cmd = pytesseract.pytesseract.tesseract_cmd
        if not tess_cmd:
            raise HTTPException(status_code=500, detail="Tesseract OCR is not configured. Please install Tesseract and set the correct path.")
        
        # Validate Tesseract exists (handles both full paths and command names)
        if os.path.sep in tess_cmd:
            # It's a full path, check if file exists
            if not os.path.exists(tess_cmd):
                raise HTTPException(status_code=500, detail=f"Tesseract not found at: {tess_cmd}")
        else:
            # It's a command name, check if it's in PATH
            if not shutil.which(tess_cmd):
                raise HTTPException(status_code=500, detail=f"Tesseract command '{tess_cmd}' not found in PATH.")
        
        # Initial session fetch
        logger.info(f"OCR Request - session_id: {session_id}")
        session = None
        if session_id and session_id > 0:
            session = db.query(models.AttendanceSession).filter(models.AttendanceSession.attendance_session_id == session_id).first()
            if session:
                logger.info(f"Found session from ID: {session.attendance_session_id} on {session.session_date}")
            else:
                logger.warning(f"Session with ID {session_id} not found in database")
        
        # Note: If no valid session_id is provided, we will find the session later from the OCR text

        contents = await file.read()
        if not contents:
            raise HTTPException(status_code=400, detail="No file content received")
            
        image = Image.open(io.BytesIO(contents))

        # --- IMPROVED OCR CONFIG ---
        # 0. Preprocessing for better OCR accuracy
        image = ImageOps.grayscale(image)
        
        # 1. Extract Text from the image
        # Using default PSM (3) for better general-purpose reading of photos
        text = pytesseract.image_to_string(image)
        
        # Detect Dates from RAW text (before cleaning)
        header_dates = []
        # Simplified regex for robustness (handles optional spaces)
        # Matches formats like 1/4/2026, 1 / 4 / 26, 01-04-2026
        raw_matches = re.finditer(r'(\d{1,2})\s*[/\-.]\s*(\d{1,2})(?:\s*[/\-.]\s*(\d{2,4}))?', text)
        
        debug_matches = []
        # Get default year from session if available, otherwise use current year
        default_year = session.session_date.year if session else datetime.now().year
        for match in raw_matches:
            d, m, y = match.groups()
            debug_matches.append(f"Match: {d}/{m}/{y}")
            try:
                day, month = int(d), int(m)
                year = int(y) if y else default_year
                if month > 12 and day <= 12: day, month = month, day
                if year < 100: year += 2000
                if abs(year - default_year) > 10: year = default_year
                dt_obj = date(year, month, day)
                if dt_obj not in header_dates: header_dates.append(dt_obj)
            except: continue
        
        logger.info(f"OCR - Detected dates: {header_dates}")

        # Clean OCR text for student matching
        cleaned_text = text.replace("_", " ").replace("[", " ").replace("]", " ").replace("{", " ").replace("}", " ")
        lines = [l.strip() for l in cleaned_text.split("\n") if l.strip()]

        with open("ocr_debug.txt", "w", encoding="utf-8") as f:
            f.write(f"Raw Matches: {debug_matches}\n")
            f.write(f"Detected Dates: {header_dates}\n\n" + cleaned_text)

        is_employee_session = session and session.attendance_for and session.attendance_for.lower() == "employee"
        saved_records = []
        detected_sessions = []

        # --- ROBUST SPATIAL LOGIC (Both Students and Employees) ---
        # 2. Map Target Sessions
        # Try to find Subject Name and Session Type from OCR
        detected_subject_id = None
        detected_session_type = None
        for line in lines:
            l_lower = line.lower()
            # Detect Subject
            if "subject" in l_lower:
                subj_match = re.search(r"Subject\s*(?:Name)?\s*:\s*([A-Za-z\s]+)", line, re.I)
                if subj_match:
                    subj_name = subj_match.group(1).strip()
                    db_subj = db.query(models.Subject).filter(models.Subject.subject_name.ilike(f"%{subj_name}%")).first()
                    if db_subj:
                        detected_subject_id = db_subj.subject_id
            
            # Detect Session Type
            if "practical" in l_lower:
                detected_session_type = "Practical"
            elif "lecture" in l_lower:
                detected_session_type = "Lecture"

        if not session and (header_dates or detected_session_type):
            query = db.query(models.AttendanceSession)
            if header_dates:
                query = query.filter(models.AttendanceSession.session_date.in_(header_dates))
            if detected_session_type:
                query = query.filter(models.AttendanceSession.session_type == detected_session_type)
            if detected_subject_id:
                query = query.filter(models.AttendanceSession.subject_id == detected_subject_id)
            
            session = query.order_by(models.AttendanceSession.session_date.desc()).first()
            if session:
                session_id = session.attendance_session_id

        if not session:
            # Fallback to the latest session if still nothing found
            session = db.query(models.AttendanceSession).order_by(models.AttendanceSession.session_date.desc()).first()
            if session:
                session_id = session.attendance_session_id
            else:
                raise HTTPException(status_code=400, detail="No attendance session found in database. Please create a session first.")

        target_sessions = [session]
        if header_dates:
            query = db.query(models.AttendanceSession).filter(models.AttendanceSession.session_date.in_(header_dates))
            if session.subject_id:
                query = query.filter(models.AttendanceSession.subject_id == session.subject_id)
            other_sessions = query.all()
            for osess in other_sessions:
                if osess.attendance_session_id != session_id:
                    target_sessions.append(osess)
                    
        session_ids = [s.attendance_session_id for s in target_sessions]
        
        # --- NEW SPATIAL MAPPING LOGIC ---
        # Get detailed data including coordinates
        data = pytesseract.image_to_data(image, output_type=Output.DICT)
        n_boxes = len(data['text'])
        logger.info(f"OCR - Found {n_boxes} text boxes in image")
        
        # 1. Identify Date Column Centers
        col_centers = {} 
        for i in range(n_boxes):
            text = data['text'][i].strip()
            if not text or len(text) < 3: continue
            
            # Robust date matching (e.g. 1/4, 01/04, 1/4/2026)
            date_match = re.search(r'(\d{1,2})\s*[/\-.]\s*(\d{1,2})', text)
            if date_match:
                try:
                    day, month = int(date_match.group(1)), int(date_match.group(2))
                    for d in header_dates:
                        if d.day == day and d.month == month:
                            center_x = data['left'][i] + (data['width'][i] / 2)
                            if d not in col_centers:
                                col_centers[d] = center_x
                            else:
                                # Update center if this part of the date is further right (e.g. year)
                                if data['left'][i] > col_centers[d]:
                                    col_centers[d] = (col_centers[d] + center_x) / 2
                except: continue

        # 2. Process Entities (Students or Employees) by Line
        entity_results = {}
        if is_employee_session:
            all_entities = db.query(models.User).filter(models.User.role != 'Student').all()
            existing_records = db.query(models.EmployeeAttendance).filter(
                models.EmployeeAttendance.attendance_session_id.in_(session_ids)
            ).all()
            record_map = {(r.employee_id, r.attendance_session_id): r for r in existing_records}
        else:
            all_entities = db.query(models.Student).all()
            existing_records = db.query(models.StudentAttendance).filter(
                models.StudentAttendance.attendance_session_id.in_(session_ids)
            ).all()
            record_map = {(r.student_id, r.attendance_session_id): r for r in existing_records}

        for entity in all_entities:
            e_id = entity.user_id if is_employee_session else entity.student_id
            e_identifier = str(e_id) if is_employee_session else str(entity.roll_no)
            e_name = entity.full_name
            e_type = "Employee" if is_employee_session else "Student"
            
            res = {
                "id": e_id,
                "roll_no": e_identifier,
                "name": e_name,
                "attendance": {},
                "type": e_type
            }
            
            # Find entity's Y level (search for ID/Roll No or Name at the start of a line)
            entity_y = None
            
            # Filter out common middle names to avoid false matches
            name_parts = [p.lower() for p in e_name.split() if p.lower() not in ['kumar', 'kumari', 'singh', 'patil'] and len(p) > 2]
            
            for i in range(n_boxes):
                text = data['text'][i].strip()
                if not text: continue
                
                text_clean = re.sub(r'[^a-zA-Z0-9]', '', text).lower()
                
                # Match ID/Roll No
                is_roll = False
                if is_employee_session:
                    is_roll = re.match(rf"^(?:EMP[-_\s]*)?[0]*{e_identifier}[\s.]*$", text, re.I)
                else:
                    is_roll = re.match(rf"^[0]*{e_identifier}[\s.]*$", text)
                    
                # Match Name
                is_name = False
                if text_clean and len(text_clean) > 2:
                    if any(p == text_clean for p in name_parts):
                        is_name = True

                # If we found a match in the correct columns
                if is_roll and data['left'][i] < 150:
                    entity_y = data['top'][i] + (data['height'][i] / 2)
                    break
                elif is_name and data['left'][i] < 450:
                    entity_y = data['top'][i] + (data['height'][i] / 2)
                    break
            
            if entity_y:
                for sess in target_sessions:
                    target_x = col_centers.get(sess.session_date)
                    if not target_x:
                        res["attendance"][str(sess.session_date)] = "Absent"
                        continue
                    
                    found_mark = False
                    # Scan all boxes to see if any fall within the cell
                    for i in range(n_boxes):
                        box_text = data['text'][i].strip()
                        
                        # Filter out table borders/noise: if it's just punctuation, it's not a signature
                        clean_box = re.sub(r'[^a-zA-Z0-9]', '', box_text)
                        if not clean_box and data['conf'][i] < 40: 
                            continue 
                        
                        center_x = data['left'][i] + (data['width'][i]/2)
                        center_y = data['top'][i] + (data['height'][i]/2)
                        
                        dist_x = abs(center_x - target_x)
                        dist_y = abs(center_y - entity_y)
                        
                        # Wider thresholds to perfectly capture the entire box dimensions
                        if dist_x < 65 and dist_y < 24:
                            if box_text.lower() not in ['a', 'abs', 'absent', 'ab']:
                                found_mark = True
                                break
                    
                    status = "Present" if found_mark else "Absent"
                    res["attendance"][str(sess.session_date)] = status
                    
                    existing = record_map.get((e_id, sess.attendance_session_id))
                    if existing:
                        existing.status = status
                        existing.source = "OCR-Spatial-V2"
                    else:
                        if is_employee_session:
                            db.add(models.EmployeeAttendance(
                                attendance_session_id=sess.attendance_session_id,
                                employee_id=e_id,
                                employee_type="Staff",
                                attendance_date=sess.session_date,
                                status=status,
                                source="OCR-Spatial-V2"
                            ))
                        else:
                            db.add(models.StudentAttendance(
                                attendance_session_id=sess.attendance_session_id,
                                student_id=e_id,
                                status=status,
                                source="OCR-Spatial-V2"
                            ))
            else:
                for sess in target_sessions:
                    res["attendance"][str(sess.session_date)] = "Absent"
            
            entity_results[e_id] = res

        # Flush to catch any database errors before commit
        try:
            db.flush()
        except IntegrityError as ie:
            db.rollback()
            logger.warning(f"IntegrityError during flush: {ie}. Retrying with merge...")
            # Re-query existing records and merge
            if is_employee_session:
                existing_records = db.query(models.EmployeeAttendance).filter(
                    models.EmployeeAttendance.attendance_session_id.in_(session_ids)
                ).all()
                record_map = {(r.employee_id, r.attendance_session_id): r for r in existing_records}
            else:
                existing_records = db.query(models.StudentAttendance).filter(
                    models.StudentAttendance.attendance_session_id.in_(session_ids)
                ).all()
                record_map = {(r.student_id, r.attendance_session_id): r for r in existing_records}
            
            # Re-process and use merge instead of add
            for e_id, res in entity_results.items():
                for date_str, status in res["attendance"].items():
                    for sess in target_sessions:
                        if str(sess.session_date) == date_str:
                            existing = record_map.get((e_id, sess.attendance_session_id))
                            if existing:
                                existing.status = status
                                existing.source = "OCR-Spatial-V2"
                            else:
                                # Check one more time if record exists
                                if is_employee_session:
                                    check = db.query(models.EmployeeAttendance).filter(
                                        models.EmployeeAttendance.employee_id == e_id,
                                        models.EmployeeAttendance.attendance_session_id == sess.attendance_session_id
                                    ).first()
                                    if check:
                                        check.status = status
                                        check.source = "OCR-Spatial-V2"
                                    else:
                                        db.add(models.EmployeeAttendance(
                                            attendance_session_id=sess.attendance_session_id,
                                            employee_id=e_id,
                                            employee_type="Staff",
                                            attendance_date=sess.session_date,
                                            status=status,
                                            source="OCR-Spatial-V2"
                                        ))
                                else:
                                    check = db.query(models.StudentAttendance).filter(
                                        models.StudentAttendance.student_id == e_id,
                                        models.StudentAttendance.attendance_session_id == sess.attendance_session_id
                                    ).first()
                                    if check:
                                        check.status = status
                                        check.source = "OCR-Spatial-V2"
                                    else:
                                        db.add(models.StudentAttendance(
                                            attendance_session_id=sess.attendance_session_id,
                                            student_id=e_id,
                                            status=status,
                                            source="OCR-Spatial-V2"
                                        ))
            db.flush()
        
        db.commit()
        saved_records = list(entity_results.values())

        return {
            "session_id": session_id,
            "attendance_for": session.attendance_for,
            "extracted_text": text,
            "attendance_saved": saved_records,
            "detected_sessions": detected_sessions
        }
    except Exception as e:
        import traceback
        error_msg = f"OCR Error: {str(e)}"
        logger.error(f"{error_msg}\n{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=error_msg)

@app.post("/sync/students")
async def sync_students_from_sis(students_data: list[dict] = None, sync_url: str = None, db: Session = Depends(database.get_db)):
    """
    Synchronizes students from an external SIS API.
    If students_data is provided, it uses that. Otherwise, it fetches from sync_url or SIS_API_URL.
    """
    if not students_data:
        target_url = sync_url or SIS_API_URL
        try:
            import requests
            print(f"Fetching student data from: {target_url}")
            headers = {'ngrok-skip-browser-warning': 'true'}
            response = requests.get(target_url, headers=headers, timeout=10)
            response.raise_for_status()
            students_data = response.json()
        except Exception as e:
            print(f"Failed to fetch from SIS: {e}")
            # Fallback to dummy data if fetch fails for demo purposes
            students_data = [
                {"id": 1001, "name": "Arjun Mehra", "email": "arjun.m@pvg.edu", "class": "TE-CS-A", "roll": 45},
                {"id": 1002, "name": "Sanya Sharma", "email": "sanya.s@pvg.edu", "class": "TE-CS-B", "roll": 12},
                {"id": 1003, "name": "Vikram Singh", "email": "vikram.s@pvg.edu", "class": "SE-IT-A", "roll": 78},
                {"id": 1004, "name": "Neha Patil", "email": "neha.p@pvg.edu", "class": "BE-CS-A", "roll": 23},
                {"id": 1005, "name": "Rahul Deshmukh", "email": "rahul.d@pvg.edu", "class": "TE-CS-A", "roll": 56},
            ]
    synced_count = 0
    for item in students_data:
        # Mapping from SIS API fields to our model
        s_id = item.get('student_id') or item.get('id')
        if not s_id: continue
        
        # Combine names if needed
        first = item.get('first_name', '')
        middle = item.get('middle_name', '')
        last = item.get('last_name', '')
        full_name = f"{first} {middle} {last}".replace("  ", " ").strip() or item.get('name', 'Unknown')
        
        email = item.get('email_id') or item.get('email')
        
        # Class and Roll
        enrollment = item.get('enrollment') or {}
        class_name = enrollment.get('class_name') or item.get('apply_for_class') or item.get('class', 'N/A')
        
        # Convert roll_number to integer if possible
        raw_roll = item.get('roll_number') or item.get('roll', 0)
        try: roll_no = int(raw_roll)
        except: roll_no = 0

        # Check if student already exists
        student = db.query(models.Student).filter(models.Student.student_id == s_id).first()
        
        if student:
            # Update existing
            student.full_name = full_name
            student.email = email
            student.class_name = class_name
            student.roll_no = roll_no
        else:
            # Create new
            new_student = models.Student(
                student_id=s_id,
                full_name=full_name,
                email=email,
                class_name=class_name,
                roll_no=roll_no,
                status="Active"
            )
            db.add(new_student)
        
        synced_count += 1
    
    db.commit()
    return {"success": True, "message": f"Successfully synced {synced_count} students from SIS"}


@app.get("/api/students")
def get_students(db: Session = Depends(database.get_db)):
    return db.query(models.Student).all()







@app.get("/attendance/students/export/csv")
def export_student_attendance_csv(
    start_date: str = None,
    end_date: str = None,
    session_type: str = None,
    db: Session = Depends(database.get_db)
):
    query = db.query(
        models.StudentAttendance, models.AttendanceSession
    ).join(
        models.AttendanceSession,
        models.StudentAttendance.attendance_session_id == models.AttendanceSession.attendance_session_id
    )

    if start_date:
        query = query.filter(models.AttendanceSession.session_date >= start_date)
    if end_date:
        query = query.filter(models.AttendanceSession.session_date <= end_date)
    if session_type:
        query = query.filter(models.AttendanceSession.session_type == session_type)

    attendance_records = query.all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Student ID", "Session Date", "Status", "Source", "Marked At"])

    for student_att, session in attendance_records:
        writer.writerow([
            student_att.student_id,
            session.session_date,
            student_att.status,
            student_att.source,
            student_att.marked_at
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]), 
        media_type="text/csv", 
        headers={"Content-Disposition": "attachment; filename=attendance_report.csv"}
    )

@app.get("/attendance/employees/export/csv")
def export_employee_attendance_csv(db: Session = Depends(database.get_db)):
    attendance_records = db.query(
        models.EmployeeAttendance, models.AttendanceSession
    ).join(
        models.AttendanceSession, 
        models.EmployeeAttendance.attendance_session_id == models.AttendanceSession.attendance_session_id
    ).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Employee ID", "Employee Type", "Session Date", "Check In", "Check Out", "Status", "Source", "Marked At"])

    for emp_att, session in attendance_records:
        writer.writerow([
            emp_att.employee_id,
            emp_att.employee_type,
            session.session_date,
            emp_att.check_in_time,
            emp_att.check_out_time,
            emp_att.status,
            emp_att.source,
            emp_att.marked_at
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]), 
        media_type="text/csv", 
        headers={"Content-Disposition": "attachment; filename=employee_attendance_report.csv"}
    )

@app.post("/api/notifications/bulk")
def send_bulk_alert(request: schemas.NotificationBulkRequest):
    result = notification_service.send_bulk_notification(
        event_type=request.event_type,
        title=request.title,
        message=request.message,
        recipient_roles=request.recipient_roles,
        delivery_modes=request.delivery_modes,
        department=request.department
    )
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])
    return result

@app.post("/api/notifications/single")
def send_single_alert(request: schemas.NotificationSingleRequest):
    result = notification_service.send_single_notification(
        event_type=request.event_type,
        title=request.title,
        message=request.message,
        recipient_emails=request.recipient_emails,
        delivery_modes=request.delivery_modes
    )
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])
    return result

# Mount frontend static files
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))

if os.path.exists(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        # Check if requested path is a file in dist
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        # Otherwise serve index.html for React Router
        return FileResponse(os.path.join(frontend_dist, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)