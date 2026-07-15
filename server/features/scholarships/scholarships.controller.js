const Scholarship = require('../../models/Scholarship');
const { signFileFields, signFileList } = require('../../services/upload');
const cache = require('../../services/cache');

function clearScholarshipCache() {
  cache.del('scholarships:public:');
}

exports.getAllScholarships = async (req, res) => {
  try {
    const cacheKey = `scholarships:public:${req.originalUrl}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.status(200).json(cached);

    const { featured, status, region, field, minAmount, search } = req.query;
    const filter = {};
    
    if (featured === 'true') filter.featured = true;
    if (status) filter.status = status;
    if (region && region !== 'all') filter.region = region;
    if (field && field !== 'all') filter.field = field;
    if (minAmount) filter.amount = { $gte: Number(minAmount) };
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { org: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const scholarships = await Scholarship.find(filter).sort({ deadline: 1 });
    const payload = { status: 'success', data: { scholarships: signFileList(scholarships, ['image', 'fileUrl']) } };
    cache.set(cacheKey, payload, 60000);
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.createScholarship = async (req, res) => {
  try {
    const scholarship = new Scholarship(req.body);
    await scholarship.save();
    clearScholarshipCache();
    res.status(201).json({ status: 'success', data: { scholarship: signFileFields(scholarship, ['image', 'fileUrl']) } });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ status: 'error', message: error.message });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!scholarship) return res.status(404).json({ status: 'error', message: 'Scholarship not found' });
    clearScholarshipCache();
    res.status(200).json({ status: 'success', data: { scholarship: signFileFields(scholarship, ['image', 'fileUrl']) } });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ status: 'error', message: error.message });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.deleteScholarship = async (req, res) => {
  try {
    await Scholarship.findByIdAndDelete(req.params.id);
    clearScholarshipCache();
    res.status(200).json({ status: 'success', message: 'Scholarship deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.trackClick = async (req, res) => {
  try {
    await Scholarship.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } });
    res.status(200).json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
