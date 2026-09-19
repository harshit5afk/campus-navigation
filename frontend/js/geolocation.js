/**
 * "My location" button. Every failure path shows a readable message rather
 * than leaving the user with a dead button.
 */

const Geolocation = (() => {

  function init() {
    document.getElementById('locateBtn').addEventListener('click', locate);
  }

  function locate() {
    const button = document.getElementById('locateBtn');

    if (!('geolocation' in navigator)) {
      UI.toast('This browser does not support location. You can still pick a starting point from the list.', 'warn', 5200);
      return;
    }

    // Browsers block geolocation on plain http except on localhost.
    if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      UI.toast('Location needs https. Open the site over https or on localhost.', 'warn', 5200);
      return;
    }

    button.disabled = true;
    UI.toast('Finding your location\u2026');

    navigator.geolocation.getCurrentPosition(
      position => {
        button.disabled = false;
        const { latitude, longitude, accuracy } = position.coords;

        State.userPosition = { lat: latitude, lng: longitude };
        CampusMap.showUserPosition(latitude, longitude, accuracy);
        document.getElementById('fromSelect').value = '__me__';

        if (!isNearCampus(latitude, longitude)) {
          UI.toast('You look like you are outside the campus, so directions may start off the map.', 'warn', 5200);
        } else {
          UI.toast('Location found. It is set as your starting point.');
        }
      },
      error => {
        button.disabled = false;
        UI.toast(messageFor(error), 'error', 5600);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }

  function messageFor(error) {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return 'Location permission was denied. Pick a starting point from the list instead, or allow location in your browser settings.';
      case error.POSITION_UNAVAILABLE:
        return 'Your location is not available right now. Try again outdoors or pick a starting point from the list.';
      case error.TIMEOUT:
        return 'Finding your location took too long. Try again, or pick a starting point from the list.';
      default:
        return 'Could not get your location. Pick a starting point from the list instead.';
    }
  }

  /** Rough check: within about 1.5 km of the campus centre. */
  function isNearCampus(lat, lng) {
    const dLat = lat - CONFIG.campusCenter.lat;
    const dLng = lng - CONFIG.campusCenter.lng;
    const metres = Math.sqrt(dLat * dLat + dLng * dLng) * 111_000;
    return metres < 1500;
  }

  return { init };
})();
