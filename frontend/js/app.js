/** Wires the modules together and boots the app. */

(async function start() {

  CampusMap.init();
  Navigation.init();
  Geolocation.init();
  Search.init(selectFacility);
  bindChrome();

  await loadData();
})();

async function loadData() {
  try {
    const [categories, facilities] = await Promise.all([
      Api.getCategories(),
      Api.getFacilities()
    ]);

    State.categories = categories;
    State.facilities = facilities;

    Filters.init(categories, applyFilter);
    Navigation.populateSelects(facilities);
    CampusMap.renderMarkers(facilities, selectFacility);

    if (facilities.length === 0) {
      UI.toast('No facilities in the database yet. Add some from the Admin page.', 'warn', 5200);
    }
  } catch (error) {
    UI.toast(error.message, 'error', 7000);
  }
}

function applyFilter() {
  const visible = Filters.apply(State.facilities);
  CampusMap.renderMarkers(visible, selectFacility);

  if (visible.length === 0) {
    UI.toast('Nothing in that category yet', 'warn');
  }
}

function selectFacility(id) {
  const facility = State.facilities.find(f => f.id === id);
  if (!facility) return;

  State.selectedFacilityId = id;
  CampusMap.focusFacility(facility, { openPopup: false });
  showDetail(facility);
}

/* ---------------- Facility detail panel ---------------- */

function showDetail(facility) {
  document.getElementById('detailCategory').textContent = facility.category;
  document.getElementById('detailName').textContent = facility.name;
  document.getElementById('detailHead').style.background =
    facility.categoryColour || CONFIG.fallbackColour;

  const description = document.getElementById('detailDescription');
  description.textContent = facility.description || '';
  description.style.display = facility.description ? 'block' : 'none';

  const rows = [];
  if (facility.building)     rows.push(['\u{1F3E2}', 'Building', UI.escapeHtml(facility.building)]);
  if (facility.openingHours) rows.push(['\u{1F553}', 'Open',     UI.escapeHtml(facility.openingHours)]);
  if (facility.contact)      rows.push(['\u{1F4DE}', 'Contact',  UI.escapeHtml(facility.contact)]);
  rows.push(['\u{1F4CD}', 'Coordinates',
    facility.latitude.toFixed(5) + ', ' + facility.longitude.toFixed(5)]);

  let html = rows.map(([icon, label, value]) => `
    <div class="detail-row">
      <span aria-hidden="true">${icon}</span>
      <span><span class="detail-row-label">${label}</span><br>${value}</span>
    </div>
  `).join('');

  if (facility.services && facility.services.length) {
    html += `
      <div class="detail-row">
        <span aria-hidden="true">\u2713</span>
        <span>
          <span class="detail-row-label">Facilities and services</span>
          <span class="tag-row">
            ${facility.services.map(s => `<span class="tag">${UI.escapeHtml(s)}</span>`).join('')}
          </span>
        </span>
      </div>`;
  }

  document.getElementById('detailRows').innerHTML = html;
  document.getElementById('detailPanel').classList.add('open');
}

function closeDetail() {
  document.getElementById('detailPanel').classList.remove('open');
  State.selectedFacilityId = null;
}

/* ---------------- Buttons, sheet, keyboard ---------------- */

function bindChrome() {
  document.getElementById('detailClose').addEventListener('click', closeDetail);

  document.getElementById('detailRouteBtn').addEventListener('click', () => {
    if (!State.selectedFacilityId) return;
    Navigation.setDestination(State.selectedFacilityId);
    closeDetail();
    document.getElementById('sidebar').classList.add('expanded');
    document.getElementById('fromSelect').focus();
  });

  document.getElementById('detailStartBtn').addEventListener('click', () => {
    if (!State.selectedFacilityId) return;
    Navigation.setStart(State.selectedFacilityId);
    closeDetail();
    document.getElementById('sidebar').classList.add('expanded');
    document.getElementById('toSelect').focus();
  });

  document.getElementById('resetViewBtn').addEventListener('click', () => {
    CampusMap.resetView();
    closeDetail();
  });

  // Mobile bottom sheet
  const sheetHandle = document.getElementById('sheetHandle');
  sheetHandle.addEventListener('click', toggleSheet);
  sheetHandle.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleSheet();
    }
  });

  // Typing in search on mobile should open the sheet.
  document.getElementById('searchInput').addEventListener('focus', () => {
    document.getElementById('sidebar').classList.add('expanded');
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDetail();
  });
}

function toggleSheet() {
  document.getElementById('sidebar').classList.toggle('expanded');
  setTimeout(() => CampusMap.instance.invalidateSize(), 250);
}
