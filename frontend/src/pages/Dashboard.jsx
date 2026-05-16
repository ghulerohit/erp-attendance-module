import React, { useState, useEffect } from 'react'
import { Pie, Bar, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalStudentRecords: 0,
    totalEmployeeRecords: 0,
    totalAuditLogs: 0
  })
  const [recentSessions, setRecentSessions] = useState([])
  const [sessionTrend, setSessionTrend] = useState({ labels: [], data: [] })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sessionsRes, studentsRes, employeesRes, auditLogsRes] = await Promise.all([
          fetch('/sessions'),
          fetch('/attendance/students'),
          fetch('/attendance/employees'),
          fetch('/audit-logs')
        ])

        const sessions = await sessionsRes.json()
        const students = await studentsRes.json()
        const employees = await employeesRes.json()
        const auditLogs = await auditLogsRes.json()

        setStats({
          totalSessions: sessions.length,
          totalStudentRecords: students.length,
          totalEmployeeRecords: employees.length,
          totalAuditLogs: auditLogs.length
        })
        setRecentSessions(sessions.slice(-5).reverse())

        // Calculate session trend (last 7 days/sessions)
        const sortedSessions = [...sessions].sort((a, b) => new Date(a.session_date) - new Date(b.session_date))
        const last7 = sortedSessions.slice(-7)
        setSessionTrend({
          labels: last7.map(s => s.session_date),
          data: last7.map(s => s.attendance_session_id) // Just a placeholder for activity volume
        })
      } catch (err) {
        console.error("Error fetching dashboard data:", err)
      }
    }
    fetchData()
  }, [])

  const trendData = {
    labels: sessionTrend.labels,
    datasets: [{
      label: 'Sessions Activity',
      data: sessionTrend.data,
      borderColor: '#1d4ed8', /* Blue Border */
      backgroundColor: 'rgba(29, 78, 216, 0.1)', /* Transparent Blue Area */
      fill: true,
      tension: 0.4
    }]
  }

  const pieData = {
    labels: ['Student Attendance', 'Employee Attendance', 'Audit Logs'],
    datasets: [{
      data: [stats.totalStudentRecords, stats.totalEmployeeRecords, stats.totalAuditLogs],
      backgroundColor: ['#1d4ed8', '#fdb90a', '#0f172a'], /* Blue, Gold, Navy */
      borderWidth: 0,
    }]
  }

  const barData = {
    labels: ['Sessions', 'Students', 'Employees', 'Audit Logs'],
    datasets: [{
      label: 'Total Count',
      data: [stats.totalSessions, stats.totalStudentRecords, stats.totalEmployeeRecords, stats.totalAuditLogs],
      backgroundColor: '#1d4ed8', /* Blue Bar */
      borderRadius: 6,
    }]
  }

  return (
    <div className="erp-animate-in">
      <div className="erp-page-title">
        <h1>Dashboard Overview</h1>
        <p>Real-time analytics for Attendance Module</p>
      </div>

      <div className="erp-stats-grid">
        {[
          { label: 'Total Sessions', value: stats.totalSessions, icon: 'fa-calendar-days', type: 'primary', trend: '+12%' },
          { label: 'Student Records', value: stats.totalStudentRecords, icon: 'fa-user-graduate', type: 'success', trend: '+5.4%' },
          { label: 'Employee Records', value: stats.totalEmployeeRecords, icon: 'fa-user-tie', type: 'warning', trend: '+2.1%' },
          { label: 'Audit Logs', value: stats.totalAuditLogs, icon: 'fa-list-check', type: 'danger', trend: '+0.8%' }
        ].map((card, i) => (
          <div key={i} className={`erp-stat-card erp-stat-card--${card.type}`}>
            <div className="erp-stat-card__header">
              <div className="erp-stat-card__icon">
                <i className={`fa-solid ${card.icon}`}></i>
              </div>
              <span className="erp-stat-card__trend erp-stat-card__trend--up">{card.trend}</span>
            </div>
            <div className="erp-stat-card__value">{card.value}</div>
            <div className="erp-stat-card__label">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="erp-grid-3 erp-mt-8" style={{ marginTop: '48px' }}>
        <div className="erp-card">
          <div className="erp-card__header">
            <div>
              <div className="erp-card__title">Attendance Trends</div>
              <div className="erp-card__subtitle">Activity volume over time</div>
            </div>
          </div>
          <div className="erp-card__body" style={{ height: '350px', padding: '24px' }}>
            <Line data={trendData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>

        <div className="erp-card">
          <div className="erp-card__header">
            <div>
              <div className="erp-card__title">Distribution</div>
              <div className="erp-card__subtitle">Record categories</div>
            </div>
          </div>
          <div className="erp-card__body" style={{ height: '350px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              <Pie data={pieData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 15, font: { size: 11 } } } } }} />
            </div>
          </div>
        </div>

        <div className="erp-card">
          <div className="erp-card__header">
            <div>
              <div className="erp-card__title">Aggregated Overview</div>
              <div className="erp-card__subtitle">Total metrics</div>
            </div>
          </div>
          <div className="erp-card__body" style={{ height: '350px', padding: '24px' }}>
            <Bar data={barData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      </div>

      <div className="erp-card erp-mt-8" style={{ marginTop: '48px' }}>
        <div className="erp-card__header">
          <div className="erp-card__title">Recent Sessions</div>
          <button className="erp-card__action" onClick={() => onNavigate('sessions')}>View All Sessions</button>
        </div>
        <div className="erp-card__body">
          <table className="erp-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>TYPE</th>
                <th>TARGET</th>
                <th>DATE</th>
                <th style={{ textAlign: 'center' }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {recentSessions.map(session => (
                <tr key={session.attendance_session_id}>
                  <td><strong>#{session.attendance_session_id}</strong></td>
                  <td>{session.session_type}</td>
                  <td>
                    <span className={`erp-badge ${session.attendance_for === 'Employee' ? 'erp-badge--purple' : 'erp-badge--primary'}`}>
                      {session.attendance_for}
                    </span>
                  </td>
                  <td>{session.session_date}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`erp-pill ${session.status === 'Completed' ? 'erp-pill--active' : 'erp-pill--pending'}`}>
                      {session.status}
                    </span>
                  </td>
                </tr>
              ))}
              {recentSessions.length === 0 && (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No recent activity found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
