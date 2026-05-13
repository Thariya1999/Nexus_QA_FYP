const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  line: Number, col: Number, severity: String,
  cwe: String, title: String, desc: String,
  suggestion: String, snippet: String
}, { _id: false });

const analysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  language: { type: String, default: 'javascript' },
  codeHash: { type: String },
  issueCount: { type: Number, default: 0 },
  errorCount: { type: Number, default: 0 },
  warningCount: { type: Number, default: 0 },
  infoCount: { type: Number, default: 0 },
  issues: [issueSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AnalysisResult', analysisSchema);
