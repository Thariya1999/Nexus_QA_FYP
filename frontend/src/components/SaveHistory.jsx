import { useState, useEffect } from 'react';
import { getHistory, deleteHistoryEntry, clearHistory, formatRelativeTime } from '../utils/saveHistory.js';
import './SaveHistory.css';

export default function SaveHistory({ onOpen, onClose }) {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'json' | 'code'
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const refresh = () => setHistory(getHistory());

  const handleDelete = (id, e) => {
    e.stopPropagation();
    deleteHistoryEntry(id);
    refresh();
  };

  const handleClear = () => {
    if (confirmClear) {
      clearHistory();
      refresh();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  const filtered = history.filter(e => {
    const matchSearch = !search || e.name?.toLowerCase().includes(search.toLowerCase()) || e.fileName?.toLowerCase().includes(search.toLowerCase());
    const matchType = filter === 'all' || e.type === filter;
    return matchSearch && matchType;
  });

  const tqiBadgeColor = (tqi) => {
    if (!tqi) return '#6b7a99';
    const v = parseFloat(tqi);
    if (v >= 0.75) return '#16a34a';
    if (v >= 0.5) return '#0066cc';
    return '#d97706';
  };

  return (
    <div className="sh-overlay" onClick={onClose}>
      <div className="sh-panel" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sh-header">
          <div className="sh-title-row">
            <span className="sh-icon">🕓</span>
            <h2 className="sh-title">Save History</h2>
            <span className="sh-count">{history.length} saved</span>
          </div>
          <button className="sh-close" onClick={onClose}>✕</button>
        </div>

        {/* Toolbar */}
        <div className="sh-toolbar">
          <div className="sh-search-wrap">
            <span className="sh-search-icon">⌕</span>
            <input
              className="sh-search"
              placeholder="Search by name or file…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className="sh-clear-search" onClick={() => setSearch('')}>✕</button>}
          </div>
          <div className="sh-filters">
            {[['all', 'All'], ['json', 'JSON'], ['code', 'Code']].map(([val, label]) => (
              <button
                key={val}
                className={`sh-ftab${filter === val ? ' active' : ''}`}
                onClick={() => setFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="sh-list">
          {filtered.length === 0 && (
            <div className="sh-empty">
              <div className="sh-empty-icon">{history.length === 0 ? '📂' : '🔍'}</div>
              <p>{history.length === 0
                ? 'No saves yet — save a config or code scan to see it here.'
                : 'No results match your search.'}</p>
            </div>
          )}

          {filtered.map(entry => (
            <div
              key={entry.id}
              className="sh-item"
              onClick={() => { onOpen(entry); onClose(); }}
            >
              <div className="sh-item-left">
                <span className={`sh-type-badge ${entry.type}`}>
                  {entry.type === 'json' ? '📊 JSON' : '💻 Code'}
                </span>
                <div className="sh-item-info">
                  <span className="sh-item-name">{entry.name || entry.fileName || 'Untitled'}</span>
                  {entry.fileName && entry.name !== entry.fileName && (
                    <span className="sh-item-file">{entry.fileName}</span>
                  )}
                  <span className="sh-item-time">{formatRelativeTime(entry.savedAt)}</span>
                </div>
              </div>

              <div className="sh-item-right">
                {entry.tqi && (
                  <div className="sh-tqi" style={{ color: tqiBadgeColor(entry.tqi) }}>
                    TQI {parseFloat(entry.tqi).toFixed(2)}
                  </div>
                )}
                {entry.type === 'code' && entry.issues !== undefined && (
                  <div className="sh-issues">
                    {entry.issues} issue{entry.issues !== 1 ? 's' : ''}
                  </div>
                )}
                {entry.lang && (
                  <div className="sh-lang">{entry.lang.toUpperCase()}</div>
                )}
                <button
                  className="sh-delete"
                  onClick={(e) => handleDelete(entry.id, e)}
                  title="Delete this entry"
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="sh-footer">
            <button className={`sh-clear-btn${confirmClear ? ' confirm' : ''}`} onClick={handleClear}>
              {confirmClear ? '⚠ Click again to confirm clear all' : '🗑 Clear All History'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
