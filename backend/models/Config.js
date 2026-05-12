const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, default: 'My Configuration' },
  fileName: { type: String },
  weights: { type: mongoose.Schema.Types.Mixed, required: true },
  tqi: { type: Number },
  factors: { type: mongoose.Schema.Types.Mixed },
  updatedAt: { type: Date, default: Date.now }
});

configSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Config', configSchema);
