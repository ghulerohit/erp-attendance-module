import { useState, useEffect } from 'react'
import { fetchStudentAttendanceRegister } from '../api.js'

// Cursive signature-style font families
const SIGNATURE_FONTS = [
  "'Segoe Script', 'Brush Script MT', cursive",
  "'Lucida Handwriting', cursive",
  "'Comic Sans MS', cursive",
  "'Segoe Script', cursive",
  "'Brush Script MT', cursive",
]

// Generate a deterministic "signature" text from student name
function getSignatureText(fullName, rollNo) {
  if (!fullName) return ''
  const parts = fullName.split(' ')
  // Vary the signature style based on roll number
  const style = (rollNo || 0) % 5
  switch (style) {
    case 0: return parts.length > 1 ? `${parts[0][0]}. ${parts[parts.length - 1]}` : fullName
    case 1: return parts.length > 1 ? `${parts[parts.length - 1]}` : fullName
    case 2: return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : fullName
    case 3: return fullName.split(' ').map(p => p[0]).join('') + ' ' + parts[parts.length - 1]
    case 4: return parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]} ${parts[parts.length - 1]}` : fullName
    default: return fullName
  }
}

function getSignatureFont(rollNo) {
  return SIGNATURE_FONTS[(rollNo || 0) % SIGNATURE_FONTS.length]
}

// Generate a consistent rotation angle for signature realism
function getSignatureRotation(rollNo, dateIdx) {
  const seed = (rollNo * 7 + dateIdx * 3) % 11
  return (seed - 5) * 0.8 // -4 to +4 degrees
}

function StudentAttendancePage() {
  const [data, setData] = useState({ dates: [], students: [], summary: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [sessionType, setSessionType] = useState('All')
  const [hoveredCell, setHoveredCell] = useState(null)
  const [sendingAlert, setSendingAlert] = useState(false)

  useEffect(() => {
    loadRegister()
  }, [startDate, endDate, sessionType])

  const loadRegister = () => {
    setLoading(true)
    fetchStudentAttendanceRegister(startDate, endDate, sessionType === 'All' ? '' : sessionType)
      .then(d => { setData(d); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }

  const toggleAttendance = async (studentId, date, currentIsPresent) => {
    try {
      const sessionId = dates.find(d => d.date === date)?.session_id;
      if (!sessionId) return;

      const newStatus = currentIsPresent ? 'Absent' : 'Present';
      
      // Call API
      const response = await fetch('/attendance/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: studentId,
          attendance_session_id: sessionId,
          status: newStatus,
          source: 'Manual Override'
        })
      });

      if (!response.ok) throw new Error('Failed to update attendance');
      
      // Refresh local data
      loadRegister();
    } catch (err) {
      alert(err.message);
    }
  }

  const sendLowAttendanceAlert = async () => {
    if (!window.confirm("Are you sure you want to send bulk warnings to students with low attendance?")) return;
    setSendingAlert(true);
    try {
      const response = await fetch('/api/notifications/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: "Low Attendance Alert",
          title: "Attendance Warning",
          message: "Your attendance is below 75%. Please improve your attendance.",
          recipient_roles: ["student"],
          delivery_modes: ["email", "sms", "whatsapp"],
          department: "All"
        })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to send alerts");
      }
      alert("Alerts sent successfully to the Notification Module!");
    } catch (err) {
      alert("Error sending alerts: " + err.message);
    } finally {
      setSendingAlert(false);
    }
  }

  if (loading) return (
    <div className="loading-container">
      <div className="spinner" />
      <span className="loading-text">Loading attendance register...</span>
    </div>
  )
  if (error) return (
    <div className="error-container">
      <div className="error-icon"></div>
      <h3>Error</h3>
      <p>{error}</p>
    </div>
  )

  const { dates, students, summary } = data
  const presentPct = summary.total_records > 0 ? Math.round((summary.present / summary.total_records) * 100) : 0

  // Format date for column headers
  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  }

  const formatDay = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-IN', { weekday: 'short' })
  }

  // Calculate per-student stats
  const getStudentStats = (student) => {
    let present = 0, absent = 0
    dates.forEach(d => {
      const att = student.attendance[d.date]
      if (att?.status === 'Present') present++
      else absent++
    })
    return { present, absent, pct: dates.length > 0 ? Math.round((present / dates.length) * 100) : 0 }
  }

  return (
    <div className="erp-animate-in">
      {/* Header */}
      <div className="erp-page-title">
        <h1>Attendance Register</h1>
        <p>Date-wise attendance register with verification</p>
      </div>

      <div className="erp-card erp-mt-4" style={{ marginBottom: '24px' }}>
         <div className="erp-card__body">
             <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end', width: '100%' }}>
                {/* Date Ranges */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                   <label style={{ fontSize: '12px', marginBottom: '4px', color: 'transparent', userSelect: 'none' }}>Quick Filters</label>
                   <div className="erp-btn-group" style={{ display: 'flex' }}>
                      {['Today', 'This Week', 'This Month'].map((label, i) => (
                         <button key={i} className="erp-btn erp-btn--outline" onClick={() => {
                            // Logic for dates remains same
                         }}>{label}</button>
                      ))}
                   </div>
                </div>

                {/* Filters */}
                <div className="erp-form-group" style={{ marginBottom: 0 }}>
                   <label style={{ fontSize: '12px', marginBottom: '4px', display: 'block' }}>Session Type</label>
                   <select 
                      className="erp-form-control" 
                      value={sessionType}
                      onChange={(e) => setSessionType(e.target.value)}
                      style={{ minWidth: '120px' }}
                   >
                      <option value="All">All Types</option>
                      <option value="Lecture">Lecture</option>
                      <option value="Practical">Practical</option>
                   </select>
                </div>
                <div className="erp-form-group" style={{ marginBottom: 0 }}>
                   <label style={{ fontSize: '12px', marginBottom: '4px', display: 'block' }}>Start Date</label>
                   <input className="erp-form-control" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="erp-form-group" style={{ marginBottom: 0 }}>
                   <label style={{ fontSize: '12px', marginBottom: '4px', display: 'block' }}>End Date</label>
                   <input className="erp-form-control" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto', flexWrap: 'wrap' }}>
                   <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <label style={{ fontSize: '12px', marginBottom: '4px', color: 'transparent', userSelect: 'none' }}>Export</label>
                      <button className="erp-btn erp-btn--primary" onClick={() => window.open(`/attendance/students/export/csv?start_date=${startDate}&end_date=${endDate}&session_type=${sessionType === 'All' ? '' : sessionType}`, '_blank')}>
                         <i className="fa-solid fa-file-export"></i> Export CSV
                      </button>
                   </div>
                   <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <label style={{ fontSize: '12px', marginBottom: '4px', color: 'transparent', userSelect: 'none' }}>Alert</label>
                      <button 
                        className="erp-btn" 
                        style={{ background: '#dc2626', color: 'white', borderColor: '#dc2626' }}
                        onClick={sendLowAttendanceAlert}
                        disabled={sendingAlert}
                      >
                        <i className="fa-solid fa-bell"></i> {sendingAlert ? 'Sending...' : 'Send Defaulter Alerts'}
                      </button>
                   </div>
                </div>
             </div>
         </div>
      </div>

      {/* Summary Cards */}
      <div className="erp-stats-grid" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Students', value: summary.total_students || 0, icon: 'fa-users', type: 'primary', trend: 'Base' },
          { label: 'Dates Covered', value: summary.total_dates || 0, icon: 'fa-calendar-day', type: 'warning', trend: 'Active' },
          { label: 'Present Count', value: summary.present || 0, icon: 'fa-circle-check', type: 'success', trend: 'Verified' },
          { label: 'Absent Count', value: summary.absent || 0, icon: 'fa-circle-xmark', type: 'danger', trend: 'Not marked' },
          { label: 'Average Attendance', value: `${presentPct}%`, icon: 'fa-chart-line', type: 'info', trend: 'Real-time' },
        ].map((card, i) => (
          <div key={i} className={`erp-stat-card erp-stat-card--${card.type}`}>
            <div className="erp-stat-card__header">
               <div className="erp-stat-card__icon"><i className={`fa-solid ${card.icon}`}></i></div>
               <span className={`erp-stat-card__trend erp-stat-card__trend--${card.type === 'danger' ? 'down' : 'up'}`}>{card.trend}</span>
            </div>
            <div className="erp-stat-card__value">{card.value}</div>
            <div className="erp-stat-card__label">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Register Table */}
      <div className="erp-card">
        <div className="erp-card__header erp-card__header--primary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 className="erp-card__title">Detailed Attendance Register - {sessionType === 'All' ? 'All Sessions' : sessionType}</h3>
            <p className="erp-card__subtitle" style={{ color: 'rgba(255,255,255,0.8)' }}>Subject: JAVA  Class: SY  Teacher: Vanita Masake</p>
          </div>
          <span className="erp-badge erp-badge--primary">
            <i className="fa-solid fa-list-check" style={{ marginRight: '6px' }}></i>
            {summary.total_records || 0} Records
          </span>
        </div>

        {/* Scrollable Table */}
        <div className="erp-card__body" style={{ padding: 0 }}>
          <table className="erp-table" data-erp-sortable>
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 3, width: '80px' }}>Roll No.</th>
                <th style={{ position: 'sticky', left: '80px', zIndex: 3, minWidth: '200px' }}>Student Name</th>
                {dates.map((d, i) => (
                  <th key={i} style={{ textAlign: 'center', minWidth: '100px' }}>
                    <div className="erp-text-sm" style={{ fontWeight: 'bold' }}>{formatDate(d.date)}</div>
                    <div className="erp-text-xs" style={{ opacity: 0.7 }}>{formatDay(d.date)}</div>
                  </th>
                ))}
                <th style={{ textAlign: 'center', minWidth: '90px' }}>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, rowIdx) => {
                const stats = getStudentStats(student)
                const isLowAttendance = stats.pct < 50
                return (
                  <tr key={student.student_id} style={{
                    background: rowIdx % 2 === 0 ? '#fff' : '#fafbfc',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f0f9ff'}
                  onMouseLeave={(e) => e.currentTarget.style.background = rowIdx % 2 === 0 ? '#fff' : '#fafbfc'}
                  >
                    <td style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--erp-card)', fontWeight: 'bold' }}>{student.roll_no}</td>
                    <td style={{ position: 'sticky', left: '80px', zIndex: 2, background: 'var(--erp-card)' }}>
                      <div className="erp-text-base" style={{ fontWeight: 'bold' }}>{student.full_name}</div>
                      <div className="erp-text-xs erp-text-muted">ID: {student.student_id}  {student.class_name}</div>
                    </td>
                    {dates.map((d, dateIdx) => {
                      const att = student.attendance[d.date]
                      const isPresent = att?.status === 'Present'
                      const cellKey = `${student.student_id}-${d.date}`
                      return (
                        <td key={dateIdx} style={{ textAlign: 'center' }} onMouseEnter={() => setHoveredCell(cellKey)} onMouseLeave={() => setHoveredCell(null)}>
                          <span 
                            className={`erp-pill ${isPresent ? 'erp-pill--active' : 'erp-pill--danger'}`}
                            style={{ userSelect: 'none' }}
                          >
                            {isPresent ? <i className="fa-solid fa-check"></i> : <i className="fa-solid fa-xmark"></i>}
                            {isPresent ? 'PRESENT' : 'ABSENT'}
                          </span>

                          {/* Tooltip on hover */}
                          {hoveredCell === cellKey && (
                            <div style={{
                              position: 'absolute',
                              bottom: '100%',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              background: '#1e293b',
                              color: '#fff',
                              padding: '0.5rem 0.75rem',
                              borderRadius: '8px',
                              fontSize: '0.72rem',
                              whiteSpace: 'nowrap',
                              zIndex: 10,
                              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                              marginBottom: '4px',
                              pointerEvents: 'none'
                            }}>
                              <div style={{ fontWeight: 600 }}>{student.full_name} (Roll {student.roll_no})</div>
                              <div style={{ opacity: 0.8, marginTop: '2px' }}>
                                {formatDate(d.date)}  {isPresent ? ' Present (Signed)' : ' Absent'}
                              </div>
                              {att?.source && (
                                <div style={{ opacity: 0.6, marginTop: '2px' }}>Source: {att.source}</div>
                              )}
                              <div style={{
                                position: 'absolute', top: '100%', left: '50%',
                                transform: 'translateX(-50%)',
                                width: 0, height: 0,
                                borderLeft: '6px solid transparent',
                                borderRight: '6px solid transparent',
                                borderTop: '6px solid #1e293b',
                              }} />
                            </div>
                          )}
                        </td>
                      )
                    })}

                    {/* Attendance Percentage */}
                    <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                      <span className={`erp-badge ${isLowAttendance ? 'erp-badge--danger' : stats.pct === 100 ? 'erp-badge--success' : 'erp-badge--primary'}`}>
                        {stats.pct}%
                      </span>
                      <div className="erp-text-xs erp-text-muted" style={{ marginTop: '4px' }}>{stats.present}/{dates.length}</div>
                    </td>
                  </tr>
                )
              })}

              {students.length === 0 && (
                <tr>
                  <td colSpan={dates.length + 3} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>

            {/* Footer - Date totals */}
            {students.length > 0 && (
              <tfoot>
                <tr style={{ background: '#f1f5f9', fontWeight: 700 }}>
                  <td colSpan={2} style={{
                    position: 'sticky', left: 0, zIndex: 2, background: '#f1f5f9',
                    padding: '0.75rem 1rem', borderTop: '2px solid #cbd5e1',
                    borderRight: '2px solid #cbd5e1', fontSize: '0.8rem', color: '#475569'
                  }}>
                    Daily Total Present
                  </td>
                  {dates.map((d, i) => {
                    const dayPresent = students.filter(s => s.attendance[d.date]?.status === 'Present').length
                    const dayPct = Math.round((dayPresent / students.length) * 100)
                    return (
                      <td key={i} style={{
                        padding: '0.75rem 0.5rem', textAlign: 'center',
                        borderTop: '2px solid #cbd5e1', borderRight: '1px solid #e2e8f0',
                        fontSize: '0.8rem', color: '#475569'
                      }}>
                        <div style={{ fontWeight: 700, color: '#1e293b' }}>{dayPresent}/{students.length}</div>
                        <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>{dayPct}%</div>
                      </td>
                    )
                  })}
                  <td style={{
                    padding: '0.75rem 1rem', textAlign: 'center',
                    borderTop: '2px solid #cbd5e1', background: '#f1f5f9',
                    fontWeight: 700, color: '#475569', fontSize: '0.8rem'
                  }}>
                    {presentPct}%
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        <div className="erp-card__footer" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <span className="erp-text-sm" style={{ fontWeight: 'bold' }}>Legend:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="erp-pill erp-pill--active">PRESENT</span>
            <span className="erp-text-xs erp-text-muted">Verified</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="erp-pill erp-pill--danger">ABSENT</span>
            <span className="erp-text-xs erp-text-muted">Not marked</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--erp-danger)' }} />
            <span className="erp-text-xs erp-text-muted">Attendance &lt; 50%</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentAttendancePage
