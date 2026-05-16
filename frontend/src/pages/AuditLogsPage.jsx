import { useState, useEffect } from 'react'
import { fetchAuditLogs } from '../api.js'

function AuditLogsPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAuditLogs()
      .then(data => { setLogs(data); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [])

  if (loading) return <div className="loading-container"><div className="spinner" /><span className="loading-text">Loading audit logs...</span></div>
  if (error) return <div className="error-container"><div className="error-icon">⚠️</div><h3>Error</h3><p>{error}</p></div>

  function formatValue(val) {
    if (!val || typeof val !== 'object') return String(val)
    return Object.entries(val).map(([k, v]) => `${k}: ${v}`).join(', ')
  }

  return (
    <div className="erp-animate-in">
      <div className="erp-page-title">
        <h1>Audit Logs</h1>
        <p>Complete trail of all attendance data modifications</p>
      </div>

      <div className="erp-stats-grid">
        {[
          { label: 'Total Log Entries', value: logs.length, icon: 'fa-clipboard-list', type: 'info', trend: 'Base' },
          { label: 'Student Changes', value: logs.filter(l => l.entity_type === 'student_attendance').length, icon: 'fa-user-graduate', type: 'primary', trend: 'Student' },
          { label: 'Employee Changes', value: logs.filter(l => l.entity_type === 'employee_attendance').length, icon: 'fa-user-tie', type: 'warning', trend: 'Employee' },
          { label: 'Session Changes', value: logs.filter(l => l.entity_type === 'calendar-check').length, icon: 'fa-calendar-check', type: 'danger', trend: 'System' },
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

      <div className="erp-card erp-mt-5">
        <div className="erp-card__header">
          <div className="erp-card__title">Change Timeline</div>
        </div>
        <div className="erp-card__body">
          <div className="erp-audit-timeline">
            {logs.map((log) => (
              <div className="erp-audit-item" key={log.log_id}>
                <div 
                  className="erp-audit-icon" 
                  style={{ 
                    background: log.entity_type === 'student_attendance' ? 'var(--status-blue-bg)' : 
                                log.entity_type === 'employee_attendance' ? 'var(--status-amber-bg)' : 'var(--status-rose-bg)',
                    color:      log.entity_type === 'student_attendance' ? 'var(--status-blue)' : 
                                log.entity_type === 'employee_attendance' ? 'var(--status-amber)' : 'var(--status-rose)'
                  }}
                >
                  {log.entity_type === 'student_attendance' ? '🎓' :
                   log.entity_type === 'employee_attendance' ? '👨‍🏫' :
                   log.entity_type === 'attendance_sessions' ? '📅' : '🔄'}
                </div>
                <div className="erp-audit-details">
                  <div className="erp-audit-entity">
                    {(log.entity_type || 'unknown').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                    {' — '}
                    <span style={{ color: 'var(--accent-primary)' }}>Entity #{log.entity_id}</span>
                  </div>
                  <div className="erp-audit-reason">💬 {log.reason}</div>
                  <div className="erp-audit-changes">
                    <span className="erp-audit-old">{formatValue(log.old_value)}</span>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 800 }}>→</span>
                    <span className="erp-audit-new">{formatValue(log.new_value)}</span>
                  </div>
                  <div className="erp-audit-meta">
                    <span>👤 {log.changed_by}</span>
                    <span>🕐 {new Date(log.changed_at).toLocaleString()}</span>
                    <span>Action: <strong style={{ color: 'var(--text-primary)' }}>{log.action}</strong></span>
                  </div>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                No audit logs recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuditLogsPage
