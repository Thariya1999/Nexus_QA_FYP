import { useState, useEffect } from 'react';
import { api } from './api.js';
import { INIT_W, INIT_CWE } from './utils/qualityData.js';

import Navbar     from './components/Navbar.jsx';
import HomePage   from './components/HomePage.jsx';
import CodeAnalyzer from './components/CodeAnalyzer.jsx';
import Dashboard  from './components/Dashboard.jsx';
import AuthModal  from './components/AuthModal.jsx';
import SaveHistory from './components/SaveHistory.jsx';

import './styles/global.css';

export default function App() {
  const [page,     setPage]     = useState('home');
  const [fileName, setFileName] = useState('');
  const [weights,  setWeights]  = useState(INIT_W);
  const [cweVals]               = useState(INIT_CWE);
  const [modal,    setModal]    = useState(false);
  const [toast,    setToast]    = useState(null);
  const [user,     setUser]     = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  // Restore session on load
  useEffect(() => {
    const token = localStorage.getItem('nexus_token');
    if (token) {
      api.me()
        .then(r => { if (r.user) setUser(r.user); else localStorage.removeItem('nexus_token'); })
        .catch(() => {});
    }
  }, []);

  const showToast = (msg, err = false) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 3500);
  };

  const handleJsonUpload = (file) => {
    setFileName(file.name);
    setPage('dash');
  };

  const handleLogout = () => {
    localStorage.removeItem('nexus_token');
    setUser(null);
    showToast('Logged out');
  };

  const handleOpenHistoryEntry = (entry) => {
    if (entry.type === 'json') {
      setFileName(entry.fileName || 'Restored Config');
      if (entry.weights) setWeights(entry.weights);
      setPage('dash');
      showToast(`✓ Opened: ${entry.name || entry.fileName}`);
    } else if (entry.type === 'code') {
      setPage('analyzer');
      showToast(`✓ Opened code scan: ${entry.name}`);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        page={page}
        setPage={setPage}
        user={user}
        onSignIn={() => setModal(true)}
        onLogout={handleLogout}
        fileName={fileName}
        showToast={showToast}
        onShowHistory={() => setShowHistory(true)}
      />

      {page === 'home' && (
        <HomePage setPage={setPage} onJsonUpload={handleJsonUpload} />
      )}

      {page === 'analyzer' && (
        <CodeAnalyzer user={user} showToast={showToast} />
      )}

      {page === 'dash' && (
        <Dashboard
          fileName={fileName}
          weights={weights}
          setWeights={setWeights}
          cweVals={cweVals}
          user={user}
          showToast={showToast}
          onSignIn={() => setModal(true)}
        />
      )}

      {modal && (
        <AuthModal
          onClose={() => setModal(false)}
          onLogin={setUser}
          showToast={showToast}
        />
      )}

      {showHistory && (
        <SaveHistory
          onOpen={handleOpenHistoryEntry}
          onClose={() => setShowHistory(false)}
        />
      )}

      {toast && (
        <div className={`toast${toast.err ? ' err' : ''}`}>{toast.msg}</div>
      )}
    </div>
  );
}


