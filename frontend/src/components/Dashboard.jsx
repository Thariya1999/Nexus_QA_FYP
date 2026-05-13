import { useState } from 'react';
import { api } from '../api.js';
import { buildTree } from '../utils/treeUtils.js';
import { addHistoryEntry } from '../utils/saveHistory.js';
import TreeSVG from './TreeSVG.jsx';
import './Dashboard.css';

export default function Dashboard({ fileName, weights, setWeights, cweVals, user, showToast, onSignIn }) {
  const [editTarget, setEditTarget] = useState(null);
  const [editVal, setEditVal] = useState('');
  const [saving, setSaving] = useState(false);

  const { factors, tqi } = buildTree(weights, cweVals);

  const onWeightClick = (factor, cwe, val) => {
    setEditTarget({ factor, cwe });
    setEditVal(val.toFixed(2));
  };

  const applyWeight = () => {
    const v = parseFloat(editVal);
    if (isNaN(v) || v < 0 || v > 1) return;
    setWeights(prev => ({ ...prev, [editTarget.factor]: { ...prev[editTarget.factor], [editTarget.cwe]: v } }));
    setEditTarget(null);
  };

  const handleSave = async () => {
    // Always save to local history regardless of auth
    addHistoryEntry({
      type: 'json',
      name: 'My Configuration',
      fileName,
      weights,
      cweVals,
      tqi,
    });

    if (!user) { onSignIn(); showToast('✓ Saved to local history!'); return; }
    setSaving(true);
    try {
      const res = await api.saveConfig({ weights, tqi, factors, fileName, name: 'My Configuration' });
      if (res.error) showToast(res.error, true);
      else showToast('✓ Configuration saved to history & account!');
    } catch (e) { showToast('✓ Saved to local history (backend unavailable)'); }
    setSaving(false);
  };

  const handleLoadConfig = async () => {
    try {
      const res = await api.loadConfig();
      if (res.config) { setWeights(res.config.weights); showToast('✓ Configuration loaded from your account!'); }
      else showToast(res.error || 'No saved config found', true);
    } catch (e) { showToast('Could not load config', true); }
  };

  const barColor = v => v >= 0.75
    ? 'linear-gradient(180deg, #16a34a, rgba(22,163,74,0.2))'
    : v >= 0.5
      ? 'linear-gradient(180deg, #0066cc, rgba(0,102,204,0.2))'
      : 'linear-gradient(180deg, #d97706, rgba(217,119,6,0.2))';

  return (
    <div className="dash">
      {/* Header */}
      <div className="dash-header">
        <div>
          <div className="dash-title">Quality Analysis Report</div>
          <span className="dash-fname">{fileName}</span>
        </div>
        <div className="tqi-chip">
          <div className="tqi-lbl">Total Quality Index</div>
          <div className="tqi-val">{tqi}</div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="dsec">
        <div className="sectitle">Quality Factor Distribution</div>
        <div className="bar-chart">
          {factors.map(f => (
            <div className="bg2" key={f.key}>
              <div className="bv">{(f.value * 100).toFixed(0)}%</div>
              <div className="bw">
                <div
                  className="bf"
                  data-v={f.value.toFixed(3)}
                  style={{ height: `${f.value * 100}%`, background: barColor(f.value) }}
                />
              </div>
              <div className="bl">{f.key}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quality Tree */}
      <div className="dsec">
        <div className="sectitle">Quality Tree — click weight labels to edit</div>
        <div className="tree-wrap">
          <div className="tree-svg-w">
            <TreeSVG weights={weights} cweVals={cweVals} onWeightClick={onWeightClick} />
          </div>
          {editTarget && (
            <div className="ep2">
              <h3>Edit Weight</h3>
              <div className="erow"><label>Factor</label><input readOnly value={editTarget.factor} style={{ color: 'var(--accent)' }} /></div>
              <div className="erow"><label>CWE</label><input readOnly value={editTarget.cwe} style={{ color: 'var(--accent3)' }} /></div>
              <div className="erow">
                <label>New Weight (0–1)</label>
                <input
                  type="number" min={0} max={1} step={0.01}
                  value={editVal}
                  onChange={e => setEditVal(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && applyWeight()}
                />
              </div>
              <button className="eapply" onClick={applyWeight}>Apply →</button>
              <button className="eclose" onClick={() => setEditTarget(null)}>Dismiss</button>
            </div>
          )}
        </div>
      </div>

      {/* Save/Load Bar */}
      <div className="save-bar">
        <div className="save-info">
          {user
            ? <><strong>{user.email}</strong> — changes will be saved to your account</>
            : <>Sign in to persist your weight configuration to the cloud</>
          }
        </div>
        <div className="save-actions">
          {user && <button className="btn btn-ghost" onClick={handleLoadConfig}>↓ Load Saved</button>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : user ? '💾 Save Configuration' : '🔒 Save (Login Required)'}
          </button>
        </div>
      </div>
    </div>
  );
}
