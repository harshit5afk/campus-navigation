/** Search box: filters facilities by name, category, description or building. */

const Search = (() => {

  let onPick = () => {};

  function init(pickHandler) {
    onPick = pickHandler;

    const input = document.getElementById('searchInput');
    const wrap = document.getElementById('searchWrap');
    const clear = document.getElementById('searchClear');

    input.addEventListener('input', UI.debounce(() => {
      wrap.classList.toggle('has-text', input.value.length > 0);
      render(input.value);
    }, 180));

    // Enter jumps straight to the first result.
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        const first = document.querySelector('#resultList .result-item');
        if (first) first.click();
      }
      if (event.key === 'Escape') reset();
    });

    clear.addEventListener('click', reset);
  }

  function reset() {
    const input = document.getElementById('searchInput');
    input.value = '';
    document.getElementById('searchWrap').classList.remove('has-text');
    render('');
    input.focus();
  }

  /** Local filtering keeps typing instant; the backend search API is still
      available at /api/facilities?q= and is used by the admin page. */
  function matches(facility, term) {
    const haystack = [
      facility.name,
      facility.category,
      facility.building,
      facility.description
    ].filter(Boolean).join(' ').toLowerCase();
    return haystack.includes(term);
  }

  function render(rawTerm) {
    const list = document.getElementById('resultList');
    const term = rawTerm.trim().toLowerCase();

    if (!term) {
      list.innerHTML = '';
      return;
    }

    const results = State.facilities.filter(facility => matches(facility, term)).slice(0, 8);

    if (results.length === 0) {
      list.innerHTML = '<p class="empty-note">No facility matches that. Try a building name or a category like Food or Sports.</p>';
      return;
    }

    list.innerHTML = results.map(facility => `
      <button class="result-item" data-id="${facility.id}">
        <span class="result-dot" style="background:${facility.categoryColour || CONFIG.fallbackColour}"></span>
        <span class="result-text">
          <span class="result-name">${UI.escapeHtml(facility.name)}</span><br>
          <span class="result-meta">${UI.escapeHtml(facility.category)}${
            facility.building ? ' &middot; ' + UI.escapeHtml(facility.building) : ''}</span>
        </span>
      </button>
    `).join('');

    list.querySelectorAll('.result-item').forEach(button => {
      button.addEventListener('click', () => onPick(Number(button.dataset.id)));
    });
  }

  return { init, render, reset };
})();
