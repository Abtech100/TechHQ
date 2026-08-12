(function () {
  function initSiteNavigation() {
    const toggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('navmenu');
    if (!toggle || !navMenu) return;

    const desktopQuery = window.matchMedia('(min-width: 1001px)');

    function applyDesktopState(collapsed) {
      document.body.classList.toggle('sidebar-collapsed', collapsed);
      navMenu.classList.toggle('sidebar-collapsed', collapsed);
      navMenu.classList.remove('open');
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.setAttribute('title', collapsed ? 'Open navigation' : 'Close navigation');
    }

    function syncMode() {
      if (desktopQuery.matches) {
        applyDesktopState(localStorage.getItem('techHQ-sidebar-collapsed') === 'true');
        return;
      }
      document.body.classList.remove('sidebar-collapsed');
      navMenu.classList.remove('sidebar-collapsed', 'open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('title', 'Open navigation');
    }

    toggle.addEventListener('click', function () {
      if (desktopQuery.matches) {
        const collapsed = !document.body.classList.contains('sidebar-collapsed');
        localStorage.setItem('techHQ-sidebar-collapsed', String(collapsed));
        applyDesktopState(collapsed);
        return;
      }
      const open = navMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    window.addEventListener('resize', syncMode);
    syncMode();
  }

  function loadSavedTheme() {
    const savedTheme = localStorage.getItem('techHQ-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) themeBtn.textContent = savedTheme === 'light' ? 'Light' : 'Dark';
  }

  function toggleTheme() {
    const root = document.documentElement;
    const isLight = root.getAttribute('data-theme') === 'light';
    const nextTheme = isLight ? 'dark' : 'light';
    root.setAttribute('data-theme', nextTheme);
    localStorage.setItem('techHQ-theme', nextTheme);
    loadSavedTheme();
  }

  window.TechHQSiteNav = {
    init: initSiteNavigation,
    loadSavedTheme: loadSavedTheme,
    toggleTheme: toggleTheme
  };

  document.addEventListener('DOMContentLoaded', function () {
    initSiteNavigation();
    loadSavedTheme();
    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  });
})();
