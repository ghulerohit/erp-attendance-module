import { useState, useEffect, useRef } from "react";

function OCRPage() {
  const [file, setFile] = useState(null);
  const [sessionId, setSessionId] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [savedRecords, setSavedRecords] = useState([]);
  const [detectedSessions, setDetectedSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [attendanceFor, setAttendanceFor] = useState("Student");
  const [category, setCategory] = useState("Student");
  const [sessionType, setSessionType] = useState("Lecture");
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    fetch("/sessions")
      .then(res => res.json())
      .then(data => {
          if (data && data.length > 0) {
              setSessions(data);
              // Filter sessions by selected category and session type
              const firstMatch = data.find(s => {
                  if (category === 'Employee') {
                      return (s.attendance_for || 'Student') === 'Employee';
                  } else {
                      return (s.attendance_for || 'Student') === 'Student' && (s.session_type || 'Lecture') === sessionType;
                  }
              });
              if (firstMatch) {
                  setSessionId(firstMatch.attendance_session_id);
                  setAttendanceFor(firstMatch.attendance_for || "Student");
              } else {
                  setSessionId("");
              }
          }
      })
      .catch(err => console.error("Error fetching sessions:", err));
  }, [category, sessionType]);

  const handleSessionChange = (e) => {
    const sid = e.target.value;
    setSessionId(sid);
    const selected = sessions.find(s => s.attendance_session_id == sid);
    if (selected) {
      setAttendanceFor(selected.attendance_for || "Student");
      setSessionType(selected.session_type || "Lecture");
    }
  };

  const handleSessionTypeChange = (e) => {
    const newType = e.target.value;
    setSessionType(newType);
    // Find first matching session for the new type
    const firstMatch = sessions.find(s => 
        (s.attendance_for || 'Student') === category && 
        (s.session_type || 'Lecture') === newType
    );
    if (firstMatch) {
        setSessionId(firstMatch.attendance_session_id);
    } else {
        setSessionId("");
    }
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setAttendanceFor(cat);
    setSessionId("");
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOpen(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      setIsCameraOpen(false);
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      
      canvasRef.current.toBlob((blob) => {
        const capturedFile = new File([blob], "captured_sheet.png", { type: "image/png" });
        setFile(capturedFile);
        stopCamera();
      }, 'image/png');
    }
  };

  const uploadImage = async () => {
    if (!file) {
      alert("Please select or capture an image");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await fetch(`/ocr?session_id=${sessionId || 0}`, {
          method: "POST",
          body: formData
        });

        if (!response.ok) {
            let errMsg = "Processing failed";
            try {
                const errData = await response.json();
                errMsg = errData.detail || errMsg;
            } catch (e) {
                const errText = await response.text();
                errMsg = errText || errMsg;
            }
            throw new Error(errMsg);
        }
        const data = await response.json();
        setExtractedText(data.extracted_text);
        setSavedRecords(data.attendance_saved || []);
        setDetectedSessions(data.detected_sessions || []);
        
        if (data.attendance_saved && data.attendance_saved.length > 0) {
            const count = data.detected_sessions ? data.detected_sessions.length : 1;
            window.ERP?.Toast?.show(`Successfully processed ${data.attendance_saved.length} records across ${count} dates!`, 'success');
        } else {
            window.ERP?.Toast?.show("No valid attendance records found in the image.", 'warning');
        }
    } catch (error) {
        window.ERP?.Toast?.show("Error processing image: " + error.message, 'danger');
    } finally {
        setLoading(false);
    }
  };

  const toggleManualAttendance = async (recIdx, date = null) => {
    try {
      const rec = savedRecords[recIdx];
      let currentStatus = 'Absent';
      let targetDate = date;
      let targetSessionId = sessionId;

      if (date) {
        currentStatus = rec.attendance[date];
        const sess = detectedSessions.find(s => s.date === date);
        if (sess) targetSessionId = sess.session_id;
      } else {
        currentStatus = rec.status;
      }

      const newStatus = currentStatus === 'Present' ? 'Absent' : 'Present';

      const response = await fetch('/attendance/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: rec.id,
          attendance_session_id: targetSessionId,
          status: newStatus,
          source: 'Manual Override (OCR View)'
        })
      });

      if (!response.ok) throw new Error('Failed to update attendance');

      // Update local state for immediate feedback with deep copy
      const newRecords = savedRecords.map((r, idx) => {
        if (idx !== recIdx) return r;
        const updatedRec = { ...r };
        if (date) {
          updatedRec.attendance = { ...r.attendance, [date]: newStatus };
        } else {
          updatedRec.status = newStatus;
        }
        return updatedRec;
      });
      setSavedRecords(newRecords);

    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="erp-animate-in">
      <div className="erp-page-title">
        <h1>OCR Attendance Scanner</h1>
        <p>Mark attendance automatically by scanning physical attendance sheets</p>
      </div>
      
      <div className="erp-card erp-mt-5">
        <div className="erp-card__header">
          <div className="erp-card__title"><i className="fa-solid fa-circle-info" style={{ marginRight: '8px' }}></i> Scan Instructions & Format</div>
        </div>
        <div className="erp-card__body">
          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--text-primary)' }}>Tips for Better Results</h4>
              <ul style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.8' }}>
                <li>Ensure the image is well-lit and the text is sharp.</li>
                <li>For <strong>Students</strong>: System detects signatures (Signed = Present, Empty = Absent).</li>
                <li>For <strong>Employees</strong>: System detects signatures (Signed = Present, Empty = Absent). Use format <code>EMP-[ID] [Name] [Signature Box]</code></li>
                <li><strong>Duplicates</strong>: The system will flag if a Roll Number appears more than once.</li>
              </ul>
            </div>
            <div style={{ flex: 1, borderLeft: '1px solid var(--border-light)', paddingLeft: '40px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--text-primary)' }}>Required Format Example</h4>
              <div style={{ background: 'var(--bg-base)', padding: '16px', borderRadius: '8px', fontFamily: 'monospace', fontSize: '13px', border: '1px solid var(--border-light)' }}>
                {category === 'Employee' ? (
                  <>EMP-101 John P [Signature]<br />EMP-102 Jane A [Empty Box]</>
                ) : (
                  <>101 Rajesh [Signature]<br />102 Suresh [Empty Box]</>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="erp-card erp-mt-5">
        <div className="erp-card__header">
          <div className="erp-card__title">Step 1: Configuration</div>
        </div>
        <div className="erp-card__body">
          <div className="erp-form">
            <div style={{ marginBottom: '24px', display: 'flex', gap: '12px' }}>
                <button 
                    type="button"
                    onClick={() => handleCategoryChange('Student')}
                    className={`erp-btn ${category === 'Student' ? 'erp-btn--primary' : 'erp-btn--outline'}`}
                    style={{ flex: 1 }}
                >
                    <i className="fa-solid fa-user-graduate" style={{ marginRight: '8px' }}></i> Student Attendance
                </button>
                <button 
                    type="button"
                    onClick={() => handleCategoryChange('Employee')}
                    className={`erp-btn ${category === 'Employee' ? 'erp-btn--primary' : 'erp-btn--outline'}`}
                    style={{ flex: 1 }}
                >
                    <i className="fa-solid fa-user-tie" style={{ marginRight: '8px' }}></i> Employee Attendance
                </button>
            </div>

            {category === 'Student' && (
              <div style={{ marginTop: '20px', padding: '16px', background: 'var(--bg-base)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                <label style={{ fontWeight: 600, marginBottom: '12px', display: 'block', color: 'var(--text-primary)' }}>
                  <i className="fa-solid fa-layer-group" style={{ marginRight: '8px' }}></i>
                  Session Type
                </label>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <select 
                    className="erp-form-control"
                    value={sessionType}
                    onChange={handleSessionTypeChange}
                    style={{ minWidth: '200px' }}
                  >
                    <option value="Lecture">Lecture</option>
                    <option value="Practical">Practical</option>
                  </select>
                  
                  {sessionId && (
                    <span className="erp-badge erp-badge--success" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <i className="fa-solid fa-check-circle"></i>
                      Session #{sessionId} selected
                    </span>
                  )}
                  {!sessionId && (
                    <span className="erp-badge erp-badge--warning" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <i className="fa-solid fa-exclamation-triangle"></i>
                      No {sessionType} session found
                    </span>
                  )}
                </div>
                <p style={{ marginTop: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Select the session type. Lecture and Practical attendance will be tracked separately.
                </p>
              </div>
            )}

            <div className="erp-alert erp-alert--info" style={{ marginTop: '16px' }}>
                <i className="fa-solid fa-magic-wand-sparkles" style={{ marginRight: '8px' }}></i>
                <strong>Automatic Mode:</strong> The system will automatically detect the Subject and Date from your sheet.
            </div>
          </div>
        </div>
      </div>

      <div className="erp-card erp-mt-5">
        <div className="erp-card__header">
          <div className="erp-card__title">Step 2: Capture Image</div>
        </div>
        <div className="erp-card__body">
          {!isCameraOpen ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="erp-form-group">
                <label>Upload Existing Image</label>
                <div 
                  className="erp-file-dropzone" 
                  style={{ 
                    border: '2px dashed var(--border-light)', 
                    padding: '40px', 
                    borderRadius: '12px', 
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: file ? 'rgba(26, 86, 219, 0.05)' : 'transparent'
                  }}
                  onClick={() => document.getElementById('file-input').click()}
                >
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}><i className="fa-solid fa-folder-open" style={{ color: 'var(--accent-primary)' }}></i></div>
                  <p style={{ fontWeight: 600 }}>{file ? file.name : "Click to select or drag image"}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>PNG, JPG or JPEG (Max 5MB)</p>
                  <input
                    id="file-input"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                </div>
              </div>
              <div className="erp-form-group">
                <label>Capture with Device Camera</label>
                <div 
                  className="erp-file-dropzone" 
                  style={{ 
                    border: '2px dashed var(--border-light)', 
                    padding: '40px', 
                    borderRadius: '12px', 
                    textAlign: 'center',
                    cursor: 'pointer'
                  }}
                  onClick={startCamera}
                >
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}><i className="fa-solid fa-camera" style={{ color: 'var(--accent-primary)' }}></i></div>
                  <p style={{ fontWeight: 600 }}>Use System Camera</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Best for mobile devices</p>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ position: 'relative', maxWidth: '640px', margin: '0 auto', borderRadius: '12px', overflow: 'hidden', border: '4px solid var(--accent-primary)' }}>
              <video ref={videoRef} autoPlay playsInline style={{ width: '100%', display: 'block' }} />
              <div style={{ position: 'absolute', bottom: '20px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '20px' }}>
                <button className="erp-btn erp-btn--danger" onClick={stopCamera}>Cancel</button>
                <button className="erp-btn erp-btn--primary" onClick={takePhoto}>Capture Image</button>
              </div>
              <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>
          )}

          {file && !isCameraOpen && (
             <div style={{ marginTop: '24px', textAlign: 'center' }}>
                <p style={{ color: 'var(--success)', fontWeight: 600 }}>✓ Image Ready: {file.name}</p>
                <button 
                  className="erp-btn erp-btn--primary erp-mt-4" 
                  onClick={uploadImage}
                  disabled={loading}
                  style={{ width: '100%', maxWidth: '300px' }}
                >
                  {loading ? "Processing..." : "Step 3: Scan ID & Mark Attendance"}
                </button>
             </div>
          )}
        </div>
      </div>

    </div>
  );
}

export default OCRPage;