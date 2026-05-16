import { useState, useEffect } from 'react'
import { fetchSessions, createSession, updateSession, deleteSession } from '../api.js'

function SessionsPage() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [editId, setEditId] = useState(null)
  const [formData, setFormData] = useState({
    session_type: 'Lecture',
    subject_id: '',
    class_id: '',
    section_id: '',
    session_date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_time: '10:00',
    attendance_mode: 'Manual',
    status: 'Scheduled',
    attendance_for: 'Student'
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await fetchSessions()
      setSessions(Array.isArray(data) ? data : [])
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const dataToSend = {
        ...formData,
        subject_id: parseInt(formData.subject_id),
        class_id: parseInt(formData.class_id),
        section_id: parseInt(formData.section_id),
        start_time: formData.start_time ? `${formData.start_time}:00` : null,
        end_time: formData.end_time ? `${formData.end_time}:00` : null
      }
      if (editId) {
        await updateSession(editId, dataToSend)
      } else {
        await createSession(dataToSend)
      }
      
      await loadData()
      setShowForm(false)
      setEditId(null)
      setFormData({
        session_type: 'Lecture',
        subject_id: '',
        class_id: '',
        section_id: '',
        session_date: new Date().toISOString().split('T')[0],
        start_time: '09:00',
        end_time: '10:00',
        attendance_mode: 'Manual',
        status: 'Scheduled',
        attendance_for: 'Student'
      })
    } catch (err) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (session) => {
    if (!session) return;
    setEditId(session.attendance_session_id)
    setFormData({
      session_type: session.session_type || 'Lecture',
      subject_id: session.subject_id || '',
      class_id: session.class_id || '',
      section_id: session.section_id || '',
      session_date: session.session_date || '',
      start_time: (session.start_time || '00:00').substring(0, 5),
      end_time: (session.end_time || '00:00').substring(0, 5),
      attendance_mode: session.attendance_mode || 'Manual',
      status: session.status || 'Scheduled',
      attendance_for: session.attendance_for || 'Student'
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this session?')) return
    try {
      await deleteSession(id)
      await loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  const safeSessions = Array.isArray(sessions) ? sessions : [];

  if (loading && safeSessions.length === 0) return (
    <div className="loading-container">
      <div className="spinner"></div>
      <span className="loading-text">Loading sessions...</span>
    </div>
  )

  if (error) return (
    <div className="error-container">
      <div className="error-icon">⚠️</div>
      <h3>Error</h3>
      <p>{error}</p>
    </div>
  )

  return (
    <div className="erp-animate-in">
      {/* 1.1.0 Page Header */}
      <div className="erp-page-header">
        <img src="/pvg-logo-custom.png" alt="Logo" className="erp-page-logo" style={{ width: '44px', height: '44px', padding: '4px' }} />
        <div className="erp-page-header__title">
          <h1 className="erp-h1">
            <i className="fa-solid fa-clock-rotate-left" style={{ marginRight: '12px', color: 'var(--erp-primary)' }}></i>
            Attendance Sessions
          </h1>
          <p className="erp-text-muted">College — Manage and schedule lecture and practical sessions</p>
        </div>
        <div className="erp-page-header__actions">
          <button 
            className="erp-btn erp-btn--primary" 
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? <><i className="fa-solid fa-xmark"></i> Close</> : <><i className="fa-solid fa-plus"></i> Create Session</>}
          </button>
        </div>
      </div>

      {/* 1.1.0 Stats Grid */}
      <div className="erp-stats-grid erp-mt-4">
        {[
          { label: 'Total Sessions', value: safeSessions.length, icon: 'fa-calendar-days', type: 'primary' },
          { label: 'Completed', value: safeSessions.filter(s => s?.status === 'Completed').length, icon: 'fa-circle-check', type: 'success' },
          { label: 'Scheduled', value: safeSessions.filter(s => s?.status === 'Scheduled').length, icon: 'fa-clock', type: 'warning' },
          { label: 'Cancelled', value: safeSessions.filter(s => s?.status === 'Cancelled').length, icon: 'fa-circle-xmark', type: 'danger' }
        ].map((card, i) => (
          <div key={i} className={`erp-stat-card erp-stat-card--${card.type}`}>
            <div className="erp-stat-card__icon" style={{ margin: 0, width: '36px', height: '36px', fontSize: '14px' }}>
              <i className={`fa-solid ${card.icon}`}></i>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div className="erp-stat-card__value" style={{ fontSize: '22px', lineHeight: '1', fontWeight: '800' }}>{card.value}</div>
              <div className="erp-stat-card__label" style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="erp-card erp-mt-5 erp-animate-in">
          <div className="erp-card__header erp-card__header--primary">
            <div className="erp-card__title">{editId ? `Editing Session #${editId}` : 'Create New Session'}</div>
          </div>
          <div className="erp-card__body">
            <form onSubmit={handleSubmit} className="erp-form">
              <div className="erp-grid-3">
                <div className="erp-form-group">
                  <label>Session Type</label>
                  <select 
                    className="erp-form-control"
                    value={formData.session_type}
                    onChange={(e) => setFormData({...formData, session_type: e.target.value})}
                  >
                    <option value="Lecture">Lecture</option>
                    <option value="Practical">Practical</option>
                    <option value="Seminar">Seminar</option>
                    <option value="Exam">Exam</option>
                  </select>
                </div>
                <div className="erp-form-group">
                  <label>Subject ID</label>
                  <input className="erp-form-control" type="number" required value={formData.subject_id} onChange={(e) => setFormData({...formData, subject_id: e.target.value})} />
                </div>
                <div className="erp-form-group">
                  <label>Class ID</label>
                  <input className="erp-form-control" type="number" required value={formData.class_id} onChange={(e) => setFormData({...formData, class_id: e.target.value})} />
                </div>
                <div className="erp-form-group">
                  <label>Section ID</label>
                  <input className="erp-form-control" type="number" required value={formData.section_id} onChange={(e) => setFormData({...formData, section_id: e.target.value})} />
                </div>
                <div className="erp-form-group">
                  <label>Date</label>
                  <input className="erp-form-control" type="date" required value={formData.session_date} onChange={(e) => setFormData({...formData, session_date: e.target.value})} />
                </div>
                <div className="erp-form-group">
                  <label>Start Time</label>
                  <input className="erp-form-control" type="time" required value={formData.start_time} onChange={(e) => setFormData({...formData, start_time: e.target.value})} />
                </div>
                <div className="erp-form-group">
                  <label>End Time</label>
                  <input className="erp-form-control" type="time" required value={formData.end_time} onChange={(e) => setFormData({...formData, end_time: e.target.value})} />
                </div>
                <div className="erp-form-group">
                  <label>Mode</label>
                  <select className="erp-form-control" value={formData.attendance_mode} onChange={(e) => setFormData({...formData, attendance_mode: e.target.value})} >
                    <option value="Manual">Manual</option>
                    <option value="Biometric">Biometric</option>
                    <option value="RFID">RFID</option>
                    <option value="OCR">OCR</option>
                  </select>
                </div>
                <div className="erp-form-group">
                  <label>Attendance For</label>
                  <select className="erp-form-control" value={formData.attendance_for} onChange={(e) => setFormData({...formData, attendance_for: e.target.value})} >
                    <option value="Student">Student</option>
                    <option value="Employee">Employee</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="erp-btn erp-btn--outline" onClick={() => { setEditId(null); setShowForm(false); }}>Cancel</button>
                <button type="submit" className="erp-btn erp-btn--primary" disabled={submitting}>
                  {submitting ? 'Processing...' : (editId ? 'Update Session' : 'Create Session')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1.1.0 Table Card */}
      <div className="erp-card erp-mt-5">
        <div className="erp-card__header">
          <div className="erp-card__title">Scheduled Sessions</div>
        </div>
        <div className="erp-card__body" style={{ padding: 0 }}>
          <table className="erp-table" data-erp-sortable>
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Subject</th>
                <th>Target</th>
                <th>Class</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {safeSessions.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '3rem', color: 'var(--erp-text-muted)' }}>No sessions found.</td>
                </tr>
              ) : (
                safeSessions.map(s => s && (
                  <tr key={s.attendance_session_id}>
                    <td><strong>#{s.attendance_session_id}</strong></td>
                    <td><span className="erp-badge erp-badge--primary">{s.session_type || 'Lecture'}</span></td>
                    <td>SUB-{s.subject_id || '—'}</td>
                    <td>
                      <span className={`erp-badge ${s.attendance_for === 'Employee' ? 'erp-badge--purple' : 'erp-badge--primary'}`}>
                        {s.attendance_for || 'Student'}
                      </span>
                    </td>
                    <td>CL-{s.class_id || '—'}</td>
                    <td>{s.session_date || '—'}</td>
                    <td>
                      {(s.start_time || '—').substring(0, 5)} - {(s.end_time || '—').substring(0, 5)}
                    </td>
                    <td><span className={`erp-pill ${s.status === 'Completed' ? 'erp-pill--active' : 'erp-pill--pending'}`}>{s.status || 'Scheduled'}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="erp-btn-group">
                        <button className="erp-btn erp-btn--sm erp-btn--outline" onClick={() => handleEdit(s)}><i className="fa-solid fa-pen"></i></button>
                        <button className="erp-btn erp-btn--sm erp-btn--outline erp-btn--danger" onClick={() => handleDelete(s.attendance_session_id)}><i className="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default SessionsPage
