import { useRef } from 'react';
import './HomePage.css';

const FEATURES = ['CWE Detection', 'Inline Highlights', 'Fix Suggestions', 'TQI Scoring', 'Weight Tuning', 'Cloud Save'];

export default function HomePage({ setPage, onJsonUpload }) {
  const jsonRef = useRef();

  const handleJson = (file) => {
    if (!file) return;
    onJsonUpload(file);
  };

  return (
    <div className="home">
      <div className="home-hero">
        <h1>Software Quality<br /><em>Intelligence</em></h1>
        <p>Analyze code or upload a definition file — choose your path</p>

        <div className="path-cards">
          {/* Code Analyzer Card */}
          <div className="path-card" onClick={() => setPage('analyzer')}>
            <div className="path-icon code-icon">💻</div>
            <div className="path-badge badge-rec">★ Recommended</div>
            <div className="path-title">Paste Your Code</div>
            <div className="path-desc">
              Directly input your source code.<br />
              We scan it for CWE vulnerabilities,<br />
              highlight issues line-by-line like VS Code<br />
              and give fix suggestions instantly.
            </div>
            <button className="path-btn code-btn">Open Code Analyzer →</button>
          </div>

          {/* JSON Upload Card */}
          <div
            className="path-card json-card"
            onClick={() => jsonRef.current?.click()}
          >
            <input
              ref={jsonRef}
              type="file"
              accept=".json"
              style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
              onChange={e => handleJson(e.target.files[0])}
            />
            <div className="path-icon json-icon">🔒</div>
            <div className="path-badge badge-priv">Privacy First</div>
            <div className="path-title">Upload JSON Definition</div>
            <div className="path-desc">
              Don't want to share your code?<br />
              Export a NEXUS definition JSON<br />
              from your own environment and upload<br />
              it to view your TQI dashboard.
            </div>
            <button
              className="path-btn json-btn"
              onClick={e => { e.stopPropagation(); jsonRef.current?.click(); }}
            >
              Select JSON File →
            </button>
          </div>
        </div>

        <div className="feats">
          {FEATURES.map(f => (
            <div className="feat" key={f}>
              <div className="fdot" />{f}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
