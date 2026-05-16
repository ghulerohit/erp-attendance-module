import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          height: '100vh', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: '#f8fafc' 
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>⚠️</div>
          <h2 style={{ color: '#0f172a', marginBottom: '10px' }}>Something went wrong</h2>
          <p style={{ color: '#64748b', maxWidth: '500px', margin: '0 auto 24px' }}>
            The application encountered an unexpected error. Please try refreshing the page or contact the administrator.
          </p>
          <button 
            onClick={() => window.location.reload()}
            style={{ 
              padding: '10px 24px', 
              background: '#1d4ed8', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Reload Application
          </button>
          {process.env.NODE_ENV === 'development' && (
            <pre style={{ 
              marginTop: '40px', 
              textAlign: 'left', 
              background: '#fee2e2', 
              padding: '20px', 
              borderRadius: '8px', 
              color: '#991b1b',
              maxWidth: '80%',
              overflow: 'auto'
            }}>
              {this.state.error?.toString()}
            </pre>
          )}
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;
