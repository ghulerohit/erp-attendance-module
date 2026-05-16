import models
import re

text = """PVG's College of Science & Commerce, Pune-09

Subject Name: JAVA
VANITA MASAKE

Pooja Kumari Malhotra

`Class: SY
Academic Year: 2025-26 Teacher Name:
Roll No. Student Name 1/4/2026 2/4/2026 3/4/2026  4/4/2026 5/4/2026 6/4/2026
1    Sunny Kumari Deol Ss SSS <Ep- e=>
2 Monu Kumar Verma Mew Nuon Merona New
3  S Kumari Deshmukh Ghee Grek   Ap PF PUL
4  Vikram Kumar Rathod iis barrel  Vr ReInrol   obo dhe qe
5   Anjali Kumari lyer A eae +o- +s- oa
6 Suresh Kumar Gupta ADE Zepyele Ae Aye
7
8

Deepak Kumar Kulkarni
"""

class MockStudent:
    def __init__(self, s_id, roll_no, full_name):
        self.student_id = s_id
        self.roll_no = roll_no
        self.full_name = full_name

all_students = [
    MockStudent(2001, 1, "Sunny Kumar Deol"),
    MockStudent(2002, 2, "Monu Kumar Verma"),
    MockStudent(2003, 3, "S Kumar Deshmukh"),
    MockStudent(2004, 4, "Vikram Kumar Rathod"),
    MockStudent(2005, 5, "Anjali Kumar Iyer"),
    MockStudent(2006, 6, "Suresh Kumar Gupta"),
    MockStudent(2007, 7, "Pooja Kumar Malhotra"),
    MockStudent(2008, 8, "Deepak Kumar Kulkarni"),
]

lines = text.split("\n")
raw_text_lower = text.lower().replace('\n', ' ')

saved_records = []

for student in all_students:
    if student.roll_no == 0 or student.roll_no > 8:
        continue
    
    name_parts = student.full_name.lower().split()
    first_name = name_parts[0]
    last_name = name_parts[-1]
    
    matched_line = None
    signature_text = ""
    
    for line in lines:
        clean_line = line.strip()
        if first_name in clean_line.lower() and last_name in clean_line.lower():
            matched_line = clean_line
            try:
                idx = clean_line.lower().rfind(last_name) + len(last_name)
                signature_text = clean_line[idx:].strip()
            except:
                signature_text = ""
            break
            
    if not matched_line:
        if first_name in raw_text_lower and last_name in raw_text_lower:
            matched_line = student.full_name
            signature_text = ""
            
    if matched_line:
        clean_sig = signature_text.replace('-', '').replace('.', '').replace('|', '').strip()
        status = "Present" if len(clean_sig) > 1 else "Absent"
        saved_records.append({"id": student.student_id, "name": student.full_name, "status": status, "matched": matched_line})

for r in saved_records:
    print(r)
