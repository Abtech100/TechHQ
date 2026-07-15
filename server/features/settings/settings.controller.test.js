const { sanitizeSetting } = require('../../services/settingsValidation');

describe('settings validation', () => {
  test('accepts known text settings and trims values', () => {
    expect(sanitizeSetting('heroTitleLine1', '  Build Better  ')).toBe('Build Better');
  });

  test('rejects unknown settings', () => {
    expect(() => sanitizeSetting('unknownFlag', true)).toThrow('Unsupported setting key');
  });

  test('normalizes keyword filters', () => {
    expect(sanitizeSetting('keywordFilters', [' spam ', '', 'abuse'])).toEqual(['spam', 'abuse']);
  });
});
