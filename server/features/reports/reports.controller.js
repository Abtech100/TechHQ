const Report = require('../../models/Report');
const { publicErrorMessage } = require('../../utils/errors');

exports.createReport = async (req, res) => {
  try {
    const { type, contentId, reason, offender, title } = req.body;
    const existing = await Report.findOne({ reporter: req.userId, type, contentId, status: 'open' });
    if (existing) return res.status(409).json({ status: 'error', message: 'You have already reported this item' });
    const report = new Report({
      type,
      contentId,
      reason,
      reporter: req.userId,
      offender,
      title
    });
    await report.save();
    res.status(201).json({ status: 'success', message: 'Report submitted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to submit report') });
  }
};

exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'name email')
      .populate('offender', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ status: 'success', data: { reports } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to fetch reports') });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const allowed = ['status', 'adminNote', 'responseToReporter'];
    const update = Object.fromEntries(allowed.filter(field => Object.prototype.hasOwnProperty.call(req.body, field)).map(field => [field, req.body[field]]));
    const report = await Report.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!report) return res.status(404).json({ status: 'error', message: 'Report not found' });
    res.status(200).json({ status: 'success', data: { report } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to update report') });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    await Report.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: 'success', message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Failed to delete report') });
  }
};
