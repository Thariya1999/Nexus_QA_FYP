const LOCAL_RULES = [
  { id: 1,  pat: /query\s*=.*\+.*req\.|execute\s*\(.*\+|db\.\w+\s*\(.*\+/i,     sev: 'error',   cwe: 'CWE-89',   title: 'SQL Injection',             desc: 'User input concatenated into SQL query without sanitization.',       sugg: 'Use parameterized queries or prepared statements instead of string concatenation.' },
  { id: 2,  pat: /innerHTML\s*=|document\.write\s*\(/i,                           sev: 'error',   cwe: 'CWE-79',   title: 'Cross-Site Scripting (XSS)', desc: 'Unsanitized data assigned directly to innerHTML.',                   sugg: 'Use textContent or a sanitizer library (e.g. DOMPurify) instead of innerHTML.' },
  { id: 3,  pat: /\beval\s*\(/i,                                                  sev: 'error',   cwe: 'CWE-95',   title: 'Code Injection via eval()', desc: 'eval() executes arbitrary code strings.',                           sugg: 'Replace eval() with JSON.parse() or a safer alternative.' },
  { id: 4,  pat: /exec\s*\(.*req\.|execSync\s*\(.*\+/i,                          sev: 'error',   cwe: 'CWE-78',   title: 'OS Command Injection',       desc: 'User-controlled data passed to a shell function.',                  sugg: 'Never pass user input to exec/spawn. Validate all arguments.' },
  { id: 5,  pat: /password\s*=\s*['"`][^'"`]{4,}['"`]|secret\s*=\s*['"`][^'"`]{4,}['"`]|token\s*=\s*['"`][A-Za-z0-9_\-]{8,}['"`]/i, sev: 'error', cwe: 'CWE-312', title: 'Hardcoded Credential', desc: 'Sensitive value hardcoded in source code.', sugg: 'Move secrets to environment variables or a secrets manager.' },
  { id: 6,  pat: /http:\/\/(?!localhost|127\.)/i,                                 sev: 'warning', cwe: 'CWE-319',  title: 'Cleartext HTTP',             desc: 'Data sent over HTTP instead of HTTPS.',                             sugg: 'Use HTTPS for all external requests.' },
  { id: 7,  pat: /Math\.random\s*\(\)/i,                                          sev: 'warning', cwe: 'CWE-338',  title: 'Weak Random Generator',     desc: 'Math.random() is not cryptographically secure.',                   sugg: 'Use crypto.getRandomValues() for security tokens.' },
  { id: 8,  pat: /catch\s*\([^)]*\)\s*\{\s*\}/i,                                 sev: 'warning', cwe: 'CWE-390',  title: 'Empty Catch Block',          desc: 'Exception silently swallowed.',                                     sugg: 'Log the error and handle or rethrow it properly.' },
  { id: 9,  pat: /console\.log/i,                                                 sev: 'info',    cwe: 'CWE-532',  title: 'Debug Log Statement',        desc: 'May expose sensitive data in production.',                          sugg: 'Remove or guard debug logs with an environment check.' },
  { id: 10, pat: /TODO|FIXME|HACK/i,                                              sev: 'info',    cwe: 'CWE-1068', title: 'Unresolved TODO/FIXME',      desc: 'Technical debt marker found.',                                      sugg: 'Resolve or track in your issue tracker before production.' },
];

export function localScan(code) {
  const lines = code.split('\n');
  const found = [];
  lines.forEach((line, idx) => {
    LOCAL_RULES.forEach(rule => {
      if (rule.pat.test(line) && !found.find(f => f.ruleId === rule.id && f.line === idx + 1)) {
        found.push({
          id: found.length + 1,
          ruleId: rule.id,
          line: idx + 1,
          col: Math.max(0, line.search(rule.pat)) + 1,
          severity: rule.sev,
          cwe: rule.cwe,
          title: rule.title,
          desc: rule.desc,
          suggestion: rule.sugg,
          snippet: line.trim().slice(0, 55),
        });
      }
    });
  });
  return found.sort((a, b) =>
    ({ error: 0, warning: 1, info: 2 }[a.severity] - { error: 0, warning: 1, info: 2 }[b.severity] || a.line - b.line)
  );
}
