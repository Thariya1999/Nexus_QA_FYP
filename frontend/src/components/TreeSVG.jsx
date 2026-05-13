import { QF } from '../utils/qualityData.js';
import { buildTree } from '../utils/treeUtils.js';

const col = v => v >= 0.75 ? '#16a34a' : v >= 0.5 ? '#0066cc' : '#d97706';

export default function TreeSVG({ weights, cweVals, onWeightClick }) {
  const { factors } = buildTree(weights, cweVals);
  const W = 1060, H = 400, RX = 530, RY = 36, BY = 142, LY = 306;
  const bxs = factors.map((_, i) => 70 + i * (W - 140) / (factors.length - 1));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="tree-svg" style={{ fontFamily: "'Space Mono',monospace" }}>
      {/* Root → Factor edges */}
      {factors.map((f, i) => {
        const bx = bxs[i];
        return (
          <path
            key={f.key + '-e'}
            d={`M${RX},${RY + 20} C${RX},${BY - 44} ${bx},${BY - 44} ${bx},${BY - 22}`}
            stroke="var(--border)"
            strokeWidth="1.5"
            fill="none"
          />
        );
      })}

      {/* Factor → CWE edges + weight labels */}
      {factors.map((f, i) => {
        const bx = bxs[i];
        const lxs = f.cwes.length === 1
          ? [bx]
          : f.cwes.map((_, j) => bx - 38 * (f.cwes.length - 1) / 2 + j * 38);
        return f.cwes.map(([cwe, w], j) => {
          const lx = lxs[j], mx = (bx + lx) / 2, my = (BY + LY) / 2;
          return (
            <g key={cwe}>
              <path
                d={`M${bx},${BY + 22} C${bx},${BY + 58} ${lx},${LY - 58} ${lx},${LY - 17}`}
                stroke="var(--border)"
                strokeWidth="1.2"
                fill="none"
              />
              <rect
                x={mx - 18} y={my - 8} width={36} height={14} rx={3}
                fill="var(--surface)"
                stroke="var(--border)"
                strokeWidth={1}
                style={{ cursor: 'pointer' }}
                onClick={() => onWeightClick(f.key, cwe, w)}
              />
              <text
                x={mx} y={my + 3}
                textAnchor="middle"
                style={{ fill: '#e05a1e', fontFamily: "'Space Mono',monospace", fontSize: 9, cursor: 'pointer' }}
                onClick={() => onWeightClick(f.key, cwe, w)}
              >
                {w.toFixed(2)}
              </text>
            </g>
          );
        });
      })}

      {/* CWE leaf nodes */}
      {factors.map((f, i) => {
        const bx = bxs[i];
        const lxs = f.cwes.length === 1
          ? [bx]
          : f.cwes.map((_, j) => bx - 38 * (f.cwes.length - 1) / 2 + j * 38);
        return f.cwes.map(([cwe], j) => {
          const lx = lxs[j], val = cweVals[cwe] || 0;
          return (
            <g key={cwe + '-n'}>
              <circle cx={lx} cy={LY} r={15} fill="var(--surface2)" stroke="var(--accent2)" strokeWidth="1.5" />
              <text x={lx} y={LY + 1} textAnchor="middle" dominantBaseline="middle"
                style={{ fill: col(val), fontSize: 7.5, fontWeight: 700, fontFamily: 'monospace' }}>
                {val.toFixed(2)}
              </text>
              <text x={lx} y={LY + 24} textAnchor="middle"
                style={{ fill: 'var(--muted)', fontSize: 7, fontFamily: 'monospace' }}>
                {cwe}
              </text>
            </g>
          );
        });
      })}

      {/* Factor nodes */}
      {factors.map((f, i) => {
        const bx = bxs[i];
        return (
          <g key={f.key + '-n'}>
            <circle cx={bx} cy={BY} r={24} fill="var(--surface2)" stroke="var(--accent)" strokeWidth="2" />
            <text x={bx} y={BY - 4} textAnchor="middle" dominantBaseline="middle"
              style={{ fill: col(f.value), fontSize: 8.5, fontWeight: 700, fontFamily: 'monospace' }}>
              {f.value.toFixed(2)}
            </text>
            <text x={bx} y={BY + 8} textAnchor="middle"
              style={{ fill: 'var(--muted)', fontSize: 7.5, fontFamily: 'monospace' }}>
              {f.key.slice(0, 5)}
            </text>
          </g>
        );
      })}

      {/* Root TQI node */}
      <circle cx={RX} cy={RY} r={32} fill="var(--accent)" />
      <text x={RX} y={RY - 5} textAnchor="middle" dominantBaseline="middle"
        style={{ fill: '#fff', fontSize: 10.5, fontWeight: 900, fontFamily: 'monospace' }}>
        TQI
      </text>
      <text x={RX} y={RY + 9} textAnchor="middle"
        style={{ fill: '#fff', fontSize: 9.5, fontWeight: 700, fontFamily: 'monospace' }}>
        {buildTree(weights, cweVals).tqi.toFixed(3)}
      </text>
    </svg>
  );
}
