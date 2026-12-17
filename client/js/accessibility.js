(function () {
  function initAccessibility() {
    const main = document.querySelector('main, #dashboard-view');
    if (main && !main.id) main.id = 'main-content';

    if (main && !document.querySelector('.skip-link')) {
      const skipLink = document.createElement('a');
      skipLink.className = 'skip-link';
      skipLink.href = `#${main.id}`;
      skipLink.textContent = 'Skip to main content';
      document.body.prepend(skipLink);
    }

    document.querySelectorAll('input[type="search"]').forEach(input => {
      if (!input.getAttribute('aria-label') && !document.querySelector(`label[for="${input.id}"]`)) {
        input.setAttribute('aria-label', input.getAttribute('placeholder') || 'Search');
      }
    });

    document.querySelectorAll('button:not([type])').forEach(button => {
      if (!button.closest('form')) button.type = 'button';
    });

    document.querySelectorAll('.toast, .form-status').forEach(status => {
      status.setAttribute('role', status.getAttribute('role') || 'status');
      status.setAttribute('aria-live', status.getAttribute('aria-live') || 'polite');
    });

    document.querySelectorAll('[role="dialog"]').forEach(dialog => {
      dialog.setAttribute('aria-modal', 'true');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAccessibility);
  else initAccessibility();
})();
