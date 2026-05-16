import { useState, useEffect } from 'react'
import { fetchEmployeeAttendanceRegister } from '../api.js'

function EmployeeAttendancePage() {
  const [data, setData] = useState({ dates: [], employees: [], summary: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    loadRegister()
  }, [startDate, endDate])

  const loadRegister = () => {
    setLoading(true)
    fetchEmployeeAttendanceRegister(startDate, endDate)
      .then(d => { setData(d); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }

  if (loading) return (
    <div className="loading-container">
      <div className="spinner" />
      <span className="loading-text">Loading attendance register...</span>
    </div>
  )
  if (error) return (
    <div className="error-container">
      <div className="error-icon">⚠️</div>
      <h3>Error</h3>
      <p>{error}</p>
    </div>
  )

  const { dates, employees, summary } = data
  const presentPct = summary.total_records > 0 ? Math.round((summary.present / summary.total_records) * 100) : 0

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  }

  const formatDay = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-IN', { weekday: 'short' })
  }

  const getEmployeeStats = (employee) => {
    let present = 0, absent = 0
    dates.forEach(d => {
      const att = employee.attendance[d.date]
      if (att?.status === 'Present' || att?.status === 'Late') present++
      else absent++
    })
    return { present, absent, pct: dates.length > 0 ? Math.round((present / dates.length) * 100) : 0 }
  }

  return (
    <div className="erp-animate-in">
      <div className="erp-page-title">
        <h1>Employee Attendance Register</h1>
        <p>Date-wise attendance register with login and logout times</p>
      </div>

      <div className="erp-card erp-mt-4" style={{ marginBottom: '24px' }}>
         <div className="erp-card__body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="erp-btn-group">
               {['Today', 'This Week', 'This Month'].map((label, i) => (
                  <button key={i} className="erp-btn erp-btn--sm erp-btn--outline">{label}</button>
               ))}
            </div>
             <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="erp-form-group">
                   <label style={{ fontSize: '12px', marginBottom: '4px', display: 'block' }}>Start Date</label>
                   <input className="erp-form-control" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="erp-form-group">
                   <label style={{ fontSize: '12px', marginBottom: '4px', display: 'block' }}>End Date</label>
                   <input className="erp-form-control" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <div style={{ marginTop: '20px' }}>
                  <button className="erp-btn erp-btn--primary" onClick={() => window.open(`/attendance/employees/export/csv`, '_blank')}>
                     <i className="fa-solid fa-file-export"></i> Export CSV
                  </button>
                </div>
             </div>
         </div>
      </div>

      <div className="erp-stats-grid" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Employees', value: summary.total_employees || 0, icon: 'fa-user-tie', type: 'primary', trend: 'Base' },
          { label: 'Dates Covered', value: summary.total_dates || 0, icon: 'fa-calendar-day', type: 'warning', trend: 'Active' },
          { label: 'Present Count', value: summary.present || 0, icon: 'fa-circle-check', type: 'success', trend: 'Verified' },
          { label: 'Absent Count', value: summary.absent || 0, icon: 'fa-circle-xmark', type: 'danger', trend: 'Alert' },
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

      <div className="erp-card">
        <div className="erp-card__header erp-card__header--primary" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 className="erp-card__title">Detailed Attendance Register</h3>
          </div>
          <span className="erp-badge erp-badge--primary">
            <i className="fa-solid fa-list-check" style={{ marginRight: '6px' }}></i>
            {summary.total_records || 0} Records
          </span>
        </div>

        <div className="erp-card__body" style={{ padding: 0 }}>
          <table className="erp-table" data-erp-sortable>
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 3, width: '100px' }}>Employee ID</th>
                <th style={{ position: 'sticky', left: '100px', zIndex: 3, minWidth: '200px' }}>Employee Name</th>
                {dates.map((d, i) => (
                  <th key={i} style={{ textAlign: 'center', minWidth: '140px' }}>
                    <div className="erp-text-sm" style={{ fontWeight: 'bold' }}>{formatDate(d.date)}</div>
                    <div className="erp-text-xs" style={{ opacity: 0.7 }}>{formatDay(d.date)}</div>
                  </th>
                ))}
                <th style={{ textAlign: 'center', minWidth: '90px' }}>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp, rowIdx) => {
                const stats = getEmployeeStats(emp)
                const isLowAttendance = stats.pct < 50
                return (
                  <tr key={emp.employee_id} style={{
                    background: rowIdx % 2 === 0 ? '#fff' : '#fafbfc',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f0f9ff'}
                  onMouseLeave={(e) => e.currentTarget.style.background = rowIdx % 2 === 0 ? '#fff' : '#fafbfc'}
                  >
                    <td style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--erp-card)', fontWeight: 'bold' }}>EMP-{emp.employee_id}</td>
                    <td style={{ position: 'sticky', left: '100px', zIndex: 2, background: 'var(--erp-card)' }}>
                      <div className="erp-text-base" style={{ fontWeight: 'bold' }}>{emp.full_name}</div>
                      <div className="erp-text-xs erp-text-muted">{emp.role}</div>
                    </td>
                    {dates.map((d, dateIdx) => {
                      const att = emp.attendance[d.date]
                      const isPresent = att?.status === 'Present' || att?.status === 'Late'
                      return (
                        <td key={dateIdx} style={{ textAlign: 'center' }}>
                          <span 
                            className={`erp-pill ${isPresent ? 'erp-pill--active' : 'erp-pill--danger'}`}
                            style={{ userSelect: 'none', marginBottom: '6px', display: 'inline-block' }}
                          >
                            {isPresent ? <i className="fa-solid fa-check"></i> : <i className="fa-solid fa-xmark"></i>}
                            {isPresent ? 'PRESENT' : 'ABSENT'}
                          </span>
                          <div style={{ fontSize: '0.75rem', color: '#64748b', background: '#f8fafc', padding: '4px', borderRadius: '4px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                               <span>In:</span> <strong>{att?.check_in && att?.check_in !== '--' ? att.check_in.substring(0,5) : '--'}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                               <span>Out:</span> <strong>{att?.check_out && att?.check_out !== '--' ? att.check_out.substring(0,5) : '--'}</strong>
                            </div>
                          </div>
                        </td>
                      )
                    })}
                    <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                      <span className={`erp-badge ${isLowAttendance ? 'erp-badge--danger' : stats.pct === 100 ? 'erp-badge--success' : 'erp-badge--primary'}`}>
                        {stats.pct}%
                      </span>
                      <div className="erp-text-xs erp-text-muted" style={{ marginTop: '4px' }}>{stats.present}/{dates.length}</div>
                    </td>
                  </tr>
                )
              })}
              {employees.length === 0 && (
                <tr>
                  <td colSpan={dates.length + 3} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                    No employee attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default EmployeeAttendancePage
