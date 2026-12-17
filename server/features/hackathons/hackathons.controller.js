const Hackathon = require('../../models/Hackathon');
const { signFileFields, signFileList } = require('../../services/upload');
const cache = require('../../services/cache');
const { parsePagination, escapeRegex } = require('../../middleware/validation');
const { publicErrorMessage } = require('../../utils/errors');

const editableFields = ['title', 'org', 'emoji', 'color', 'status', 'mode', 'region', 'tracks', 'prize', 'currency', 'prizeLabel', 'teamMin', 'teamMax', 'deadline', 'startDate', 'endDate', 'featured', 'participants', 'description', 'requirements', 'image', 'link'];
const pickEditableFields = source => Object.fromEntries(editableFields
  .filter(field => Object.prototype.hasOwnProperty.call(source, field))
  .map(field => [field, source[field]]));

function clearHackathonCache() {
  cache.del('hackathons:public:');
}

exports.getAllHackathons = async (req, res) => {
  try {
    const cacheKey = `hackathons:public:${req.originalUrl}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.status(200).json(cached);

    const { featured, status, mode, region, track, search } = req.query;
    const filter = {};
    
    if (featured === 'true') filter.featured = true;
    if (status && status !== 'all') filter.status = status;
    if (mode && mode !== 'all') filter.mode = mode;
    if (region && region !== 'all') filter.region = region;
    if (track && track !== 'all') filter.tracks = { $in: [new RegExp(escapeRegex(track), 'i')] };
    
    if (search) {
      filter.$or = [
        { title: { $regex: escapeRegex(search), $options: 'i' } },
        { org: { $regex: escapeRegex(search), $options: 'i' } },
        { tracks: { $in: [new RegExp(escapeRegex(search), 'i')] } }
      ];
    }

    const pagination = parsePagination(req.query, { defaultLimit: 50 });
    const [hackathons, total] = await Promise.all([
      Hackathon.find(filter).sort({ deadline: 1 }).skip(pagination.skip).limit(pagination.limit),
      Hackathon.countDocuments(filter)
    ]);
    const payload = { status: 'success', data: { hackathons: await signFileList(hackathons, ['image']), pagination: { total, page: pagination.page, limit: pagination.limit, pages: Math.ceil(total / pagination.limit) } } };
    cache.set(cacheKey, payload, 60000);
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to fetch hackathons') });
  }
};

exports.createHackathon = async (req, res) => {
  try {
    const hackathon = new Hackathon(pickEditableFields(req.body));
    await hackathon.save();
    clearHackathonCache();
    res.status(201).json({ status: 'success', data: { hackathon: await signFileFields(hackathon, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to create hackathon') });
  }
};

exports.updateHackathon = async (req, res) => {
  try {
    const hackathon = await Hackathon.findByIdAndUpdate(req.params.id, pickEditableFields(req.body), { new: true, runValidators: true });
    if (!hackathon) return res.status(404).json({ status: 'error', message: 'Hackathon not found' });
    clearHackathonCache();
    res.status(200).json({ status: 'success', data: { hackathon: await signFileFields(hackathon, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to update hackathon') });
  }
};

exports.deleteHackathon = async (req, res) => {
  try {
    const hackathon = await Hackathon.findByIdAndDelete(req.params.id);
    if (!hackathon) return res.status(404).json({ status: 'error', message: 'Hackathon not found' });
    clearHackathonCache();
    res.status(200).json({ status: 'success', message: 'Hackathon deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to delete hackathon') });
  }
};

exports.trackClick = async (req, res) => {
  try {
    const hackathon = await Hackathon.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } });
    if (!hackathon) return res.status(404).json({ status: 'error', message: 'Hackathon not found' });
    res.status(200).json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to track hackathon click') });
  }
};
