/** Route calculation: fills the two dropdowns, calls backend or VVIT graph, renders steps. */

const Navigation = (() => {

  function init() {
    document.getElementById('routeBtn').addEventListener('click', calculate);
    document.getElementById('clearRouteBtn').addEventListener('click', clear);
    document.getElementById('hideRouteBtn').addEventListener('click', clear);
    const swapBtn = document.getElementById('swapRouteBtn');
    if (swapBtn) swapBtn.addEventListener('click', swapEndpoints);
  }

  function swapEndpoints() {
    const fromSelect = document.getElementById('fromSelect');
    const toSelect = document.getElementById('toSelect');
    const fromVal = fromSelect.value;
    const toVal = toSelect.value;
    if (fromVal === '__me__') {
      UI.toast('Swap works between two campus locations or rooms', 'warn');
      return;
    }
    fromSelect.value = toVal;
    toSelect.value = fromVal;
  }

  /** Rebuilds both selects with VVIT facilities + Block-A Ground & First Floor rooms. */
  function populateSelects(facilities) {
    const fromSelect = document.getElementById('fromSelect');
    const toSelect = document.getElementById('toSelect');

    const previousFrom = fromSelect.value;
    const previousTo = toSelect.value;

    const facilityOptions = facilities
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(f => `<option value="${f.id}">${UI.escapeHtml(f.name)}</option>`)
      .join('');

    const gfRooms = (typeof VVIT_DATA !== 'undefined' ? VVIT_DATA.rooms : [])
      .filter(r => r.floor === 'Ground Floor')
      .map(r => `<option value="${r.id}">${UI.escapeHtml(r.label)}</option>`)
      .join('');

    const ffRooms = (typeof VVIT_DATA !== 'undefined' ? VVIT_DATA.rooms : [])
      .filter(r => r.floor === 'First Floor')
      .map(r => `<option value="${r.id}">${UI.escapeHtml(r.label)}</option>`)
      .join('');

    const groupedOptions =
      `<optgroup label="Campus Gates, Blocks &amp; Facilities">${facilityOptions}</optgroup>` +
      (gfRooms ? `<optgroup label="Block-A Ground Floor (001–016)">${gfRooms}</optgroup>` : '') +
      (ffRooms ? `<optgroup label="Block-A First Floor (101–117)">${ffRooms}</optgroup>` : '');

    fromSelect.innerHTML =
      '<option value="">Choose a starting point</option>' +
      '<option value="__me__">My current location</option>' +
      groupedOptions;

    toSelect.innerHTML =
      '<option value="">Choose a destination</option>' +
      groupedOptions;

    // Keep the user's selection across a refresh where possible.
    if (previousFrom) fromSelect.value = previousFrom;
    if (previousTo) toSelect.value = previousTo;
  }

  function setStart(id) {
    document.getElementById('fromSelect').value = String(id);
  }

  function setDestination(id) {
    document.getElementById('toSelect').value = String(id);
  }

  function resolveEndpoint(value) {
    if (value === '__me__') {
      if (!State.userPosition) return null;
      return {
        name: 'Your location',
        latitude: State.userPosition.lat,
        longitude: State.userPosition.lng
      };
    }
    if (String(value).startsWith('room:') && typeof VVIT_DATA !== 'undefined') {
      const room = VVIT_DATA.rooms.find(r => r.id === value);
      if (!room) return null;
      return {
        name: `Room ${room.code} (${room.name})`,
        latitude: room.latitude,
        longitude: room.longitude,
        nodeId: room.node,
        roomInfo: room
      };
    }
    const f = State.facilities.find(item => String(item.id) === String(value));
    if (!f) return null;
    return {
      id: f.id,
      name: f.name,
      latitude: f.latitude,
      longitude: f.longitude
    };
  }

  function hasValidCampusCoords(coordinates) {
    return Array.isArray(coordinates) && coordinates.length >= 2 &&
      coordinates.every(([lat, lng]) => lat >= 13.0760 && lat <= 13.080 && lng >= 77.660 && lng <= 77.670);
  }

  async function calculate() {
    const fromValue = document.getElementById('fromSelect').value;
    const toValue = document.getElementById('toSelect').value;
    const button = document.getElementById('routeBtn');

    if (!fromValue) {
      UI.toast('Pick a starting location first', 'warn');
      return;
    }
    if (!toValue) {
      UI.toast('Pick a destination first', 'warn');
      return;
    }
    if (fromValue === toValue) {
      UI.toast('Start and destination are the same place', 'warn');
      return;
    }

    if (fromValue === '__me__' && !State.userPosition) {
      UI.toast('Tap "My location" first so we know where you are', 'warn');
      return;
    }

    const startPoint = resolveEndpoint(fromValue);
    const endPoint = resolveEndpoint(toValue);
    if (!startPoint || !endPoint) {
      UI.toast('Could not find the selected location', 'error');
      return;
    }

    const involvesRoom = String(fromValue).startsWith('room:') || String(toValue).startsWith('room:');
    const useClientGraph = State.usingLocalVVITData || involvesRoom;

    button.disabled = true;
    button.textContent = 'Finding route\u2026';

    try {
      let route = null;
      if (!useClientGraph) {
        try {
          const payload = { toFacilityId: Number(toValue) };
          if (fromValue === '__me__') {
            payload.fromLat = State.userPosition.lat;
            payload.fromLng = State.userPosition.lng;
          } else {
            payload.fromFacilityId = Number(fromValue);
          }
          const apiRoute = await Api.calculateRoute(payload);
          if (hasValidCampusCoords(apiRoute && apiRoute.coordinates)) {
            route = apiRoute;
          }
        } catch (err) {
          // Fallback to VVIT client Dijkstra below
        }
      }

      if (!route && typeof VVIT_DATA !== 'undefined') {
        route = VVIT_DATA.calculateRoute(startPoint, endPoint);
      }

      if (!route) {
        throw new Error('Could not calculate route');
      }

      CampusMap.drawRoute(route.coordinates);
      renderSummary(route);
      document.getElementById('hideRouteBtn').classList.remove('hidden');
    } catch (error) {
      UI.toast(error.message, 'error', 5200);
    } finally {
      button.disabled = false;
      button.textContent = 'Show route';
    }
  }

  function renderSummary(route) {
    document.getElementById('routeDistance').textContent = Math.round(route.distanceMetres);
    document.getElementById('routeTime').textContent = route.walkingTimeMinutes;
    document.getElementById('routeEndpoints').textContent =
      route.fromName + '  \u2192  ' + route.toName;

    document.getElementById('routeSteps').innerHTML = route.steps.map(step => `
      <li class="step">
        ${UI.escapeHtml(step.instruction)}
        ${step.distanceMetres > 0
          ? `<span class="step-distance"> &middot; ${Math.round(step.distanceMetres)} m</span>`
          : ''}
      </li>
    `).join('');

    document.getElementById('routeSummary').classList.add('visible');
    document.getElementById('sidebar').classList.add('expanded');
  }

  function clear() {
    CampusMap.clearRoute();
    document.getElementById('routeSummary').classList.remove('visible');
    document.getElementById('routeSteps').innerHTML = '';
    document.getElementById('hideRouteBtn').classList.add('hidden');
    document.getElementById('fromSelect').value = '';
    document.getElementById('toSelect').value = '';
  }

  return { init, populateSelects, setStart, setDestination, clear };
})();
