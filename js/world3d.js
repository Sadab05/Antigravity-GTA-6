// Full 3D Vice City / State of Leonida Open World — Procedural Textures, Sky Dome Shader, Animated Ocean, Arched Bridges, Neon Skyline, Destructible Props & A* Road GPS
import * as THREE from 'three';

export const WORLD = {
  MIN_X: -420,
  MAX_X: 460,
  MIN_Z: -320,
  MAX_Z: 360,
  ROAD_W: 24,
  HALF_ROAD: 12,
  SIDEWALK: 4,
  V_ROADS: [-300, -150, 0, 150, 280],
  H_ROADS: [-210, -70, 70, 210]
};

export const DISTRICTS = [
  { name: 'DOWNTOWN VICE', sub: 'FINANCIAL SKYLINE', x1: -210, z1: -320, x2: 150, z2: 10 },
  { name: 'OCEAN BEACH', sub: 'OCEAN DRIVE STRIP', x1: 150, z1: -320, x2: 500, z2: 240 },
  { name: 'STARFISH ISLAND', sub: 'LUXURY ESTATES', x1: 0, z1: 10, x2: 210, z2: 240 },
  { name: 'LITTLE LEONIDA', sub: 'NEON QUARTER', x1: -210, z1: 10, x2: 0, z2: 240 },
  { name: 'VICE PORT & BAY', sub: 'HARBOR & MARINA', x1: -220, z1: 240, x2: 500, z2: 420 },
  { name: 'LEONIDA KEYS', sub: 'EVERGLADES COAST', x1: -460, z1: -320, x2: -210, z2: 420 }
];

export const LANDMARKS = {
  payNSpray1: { id: 'pns1', type: 'paynspray', name: "PAY 'N' SPRAY", x: -75, z: 32, r: 12, color: '#00f0ff' },
  payNSpray2: { id: 'pns2', type: 'paynspray', name: "PAY 'N' SPRAY", x: 215, z: -108, r: 12, color: '#00f0ff' },
  ammuNation: { id: 'ammu1', type: 'ammunation', name: 'AMMU-NATION', x: -75, z: -108, r: 12, color: '#ff6b35' },
  safehouse: { id: 'safe1', type: 'safehouse', name: 'STARFISH SAFEHOUSE', x: 75, z: 112, r: 13, color: '#38ef7d' },
  customs: { id: 'customs1', type: 'customs', name: 'VICE AUTO CUSTOMS', x: 48, z: 138, r: 13, color: '#a855f7' },
  vault: { id: 'vault1', type: 'heist', name: 'VICE RESERVE BANK', x: 75, z: -115, r: 14, color: '#ffd700' },
  oceanVault: { id: 'ovault1', type: 'heist', name: 'OCEAN VIEW VAULT', x: 242, z: 24, r: 12, color: '#ffd700' },
  hospital: { id: 'hosp1', type: 'hospital', name: 'OCEAN VIEW HOSPITAL', x: 215, z: -175, r: 12, color: '#ff4d6d' },
  vcpd: { id: 'vcpd1', type: 'police', name: 'VCPD HEADQUARTERS', x: -75, z: 142, r: 13, color: '#3a86ff' },
  oceanPier: { id: 'pier1', type: 'pier', name: 'VICE BEACH PIER', x: 365, z: 114, r: 14, color: '#38ef7d' },
  portPier: { id: 'pier2', type: 'pier', name: 'VICE PORT MARINA', x: 0, z: 274, r: 14, color: '#38ef7d' },
  keysPier: { id: 'pier3', type: 'pier', name: 'KEYS SMUGGLER DOCK', x: -174, z: 278, r: 14, color: '#38ef7d' },
  helipad1: { id: 'heli1', type: 'helipad', name: 'VICE BEACH HELIPAD', x: 320, z: -135, r: 14, color: '#ffe082' },
  helipad2: { id: 'heli2', type: 'helipad', name: 'DOWNTOWN HELIPAD', x: -75, z: -170, r: 14, color: '#ffe082' }
};

export const STORES = [
  { id: 'store_ocean', name: 'OCEAN BEACH 24/7', x: 252, z: 54, r: 9, payout: 1100, cooldown: 0 },
  { id: 'store_leonida', name: 'LITTLE LEONIDA BODEGA', x: -120, z: 48, r: 9, payout: 1250, cooldown: 0 },
  { id: 'store_downtown', name: 'DOWNTOWN EXPRESS', x: 118, z: -96, r: 9, payout: 1500, cooldown: 0 },
  { id: 'store_keys', name: 'KEYS BAIT & LIQUOR', x: -272, z: 48, r: 9, payout: 950, cooldown: 0 }
];

export const PROPERTIES = [
  { id: 'prop_club305', name: 'CLUB 305 NIGHTCLUB', x: -85, z: -20, r: 10, price: 10000, income: 1400, owned: false },
  { id: 'prop_villa', name: 'STARFISH VILLA', x: 115, z: 138, r: 10, price: 20000, income: 2800, owned: false },
  { id: 'prop_docks', name: 'VICE PORT DOCKS', x: -80, z: 232, r: 11, price: 30000, income: 4500, owned: false }
];

export const PIERS = [
  { x: 334, z: 106, w: 56, d: 16 },
  { x: -8, z: 234, w: 16, d: 52 },
  { x: -182, z: 234, w: 16, d: 56 }
];

export const STUNT_RAMPS = [
  { id: 0, name: 'Ocean Drive Launch', x: 280, z: 10, dirX: 0, dirZ: -1, w: 8, l: 16, h: 3.4, done: false },
  { id: 1, name: 'Starfish Bridge Leap', x: 192, z: 210, dirX: 1, dirZ: 0, w: 8, l: 16, h: 3.6, done: false },
  { id: 2, name: 'Downtown Skyway Jump', x: 0, z: -135, dirX: 0, dirZ: 1, w: 8, l: 16, h: 3.5, done: false },
  { id: 3, name: 'Keys Highway Booster', x: -300, z: 15, dirX: 0, dirZ: 1, w: 8, l: 16, h: 3.4, done: false },
  { id: 4, name: 'Vice Harbor Ramp', x: 85, z: 210, dirX: -1, dirZ: 0, w: 8, l: 16, h: 3.5, done: false }
];

export class ViceWorld3D {
  constructor(scene) {
    this.scene = scene;
    this.buildings = [];
    this.destructibles = [];
    this.beacons = [];
    this.palmMeshes = [];
    this.oceanMesh = null;
    this.oceanGeo = null;
    this.skyMat = null;
    this.sunMesh = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.roadMat = null;
    this.neonMats = [];
    this.seed = 3052026;

    this._createSkyAndLights();
    this._createTerrainAndOcean();
    this._createRoadsAndBridges();
    this._createCityBuildings();
    this._createPropsPalmsAndRamps();
    this._createBeacons();
  }

  _rand() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  isOnPier(x, z) {
    for (let i = 0; i < PIERS.length; i++) {
      const p = PIERS[i];
      if (x >= p.x && x <= p.x + p.w && z >= p.z && z <= p.z + p.d) return true;
    }
    return false;
  }

  isOnRoadDeck(x, z) {
    const inX = x >= WORLD.V_ROADS[0] - WORLD.HALF_ROAD && x <= WORLD.V_ROADS[WORLD.V_ROADS.length - 1] + WORLD.HALF_ROAD;
    const inZ = z >= WORLD.H_ROADS[0] - WORLD.HALF_ROAD && z <= WORLD.H_ROADS[WORLD.H_ROADS.length - 1] + WORLD.HALF_ROAD;
    if (inZ) {
      for (let i = 0; i < WORLD.V_ROADS.length; i++) {
        if (Math.abs(x - WORLD.V_ROADS[i]) <= WORLD.HALF_ROAD) return true;
      }
    }
    if (inX) {
      for (let j = 0; j < WORLD.H_ROADS.length; j++) {
        if (Math.abs(z - WORLD.H_ROADS[j]) <= WORLD.HALF_ROAD) return true;
      }
    }
    return false;
  }

  isOnSidewalk(x, z) {
    const pad = WORLD.HALF_ROAD + WORLD.SIDEWALK;
    const inX = x >= WORLD.V_ROADS[0] - pad && x <= WORLD.V_ROADS[WORLD.V_ROADS.length - 1] + pad;
    const inZ = z >= WORLD.H_ROADS[0] - pad && z <= WORLD.H_ROADS[WORLD.H_ROADS.length - 1] + pad;
    if (inZ) {
      for (let i = 0; i < WORLD.V_ROADS.length; i++) {
        if (Math.abs(x - WORLD.V_ROADS[i]) <= pad) return true;
      }
    }
    if (inX) {
      for (let j = 0; j < WORLD.H_ROADS.length; j++) {
        if (Math.abs(z - WORLD.H_ROADS[j]) <= pad) return true;
      }
    }
    return false;
  }

  isRawWater(x, z) {
    if (x > 345) return true; // Atlantic Ocean
    if (z > 246 && x > -220) return true; // Vice Bay
    if (x > 176 && x < 252 && z > 96 && z < 252) return true; // Starfish Canal
    if (x < -342 && z > -20 && z < 260) return true; // Everglades Lagoon
    return false;
  }

  isWater(x, z) {
    if (this.isOnPier(x, z)) return false;
    if (this.isOnRoadDeck(x, z) || this.isOnSidewalk(x, z)) return false;
    return this.isRawWater(x, z);
  }

  isBeach(x, z) {
    return x >= 296 && x <= 345 && z >= -260 && z <= 250;
  }

  getDistrict(x, z) {
    for (let i = 0; i < DISTRICTS.length; i++) {
      const d = DISTRICTS[i];
      if (x >= d.x1 && x <= d.x2 && z >= d.z1 && z <= d.z2) return d;
    }
    return DISTRICTS[1];
  }

  // Returns exact 3D ground height (accounts for Arched Causeway Bridge, Piers & 3D Stunt Ramps!)
  getGroundY(x, z) {
    // Arched Starfish Causeway Bridge spanning Starfish Canal on Z=210
    if (Math.abs(z - 210) <= WORLD.HALF_ROAD + WORLD.SIDEWALK && x >= 166 && x <= 262) {
      const u = (x - 166) / (262 - 166);
      return Math.sin(u * Math.PI) * 3.8;
    }
    // Check 3D Stunt Ramps
    for (let i = 0; i < STUNT_RAMPS.length; i++) {
      const r = STUNT_RAMPS[i];
      const dx = x - r.x;
      const dz = z - r.z;
      const along = dx * r.dirX + dz * r.dirZ;
      const across = Math.abs(-dx * r.dirZ + dz * r.dirX);
      if (across <= r.w * 0.55 && along >= -r.l * 0.5 && along <= r.l * 0.5) {
        const t = (along + r.l * 0.5) / r.l;
        return t * r.h;
      }
    }
    if (this.isOnPier(x, z)) return 0.9;
    if (this.isWater(x, z)) return -0.8;
    return 0;
  }

  // True Road-Following A* Pathfinding over the 20-intersection grid
  computeGPSRoute(sx, sz, tx, tz) {
    if (Math.hypot(tx - sx, tz - sz) < 75 || this.isRawWater(sx, sz) || this.isRawWater(tx, tz)) {
      return [{ x: sx, z: sz }, { x: tx, z: tz }];
    }
    const cols = WORLD.V_ROADS.length;
    const rows = WORLD.H_ROADS.length;
    const nearest = (x, z) => {
      let bxi = 0, bzi = 0, bd = Infinity;
      for (let xi = 0; xi < cols; xi++) {
        for (let zi = 0; zi < rows; zi++) {
          const d = Math.hypot(WORLD.V_ROADS[xi] - x, WORLD.H_ROADS[zi] - z);
          if (d < bd) { bd = d; bxi = xi; bzi = zi; }
        }
      }
      return { xi: bxi, zi: bzi };
    };
    const sn = nearest(sx, sz);
    const gn = nearest(tx, tz);
    const idOf = (xi, zi) => zi * cols + xi;
    const startId = idOf(sn.xi, sn.zi);
    const goalId = idOf(gn.xi, gn.zi);

    const open = new Set([startId]);
    const cameFrom = new Map();
    const gScore = new Map([[startId, 0]]);
    const fScore = new Map([[startId, Math.hypot(WORLD.V_ROADS[gn.xi] - WORLD.V_ROADS[sn.xi], WORLD.H_ROADS[gn.zi] - WORLD.H_ROADS[sn.zi])]]);

    while (open.size > 0) {
      let cur = -1, bestF = Infinity;
      for (const n of open) {
        const f = fScore.has(n) ? fScore.get(n) : Infinity;
        if (f < bestF) { bestF = f; cur = n; }
      }
      if (cur === goalId) {
        const pts = [];
        while (cur !== undefined) {
          pts.unshift({ x: WORLD.V_ROADS[cur % cols], z: WORLD.H_ROADS[Math.floor(cur / cols)] });
          cur = cameFrom.get(cur);
        }
        return [{ x: sx, z: sz }, ...pts, { x: tx, z: tz }];
      }
      open.delete(cur);
      const cxi = cur % cols;
      const czi = Math.floor(cur / cols);
      const nbrs = [[cxi - 1, czi], [cxi + 1, czi], [cxi, czi - 1], [cxi, czi + 1]];
      for (let i = 0; i < nbrs.length; i++) {
        const [nxi, nzi] = nbrs[i];
        if (nxi < 0 || nxi >= cols || nzi < 0 || nzi >= rows) continue;
        const nid = idOf(nxi, nzi);
        const step = Math.hypot(WORLD.V_ROADS[nxi] - WORLD.V_ROADS[cxi], WORLD.H_ROADS[nzi] - WORLD.H_ROADS[czi]);
        const tg = (gScore.get(cur) || 0) + step;
        if (tg < (gScore.has(nid) ? gScore.get(nid) : Infinity)) {
          cameFrom.set(nid, cur);
          gScore.set(nid, tg);
          fScore.set(nid, tg + Math.hypot(WORLD.V_ROADS[gn.xi] - WORLD.V_ROADS[nxi], WORLD.H_ROADS[gn.zi] - WORLD.H_ROADS[nzi]));
          open.add(nid);
        }
      }
    }
    return [{ x: sx, z: sz }, { x: tx, z: tz }];
  }

  collidesBuildings(x, z, radius, yHeight = 0) {
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (yHeight > b.h + 1) continue;
      const cx = Math.max(b.x, Math.min(x, b.x + b.w));
      const cz = Math.max(b.z, Math.min(z, b.z + b.d));
      const dx = x - cx, dz = z - cz;
      if (dx * dx + dz * dz < radius * radius) return true;
    }
    return false;
  }

  resolveBuildingCollision(entity, radius, yHeight = 0) {
    let hit = false;
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (yHeight > b.h + 1) continue;
      const cx = Math.max(b.x, Math.min(entity.x, b.x + b.w));
      const cz = Math.max(b.z, Math.min(entity.z, b.z + b.d));
      const dx = entity.x - cx, dz = entity.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius) {
        hit = true;
        const d = Math.sqrt(d2);
        if (d > 0.001) {
          const ov = radius - d;
          entity.x += (dx / d) * ov;
          entity.z += (dz / d) * ov;
        } else {
          const l = Math.abs(entity.x - b.x), r = Math.abs(b.x + b.w - entity.x);
          const t = Math.abs(entity.z - b.z), bo = Math.abs(b.z + b.d - entity.z);
          const m = Math.min(l, r, t, bo);
          if (m === l) entity.x = b.x - radius;
          else if (m === r) entity.x = b.x + b.w + radius;
          else if (m === t) entity.z = b.z - radius;
          else entity.z = b.z + b.d + radius;
        }
      }
    }
    if (entity.x < WORLD.MIN_X) { entity.x = WORLD.MIN_X; hit = true; }
    if (entity.x > WORLD.MAX_X) { entity.x = WORLD.MAX_X; hit = true; }
    if (entity.z < WORLD.MIN_Z) { entity.z = WORLD.MIN_Z; hit = true; }
    if (entity.z > WORLD.MAX_Z) { entity.z = WORLD.MAX_Z; hit = true; }
    return hit;
  }

  rayHitsBuilding(x1, z1, x2, z2) {
    const steps = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 4);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const pz = z1 + (z2 - z1) * t;
      for (let b = 0; b < this.buildings.length; b++) {
        const box = this.buildings[b];
        if (px >= box.x && px <= box.x + box.w && pz >= box.z && pz <= box.z + box.d) return true;
      }
    }
    return false;
  }

  // Procedural Canvas Textures (Zero External Assets!)
  _makeWindowTexture(wallHex, neonHex, style) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 128, 256);

    const cols = style === 'skyscraper' ? 6 : 4;
    const rows = style === 'skyscraper' ? 14 : 7;
    const cw = 128 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const lit = this._rand() > 0.34;
        ctx.fillStyle = lit
          ? (style === 'artdeco' ? '#ffe4a3' : (this._rand() > 0.2 ? '#bceeff' : '#ffd6f0'))
          : 'rgba(10, 14, 28, 0.72)';
        ctx.fillRect(col * cw + 3, r * rh + 4, cw - 6, rh - 8);
      }
    }
    if (neonHex) {
      ctx.fillStyle = neonHex;
      ctx.fillRect(0, 0, 128, 7);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _makeRoadTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#242636';
    ctx.fillRect(0, 0, 256, 256);
    // Subtle asphalt speckle
    for (let i = 0; i < 650; i++) {
      const v = 30 + Math.floor(this._rand() * 24);
      ctx.fillStyle = `rgb(${v},${v},${v + 12})`;
      ctx.fillRect(this._rand() * 256, this._rand() * 256, 2, 2);
    }
    // Dashed yellow center line
    ctx.fillStyle = '#ffcf54';
    ctx.fillRect(124, 16, 8, 96);
    ctx.fillRect(124, 144, 8, 96);
    // Side lane lines
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(10, 0, 4, 256);
    ctx.fillRect(242, 0, 4, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _makeSignTexture(text, neonColor) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(12, 8, 28, 0.92)';
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = neonColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 88);
    ctx.font = '900 44px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = neonColor;
    ctx.fillText(text, 256, 50);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _createSkyAndLights() {
    // Dynamic Gradient Sky Dome Shader (transitions smoothly Day -> Pink/Gold Vice Sunset -> Starry Neon Night!)
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#20124d') },
        midColor: { value: new THREE.Color('#ff4f93') },
        botColor: { value: new THREE.Color('#ffb85c') }
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 botColor;
        varying vec3 vPos;
        void main() {
          float h = clamp(vPos.y, 0.0, 1.0);
          vec3 col = mix(botColor, midColor, smoothstep(0.0, 0.24, h));
          col = mix(col, topColor, smoothstep(0.22, 0.78, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 28, 18), this.skyMat);
    this.scene.add(sky);

    // Glowing Vice Sunset Sun Disc over the Atlantic Ocean
    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(42, 20, 16),
      new THREE.MeshBasicMaterial({ color: '#ffcf6b' })
    );
    this.sunMesh.position.set(950, 140, -180);
    this.scene.add(this.sunMesh);

    // Directional Sun/Moon Light + Tropical Hemisphere Light (neon ground bounce at night!)
    this.hemiLight = new THREE.HemisphereLight('#ffd6f5', '#322b58', 1.1);
    this.scene.add(this.hemiLight);

    // Dynamic Local Neon City Glow Light following the player at dusk & night
    this.playerGlow = new THREE.PointLight('#b8d8ff', 1.2, 85, 1.4);
    this.playerGlow.position.set(280, 12, 50);
    this.scene.add(this.playerGlow);

    this.sunLight = new THREE.DirectionalLight('#ffb870', 1.7);
    this.sunLight.position.set(220, 190, -120);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 700;
    const d = 160;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.scene.fog = new THREE.FogExp2('#2a1842', 0.0018);
  }

  _createTerrainAndOcean() {
    // Main Island Landmasses
    const landMat = new THREE.MeshStandardMaterial({ color: '#2b4f3e', emissive: '#101d19', emissiveIntensity: 0.65, roughness: 0.92 });
    const mainLand = new THREE.Mesh(new THREE.BoxGeometry(690, 4, 570), landMat);
    mainLand.position.set(-45, -2.02, -35);
    mainLand.receiveShadow = true;
    this.scene.add(mainLand);

    // Cutout visual for Starfish Canal (deep water sits underneath)
    const downtownPlaza = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 290),
      new THREE.MeshStandardMaterial({ color: '#2e3245', roughness: 0.85 })
    );
    downtownPlaza.rotation.x = -Math.PI / 2;
    downtownPlaza.position.set(-30, 0.02, -130);
    downtownPlaza.receiveShadow = true;
    this.scene.add(downtownPlaza);

    // Golden Vice Beach Sand Strip
    const beach = new THREE.Mesh(
      new THREE.BoxGeometry(56, 3.8, 520),
      new THREE.MeshStandardMaterial({ color: '#e8c882', roughness: 0.95 })
    );
    beach.position.set(322, -1.94, -10);
    beach.receiveShadow = true;
    this.scene.add(beach);

    // Animated Turquoise 3D Ocean Plane (Atlantic + Vice Bay + Starfish Canal)
    this.oceanGeo = new THREE.PlaneGeometry(2400, 2400, 44, 44);
    this.oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: '#00a8c6',
      roughness: 0.18,
      metalness: 0.35,
      emissive: '#022a40',
      emissiveIntensity: 0.45
    });
    this.oceanMesh = new THREE.Mesh(this.oceanGeo, oceanMat);
    this.oceanMesh.position.set(420, -0.85, 220);
    this.scene.add(this.oceanMesh);

    // Starfish Canal visible turquoise surface strip
    const canalWater = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 158),
      oceanMat
    );
    canalWater.rotation.x = -Math.PI / 2;
    canalWater.position.set(214, 0.06, 174);
    this.scene.add(canalWater);

    // Wooden Piers
    const woodMat = new THREE.MeshStandardMaterial({ color: '#785239', roughness: 0.88 });
    PIERS.forEach(p => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(p.w, 1.0, p.d), woodMat);
      deck.position.set(p.x + p.w / 2, 0.4, p.z + p.d / 2);
      deck.receiveShadow = true;
      this.scene.add(deck);
    });
  }

  _createRoadsAndBridges() {
    const roadTex = this._makeRoadTexture();
    this.roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.78, metalness: 0.08 });
    const swMat = new THREE.MeshStandardMaterial({ color: '#6b687c', roughness: 0.9 });

    const xMin = WORLD.V_ROADS[0] - WORLD.HALF_ROAD;
    const xMax = WORLD.V_ROADS[WORLD.V_ROADS.length - 1] + WORLD.HALF_ROAD;
    const zMin = WORLD.H_ROADS[0] - WORLD.HALF_ROAD;
    const zMax = WORLD.H_ROADS[WORLD.H_ROADS.length - 1] + WORLD.HALF_ROAD;

    // Vertical Avenues
    WORLD.V_ROADS.forEach(rx => {
      const len = zMax - zMin;
      const t = roadTex.clone(); t.needsUpdate = true; t.repeat.set(1, len / 22);
      const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.ROAD_W, len), new THREE.MeshStandardMaterial({ map: t, roughness: 0.78 }));
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.set(rx, 0.08, (zMin + zMax) / 2);
      rMesh.receiveShadow = true;
      this.scene.add(rMesh);

      const sw = new THREE.Mesh(new THREE.BoxGeometry(WORLD.ROAD_W + WORLD.SIDEWALK * 2, 0.12, len + 8), swMat);
      sw.position.set(rx, 0.01, (zMin + zMax) / 2);
      sw.receiveShadow = true;
      this.scene.add(sw);
    });

    // Horizontal Avenues
    WORLD.H_ROADS.forEach(rz => {
      const len = xMax - xMin;
      const t = roadTex.clone(); t.needsUpdate = true; t.repeat.set(1, len / 22);
      const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.ROAD_W, len), new THREE.MeshStandardMaterial({ map: t, roughness: 0.78 }));
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.rotation.z = Math.PI / 2;
      rMesh.position.set((xMin + xMax) / 2, 0.1, rz);
      rMesh.receiveShadow = true;
      this.scene.add(rMesh);

      const sw = new THREE.Mesh(new THREE.BoxGeometry(len + 8, 0.12, WORLD.ROAD_W + WORLD.SIDEWALK * 2), swMat);
      sw.position.set((xMin + xMax) / 2, 0.01, rz);
      sw.receiveShadow = true;
      this.scene.add(sw);
    });

    // Real 3D Arched Causeway Bridge over Starfish Canal (x: 166..262, z: 210)
    const bridgeGeo = new THREE.BoxGeometry(96, 1.0, WORLD.ROAD_W + 4, 20, 1, 1);
    const pos = bridgeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getX(i) + 48) / 96;
      pos.setY(i, pos.getY(i) + Math.sin(u * Math.PI) * 3.8);
    }
    bridgeGeo.computeVertexNormals();
    const bridge = new THREE.Mesh(bridgeGeo, new THREE.MeshStandardMaterial({ color: '#3b3e52', roughness: 0.72 }));
    bridge.position.set(214, -0.3, 210);
    bridge.receiveShadow = true;
    this.scene.add(bridge);

    // Glowing Cyan Neon Bridge Arches!
    const archMat = new THREE.MeshStandardMaterial({ color: '#00f0ff', emissive: '#00f0ff', emissiveIntensity: 1.5 });
    [-13, 13].forEach(zOff => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(42, 0.45, 8, 28, Math.PI), archMat);
      arch.position.set(214, 0.6, 210 + zOff);
      this.scene.add(arch);
    });
  }

  _overlapsClearance(x, z, w, d) {
    const pad = 11;
    const pts = [...Object.values(LANDMARKS), ...STORES, ...PROPERTIES];
    for (let i = 0; i < pts.length; i++) {
      const lm = pts[i];
      const cx = Math.max(x, Math.min(lm.x, x + w));
      const cz = Math.max(z, Math.min(lm.z, z + d));
      if (Math.hypot(lm.x - cx, lm.z - cz) < (lm.r || 10) + pad) return true;
    }
    return false;
  }

  _addBuilding(b) {
    this.buildings.push(b);
    const wallTex = this._makeWindowTexture(b.wall, b.neon, b.style);
    wallTex.repeat.set(Math.max(1, Math.round(b.w / 24)), Math.max(1, Math.round(b.h / 24)));
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: b.style === 'skyscraper' ? 0.25 : 0.65,
      metalness: b.style === 'skyscraper' ? 0.55 : 0.1
    });
    const roofMat = new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.8 });

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      [wallMat, wallMat, roofMat, roofMat, wallMat, wallMat]
    );
    mesh.position.set(b.x + b.w / 2, b.h / 2, b.z + b.d / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);

    // Emissive Neon Crown Trim (pops gorgeously with UnrealBloomPass!)
    if (b.neon) {
      const neonMat = new THREE.MeshStandardMaterial({
        color: b.neon,
        emissive: b.neon,
        emissiveIntensity: 1.85,
        roughness: 0.2
      });
      this.neonMats.push(neonMat);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.9, b.d + 0.8), neonMat);
      trim.position.set(b.x + b.w / 2, b.h - 0.5, b.z + b.d / 2);
      this.scene.add(trim);
    }

    // Glowing Rooftop Neon Billboard Sign for named Vice City landmarks!
    if (b.label) {
      const signTex = this._makeSignTexture(b.label, b.neon || '#00f0ff');
      const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(b.w * 0.92, 34), 6.2), signMat);
      sign.position.set(b.x + b.w / 2, b.h + 4.2, b.z + b.d / 2);
      this.scene.add(sign);
    }
  }

  _createCityBuildings() {
    const heroes = [
      // Ocean Drive Pastel Art Deco Hotels
      { x: 176, z: -48, w: 46, d: 34, h: 28, wall: '#ff96c5', roof: '#342454', neon: '#ff2e97', label: 'OCEAN VIEW HOTEL', style: 'artdeco' },
      { x: 176, z: 4, w: 44, d: 36, h: 26, wall: '#7ee8fa', roof: '#223354', neon: '#00f0ff', label: 'MALIBU NEON', style: 'artdeco' },
      { x: 228, z: -48, w: 34, d: 34, h: 34, wall: '#ffc48c', roof: '#2f1f4d', neon: '#ffb830', label: 'VICE PALMS', style: 'artdeco' },
      { x: 176, z: -188, w: 28, d: 32, h: 24, wall: '#e8edf7', roof: '#2a344c', neon: '#ff4d6d', label: 'OCEAN VIEW HOSP', style: 'modern' },
      // Downtown Vice Skyscrapers (55m - 88m tall!)
      { x: -124, z: -186, w: 38, d: 34, h: 72, wall: '#3c527d', roof: '#1a2744', neon: '#00f0ff', label: 'LEONIDA TOWER', style: 'skyscraper' },
      { x: 24, z: -186, w: 44, d: 38, h: 88, wall: '#4d417a', roof: '#1d1e3d', neon: '#ff2e97', label: 'VICE PLAZA', style: 'skyscraper' },
      { x: 86, z: -186, w: 40, d: 36, h: 66, wall: '#3a6278', roof: '#1b2b40', neon: '#38ef7d', label: 'VICE RESERVE BANK', style: 'skyscraper' },
      { x: 24, z: -46, w: 44, d: 36, h: 60, wall: '#5e3d78', roof: '#231d3c', neon: '#ffb830', label: 'SUNSET MEDIA', style: 'skyscraper' },
      // North Vice Horizon Towers
      { x: -124, z: -280, w: 44, d: 36, h: 76, wall: '#44588a', roof: '#1b223d', neon: '#00f0ff', label: 'NORTH TOWER', style: 'skyscraper' },
      { x: 24, z: -280, w: 46, d: 36, h: 68, wall: '#5f4280', roof: '#231b3d', neon: '#ff2e97', label: 'VICE ARENA', style: 'skyscraper' },
      { x: 176, z: -278, w: 42, d: 34, h: 32, wall: '#ffa0cb', roof: '#34224f', neon: '#ff2e97', label: 'SUNSET RESORT', style: 'artdeco' },
      // Starfish Island Estates
      { x: 24, z: 96, w: 34, d: 28, h: 14, wall: '#f6ead7', roof: '#c45b47', neon: '#38ef7d', label: 'VERCETTI ESTATE', style: 'mansion' },
      { x: 96, z: 96, w: 32, d: 26, h: 13, wall: '#f8e6ce', roof: '#b84f40', neon: '#00f0ff', label: 'STARFISH VILLA', style: 'mansion' },
      // Little Leonida & VCPD
      { x: -124, z: 98, w: 34, d: 34, h: 24, wall: '#7896bf', roof: '#1d2d4a', neon: '#3a86ff', label: 'VCPD HQ', style: 'modern' },
      { x: -124, z: -46, w: 34, d: 32, h: 18, wall: '#e08b63', roof: '#2d243b', neon: '#ff2e97', label: 'CLUB 305', style: 'artdeco' },
      // Service Garages
      { x: -54, z: 16, w: 30, d: 24, h: 12, wall: '#48cae4', roof: '#1c2b3a', neon: '#00f0ff', label: "PAY 'N' SPRAY", style: 'garage' },
      { x: 234, z: -122, w: 28, d: 24, h: 12, wall: '#48cae4', roof: '#1c2b3a', neon: '#00f0ff', label: "PAY 'N' SPRAY", style: 'garage' },
      { x: -54, z: -122, w: 30, d: 24, h: 13, wall: '#d96b43', roof: '#2b1e1e', neon: '#ff6b35', label: 'AMMU-NATION', style: 'garage' }
    ];
    heroes.forEach(b => this._addBuilding(b));

    // Procedurally populate remaining city blocks cleanly inside road grid
    const margin = WORLD.HALF_ROAD + WORLD.SIDEWALK + 5;
    const pastelWalls = ['#f7a1c4', '#9be7f5', '#ffd399', '#c7b8ff', '#a8f0c6', '#f2e8d5'];
    const neonCols = ['#ff2e97', '#00f0ff', '#ffb830', '#9d4edd', '#38ef7d'];

    for (let xi = 0; xi < WORLD.V_ROADS.length - 1; xi++) {
      for (let zi = 0; zi < WORLD.H_ROADS.length - 1; zi++) {
        const bx1 = WORLD.V_ROADS[xi] + margin;
        const bx2 = WORLD.V_ROADS[xi + 1] - margin;
        const bz1 = WORLD.H_ROADS[zi] + margin;
        const bz2 = WORLD.H_ROADS[zi + 1] - margin;
        if (bx1 > 165 && bz1 > 80) continue; // Keep Starfish Canal open

        const cw = (bx2 - bx1) / 2;
        const cd = (bz2 - bz1) / 2;
        for (let sc = 0; sc < 2; sc++) {
          for (let sr = 0; sr < 2; sr++) {
            const x = bx1 + sc * cw + 4;
            const z = bz1 + sr * cd + 4;
            const w = cw - 10 - this._rand() * 4;
            const d = cd - 10 - this._rand() * 4;
            if (w < 14 || d < 14) continue;
            if (this.isRawWater(x + w / 2, z + d / 2)) continue;
            if (this._overlapsClearance(x, z, w, d)) continue;
            let clash = false;
            for (let k = 0; k < this.buildings.length; k++) {
              const ob = this.buildings[k];
              if (x < ob.x + ob.w + 5 && x + w + 5 > ob.x && z < ob.z + ob.d + 5 && z + d + 5 > ob.z) { clash = true; break; }
            }
            if (clash) continue;

            const dist = this.getDistrict(x + w / 2, z + d / 2);
            let h = 16 + this._rand() * 20;
            let wall = pastelWalls[Math.floor(this._rand() * pastelWalls.length)];
            let roof = '#25213d';
            let style = 'artdeco';
            let neon = this._rand() > 0.35 ? neonCols[Math.floor(this._rand() * neonCols.length)] : null;

            if (dist.name === 'DOWNTOWN VICE') {
              h = 38 + this._rand() * 38;
              wall = this._rand() > 0.5 ? '#3a4f7a' : '#4a3d6b';
              roof = '#182238';
              style = 'skyscraper';
            } else if (dist.name === 'STARFISH ISLAND') {
              h = 10 + this._rand() * 6;
              wall = '#f5e7d0';
              roof = '#b85343';
              style = 'mansion';
            } else if (dist.name === 'LEONIDA KEYS') {
              if (this._rand() > 0.5) continue;
              h = 9 + this._rand() * 6;
              wall = '#e8d7b7';
              roof = '#4b6b5c';
              style = 'mansion';
              neon = null;
            }
            this._addBuilding({ x, z, w, d, h, wall, roof, neon, style, label: null });
          }
        }
      }
    }
  }

  _createPalmTree(x, z, scale = 1) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#7c5842', roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.55 * scale, 9.5 * scale, 6), trunkMat);
    trunk.position.y = 4.75 * scale;
    trunk.rotation.z = (this._rand() - 0.5) * 0.14;
    trunk.castShadow = true;
    group.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(0, 9.4 * scale, 0);
    const leafMat = new THREE.MeshStandardMaterial({ color: '#2ec27e', roughness: 0.7, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(1.1 * scale, 5.2 * scale, 4), leafMat);
      frond.rotation.z = Math.PI * 0.58;
      frond.rotation.y = (i / 7) * Math.PI * 2;
      frond.position.set(Math.cos(frond.rotation.y) * 2.2 * scale, -0.4, -Math.sin(frond.rotation.y) * 2.2 * scale);
      crown.add(frond);
    }
    group.add(crown);
    this.scene.add(group);
    this.palmMeshes.push({ crown, phase: this._rand() * Math.PI * 2 });
  }

  _createPropsPalmsAndRamps() {
    // Swaying 3D Tropical Palm Trees along Ocean Drive boardwalk & avenues
    for (let z = -220; z <= 220; z += 26) {
      if (!this.isRawWater(300, z)) this._createPalmTree(300, z, 1.05);
    }
    for (let x = -280; x <= 260; x += 48) {
      WORLD.H_ROADS.forEach(rz => {
        const pz = rz - WORLD.HALF_ROAD - 3;
        if (!this.isOnRoadDeck(x, pz) && !this.isRawWater(x, pz) && !this.collidesBuildings(x, pz, 3)) {
          this._createPalmTree(x, pz, 0.9);
        }
      });
    }
    // Lush Keys palms
    for (let i = 0; i < 24; i++) {
      const px = -395 + this._rand() * 140;
      const pz = -240 + this._rand() * 480;
      if (!this.isRawWater(px, pz) && !this.isOnSidewalk(px, pz) && !this.collidesBuildings(px, pz, 5)) {
        this._createPalmTree(px, pz, 0.95 + this._rand() * 0.35);
      }
    }

    // Starfish Island Glowing Turquoise Swimming Pool
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.3, 12),
      new THREE.MeshStandardMaterial({ color: '#00f0ff', emissive: '#007799', emissiveIntensity: 0.7, roughness: 0.15 })
    );
    pool.position.set(76, 0.1, 134);
    this.scene.add(pool);

    // 3D Stunt Ramps (Neon Pink/Gold Wedge Geometry!)
    STUNT_RAMPS.forEach(r => {
      const shape = new THREE.Shape();
      shape.moveTo(-r.l / 2, 0);
      shape.lineTo(r.l / 2, 0);
      shape.lineTo(r.l / 2, r.h);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: r.w, bevelEnabled: false });
      geo.translate(0, 0, -r.w / 2);
      const mat = new THREE.MeshStandardMaterial({ color: '#ff2e97', emissive: '#660b38', emissiveIntensity: 0.9, roughness: 0.4 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(r.x, 0.05, r.z);
      mesh.rotation.y = Math.atan2(-r.dirZ, r.dirX);
      this.scene.add(mesh);
    });

    // Ground Helipads
    const padMat = new THREE.MeshStandardMaterial({ color: '#273245', roughness: 0.7 });
    const ringMat = new THREE.MeshStandardMaterial({ color: '#ffe082', emissive: '#ffe082', emissiveIntensity: 1.2 });
    [LANDMARKS.helipad1, LANDMARKS.helipad2].forEach(hp => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.5, 0.3, 24), padMat);
      disc.position.set(hp.x, 0.15, hp.z);
      this.scene.add(disc);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.35, 8, 28), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(hp.x, 0.35, hp.z);
      this.scene.add(ring);
    });

    // Destructible Neon Streetlamps & Fire Hydrants!
    const poleMat = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.6, roughness: 0.4 });
    const hydMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 });
    WORLD.V_ROADS.forEach(rx => {
      for (let z = -180; z <= 180; z += 65) {
        const lx = rx + WORLD.HALF_ROAD + 2.2;
        if (!this.isOnRoadDeck(lx, z) && !this.isRawWater(lx, z)) {
          const g = new THREE.Group();
          g.position.set(lx, 0, z);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 7.5, 6), poleMat);
          pole.position.y = 3.75;
          const bulbCol = rx === 280 ? '#ff2e97' : '#ffd280';
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), new THREE.MeshBasicMaterial({ color: bulbCol }));
          bulb.position.y = 7.6;
          g.add(pole, bulb);
          this.scene.add(g);
          this.destructibles.push({ type: 'lamp', x: lx, z, mesh: g, broken: false });
        }
        const hx = rx - WORLD.HALF_ROAD - 2.2;
        if (!this.isOnRoadDeck(hx, z + 30) && !this.isRawWater(hx, z + 30)) {
          const hyd = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 1.3, 8), hydMat);
          hyd.position.set(hx, 0.65, z + 30);
          this.scene.add(hyd);
          this.destructibles.push({ type: 'hydrant', x: hx, z: z + 30, mesh: hyd, broken: false, sprayTimer: 0 });
        }
      }
    });

    // Vice Beach Umbrellas (Destructible!)
    const umbCols = ['#ff2e97', '#00f0ff', '#ffb830', '#38ef7d'];
    for (let z = -200; z <= 200; z += 38) {
      if (Math.abs(z - 114) < 22 || Math.abs(z + 135) < 22) continue;
      const ux = 324 + (this._rand() - 0.5) * 10;
      const g = new THREE.Group();
      g.position.set(ux, 0, z);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6), poleMat);
      stick.position.y = 1.6;
      const top = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.0, 8), new THREE.MeshStandardMaterial({ color: umbCols[Math.floor(this._rand() * umbCols.length)] }));
      top.position.y = 3.2;
      g.add(stick, top);
      this.scene.add(g);
      this.destructibles.push({ type: 'umbrella', x: ux, z, mesh: g, broken: false });
    }
  }

  _createBeacons() {
    const addRing = (x, z, color, radius = 5.5) => {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.7, radius, 28), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.25, z);
      const colMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.45, radius * 0.65, 16, 16, 1, true),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
      );
      colMesh.position.set(x, 8.2, z);
      this.scene.add(ring, colMesh);
      this.beacons.push({ ring, colMesh, baseY: 0.25 });
    };

    ['payNSpray1', 'payNSpray2', 'ammuNation', 'safehouse', 'customs'].forEach(k => {
      const lm = LANDMARKS[k];
      addRing(lm.x, lm.z, lm.color, 6.2);
    });
    STORES.forEach(st => addRing(st.x, st.z, '#fbbf24', 4.4));
    PROPERTIES.forEach(pr => addRing(pr.x, pr.z, '#a855f7', 5.2));

    // Dynamic Mission Target Beacon (repositioned every frame)
    const mMat = new THREE.MeshBasicMaterial({ color: '#ffd700', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
    this.missionBeam = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.5, 95, 18, 1, true), mMat);
    this.missionRing = new THREE.Mesh(new THREE.RingGeometry(5.5, 7.2, 28), new THREE.MeshBasicMaterial({ color: '#ffd700', side: THREE.DoubleSide }));
    this.missionRing.rotation.x = -Math.PI / 2;
    this.scene.add(this.missionBeam, this.missionRing);
  }

  updateVisuals(t, timeOfDay, rainAmt, focusX, focusZ, missionTarget) {
    // 1. Animate 3D Ocean Waves!
    const pos = this.oceanGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, Math.sin(vx * 0.035 + t * 1.9) * 0.55 + Math.cos(vz * 0.04 + t * 1.4) * 0.4);
    }
    pos.needsUpdate = true;

    // 2. Sway 3D Palm Crowns in Tropical Breeze
    const wind = 1 + rainAmt * 1.8;
    for (let i = 0; i < this.palmMeshes.length; i++) {
      const pm = this.palmMeshes[i];
      pm.crown.rotation.z = Math.sin(t * 1.8 * wind + pm.phase) * 0.09 * wind;
    }

    // 3. Move shadow-casting directional light with player so shadows stay ultra-crisp!
    this.sunLight.position.set(focusX + 110, 120, focusZ - 80);
    this.sunLight.target.position.set(focusX, 0, focusZ);

    // 4. Dynamic Day -> Golden Pink Vice Sunset -> Starry Neon Night Skybox!
    const night = this.getNightFactor(timeOfDay);
    const sunset = (timeOfDay >= 16.5 && timeOfDay <= 20.5) ? (1 - Math.abs(timeOfDay - 18.5) / 2.0) : 0;

    const topCol = new THREE.Color('#1d82e6').lerp(new THREE.Color('#20114a'), sunset).lerp(new THREE.Color('#060718'), night);
    const midCol = new THREE.Color('#6ec6ff').lerp(new THREE.Color('#ff3e90'), sunset).lerp(new THREE.Color('#141033'), night);
    const botCol = new THREE.Color('#c8f0ff').lerp(new THREE.Color('#ffb84d'), sunset).lerp(new THREE.Color('#261447'), night);

    if (rainAmt > 0.1) {
      topCol.lerp(new THREE.Color('#151d2e'), rainAmt * 0.65);
      midCol.lerp(new THREE.Color('#263248'), rainAmt * 0.65);
      botCol.lerp(new THREE.Color('#34415c'), rainAmt * 0.55);
    }

    this.skyMat.uniforms.topColor.value.copy(topCol);
    this.skyMat.uniforms.midColor.value.copy(midCol);
    this.skyMat.uniforms.botColor.value.copy(botCol);
    this.scene.fog.color.copy(botCol).lerp(midCol, 0.4);
    this.scene.fog.density = 0.0014 + rainAmt * 0.0015 + night * 0.0005;

    this.sunLight.intensity = Math.max(0.55, (1.85 - night * 1.15) * (1 - rainAmt * 0.35));
    this.sunLight.color.set('#ffffff').lerp(new THREE.Color('#ff9d5c'), sunset).lerp(new THREE.Color('#8cb4ff'), night);
    this.hemiLight.intensity = Math.max(0.72, 1.18 - night * 0.42);
    if (this.playerGlow) {
      this.playerGlow.position.set(focusX, 14, focusZ);
      this.playerGlow.intensity = 0.4 + night * 2.2 + rainAmt * 0.6;
    }
    this.sunMesh.visible = night < 0.7 && rainAmt < 0.7;
    this.sunMesh.position.y = 40 + (1 - night) * 140;

    // Pulse emissive neon glow stronger at night!
    const neonBoost = 1.15 + night * 1.45;
    for (let i = 0; i < this.neonMats.length; i++) {
      this.neonMats[i].emissiveIntensity = neonBoost;
    }

    // Update Mission Target Sky Beam
    if (missionTarget) {
      this.missionBeam.visible = true;
      this.missionRing.visible = true;
      this.missionBeam.position.set(missionTarget.x, 47, missionTarget.z);
      this.missionRing.position.set(missionTarget.x, 0.35, missionTarget.z);
      const col = missionTarget.color || '#ffd700';
      this.missionBeam.material.color.set(col);
      this.missionRing.material.color.set(col);
      const pulse = 1 + Math.sin(t * 5) * 0.14;
      this.missionRing.scale.set(pulse, pulse, 1);
    } else {
      this.missionBeam.visible = false;
      this.missionRing.visible = false;
    }
  }

  getNightFactor(hour) {
    if (hour >= 10 && hour <= 16.5) return 0;
    if (hour > 16.5 && hour < 21) return (hour - 16.5) / 4.5;
    if (hour >= 21 || hour <= 4.5) return 1;
    if (hour > 4.5 && hour < 10) return Math.max(0, 1 - (hour - 4.5) / 5.5);
    return 0;
  }
}
