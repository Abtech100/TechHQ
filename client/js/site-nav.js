(function () {
  function initSiteNavigation() {
    const toggle = document.getElementById('menu-toggle');
    const navToggle = document.getElementById('nav-menu-toggle');
    const navMenu = document.getElementById('navmenu');
    if (!toggle || !navMenu) return;

    toggle.setAttribute('aria-controls', navMenu.id);
    if (navToggle) navToggle.setAttribute('aria-controls', navMenu.id);
    const desktopQuery = window.matchMedia('(min-width: 1001px)');

    function setToggleState(expanded, title) {
      [toggle, navToggle].filter(Boolean).forEach(button => {
        button.setAttribute('aria-expanded', String(expanded));
        button.setAttribute('aria-label', expanded ? 'Close navigation menu' : 'Open navigation menu');
        button.setAttribute('title', title);
      });
    }

    function applyDesktopState(collapsed) {
      document.body.classList.toggle('sidebar-collapsed', collapsed);
      navMenu.classList.toggle('sidebar-collapsed', collapsed);
      navMenu.classList.remove('open');
      setToggleState(!collapsed, collapsed ? 'Open navigation' : 'Close navigation');
    }

    function syncMode() {
      if (desktopQuery.matches) {
        applyDesktopState(localStorage.getItem('techHQ-sidebar-collapsed') === 'true');
        return;
      }
      document.body.classList.remove('sidebar-collapsed');
      navMenu.classList.remove('sidebar-collapsed', 'open');
      setToggleState(false, 'Open navigation');
    }

    function toggleMobileMenu() {
      const open = navMenu.classList.toggle('open');
      setToggleState(open, open ? 'Close navigation' : 'Open navigation');
    }

    toggle.addEventListener('click', function () {
      if (desktopQuery.matches) {
        const collapsed = !document.body.classList.contains('sidebar-collapsed');
        localStorage.setItem('techHQ-sidebar-collapsed', String(collapsed));
        applyDesktopState(collapsed);
        return;
      }
      toggleMobileMenu();
    });
    if (navToggle) navToggle.addEventListener('click', () => toggle.click());

    navMenu.addEventListener('click', event => {
      if (!desktopQuery.matches && event.target.closest('a')) {
        navMenu.classList.remove('open');
        setToggleState(false, 'Open navigation');
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        setToggleState(false, 'Open navigation');
        toggle.focus();
      }
    });

    window.addEventListener('resize', syncMode);
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', syncMode);
    syncMode();
  }

  function loadSavedTheme() {
    const savedTheme = localStorage.getItem('techHQ-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) themeBtn.textContent = savedTheme === 'light' ? '\u2600\uFE0F' : '\uD83C\uDF19';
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

  function initialize() {
    initSiteNavigation();
    loadSavedTheme();
    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
