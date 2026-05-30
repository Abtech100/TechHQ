const Setting = require('../../models/Setting');

exports.getAllSettings = async (req, res) => {
  try {
    const settings = await Setting.find();
    const settingsMap = {};
    settings.forEach(s => { settingsMap[s.key] = s.value; });
    res.status(200).json({ status: 'success', data: { settings: settingsMap } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const updates = req.body; // { key: value, ... }
    const promises = Object.entries(updates).map(([key, value]) => {
      return Setting.findOneAndUpdate({ key }, { value }, { upsert: true, new: true });
    });
    await Promise.all(promises);
    res.status(200).json({ status: 'success', message: 'Settings updated' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getSetting = async (req, res) => {
  try {
    const setting = await Setting.findOne({ key: req.params.key });
    if (!setting) return res.status(404).json({ status: 'error', message: 'Setting not found' });
    res.status(200).json({ status: 'success', data: { value: setting.value } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
