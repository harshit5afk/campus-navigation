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
  async function request(path, { method = 'GET', body = null, admin = false } = {}) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (admin) {
      const key = getAdminKey();
      if (key) headers['X-Admin-Key'] = key;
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
    }
  };
})();
