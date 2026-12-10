# Campus Navigation System

Web application that lets students and visitors find campus facilities and get
walking directions between them. Built for Sri Vijaya Vittala Institute of
Technology, Dodda Gubbi Post, Hennur-Bagalur Road, Bengaluru.

| Layer    | Technology |
|----------|-----------|
| Frontend | HTML5, CSS3, vanilla JavaScript, Leaflet.js + OpenStreetMap |
| 3D View  | Three.js (WebGL), OrbitControls, Procedural Quadrangle Architecture, Day/Night Lighting |
| Backend  | Java 17, Spring Boot 3.3 |
| Database | MySQL 8 |
| Routing  | Dijkstra's shortest path over a campus walkway graph |

---

## 1. Run it

### Start both services with one command

From the project root, after installing Node.js, run:

```powershell
npm start
```

This starts the Spring Boot backend and frontend server in separate windows.
For local demo use, it defaults to `root` / `root`; set `DB_USERNAME` and
`DB_PASSWORD` to override these values.
Open `http://localhost:5500`. MySQL must be running for the backend to become
available at `http://localhost:8080`.

### Prerequisites
- JDK 17 or newer
- MySQL 8 running locally
- Any static file server for the frontend (VS Code Live Server, or Python)

### Backend

```bash
cd backend

# Set your own values. Never commit real credentials.
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
export ADMIN_KEY=choose_an_admin_password

./mvnw spring-boot:run        # or: mvn spring-boot:run
```

The database `campus_navigation` is created automatically, the tables are
created by Hibernate, and on the first run `DataSeeder` fills them from
`src/main/resources/campus-data.json`. You should see this in the log:

```
Seeded 8 categories
Seeded 14 facilities
Seeded 18 walkway nodes
Seeded 23 walkway edges
```

The API is then live on `http://localhost:8080`.

### Frontend

```bash
cd frontend
python3 -m http.server 5500
```

Open `http://localhost:5500`. The admin dashboard is at
`http://localhost:5500/admin.html`.

> Serve the frontend over http, not by double-clicking the file. Opening it as
> `file://` blocks the API calls and the geolocation feature.

---

## 2. Putting in your own campus

Two files, nothing else:

1. **`backend/src/main/resources/campus-data.json`** — facility names,
   descriptions, coordinates, and the walkway graph.
2. **`frontend/js/config.js`** — `campusCenter`, and `API_BASE_URL` if the
   backend moves off localhost.

To get real coordinates: open Google Maps, right-click a building, and the
first item in the menu is the `latitude, longitude` pair. Copy it in.

After editing the JSON, drop the three tables and restart so the seeder reruns:

```sql
USE campus_navigation;
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE path_edges; TRUNCATE TABLE path_nodes; TRUNCATE TABLE facilities;
SET FOREIGN_KEY_CHECKS = 1;
```

The seeder only fills tables that are **empty**, so anything you add through
the admin panel survives a restart.

### The walkway graph

`pathNodes` are junctions and corners along the footpaths; `pathEdges` connect
them. The router snaps each endpoint to its nearest node and runs Dijkstra
between them, which is why a route follows the paths instead of cutting
through buildings.

Rules of thumb when you survey your own campus:
- Put a node wherever two paths meet or a path bends.
- Every node must be reachable from every other node, otherwise the router
  falls back to a straight line.
- Roughly 15 to 25 nodes is enough for a normal college campus.

---

## 3. API reference

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET    | `/api/facilities` | All facilities. Optional `?category=Food` or `?q=library` | public |
| GET    | `/api/facilities/{id}` | One facility | public |
| POST   | `/api/facilities` | Create | admin key |
| PUT    | `/api/facilities/{id}` | Update | admin key |
| DELETE | `/api/facilities/{id}` | Delete | admin key |
| GET    | `/api/categories` | All categories | public |
| POST   | `/api/route` | Calculate a walking route | public |
| POST   | `/api/admin/login` | Verify the admin key | public |

Status codes: `200` OK, `201` Created, `204` No Content on delete, `400` for a
validation failure, `401` for a bad admin key, `404` for a missing id, `500`
for anything unexpected. Every error returns the same JSON shape:

```json
{
  "timestamp": "2026-09-17T14:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Some fields need fixing",
  "details": ["latitude: Latitude is required"]
}
```

### Route request

```bash
curl -X POST http://localhost:8080/api/route \
  -H "Content-Type: application/json" \
  -d '{"fromFacilityId": 1, "toFacilityId": 6}'
```

Or from the user's live GPS position:

```json
{ "fromLat": 13.0838, "fromLng": 77.6690, "toFacilityId": 6 }
```

### Admin write request

```bash
curl -X POST http://localhost:8080/api/facilities \
  -H "Content-Type: application/json" \
  -H "X-Admin-Key: choose_an_admin_password" \
  -d '{"name":"New Block","category":"Academic","latitude":13.0851,"longitude":77.669}'
```

---

## 4. Project structure

```
campus-navigation/
├── frontend/
│   ├── index.html              map, search, filters, directions
│   ├── admin.html              admin dashboard
│   ├── css/style.css
│   └── js/
│       ├── config.js           EDIT ME - coordinates and API URL
│       ├── api.js              every fetch call and error handling
│       ├── ui.js               toasts, escaping, shared state
│       ├── map.js              Leaflet setup, markers, route drawing
│       ├── search.js           search box and results
│       ├── filters.js          category chips
│       ├── navigation.js       route form, summary, turn-by-turn
│       ├── geolocation.js      My Location button
│       ├── app.js              wires the modules together
│       └── admin.js            admin CRUD and coordinate picker
└── backend/
    ├── pom.xml
    └── src/main/
        ├── java/com/campus/navigation/
        │   ├── CampusNavigationApplication.java
        │   ├── controller/     Facility, Category, Route, Admin
        │   ├── service/        FacilityService, CategoryService, RouteService
        │   ├── repository/     four Spring Data interfaces
        │   ├── model/          Facility, Category, PathNode, PathEdge
        │   ├── dto/            request and response shapes
        │   ├── exception/      custom exceptions + GlobalExceptionHandler
        │   ├── config/         CORS, admin key check, DataSeeder
        │   └── util/           GeoUtils - Haversine, bearing, turn words
        └── resources/
            ├── application.properties
            ├── campus-data.json    EDIT ME - all campus data
            └── schema.sql          reference DDL for your report
```

---

## 5. How the routing works

Worth understanding before your viva, because this is the most substantial
part of the project.

1. **Build the graph.** `path_nodes` are points, `path_edges` are the walkable
   links between them. Edge weight is not stored; it is the real ground
   distance, computed with the Haversine formula in `GeoUtils`.

2. **Snap the endpoints.** The start and destination are buildings, not graph
   nodes, so `nearestNode()` finds the closest walkway node to each.

3. **Dijkstra.** `RouteService.shortestPath()` explores outward from the start
   node, always expanding the cheapest unsettled node next, using a
   `PriorityQueue` ordered by distance so far. When the destination is
   settled, the `cameFrom` map is walked backwards to rebuild the path.
   Complexity is O(E log V).

4. **Stitch and measure.** The real start point, the node path, and the real
   destination are joined into one polyline. Total distance is the sum of the
   segments; walking time is distance divided by 4.5 km/h, configurable in
   `application.properties`.

5. **Turn-by-turn.** For each pair of consecutive segments the change in
   compass bearing gives the instruction: under 20 degrees is straight, 20-60
   is "bear", 60-135 is "turn", beyond that is "turn sharp". Consecutive
   straight segments are merged so the list stays short.

If the graph is empty or two nodes are not connected, the route falls back to
a straight line rather than failing, so the map always shows something.

---

## 6. Security notes

- No credential is hardcoded. `application.properties` reads `DB_USERNAME`,
  `DB_PASSWORD` and `ADMIN_KEY` from environment variables, with development
  fallbacks you must change.
- The frontend never talks to MySQL. Everything goes through the REST API.
- `AdminKeyInterceptor` rejects every POST, PUT and DELETE that arrives
  without the correct `X-Admin-Key` header, so opening `admin.html` is not
  enough to change data.
- All user input is validated twice: in the browser for quick feedback, and
  again on the server with Bean Validation, which is the check that counts.
- Anything from the backend is escaped before it reaches `innerHTML`, so a
  facility name containing HTML cannot inject script.

For a production deployment you would replace the shared admin key with
Spring Security and per-user accounts. The shared key is deliberate here: it
keeps the project readable and demonstrable.

---

## 7. Testing checklist

| # | Check | Expected |
|---|-------|----------|
| 1 | Open the map | 14 markers, colour coded by category |
| 2 | Search "lib" | Central Library appears, clicking zooms to it |
| 3 | Click the Food chip | Only the canteen marker remains |
| 4 | Click a marker | Details panel with hours, contact, services |
| 5 | Main Gate to Central Library | About 271 m, 4 min, route follows paths |
| 6 | My Location, then deny permission | Readable message, app keeps working |
| 7 | Admin sign in with a wrong key | 401 and an inline error |
| 8 | Add a location in admin | Appears on the main map after refresh |
| 9 | Delete a location | Confirmation, then it disappears |
| 10 | Resize to phone width | Map fills the screen, panel becomes a bottom sheet |

---

## 8. Troubleshooting

**"Cannot reach the server"** — the backend is not running, or
`API_BASE_URL` in `config.js` points at the wrong port.

**CORS error in the console** — add the origin you are serving the frontend
from to `app.cors.allowed-origins` in `application.properties`.

**`Access denied for user`** — `DB_USERNAME` or `DB_PASSWORD` is wrong, or you
forgot to export them in the shell that runs the backend.

**Map is blank or grey** — no internet connection, so the OpenStreetMap tiles
cannot load. Check the browser console.

**"My location" does nothing** — geolocation only works over https or on
localhost, and the browser may have remembered a denial. Reset the site
permission and try again.
