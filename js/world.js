// Vice City / State of Leonida Open World — Districts, Roads, A* GPS, Landmarks, Stores, Properties, Interiors & Destructible Props
window.GTA6 = window.GTA6 || {};

GTA6.World = (function () {
  const WIDTH = 4200;
  const HEIGHT = 3200;
  const ROAD_W = 132;
  const HALF_ROAD = ROAD_W / 2;
  const SIDEWALK = 26;

  const V_ROADS = [520, 1220, 1920, 2620, 3320];
  const H_ROADS = [480, 1140, 1800, 2460];

  const DISTRICTS = [
    { name: 'DOWNTOWN VICE', sub: 'FINANCIAL SKYLINE', x1: 900, y1: 0, x2: 2620, y2: 1450 },
    { name: 'OCEAN BEACH', sub: 'OCEAN DRIVE STRIP', x1: 2620, y1: 0, x2: 4200, y2: 2560 },
    { name: 'STARFISH ISLAND', sub: 'LUXURY ESTATES', x1: 1920, y1: 1450, x2: 2950, y2: 2560 },
    { name: 'LITTLE LEONIDA', sub: 'NEON QUARTER', x1: 750, y1: 1450, x2: 1920, y2: 2560 },
    { name: 'VICE PORT & BAY', sub: 'HARBOR & DOCKS', x1: 900, y1: 2560, x2: 4200, y2: 3200 },
    { name: 'LEONIDA KEYS', sub: 'EVERGLADES COAST', x1: 0, y1: 0, x2: 900, y2: 3200 }
  ];

  const LANDMARKS = {
    payNSpray1: { id: 'pns1', type: 'paynspray', name: "PAY 'N' SPRAY", x: 1570, y: 1620, r: 58, color: '#00f0ff' },
    payNSpray2: { id: 'pns2', type: 'paynspray', name: "PAY 'N' SPRAY", x: 2970, y: 970, r: 58, color: '#00f0ff' },
    ammuNation: { id: 'ammu1', type: 'ammunation', name: 'AMMU-NATION', x: 1570, y: 970, r: 54, color: '#ff6b35' },
    safehouse: { id: 'safe1', type: 'safehouse', name: 'STARFISH SAFEHOUSE', x: 2270, y: 2020, r: 58, color: '#38ef7d' },
    garage: { id: 'garage1', type: 'garage', name: 'CUSTOM GARAGE', x: 2150, y: 2110, r: 50, color: '#a855f7' },
    vault: { id: 'vault1', type: 'heist', name: 'OCEAN VIEW VAULT', x: 3140, y: 1470, r: 52, color: '#ffd700' },
    hospital: { id: 'hosp1', type: 'hospital', name: 'OCEAN VIEW HOSPITAL', x: 2970, y: 660, r: 52, color: '#ff4d6d' },
    vcpd: { id: 'vcpd1', type: 'police', name: 'VCPD HEADQUARTERS', x: 1570, y: 2130, r: 56, color: '#3a86ff' },
    oceanPier: { id: 'pier1', type: 'pier', name: 'VICE BEACH PIER', x: 3650, y: 2120, r: 52, color: '#38ef7d' },
    portPier: { id: 'pier2', type: 'pier', name: 'VICE PORT MARINA', x: 1850, y: 2740, r: 56, color: '#38ef7d' },
    keysPier: { id: 'pier3', type: 'pier', name: 'KEYS SMUGGLER DOCK', x: 1120, y: 2780, r: 56, color: '#38ef7d' },
    helipad1: { id: 'heli1', type: 'helipad', name: 'VICE BEACH HELIPAD', x: 3505, y: 740, r: 56, color: '#ffe082' },
    helipad2: { id: 'heli2', type: 'helipad', name: 'DOWNTOWN HELIPAD', x: 1595, y: 740, r: 56, color: '#ffe082' }
  };

  // Robbable 24/7 Convenience Stores & Neon Shops
  const STORES = [
    { id: 'store_ocean', name: 'OCEAN BEACH 24/7', x: 3180, y: 1680, r: 42, payout: 900, cooldown: 0 },
    { id: 'store_leonida', name: 'LITTLE LEONIDA BODEGA', x: 1360, y: 1680, r: 42, payout: 1100, cooldown: 0 },
    { id: 'store_downtown', name: 'DOWNTOWN EXPRESS', x: 2490, y: 1020, r: 42, payout: 1400, cooldown: 0 },
    { id: 'store_keys', name: 'KEYS BAIT & LIQUOR', x: 640, y: 1660, r: 42, payout: 800, cooldown: 0 }
  ];

  // Buyable Income-Generating Vice City Properties
  const PROPERTIES = [
    { id: 'prop_club305', name: 'CLUB 305 NIGHTCLUB', x: 1550, y: 1330, r: 44, price: 10000, income: 1200, owned: false },
    { id: 'prop_villa', name: 'STARFISH VILLA', x: 2460, y: 2110, r: 44, price: 20000, income: 2500, owned: false },
    { id: 'prop_docks', name: 'VICE PORT DOCKS', x: 1560, y: 2560, r: 46, price: 30000, income: 4000, owned: false }
  ];

  // Walkable Interior Entrances (Malibu Neon Club, Ocean View Lobby, Ammu-Nation Range)
  const INTERIORS = [
    {
      id: 'malibu_club',
      name: 'MALIBU NEON CLUB',
      sub: 'VIP DANCEFLOOR & BAR',
      doorX: 2985,
      doorY: 1525,
      exitX: 2995,
      exitY: 1560,
      roomW: 680,
      roomH: 460,
      theme: 'club',
      color: '#ff2e97',
      actionLabel: 'Collect VIP Club Cash (+$750)',
      actionCooldown: 0
    },
    {
      id: 'ocean_lobby',
      name: 'OCEAN VIEW HOTEL',
      sub: 'ART DECO LOBBY LOUNGE',
      doorX: 2985,
      doorY: 1350,
      exitX: 2995,
      exitY: 1385,
      roomW: 620,
      roomH: 420,
      theme: 'hotel',
      color: '#00f0ff',
      actionLabel: 'Espresso & Suite Rest (Full Health + Armor)',
      actionCooldown: 0
    },
    {
      id: 'ammu_interior',
      name: 'AMMU-NATION ARMORY',
      sub: 'TACTICAL COUNTER & RANGE',
      doorX: 1625,
      doorY: 1020,
      exitX: 1600,
      exitY: 1055,
      roomW: 620,
      roomH: 420,
      theme: 'armory',
      color: '#ff6b35',
      actionLabel: 'Buy Full Ammo & Heavy Armor (-$350)',
      actionCooldown: 0
    }
  ];

  const PIERS = [
    { x: 3560, y: 2085, w: 180, h: 70 },
    { x: 1800, y: 2560, w: 90, h: 170 },
    { x: 1080, y: 2560, w: 90, h: 195 }
  ];

  const STUNT_JUMPS = [
    { id: 0, name: 'Ocean Drive Launch', x: 3320, y: 1480, angle: -Math.PI / 2, w: 46, h: 68, done: false },
    { id: 1, name: 'Starfish Bridge Leap', x: 2880, y: 2460, angle: 0, w: 68, h: 46, done: false },
    { id: 2, name: 'Downtown Skyway Jump', x: 1920, y: 820, angle: Math.PI / 2, w: 46, h: 68, done: false },
    { id: 3, name: 'Keys Highway Booster', x: 520, y: 1470, angle: Math.PI / 2, w: 46, h: 68, done: false },
    { id: 4, name: 'Vice Harbor Ramp', x: 2260, y: 2460, angle: Math.PI, w: 68, h: 46, done: false }
  ];

  const buildings = [];
  const trees = [];
  const props = []; // pools, umbrellas, containers, crates
  const streetlamps = [];
  const hydrants = [];

  let seed = 3052026;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function isOnPier(x, y) {
    for (let i = 0; i < PIERS.length; i++) {
      const p = PIERS[i];
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return true;
    }
    return false;
  }

  function isOnRoadDeck(x, y) {
    const inXSpan = x >= V_ROADS[0] - HALF_ROAD && x <= V_ROADS[V_ROADS.length - 1] + HALF_ROAD;
    const inYSpan = y >= H_ROADS[0] - HALF_ROAD && y <= H_ROADS[H_ROADS.length - 1] + HALF_ROAD;
    if (inYSpan) {
      for (let i = 0; i < V_ROADS.length; i++) {
        if (Math.abs(x - V_ROADS[i]) <= HALF_ROAD) return true;
      }
    }
    if (inXSpan) {
      for (let j = 0; j < H_ROADS.length; j++) {
        if (Math.abs(y - H_ROADS[j]) <= HALF_ROAD) return true;
      }
    }
    return false;
  }

  function isOnSidewalk(x, y) {
    const pad = HALF_ROAD + SIDEWALK;
    const inXSpan = x >= V_ROADS[0] - pad && x <= V_ROADS[V_ROADS.length - 1] + pad;
    const inYSpan = y >= H_ROADS[0] - pad && y <= H_ROADS[H_ROADS.length - 1] + pad;
    if (inYSpan) {
      for (let i = 0; i < V_ROADS.length; i++) {
        if (Math.abs(x - V_ROADS[i]) <= pad) return true;
      }
    }
    if (inXSpan) {
      for (let j = 0; j < H_ROADS.length; j++) {
        if (Math.abs(y - H_ROADS[j]) <= pad) return true;
      }
    }
    return false;
  }

  function isRawWater(x, y) {
    if (x > 3620) return true;
    if (y > 2630 && x > 920) return true;
    if (x > 2760 && x < 3180 && y > 1920 && y < 2660) return true;
    if (x < 340 && y > 1250 && y < 2750) return true;
    return false;
  }

  function isWater(x, y) {
    if (isOnPier(x, y)) return false;
    if (isOnRoadDeck(x, y) || isOnSidewalk(x, y)) return false;
    return isRawWater(x, y);
  }

  function isBridge(x, y) {
    return isRawWater(x, y) && (isOnRoadDeck(x, y) || isOnSidewalk(x, y));
  }

  function isBeach(x, y) {
    return x >= 3412 && x <= 3620 && y >= 280 && y <= 2630;
  }

  function getDistrict(x, y) {
    for (let i = 0; i < DISTRICTS.length; i++) {
      const d = DISTRICTS[i];
      if (x >= d.x1 && x <= d.x2 && y >= d.y1 && y <= d.y2) return d;
    }
    return DISTRICTS[1];
  }

  function overlapsImportantClearance(x, y, w, h) {
    const pad = 40;
    const points = [
      ...Object.values(LANDMARKS),
      ...STORES,
      ...PROPERTIES,
      ...INTERIORS.map(it => ({ x: it.doorX, y: it.doorY, r: 34 }))
    ];
    for (let i = 0; i < points.length; i++) {
      const lm = points[i];
      const cx = Math.max(x, Math.min(lm.x, x + w));
      const cy = Math.max(y, Math.min(lm.y, y + h));
      if (Math.hypot(lm.x - cx, lm.y - cy) < (lm.r || 42) + pad) return true;
    }
    return false;
  }

  function generateCity() {
    buildings.length = 0;
    trees.length = 0;
    props.length = 0;
    streetlamps.length = 0;
    hydrants.length = 0;

    const heroBuildings = [
      { x: 2740, y: 1260, w: 220, h: 145, h3d: 95, roof: '#342454', wall: '#ff96c5', neon: '#ff2e97', label: 'OCEAN VIEW HOTEL', style: 'artdeco' },
      { x: 2740, y: 1440, w: 210, h: 140, h3d: 85, roof: '#223354', wall: '#7ee8fa', neon: '#00f0ff', label: 'MALIBU NEON', style: 'artdeco' },
      { x: 3000, y: 1260, w: 210, h: 145, h3d: 110, roof: '#2f1f4d', wall: '#ffc48c', neon: '#ffb830', label: 'VICE PALMS', style: 'artdeco' },
      { x: 2740, y: 610, w: 170, h: 150, h3d: 80, roof: '#2a344c', wall: '#e8edf7', neon: '#ff4d6d', label: 'OCEAN VIEW HOSP', style: 'modern' },
      { x: 1340, y: 600, w: 190, h: 170, h3d: 185, roof: '#1a2744', wall: '#3c527d', neon: '#00f0ff', label: 'LEONIDA TOWER', style: 'skyscraper', helipad: true },
      { x: 2040, y: 600, w: 210, h: 185, h3d: 210, roof: '#1d1e3d', wall: '#4d417a', neon: '#ff2e97', label: 'VICE PLAZA', style: 'skyscraper', helipad: true },
      { x: 2300, y: 620, w: 190, h: 160, h3d: 165, roof: '#1b2b40', wall: '#3a6278', neon: '#38ef7d', label: 'APEX BANK', style: 'skyscraper' },
      { x: 2040, y: 840, w: 200, h: 170, h3d: 170, roof: '#231d3c', wall: '#5e3d78', neon: '#ffb830', label: 'SUNSET MEDIA', style: 'skyscraper' },
      { x: 2050, y: 1930, w: 155, h: 140, h3d: 58, roof: '#c45b47', wall: '#f6ead7', neon: '#38ef7d', label: 'VERCETTI ESTATE', style: 'mansion' },
      { x: 2380, y: 1930, w: 135, h: 125, h3d: 52, roof: '#b84f40', wall: '#f8e6ce', neon: '#00f0ff', label: 'STARFISH VILLA', style: 'mansion' },
      { x: 1340, y: 1940, w: 170, h: 150, h3d: 90, roof: '#1d2d4a', wall: '#7896bf', neon: '#3a86ff', label: 'VCPD HQ', style: 'modern' },
      { x: 1340, y: 1260, w: 175, h: 140, h3d: 64, roof: '#2d243b', wall: '#e08b63', neon: '#ff2e97', label: 'CLUB 305', style: 'artdeco' },
      { x: 1660, y: 1550, w: 145, h: 120, h3d: 48, roof: '#1c2b3a', wall: '#48cae4', neon: '#00f0ff', label: "PAY 'N' SPRAY", style: 'garage' },
      { x: 3060, y: 900, w: 145, h: 120, h3d: 48, roof: '#1c2b3a', wall: '#48cae4', neon: '#00f0ff', label: "PAY 'N' SPRAY", style: 'garage' },
      { x: 1660, y: 900, w: 145, h: 115, h3d: 52, roof: '#2b1e1e', wall: '#d96b43', neon: '#ff6b35', label: 'AMMU-NATION', style: 'garage' },
      // North Vice Skyline
      { x: 1340, y: 180, w: 210, h: 160, h3d: 195, roof: '#1b223d', wall: '#44588a', neon: '#00f0ff', label: 'NORTH TOWER', style: 'skyscraper', helipad: true },
      { x: 1610, y: 200, w: 185, h: 145, h3d: 150, roof: '#231b3d', wall: '#5f4280', neon: '#ff2e97', label: 'VICE ARENA', style: 'skyscraper' },
      { x: 2050, y: 190, w: 220, h: 150, h3d: 170, roof: '#1c2b44', wall: '#3e6280', neon: '#38ef7d', label: 'LEONIDA BANK', style: 'skyscraper' },
      { x: 2740, y: 200, w: 210, h: 145, h3d: 105, roof: '#34224f', wall: '#ffa0cb', neon: '#ff2e97', label: 'SUNSET RESORT', style: 'artdeco' },
      { x: 3010, y: 200, w: 210, h: 145, h3d: 115, roof: '#1f3352', wall: '#86e8fa', neon: '#00f0ff', label: 'PALM ROYALE', style: 'artdeco' }
    ];
    heroBuildings.forEach(b => buildings.push(b));

    props.push({ type: 'pool', x: 2224, y: 2086, w: 136, h: 50 });
    props.push({ type: 'pool', x: 2800, y: 810, w: 110, h: 58 });

    const margin = HALF_ROAD + SIDEWALK + 18;
    const pastelWalls = ['#f7a1c4', '#9be7f5', '#ffd399', '#c7b8ff', '#a8f0c6', '#f2e8d5'];
    const neonColors = ['#ff2e97', '#00f0ff', '#ffb830', '#9d4edd', '#38ef7d'];

    for (let xi = 0; xi < V_ROADS.length - 1; xi++) {
      for (let yi = 0; yi < H_ROADS.length - 1; yi++) {
        const bx1 = V_ROADS[xi] + margin;
        const bx2 = V_ROADS[xi + 1] - margin;
        const by1 = H_ROADS[yi] + margin;
        const by2 = H_ROADS[yi + 1] - margin;
        const bw = bx2 - bx1;
        const bh = by2 - by1;
        if (bx1 > 2700 && by1 > 1850) continue;

        const cellW = bw / 2;
        const cellH = bh / 2;

        for (let sc = 0; sc < 2; sc++) {
          for (let sr = 0; sr < 2; sr++) {
            const pad = 16;
            const x = bx1 + sc * cellW + pad;
            const y = by1 + sr * cellH + pad;
            const w = cellW - pad * 2 - rand() * 20;
            const h = cellH - pad * 2 - rand() * 20;

            if (isRawWater(x + w / 2, y + h / 2)) continue;
            if (overlapsImportantClearance(x, y, w, h)) continue;

            let clash = false;
            for (let k = 0; k < buildings.length; k++) {
              const ob = buildings[k];
              if (x < ob.x + ob.w + 18 && x + w + 18 > ob.x && y < ob.y + ob.h + 18 && y + h + 18 > ob.y) {
                clash = true;
                break;
              }
            }
            if (clash) continue;

            const dist = getDistrict(x + w / 2, y + h / 2);
            let h3d = 65 + rand() * 55;
            let wall = pastelWalls[Math.floor(rand() * pastelWalls.length)];
            let roof = '#25213d';
            let style = 'artdeco';
            let neon = rand() > 0.35 ? neonColors[Math.floor(rand() * neonColors.length)] : null;

            if (dist.name === 'DOWNTOWN VICE') {
              h3d = 120 + rand() * 90;
              wall = rand() > 0.5 ? '#3a4f7a' : '#4a3d6b';
              roof = '#182238';
              style = 'skyscraper';
            } else if (dist.name === 'STARFISH ISLAND') {
              h3d = 46 + rand() * 28;
              wall = '#f5e7d0';
              roof = '#b85343';
              style = 'mansion';
            } else if (dist.name === 'LEONIDA KEYS') {
              if (rand() > 0.55) continue;
              h3d = 38 + rand() * 24;
              wall = '#e8d7b7';
              roof = '#4b6b5c';
              style = 'mansion';
              neon = null;
            }

            buildings.push({ x, y, w, h, h3d, roof, wall, neon, style, label: null });
          }
        }
      }
    }

    // Shipping containers & destructible wooden crates at Vice Port
    const containerColors = ['#e63946', '#457b9d', '#f4a261', '#2a9d8f'];
    for (let i = 0; i < 10; i++) {
      const cx = 1280 + i * 115;
      if (Math.abs(cx - 1840) < 95 || Math.abs(cx - 1560) < 75 || cx > 2500) continue;
      props.push({ type: 'container', x: cx, y: 2548, w: 88, h: 34, color: containerColors[i % containerColors.length] });
    }
    for (let i = 0; i < 12; i++) {
      props.push({ type: 'crate', x: 1320 + i * 105, y: 2594, w: 22, h: 22, broken: false });
    }

    // Destructible Beach Umbrellas
    const umbColors = ['#ff2e97', '#00f0ff', '#ffb830', '#38ef7d', '#ff6b35'];
    for (let y = 520; y < 2480; y += 130) {
      if (Math.abs(y - 2120) < 95 || Math.abs(y - 740) < 95) continue;
      props.push({
        type: 'umbrella',
        x: 3495 + (rand() - 0.5) * 45,
        y: y + (rand() - 0.5) * 30,
        r: 18,
        color: umbColors[Math.floor(rand() * umbColors.length)],
        broken: false
      });
    }

    // Palm Trees
    for (let y = 420; y <= 2500; y += 120) {
      if (!isRawWater(3418, y)) trees.push({ x: 3418, y, r: 22, phase: rand() * Math.PI * 2 });
    }
    for (let x = 580; x <= 3250; x += 190) {
      for (let j = 0; j < H_ROADS.length; j++) {
        const ty = H_ROADS[j] - HALF_ROAD - 16;
        if (!isOnRoadDeck(x, ty) && !isRawWater(x, ty) && !collidesBuildings(x, ty, 14)) {
          trees.push({ x, y: ty, r: 19, phase: rand() * Math.PI * 2 });
        }
      }
    }
    for (let i = 0; i < 42; i++) {
      const tx = 140 + rand() * 760;
      const ty = 340 + rand() * 2400;
      if (!isRawWater(tx, ty) && !isOnRoadDeck(tx, ty) && !isOnSidewalk(tx, ty) && !collidesBuildings(tx, ty, 24)) {
        trees.push({ x: tx, y: ty, r: 20 + rand() * 7, phase: rand() * Math.PI * 2 });
      }
    }

    // Destructible Streetlamps & Fire Hydrants along avenues
    for (let i = 0; i < V_ROADS.length; i++) {
      const rx = V_ROADS[i];
      for (let y = 540; y < 2440; y += 260) {
        if (!isOnRoadDeck(rx + HALF_ROAD + 10, y)) {
          streetlamps.push({ x: rx + HALF_ROAD + 10, y, color: rx === 3320 ? '#ff66b2' : '#ffcf7d', broken: false, fallAngle: 0 });
        }
        if (!isOnRoadDeck(rx - HALF_ROAD - 11, y + 120) && !isRawWater(rx - HALF_ROAD - 11, y + 120)) {
          hydrants.push({ x: rx - HALF_ROAD - 11, y: y + 120, spraying: false, sprayTimer: 0 });
        }
      }
    }
    for (let j = 0; j < H_ROADS.length; j++) {
      const ry = H_ROADS[j];
      for (let x = 600; x < 3280; x += 300) {
        if (!isOnRoadDeck(x, ry + HALF_ROAD + 10)) {
          streetlamps.push({ x, y: ry + HALF_ROAD + 10, color: '#80ecff', broken: false, fallAngle: 0 });
        }
      }
    }
  }

  // True Road-Following A* Pathfinding over the 20-intersection grid!
  function nearestIntersection(x, y) {
    let bestXi = 0, bestYi = 0, bestD = Infinity;
    for (let xi = 0; xi < V_ROADS.length; xi++) {
      for (let yi = 0; yi < H_ROADS.length; yi++) {
        const d = Math.hypot(V_ROADS[xi] - x, H_ROADS[yi] - y);
        if (d < bestD) { bestD = d; bestXi = xi; bestYi = yi; }
      }
    }
    return { xi: bestXi, yi: bestYi };
  }

  function computeGPSRoute(sx, sy, tx, ty) {
    // If straight distance is short, or start/end is in open water, return direct segment
    if (Math.hypot(tx - sx, ty - sy) < 280 || isRawWater(sx, sy) || isRawWater(tx, ty)) {
      return [{ x: sx, y: sy }, { x: tx, y: ty }];
    }
    const startNode = nearestIntersection(sx, sy);
    const goalNode = nearestIntersection(tx, ty);
    const cols = V_ROADS.length;
    const rows = H_ROADS.length;
    const idOf = (xi, yi) => yi * cols + xi;
    const startId = idOf(startNode.xi, startNode.yi);
    const goalId = idOf(goalNode.xi, goalNode.yi);

    const open = new Set([startId]);
    const cameFrom = new Map();
    const gScore = new Map([[startId, 0]]);
    const fScore = new Map([[startId, Math.hypot(V_ROADS[goalNode.xi] - V_ROADS[startNode.xi], H_ROADS[goalNode.yi] - H_ROADS[startNode.yi])]]);

    while (open.size > 0) {
      let current = -1, bestF = Infinity;
      for (const n of open) {
        const f = fScore.has(n) ? fScore.get(n) : Infinity;
        if (f < bestF) { bestF = f; current = n; }
      }
      if (current === goalId) {
        const nodes = [];
        let cur = current;
        while (cur !== undefined) {
          const xi = cur % cols;
          const yi = Math.floor(cur / cols);
          nodes.unshift({ x: V_ROADS[xi], y: H_ROADS[yi] });
          cur = cameFrom.get(cur);
        }
        return [{ x: sx, y: sy }, ...nodes, { x: tx, y: ty }];
      }
      open.delete(current);
      const cxi = current % cols;
      const cyi = Math.floor(current / cols);
      const neighbors = [
        [cxi - 1, cyi], [cxi + 1, cyi], [cxi, cyi - 1], [cxi, cyi + 1]
      ];
      for (let i = 0; i < neighbors.length; i++) {
        const [nxi, nyi] = neighbors[i];
        if (nxi < 0 || nxi >= cols || nyi < 0 || nyi >= rows) continue;
        const nid = idOf(nxi, nyi);
        const stepCost = Math.hypot(V_ROADS[nxi] - V_ROADS[cxi], H_ROADS[nyi] - H_ROADS[cyi]);
        const tentG = (gScore.get(current) || 0) + stepCost;
        if (tentG < (gScore.has(nid) ? gScore.get(nid) : Infinity)) {
          cameFrom.set(nid, current);
          gScore.set(nid, tentG);
          const h = Math.hypot(V_ROADS[goalNode.xi] - V_ROADS[nxi], H_ROADS[goalNode.yi] - H_ROADS[nyi]);
          fScore.set(nid, tentG + h);
          open.add(nid);
        }
      }
    }
    return [{ x: sx, y: sy }, { x: tx, y: ty }];
  }

  function collidesBuildings(x, y, radius) {
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      const cx = Math.max(b.x, Math.min(x, b.x + b.w));
      const cy = Math.max(b.y, Math.min(y, b.y + b.h));
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy < radius * radius) return true;
    }
    return false;
  }

  function resolveBuildingCollision(entity, radius) {
    let hit = false;
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      const cx = Math.max(b.x, Math.min(entity.x, b.x + b.w));
      const cy = Math.max(b.y, Math.min(entity.y, b.y + b.h));
      const dx = entity.x - cx;
      const dy = entity.y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 < radius * radius) {
        hit = true;
        const d = Math.sqrt(d2);
        if (d > 0.001) {
          const overlap = radius - d;
          entity.x += (dx / d) * overlap;
          entity.y += (dy / d) * overlap;
        } else {
          const left = Math.abs(entity.x - b.x);
          const right = Math.abs(b.x + b.w - entity.x);
          const top = Math.abs(entity.y - b.y);
          const bot = Math.abs(b.y + b.h - entity.y);
          const m = Math.min(left, right, top, bot);
          if (m === left) entity.x = b.x - radius;
          else if (m === right) entity.x = b.x + b.w + radius;
          else if (m === top) entity.y = b.y - radius;
          else entity.y = b.y + b.h + radius;
        }
      }
    }
    const pad = 40;
    if (entity.x < pad) { entity.x = pad; hit = true; }
    if (entity.x > WIDTH - pad) { entity.x = WIDTH - pad; hit = true; }
    if (entity.y < pad) { entity.y = pad; hit = true; }
    if (entity.y > HEIGHT - pad) { entity.y = HEIGHT - pad; hit = true; }
    return hit;
  }

  function rayHitsBuilding(x1, y1, x2, y2) {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 18);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      for (let b = 0; b < buildings.length; b++) {
        const box = buildings[b];
        if (px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h) return true;
      }
    }
    return false;
  }

  generateCity();

  return {
    WIDTH,
    HEIGHT,
    ROAD_W,
    HALF_ROAD,
    SIDEWALK,
    V_ROADS,
    H_ROADS,
    DISTRICTS,
    LANDMARKS,
    STORES,
    PROPERTIES,
    INTERIORS,
    PIERS,
    STUNT_JUMPS,
    buildings,
    trees,
    props,
    streetlamps,
    hydrants,
    isWater,
    isRawWater,
    isBridge,
    isBeach,
    isOnPier,
    isOnRoadDeck,
    isOnSidewalk,
    getDistrict,
    computeGPSRoute,
    collidesBuildings,
    resolveBuildingCollision,
    rayHitsBuilding
  };
})();
