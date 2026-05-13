import { QF } from './qualityData.js';

export function buildTree(weights, cweVals) {
  const factors = QF.map(f => {
    const cwes = Object.entries(weights[f.key] || {});
    const sumW = cwes.reduce((s, [, w]) => s + w, 0) || 1;
    const val = cwes.reduce((s, [c, w]) => s + w * (cweVals[c] || 0), 0) / sumW;
    return { ...f, value: +val.toFixed(3), cwes };
  });
  const tqi = +(factors.reduce((s, f) => s + f.value, 0) / factors.length).toFixed(3);
  return { factors, tqi };
}
