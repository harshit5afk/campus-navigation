/** Everything that draws on the Leaflet map. */

const CampusMap = (() => {

  let map = null;
  let markerLayer = null;
  let routeLayer = null;
  let userMarker = null;
  const markersById = new Map();

  function init() {
    map = L.map('map', {
      center: [CONFIG.campusCenter.lat, CONFIG.campusCenter.lng],
      zoom: CONFIG.defaultZoom,
      minZoom: CONFIG.minZoom,
      maxZoom: CONFIG.maxZoom,
      zoomControl: true,
      maxBounds: [
        [CONFIG.campusCenter.lat - CONFIG.panPadding, CONFIG.campusCenter.lng - CONFIG.panPadding],
        [CONFIG.campusCenter.lat + CONFIG.panPadding, CONFIG.campusCenter.lng + CONFIG.panPadding]
      ],
      maxBoundsViscosity: 0.7
    });

    L.tileLayer(CONFIG.tileUrl, {
      attribution: CONFIG.tileAttribution,
      maxZoom: CONFIG.maxZoom
    }).addTo(map);

    markerLayer = L.layerGroup().addTo(map);
    routeLayer = L.layerGroup().addTo(map);

    // Leaflet needs a nudge when its container finishes sizing.
    setTimeout(() => map.invalidateSize(), 150);
    window.addEventListener('resize', UI.debounce(() => map.invalidateSize(), 200));

    return map;
  }

  function buildIcon(facility) {
    const colour = facility.categoryColour || CONFIG.fallbackColour;
    const icon = facility.categoryIcon || '';
    return L.divIcon({
      className: '',
      html: `<div class="pin" style="background:${colour}"><span>${UI.escapeHtml(icon)}</span></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 26],
      popupAnchor: [0, -24]
    });
  }

  /** Redraws all pins. Called after loading or filtering. */
  function renderMarkers(facilities, onSelect) {
    markerLayer.clearLayers();
    markersById.clear();

    facilities.forEach(facility => {
      const marker = L.marker([facility.latitude, facility.longitude], {
        icon: buildIcon(facility),
        title: facility.name,
        alt: facility.name
      });

      marker.bindPopup(`
        <div class="popup-name">${UI.escapeHtml(facility.name)}</div>
        <div class="popup-meta">${UI.escapeHtml(facility.category)}${
          facility.building ? ' &middot; ' + UI.escapeHtml(facility.building) : ''}</div>
        <button class="popup-link" data-facility-id="${facility.id}">See full details</button>
      `);

      marker.on('click', () => onSelect(facility.id));
      marker.addTo(markerLayer);
      markersById.set(facility.id, marker);
    });

    // The popup button is rendered by Leaflet, so wire it up after it opens.
    map.off('popupopen').on('popupopen', event => {
      const button = event.popup.getElement().querySelector('[data-facility-id]');
      if (button) {
        button.addEventListener('click', () =>
          onSelect(Number(button.dataset.facilityId)));
      }
    });
  }

  function focusFacility(facility, { openPopup = true } = {}) {
    if (!facility) return;
    map.flyTo([facility.latitude, facility.longitude], CONFIG.focusZoom, { duration: 0.7 });

    const marker = markersById.get(facility.id);
    if (marker) {
      if (openPopup) marker.openPopup();
      const pin = marker.getElement() && marker.getElement().querySelector('.pin');
      if (pin) {
        pin.classList.remove('pin-active');
        void pin.offsetWidth;          // restart the animation
        pin.classList.add('pin-active');
      }
    }
  }

  function drawRoute(coordinates) {
    routeLayer.clearLayers();
    if (!coordinates || coordinates.length < 2) return;

    const latLngs = coordinates.map(pair => [pair[0], pair[1]]);

    // A wide pale line underneath gives the route a readable outline on any tile.
    L.polyline(latLngs, { color: '#FFFFFF', weight: 10, opacity: 0.9 }).addTo(routeLayer);
    L.polyline(latLngs, { color: '#E8961E', weight: 5, opacity: 1, lineJoin: 'round' }).addTo(routeLayer);

    L.circleMarker(latLngs[0], {
      radius: 7, color: '#fff', weight: 3, fillColor: '#1B5E4B', fillOpacity: 1
    }).addTo(routeLayer);

    L.circleMarker(latLngs[latLngs.length - 1], {
      radius: 7, color: '#fff', weight: 3, fillColor: '#B42318', fillOpacity: 1
    }).addTo(routeLayer);

    map.fitBounds(L.latLngBounds(latLngs), { padding: [60, 60], maxZoom: CONFIG.focusZoom });
  }

  function clearRoute() {
    routeLayer.clearLayers();
  }

  function showUserPosition(lat, lng, accuracy) {
    if (userMarker) {
      map.removeLayer(userMarker);
    }
    userMarker = L.layerGroup([
      L.circle([lat, lng], {
        radius: Math.min(accuracy || 25, 80),
        color: '#1D6FD0', weight: 1, fillColor: '#1D6FD0', fillOpacity: 0.12
      }),
      L.marker([lat, lng], {
        icon: L.divIcon({ className: '', html: '<div class="user-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }),
        title: 'You are here'
      })
    ]).addTo(map);

    map.flyTo([lat, lng], CONFIG.focusZoom, { duration: 0.7 });
  }

  function resetView() {
    map.flyTo([CONFIG.campusCenter.lat, CONFIG.campusCenter.lng], CONFIG.defaultZoom, { duration: 0.6 });
    map.closePopup();
  }

  return {
    init, renderMarkers, focusFacility, drawRoute,
    clearRoute, showUserPosition, resetView,
    get instance() { return map; }
  };
})();
