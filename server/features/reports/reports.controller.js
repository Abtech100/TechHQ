const Report = require('../../models/Report');

exports.createReport = async (req, res) => {
  try {
    const { type, contentId, reason, offender, title } = req.body;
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
    res.status(500).json({ status: 'error', message: error.message });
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
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!report) return res.status(404).json({ status: 'error', message: 'Report not found' });
    res.status(200).json({ status: 'success', data: { report } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    await Report.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: 'success', message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
