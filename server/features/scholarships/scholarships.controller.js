const Scholarship = require('../../models/Scholarship');

exports.getAllScholarships = async (req, res) => {
  try {
    const { featured, expired, search } = req.query;
    const filter = {};
    if (featured === 'true') filter.featured = true;
    if (expired === 'true') filter.expired = true;
    if (expired === 'false') filter.expired = false;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const scholarships = await Scholarship.find(filter).sort({ deadline: 1 });
    res.status(200).json({ status: 'success', data: { scholarships } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.createScholarship = async (req, res) => {
  try {
    const scholarship = new Scholarship(req.body);
    await scholarship.save();
    res.status(201).json({ status: 'success', data: { scholarship } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!scholarship) return res.status(404).json({ status: 'error', message: 'Scholarship not found' });
    res.status(200).json({ status: 'success', data: { scholarship } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.deleteScholarship = async (req, res) => {
  try {
    await Scholarship.findByIdAndDelete(req.params.id);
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
