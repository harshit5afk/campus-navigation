/** Floor plan renderer: loads SVG floor plans, overlays POI pins, handles zoom/pan, draws routes. */

const FloorMap = (() => {

  let currentFloorId = null;
  let currentPois = [];
  let scale = 1;
  let translateX = 0;
  let translateY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lastTranslateX = 0;
  let lastTranslateY = 0;

  const POI_ICONS = {
    CLASSROOM: '📖', LAB: '💻', WASHROOM: '🚻', HOD_OFFICE: '👔',
    ACCOUNTS: '🏦', STAIRCASE: '🪜', LIFT: '🛗', LIBRARY: '📚',
    SEMINAR_HALL: '🎤', SPORTS_ROOM: '⚽', CANTEEN: '🍽️',
    HOSTEL: '🏠', PLAYGROUND: '🏃', PARKING: '🅿️', GATE: '🚪',
    PRINCIPAL_ROOM: '🏛️', STAFF_ROOM: '👨‍🏫', CORRIDOR: '🚶', OTHER: '📍'
  };

  const POI_COLORS = {
    CLASSROOM: '#3F51B5', LAB: '#4CAF50', WASHROOM: '#E91E63', HOD_OFFICE: '#C62828',
    ACCOUNTS: '#5D4037', STAIRCASE: '#FF9800', LIFT: '#2196F3', LIBRARY: '#F9A825',
    SEMINAR_HALL: '#00838F', SPORTS_ROOM: '#0E7490', CANTEEN: '#C2571B',
    HOSTEL: '#6B3FA0', PLAYGROUND: '#0E7490', PARKING: '#5A6672', GATE: '#388E3C',
    PRINCIPAL_ROOM: '#2D4A7C', STAFF_ROOM: '#9C27B0', CORRIDOR: '#757575', OTHER: '#8A6D1F'
  };

  function init() {
    const wrap = document.getElementById('floorCanvasWrap');
    
    // Zoom buttons
    document.getElementById('zoomInBtn').addEventListener('click', () => setZoom(scale * 1.3));
    document.getElementById('zoomOutBtn').addEventListener('click', () => setZoom(scale / 1.3));
    document.getElementById('resetZoomBtn').addEventListener('click', resetView);

    // Mouse wheel zoom
    wrap.addEventListener('wheel', e => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      setZoom(scale * factor);
    }, { passive: false });

    // Pan with mouse drag
    wrap.addEventListener('mousedown', e => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastTranslateX = translateX;
      lastTranslateY = translateY;
      wrap.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', e => {
      if (!isDragging) return;
      translateX = lastTranslateX + (e.clientX - dragStartX);
      translateY = lastTranslateY + (e.clientY - dragStartY);
      applyTransform();
    });
    window.addEventListener('mouseup', () => {
      isDragging = false;
      wrap.style.cursor = 'grab';
    });

    // Touch support
    let lastTouchDist = 0;
    wrap.addEventListener('touchstart', e => {
      if (e.touches.length === 1) {
        isDragging = true;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        lastTranslateX = translateX;
        lastTranslateY = translateY;
      } else if (e.touches.length === 2) {
        isDragging = false;
        lastTouchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });
    wrap.addEventListener('touchmove', e => {
      if (e.touches.length === 1 && isDragging) {
        translateX = lastTranslateX + (e.touches[0].clientX - dragStartX);
        translateY = lastTranslateY + (e.touches[0].clientY - dragStartY);
        applyTransform();
      } else if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (lastTouchDist > 0) {
          setZoom(scale * (dist / lastTouchDist));
        }
        lastTouchDist = dist;
      }
    }, { passive: true });
    wrap.addEventListener('touchend', () => { isDragging = false; });
  }

  function setZoom(newScale) {
    scale = Math.max(0.3, Math.min(5, newScale));
    applyTransform();
  }

  function resetView() {
    scale = 1;
    translateX = 0;
    translateY = 0;
    applyTransform();
  }

  function applyTransform() {
    const wrap = document.getElementById('floorCanvasWrap');
    wrap.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
  }

  async function loadFloor(floor, onPoiSelect) {
    currentFloorId = floor.id;
    resetView();

    const img = document.getElementById('floorImage');
    const overlay = document.getElementById('floorOverlay');
    
    // Load floor plan image
    const imageUrl = floor.imageUrl.startsWith('http') 
      ? floor.imageUrl 
      : CONFIG.API_BASE_URL.replace('/api', '') + floor.imageUrl;
    
    img.src = imageUrl;
    img.style.width = floor.imageWidth + 'px';
    img.style.height = floor.imageHeight + 'px';

    overlay.setAttribute('width', floor.imageWidth);
    overlay.setAttribute('height', floor.imageHeight);
    overlay.style.width = floor.imageWidth + 'px';
    overlay.style.height = floor.imageHeight + 'px';

    // Load POIs for this floor
    try {
      currentPois = await Api.getFloorPois(floor.id);
      renderPois(currentPois, onPoiSelect);
    } catch (err) {
      UI.toast(err.message, 'error', 5000);
    }

    return currentPois;
  }

  function renderPois(pois, onSelect) {
    const overlay = document.getElementById('floorOverlay');
    // Clear existing pins but keep route lines
    overlay.querySelectorAll('.poi-pin').forEach(el => el.remove());

    pois.forEach(poi => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.classList.add('poi-pin');
      g.setAttribute('data-poi-id', poi.id);
      g.style.cursor = 'pointer';

      const color = POI_COLORS[poi.poiType] || POI_COLORS.OTHER;
      const icon = POI_ICONS[poi.poiType] || POI_ICONS.OTHER;

      // Pin circle
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', poi.xPixel);
      circle.setAttribute('cy', poi.yPixel);
      circle.setAttribute('r', 14);
      circle.setAttribute('fill', color);
      circle.setAttribute('stroke', '#fff');
      circle.setAttribute('stroke-width', 2);
      circle.setAttribute('filter', 'drop-shadow(0 2px 3px rgba(0,0,0,0.3))');
      g.appendChild(circle);

      // Icon text
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', poi.xPixel);
      text.setAttribute('y', poi.yPixel + 5);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '12');
      text.textContent = icon;
      g.appendChild(text);

      // Name label (shown on hover / always for key POIs)
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', poi.xPixel);
      label.setAttribute('y', poi.yPixel - 20);
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('font-size', '11');
      label.setAttribute('font-family', 'Inter, sans-serif');
      label.setAttribute('fill', '#1a1a2e');
      label.setAttribute('font-weight', '500');
      label.classList.add('poi-label');
      label.textContent = poi.name;
      g.appendChild(label);

      g.addEventListener('click', () => onSelect(poi));
      overlay.appendChild(g);
    });
  }

  function drawRoute(segments) {
    const overlay = document.getElementById('floorOverlay');
    // Clear existing route
    overlay.querySelectorAll('.route-line, .route-marker').forEach(el => el.remove());

    if (!segments || segments.length === 0) return;

    // Find the segment for the current floor
    const segment = segments.find(s => s.floorId === currentFloorId);
    if (!segment || segment.coordinates.length < 2) return;

    // Draw route polyline
    const points = segment.coordinates.map(c => `${c[0]},${c[1]}`).join(' ');
    
    // White outline
    const outlineLine = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    outlineLine.setAttribute('points', points);
    outlineLine.setAttribute('fill', 'none');
    outlineLine.setAttribute('stroke', '#fff');
    outlineLine.setAttribute('stroke-width', 8);
    outlineLine.setAttribute('stroke-linecap', 'round');
    outlineLine.setAttribute('stroke-linejoin', 'round');
    outlineLine.classList.add('route-line');
    overlay.insertBefore(outlineLine, overlay.firstChild);

    // Colored route
    const routeLine = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    routeLine.setAttribute('points', points);
    routeLine.setAttribute('fill', 'none');
    routeLine.setAttribute('stroke', '#E8961E');
    routeLine.setAttribute('stroke-width', 4);
    routeLine.setAttribute('stroke-linecap', 'round');
    routeLine.setAttribute('stroke-linejoin', 'round');
    routeLine.setAttribute('stroke-dasharray', '12,6');
    routeLine.classList.add('route-line');

    // Animate dash
    const animate = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
    animate.setAttribute('attributeName', 'stroke-dashoffset');
    animate.setAttribute('values', '18;0');
    animate.setAttribute('dur', '0.8s');
    animate.setAttribute('repeatCount', 'indefinite');
    routeLine.appendChild(animate);

    overlay.insertBefore(routeLine, overlay.querySelector('.poi-pin'));

    // Start marker
    const start = segment.coordinates[0];
    const startMarker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    startMarker.setAttribute('cx', start[0]);
    startMarker.setAttribute('cy', start[1]);
    startMarker.setAttribute('r', 8);
    startMarker.setAttribute('fill', '#1B5E4B');
    startMarker.setAttribute('stroke', '#fff');
    startMarker.setAttribute('stroke-width', 3);
    startMarker.classList.add('route-marker');
    overlay.insertBefore(startMarker, overlay.querySelector('.poi-pin'));

    // End marker
    const end = segment.coordinates[segment.coordinates.length - 1];
    const endMarker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    endMarker.setAttribute('cx', end[0]);
    endMarker.setAttribute('cy', end[1]);
    endMarker.setAttribute('r', 8);
    endMarker.setAttribute('fill', '#B42318');
    endMarker.setAttribute('stroke', '#fff');
    endMarker.setAttribute('stroke-width', 3);
    endMarker.classList.add('route-marker');
    overlay.insertBefore(endMarker, overlay.querySelector('.poi-pin'));
  }

  function clearRoute() {
    const overlay = document.getElementById('floorOverlay');
    overlay.querySelectorAll('.route-line, .route-marker').forEach(el => el.remove());
  }

  function highlightPoi(poiId) {
    // Remove previous highlight
    document.querySelectorAll('.poi-pin circle.highlighted').forEach(el => {
      el.classList.remove('highlighted');
      el.setAttribute('r', 14);
    });

    const pin = document.querySelector(`.poi-pin[data-poi-id="${poiId}"] circle`);
    if (pin) {
      pin.classList.add('highlighted');
      pin.setAttribute('r', 20);

      // Center on the POI
      const poi = currentPois.find(p => p.id === poiId);
      if (poi) {
        const viewer = document.getElementById('floorViewer');
        const vw = viewer.clientWidth;
        const vh = viewer.clientHeight;
        translateX = (vw / 2) - (poi.xPixel * scale);
        translateY = (vh / 2) - (poi.yPixel * scale);
        applyTransform();
      }
    }
  }

  function getPois() {
    return currentPois;
  }

  function getCurrentFloorId() {
    return currentFloorId;
  }

  return {
    init, loadFloor, renderPois, drawRoute, clearRoute,
    highlightPoi, resetView, getPois, getCurrentFloorId,
    POI_ICONS, POI_COLORS
  };
})();
