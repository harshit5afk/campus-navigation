/** Route calculation: fills the two dropdowns, calls the backend, renders steps. */

const Navigation = (() => {

  function init() {
    document.getElementById('routeBtn').addEventListener('click', calculate);
    document.getElementById('clearRouteBtn').addEventListener('click', clear);
    document.getElementById('hideRouteBtn').addEventListener('click', clear);
  }

  /** Rebuilds both selects from the current facility list. */
  function populateSelects(facilities) {
    const fromSelect = document.getElementById('fromSelect');
    const toSelect = document.getElementById('toSelect');

    const previousFrom = fromSelect.value;
    const previousTo = toSelect.value;

    const options = facilities
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(f => `<option value="${f.id}">${UI.escapeHtml(f.name)}</option>`)
      .join('');

    fromSelect.innerHTML =
      '<option value="">Choose a starting point</option>' +
      '<option value="__me__">My current location</option>' + options;

    toSelect.innerHTML = '<option value="">Choose a destination</option>' + options;

    // Keep the user's selection across a refresh where possible.
    if (previousFrom) fromSelect.value = previousFrom;
    if (previousTo) toSelect.value = previousTo;
  }

  function setStart(facilityId) {
    document.getElementById('fromSelect').value = String(facilityId);
  }

  function setDestination(facilityId) {
    document.getElementById('toSelect').value = String(facilityId);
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

    const payload = { toFacilityId: Number(toValue) };

    if (fromValue === '__me__') {
      if (!State.userPosition) {
        UI.toast('Tap "My location" first so we know where you are', 'warn');
        return;
      }
      payload.fromLat = State.userPosition.lat;
      payload.fromLng = State.userPosition.lng;
    } else {
      payload.fromFacilityId = Number(fromValue);
    }

    button.disabled = true;
    button.textContent = 'Finding route\u2026';

    try {
      const route = await Api.calculateRoute(payload);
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
