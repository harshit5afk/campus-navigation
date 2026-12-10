/**
 * Every network call to the backend lives here, so error handling and the
 * admin key header are written once instead of scattered across the app.
 */
const Api = (() => {

  const ADMIN_KEY_STORAGE = 'campusNavAdminKey';

  function getAdminKey() {
    return sessionStorage.getItem(ADMIN_KEY_STORAGE);
  }

  function setAdminKey(key) {
    sessionStorage.setItem(ADMIN_KEY_STORAGE, key);
  }

  function clearAdminKey() {
    sessionStorage.removeItem(ADMIN_KEY_STORAGE);
  }

  /** Wraps fetch, turning any failure into an Error with a readable message. */
  async function request(path, { method = 'GET', body = null, admin = false, auth = false } = {}) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (admin) {
      const key = getAdminKey();
      if (key) headers['X-Admin-Key'] = key;
    }
    if (auth) {
      const token = getToken();
      if (token) headers['Authorization'] = 'Bearer ' + token;
    }

    let response;
    try {
      response = await fetch(CONFIG.API_BASE_URL + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (networkError) {
      throw new Error('Cannot reach the server. Check that the backend is running on ' + CONFIG.API_BASE_URL);
    }

    if (response.status === 204) return null;

    let payload = null;
    const text = await response.text();
    if (text) {
      try { payload = JSON.parse(text); } catch (e) { payload = null; }
    }

    if (!response.ok) {
      const detail = payload && payload.details && payload.details.length
        ? payload.details.join('. ')
        : null;
      const message = (payload && payload.message) || 'Request failed with status ' + response.status;
      throw new Error(detail ? message + ': ' + detail : message);
    }

    return payload;
  }

  return {
    getAdminKey,
    setAdminKey,
    clearAdminKey,

    getFacilities(params = {}) {
      const search = new URLSearchParams();
      if (params.category && params.category !== 'All') search.set('category', params.category);
      if (params.q) search.set('q', params.q);
      const suffix = search.toString() ? '?' + search.toString() : '';
      return request('/facilities' + suffix);
    },

    getFacility(id) {
      return request('/facilities/' + id);
    },

    getCategories() {
      return request('/categories');
    },

    calculateRoute(payload) {
      return request('/route', { method: 'POST', body: payload });
    },

    adminLogin(key) {
      return request('/admin/login', { method: 'POST', body: { key } });
    },

    createFacility(payload) {
      return request('/facilities', { method: 'POST', body: payload, admin: true });
    },

    updateFacility(id, payload) {
      return request('/facilities/' + id, { method: 'PUT', body: payload, admin: true });
    },

    deleteFacility(id) {
      return request('/facilities/' + id, { method: 'DELETE', admin: true });
    },

    // ---------- Floors & POIs ----------

    getBuildingFloors(facilityId) {
      return request('/facilities/' + facilityId + '/floors');
    },

    getFloor(floorId) {
      return request('/floors/' + floorId);
    },

    getFloorPois(floorId) {
      return request('/floors/' + floorId + '/pois');
    },

    // ---------- Indoor routing ----------

    calculateIndoorRoute(payload) {
      return request('/indoor-route', { method: 'POST', body: payload });
    },

    // ---------- Auth ----------

    register(payload) {
      return request('/auth/register', { method: 'POST', body: payload });
    },

    login(payload) {
      return request('/auth/login', { method: 'POST', body: payload });
    },

    getProfile() {
      const token = localStorage.getItem('campusNavToken');
      if (!token) return Promise.reject(new Error('Not logged in'));
      return request('/user/profile', { method: 'GET', auth: true });
    },

    getUser() {
      const raw = localStorage.getItem('campusNavUser');
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    },

    setUser(user) {
      if (!user) localStorage.removeItem('campusNavUser');
      else localStorage.setItem('campusNavUser', JSON.stringify(user));
    },

    getToken() {
      return localStorage.getItem('campusNavToken');
    },

    setToken(token) {
      localStorage.setItem('campusNavToken', token);
    },

    clearToken() {
      localStorage.removeItem('campusNavToken');
      localStorage.removeItem('campusNavUser');
    },

    // ---------- Contacts ----------

    getContacts() {
      if (!getToken()) return Promise.resolve([]);
      return request('/contacts', { method: 'GET', auth: true });
    },

    createContact(payload) {
      return request('/contacts', { method: 'POST', body: payload, auth: true });
    },

    updateContact(id, payload) {
      return request('/contacts/' + id, { method: 'PUT', body: payload, auth: true });
    },

    deleteContact(id) {
      return request('/contacts/' + id, { method: 'DELETE', auth: true });
    }
  };
})();
