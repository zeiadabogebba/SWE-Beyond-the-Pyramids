// Small helpers shared by the pages. Needs window.SERVER_USER, which the page sets before loading this file.
(function () {
  // Same rule as utils/redirect.js on the server.
  function sanitizeRedirect(value) {
    if (!value || !/^\/(?![/\\])[^\\\s]*$/.test(value)) return null;
    if (/^\/(login|register|api)(\/|\?|#|$)/i.test(value)) return null;
    return value;
  }

  window.App = {
    user: window.SERVER_USER || null,

    loginUrl(back) {
      const target = sanitizeRedirect(back || (location.pathname + location.search + location.hash));
      return '/login' + (target ? '?redirect=' + encodeURIComponent(target) : '');
    },

    redirectParam() {
      return sanitizeRedirect(new URLSearchParams(location.search).get('redirect'));
    },

    escapeHtml(value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    avatarFor(name) {
      return 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name || 'Traveler') + '&background=c8a96e&color=fff';
    },

    formatDate(value) {
      if (!value) return '';
      const d = new Date(value);
      return isNaN(d) ? String(value) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    },

    money(value) {
      return Number(value || 0).toLocaleString();
    },

    // Fills <el data-bind="key"> with values[key] and <el data-bind-color="key"> with a CSS colour.
    bind(values) {
      document.querySelectorAll('[data-bind]').forEach(el => {
        if (el.dataset.bind in values) el.textContent = values[el.dataset.bind];
      });
      document.querySelectorAll('[data-bind-color]').forEach(el => {
        if (el.dataset.bindColor in values) el.style.color = values[el.dataset.bindColor];
      });
    },

    statusColor(status) {
      if (status === 'confirmed') return 'var(--color-success)';
      if (status === 'cancelled') return 'var(--color-danger)';
      return 'var(--color-warning)';
    },

    renderList(selector, items, template) {
      const el = document.querySelector(selector);
      if (el) el.innerHTML = items.map(template).join('');
    },
  };
})();
