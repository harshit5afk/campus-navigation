/**
 * Central configuration for the frontend.
 * Change these values, and campus-data.json on the backend, to point the
 * app at your own campus. Nothing else needs editing.
 */
const CONFIG = {
  // Where the Spring Boot backend is running.
  API_BASE_URL: 'http://localhost:8080/api',

  // Approximate centre of Sri Vijaya Vittala Institute of Technology,
  // Dodda Gubbi Post, Hennur-Bagalur Road, Bangalore 560077.
  // Replace with your own surveyed centre point.
  campusCenter: { lat: 13.08510, lng: 77.66900 },

  defaultZoom: 17,
  focusZoom: 19,
  minZoom: 15,
  maxZoom: 21,

  // Map tiles. OpenStreetMap standard tiles, free for low traffic use.
  tileUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  tileAttribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

  // Used when a marker has no category colour from the backend.
  fallbackColour: '#5A6672',

  // How far outside the campus the map can be dragged, in degrees.
  panPadding: 0.012
};
