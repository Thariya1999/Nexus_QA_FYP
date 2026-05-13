const express = require('express');
const { optionalAuth } = require('../middleware/auth');
const { scanCode } = require('../utils/scanner');
const AnalysisResult = require('../models/AnalysisResult');
const router = express.Router();

// Scan code
router.post('/scan', optionalAuth, async (req, res) => {
  try {
    const { code, language } = req.body;
    if (!code || typeof code !== 'string') return res.status(400).json({ error: 'Code is required' });
    if (code.length > 100000) return res.status(400).json({ error: 'Code too large (max 100KB)' });

    const issues = scanCode(code);
    const ec = issues.filter(i => i.severity === 'error').length;
    const wc = issues.filter(i => i.severity === 'warning').length;
    const ic = issues.filter(i => i.severity === 'info').length;

    // Save to DB if possible
    try {
      const result = new AnalysisResult({
        user: req.user ? req.user._id : null,
        language: language || 'javascript',
        issueCount: issues.length,
        errorCount: ec,
        warningCount: wc,
        infoCount: ic,
        issues
      });
      await result.save();
    } catch (_) { /* DB might be unavailable, continue */ }

    res.json({ issues, summary: { total: issues.length, errors: ec, warnings: wc, info: ic }, language: language || 'javascript' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's analysis history
router.get('/history', optionalAuth, async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Login required to view history' });
    const results = await AnalysisResult.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20).select('-issues');
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
