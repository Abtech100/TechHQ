(function () {
  const origin = window.location.origin;
  const fallbackApiBase = origin && origin !== 'null'
    ? `${origin.replace(/\/+$/, '')}/api`
    : 'http://localhost:5000/api';

  window.TechHQConfig = {
    API_BASE: window.API_BASE || localStorage.getItem('techHQ_apiBase') || fallbackApiBase,
    FEATURES: {
      signedMediaUrls: true,
      s3PrivateUploads: true,
      userControlPanel: true
    },
    MEDIA_URL_TTL_SECONDS: 900
  };

  window.API_BASE = window.TechHQConfig.API_BASE;
})();
