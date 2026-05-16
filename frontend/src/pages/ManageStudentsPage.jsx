import React, { useState, useEffect, useMemo } from 'react';

function ManageStudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('All Classes');

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students');
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching students:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncMsg('');
    try {
      const savedSettings = JSON.parse(localStorage.getItem('erp_system_settings') || '{}');
      const sisUrl = savedSettings.sisApiUrl || 'https://enactment-commode-configure.ngrok-free.dev/api/v1/students/';
      const url = `/sync/students?sync_url=${encodeURIComponent(sisUrl)}`;
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      const result = await res.json();
      setSyncMsg(result.message || 'Sync complete!');
      await fetchStudents();
    } catch (err) {
      setSyncMsg('Sync failed. Please check the SIS URL.');
      console.error("Sync failed:", err);
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncMsg(''), 4000);
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  // Derive unique classes from actual student data
  const uniqueClasses = useMemo(() => {
    const classes = [...new Set(students.map(s => s.class_name).filter(Boolean))].sort();
    return classes;
  }, [students]);

  const filteredStudents = useMemo(() => students.filter(s => {
    const matchesSearch = !searchTerm ||
      (s.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.class_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(s.student_id).includes(searchTerm);
    const matchesClass = classFilter === 'All Classes' || s.class_name === classFilter;
    return matchesSearch && matchesClass;
  }), [students, searchTerm, classFilter]);

  return (
    <div className="erp-animate-in">
      <div className="erp-page-header">
        <img data-erp-logo="icon" alt="Logo" className="erp-page-logo" />
        <div className="erp-page-header__title">
          <h1 className="erp-h1">
            <i className="fa-solid fa-users-gear" style={{ marginRight: '12px', color: 'var(--erp-primary)' }}></i>
            Manage Students
          </h1>
          <p className="erp-text-muted">College — View and manage student profiles synced from SIS</p>
        </div>
        <div className="erp-page-header__actions">
          {syncMsg && (
            <span className="erp-text-sm" style={{ color: 'var(--erp-success)', fontWeight: 600 }}>
              <i className="fa-solid fa-circle-check"></i> {syncMsg}
            </span>
          )}
          <button className="erp-btn erp-btn--outline" onClick={handleSync} disabled={syncing || loading}>
            <i className={`fa-solid ${syncing ? 'fa-spinner fa-spin' : 'fa-rotate'}`}></i> {syncing ? 'Syncing...' : 'Sync from SIS'}
          </button>
          <button className="erp-btn erp-btn--primary">
            <i className="fa-solid fa-plus"></i> Add Student
          </button>
        </div>
      </div>

      <div className="erp-card erp-mt-4">
        <div className="erp-card__header">
          <div style={{ display: 'flex', gap: '15px', width: '100%' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}></i>
              <input
                type="text"
                placeholder="Search students..."
                className="erp-form-control"
                style={{ paddingLeft: '40px' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="erp-form-control"
              style={{ width: '200px' }}
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option>All Classes</option>
              {uniqueClasses.map(cls => (
                <option key={cls}>{cls}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="erp-card__body">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <i className="fa-solid fa-spinner fa-spin fa-2xl erp-text-muted"></i>
              <p className="erp-mt-3 erp-text-muted">Loading students...</p>
            </div>
          ) : (
            <table className="erp-table" data-erp-sortable>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Class</th>
                  <th>Roll No</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th data-erp-sortable="false">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => (
                  <tr key={student.student_id}>
                    <td><strong>#{student.student_id}</strong></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="erp-avatar erp-avatar--sm">{(student.full_name || '??').substring(0, 2).toUpperCase()}</div>
                        {student.full_name}
                      </div>
                    </td>
                    <td>{student.class_name || '—'}</td>
                    <td>{student.roll_no || '—'}</td>
                    <td>{student.email || '—'}</td>
                    <td>
                      <span className={`erp-pill ${
                        student.status === 'Active' ? 'erp-pill--active' :
                        student.status === 'On Leave' ? 'erp-pill--warning' : 'erp-pill--danger'
                      }`}>
                        {student.status || 'Active'}
                      </span>
                    </td>
                    <td>
                      <div className="erp-btn-group">
                        <button className="erp-btn erp-btn--sm erp-btn--outline" title="Edit"><i className="fa-solid fa-pen"></i></button>
                        <button className="erp-btn erp-btn--sm erp-btn--outline erp-btn--danger" title="Delete"><i className="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && filteredStudents.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p>No students found. Try syncing from SIS or changing your filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageStudentsPage;
