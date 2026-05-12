const RULES = [
  { id:1, pat:/query\s*=.*\+.*req\.|execute\s*\(.*\+|db\.\w+\s*\(.*\+/i, sev:"error", cwe:"CWE-89", title:"SQL Injection", desc:"User input concatenated into SQL query without sanitization.", sugg:"Use parameterized queries or prepared statements instead of string concatenation." },
  { id:2, pat:/innerHTML\s*=|document\.write\s*\(/i, sev:"error", cwe:"CWE-79", title:"Cross-Site Scripting (XSS)", desc:"Unsanitized data assigned directly to innerHTML or document.write.", sugg:"Use textContent or a sanitizer library (e.g. DOMPurify) instead of innerHTML." },
  { id:3, pat:/\beval\s*\(/i, sev:"error", cwe:"CWE-95", title:"Code Injection via eval()", desc:"eval() executes arbitrary code — dangerous with any external input.", sugg:"Replace eval() with JSON.parse() or a safer alternative." },
  { id:4, pat:/exec\s*\(.*req\.|spawn\s*\(.*req\.|execSync\s*\(.*\+/i, sev:"error", cwe:"CWE-78", title:"OS Command Injection", desc:"User-controlled data passed to a shell execution function.", sugg:"Never pass user input to exec/spawn. Validate and sanitize all arguments." },
  { id:5, pat:/password\s*=\s*['"`][^'"`]{4,}['"`]|api_key\s*=\s*['"`]|secret\s*=\s*['"`][^'"`]{4,}['"`]|token\s*=\s*['"`][A-Za-z0-9_\-]{8,}['"`]/i, sev:"error", cwe:"CWE-312", title:"Hardcoded Credential", desc:"Sensitive value (password/token/key) appears hardcoded in source code.", sugg:"Move secrets to environment variables or a secrets manager. Never commit them." },
  { id:6, pat:/http:\/\/(?!localhost|127\.)/i, sev:"warning", cwe:"CWE-319", title:"Cleartext HTTP Transmission", desc:"Data sent over HTTP instead of HTTPS — vulnerable to interception.", sugg:"Use HTTPS for all external requests. Force TLS in your server config." },
  { id:7, pat:/Math\.random\s*\(\)/i, sev:"warning", cwe:"CWE-338", title:"Weak Pseudo-Random Generator", desc:"Math.random() is not cryptographically secure.", sugg:"Use crypto.getRandomValues() or Node's crypto.randomBytes() for security tokens." },
  { id:8, pat:/catch\s*\([^)]*\)\s*\{\s*\}/i, sev:"warning", cwe:"CWE-390", title:"Empty Catch Block", desc:"Exception caught but ignored — may hide critical security failures.", sugg:"Log the error properly and handle or rethrow it. Never silently swallow exceptions." },
  { id:9, pat:/serialize\s*\(|unserialize\s*\(|pickle\.loads|yaml\.load\s*\([^,)]*\)/i, sev:"warning", cwe:"CWE-502", title:"Unsafe Deserialization", desc:"Deserializing untrusted data can lead to remote code execution.", sugg:"Validate data before deserializing. Use yaml.safe_load() instead of yaml.load()." },
  { id:10, pat:/path\.join\s*\(.*req\.|readFile\s*\(.*req\.|__dirname.*\+.*req\./i, sev:"warning", cwe:"CWE-22", title:"Path Traversal Risk", desc:"User input used in file path construction without sanitization.", sugg:"Use path.resolve() and verify the result stays within the intended directory." },
  { id:11, pat:/console\.log|System\.out\.print/i, sev:"info", cwe:"CWE-532", title:"Debug Log Statement", desc:"Logging statement may expose sensitive data in production logs.", sugg:"Remove or guard debug logs with an environment check (e.g. if (DEBUG))." },
  { id:12, pat:/TODO|FIXME|HACK|XXX/i, sev:"info", cwe:"CWE-1068", title:"Unresolved TODO / FIXME", desc:"Technical debt marker found — may indicate incomplete security logic.", sugg:"Resolve or track this in your issue tracker before production deployment." },
  { id:13, pat:/==\s*null(?!\s*\?)|!=\s*null(?!\s*\?)/i, sev:"info", cwe:"CWE-476", title:"Potential Null Dereference", desc:"Loose null comparison may lead to unexpected null dereference.", sugg:"Use strict null checks (=== null) or optional chaining (?.) to guard against null." },
  { id:14, pat:/setTimeout\s*\(.*['"`]|setInterval\s*\(.*['"`]/i, sev:"info", cwe:"CWE-95", title:"Timer with String Argument", desc:"Passing a string to setTimeout/setInterval invokes eval() internally.", sugg:"Always pass a function reference, not a string, to setTimeout/setInterval." },
];

function scanCode(code) {
  const lines = code.split('\n');
  const found = [];
  lines.forEach((line, idx) => {
    RULES.forEach(rule => {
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
          snippet: line.trim().slice(0, 80)
        });
      }
    });
  });
  found.sort((a, b) => ({ error:0, warning:1, info:2 }[a.severity] - { error:0, warning:1, info:2 }[b.severity] || a.line - b.line));
  return found;
}

module.exports = { scanCode };
