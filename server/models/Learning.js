const express = require('express');
const router = express.Router();
const Learning = require('../models/Learning');
const Roadmap = require('../models/Roadmap');
const Challenge = require('../models/Challenge');
const Resource = require('../models/Resource');
const UserProgress = require('../models/UserProgress');
const mongoose = require('mongoose');
const learningSchema = new mongoose.Schema({
  // ...
});


// GET ALL LEARNING CONTENT
router.get('/', async (req, res) => {
  try {
    const [roadmaps, challenges, resources] = await Promise.all([
      Roadmap.find().sort({ difficulty: 1 }),
      Challenge.find().sort({ xp: -1 }),
      Resource.find().sort({ createdAt: -1 })
    ]);

    res.json({
      success: true,
      data: { roadmaps, challenges, resources }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CREATE / UPDATE LEARNING CONTENT
router.post('/', async (req, res) => {
  try {
    const { type, ...data } = req.body;
    let item;
    if (type === 'roadmap') item = await new Roadmap(data).save();
    else if (type === 'challenge') item = await new Challenge(data).save();
    else if (type === 'resource') item = await new Resource(data).save();
    else return res.status(400).json({ success: false, error: 'Invalid type' });

    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// USER PROGRESS
router.post('/progress', async (req, res) => {
  try {
    const { userId, roadmapId, progress } = req.body;
    const updated = await UserProgress.findOneAndUpdate(
      { user: userId, roadmapId },
      { progress, lastUpdated: Date.now(), completed: progress >= 100 },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// List roadmaps
router.get('/roadmaps', async (req, res) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const items = await Learning.find({ type: 'roadmap' })
      .skip((page-1)*limit).limit(Number(limit)).lean();
    res.json(items);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// List challenges
router.get('/challenges', async (req, res) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const items = await Learning.find({ type: 'challenge' })
      .skip((page-1)*limit).limit(Number(limit)).lean();
    res.json(items);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// List resources
router.get('/resources', async (req, res) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const items = await Learning.find({ type: 'resource' })
      .skip((page-1)*limit).limit(Number(limit)).lean();
    res.json(items);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// Per-item route must come after specific list routes
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // validate id first
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid id format' });
    }
    const item = await Learning.findById(id).lean();
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

module.exports = router;
module.exports = mongoose.models.Learning || mongoose.model('Learning', learningSchema);
