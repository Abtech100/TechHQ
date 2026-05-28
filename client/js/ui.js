/**
 * UI Utilities
 * DOM rendering and manipulation helpers
 */

const UI = {
  // Toast notifications
  showToast(message, duration = 3200, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    toast.querySelector('span:first-child').textContent = icon;
    toast.querySelector('.toast-txt').textContent = message;
    toast.classList.add('show');

    setTimeout(() => toast.classList.remove('show'), duration);
  },

  // Modal management
  openModal() {
    const modal = document.getElementById('modal-bg');
    if (modal) modal.classList.add('open');
  },

  closeModal() {
    const modal = document.getElementById('modal-bg');
    if (modal) modal.classList.remove('open');
  },

  // Format date
  formatDate(timestamp) {
    if (!timestamp) return 'just now';

    const now = Date.now();
    const diff = now - new Date(timestamp).getTime();

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: new Date(timestamp).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  },

  // Format numbers
  formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  },

  // Truncate text
  truncate(text, length = 100) {
    return text.length > length ? text.substring(0, length) + '...' : text;
  },

  // Clear form
  clearForm(formId) {
    const form = document.getElementById(formId);
    if (form) form.reset();
  },

  // Render loading skeleton
  renderSkeleton(count = 5) {
    return Array(count)
      .fill(0)
      .map(
        () => `
      <div class="post-card" style="opacity: 0.5; pointer-events: none;">
        <div class="card-meta">
          <span class="cat-badge" style="width: 80px; height: 1em; background: var(--text3);"></span>
          <span class="card-date" style="width: 60px; height: 1em; background: var(--text3);"></span>
        </div>
        <div class="card-title" style="width: 70%; height: 1.2em; background: var(--text3); margin-bottom: 1rem;"></div>
        <div class="card-excerpt">
          <div style="width: 100%; height: 1em; background: var(--text3); margin-bottom: 0.5rem;"></div>
          <div style="width: 90%; height: 1em; background: var(--text3);"></div>
        </div>
      </div>
    `
      )
      .join('');
  },

  // Render empty state
  renderEmpty() {
    return `<div class="empty">// No posts found matching your query</div>`;
  },

  // Get form data as object
  getFormData(formId) {
    const form = document.getElementById(formId);
    if (!form) return {};
    return Object.fromEntries(new FormData(form));
  },

  // Add/remove class
  addClass(el, className) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (el) el.classList.add(className);
  },

  removeClass(el, className) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (el) el.classList.remove(className);
  },

  toggleClass(el, className) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (el) el.classList.toggle(className);
  }
};

// Export for use
