const Announcement = require('../../models/Announcement');
const { signFileFields, signFileList } = require('../../services/upload');
const { publicErrorMessage } = require('../../utils/errors');

const editableFields = ['title', 'body', 'schedule', 'status', 'targetSegment', 'image'];
const pickEditableFields = source => Object.fromEntries(editableFields
  .filter(field => Object.prototype.hasOwnProperty.call(source, field))
  .map(field => [field, source[field]]));

exports.createAnnouncement = async (req, res) => {
  try {
    const announcement = new Announcement({
      ...pickEditableFields(req.body),
      author: req.userId
    });
    await announcement.save();
    res.status(201).json({ status: 'success', data: { announcement: await signFileFields(announcement, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to create announcement') });
  }
};

exports.getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.status(200).json({ status: 'success', data: { announcements: await signFileList(announcements, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to fetch announcements') });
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
    res.status(200).json({ status: 'success', data: { announcements: await signFileList(announcements, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to fetch announcements') });
  }
};

exports.updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, pickEditableFields(req.body), { new: true, runValidators: true });
    if (!announcement) return res.status(404).json({ status: 'error', message: 'Announcement not found' });
    res.status(200).json({ status: 'success', data: { announcement: await signFileFields(announcement, ['image']) } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to update announcement') });
  }
};

exports.deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: 'success', message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to delete announcement') });
  }
};
