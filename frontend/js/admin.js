/** Admin dashboard: sign in, list, create, edit and delete campus locations. */

const Admin = (() => {

  let pickerMap = null;
  let pickerMarker = null;
  let editingId = null;
  let facilities = [];
  let categories = [];

  /* ---------------- Sign in ---------------- */

  function init() {
    document.getElementById('adminSignIn').addEventListener('click', signIn);
    document.getElementById('adminKeyInput').addEventListener('keydown', event => {
      if (event.key === 'Enter') signIn();
    });
    document.getElementById('signOutLink').addEventListener('click', event => {
      event.preventDefault();
      Api.clearAdminKey();
      location.reload();
    });

    if (Api.getAdminKey()) {
      openDashboard();
    }
  }

  async function signIn() {
    const input = document.getElementById('adminKeyInput');
    const error = document.getElementById('gateError');
    const key = input.value.trim();

    if (!key) {
      showError(error, 'Enter the admin key to continue.');
      return;
    }

    try {
      await Api.adminLogin(key);
      Api.setAdminKey(key);
      hideError(error);
      openDashboard();
    } catch (err) {
      showError(error, err.message);
    }
  }

  async function openDashboard() {
    document.getElementById('adminGate').style.display = 'none';
    document.getElementById('adminShell').style.display = 'block';
    document.getElementById('signOutLink').style.display = 'inline-block';

    bindForm();
    initPickerMap();
    await refresh();
  }

  /* ---------------- Data ---------------- */

  async function refresh() {
    try {
      [categories, facilities] = await Promise.all([Api.getCategories(), Api.getFacilities()]);
      renderCategoryOptions();
      renderTable();
    } catch (error) {
      UI.toast(error.message, 'error', 6000);
    }
  }

  function renderCategoryOptions() {
    const select = document.getElementById('fCategory');
    const previous = select.value;
    select.innerHTML = categories
      .map(c => `<option value="${UI.escapeHtml(c.name)}">${UI.escapeHtml(c.name)}</option>`)
      .join('');
    if (previous) select.value = previous;
  }

  function renderTable() {
    const body = document.getElementById('facilityRows');
    const empty = document.getElementById('tableEmpty');

    document.getElementById('facilityCount').textContent =
      facilities.length + (facilities.length === 1 ? ' location' : ' locations');

    if (facilities.length === 0) {
      body.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';

    body.innerHTML = facilities
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(f => `
        <tr>
          <td>
            <strong>${UI.escapeHtml(f.name)}</strong>
            ${f.building ? `<br><span class="coord">${UI.escapeHtml(f.building)}</span>` : ''}
          </td>
          <td>
            <span class="tag" style="background:${f.categoryColour}22;color:${f.categoryColour}">
              ${UI.escapeHtml(f.category)}
            </span>
          </td>
          <td class="coord">${f.latitude.toFixed(5)}<br>${f.longitude.toFixed(5)}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-ghost btn-small" data-edit="${f.id}">Edit</button>
              <button class="btn btn-danger btn-small" data-delete="${f.id}">Delete</button>
            </div>
          </td>
        </tr>
      `).join('');

    body.querySelectorAll('[data-edit]').forEach(button =>
      button.addEventListener('click', () => startEdit(Number(button.dataset.edit))));

    body.querySelectorAll('[data-delete]').forEach(button =>
      button.addEventListener('click', () => remove(Number(button.dataset.delete))));
  }

  /* ---------------- Coordinate picker ---------------- */

  function initPickerMap() {
    pickerMap = L.map('pickerMap', {
      center: [CONFIG.campusCenter.lat, CONFIG.campusCenter.lng],
      zoom: CONFIG.defaultZoom,
      maxZoom: CONFIG.maxZoom
    });

    L.tileLayer(CONFIG.tileUrl, {
      attribution: CONFIG.tileAttribution,
      maxZoom: CONFIG.maxZoom
    }).addTo(pickerMap);

    pickerMap.on('click', event => setCoordinates(event.latlng.lat, event.latlng.lng));

    setTimeout(() => pickerMap.invalidateSize(), 200);

    // Typing a coordinate should move the pin too.
    ['fLat', 'fLng'].forEach(id =>
      document.getElementById(id).addEventListener('change', () => {
        const lat = parseFloat(document.getElementById('fLat').value);
        const lng = parseFloat(document.getElementById('fLng').value);
        if (!Number.isNaN(lat) && !Number.isNaN(lng)) setCoordinates(lat, lng, false);
      }));
  }

  function setCoordinates(lat, lng, recenter = true) {
    document.getElementById('fLat').value = lat.toFixed(5);
    document.getElementById('fLng').value = lng.toFixed(5);

    if (pickerMarker) {
      pickerMarker.setLatLng([lat, lng]);
    } else {
      pickerMarker = L.marker([lat, lng], { draggable: true }).addTo(pickerMap);
      pickerMarker.on('dragend', event => {
        const position = event.target.getLatLng();
        setCoordinates(position.lat, position.lng, false);
      });
    }

    if (recenter) pickerMap.panTo([lat, lng]);
  }

  /* ---------------- Create / edit / delete ---------------- */

  function bindForm() {
    document.getElementById('saveBtn').addEventListener('click', save);
    document.getElementById('resetFormBtn').addEventListener('click', resetForm);
  }

  function readForm() {
    return {
      name: document.getElementById('fName').value.trim(),
      category: document.getElementById('fCategory').value,
      latitude: parseFloat(document.getElementById('fLat').value),
      longitude: parseFloat(document.getElementById('fLng').value),
      building: document.getElementById('fBuilding').value.trim(),
      description: document.getElementById('fDescription').value.trim(),
      openingHours: document.getElementById('fHours').value.trim(),
      contact: document.getElementById('fContact').value.trim(),
      services: document.getElementById('fServices').value.trim()
    };
  }

  /** Client-side checks so obvious mistakes never reach the server. */
  function validate(payload) {
    if (!payload.name) return 'Give the location a name.';
    if (!payload.category) return 'Pick a category.';
    if (Number.isNaN(payload.latitude) || Number.isNaN(payload.longitude)) {
      return 'Click the map or type both coordinates.';
    }
    if (payload.latitude < -90 || payload.latitude > 90) return 'Latitude must be between -90 and 90.';
    if (payload.longitude < -180 || payload.longitude > 180) return 'Longitude must be between -180 and 180.';
    return null;
  }

  async function save() {
    const error = document.getElementById('formError');
    const button = document.getElementById('saveBtn');
    const payload = readForm();

    const problem = validate(payload);
    if (problem) {
      showError(error, problem);
      return;
    }
    hideError(error);

    button.disabled = true;
    button.textContent = 'Saving\u2026';

    try {
      if (editingId) {
        await Api.updateFacility(editingId, payload);
        UI.toast('Location updated');
      } else {
        await Api.createFacility(payload);
        UI.toast('Location added');
      }
      resetForm();
      await refresh();
    } catch (err) {
      showError(error, err.message);
    } finally {
      button.disabled = false;
      button.textContent = editingId ? 'Update location' : 'Save location';
    }
  }

  function startEdit(id) {
    const facility = facilities.find(f => f.id === id);
    if (!facility) return;

    editingId = id;

    document.getElementById('fName').value = facility.name;
    document.getElementById('fCategory').value = facility.category;
    document.getElementById('fBuilding').value = facility.building || '';
    document.getElementById('fDescription').value = facility.description || '';
    document.getElementById('fHours').value = facility.openingHours || '';
    document.getElementById('fContact').value = facility.contact || '';
    document.getElementById('fServices').value = (facility.services || []).join(', ');
    setCoordinates(facility.latitude, facility.longitude);

    document.getElementById('formTitle').textContent = 'Edit location';
    document.getElementById('saveBtn').textContent = 'Update location';
    document.getElementById('resetFormBtn').style.display = 'inline-block';
    document.getElementById('fName').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function remove(id) {
    const facility = facilities.find(f => f.id === id);
    if (!facility) return;

    if (!confirm('Delete "' + facility.name + '"? This cannot be undone.')) return;

    try {
      await Api.deleteFacility(id);
      UI.toast('Location deleted');
      if (editingId === id) resetForm();
      await refresh();
    } catch (error) {
      UI.toast(error.message, 'error', 6000);
    }
  }

  function resetForm() {
    editingId = null;
    ['fName', 'fLat', 'fLng', 'fBuilding', 'fDescription', 'fHours', 'fContact', 'fServices']
      .forEach(id => { document.getElementById(id).value = ''; });

    if (pickerMarker) {
      pickerMap.removeLayer(pickerMarker);
      pickerMarker = null;
    }

    document.getElementById('formTitle').textContent = 'Add a location';
    document.getElementById('saveBtn').textContent = 'Save location';
    document.getElementById('resetFormBtn').style.display = 'none';
    hideError(document.getElementById('formError'));
  }

  /* ---------------- Small helpers ---------------- */

  function showError(node, message) {
    node.textContent = message;
    node.classList.add('visible');
  }

  function hideError(node) {
    node.textContent = '';
    node.classList.remove('visible');
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', Admin.init);
