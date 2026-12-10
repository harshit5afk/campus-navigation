/**
 * Authoritative VVIT campus dataset & client-side Dijkstra walkway graph
 * (matches backend/src/main/resources/campus-data.json and frontend/js/campus-3d-data.js).
 * Ensures the 2D map, search, and Get Directions stay 100% accurate even if the
 * backend database has stale coordinates or is offline.
 */
const VVIT_DATA = (() => {
  const CENTER = { lat: 13.07702, lng: 77.66539 };

  function cadToLatLng(xMeters, zMeters) {
    return {
      lat: Number((CENTER.lat - zMeters * 0.00000904).toFixed(5)),
      lng: Number((CENTER.lng + xMeters * 0.000009285).toFixed(5))
    };
  }

  const categories = [
    { name: 'Academic', colour: '#1B5E4B', icon: '🎓' },
    { name: 'Administration', colour: '#2D4A7C', icon: '🏛️' },
    { name: 'Food', colour: '#C2571B', icon: '🍽️' },
    { name: 'Accommodation', colour: '#6B3FA0', icon: '🏠' },
    { name: 'Sports', colour: '#0E7490', icon: '⚽' },
    { name: 'Medical', colour: '#B42318', icon: '⚕️' },
    { name: 'Parking', colour: '#5A6672', icon: '🅿️' },
    { name: 'Other', colour: '#8A6D1F', icon: '📍' }
  ];

  const catMap = Object.fromEntries(categories.map(c => [c.name, c]));

  const rawFacilities = [
    {
      id: 1,
      name: 'Main Gate (1st Gate)',
      category: 'Other',
      latitude: 13.07669,
      longitude: 77.66615,
      building: '1st Gate (South-East)',
      description: 'Primary campus entrance on Hennur-Bagalur / Dodda Gubbi Road with granite wing walls, 24/7 security cabin, and main driveway to Block-A.',
      contact: '080-2846 1100',
      openingHours: 'Open 24 hours',
      services: ['Security desk', 'Visitor register', 'Main entry']
    },
    {
      id: 2,
      name: '2nd Gate (Hostel)',
      category: 'Other',
      latitude: 13.07669,
      longitude: 77.66429,
      building: '2nd Gate (South-West)',
      description: 'Secondary entrance on the West boundary next to Block-E Boys Hostel and the Play Ground.',
      contact: '080-2846 1100',
      openingHours: 'Open 6:00 AM - 10:00 PM',
      services: ['Hostel entry', 'Play Ground access', 'Gate security']
    },
    {
      id: 3,
      name: 'Block-A (Academic Block)',
      category: 'Academic',
      latitude: 13.07704,
      longitude: 77.66578,
      building: 'Block A (Plinth Area 2,220 Sqm)',
      description: 'Main 4-storey quadrangle academic block with Open-to-Sky courtyard, Amphitheatre, Ground Floor Labs (001-016), and First Floor Classrooms & Library (101-117).',
      contact: '080-2846 1105',
      openingHours: 'Mon-Sat, 8:30 AM - 5:30 PM',
      services: ['Classrooms', 'CS/Mech/Physics/Chem Labs', 'Lift', 'Restrooms']
    },
    {
      id: 4,
      name: 'Sri Vidya Ganapathi Temple',
      category: 'Other',
      latitude: 13.0772,
      longitude: 77.66604,
      building: 'Block A East Portico',
      description: 'Campus temple situated right beside the Block A Main Entrance Portico facing the entrance plaza.',
      contact: '080-2846 1101',
      openingHours: 'Daily, 7:00 AM - 7:00 PM',
      services: ['Temple shrine', 'Main Portico Plaza']
    },
    {
      id: 5,
      name: 'Open-to-Sky Courtyard & Amphitheatre',
      category: 'Academic',
      latitude: 13.07712,
      longitude: 77.66578,
      building: 'Block A Center',
      description: '25.55m x 38.53m central quadrangle inside Block A featuring the stepped concrete amphitheatre stage, red-inlaid courtyard pavers, and palm trees.',
      contact: '080-2846 1105',
      openingHours: 'Mon-Sat, 8:30 AM - 6:00 PM',
      services: ['Amphitheatre stage', 'Cultural events', 'Outdoor seating']
    },
    {
      id: 6,
      name: 'Computer Lab Complex',
      category: 'Academic',
      latitude: 13.07698,
      longitude: 77.66595,
      building: 'Block A, Ground Floor (001-006)',
      description: 'CS programming, DBMS, Data Structures, Networks, Web Tech, Server, and Microprocessor labs on the Ground Floor East Wing.',
      contact: '080-2846 1115',
      openingHours: 'Mon-Sat, 9:00 AM - 6:00 PM',
      services: ['180+ workstations', 'Gigabit LAN', 'Wi-Fi', 'UPS backup']
    },
    {
      id: 7,
      name: 'Central Library (Rooms 115-117)',
      category: 'Academic',
      latitude: 13.07679,
      longitude: 77.66576,
      building: 'Block A, First Floor (115, 116, 117)',
      description: 'Library & Information Centre spanning the South Wing of Block A First Floor with lending, reference, digital terminals, and reading hall.',
      contact: '080-2846 1120',
      openingHours: 'Mon-Sat, 8:30 AM - 7:00 PM',
      services: ['Reading hall', 'Digital library', 'Reference section', 'Photocopy']
    },
    {
      id: 8,
      name: 'Administrative Office (Rooms 008-009)',
      category: 'Administration',
      latitude: 13.07679,
      longitude: 77.66568,
      building: 'Block A, Ground Floor (007-009)',
      description: 'Principal cabin, Waiting lounge, Main Office, Trust Office, and Examination Section (007) on the Ground Floor South Wing.',
      contact: '080-2846 1101',
      openingHours: 'Mon-Sat, 9:30 AM - 4:30 PM',
      services: ['Principal office', 'Admissions', 'Accounts', 'Exam section']
    },
    {
      id: 9,
      name: 'Block-B (Workshop & Seminar Hall)',
      category: 'Academic',
      latitude: 13.07726,
      longitude: 77.66534,
      building: 'Block B (North Wing)',
      description: 'Connected North wing between Block D and Block A housing the Mechanical Workshop and Seminar Hall.',
      contact: '080-2846 1122',
      openingHours: 'Mon-Sat, 9:00 AM - 5:00 PM',
      services: ['Mechanical Workshop', 'Seminar Hall']
    },
    {
      id: 10,
      name: 'Block-C (Civil Concrete Lab & Classrooms)',
      category: 'Academic',
      latitude: 13.07679,
      longitude: 77.66536,
      building: 'Block C (South Wing)',
      description: 'Connected South wing housing the Civil Concrete Technology Lab and additional classrooms.',
      contact: '080-2846 1118',
      openingHours: 'Mon-Sat, 8:30 AM - 5:30 PM',
      services: ['Civil Concrete Lab', 'Classrooms']
    },
    {
      id: 11,
      name: 'Block-D (College Canteen & Girls Hostel)',
      category: 'Food',
      latitude: 13.07706,
      longitude: 77.66517,
      building: 'Block D (West-Center Wing)',
      description: 'College Canteen serving South Indian meals, breakfast and snacks, plus Girls Hostel accommodation with a covered ground-floor passage to the Play Ground.',
      contact: '080-2846 1130',
      openingHours: 'Daily, 7:30 AM - 8:30 PM',
      services: ['Canteen dining', 'Breakfast & Lunch', 'Girls Hostel', 'Play Ground Passage']
    },
    {
      id: 12,
      name: 'Play Ground',
      category: 'Sports',
      latitude: 13.07704,
      longitude: 77.6647,
      building: 'West Campus Field',
      description: 'Large outdoor Play Ground between Block D and Block E for cricket, football, and athletics.',
      contact: '080-2846 1150',
      openingHours: 'Daily, 6:00 AM - 7:00 PM',
      services: ['Cricket pitch', 'Football field', 'Running track']
    },
    {
      id: 13,
      name: 'Block-E (Boys Hostel)',
      category: 'Accommodation',
      latitude: 13.07711,
      longitude: 77.66418,
      building: 'Block E (5 Floors)',
      description: '5-storey L-shaped on-campus residence for male students on the West boundary with mess, common room, and 24/7 warden support.',
      contact: '080-2846 1160',
      openingHours: 'Open 24 hours',
      services: ['Dormitories', 'Mess', 'Wi-Fi', 'Study rooms', 'Warden on duty']
    },
    {
      id: 14,
      name: 'Basketball Court & RWH Tank',
      category: 'Sports',
      latitude: 13.0772,
      longitude: 77.66646,
      building: 'North-East Sports Zone',
      description: 'Outdoor concrete Basketball Court situated beside the Rainwater Harvesting (RWH) Tank on the North-East side.',
      contact: '080-2846 1130',
      openingHours: 'Daily, 6:00 AM - 7:30 PM',
      services: ['Basketball court', 'Floodlights', 'Rainwater Harvesting Tank']
    },
    {
      id: 15,
      name: 'Tree-Shaded Parking Area',
      category: 'Parking',
      latitude: 13.077,
      longitude: 77.66646,
      building: 'East Parking Zone',
      description: 'Student and faculty parking lot shaded by dense mango and garden trees between the Basketball Court and Tennis Court.',
      contact: '080-2846 1100',
      openingHours: 'Mon-Sat, 7:30 AM - 7:30 PM',
      services: ['Car parking', 'Two-wheeler parking', 'Tree shade']
    },
    {
      id: 16,
      name: 'Outdoor Tennis Court',
      category: 'Sports',
      latitude: 13.07681,
      longitude: 77.66646,
      building: 'South-East Corner',
      description: 'East-West outdoor asphalt Tennis Court located right beside Hennur-Bagalur Main Road and the Main Gate.',
      contact: '080-2846 1130',
      openingHours: 'Daily, 6:00 AM - 7:30 PM',
      services: ['Tennis court', 'Net', 'Perimeter fencing']
    },
    {
      id: 17,
      name: 'Medical Room',
      category: 'Medical',
      latitude: 13.07685,
      longitude: 77.6656,
      building: 'Block A, Ground Floor',
      description: 'First aid room with a nurse on duty during college hours and ambulance support.',
      contact: '080-2846 1170',
      openingHours: 'Mon-Sat, 9:00 AM - 5:00 PM',
      services: ['First aid', 'Nurse on duty', 'Rest bed', 'Ambulance on call']
    }
  ];

  const facilities = rawFacilities.map(f => ({
    ...f,
    categoryColour: (catMap[f.category] && catMap[f.category].colour) || '#5A6672',
    categoryIcon: (catMap[f.category] && catMap[f.category].icon) || '📍'
  }));

  const pathNodes = [
    { id: 'n1',  latitude: 13.07669, longitude: 77.66615, label: 'Main Gate (1st Gate)' },
    { id: 'n2',  latitude: 13.07690, longitude: 77.66613, label: 'Main Driveway' },
    { id: 'n3',  latitude: 13.07716, longitude: 77.66609, label: 'Entrance Plaza' },
    { id: 'n4',  latitude: 13.07716, longitude: 77.66596, label: 'Block-A East Porch' },
    { id: 'n5',  latitude: 13.07704, longitude: 77.66578, label: 'Block-A Courtyard' },
    { id: 'n6',  latitude: 13.07682, longitude: 77.66578, label: 'Block-A South Wing' },
    { id: 'n7',  latitude: 13.07698, longitude: 77.66595, label: 'CS Lab Corridor' },
    { id: 'n8',  latitude: 13.07704, longitude: 77.66549, label: 'Block-A West Passage' },
    { id: 'n9',  latitude: 13.07704, longitude: 77.66532, label: 'Central Courtyard (Blocks B-D-C)' },
    { id: 'n10', latitude: 13.07722, longitude: 77.66534, label: 'Block-B Workshop Path' },
    { id: 'n11', latitude: 13.07684, longitude: 77.66536, label: 'Block-C Civil Lab Path' },
    { id: 'n12', latitude: 13.07691, longitude: 77.66517, label: 'Block-D Passage Arch' },
    { id: 'n13', latitude: 13.07704, longitude: 77.66470, label: 'Play Ground Center' },
    { id: 'n14', latitude: 13.07669, longitude: 77.66429, label: '2nd Gate (Hostel Gate)' },
    { id: 'n15', latitude: 13.07709, longitude: 77.66426, label: 'Block-E Boys Hostel' },
    { id: 'n16', latitude: 13.07700, longitude: 77.66639, label: 'East Parking Lot' },
    { id: 'n17', latitude: 13.07720, longitude: 77.66639, label: 'Basketball Court & RWH' },
    { id: 'n18', latitude: 13.07681, longitude: 77.66639, label: 'Tennis Court Path' }
  ];

  const pathEdges = [
    { from: 'n1',  to: 'n2',  pathName: 'Main entrance drive' },
    { from: 'n2',  to: 'n3',  pathName: 'Entrance plaza walk' },
    { from: 'n3',  to: 'n4',  pathName: 'Block-A portico approach' },
    { from: 'n4',  to: 'n5',  pathName: 'Block-A foyer' },
    { from: 'n4',  to: 'n7',  pathName: 'East wing corridor' },
    { from: 'n5',  to: 'n7',  pathName: 'Courtyard East gallery' },
    { from: 'n5',  to: 'n6',  pathName: 'Courtyard South gallery' },
    { from: 'n5',  to: 'n8',  pathName: 'Block-A West passage' },
    { from: 'n8',  to: 'n9',  pathName: 'Central courtyard walk' },
    { from: 'n9',  to: 'n10', pathName: 'Block-B walkway' },
    { from: 'n9',  to: 'n11', pathName: 'Block-C walkway' },
    { from: 'n9',  to: 'n12', pathName: 'Block-D passage' },
    { from: 'n12', to: 'n13', pathName: 'Play Ground path' },
    { from: 'n13', to: 'n14', pathName: '2nd Gate walkway' },
    { from: 'n13', to: 'n15', pathName: 'Boys Hostel path' },
    { from: 'n14', to: 'n15', pathName: 'Hostel drive' },
    { from: 'n2',  to: 'n18', pathName: 'Tennis court walk' },
    { from: 'n2',  to: 'n16', pathName: 'Parking lane' },
    { from: 'n16', to: 'n17', pathName: 'Basketball court path' },
    { from: 'n3',  to: 'n16', pathName: 'Plaza to parking' },
    { from: 'n1',  to: 'n14', pathName: 'Hennur-Bagalur Main Road' }
  ];

  const rawRooms = [
    // Ground Floor (001-016)
    { code: '001', floor: 'Ground Floor', name: 'Comp Graphics & Network Prog Lab (CS)', wing: 'East (NE)', x: 18, z: -24, node: 'n4' },
    { code: '002', floor: 'Ground Floor', name: 'Basic Comp Skills / Server / Internet Lab', wing: 'East', x: 18, z: -4, node: 'n4' },
    { code: '003', floor: 'Ground Floor', name: 'HDL & VLSI / Microprocessor / DSP Lab', wing: 'East', x: 18, z: 8, node: 'n7' },
    { code: '004', floor: 'Ground Floor', name: 'Data Structures / Unix / DBMS / DAA Lab', wing: 'East', x: 18, z: 18, node: 'n7' },
    { code: '005', floor: 'Ground Floor', name: 'UPS Room', wing: 'East', x: 18, z: 24.5, node: 'n7' },
    { code: '006', floor: 'Ground Floor', name: 'Sys SW / Web Prog / Microcontroller Lab', wing: 'East (SE)', x: 18, z: 28, node: 'n6' },
    { code: '007', floor: 'Ground Floor', name: 'Surveying Lab & Examination Section', wing: 'South', x: 4, z: 27, node: 'n6' },
    { code: '008', floor: 'Ground Floor', name: 'Principal Cabin, Waiting & Main Office', wing: 'South', x: -7, z: 27, node: 'n6' },
    { code: '009', floor: 'Ground Floor', name: 'Administration Room & Trust Office', wing: 'South (SW)', x: -17, z: 27, node: 'n6' },
    { code: '010', floor: 'Ground Floor', name: 'BMT & Metallographic Lab', wing: 'West', x: -18, z: 12, node: 'n8' },
    { code: '011', floor: 'Ground Floor', name: 'Machine Shop Lab', wing: 'West', x: -18, z: -4, node: 'n8' },
    { code: '012', floor: 'Ground Floor', name: "Boy's Toilet & Lobby", wing: 'West', x: -18, z: -19, node: 'n8' },
    { code: '013', floor: 'Ground Floor', name: 'Store Room', wing: 'West', x: -15, z: -18, node: 'n8' },
    { code: '014', floor: 'Ground Floor', name: "Girl's Toilet & Lobby", wing: 'West (NW)', x: -18, z: -26, node: 'n5' },
    { code: '015', floor: 'Ground Floor', name: 'Energy Conversion Lab', wing: 'North', x: -8, z: -27, node: 'n5' },
    { code: '016', floor: 'Ground Floor', name: 'FM & Hydraulics Lab', wing: 'North', x: 5, z: -27, node: 'n5' },
    // First Floor (101-117)
    { code: '101', floor: 'First Floor', name: 'Engineering Physics Lab', wing: 'East (SE)', x: 18, z: 26, node: 'n6' },
    { code: '102', floor: 'First Floor', name: 'Lecture Hall 101', wing: 'East', x: 18, z: 15, node: 'n7' },
    { code: '103', floor: 'First Floor', name: 'Lecture Hall 102', wing: 'East', x: 18, z: 5, node: 'n7' },
    { code: '104', floor: 'First Floor', name: 'Lecture Hall 103', wing: 'East', x: 18, z: -5, node: 'n4' },
    { code: '105', floor: 'First Floor', name: 'Lecture Hall 104', wing: 'East', x: 18, z: -15, node: 'n4' },
    { code: '106', floor: 'First Floor', name: 'Chemistry Lab', wing: 'East (NE)', x: 18, z: -25, node: 'n4' },
    { code: '107', floor: 'First Floor', name: 'Lecture Hall 105', wing: 'North', x: 4, z: -27, node: 'n5' },
    { code: '108', floor: 'First Floor', name: 'Comp Science Staff Room', wing: 'North', x: -7, z: -27, node: 'n5' },
    { code: '109', floor: 'First Floor', name: "Girl's Toilet & Rest Room", wing: 'West (NW)', x: -18, z: -26, node: 'n5' },
    { code: '110', floor: 'First Floor', name: 'Store Room (1F)', wing: 'West', x: -15, z: -18, node: 'n8' },
    { code: '111', floor: 'First Floor', name: "Boy's Toilet & Lobby (1F)", wing: 'West', x: -18, z: -19, node: 'n8' },
    { code: '112', floor: 'First Floor', name: 'Mechanical M & M Lab', wing: 'West', x: -18, z: -10, node: 'n8' },
    { code: '113', floor: 'First Floor', name: 'Heat & Mass Transfer Lab', wing: 'West', x: -18, z: 0, node: 'n8' },
    { code: '114', floor: 'First Floor', name: 'Building Planning & Drawing Hall', wing: 'West', x: -18, z: 12, node: 'n8' },
    { code: '115-117', floor: 'First Floor', name: 'Library & Info Centre (115, 116, 117)', wing: 'South', x: -2, z: 27, node: 'n6' }
  ];

  const rooms = rawRooms.map(r => {
    const pos = cadToLatLng(42 + r.x, -2 + r.z);
    return {
      ...r,
      id: 'room:' + r.code,
      label: `Room ${r.code} — ${r.name}`,
      latitude: pos.lat,
      longitude: pos.lng
    };
  });

  function distanceMetres(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function nearestNodeId(lat, lng) {
    let bestId = pathNodes[0].id;
    let bestDist = Infinity;
    for (const n of pathNodes) {
      const d = distanceMetres(lat, lng, n.latitude, n.longitude);
      if (d < bestDist) {
        bestDist = d;
        bestId = n.id;
      }
    }
    return bestId;
  }

  function compassDirection(lat1, lng1, lat2, lng2) {
    const dLat = lat2 - lat1;
    const dLng = lng2 - lng1;
    const angle = (Math.atan2(dLng, dLat) * 180 / Math.PI + 360) % 360;
    const dirs = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
    return dirs[Math.round(angle / 45) % 8];
  }

  function calculateRoute(startPoint, endPoint) {
    const nodeById = Object.fromEntries(pathNodes.map(n => [n.id, n]));
    const adj = {};
    pathNodes.forEach(n => { adj[n.id] = []; });
    pathEdges.forEach(e => {
      const a = nodeById[e.from];
      const b = nodeById[e.to];
      if (!a || !b) return;
      const dist = distanceMetres(a.latitude, a.longitude, b.latitude, b.longitude);
      adj[e.from].push({ to: e.to, dist, pathName: e.pathName });
      adj[e.to].push({ to: e.from, dist, pathName: e.pathName });
    });

    const startNodeId = startPoint.nodeId || nearestNodeId(startPoint.latitude, startPoint.longitude);
    const endNodeId = endPoint.nodeId || nearestNodeId(endPoint.latitude, endPoint.longitude);

    const dist = {};
    const prev = {};
    const edgeUsed = {};
    const visited = new Set();
    pathNodes.forEach(n => { dist[n.id] = Infinity; });
    dist[startNodeId] = 0;

    while (true) {
      let u = null;
      let minD = Infinity;
      for (const n of pathNodes) {
        if (!visited.has(n.id) && dist[n.id] < minD) {
          minD = dist[n.id];
          u = n.id;
        }
      }
      if (!u || u === endNodeId) break;
      visited.add(u);

      for (const edge of adj[u]) {
        if (visited.has(edge.to)) continue;
        const alt = dist[u] + edge.dist;
        if (alt < dist[edge.to]) {
          dist[edge.to] = alt;
          prev[edge.to] = u;
          edgeUsed[edge.to] = edge.pathName;
        }
      }
    }

    const nodeSequence = [];
    let cur = endNodeId;
    while (cur) {
      nodeSequence.unshift(cur);
      if (cur === startNodeId) break;
      cur = prev[cur];
    }

    const coordinates = [[startPoint.latitude, startPoint.longitude]];
    for (const id of nodeSequence) {
      const n = nodeById[id];
      const last = coordinates[coordinates.length - 1];
      if (distanceMetres(last[0], last[1], n.latitude, n.longitude) > 1.5) {
        coordinates.push([n.latitude, n.longitude]);
      }
    }
    const lastCoord = coordinates[coordinates.length - 1];
    if (distanceMetres(lastCoord[0], lastCoord[1], endPoint.latitude, endPoint.longitude) > 1.5) {
      coordinates.push([endPoint.latitude, endPoint.longitude]);
    }

    let totalDist = 0;
    const steps = [];
    for (let i = 0; i < nodeSequence.length - 1; i++) {
      const a = nodeById[nodeSequence[i]];
      const b = nodeById[nodeSequence[i + 1]];
      const seg = distanceMetres(a.latitude, a.longitude, b.latitude, b.longitude);
      totalDist += seg;
      const pName = edgeUsed[nodeSequence[i + 1]] || 'campus walkway';
      const dir = compassDirection(a.latitude, a.longitude, b.latitude, b.longitude);
      const verb = i === 0 ? `Start near ${startPoint.name} and head` : `Head`;
      steps.push({
        instruction: `${verb} ${dir} along ${pName} toward ${b.label}`,
        distanceMetres: seg
      });
    }

    const approachStart = distanceMetres(
      startPoint.latitude, startPoint.longitude,
      nodeById[startNodeId].latitude, nodeById[startNodeId].longitude
    );
    const approachEnd = distanceMetres(
      nodeById[endNodeId].latitude, nodeById[endNodeId].longitude,
      endPoint.latitude, endPoint.longitude
    );
    totalDist += approachStart + approachEnd;

    if (steps.length === 0) {
      const d = distanceMetres(startPoint.latitude, startPoint.longitude, endPoint.latitude, endPoint.longitude);
      totalDist = d;
      const dir = compassDirection(startPoint.latitude, startPoint.longitude, endPoint.latitude, endPoint.longitude);
      steps.push({
        instruction: `Walk ${dir} from ${startPoint.name} directly to ${endPoint.name}`,
        distanceMetres: d
      });
    }

    if (endPoint.roomInfo) {
      steps.push({
        instruction: `Enter Block-A and head to ${endPoint.roomInfo.floor} (${endPoint.roomInfo.wing} wing) — Room ${endPoint.roomInfo.code}: ${endPoint.roomInfo.name}`,
        distanceMetres: 0
      });
    } else {
      steps.push({
        instruction: `Arrive at ${endPoint.name}`,
        distanceMetres: 0
      });
    }

    const walkMins = Math.max(1, Math.ceil(totalDist / (4500 / 60)));
    return {
      coordinates,
      distanceMetres: totalDist,
      walkingTimeMinutes: walkMins,
      steps,
      fromName: startPoint.name,
      toName: endPoint.name
    };
  }

  return { categories, facilities, pathNodes, pathEdges, rooms, calculateRoute };
})();
