 (function () {
  function escapeHtml(value = '') {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function setText(selectorOrNode, value) {
    const node = typeof selectorOrNode === 'string'
      ? document.querySelector(selectorOrNode)
      : selectorOrNode;
    if (node) node.textContent = value == null ? '' : String(value);
  }

  function safeExternalUrl(value, fallback = '') {
    const raw = String(value || '').trim();
    if (!raw) return fallback;
    if (!/^https?:\/\//i.test(raw)) return fallback;
    try {
      const url = new URL(raw);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function safeMediaUrl(value, fallback = '') {
    const raw = String(value || '').trim();
    if (!raw) return fallback;
    if (/^https?:\/\//i.test(raw)) return safeExternalUrl(raw, fallback);
    if (/^\/(?!\/)/.test(raw) || /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,/i.test(raw)) return raw;
    return fallback;
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (value == null || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? '' : value);
    });
    [].concat(children).forEach(child => {
      node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
    });
    return node;
  }

  window.TechHQDom = { escapeHtml, setText, safeExternalUrl, safeMediaUrl, el };
  window.escapeHtml = window.escapeHtml || escapeHtml;
})();
