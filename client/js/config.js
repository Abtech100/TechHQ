(function () {
  // Default to local backend for development. Can be overridden by setting
  // window.API_BASE before this script or storing 'techHQ_apiBase' in localStorage.
  const DEFAULT_API_BASE = 'http://localhost:5000/api';
  const storedApiBase = localStorage.getItem('techHQ_apiBase') || '';
  const safeStoredApiBase = /:(3000|5173|5500)\/api\/?$/i.test(storedApiBase)
    ? ''
    : storedApiBase;

  window.TechHQConfig = {
    API_BASE: window.API_BASE || safeStoredApiBase || DEFAULT_API_BASE,
    FEATURES: {
      signedMediaUrls: true,
      s3PrivateUploads: true,
      userControlPanel: true
    },
    MEDIA_URL_TTL_SECONDS: 900
  };

  window.API_BASE = window.TechHQConfig.API_BASE;
})();
