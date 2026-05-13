export const QF = [
  { key: 'Security',        value: 0.78 },
  { key: 'Integrity',       value: 0.65 },
  { key: 'Performance',     value: 0.82 },
  { key: 'Scalability',     value: 0.59 },
  { key: 'Reliability',     value: 0.88 },
  { key: 'Maintainability', value: 0.71 },
  { key: 'Portability',     value: 0.54 },
];

export const INIT_W = {
  Security:       { 'CWE-89': 0.35, 'CWE-79': 0.25, 'CWE-20': 0.40 },
  Integrity:      { 'CWE-352': 0.45, 'CWE-601': 0.30, 'CWE-434': 0.25 },
  Performance:    { 'CWE-770': 0.50, 'CWE-400': 0.30, 'CWE-835': 0.20 },
  Scalability:    { 'CWE-664': 0.55, 'CWE-667': 0.45 },
  Reliability:    { 'CWE-476': 0.40, 'CWE-119': 0.35, 'CWE-416': 0.25 },
  Maintainability:{ 'CWE-1000': 0.60, 'CWE-710': 0.40 },
  Portability:    { 'CWE-377': 0.50, 'CWE-538': 0.50 },
};

export const INIT_CWE = {
  'CWE-89':   0.72, 'CWE-79':   0.68, 'CWE-20':   0.81,
  'CWE-352':  0.55, 'CWE-601':  0.60, 'CWE-434':  0.48,
  'CWE-770':  0.85, 'CWE-400':  0.79, 'CWE-835':  0.90,
  'CWE-664':  0.50, 'CWE-667':  0.67,
  'CWE-476':  0.88, 'CWE-119':  0.76, 'CWE-416':  0.92,
  'CWE-1000': 0.65, 'CWE-710':  0.78,
  'CWE-377':  0.52, 'CWE-538':  0.56,
};
