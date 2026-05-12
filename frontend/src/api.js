const BASE = '/api';

const getToken = () => localStorage.getItem('nexus_token');

const headers = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
});

export const api = {
  // Auth
  register: (email, password) =>
    fetch(`${BASE}/auth/register`, { method:'POST', headers:headers(), body:JSON.stringify({email,password}) }).then(r=>r.json()),
  login: (email, password) =>
    fetch(`${BASE}/auth/login`, { method:'POST', headers:headers(), body:JSON.stringify({email,password}) }).then(r=>r.json()),
  me: () =>
    fetch(`${BASE}/auth/me`, { headers:headers() }).then(r=>r.json()),

  // Analysis
  scan: (code, language) =>
    fetch(`${BASE}/analysis/scan`, { method:'POST', headers:headers(), body:JSON.stringify({code,language}) }).then(r=>r.json()),
  history: () =>
    fetch(`${BASE}/analysis/history`, { headers:headers() }).then(r=>r.json()),

  // Config
  saveConfig: (data) =>
    fetch(`${BASE}/config/save`, { method:'POST', headers:headers(), body:JSON.stringify(data) }).then(r=>r.json()),
  loadConfig: () =>
    fetch(`${BASE}/config/load`, { headers:headers() }).then(r=>r.json()),
  deleteConfig: () =>
    fetch(`${BASE}/config/delete`, { method:'DELETE', headers:headers() }).then(r=>r.json()),
};
