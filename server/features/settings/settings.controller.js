const Setting = require('../../models/Setting');
const { getSignedReadUrl } = require('../../services/upload');
const cache = require('../../services/cache');
const AuditLog = require('../../models/AuditLog');
const { sanitizeSetting } = require('../../services/settingsValidation');
const { publicErrorMessage } = require('../../utils/errors');

const publicImageSettings = new Set(['heroBackgroundImage']);
const publicSettingKeys = [
  'siteName',
  'siteTagline',
  'siteLogo',
  'heroBackgroundImage',
  'heroTitleLine1',
  'heroTitleLine2',
  'heroSubtitle',
  'heroPrimaryCtaLabel',
  'heroSecondaryCtaLabel',
  'heroSecondaryCtaUrl',
  'heroStatMembers',
  'heroStatScholarships',
  'heroStatHackathons',
  'heroStatResources',
  'seoTitle',
  'seoDescription'
];
const publicSettingsCacheTtl = Number(process.env.PUBLIC_SETTINGS_CACHE_TTL_MS) || 60000;
async function resolvePublicSetting(key, value) {
  if (!publicImageSettings.has(key) || !value || typeof value !== 'string') {
    return value;
  }

  if (/^https?:\/\//i.test(value) || value.startsWith('/uploads/') || value.startsWith('data:')) {
    return value;
  }

  try {
    return await getSignedReadUrl(value);
  } catch (error) {
    return value;
  }
}

exports.getAllSettings = async (req, res) => {
  try {
    const settings = await Setting.find();
    const settingsMap = {};
    settings.forEach(s => { settingsMap[s.key] = s.value; });
    res.status(200).json({ status: 'success', data: { settings: settingsMap } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Settings request failed') });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const updates = req.body; // { key: value, ... }
    const sanitized = Object.fromEntries(
      Object.entries(updates).map(([key, value]) => [key, sanitizeSetting(key, value)])
    );

    const promises = Object.entries(sanitized).map(([key, value]) => {
      return Setting.findOneAndUpdate({ key }, { value }, { upsert: true, new: true });
    });
    await Promise.all(promises);
    cache.del('settings:public:');

    AuditLog.create({
      actor: req.userId,
      actorRole: req.user?.role || 'admin',
      action: 'settings.update',
      target: 'settings',
      changes: sanitized,
      ip: req.ip || req.connection?.remoteAddress || '',
      userAgent: req.get('User-Agent') || ''
    }).catch(error => console.error('Audit log failed:', error.message));

    res.status(200).json({ status: 'success', message: 'Settings updated' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ status: 'error', message: publicErrorMessage(error, 'Settings update failed') });
  }
};

exports.getSetting = async (req, res) => {
  try {
    const cacheKey = `settings:public:${req.params.key}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.status(200).json(cached);

    const setting = await Setting.findOne({ key: req.params.key });
    if (!setting) return res.status(404).json({ status: 'error', message: 'Setting not found' });
    const payload = {
      status: 'success',
      data: {
        value: await resolvePublicSetting(setting.key, setting.value),
        key: setting.key
      }
    };
    cache.set(cacheKey, payload, publicSettingsCacheTtl);
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Settings request failed') });
  }
};

exports.getPublicSettings = async (req, res) => {
  try {
    const cacheKey = 'settings:public:all';
    const cached = cache.get(cacheKey);
    if (cached) return res.status(200).json(cached);

    const settings = await Setting.find({ key: { $in: publicSettingKeys } });
    const settingsMap = {};
    await Promise.all(settings.map(async setting => {
      settingsMap[setting.key] = await resolvePublicSetting(setting.key, setting.value);
      if (setting.key === 'heroBackgroundImage') settingsMap.heroBackgroundImageKey = setting.value;
    }));

    const payload = { status: 'success', data: { settings: settingsMap } };
    cache.set(cacheKey, payload, publicSettingsCacheTtl);
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({ status: 'error', message: publicErrorMessage(error, 'Public settings request failed') });
  }
};

exports._private = { sanitizeSetting, resolvePublicSetting };
