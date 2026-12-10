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

    const facResults = State.facilities
      .filter(facility => matches(facility, term))
      .map(facility => ({
        kind: 'facility',
        id: String(facility.id),
        name: facility.name,
        meta: `${facility.category}${facility.building ? ' \u00b7 ' + facility.building : ''}`,
        colour: facility.categoryColour || CONFIG.fallbackColour
      }));

    const roomList = typeof VVIT_DATA !== 'undefined' ? VVIT_DATA.rooms : [];
    const roomResults = roomList
      .filter(r => `${r.code} ${r.name} ${r.floor} ${r.wing}`.toLowerCase().includes(term))
      .map(r => ({
        kind: 'room',
        id: r.id,
        name: `Room ${r.code} — ${r.name}`,
        meta: `Block-A \u00b7 ${r.floor} (${r.wing} wing)`,
        colour: '#1B5E4B',
        room: r
      }));

    const results = facResults.concat(roomResults).slice(0, 10);

    if (results.length === 0) {
      list.innerHTML = '<p class="empty-note">No facility or room matches that. Try Room 106, Library, Block-D, or Main Gate.</p>';
      return;
    }

    list.innerHTML = results.map(item => `
      <button class="result-item" data-kind="${item.kind}" data-id="${UI.escapeHtml(item.id)}">
        <span class="result-dot" style="background:${item.colour}"></span>
        <span class="result-text">
          <span class="result-name">${UI.escapeHtml(item.name)}</span><br>
          <span class="result-meta">${UI.escapeHtml(item.meta)}</span>
        </span>
      </button>
    `).join('');

    list.querySelectorAll('.result-item').forEach(button => {
      button.addEventListener('click', () => {
        if (button.dataset.kind === 'room') {
          const room = roomList.find(r => r.id === button.dataset.id);
          if (room) {
            CampusMap.instance.flyTo([room.latitude, room.longitude], CONFIG.focusZoom, { duration: 0.7 });
            Navigation.setDestination(room.id);
            UI.toast(`Room ${room.code} (${room.floor}) set as Destination`, 'info', 3500);
          }
        } else {
          onPick(Number(button.dataset.id));
        }
      });
    });
  }

  return { init, render, reset };
})();
