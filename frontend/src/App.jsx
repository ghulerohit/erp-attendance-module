import { useState, useMemo } from 'react'
import Dashboard from './pages/Dashboard.jsx'
import SessionsPage from './pages/SessionsPage.jsx'
import StudentAttendancePage from './pages/StudentAttendancePage.jsx'
import EmployeeAttendancePage from './pages/EmployeeAttendancePage.jsx'

import AuditLogsPage from './pages/AuditLogsPage.jsx'
import OCRPage from './pages/OCRPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ManageStudentsPage from './pages/ManageStudentsPage.jsx'
import ManageSystemPage from './pages/ManageSystemPage.jsx'


const ALL_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'fa-solid fa-gauge-high', roles: ['Faculty', 'Student'] },

  { id: 'sessions', label: 'Sessions', icon: 'fa-solid fa-clock-rotate-left', roles: ['Faculty'] },
  { id: 'ocr', label: 'OCR Scanner', icon: 'fa-solid fa-camera', roles: ['Faculty'] },

  { id: 'student-attendance', label: 'Student Attendance', icon: 'fa-solid fa-user-graduate', roles: ['Faculty', 'Student'] },
  { id: 'employee-attendance', label: 'Employee Attendance', icon: 'fa-solid fa-user-tie', roles: ['Faculty'] },

]

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('erp_token'))
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('erp_user')
    return saved ? JSON.parse(saved) : { full_name: 'Faculty User', role: 'Faculty' }
  })
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const navItems = useMemo(() => {
    return ALL_NAV_ITEMS.filter(item => item.roles.includes(user.role))
  }, [user.role])

  const renderPage = () => {
    // If active page is not allowed for current role, default to dashboard
    const isAllowed = ALL_NAV_ITEMS.find(i => i.id === activePage)?.roles.includes(user.role)
    const pageToRender = isAllowed ? activePage : 'dashboard'

    switch (pageToRender) {
      case 'dashboard': return <Dashboard onNavigate={setActivePage} />

      case 'sessions': return <SessionsPage />

      case 'student-attendance': return <StudentAttendancePage />
      case 'employee-attendance': return <EmployeeAttendancePage />

      case 'audit-logs': return <AuditLogsPage />
      case 'ocr': return <OCRPage />
      case 'manage-students': return <ManageStudentsPage />
      case 'manage-system': return <ManageSystemPage />
      default: return <Dashboard onNavigate={setActivePage} />
    }
  }

  const handleLogin = (status) => {
    if (status) {
      const savedUser = JSON.parse(localStorage.getItem('erp_user') || '{}')
      setUser(savedUser)
      setIsAuthenticated(true)
      setActivePage('dashboard')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('erp_token')
    localStorage.removeItem('erp_user')
    setIsAuthenticated(false)
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />
  }

  return (
    <div className="erp-layout">
      {/* Sidebar */}
      <aside className={`erp-sidebar ${!sidebarOpen ? 'erp-sidebar--collapsed' : ''}`}>
        <div className="erp-sidebar__brand">
          {/* src is set automatically from --erp-college-icon in config.css */}
          <img className="erp-sidebar__logo" src="/pvg-logo-custom.png" alt="Logo" style={{ background: 'white' }} />
          <div className="erp-sidebar__brand-text">
            <h2>PVGCOSC</h2>
            <span>Attendance Portal</span>
          </div>
        </div>

        <nav className="erp-sidebar__nav">
          <div className="erp-nav-label">Main Menu</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`erp-nav-item ${activePage === item.id ? 'erp-nav-item--active' : ''}`}
              onClick={() => setActivePage(item.id)}
              style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
            >
              <i className={item.icon}></i>
              <span className="erp-nav-item__text">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="erp-sidebar__footer">
          <div className="erp-avatar erp-avatar--md">{(user.full_name || 'AD').substring(0, 2).toUpperCase()}</div>
          <div className="erp-sidebar__user-info">
            <p>{user.full_name || 'User'}</p>
            <span>{user.role}</span>
          </div>
          <i 
            className="fa-solid fa-right-from-bracket erp-sidebar__logout" 
            onClick={handleLogout} 
            title="Sign Out" 
            style={{ cursor: 'pointer' }}
          ></i>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header className="erp-topbar">
          <button
            className="erp-topbar__btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-erp-sidebar-toggle
          >
            <i className="fa-solid fa-bars"></i>
          </button>
          
          <nav className="erp-topbar__breadcrumb" data-erp-breadcrumb></nav>

          <div className="erp-topbar__actions">
            <button className="erp-topbar__btn" title="Notifications" style={{ position: 'relative' }}>
              <i className="fa-solid fa-bell" style={{ color: '#64748b' }}></i>
              <span className="erp-dot"></span>
            </button>
            <div className="erp-topbar__profile">
               <div className="erp-avatar erp-avatar--sm">{(user.full_name || 'AD').substring(0, 2).toUpperCase()}</div>
               <div className="erp-profile-info">
                  <p style={{ color: '#0f172a' }}>{user.full_name?.split(' ')[0] || 'User'}</p>
                  <span style={{ color: '#64748b' }}>Online</span>
               </div>
            </div>
          </div>
        </header>

        <main className="erp-main" data-erp-page={`ERP / ${ALL_NAV_ITEMS.find(i => i.id === activePage)?.label}`}>
          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default App
