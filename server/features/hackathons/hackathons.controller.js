const Hackathon = require('../../models/Hackathon');

exports.getAllHackathons = async (req, res) => {
  try {
    const { featured, status, archived, search } = req.query;
    const filter = {};
    if (featured === 'true') filter.featured = true;
    if (status) filter.status = status;
    if (archived === 'true') filter.archived = true;
    if (archived === 'false') filter.archived = false;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const hackathons = await Hackathon.find(filter).sort({ deadline: 1 });
    res.status(200).json({ status: 'success', data: { hackathons } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.createHackathon = async (req, res) => {
  try {
    const hackathon = new Hackathon(req.body);
    await hackathon.save();
    res.status(201).json({ status: 'success', data: { hackathon } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateHackathon = async (req, res) => {
  try {
    const hackathon = await Hackathon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!hackathon) return res.status(404).json({ status: 'error', message: 'Hackathon not found' });
    res.status(200).json({ status: 'success', data: { hackathon } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.deleteHackathon = async (req, res) => {
  try {
    await Hackathon.findByIdAndDelete(req.params.id);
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
