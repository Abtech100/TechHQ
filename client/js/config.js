(function () {
  const isLocalDevelopment = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  const DEFAULT_API_BASE = isLocalDevelopment
    ? 'http://localhost:5000/api'
    : 'https://techhq.onrender.com/api';
  let storedBase = '';
  try {
    storedBase = isLocalDevelopment ? (localStorage.getItem('techHQ_apiBase') || '') : '';
  } catch (error) {
    storedBase = '';
  }
  const configuredBase = typeof window.API_BASE === 'string' ? window.API_BASE.trim() : storedBase.trim();
  const normalizeBase = value => value.replace(/\/$/, '');

  window.TechHQConfig = {
    API_BASE: normalizeBase(configuredBase || DEFAULT_API_BASE),
    DEBUG: typeof window.TECHHQ_DEBUG === 'boolean' ? window.TECHHQ_DEBUG : isLocalDevelopment,
    FEATURES: {
      signedMediaUrls: true,
      s3PrivateUploads: true,
      userControlPanel: true
    },
    CONTACT_EMAIL: typeof window.CONTACT_EMAIL === 'string' ? window.CONTACT_EMAIL.trim() : '',
    MEDIA_URL_TTL_SECONDS: 900
  };

  window.API_BASE = window.TechHQConfig.API_BASE;
})();
