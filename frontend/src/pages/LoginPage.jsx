import { useState } from 'react';

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password })
      });

      const data = await response.json();

      if (response.ok) {
        // External auth module returns a token and user info
        localStorage.setItem('erp_token', data.token || '');
        localStorage.setItem('erp_user', JSON.stringify(data.user || {}));
        onLogin(true);
      } else {
        setError(data.message || data.detail || 'Invalid credentials. Please use your Identity ID.');
      }
    } catch (err) {
      setError('Connection failed. Please check the authentication service status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="erp-auth-page">
      <div className="erp-auth-page__brand">
        <img src="/pvg-logo-custom.png" alt="Logo" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'contain', background: 'white', padding: '10px' }} />
        <h1>PVG's College of Science & Commerce</h1>
        <p>College ERP - Attendance Management System</p>
      </div>
      
      <div className="erp-auth-page__form">
        <div className="erp-auth-box erp-animate-in">
          <h2>Welcome Back</h2>
          <p>Please sign in to your attendance account</p>

          <form onSubmit={handleSubmit} style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {error && <div className="erp-alert erp-alert--danger">{error}</div>}
            
            <div className="erp-form-group">
              <label>Identity ID / Username</label>
              <input 
                className="erp-form-control"
                type="text" 
                placeholder="Enter your Identity ID" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required 
              />
            </div>

            <div className="erp-form-group">
              <label>Password</label>
              <input 
                className="erp-form-control"
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <button 
              type="submit" 
              className="erp-btn erp-btn--primary erp-btn--lg" 
              disabled={loading}
              style={{ marginTop: '10px', width: '100%', justifyContent: 'center' }}
            >
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '10px' }}>
               <a href="#" style={{ fontSize: '12px', color: 'var(--erp-brand)' }}>Forgot password?</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
