/** Wires the modules together and boots the app. */

(async function start() {

  CampusMap.init();
  Navigation.init();
  Geolocation.init();
  Search.init(selectFacility);
  bindChrome();

  await loadData();
})();

const CAD_COORDS_BY_NAME = {
  'Main Gate': [13.07669, 77.66615],
  '2nd Gate (Hostel)': [13.07669, 77.66429],
  'Academic Block A': [13.07704, 77.66578],
  'Sri Vidya Ganapathi Temple': [13.07720, 77.66604],
  'Open-to-Sky Courtyard & Amphitheatre': [13.07712, 77.66578],
  'Academic Block B': [13.07726, 77.66534],
  'Block B (Workshop & Seminar Hall)': [13.07726, 77.66534],
  'Block C (Civil Concrete Lab & Classrooms)': [13.07679, 77.66536],
  'Computer Science Department': [13.07704, 77.66584],
  'Computer Lab Complex': [13.07698, 77.66595],
  'Central Library': [13.07679, 77.66576],
  'Administrative Office': [13.07679, 77.66568],
  'College Canteen': [13.07706, 77.66517],
  'College Canteen & Girls Hostel (Block D)': [13.07706, 77.66517],
  'Auditorium': [13.07726, 77.66534],
  'Parking Area': [13.07700, 77.66646],
  'Tree-Shaded Parking Area': [13.07700, 77.66646],
  'Sports Ground': [13.07704, 77.66470],
  'Play Ground': [13.07704, 77.66470],
  'Basketball Court & RWH Tank': [13.07720, 77.66646],
  'Outdoor Tennis Court': [13.07681, 77.66646],
  'Boys Hostel': [13.07711, 77.66418],
  'Boys Hostel (Block E)': [13.07711, 77.66418],
  'Girls Hostel': [13.07706, 77.66517],
  'Medical Room': [13.07685, 77.66560]
};

function alignLegacyCoordinates(facilities) {
  return facilities.map(f => {
    if (f.latitude > 13.080 || f.latitude < 13.0760) {
      const exact = CAD_COORDS_BY_NAME[f.name];
      if (exact) {
        return { ...f, latitude: exact[0], longitude: exact[1] };
      }
      if (f.latitude < 13.0760) {
        return {
          ...f,
          latitude: Number((f.latitude + 0.00217).toFixed(5)),
          longitude: Number((f.longitude - 0.00096).toFixed(5))
        };
      }
      return {
        ...f,
        latitude: Number((13.07702 + (f.latitude - 13.08510) * 0.25).toFixed(5)),
        longitude: Number((77.66539 + (f.longitude - 77.66900) * 0.4).toFixed(5))
      };
    }
    return f;
  });
}

function isOutdatedCampusData(rawFacilities) {
  if (!Array.isArray(rawFacilities) || rawFacilities.length === 0) return true;
  const hasLegacyCoords = rawFacilities.some(
    f => f.latitude > 13.080 || f.latitude < 13.0760
  );
  const hasVVITBlocks = rawFacilities.some(
    f => /2nd Gate|Basketball Court|Block[- ]?C|Block[- ]?D/i.test(f.name)
  );
  return hasLegacyCoords || !hasVVITBlocks;
}

async function loadData() {
  let categories = VVIT_DATA.categories;
  let facilities = VVIT_DATA.facilities;
  State.usingLocalVVITData = true;

  try {
    const [apiCategories, rawFacilities] = await Promise.all([
      Api.getCategories(),
      Api.getFacilities()
    ]);

    if (!isOutdatedCampusData(rawFacilities)) {
      categories = apiCategories && apiCategories.length ? apiCategories : VVIT_DATA.categories;
      facilities = alignLegacyCoordinates(rawFacilities);
      State.usingLocalVVITData = false;
    }
  } catch (error) {
    // Fall back silently to VVIT_DATA so 2D map, search, and routing stay accurate offline
  }

  State.categories = categories;
  State.facilities = facilities;

  Filters.init(categories, applyFilter);
  Navigation.populateSelects(facilities);
  CampusMap.renderMarkers(facilities, selectFacility);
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

  // Check if building has indoor floor plans and show indoor nav button
  const indoorBtn = document.getElementById('detailIndoorBtn');
  if (indoorBtn) indoorBtn.remove();

  Api.getBuildingFloors(facility.id).then(floors => {
    if (floors && floors.length > 0) {
      const btn = document.createElement('button');
      btn.id = 'detailIndoorBtn';
      btn.className = 'btn btn-primary';
      btn.textContent = '🏢 Explore Indoor Map';
      btn.style.marginTop = '8px';
      btn.addEventListener('click', () => {
        window.location.href = 'floor-viewer.html?buildingId=' + facility.id;
      });
      document.querySelector('.detail-actions').appendChild(btn);
    }
  }).catch(() => {});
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
