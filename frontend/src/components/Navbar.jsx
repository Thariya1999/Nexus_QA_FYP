import './Navbar.css';

export default function Navbar({ page, setPage, user, onSignIn, onLogout, fileName, showToast, onShowHistory }) {
  const handleDashClick = () => {
    if (fileName) setPage('dash');
    else showToast('Upload a JSON definition file first', true);
  };

  return (
    <nav className="nav">
      <div className="nav-left">
        <div className="nav-logo" onClick={() => setPage('home')}>
          <div className="nav-gem" />
          NEXUS<span>ANALYZE</span>
        </div>
        <div className="nav-links">
          <button className={`nav-link${page === 'home' ? ' active' : ''}`} onClick={() => setPage('home')}>
            Home
          </button>
          <button className={`nav-link${page === 'analyzer' ? ' active' : ''}`} onClick={() => setPage('analyzer')}>
            Code Analyzer
          </button>
          <button className={`nav-link${page === 'dash' ? ' active' : ''}`} onClick={handleDashClick}>
            Dashboard {!fileName && <span className="lock-icon">🔒</span>}
          </button>
          <button className="nav-link nav-history-btn" onClick={onShowHistory} title="View save history">
            🕓 History
          </button>
        </div>
      </div>

      <div className="nav-right">
        <span className="nav-badge">v2.4.1</span>
        {user ? (
          <>
            <span className="user-chip" title="Logged in">👤 {user.email}</span>
            <button className="btn btn-ghost logout-btn" onClick={onLogout}>Logout</button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={onSignIn}>Sign In</button>
        )}
      </div>
    </nav>
  );
}
