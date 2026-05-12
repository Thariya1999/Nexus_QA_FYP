import { useState } from 'react';
import { api } from '../api.js';
import './AuthModal.css';

export default function AuthModal({ onClose, onLogin, showToast }) {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    setError(''); setLoading(true);
    try {
      if (tab === 'register' && pass !== pass2) {
        setError('Passwords do not match'); setLoading(false); return;
      }
      const fn = tab === 'login' ? api.login : api.register;
      const res = await fn(email, pass);
      if (res.error) { setError(res.error); setLoading(false); return; }
      localStorage.setItem('nexus_token', res.token);
      onLogin(res.user);
      onClose();
      showToast(`✓ Welcome${tab === 'register' ? ' — account created' : ''}! Logged in as ${res.user.email}`);
    } catch (e) {
      setError('Server unavailable. Please start the backend.');
    }
    setLoading(false);
  };

  return (
    <div className="modal-ov" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>Welcome to NEXUS</h2>
        <p>Sign in to save configurations and analysis history to the cloud</p>

        <div className="mtabs">
          {['login', 'register'].map(t => (
            <button
              key={t}
              className={`mtab${tab === t ? ' on' : ''}`}
              onClick={() => { setTab(t); setError(''); }}
            >
              {t === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {error && <div className="form-err">⚠ {error}</div>}

        <div className="fg">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="analyst@company.io"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAuth()}
          />
        </div>
        <div className="fg">
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={pass}
            onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAuth()}
          />
        </div>
        {tab === 'register' && (
          <div className="fg">
            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={pass2}
              onChange={e => setPass2(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAuth()}
            />
          </div>
        )}

        <div className="mfooter">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAuth} disabled={loading}>
            {loading ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
