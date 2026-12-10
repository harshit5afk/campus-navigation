/**
 * 3D Campus Data & Metadata — Vijaya Vittala Institute of Technology, Bangalore
 * Strictly derived from the official CAD Blueprints:
 * 1. Site Layout Plan (5.01 Acres, 304.80m x ~71.63m, North = -Z, South = +Z, East = +X, West = -X)
 * 2. A Block Ground Floor Plan (Plinth Area 2220 Sqm, Rooms 001-016)
 * 3. A Block First Floor Plan (Plinth Area 2220 Sqm, Rooms 101-117)
 *
 * Coordinate System (1 unit = 1 meter, Site Center approx X=0, Z=0):
 *   West Site Boundary : X = -152.4
 *   East Site Boundary : X = +152.4
 *   North Site Boundary: Z = -36
 *   South Road Edge    : Z = +36
 */
const CAMPUS_3D_DATA = {
  campusInfo: {
    name: "Vijaya Vittala Institute of Technology",
    location: "Hennur-Bagalur Main Road, Dodda Gubbi, Bengaluru",
    siteArea: "5.01 Acres (304.80 m frontage)",
    plinthArea: "2,220 Sqm (Block-A)"
  },

  facilities: [
    {
      id: "main-gate",
      name: "Main Gate (South-East)",
      category: "Other",
      categoryColour: "#8A6D1F",
      icon: "🚪",
      position: { x: 82, y: 0, z: 36 },
      camPosition: { x: 95, y: 18, z: 72 },
      camLookAt: { x: 72, y: 3, z: 25 },
      description: "Primary entrance gate on Hennur-Bagalur / Dodda Gubbi Road leading directly to the landscaped Garden and Academic Block-A East Porch.",
      services: "Security Desk, Visitor Register, Main Entry",
      contact: "080-2846 1100",
      openingHours: "Open 24 hours"
    },
    {
      id: "block-a",
      name: "Block-A (Academic Block)",
      category: "Academic",
      categoryColour: "#1B5E4B",
      icon: "🏛️",
      position: { x: 42, y: 8.5, z: -2 },
      camPosition: { x: 96, y: 46, z: 54 },
      camLookAt: { x: 42, y: 4, z: -2 },
      description: "Main Quadrangle Academic Block (Plinth Area 2,220 Sqm, ~50.5m x 63.5m) with East Porch Entrance (5.75m wide), 2.75m wide corridors, Open-to-Sky courtyard, Amphitheatre, Ground Floor Labs/Office (001-016), and First Floor Classrooms/Library (101-117).",
      services: "CS Labs, Mech/Civil Labs, Principal & Admin Office, Library (115-117), Lecture Halls",
      contact: "080-2846 1105",
      openingHours: "Mon-Sat: 8:30 AM - 5:30 PM",
      totalFloors: 2
    },
    {
      id: "courtyard",
      name: "Open-to-Sky Courtyard & Amphitheatre",
      category: "Academic",
      categoryColour: "#2E7D32",
      icon: "🎭",
      position: { x: 42, y: 1, z: -2 },
      camPosition: { x: 42, y: 42, z: 24 },
      camLookAt: { x: 42, y: 0, z: -5 },
      description: "25.55m x 38.53m central Open-to-Sky quadrangle inside Block-A featuring the stepped Amphitheatre on the North side and 2.75m wide columned corridors.",
      services: "Amphitheatre, Open-Air Events, Student Gathering Space",
      contact: "N/A",
      openingHours: "College hours"
    },
    {
      id: "garden",
      name: "Campus Garden & East Porch",
      category: "Other",
      categoryColour: "#388E3C",
      icon: "🌿",
      position: { x: 75, y: 0.5, z: 6 },
      camPosition: { x: 108, y: 22, z: 32 },
      camLookAt: { x: 70, y: 2, z: 0 },
      description: "Green landscaped garden strip (6m x 15.6m+ along East wing) right beside the Block-A Main Porch, Temple, and Main Gate.",
      services: "Garden Lawn, Temple, Main Porch Approach",
      contact: "N/A",
      openingHours: "Open 24 hours"
    },
    {
      id: "basketball-rwh",
      name: "Basketball Court & RWH Tank",
      category: "Sports",
      categoryColour: "#0E7490",
      icon: "🏀",
      position: { x: 115, y: 0.5, z: -20 },
      camPosition: { x: 145, y: 26, z: 10 },
      camLookAt: { x: 115, y: 0, z: -20 },
      description: "Outdoor Basketball Court (North-East corner) beside the Rainwater Harvesting (RWH) Tank.",
      services: "Basketball Court, Rainwater Harvesting Tank",
      contact: "080-2846 1130",
      openingHours: "Daily: 6:00 AM - 7:30 PM"
    },
    {
      id: "parking-east",
      name: "Tree-Shaded Campus Parking",
      category: "Parking",
      categoryColour: "#5A6672",
      icon: "🅿️",
      position: { x: 115, y: 0.5, z: 2 },
      camPosition: { x: 148, y: 22, z: 24 },
      camLookAt: { x: 115, y: 1, z: 2 },
      description: "Shaded student and faculty parking lot situated between the Basketball Court and Tennis Court with mature shade trees in the middle.",
      services: "Car Parking, Two-Wheeler Shed, Shaded Canopy",
      contact: "080-2846 1100",
      openingHours: "Mon-Sat: 7:30 AM - 7:30 PM"
    },
    {
      id: "tennis-court",
      name: "Outdoor Tennis Court",
      category: "Sports",
      categoryColour: "#0E7490",
      icon: "🎾",
      position: { x: 115, y: 0.5, z: 23 },
      camPosition: { x: 144, y: 22, z: 48 },
      camLookAt: { x: 115, y: 0, z: 23 },
      description: "Full-size East-West outdoor Tennis Court situated on the South-East lawn right alongside Hennur Main Road.",
      services: "Tennis Court, Practice Wall, Floodlights",
      contact: "080-2846 1130",
      openingHours: "Daily: 6:00 AM - 7:30 PM"
    },
    {
      id: "block-b",
      name: "Block-B (Workshop & Seminar Hall)",
      category: "Academic",
      categoryColour: "#1B5E4B",
      icon: "🔧",
      position: { x: -12, y: 5, z: -27 },
      camPosition: { x: 8, y: 28, z: 8 },
      camLookAt: { x: -12, y: 2, z: -27 },
      description: "North-center block (21.00m x 9.94m) housing the Mechanical Workshop and Seminar Hall.",
      services: "Engineering Workshop, Seminar Hall",
      contact: "080-2846 1122",
      openingHours: "Mon-Sat: 9:00 AM - 5:00 PM"
    },
    {
      id: "block-d",
      name: "Block-D (Canteen & Girl's Hostel)",
      category: "Food",
      categoryColour: "#C2571B",
      icon: "🍽️",
      position: { x: -24, y: 5, z: -2 },
      camPosition: { x: -58, y: 32, z: 32 },
      camLookAt: { x: -24, y: 3, z: -2 },
      description: "West-center wing (53.78m x 9.75m) accommodating the College Canteen and Girl's Hostel facilities.",
      services: "College Canteen, Dining Area, Girl's Hostel",
      contact: "080-2846 1140",
      openingHours: "7:30 AM - 8:30 PM"
    },
    {
      id: "block-c",
      name: "Block-C (Civil Concrete Lab & Class Rooms)",
      category: "Academic",
      categoryColour: "#1B5E4B",
      icon: "🧱",
      position: { x: -4, y: 5, z: 25 },
      camPosition: { x: -10, y: 24, z: 62 },
      camLookAt: { x: -4, y: 3, z: 25 },
      description: "South wing (33.25m x 9.50m) housing the Civil Concrete Technology Laboratory and additional Classrooms near the Center Gate.",
      services: "Civil Concrete Lab, Classrooms, Center Gate Access",
      contact: "080-2846 1118",
      openingHours: "Mon-Sat: 8:30 AM - 5:30 PM"
    },
    {
      id: "playground",
      name: "Campus Play Ground",
      category: "Sports",
      categoryColour: "#0E7490",
      icon: "⚽",
      position: { x: -75, y: 0.5, z: 2 },
      camPosition: { x: -75, y: 45, z: 58 },
      camLookAt: { x: -75, y: 0, z: 0 },
      description: "Expansive outdoor Play Ground (85m+ span between Block-D and Block-E) for cricket, football, athletics, and annual sports meets.",
      services: "Cricket Ground, Football Field, Athletics Track",
      contact: "080-2846 1130",
      openingHours: "Daily: 6:00 AM - 7:00 PM"
    },
    {
      id: "block-e",
      name: "Block-E (Boy's Hostel)",
      category: "Accommodation",
      categoryColour: "#6B3FA0",
      icon: "🏠",
      position: { x: -128, y: 12, z: -10 },
      camPosition: { x: -96, y: 14, z: 22 },
      camLookAt: { x: -130, y: 8, z: -6 },
      description: "5-storey L-shaped Boy's Hostel on the West boundary (North wing 24.50m x 9.50m, West wing 28.00m x 9.50m) with central stairwell tower, sunshades, Transformer Center (T.C), and 2nd Gate.",
      services: "Student Dormitories, Mess, Transformer Center (T.C), West Gate",
      contact: "080-2846 1150",
      openingHours: "Open 24 hours"
    }
  ],

  // Exact Ground Floor & First Floor breakdown from the Block-A CAD PDFs
  floors: [
    {
      level: 0,
      id: "ground",
      name: "Ground Floor (001–016)",
      shortName: "GF",
      elevation: 0,
      height: 4.0,
      description: "Plinth Area 2,220 Sqm — CS Labs (001–006), Examination & Surveying (007), Principal & Admin Office (008–009), Mechanical Labs (010–011, 015–016), East Porch Entrance & Central Amphitheatre.",
      rooms: [
        { code: "001", name: "Comp Graphics & Network Prog Lab (CS)", size: "11.67 x 9 m", wing: "East (NE)", type: "lab", x: 18, z: -24 },
        { code: "PORCH", name: "Main Entrance (5.75m) & Porch", size: "5.6 x 6.8 m", wing: "East", type: "common", x: 24, z: -14 },
        { code: "002", name: "Basic Comp Skills / Server / Internet Lab", size: "9 x 15.5 m", wing: "East", type: "lab", x: 18, z: -4 },
        { code: "003", name: "HDL & VLSI / Microprocessor / DSP Lab", size: "9 x 10 m", wing: "East", type: "lab", x: 18, z: 8 },
        { code: "004", name: "Data Structures / Unix / DBMS / DAA Lab", size: "9 x 10 m", wing: "East", type: "lab", x: 18, z: 18 },
        { code: "005", name: "UPS Room", size: "9 x 2.525 m", wing: "East", type: "utility", x: 18, z: 24.5 },
        { code: "006", name: "Sys SW / Web Prog / Microcontroller Lab", size: "9 x 9 m", wing: "East (SE)", type: "lab", x: 18, z: 28 },
        { code: "007", name: "Surveying Lab & Examination Section", size: "10.075 x 9 m", wing: "South", type: "lab", x: 4, z: 27 },
        { code: "008", name: "Principal Cabin, Waiting & Main Office", size: "9 x 12 m", wing: "South", type: "office", x: -7, z: 27 },
        { code: "009", name: "Administration Room & Trust Office", size: "9 x 7 m", wing: "South (SW)", type: "office", x: -17, z: 27 },
        { code: "010", name: "BMT & Metallographic Lab", size: "9 x 12.6 m", wing: "West", type: "lab", x: -18, z: 12 },
        { code: "011", name: "Machine Shop Lab", size: "9 x 22.7 m", wing: "West", type: "lab", x: -18, z: -4 },
        { code: "012", name: "Boy's Toilet & Lobby", size: "9 x 4.425 m", wing: "West", type: "utility", x: -18, z: -19 },
        { code: "013", name: "Store Room", size: "3 x 2.4 m", wing: "West", type: "utility", x: -15, z: -18 },
        { code: "014", name: "Girl's Toilet & Lobby", size: "9 x 4.425 m", wing: "West (NW)", type: "utility", x: -18, z: -26 },
        { code: "015", name: "Energy Conversion Lab", size: "10 x 9 m", wing: "North", type: "lab", x: -8, z: -27 },
        { code: "016", name: "FM & Hydraulics Lab", size: "16 x 9 m", wing: "North", type: "lab", x: 5, z: -27 }
      ]
    },
    {
      level: 1,
      id: "first",
      name: "First Floor (101–117)",
      shortName: "1F",
      elevation: 4.0,
      height: 4.0,
      description: "Plinth Area 2,220 Sqm — Engg Physics (101), Lecture Halls 101–105 (102–105, 107), Chemistry Lab (106), CS Staff Room (108), Mechanical/Civil Labs (112–114), and Central Library & Info Centre (115–117).",
      rooms: [
        { code: "106", name: "Chemistry Lab", size: "11.67 x 11.67 m", wing: "East (NE)", type: "lab", x: 18, z: -25 },
        { code: "105", name: "Lecture Hall 104", size: "9 x 8.225 m", wing: "East", type: "class", x: 18, z: -15 },
        { code: "104", name: "Lecture Hall 103", size: "9 x 10 m", wing: "East", type: "class", x: 18, z: -5 },
        { code: "103", name: "Lecture Hall 102", size: "9 x 10 m", wing: "East", type: "class", x: 18, z: 5 },
        { code: "102", name: "Lecture Hall 101", size: "9 x 10 m", wing: "East", type: "class", x: 18, z: 15 },
        { code: "101", name: "Engineering Physics Lab", size: "9 x 11.675 m", wing: "East (SE)", type: "lab", x: 18, z: 26 },
        { code: "115-117", name: "Library & Info Centre (115, 116, 117)", size: "Full South Wing", wing: "South", type: "library", x: -2, z: 27 },
        { code: "114", name: "Building Planning & Drawing Hall", size: "9 x 15.075 m", wing: "West", type: "class", x: -18, z: 12 },
        { code: "113", name: "Heat & Mass Transfer Lab", size: "9 x 10 m", wing: "West", type: "lab", x: -18, z: 0 },
        { code: "112", name: "Mechanical M & M Lab", size: "9 x 10.075 m", wing: "West", type: "lab", x: -18, z: -10 },
        { code: "111", name: "Boy's Toilet & Lobby", size: "9 x 4.425 m", wing: "West", type: "utility", x: -18, z: -19 },
        { code: "110", name: "Store Room", size: "3 x 2.4 m", wing: "West", type: "utility", x: -15, z: -18 },
        { code: "109", name: "Girl's Toilet & Rest Room", size: "9 x 4.425 m", wing: "West (NW)", type: "utility", x: -18, z: -26 },
        { code: "108", name: "Comp Science Staff Room", size: "10 x 9 m", wing: "North", type: "office", x: -7, z: -27 },
        { code: "107", name: "Lecture Hall 105", size: "10.925 x 9 m", wing: "North", type: "class", x: 4, z: -27 }
      ]
    }
  ],

  // Camera presets matching the Site Layout & Block-A views
  cameraPresets: [
    {
      id: "site-overview",
      name: "Full Site Plan",
      icon: "🏫",
      pos: { x: 10, y: 125, z: 145 },
      lookAt: { x: 0, y: 0, z: 0 },
      description: "Full 5.01-acre VVIT campus overview matching the Site Layout Plan."
    },
    {
      id: "block-a-east",
      name: "Block-A Front (VVIT)",
      icon: "🏛️",
      pos: { x: 112, y: 24, z: 2 },
      lookAt: { x: 48, y: 8, z: -2 },
      description: "Front view of Block-A showing the 4 yellow floors, top black glass band, VVIT pillar, 5 palm trees, and entrance portico."
    },
    {
      id: "first-gate",
      name: "1st Gate (Main)",
      icon: "🚪",
      pos: { x: 74, y: 6, z: 60 },
      lookAt: { x: 82, y: 3.5, z: 36 },
      description: "Main Gate (1st Gate) with curved granite wing walls, Kannada/English signage, and guard cabin."
    },
    {
      id: "second-gate",
      name: "2nd Gate (Hostel)",
      icon: "⛩️",
      pos: { x: -118, y: 7, z: 62 },
      lookAt: { x: -118, y: 3.5, z: 24 },
      description: "2nd Gate on Hennur-Bagalur Main Road near Block-E Boy's Hostel."
    },
    {
      id: "temple-portico",
      name: "Sri Vidya Ganapathi Temple",
      icon: "🛕",
      pos: { x: 86, y: 4.5, z: -20 },
      lookAt: { x: 66, y: 2.8, z: -20 },
      description: "Close-up of the Sri Vidya Ganapathi Temple & Main Entrance Portico (clean entrance)."
    },
    {
      id: "courtyard-view",
      name: "Inside Courtyard",
      icon: "🎭",
      pos: { x: 42, y: 6.5, z: 15 },
      lookAt: { x: 42, y: 5.5, z: -18 },
      description: "Inside Block-A's Open-to-Sky courtyard showing the 4-storey maroon-trimmed galleries, 2 palms, red-grid pavers, and concrete stage."
    },
    {
      id: "corridor-walk",
      name: "Corridor Gallery",
      icon: "🏛️",
      pos: { x: 56.2, y: 5.8, z: 14 },
      lookAt: { x: 56.2, y: 5.5, z: -18 },
      description: "Inside the 1st Floor covered corridor looking past the pillars, classroom doors, and courtyard palms."
    },
    {
      id: "sports-view",
      name: "Courts & Parking",
      icon: "🏀",
      pos: { x: 152, y: 34, z: 38 },
      lookAt: { x: 112, y: 0, z: 2 },
      description: "Basketball Court (NE), Shaded Parking with central trees (Middle), and Tennis Court (SE near Hennur Main Rd)."
    },
    {
      id: "west-complex",
      name: "Blocks B, C, D & Hostel",
      icon: "🏠",
      pos: { x: -55, y: 65, z: 95 },
      lookAt: { x: -55, y: 2, z: -5 },
      description: "Workshop (B), Civil Lab (C), Canteen/Girl's Hostel (D), Play Ground, and Boy's Hostel (E)."
    },
    {
      id: "top-down",
      name: "Blueprint Top View",
      icon: "📐",
      pos: { x: 0, y: 185, z: 0.1 },
      lookAt: { x: 0, y: 0, z: 0 },
      description: "Orthographic-style top-down CAD blueprint alignment."
    }
  ],

  // 3D Pathfinding Graph along actual Site Layout roads & walkways
  navigationGraph: {
    nodes: {
      "node-main-gate":     { x: 82,   y: 0, z: 36,  name: "Main Gate (SE)" },
      "node-garden-path":   { x: 74,   y: 0, z: 8,   name: "Garden & Porch Path" },
      "node-block-a-porch": { x: 66,   y: 0, z: -10, name: "Block-A East Porch" },
      "node-courtyard":     { x: 42,   y: 0, z: -2,  name: "Block-A Courtyard" },
      "node-rwh-court":     { x: 115,  y: 0, z: -20, name: "Basketball Court & RWH" },
      "node-parking-east":  { x: 115,  y: 0, z: 2,   name: "Shaded Parking Lot" },
      "node-tennis-court":  { x: 115,  y: 0, z: 23,  name: "Tennis Court" },
      "node-road-center":   { x: 18,   y: 0, z: 42,  name: "South Main Road" },
      "node-center-gate":   { x: -118, y: 0, z: 36,  name: "2nd Gate (Hostel)" },
      "node-block-c":       { x: -2.9, y: 0, z: 25,  name: "Block-C Civil Lab" },
      "node-west-courtyard":{ x: -8,   y: 0, z: -2,  name: "Central Passage" },
      "node-block-d":       { x: -24,  y: 0, z: -2,  name: "Block-D Canteen & Hostel" },
      "node-block-b":       { x: -12,  y: 0, z: -24, name: "Block-B Workshop" },
      "node-road-west":     { x: -115, y: 0, z: 36,  name: "Hennur-Bagalur Gate Road" },
      "node-playground":    { x: -75,  y: 0, z: 2,   name: "Play Ground" },
      "node-west-gate":     { x: -118, y: 0, z: 24,  name: "West Gate" },
      "node-block-e":       { x: -128, y: 0, z: -8,  name: "Block-E Boy's Hostel" }
    },
    edges: [
      { from: "node-main-gate", to: "node-garden-path", dist: 29 },
      { from: "node-garden-path", to: "node-block-a-porch", dist: 20 },
      { from: "node-garden-path", to: "node-parking-east", dist: 41 },
      { from: "node-parking-east", to: "node-rwh-court", dist: 22 },
      { from: "node-parking-east", to: "node-tennis-court", dist: 21 },
      { from: "node-main-gate", to: "node-tennis-court", dist: 35 },
      { from: "node-block-a-porch", to: "node-courtyard", dist: 25 },
      { from: "node-main-gate", to: "node-road-center", dist: 64 },
      { from: "node-road-center", to: "node-center-gate", dist: 31 },
      { from: "node-center-gate", to: "node-block-c", dist: 12 },
      { from: "node-block-c", to: "node-west-courtyard", dist: 27 },
      { from: "node-west-courtyard", to: "node-courtyard", dist: 50 },
      { from: "node-west-courtyard", to: "node-block-d", dist: 16 },
      { from: "node-west-courtyard", to: "node-block-b", dist: 22 },
      { from: "node-center-gate", to: "node-road-west", dist: 103 },
      { from: "node-block-d", to: "node-playground", dist: 51 },
      { from: "node-road-west", to: "node-west-gate", dist: 12 },
      { from: "node-west-gate", to: "node-playground", dist: 48 },
      { from: "node-west-gate", to: "node-block-e", dist: 34 }
    ]
  }
};
