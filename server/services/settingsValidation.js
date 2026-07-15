const allowedSettingKeys = new Set([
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
  'seoDescription',
  'keywordFilters',
  'allowRegistrations',
  'allowPosting',
  'enableAlerts'
]);

function sanitizeSetting(key, value) {
  if (!allowedSettingKeys.has(key)) {
    const error = new Error(`Unsupported setting key: ${key}`);
    error.statusCode = 400;
    throw error;
  }

  if (['allowRegistrations', 'allowPosting', 'enableAlerts'].includes(key)) {
    return Boolean(value);
  }

  if (key === 'keywordFilters') {
    if (!Array.isArray(value)) return [];
    return value.map(item => String(item).trim()).filter(Boolean).slice(0, 100);
  }

  const stringValue = String(value || '').trim();
  const maxLength = key.startsWith('seo') || key === 'heroSubtitle' ? 300 : 180;
  if (stringValue.length > maxLength) {
    const error = new Error(`${key} cannot exceed ${maxLength} characters`);
    error.statusCode = 400;
    throw error;
  }
  return stringValue;
}

module.exports = { allowedSettingKeys, sanitizeSetting };
