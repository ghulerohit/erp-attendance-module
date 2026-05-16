import React, { useState } from 'react';

function ManageSystemPage() {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('erp_system_settings');
    return saved ? JSON.parse(saved) : {
      academicYear: '2025-26',
      semester: 'Even',
      autoSync: true,
      notificationEmails: true,
      maintenanceMode: false,
      sisApiUrl: 'https://enactment-commode-configure.ngrok-free.dev/api/v1/students',
      identityApiUrl: 'https://fiscally-unshipped-scoff.ngrok-free.dev/api/users'
    };
  });

  const handleSaveSettings = () => {
    localStorage.setItem('erp_system_settings', JSON.stringify(settings));
    alert("System settings saved successfully!");
  };

  const handleSyncUsers = async () => {
    try {
      const url = `/sync/users?sync_url=${encodeURIComponent(settings.identityApiUrl)}`;
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      alert("User accounts synced successfully!");
    } catch (err) {
      console.error("User sync failed:", err);
    }
  };

  return (
    <div className="erp-animate-in">
      <div className="erp-page-header">
        <img data-erp-logo="icon" alt="Logo" className="erp-page-logo" />
        <div className="erp-page-header__title">
          <h1 className="erp-h1">
            <i className="fa-solid fa-gears" style={{ marginRight: '12px', color: 'var(--erp-primary)' }}></i>
            Manage System
          </h1>
          <p className="erp-text-muted">College — Configure global system settings and monitor platform health</p>
        </div>
        <button className="erp-btn erp-btn--outline" onClick={handleSyncUsers}>
           <i className="fa-solid fa-user-shield"></i> Sync User Accounts
        </button>
      </div>


      <div className="erp-grid-2 erp-mt-4">
        <div className="erp-card">
          <div className="erp-card__header">
            <h3 className="erp-card__title">General Configuration</h3>
          </div>
          <div className="erp-card__body">
            <form style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="erp-form-group">
                <label className="erp-form-label">Active Academic Year</label>
                <select className="erp-form-control" value={settings.academicYear}>
                  <option>2024-25</option>
                  <option>2025-26</option>
                  <option>2026-27</option>
                </select>
              </div>

              <div className="erp-form-group">
                <label className="erp-form-label">Current Semester</label>
                <div style={{ display: 'flex', gap: '20px', marginTop: '8px' }}>
                   <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input type="radio" name="sem" checked={settings.semester === 'Odd'} className="erp-radio" /> Odd
                   </label>
                   <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input type="radio" name="sem" checked={settings.semester === 'Even'} className="erp-radio" /> Even
                   </label>
                </div>
              </div>

              <div className="erp-form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={settings.autoSync} className="erp-checkbox" />
                  Enable Auto-sync with Main ERP
                </label>
              </div>

              <div className="erp-form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={settings.notificationEmails} className="erp-checkbox" />
                  Enable Faculty Notifications
                </label>
              </div>

              <div className="erp-form-group">
                <label className="erp-form-label">SIS API Sync URL (ngrok)</label>
                <input 
                  type="text" 
                  className="erp-form-control" 
                  value={settings.sisApiUrl} 
                  onChange={(e) => setSettings({...settings, sisApiUrl: e.target.value})}
                  placeholder="https://...ngrok-free.dev/api/students"
                />
              </div>

              <div className="erp-form-group">
                <label className="erp-form-label">Identity API Sync URL (ngrok)</label>
                <input 
                  type="text" 
                  className="erp-form-control" 
                  value={settings.identityApiUrl} 
                  onChange={(e) => setSettings({...settings, identityApiUrl: e.target.value})}
                  placeholder="https://...ngrok-free.dev/api/users"
                />
              </div>

              <button type="button" className="erp-btn erp-btn--primary erp-mt-2" onClick={handleSaveSettings}>
                <i className="fa-solid fa-floppy-disk"></i> Save System Settings
              </button>
            </form>
          </div>
        </div>

        <div className="erp-card">
          <div className="erp-card__header">
            <h3 className="erp-card__title">System Status & Tools</h3>
          </div>
          <div className="erp-card__body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ padding: '15px', background: 'var(--erp-success-bg)', borderRadius: '10px', border: '1px solid var(--erp-success-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--erp-success-text)', fontWeight: '700' }}>Database Connection</span>
                <span className="erp-pill erp-pill--active">Online</span>
              </div>
              <p className="erp-text-xs erp-text-muted" style={{ marginTop: '5px' }}>PostgreSQL instance running on localhost:5432</p>
            </div>
 
            <div style={{ padding: '15px', background: 'var(--erp-surface)', borderRadius: '10px', border: '1px solid var(--erp-border)' }}>
               <h4 className="erp-card__title" style={{ fontSize: '14px' }}>Data Maintenance</h4>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '15px' }}>
                  <button className="erp-btn erp-btn--sm erp-btn--outline"><i className="fa-solid fa-download"></i> Backup</button>
                  <button className="erp-btn erp-btn--sm erp-btn--outline"><i className="fa-solid fa-broom"></i> Clear Cache</button>
                  <button className="erp-btn erp-btn--sm erp-btn--outline erp-btn--danger"><i className="fa-solid fa-triangle-exclamation"></i> Reset</button>
                  <button className="erp-btn erp-btn--sm erp-btn--outline"><i className="fa-solid fa-file-lines"></i> Logs</button>
               </div>
            </div>
 
            <div style={{ marginTop: '10px' }}>
              <label className="erp-form-label">OCR Service Engine</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                 <div style={{ flex: 1, height: '8px', background: 'var(--erp-border)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: '85%', height: '100%', background: 'var(--erp-primary)' }}></div>
                 </div>
                 <span className="erp-text-xs" style={{ fontWeight: '600' }}>Tesseract 5.0 (Active)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManageSystemPage;
