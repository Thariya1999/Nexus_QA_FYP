const express = require('express');
const { protect } = require('../middleware/auth');
const Config = require('../models/Config');
const router = express.Router();

// Save config (login required)
router.post('/save', protect, async (req, res) => {
  try {
    const { weights, tqi, factors, fileName, name } = req.body;
    if (!weights) return res.status(400).json({ error: 'Weights are required' });
    let config = await Config.findOne({ user: req.user._id });
    if (config) {
      config.weights = weights; config.tqi = tqi; config.factors = factors;
      config.fileName = fileName; config.name = name || config.name;
    } else {
      config = new Config({ user: req.user._id, weights, tqi, factors, fileName, name: name || 'My Configuration' });
    }
    await config.save();
    res.json({ message: 'Configuration saved', config });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get saved config
router.get('/load', protect, async (req, res) => {
  try {
    const config = await Config.findOne({ user: req.user._id });
    if (!config) return res.status(404).json({ error: 'No saved configuration found' });
    res.json({ config });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete config
router.delete('/delete', protect, async (req, res) => {
  try {
    await Config.findOneAndDelete({ user: req.user._id });
    res.json({ message: 'Configuration deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
