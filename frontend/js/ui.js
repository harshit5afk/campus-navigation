/** Shared helpers: toasts, escaping, small formatters, and app-wide state. */

const UI = (() => {

  function toast(message, type = 'info', duration = 3600) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;

    const node = document.createElement('div');
    node.className = 'toast' + (type === 'info' ? '' : ' ' + type);
    node.textContent = message;
    stack.appendChild(node);

    setTimeout(() => node.remove(), duration);
  }

  /** Always use this before putting backend text into innerHTML. */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDistance(metres) {
    return metres >= 1000 ? (metres / 1000).toFixed(2) + ' km' : Math.round(metres) + ' m';
  }

  /** Delays a function until the user stops typing. */
  function debounce(fn, wait = 220) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }

  return { toast, escapeHtml, formatDistance, debounce };
})();

/** Single source of truth shared by the modules below. */
const State = {
  facilities: [],
  categories: [],
  activeCategory: 'All',
  selectedFacilityId: null,
  userPosition: null
};
