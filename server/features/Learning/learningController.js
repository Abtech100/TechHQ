const Learning = require('../../models/Learning');
require('../../models/Roadmap');
require('../../models/Challenge');
const UserProgress = require('../../models/UserProgress');
const mongoose = require('mongoose');
const { signFileFields, signFileList } = require('../../services/upload');

const isObjectId = id => mongoose.Types.ObjectId.isValid(id);

exports.getResources = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, type, level, status } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { provider: { $regex: search, $options: 'i' } }
      ];
    }
    if (type) query.type = type;
    else query.type = { $nin: ['roadmap', 'challenge'] };
    if (level) query.level = level;
    if (status) query.status = status;
    else query.status = 'published';

    const skip = (page - 1) * limit;
    const resources = await Learning.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ featured: -1, createdAt: -1 });

    const total = await Learning.countDocuments(query);

    res.json({
      data: { resources: signFileList(resources, ['image']) },
      pagination: { page: Number(page), limit: Number(limit), total }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getResource = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid resource id' });
    }
    const resource = await Learning.findById(req.params.id);
    if (!resource) return res.status(404).json({ error: 'Not found' });
    resource.clicks += 1;
    await resource.save();
    res.json({ data: signFileFields(resource, ['image']) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getRoadmaps = async (req, res) => {
  try {
    const { page = 1, limit = 100, search, difficulty, status } = req.query;
    const query = { type: 'roadmap' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (difficulty) query.difficulty = difficulty;
    if (status) query.status = status;
    else query.status = 'published';

    const skip = (Number(page) - 1) * Number(limit);
    const roadmaps = await Learning.find(query)
      .sort({ featured: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Learning.countDocuments(query);
    res.json({ data: { roadmaps: signFileList(roadmaps, ['image']) }, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createRoadmap = async (req, res) => {
  try {
    const roadmap = await Learning.create({ ...req.body, type: 'roadmap', level: req.body.difficulty || 'beginner' });
    res.status(201).json({ data: { roadmap: signFileFields(roadmap, ['image']) } });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.updateRoadmap = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid roadmap id' });
    const roadmap = await Learning.findOneAndUpdate(
      { _id: req.params.id, type: 'roadmap' },
      { ...req.body, type: 'roadmap', updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });
    res.json({ data: { roadmap: signFileFields(roadmap, ['image']) } });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteRoadmap = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid roadmap id' });
    const roadmap = await Learning.findOneAndDelete({ _id: req.params.id, type: 'roadmap' });
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });
    res.json({ message: 'Roadmap deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getChallenges = async (req, res) => {
  try {
    const { page = 1, limit = 100, search, difficulty, category, status } = req.query;
    const query = { type: 'challenge' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (difficulty) query.difficulty = difficulty;
    if (category) query.category = category;
    if (status) query.status = status;
    else query.status = 'published';

    const skip = (Number(page) - 1) * Number(limit);
    const challenges = await Learning.find(query)
      .sort({ featured: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Learning.countDocuments(query);
    res.json({ data: { challenges: signFileList(challenges, ['image']) }, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createChallenge = async (req, res) => {
  try {
    const challenge = await Learning.create({ ...req.body, type: 'challenge', level: req.body.difficulty || 'beginner' });
    res.status(201).json({ data: { challenge: signFileFields(challenge, ['image']) } });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.updateChallenge = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid challenge id' });
    const challenge = await Learning.findOneAndUpdate(
      { _id: req.params.id, type: 'challenge' },
      { ...req.body, type: 'challenge', updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });
    res.json({ data: { challenge: signFileFields(challenge, ['image']) } });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteChallenge = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid challenge id' });
    const challenge = await Learning.findOneAndDelete({ _id: req.params.id, type: 'challenge' });
    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });
    res.json({ message: 'Challenge deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserProgress = async (req, res) => {
  try {
    const { page = 1, limit = 200, search, contentType } = req.query;
    const filter = req.user?.role === 'admin' ? {} : { user: req.userId };

    if (contentType === 'roadmap') filter.roadmapId = { $ne: null };
    if (contentType === 'challenge') filter.challengeId = { $ne: null };

    const skip = (Number(page) - 1) * Number(limit);
    const rows = await UserProgress.find(filter)
      .populate('user', 'name username displayName email')
      .populate('roadmapId', 'title desc description topics steps')
      .populate('challengeId', 'title desc description testCases')
      .sort({ lastUpdated: -1, updatedAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    const normalized = rows.map(row => {
      const content = row.roadmapId || row.challengeId || null;
      const type = row.roadmapId ? 'roadmap' : 'challenge';
      const totalSteps = type === 'roadmap'
        ? (content?.steps?.length || content?.topics?.length || 1)
        : (content?.testCases?.length || 1);
      const progressPercent = Math.max(0, Math.min(100, Number(row.progress || 0)));

      return {
        _id: row._id,
        user: row.user,
        content,
        contentType: type,
        contentTitle: content?.title || 'Unknown',
        progressPercent,
        completedSteps: Math.round((progressPercent / 100) * totalSteps),
        totalSteps,
        startedAt: row.createdAt,
        lastActiveAt: row.lastUpdated || row.updatedAt,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        completed: row.completed,
        xpEarned: row.xpEarned || 0
      };
    }).filter(row => {
      if (!search) return true;
      const term = search.toLowerCase();
      return [
        row.user?.name,
        row.user?.username,
        row.user?.displayName,
        row.user?.email,
        row.contentTitle
      ].some(value => String(value || '').toLowerCase().includes(term));
    });

    res.json({
      data: { progress: normalized },
      pagination: { page: Number(page), limit: Number(limit), total: normalized.length }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { roadmapId, challengeId, progress = 0 } = req.body;
    if (!roadmapId && !challengeId) {
      return res.status(400).json({ error: 'roadmapId or challengeId is required' });
    }

    const value = Math.max(0, Math.min(100, Number(progress) || 0));
    const filter = {
      user: req.userId,
      ...(roadmapId ? { roadmapId } : { challengeId })
    };

    const updated = await UserProgress.findOneAndUpdate(
      filter,
      { progress: value, completed: value >= 100, lastUpdated: new Date() },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({ data: { progress: updated } });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteProgress = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid progress id' });
    }

    const deleted = await UserProgress.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Progress not found' });
    res.json({ message: 'Progress reset' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createResource = async (req, res) => {
  try {
    const resource = new Learning(req.body);
    await resource.save();
    res.status(201).json({ data: signFileFields(resource, ['image']) });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.updateResource = async (req, res) => {
  try {
    const resource = await Learning.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!resource) return res.status(404).json({ error: 'Not found' });
    res.json({ data: signFileFields(resource, ['image']) });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteResource = async (req, res) => {
  try {
    const resource = await Learning.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
