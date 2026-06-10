const Learning = require('../../models/Learning');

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
    if (level) query.level = level;
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const resources = await Learning.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ featured: -1, createdAt: -1 });

    const total = await Learning.countDocuments(query);

    res.json({
      data: { resources },
      pagination: { page: Number(page), limit: Number(limit), total }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getResource = async (req, res) => {
  try {
    const resource = await Learning.findById(req.params.id);
    if (!resource) return res.status(404).json({ error: 'Not found' });
    resource.clicks += 1;
    await resource.save();
    res.json({ data: resource });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createResource = async (req, res) => {
  try {
    const resource = new Learning(req.body);
    await resource.save();
    res.status(201).json({ data: resource });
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
    res.json({ data: resource });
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