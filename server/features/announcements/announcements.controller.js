const Announcement = require('../../models/Announcement');
const { signFileFields, signFileList } = require('../../services/upload');

exports.createAnnouncement = async (req, res) => {
  try {
    const announcement = new Announcement({
      ...req.body,
      author: req.userId
    });
    await announcement.save();
    res.status(201).json({ status: 'success', data: { announcement: signFileFields(announcement, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.status(200).json({ status: 'success', data: { announcements: signFileList(announcements, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getActiveAnnouncements = async (req, res) => {
  try {
    const now = new Date();
    const announcements = await Announcement.find({
      status: 'published',
      $or: [
        { schedule: { $exists: false } },
        { schedule: { $lte: now } }
      ]
    }).sort({ createdAt: -1 });
    res.status(200).json({ status: 'success', data: { announcements: signFileList(announcements, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!announcement) return res.status(404).json({ status: 'error', message: 'Announcement not found' });
    res.status(200).json({ status: 'success', data: { announcement: signFileFields(announcement, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: 'success', message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
