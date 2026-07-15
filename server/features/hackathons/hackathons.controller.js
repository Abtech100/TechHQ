const Hackathon = require('../../models/Hackathon');
const { signFileFields, signFileList } = require('../../services/upload');
const cache = require('../../services/cache');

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
    if (track && track !== 'all') filter.tracks = { $in: [new RegExp(track, 'i')] };
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { org: { $regex: search, $options: 'i' } },
        { tracks: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const hackathons = await Hackathon.find(filter).sort({ deadline: 1 });
    const payload = { status: 'success', data: { hackathons: signFileList(hackathons, ['image']) } };
    cache.set(cacheKey, payload, 60000);
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.createHackathon = async (req, res) => {
  try {
    const hackathon = new Hackathon(req.body);
    await hackathon.save();
    clearHackathonCache();
    res.status(201).json({ status: 'success', data: { hackathon: signFileFields(hackathon, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateHackathon = async (req, res) => {
  try {
    const hackathon = await Hackathon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!hackathon) return res.status(404).json({ status: 'error', message: 'Hackathon not found' });
    clearHackathonCache();
    res.status(200).json({ status: 'success', data: { hackathon: signFileFields(hackathon, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.deleteHackathon = async (req, res) => {
  try {
    await Hackathon.findByIdAndDelete(req.params.id);
    clearHackathonCache();
    res.status(200).json({ status: 'success', message: 'Hackathon deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.trackClick = async (req, res) => {
  try {
    await Hackathon.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } });
    res.status(200).json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
