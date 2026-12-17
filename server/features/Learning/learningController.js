const Learning = require('../../models/Learning');
require('../../models/Roadmap');
require('../../models/Challenge');
const UserProgress = require('../../models/UserProgress');
const mongoose = require('mongoose');
const { signFileFields, signFileList } = require('../../services/upload');
const { parsePagination, escapeRegex } = require('../../middleware/validation');
const { publicErrorMessage } = require('../../utils/errors');

const isObjectId = id => mongoose.Types.ObjectId.isValid(id);
const editableFields = [
  'title', 'description', 'provider', 'link', 'type', 'level', 'difficulty',
  'category', 'estimatedWeeks', 'steps', 'xpReward', 'instructions', 'status',
  'featured', 'tags', 'image'
];

function pickEditableFields(source = {}) {
  return editableFields.reduce((result, field) => {
    if (Object.prototype.hasOwnProperty.call(source, field)) result[field] = source[field];
    return result;
  }, {});
}

function publishedOrRequested(query, req, status) {
  query.status = req.user?.role === 'admin' && status ? status : 'published';
}

exports.getResources = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, type, level, status } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: escapeRegex(search), $options: 'i' } },
        { description: { $regex: escapeRegex(search), $options: 'i' } },
        { provider: { $regex: escapeRegex(search), $options: 'i' } }
      ];
    }
    if (type) query.type = type;
    else query.type = { $nin: ['roadmap', 'challenge'] };
    if (level) query.level = level;
    publishedOrRequested(query, req, status);

    const pagination = parsePagination({ page, limit });
    const resources = await Learning.find(query)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .sort({ featured: -1, createdAt: -1 });

    const total = await Learning.countDocuments(query);

    res.json({
      data: { resources: await signFileList(resources, ['image']) },
      pagination: { page: pagination.page, limit: pagination.limit, total }
    });
  } catch (error) {
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.getResource = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid resource id' });
    }
    const resource = await Learning.findOne({
      _id: req.params.id,
      ...(req.user?.role === 'admin' ? {} : { status: 'published' })
    });
    if (!resource) return res.status(404).json({ error: 'Not found' });
    resource.clicks += 1;
    await resource.save();
    res.json({ data: await signFileFields(resource, ['image']) });
  } catch (error) {
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.getRoadmaps = async (req, res) => {
  try {
    const { page = 1, limit = 100, search, difficulty, status } = req.query;
    const query = { type: 'roadmap' };

    if (search) {
      query.$or = [
        { title: { $regex: escapeRegex(search), $options: 'i' } },
        { description: { $regex: escapeRegex(search), $options: 'i' } }
      ];
    }
    if (difficulty) query.difficulty = difficulty;
    publishedOrRequested(query, req, status);

    const pagination = parsePagination({ page, limit }, { defaultLimit: 100 });
    const roadmaps = await Learning.find(query)
      .sort({ featured: -1, createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit);

    const total = await Learning.countDocuments(query);
    res.json({ data: { roadmaps: await signFileList(roadmaps, ['image']) }, pagination: { page: pagination.page, limit: pagination.limit, total } });
  } catch (error) {
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.createRoadmap = async (req, res) => {
  try {
    const roadmap = await Learning.create({ ...pickEditableFields(req.body), type: 'roadmap', level: req.body.difficulty || 'beginner' });
    res.status(201).json({ data: { roadmap: await signFileFields(roadmap, ['image']) } });
  } catch (error) {
    res.status(400).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.updateRoadmap = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid roadmap id' });
    const roadmap = await Learning.findOneAndUpdate(
      { _id: req.params.id, type: 'roadmap' },
      { ...pickEditableFields(req.body), type: 'roadmap', updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });
    res.json({ data: { roadmap: await signFileFields(roadmap, ['image']) } });
  } catch (error) {
    res.status(400).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.deleteRoadmap = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid roadmap id' });
    const roadmap = await Learning.findOneAndDelete({ _id: req.params.id, type: 'roadmap' });
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });
    res.json({ message: 'Roadmap deleted' });
  } catch (error) {
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.getChallenges = async (req, res) => {
  try {
    const { page = 1, limit = 100, search, difficulty, category, status } = req.query;
    const query = { type: 'challenge' };

    if (search) {
      query.$or = [
        { title: { $regex: escapeRegex(search), $options: 'i' } },
        { description: { $regex: escapeRegex(search), $options: 'i' } }
      ];
    }
    if (difficulty) query.difficulty = difficulty;
    if (category) query.category = category;
    publishedOrRequested(query, req, status);

    const pagination = parsePagination({ page, limit }, { defaultLimit: 100 });
    const challenges = await Learning.find(query)
      .sort({ featured: -1, createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit);

    const total = await Learning.countDocuments(query);
    res.json({ data: { challenges: await signFileList(challenges, ['image']) }, pagination: { page: pagination.page, limit: pagination.limit, total } });
  } catch (error) {
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.createChallenge = async (req, res) => {
  try {
    const challenge = await Learning.create({ ...pickEditableFields(req.body), type: 'challenge', level: req.body.difficulty || 'beginner' });
    res.status(201).json({ data: { challenge: await signFileFields(challenge, ['image']) } });
  } catch (error) {
    res.status(400).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.updateChallenge = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid challenge id' });
    const challenge = await Learning.findOneAndUpdate(
      { _id: req.params.id, type: 'challenge' },
      { ...pickEditableFields(req.body), type: 'challenge', updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });
    res.json({ data: { challenge: await signFileFields(challenge, ['image']) } });
  } catch (error) {
    res.status(400).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.deleteChallenge = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid challenge id' });
    const challenge = await Learning.findOneAndDelete({ _id: req.params.id, type: 'challenge' });
    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });
    res.json({ message: 'Challenge deleted' });
  } catch (error) {
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.getUserProgress = async (req, res) => {
  try {
    const { page = 1, limit = 200, search, contentType } = req.query;
    const filter = req.user?.role === 'admin' ? {} : { user: req.userId };

    if (contentType === 'roadmap') filter.roadmapId = { $ne: null };
    if (contentType === 'challenge') filter.challengeId = { $ne: null };

    const pagination = parsePagination({ page, limit }, { defaultLimit: 100 });
    const rows = await UserProgress.find(filter)
      .populate('user', 'name username displayName email')
      .populate('roadmapId', 'title desc description topics steps')
      .populate('challengeId', 'title desc description testCases')
      .sort({ lastUpdated: -1, updatedAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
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
      pagination: { page: pagination.page, limit: pagination.limit, total: normalized.length }
    });
  } catch (error) {
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { roadmapId, challengeId, progress = 0 } = req.body;
    if ((roadmapId && challengeId) || (!roadmapId && !challengeId)) {
      return res.status(400).json({ error: 'Exactly one roadmapId or challengeId is required' });
    }

    const contentId = roadmapId || challengeId;
    if (!isObjectId(contentId)) return res.status(400).json({ error: 'Invalid content id' });
    const content = await Learning.findOne({ _id: contentId, type: roadmapId ? 'roadmap' : 'challenge', status: 'published' }).select('_id');
    if (!content) return res.status(404).json({ error: 'Learning content not found' });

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
    res.status(400).json({ error: publicErrorMessage(error, 'Learning request failed') });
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
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.createResource = async (req, res) => {
  try {
    const resource = new Learning(pickEditableFields(req.body));
    await resource.save();
    res.status(201).json({ data: await signFileFields(resource, ['image']) });
  } catch (error) {
    res.status(400).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.updateResource = async (req, res) => {
  try {
    const resource = await Learning.findByIdAndUpdate(
      req.params.id,
      { ...pickEditableFields(req.body), updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!resource) return res.status(404).json({ error: 'Not found' });
    res.json({ data: await signFileFields(resource, ['image']) });
  } catch (error) {
    res.status(400).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};

exports.deleteResource = async (req, res) => {
  try {
    const resource = await Learning.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: publicErrorMessage(error, 'Learning request failed') });
  }
};
