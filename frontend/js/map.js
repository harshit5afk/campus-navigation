/** Everything that draws on the Leaflet map. */

const CampusMap = (() => {

  let map = null;
  let blueprintLayer = null;
  let markerLayer = null;
  let routeLayer = null;
  let userMarker = null;
  const markersById = new Map();

  // Convert CAD site meters (x=East, z=South from campusCenter) -> [lat, lng]
  function cadToLatLng(xMeters, zMeters) {
    const lat = CONFIG.campusCenter.lat - zMeters * 0.00000904;
    const lng = CONFIG.campusCenter.lng + xMeters * 0.000009285;
    return [lat, lng];
  }

  function cadRectBounds(cx, cz, w, d) {
    return [
      cadToLatLng(cx - w / 2, cz + d / 2),
      cadToLatLng(cx + w / 2, cz - d / 2)
    ];
  }

  function renderCampusBlueprintOverlay() {
    if (!blueprintLayer) return;
    blueprintLayer.clearLayers();

    // 1. 5.01-Acre Campus Plot Boundary (-152.5..+135 x -36..+36)
    L.rectangle(cadRectBounds(-8.75, 0, 287.5, 72), {
      color: '#1b5e4b',
      weight: 2,
      dashArray: '6, 4',
      fillColor: '#4caf50',
      fillOpacity: 0.14,
      interactive: false
    }).addTo(blueprintLayer);

    // 2. Play Ground (-74, -2, 82x52m)
    L.rectangle(cadRectBounds(-74, -2, 82, 52), {
      color: '#0e7490',
      weight: 1.5,
      fillColor: '#22c55e',
      fillOpacity: 0.25,
      interactive: false
    }).addTo(blueprintLayer).bindTooltip('Play Ground', { permanent: false });

    // 3. Block-E: Boy's Hostel (L-shape on West)
    L.rectangle(cadRectBounds(-126, -26, 24.5, 9.5), {
      color: '#6b3fa0', weight: 1.5, fillColor: '#f4ede7', fillOpacity: 0.9, interactive: false
    }).addTo(blueprintLayer);
    L.rectangle(cadRectBounds(-133.5, -8, 9.5, 28), {
      color: '#6b3fa0', weight: 1.5, fillColor: '#f4ede7', fillOpacity: 0.9, interactive: false
    }).addTo(blueprintLayer);

    // 4. Joined U-Shaped Complex: Block-B (North), Block-D (West), Block-C (South)
    L.rectangle(cadRectBounds(-5.4, -27, 47.2, 10), {
      color: '#1b5e4b', weight: 1.5, fillColor: '#f5edc2', fillOpacity: 0.92, interactive: false
    }).addTo(blueprintLayer);
    L.rectangle(cadRectBounds(-24, -2, 10, 54), {
      color: '#c2571b', weight: 1.5, fillColor: '#f5edc2', fillOpacity: 0.92, interactive: false
    }).addTo(blueprintLayer);
    L.rectangle(cadRectBounds(-2.9, 25, 42.2, 9.5), {
      color: '#1b5e4b', weight: 1.5, fillColor: '#f5edc2', fillOpacity: 0.92, interactive: false
    }).addTo(blueprintLayer);

    // 5. Block-A Academic Quadrangle (48x63m) with Open-to-Sky Courtyard (25.55x38.53m)
    L.polygon([
      [
        cadToLatLng(42 - 24, -2 - 31.5),
        cadToLatLng(42 + 24, -2 - 31.5),
        cadToLatLng(42 + 24, -2 + 31.5),
        cadToLatLng(42 - 24, -2 + 31.5)
      ],
      [
        cadToLatLng(42 - 12.78, -2 - 19.26),
        cadToLatLng(42 + 12.78, -2 - 19.26),
        cadToLatLng(42 + 12.78, -2 + 19.26),
        cadToLatLng(42 - 12.78, -2 + 19.26)
      ]
    ], {
      color: '#6d2922',
      weight: 2,
      fillColor: '#f5edc2',
      fillOpacity: 0.95,
      interactive: false
    }).addTo(blueprintLayer);

    // Amphitheatre stage inside courtyard
    L.rectangle(cadRectBounds(42, -15.5, 15, 6.2), {
      color: '#78716c', weight: 1, fillColor: '#d6d3d1', fillOpacity: 0.9, interactive: false
    }).addTo(blueprintLayer);

    // Main Entrance & Sri Vidya Ganapathi Portico
    L.rectangle(cadRectBounds(68.8, -17.5, 5.6, 19), {
      color: '#d97742', weight: 1.5, fillColor: '#f5edc2', fillOpacity: 0.95, interactive: false
    }).addTo(blueprintLayer);

    // 6. East Zone: Basketball Court + RWH, Shaded Parking, Tennis Court
    L.rectangle(cadRectBounds(115, -20, 14, 24), {
      color: '#0e7490', weight: 1.5, fillColor: '#475569', fillOpacity: 0.85, interactive: false
    }).addTo(blueprintLayer);
    L.circle(cadToLatLng(128.5, -20), {
      radius: 3.5, color: '#0284c7', weight: 1.5, fillColor: '#38bdf8', fillOpacity: 0.85, interactive: false
    }).addTo(blueprintLayer);
    L.rectangle(cadRectBounds(115, 2, 26, 17), {
      color: '#475569', weight: 1.5, fillColor: '#9ca3af', fillOpacity: 0.7, interactive: false
    }).addTo(blueprintLayer);
    L.rectangle(cadRectBounds(115, 23, 24, 13), {
      color: '#0e7490', weight: 1.5, fillColor: '#1e293b', fillOpacity: 0.85, interactive: false
    }).addTo(blueprintLayer);
  }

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

    blueprintLayer = L.layerGroup().addTo(map);
    markerLayer = L.layerGroup().addTo(map);
    routeLayer = L.layerGroup().addTo(map);

    renderCampusBlueprintOverlay();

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
        <button class="popup-link popup-indoor" data-indoor-id="${facility.id}" style="display:none">🏢 View Indoor Map</button>
      `);

      marker.on('click', () => onSelect(facility.id));
      marker.addTo(markerLayer);
      markersById.set(facility.id, marker);
    });

    // The popup button is rendered by Leaflet, so wire it up after it opens.
    map.off('popupopen').on('popupopen', async event => {
      const el = event.popup.getElement();
      const button = el.querySelector('[data-facility-id]');
      if (button) {
        button.addEventListener('click', () =>
          onSelect(Number(button.dataset.facilityId)));
      }

      // Check if this building has indoor floor maps
      const indoorBtn = el.querySelector('[data-indoor-id]');
      if (indoorBtn) {
        try {
          const floors = await Api.getBuildingFloors(Number(indoorBtn.dataset.indoorId));
          if (floors && floors.length > 0) {
            indoorBtn.style.display = 'block';
            indoorBtn.addEventListener('click', () => {
              window.location.href = 'floor-viewer.html?buildingId=' + indoorBtn.dataset.indoorId;
            });
          }
        } catch (e) { /* no floors, keep hidden */ }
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
