/** Indoor navigation: boots the floor-viewer page, handles floor tabs, POI search, indoor routing. */

(async function startIndoorNav() {

  const params = new URLSearchParams(window.location.search);
  const buildingId = params.get('buildingId');

  if (!buildingId) {
    UI.toast('No building specified. Go back to the campus map.', 'error', 5000);
    return;
  }

  FloorMap.init();

  let floors = [];
  let allPois = [];      // POIs across all floors of this building
  let currentFloor = null;
  let routeSegments = null;

  // Load building info and floors
  try {
    const [facility, floorList] = await Promise.all([
      Api.getFacility(buildingId),
      Api.getBuildingFloors(buildingId)
    ]);

    document.getElementById('buildingName').textContent = facility.name + ' — Indoor Map';
    document.title = facility.name + ' — Indoor Navigation';
    floors = floorList;

    if (floors.length === 0) {
      UI.toast('No floor plans available for this building yet.', 'warn', 5000);
      return;
    }

    renderFloorTabs(floors);
    await selectFloor(floors[0]);

  } catch (err) {
    UI.toast(err.message, 'error', 5000);
  }

  // -- Floor tabs --
  function renderFloorTabs(floors) {
    const container = document.getElementById('floorTabs');
    container.innerHTML = floors.map(f => `
      <button class="floor-tab" data-floor-id="${f.id}" role="tab"
              aria-selected="false" aria-label="${f.floorName}">
        <span class="floor-tab-number">${f.floorNumber === 0 ? 'GF' : f.floorNumber + 'F'}</span>
        <span class="floor-tab-name">${UI.escapeHtml(f.floorName)}</span>
      </button>
    `).join('');

    container.querySelectorAll('.floor-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const floor = floors.find(f => f.id === Number(tab.dataset.floorId));
        if (floor) selectFloor(floor);
      });
    });
  }

  async function selectFloor(floor) {
    currentFloor = floor;

    // Update active tab
    document.querySelectorAll('.floor-tab').forEach(tab => {
      const isActive = Number(tab.dataset.floorId) === floor.id;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive);
    });

    // Load floor plan and POIs
    const pois = await FloorMap.loadFloor(floor, showPoiDetail);

    // Merge POIs for navigation selects
    allPois = allPois.filter(p => p.floorId !== floor.id).concat(pois);
    populateSelects();

    // If there's an active route, redraw it on this floor
    if (routeSegments) {
      FloorMap.drawRoute(routeSegments);
    }
  }

  // -- POI detail --
  function showPoiDetail(poi) {
    const detail = document.getElementById('poiDetail');
    const badge = document.getElementById('poiTypeBadge');
    const color = FloorMap.POI_COLORS[poi.poiType] || '#8A6D1F';

    badge.textContent = (FloorMap.POI_ICONS[poi.poiType] || '📍') + ' ' + poi.poiType.replace(/_/g, ' ');
    badge.style.background = color + '22';
    badge.style.color = color;

    document.getElementById('poiDetailName').textContent = poi.name;
    document.getElementById('poiDetailDescription').textContent = poi.description || '';

    document.getElementById('poiNavigateBtn').onclick = () => {
      document.getElementById('indoorToSelect').value = poi.id;
      closePoiDetail();
    };
    document.getElementById('poiStartBtn').onclick = () => {
      document.getElementById('indoorFromSelect').value = poi.id;
      closePoiDetail();
    };

    detail.classList.add('open');
    FloorMap.highlightPoi(poi.id);
  }

  function closePoiDetail() {
    document.getElementById('poiDetail').classList.remove('open');
  }
  document.getElementById('poiDetailClose').addEventListener('click', closePoiDetail);

  // -- POI search --
  const searchInput = document.getElementById('indoorSearchInput');
  const searchClear = document.getElementById('indoorSearchClear');
  const resultList = document.getElementById('poiResultList');

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    searchClear.style.display = query ? 'block' : 'none';

    if (query.length < 2) {
      resultList.innerHTML = '';
      return;
    }

    const pois = FloorMap.getPois().filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.poiType.toLowerCase().includes(query) ||
      (p.description && p.description.toLowerCase().includes(query))
    );

    resultList.innerHTML = pois.map(p => `
      <button class="result-item" data-poi-id="${p.id}">
        <span class="result-icon" style="color:${FloorMap.POI_COLORS[p.poiType] || '#8A6D1F'}">${FloorMap.POI_ICONS[p.poiType] || '📍'}</span>
        <span>
          <span class="result-name">${UI.escapeHtml(p.name)}</span>
          <span class="result-meta">${p.poiType.replace(/_/g, ' ')}</span>
        </span>
      </button>
    `).join('');

    resultList.querySelectorAll('.result-item').forEach(item => {
      item.addEventListener('click', () => {
        const poi = FloorMap.getPois().find(p => p.id === Number(item.dataset.poiId));
        if (poi) showPoiDetail(poi);
        resultList.innerHTML = '';
        searchInput.value = '';
        searchClear.style.display = 'none';
      });
    });
  });

  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.style.display = 'none';
    resultList.innerHTML = '';
  });

  // -- Navigation selects --
  function populateSelects() {
    const fromSelect = document.getElementById('indoorFromSelect');
    const toSelect = document.getElementById('indoorToSelect');

    const prevFrom = fromSelect.value;
    const prevTo = toSelect.value;

    // Get POIs across ALL floors for cross-floor navigation
    loadAllBuildingPois().then(allBuildingPois => {
      const options = allBuildingPois
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(p => {
          const floorLabel = floors.find(f => f.id === p.floorId);
          const suffix = floorLabel ? ` (${floorLabel.floorName})` : '';
          return `<option value="${p.id}">${UI.escapeHtml(p.name)}${suffix}</option>`;
        })
        .join('');

      fromSelect.innerHTML = '<option value="">Choose starting room</option>' + options;
      toSelect.innerHTML = '<option value="">Choose destination</option>' + options;

      if (prevFrom) fromSelect.value = prevFrom;
      if (prevTo) toSelect.value = prevTo;
    });
  }

  async function loadAllBuildingPois() {
    let all = [];
    for (const floor of floors) {
      try {
        const pois = await Api.getFloorPois(floor.id);
        all = all.concat(pois);
      } catch (e) { /* skip */ }
    }
    return all;
  }

  // -- Route calculation --
  document.getElementById('indoorRouteBtn').addEventListener('click', calculateRoute);
  document.getElementById('indoorClearRouteBtn').addEventListener('click', clearRoute);

  async function calculateRoute() {
    const fromId = document.getElementById('indoorFromSelect').value;
    const toId = document.getElementById('indoorToSelect').value;
    const btn = document.getElementById('indoorRouteBtn');

    if (!fromId) { UI.toast('Choose a starting room', 'warn'); return; }
    if (!toId) { UI.toast('Choose a destination', 'warn'); return; }
    if (fromId === toId) { UI.toast('Start and destination are the same', 'warn'); return; }

    btn.disabled = true;
    btn.textContent = 'Finding route…';

    try {
      const route = await Api.calculateIndoorRoute({
        fromPoiId: Number(fromId),
        toPoiId: Number(toId)
      });

      routeSegments = route.segments;
      FloorMap.drawRoute(routeSegments);
      renderRouteSummary(route);

    } catch (err) {
      UI.toast(err.message, 'error', 5000);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Navigate';
    }
  }

  function renderRouteSummary(route) {
    document.getElementById('indoorRouteEndpoints').textContent =
      route.fromName + '  →  ' + route.toName;

    document.getElementById('indoorRouteSteps').innerHTML = route.steps.map(step => `
      <li class="step">
        ${UI.escapeHtml(step.instruction)}
        ${step.distanceMetres > 0
          ? `<span class="step-distance"> · ${Math.round(step.distanceMetres)} px</span>`
          : ''}
      </li>
    `).join('');

    document.getElementById('indoorRouteSummary').classList.add('visible');
  }

  function clearRoute() {
    FloorMap.clearRoute();
    routeSegments = null;
    document.getElementById('indoorRouteSummary').classList.remove('visible');
    document.getElementById('indoorRouteSteps').innerHTML = '';
    document.getElementById('indoorFromSelect').value = '';
    document.getElementById('indoorToSelect').value = '';
  }

})();
