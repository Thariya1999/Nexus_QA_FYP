import { useState, useEffect } from 'react';
import { api } from '../api.js';
import { localScan } from '../utils/localScanner.js';
import { addHistoryEntry } from '../utils/saveHistory.js';
import './CodeAnalyzer.css';

const SAMPLE = `// User authentication service
import db from './database';

function loginUser(req, res) {
  const username = req.body.username;
  const password = req.body.password;

  // TODO: add rate limiting here
  const query = "SELECT * FROM users WHERE user = '" + username + "'";
  db.execute(query, (err, result) => {
    if (result.length > 0) {
      const token = "secret_token_abc123";
      res.json({ token: token });
    } else {
      catch (e) {}
    }
  });
}

function renderProfile(req, res) {
  const bio = req.query.bio;
  document.getElementById('profile').innerHTML = bio;
  console.log("Profile loaded:", bio);
  const id = Math.random().toString(36).slice(2);
  const url = "http://api.company.com/profile/" + id;
  fetch(url).then(r => r.json());
}

function runScript(userCode) {
  eval(userCode);
}`;

export default function CodeAnalyzer({ user, showToast }) {
  const [code, setCode] = useState(SAMPLE);
  const [lang, setLang] = useState('javascript');
  const [issues, setIssues] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState(false);
  const [selIssue, setSelIssue] = useState(null);
  const [hlLine, setHlLine] = useState(null);
  const [filter, setFilter] = useState('all');
  const [backendMode, setBackendMode] = useState(true);

  const saveToHistory = () => {
    addHistoryEntry({
      type: 'code',
      name: `${lang.charAt(0).toUpperCase() + lang.slice(1)} Scan`,
      fileName: `main.${ext}`,
      code,
      lang,
      issues: issues.length,
      issueData: issues,
    });
    showToast('✓ Scan saved to history!');
  };

  const runScan = async () => {
    setScanning(true); setDone(false); setIssues([]); setSelIssue(null); setHlLine(null);
    try {
      if (backendMode) {
        const res = await api.scan(code, lang);
        if (res.issues) { setIssues(res.issues); setScanning(false); setDone(true); return; }
      }
    } catch (_) { setBackendMode(false); }
    setTimeout(() => { setIssues(localScan(code)); setScanning(false); setDone(true); }, 800);
  };

  useEffect(() => { runScan(); }, []);

  const sc = sev => sev === 'error' ? 'e' : sev === 'warning' ? 'w' : 'i';
  const lcls = ln => {
    const li = issues.filter(i => i.line === ln);
    if (!li.length) return '';
    if (li.some(i => i.severity === 'error')) return 'el';
    if (li.some(i => i.severity === 'warning')) return 'wl';
    return 'il';
  };
  const sqcls = ln => {
    const li = issues.filter(i => i.line === ln);
    if (!li.length) return '';
    if (li.some(i => i.severity === 'error')) return 'sq-e';
    if (li.some(i => i.severity === 'warning')) return 'sq-w';
    return 'sq-i';
  };
  const topM = ln => {
    const li = issues.filter(i => i.line === ln);
    if (!li.length) return null;
    return li.find(i => i.severity === 'error') || li[0];
  };

  const filtered = filter === 'all' ? issues : issues.filter(i => i.severity === filter);
  const ec = issues.filter(i => i.severity === 'error').length;
  const wc = issues.filter(i => i.severity === 'warning').length;
  const ic = issues.filter(i => i.severity === 'info').length;

  const pick = issue => {
    setSelIssue(issue.id); setHlLine(issue.line);
    setTimeout(() => {
      const el = document.getElementById(`cl-${issue.line}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const lines = code.split('\n');
  const ext = { javascript:'js',typescript:'ts',python:'py',java:'java',php:'php',go:'go',rust:'rs',c:'c',cpp:'cpp' }[lang] || 'js';

  return (
    <div className="analyzer">
      {/* Top Action Bar */}
      <div className="abar">
        <div className="abar-left">
          <select className="lang-sel" value={lang} onChange={e => setLang(e.target.value)}>
            {['javascript','typescript','python','java','c','cpp','php','go','rust'].map(l => (
              <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
            ))}
          </select>
          <button className="run-btn" onClick={runScan} disabled={scanning}>
            {scanning ? '⏳ Scanning…' : '▶ Scan Code'}
          </button>
          <button className="tbtn load" onClick={() => { setCode(SAMPLE); setDone(false); setIssues([]); }}>Load Sample</button>
          <button className="tbtn" onClick={() => { setCode(''); setIssues([]); setDone(false); }}>Clear</button>
          {done && (
            <button className="tbtn save-hist-btn" onClick={saveToHistory} title="Save this scan to history">
              💾 Save to History
            </button>
          )}
          {!backendMode && (
            <span className="offline-badge">⚠ Offline mode</span>
          )}
        </div>
        <div>
          {done && (
            <span className={`sbadge ${ec + wc > 0 ? 'sb-err' : 'sb-ok'}`}>
              {ec + wc === 0 ? '✓ No critical issues' : `${ec} error${ec !== 1 ? 's' : ''} · ${wc} warning${wc !== 1 ? 's' : ''} · ${ic} info`}
            </span>
          )}
          {!done && !scanning && <span className="sbadge sb-idle">Paste your code → Scan</span>}
          {scanning && <span className="sbadge sb-idle">Scanning…</span>}
        </div>
      </div>

      {/* Main Body */}
      <div className="abody">
        {/* Editor Pane */}
        <div className="epane">
          <div className="ehead">
            <div className="etab"><div className="tdot" /><span className="etab-name">main.{ext}</span></div>
            <span className="line-count">{lines.length} lines</span>
          </div>
          <div className="escroll">
            <div className="gutter">
              {lines.map((_, i) => {
                const ln = i + 1;
                const li = issues.filter(x => x.line === ln);
                const c = li.some(x => x.severity === 'error') ? 'e' : li.some(x => x.severity === 'warning') ? 'w' : li.some(x => x.severity === 'info') ? 'i' : '';
                return <span key={i} className={`ln${c ? ' ' + c : ''}`}>{ln}</span>;
              })}
            </div>
            <div className="cdisplay">
              <div className="clines">
                {lines.map((line, i) => {
                  const ln = i + 1;
                  const marker = topM(ln);
                  const sq = sqcls(ln);
                  return (
                    <div key={i} id={`cl-${ln}`} className={`cl ${lcls(ln)} ${hlLine === ln ? 'hl' : ''}`}>
                      <span className={sq || ''}>{line || ' '}</span>
                      {marker && (
                        <span className={`itag it${sc(marker.severity)}`} onClick={() => pick(marker)}>
                          {marker.cwe}: {marker.title}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              <textarea
                className="cta"
                value={code}
                onChange={e => { setCode(e.target.value); setDone(false); setIssues([]); }}
                spellCheck={false}
                autoComplete="off"
                placeholder="// Paste your source code here and click Scan Code..."
              />
            </div>
          </div>
        </div>

        {/* Issues Pane */}
        <div className="ipane">
          <div className="ihead">
            <span className="ititle2">Problems ({filtered.length})</span>
            <div className="ifilters">
              {[['all','All'],['error',`E:${ec}`],['warning',`W:${wc}`],['info',`I:${ic}`]].map(([val, label]) => (
                <button
                  key={val}
                  className={`ifbtn${filter === val ? val === 'error' ? ' fe' : val === 'warning' ? ' fw' : val === 'info' ? ' fi' : ' fa' : ''}`}
                  onClick={() => setFilter(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="ilist">
            {scanning && (
              <div className="scanning">
                <div className="spin" />
                <span className="scan-msg">Scanning for vulnerabilities…</span>
              </div>
            )}
            {!scanning && done && filtered.length === 0 && (
              <div className="empty-s">
                <div style={{ fontSize: '2rem' }}>{filter === 'all' ? '✅' : '🔍'}</div>
                <p>{filter === 'all' ? 'No issues detected!\nLooking good!' : 'No ' + filter + ' issues.'}</p>
              </div>
            )}
            {!scanning && !done && (
              <div className="empty-s">
                <div style={{ fontSize: '2rem' }}>🔍</div>
                <p>Paste your source code and click<br /><strong>▶ Scan Code</strong></p>
              </div>
            )}
            {!scanning && filtered.map(issue => (
              <div
                key={issue.id}
                className={`icard${selIssue === issue.id ? ' sel' : ''}`}
                onClick={() => pick(issue)}
              >
                <div className="icard-top">
                  <span className={`sev ${sc(issue.severity)}`}>{issue.severity}</span>
                  <span className="cwe-tag">{issue.cwe}</span>
                  <span className="lref">L{issue.line}:{issue.col}</span>
                </div>
                <div className="ititle3">{issue.title}</div>
                <div className="idesc">{issue.desc}</div>
                {issue.snippet && <div className="isnip">{issue.snippet}</div>}
                <div className="isugg">💡 {issue.suggestion}</div>
              </div>
            ))}
          </div>

          <div className="sum-bar">
            <div className="sum-item"><div className="sum-dot" style={{ background: '#dc2626' }} /><span style={{ color: '#dc2626' }}>{ec}</span><span className="sum-label">errors</span></div>
            <div className="sum-item"><div className="sum-dot" style={{ background: '#d97706' }} /><span style={{ color: '#d97706' }}>{wc}</span><span className="sum-label">warnings</span></div>
            <div className="sum-item"><div className="sum-dot" style={{ background: '#0066cc' }} /><span style={{ color: '#0066cc' }}>{ic}</span><span className="sum-label">info</span></div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="statusbar">
        <span className="stitem err-item"><div className="st-dot" style={{ background: '#dc2626' }} />{ec} Error{ec !== 1 ? 's' : ''}</span>
        <span className="stitem warn-item"><div className="st-dot" style={{ background: '#d97706' }} />{wc} Warning{wc !== 1 ? 's' : ''}</span>
        <span className="stitem"><div className="st-dot" style={{ background: '#0066cc' }} />{ic} Info</span>
        <span className="stitem stitem-right">{lang.toUpperCase()}</span>
        <span className="stitem">UTF-8</span>
        <span className="stitem">{lines.length} lines</span>
      </div>
    </div>
  );
}
