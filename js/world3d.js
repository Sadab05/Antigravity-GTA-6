// High-Poly PBR 3D Vice City / State of Leonida — 512px PBR Textures, Tiered Architecture, Curved Palms, Lifeguard Towers, Glossy Ocean, Wet Road Reflections & A* Road GPS
import * as THREE from 'three';
import {
  getAsphaltPBR,
  getIntersectionTexture,
  getSidewalkPBR,
  getSandPBR,
  getGrassPBR,
  getWoodPierPBR,
  getPalmBarkPBR,
  getBuildingPBR,
  getSignTexture
} from './textures3d.js';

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

// Cached arched multi-segment palm frond geometry (organic drooping tropical frond!)
let _archedFrondGeo = null;
function getArchedFrondGeo() {
  if (_archedFrondGeo) return _archedFrondGeo;
  const geo = new THREE.PlaneGeometry(5.6, 1.55, 8, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + 2.8; // 0..5.6 outward from crown
    const y = pos.getY(i);
    const t = x / 5.6;
    // Taper width smoothly into pointed tip and curve downward gracefully!
    const widthScale = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const droop = Math.sin(t * Math.PI * 0.78) * 1.15 - t * t * 1.65;
    const vFold = Math.abs(y) * -0.25;
    pos.setX(i, x);
    pos.setY(i, droop + vFold);
    pos.setZ(i, y * widthScale);
  }
  geo.computeVertexNormals();
  _archedFrondGeo = geo;
  return geo;
}

export class ViceWorld3D {
  constructor(scene) {
    this.scene = scene;
    this.buildings = [];
    this.destructibles = [];
    this.beacons = [];
    this.palmMeshes = [];
    this.roadMats = [];
    this.windowWallMats = [];
    this.neonMats = [];
    this.oceanMesh = null;
    this.oceanGeo = null;
    this.foamMesh = null;
    this.skyMat = null;
    this.sunMesh = null;
    this.sunLight = null;
    this.hemiLight = null;
    this.playerGlow = null;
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
    if (inZ) { for (let i = 0; i < WORLD.V_ROADS.length; i++) if (Math.abs(x - WORLD.V_ROADS[i]) <= WORLD.HALF_ROAD) return true; }
    if (inX) { for (let j = 0; j < WORLD.H_ROADS.length; j++) if (Math.abs(z - WORLD.H_ROADS[j]) <= WORLD.HALF_ROAD) return true; }
    return false;
  }

  isOnSidewalk(x, z) {
    const pad = WORLD.HALF_ROAD + WORLD.SIDEWALK;
    const inX = x >= WORLD.V_ROADS[0] - pad && x <= WORLD.V_ROADS[WORLD.V_ROADS.length - 1] + pad;
    const inZ = z >= WORLD.H_ROADS[0] - pad && z <= WORLD.H_ROADS[WORLD.H_ROADS.length - 1] + pad;
    if (inZ) { for (let i = 0; i < WORLD.V_ROADS.length; i++) if (Math.abs(x - WORLD.V_ROADS[i]) <= pad) return true; }
    if (inX) { for (let j = 0; j < WORLD.H_ROADS.length; j++) if (Math.abs(z - WORLD.H_ROADS[j]) <= pad) return true; }
    return false;
  }

  isRawWater(x, z) {
    if (x > 345) return true;
    if (z > 246 && x > -220) return true;
    if (x > 176 && x < 252 && z > 96 && z < 252) return true;
    if (x < -342 && z > -20 && z < 260) return true;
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

  getGroundY(x, z) {
    if (Math.abs(z - 210) <= WORLD.HALF_ROAD + WORLD.SIDEWALK && x >= 166 && x <= 262) {
      const u = (x - 166) / (262 - 166);
      return Math.sin(u * Math.PI) * 3.8;
    }
    for (let i = 0; i < STUNT_RAMPS.length; i++) {
      const r = STUNT_RAMPS[i];
      const dx = x - r.x, dz = z - r.z;
      const along = dx * r.dirX + dz * r.dirZ;
      const across = Math.abs(-dx * r.dirZ + dz * r.dirX);
      if (across <= r.w * 0.55 && along >= -r.l * 0.5 && along <= r.l * 0.5) {
        return ((along + r.l * 0.5) / r.l) * r.h;
      }
    }
    if (this.isOnPier(x, z)) return 0.9;
    if (this.isWater(x, z)) return -0.8;
    return 0;
  }

  computeGPSRoute(sx, sz, tx, tz) {
    if (Math.hypot(tx - sx, tz - sz) < 75 || this.isRawWater(sx, sz) || this.isRawWater(tx, tz)) {
      return [{ x: sx, z: sz }, { x: tx, z: tz }];
    }
    const cols = WORLD.V_ROADS.length, rows = WORLD.H_ROADS.length;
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
    const sn = nearest(sx, sz), gn = nearest(tx, tz);
    const idOf = (xi, zi) => zi * cols + xi;
    const startId = idOf(sn.xi, sn.zi), goalId = idOf(gn.xi, gn.zi);
    const open = new Set([startId]), cameFrom = new Map(), gScore = new Map([[startId, 0]]);
    const fScore = new Map([[startId, Math.hypot(WORLD.V_ROADS[gn.xi] - WORLD.V_ROADS[sn.xi], WORLD.H_ROADS[gn.zi] - WORLD.H_ROADS[sn.zi])]]);

    while (open.size > 0) {
      let cur = -1, bestF = Infinity;
      for (const n of open) { const f = fScore.has(n) ? fScore.get(n) : Infinity; if (f < bestF) { bestF = f; cur = n; } }
      if (cur === goalId) {
        const pts = [];
        while (cur !== undefined) { pts.unshift({ x: WORLD.V_ROADS[cur % cols], z: WORLD.H_ROADS[Math.floor(cur / cols)] }); cur = cameFrom.get(cur); }
        return [{ x: sx, z: sz }, ...pts, { x: tx, z: tz }];
      }
      open.delete(cur);
      const cxi = cur % cols, czi = Math.floor(cur / cols);
      [[cxi - 1, czi], [cxi + 1, czi], [cxi, czi - 1], [cxi, czi + 1]].forEach(([nxi, nzi]) => {
        if (nxi < 0 || nxi >= cols || nzi < 0 || nzi >= rows) return;
        const nid = idOf(nxi, nzi);
        const tg = (gScore.get(cur) || 0) + Math.hypot(WORLD.V_ROADS[nxi] - WORLD.V_ROADS[cxi], WORLD.H_ROADS[nzi] - WORLD.H_ROADS[czi]);
        if (tg < (gScore.has(nid) ? gScore.get(nid) : Infinity)) {
          cameFrom.set(nid, cur); gScore.set(nid, tg);
          fScore.set(nid, tg + Math.hypot(WORLD.V_ROADS[gn.xi] - WORLD.V_ROADS[nxi], WORLD.H_ROADS[gn.zi] - WORLD.H_ROADS[nzi]));
          open.add(nid);
        }
      });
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
      const px = x1 + (x2 - x1) * t, pz = z1 + (z2 - z1) * t;
      for (let b = 0; b < this.buildings.length; b++) {
        const box = this.buildings[b];
        if (px >= box.x && px <= box.x + box.w && pz >= box.z && pz <= box.z + box.d) return true;
      }
    }
    return false;
  }

  _createSkyAndLights() {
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
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), this.skyMat));

    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(44, 24, 18),
      new THREE.MeshBasicMaterial({ color: '#ffcf6b' })
    );
    this.sunMesh.position.set(950, 140, -180);
    this.scene.add(this.sunMesh);

    this.hemiLight = new THREE.HemisphereLight('#ffd6f5', '#322b58', 1.15);
    this.scene.add(this.hemiLight);

    this.playerGlow = new THREE.PointLight('#c8e4ff', 1.2, 95, 1.35);
    this.playerGlow.position.set(280, 14, 50);
    this.scene.add(this.playerGlow);

    this.sunLight = new THREE.DirectionalLight('#ffb870', 1.8);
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

    this.scene.fog = new THREE.FogExp2('#2a1842', 0.0016);
  }

  _createTerrainAndOcean() {
    // 512px Textured Tropical Florida Grass Landmass (top at y = -0.08 — zero Z-fighting!)
    const grass = getGrassPBR();
    const gMap = grass.map.clone(); gMap.needsUpdate = true; gMap.repeat.set(34, 28);
    const gBmp = grass.bumpMap.clone(); gBmp.needsUpdate = true; gBmp.repeat.set(34, 28);
    const landMat = new THREE.MeshStandardMaterial({
      map: gMap, bumpMap: gBmp, bumpScale: 0.22,
      emissive: '#101d19', emissiveIntensity: 0.6, roughness: 0.92
    });
    const mainLand = new THREE.Mesh(new THREE.BoxGeometry(690, 4, 570), landMat);
    mainLand.position.set(-45, -2.08, -35);
    mainLand.receiveShadow = true;
    this.scene.add(mainLand);

    // Downtown Concrete Paver Plaza (y = 0.00 — 8cm above grass, 8cm below sidewalks!)
    const sw = getSidewalkPBR();
    const pMap = sw.map.clone(); pMap.needsUpdate = true; pMap.repeat.set(24, 20);
    const pBmp = sw.bumpMap.clone(); pBmp.needsUpdate = true; pBmp.repeat.set(24, 20);
    const downtownPlaza = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 290),
      new THREE.MeshStandardMaterial({ map: pMap, bumpMap: pBmp, bumpScale: 0.12, color: '#6b6a82', roughness: 0.85 })
    );
    downtownPlaza.rotation.x = -Math.PI / 2;
    downtownPlaza.position.set(-30, 0.0, -130);
    downtownPlaza.receiveShadow = true;
    this.scene.add(downtownPlaza);

    // 512px Wind-Rippled Golden Vice Beach Sand (top at y = -0.04) + Smooth Sloped Shoreline into Ocean!
    const sand = getSandPBR();
    const sMap = sand.map.clone(); sMap.needsUpdate = true; sMap.repeat.set(4, 34);
    const sBmp = sand.bumpMap.clone(); sBmp.needsUpdate = true; sBmp.repeat.set(4, 34);
    const sandMat = new THREE.MeshStandardMaterial({ map: sMap, bumpMap: sBmp, bumpScale: 0.22, roughness: 0.94 });
    const beach = new THREE.Mesh(new THREE.BoxGeometry(50, 3.8, 520), sandMat);
    beach.position.set(320, -1.94, -10);
    beach.receiveShadow = true;
    this.scene.add(beach);

    // Gentle sloped sandy shoreline apron dipping smoothly under ocean water (x: 344 -> 358)
    const slopeGeo = new THREE.PlaneGeometry(14, 520);
    slopeGeo.rotateX(-Math.PI / 2);
    slopeGeo.rotateZ(-0.14); // exact math: west edge meets beach at y = -0.04, east edge dips to y = -2.0 underwater!
    const shoreSlope = new THREE.Mesh(slopeGeo, sandMat);
    shoreSlope.position.set(351, -1.02, -10);
    this.scene.add(shoreSlope);

    // High-Poly Reflective Turquoise 3D Ocean — Positioned strictly at y = -1.35 (wave crests max -0.95m, NEVER poking through land!)
    this.oceanGeo = new THREE.PlaneGeometry(2400, 2400, 84, 84);
    this.oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshPhysicalMaterial({
      color: '#00a8c6',
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      emissive: '#022e46',
      emissiveIntensity: 0.4
    });
    this.oceanMesh = new THREE.Mesh(this.oceanGeo, oceanMat);
    this.oceanMesh.position.set(420, -1.35, 220);
    this.scene.add(this.oceanMesh);

    // Animated White Shoreline Surf Foam gently lapping the sloped Vice Beach sand!
    this.foamMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 520),
      new THREE.MeshBasicMaterial({ color: '#e6fcff', transparent: true, opacity: 0.68 })
    );
    this.foamMesh.rotation.x = -Math.PI / 2;
    this.foamMesh.position.set(352, -1.02, -10);
    this.scene.add(this.foamMesh);

    // Starfish Intracoastal Canal Water (strictly bounded inside canal with concrete seawall edges!)
    const canalWater = new THREE.Mesh(new THREE.PlaneGeometry(72, 152), oceanMat);
    canalWater.rotation.x = -Math.PI / 2;
    canalWater.position.set(214, 0.02, 174);
    this.scene.add(canalWater);
    const wallMat = new THREE.MeshStandardMaterial({ color: '#8f96a8', roughness: 0.8 });
    [177.5, 250.5].forEach(wx => {
      const seawall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 154), wallMat);
      seawall.position.set(wx, 0.15, 174);
      this.scene.add(seawall);
    });

    // 512px Weathered Wood-Plank Piers with Support Pilings!
    const wood = getWoodPierPBR();
    const pilingMat = new THREE.MeshStandardMaterial({ color: '#4a3121', roughness: 0.92 });
    PIERS.forEach(p => {
      const wm = wood.map.clone(); wm.needsUpdate = true; wm.repeat.set(Math.max(1, p.w / 14), Math.max(1, p.d / 14));
      const wb = wood.bumpMap.clone(); wb.needsUpdate = true; wb.repeat.copy(wm.repeat);
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(p.w, 0.85, p.d),
        new THREE.MeshStandardMaterial({ map: wm, bumpMap: wb, bumpScale: 0.2, roughness: 0.85 })
      );
      deck.position.set(p.x + p.w / 2, 0.45, p.z + p.d / 2);
      deck.receiveShadow = true;
      this.scene.add(deck);
      // Wooden pier pilings along edges
      const steps = Math.floor(Math.max(p.w, p.d) / 14);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = p.w > p.d ? p.x + t * p.w : p.x + 1;
        const pz = p.w > p.d ? p.z + 1 : p.z + t * p.d;
        const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 3.2, 8), pilingMat);
        post1.position.set(px, -0.4, pz);
        const post2 = post1.clone();
        if (p.w > p.d) post2.position.z = p.z + p.d - 1; else post2.position.x = p.x + p.w - 1;
        this.scene.add(post1, post2);
      }
    });
  }

  _createRoadsAndBridges() {
    const asphalt = getAsphaltPBR();
    const sw = getSidewalkPBR();
    const interTex = getIntersectionTexture();

    const HR = WORLD.HALF_ROAD;
    const SW = WORLD.SIDEWALK;
    const CORR = HR + SW; // 16m half-corridor
    const ROAD_Y = 0.16;
    const SW_Y = 0.08;

    const makeRoadMat = (repY) => {
      const m = asphalt.map.clone(); m.needsUpdate = true; m.repeat.set(1, repY);
      const b = asphalt.bumpMap.clone(); b.needsUpdate = true; b.repeat.set(1, repY);
      const r = asphalt.roughnessMap.clone(); r.needsUpdate = true; r.repeat.set(1, repY);
      const mat = new THREE.MeshStandardMaterial({
        map: m, bumpMap: b, bumpScale: 0.12, roughnessMap: r,
        roughness: 0.85, metalness: 0.08
      });
      this.roadMats.push(mat);
      return mat;
    };

    const makeSwMat = (repX, repY) => {
      const m = sw.map.clone(); m.needsUpdate = true; m.repeat.set(repX, repY);
      const b = sw.bumpMap.clone(); b.needsUpdate = true; b.repeat.set(repX, repY);
      return new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 0.1, roughness: 0.88 });
    };

    // 1. NON-OVERLAPPING Vertical Road & Sidewalk Segments (only between horizontal intersections!)
    for (let xi = 0; xi < WORLD.V_ROADS.length; xi++) {
      const rx = WORLD.V_ROADS[xi];
      for (let zi = 0; zi < WORLD.H_ROADS.length - 1; zi++) {
        const zStart = WORLD.H_ROADS[zi] + HR;
        const zEnd = WORLD.H_ROADS[zi + 1] - HR;
        const len = zEnd - zStart;
        const midZ = (zStart + zEnd) / 2;

        const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.ROAD_W, len), makeRoadMat(len / 24));
        rMesh.rotation.x = -Math.PI / 2;
        rMesh.position.set(rx, ROAD_Y, midZ);
        rMesh.receiveShadow = true;
        this.scene.add(rMesh);

        // Sidewalks strictly outside horizontal corridors (zero overlap!)
        const swStart = WORLD.H_ROADS[zi] + CORR;
        const swEnd = WORLD.H_ROADS[zi + 1] - CORR;
        const swLen = swEnd - swStart;
        const swMat = makeSwMat(1, swLen / 16);
        [-HR - SW / 2, HR + SW / 2].forEach(offX => {
          const strip = new THREE.Mesh(new THREE.PlaneGeometry(SW, swLen), swMat);
          strip.rotation.x = -Math.PI / 2;
          strip.position.set(rx + offX, SW_Y, (swStart + swEnd) / 2);
          strip.receiveShadow = true;
          this.scene.add(strip);
        });
      }
    }

    // 2. NON-OVERLAPPING Horizontal Road & Sidewalk Segments (only between vertical intersections!)
    for (let zi = 0; zi < WORLD.H_ROADS.length; zi++) {
      const rz = WORLD.H_ROADS[zi];
      for (let xi = 0; xi < WORLD.V_ROADS.length - 1; xi++) {
        const xStart = WORLD.V_ROADS[xi] + HR;
        const xEnd = WORLD.V_ROADS[xi + 1] - HR;
        const len = xEnd - xStart;
        const midX = (xStart + xEnd) / 2;

        // Skip flat road deck where the arched Starfish Causeway Bridge spans the canal (x: 166..262 on z=210)
        if (rz === 210 && WORLD.V_ROADS[xi] === 150 && WORLD.V_ROADS[xi + 1] === 280) {
          // Draw only the flat approaches before/after the bridge arch
          [[162, 166], [262, 268]].forEach(([a, b]) => {
            const al = b - a;
            const app = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.ROAD_W, al), makeRoadMat(al / 24));
            app.rotation.x = -Math.PI / 2; app.rotation.z = Math.PI / 2;
            app.position.set((a + b) / 2, ROAD_Y, rz);
            this.scene.add(app);
          });
          continue;
        }

        const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.ROAD_W, len), makeRoadMat(len / 24));
        rMesh.rotation.x = -Math.PI / 2;
        rMesh.rotation.z = Math.PI / 2;
        rMesh.position.set(midX, ROAD_Y, rz);
        rMesh.receiveShadow = true;
        this.scene.add(rMesh);

        // Sidewalks strictly outside vertical corridors (zero overlap!)
        const swStart = WORLD.V_ROADS[xi] + CORR;
        const swEnd = WORLD.V_ROADS[xi + 1] - CORR;
        const swLen = swEnd - swStart;
        const swMat = makeSwMat(swLen / 16, 1);
        [-HR - SW / 2, HR + SW / 2].forEach(offZ => {
          const strip = new THREE.Mesh(new THREE.PlaneGeometry(swLen, SW), swMat);
          strip.rotation.x = -Math.PI / 2;
          strip.position.set((swStart + swEnd) / 2, SW_Y, rz + offZ);
          strip.receiveShadow = true;
          this.scene.add(strip);
        });
      }
    }

    // 3. NON-OVERLAPPING Crosswalk Intersection Squares (exact 24x24 fit at y = ROAD_Y — ZERO Z-fighting!)
    const interMat = new THREE.MeshStandardMaterial({ map: interTex, roughness: 0.82, metalness: 0.08 });
    this.roadMats.push(interMat);
    const cornerSwMat = makeSwMat(1, 1);
    WORLD.V_ROADS.forEach(rx => {
      WORLD.H_ROADS.forEach(rz => {
        const pad = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.ROAD_W, WORLD.ROAD_W), interMat);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(rx, ROAD_Y, rz);
        pad.receiveShadow = true;
        this.scene.add(pad);

        // 4 neat sidewalk corner tiles around each intersection (zero overlap!)
        [[-HR - SW / 2, -HR - SW / 2], [HR + SW / 2, -HR - SW / 2], [-HR - SW / 2, HR + SW / 2], [HR + SW / 2, HR + SW / 2]].forEach(([cx, cz]) => {
          const tile = new THREE.Mesh(new THREE.PlaneGeometry(SW, SW), cornerSwMat);
          tile.rotation.x = -Math.PI / 2;
          tile.position.set(rx + cx, SW_Y, rz + cz);
          this.scene.add(tile);
        });
      });
    });

    // High-Poly Arched Causeway Bridge with Cable-Stayed Suspender Rods!
    const bridgeGeo = new THREE.BoxGeometry(96, 1.2, WORLD.ROAD_W + 4.5, 28, 1, 1);
    const pos = bridgeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getX(i) + 48) / 96;
      pos.setY(i, pos.getY(i) + Math.sin(u * Math.PI) * 3.8);
    }
    bridgeGeo.computeVertexNormals();
    const bridge = new THREE.Mesh(bridgeGeo, new THREE.MeshStandardMaterial({ color: '#393e54', roughness: 0.72, metalness: 0.15 }));
    bridge.position.set(214, -0.35, 210);
    bridge.receiveShadow = true;
    this.scene.add(bridge);

    const archMat = new THREE.MeshStandardMaterial({ color: '#00f0ff', emissive: '#00f0ff', emissiveIntensity: 1.5, metalness: 0.7, roughness: 0.2 });
    const cableMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
    this.neonMats.push(archMat);
    [-13.5, 13.5].forEach(zOff => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(42, 0.52, 12, 36, Math.PI), archMat);
      arch.position.set(214, 0.6, 210 + zOff);
      this.scene.add(arch);
      for (let k = -30; k <= 30; k += 10) {
        const hArch = Math.sqrt(Math.max(1, 42 * 42 - k * k));
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, hArch, 6), cableMat);
        cable.position.set(214 + k, 0.6 + hArch / 2, 210 + zOff);
        this.scene.add(cable);
      }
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

  // Tiered High-Poly Architectural Buildings (Podium + PBR Emissive Tower + Penthouse Crown + Spires + Art Deco Awnings!)
  _addBuilding(b) {
    this.buildings.push(b);
    const pbr = getBuildingPBR(b.wall, b.neon, b.style);
    const repX = Math.max(1, Math.round(b.w / 22));
    const repY = Math.max(1, Math.round(b.h / 24));
    const map = pbr.map.clone(); map.needsUpdate = true; map.repeat.set(repX, repY);
    const bump = pbr.bumpMap.clone(); bump.needsUpdate = true; bump.repeat.set(repX, repY);
    const emi = pbr.emissiveMap.clone(); emi.needsUpdate = true; emi.repeat.set(repX, repY);

    const wallMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap: bump,
      bumpScale: 0.22,
      emissive: '#ffffff',
      emissiveMap: emi,
      emissiveIntensity: 0.55,
      roughness: b.style === 'skyscraper' ? 0.18 : 0.62,
      metalness: b.style === 'skyscraper' ? 0.68 : 0.12
    });
    this.windowWallMats.push(wallMat);

    const roofMat = new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.78, metalness: 0.15 });
    const cx = b.x + b.w / 2;
    const cz = b.z + b.d / 2;

    // Main Building Shaft
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      [wallMat, wallMat, roofMat, roofMat, wallMat, wallMat]
    );
    shaft.position.set(cx, b.h / 2, cz);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    this.scene.add(shaft);

    // Street-Level Architectural Base Podium / Awning Rim
    const trimMat = new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.55, metalness: 0.35 });
    const podium = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.2, 1.0, b.d + 1.2), trimMat);
    podium.position.set(cx, 4.4, cz);
    this.scene.add(podium);

    // Rooftop Parapet Rim
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.9, 1.1, b.d + 0.9), trimMat);
    parapet.position.set(cx, b.h + 0.3, cz);
    this.scene.add(parapet);

    // Skyscraper Stepped Crown Tier + Spire Antenna OR Art Deco Penthouse!
    if (b.style === 'skyscraper') {
      const crownH = Math.max(6, b.h * 0.16);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.68, crownH, b.d * 0.68), [wallMat, wallMat, roofMat, roofMat, wallMat, wallMat]);
      crown.position.set(cx, b.h + crownH / 2, cz);
      this.scene.add(crown);
      // Metallic rooftop spire + glowing red aviation beacon
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.42, 14, 8), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.2 }));
      spire.position.set(cx, b.h + crownH + 7, cz);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), new THREE.MeshBasicMaterial({ color: '#ff2a55' }));
      beacon.position.set(cx, b.h + crownH + 14.2, cz);
      this.scene.add(spire, beacon);
    } else if (b.style === 'artdeco') {
      // Stepped Art Deco Ziggurat Crown + Rooftop Mechanical Unit
      const cap = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.58, 3.8, b.d * 0.58), roofMat);
      cap.position.set(cx, b.h + 1.9, cz);
      this.scene.add(cap);
    }

    // Glowing Emissive Neon Crown Strip
    if (b.neon) {
      const neonMat = new THREE.MeshStandardMaterial({ color: b.neon, emissive: b.neon, emissiveIntensity: 1.85, roughness: 0.2 });
      this.neonMats.push(neonMat);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.1, 0.85, b.d + 1.1), neonMat);
      trim.position.set(cx, b.h - 0.3, cz);
      this.scene.add(trim);
    }

    // Glowing Rooftop Marquee Sign for Iconic Landmarks
    if (b.label) {
      const signTex = getSignTexture(b.label, b.neon || '#00f0ff');
      const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
      const signY = b.style === 'skyscraper' ? b.h + Math.max(6, b.h * 0.16) + 4.4 : b.h + 5.8;
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(b.w * 0.94, 34), 6.8), signMat);
      sign.position.set(cx, signY, cz);
      this.scene.add(sign);
    }
  }

  _createCityBuildings() {
    const heroes = [
      { x: 176, z: -48, w: 46, d: 34, h: 28, wall: '#ff96c5', roof: '#342454', neon: '#ff2e97', label: 'OCEAN VIEW HOTEL', style: 'artdeco' },
      { x: 176, z: 4, w: 44, d: 36, h: 26, wall: '#7ee8fa', roof: '#223354', neon: '#00f0ff', label: 'MALIBU NEON', style: 'artdeco' },
      { x: 228, z: -48, w: 34, d: 34, h: 34, wall: '#ffc48c', roof: '#2f1f4d', neon: '#ffb830', label: 'VICE PALMS', style: 'artdeco' },
      { x: 176, z: -188, w: 28, d: 32, h: 24, wall: '#e8edf7', roof: '#2a344c', neon: '#ff4d6d', label: 'OCEAN VIEW HOSP', style: 'modern' },
      { x: -124, z: -186, w: 38, d: 34, h: 72, wall: '#3c527d', roof: '#1a2744', neon: '#00f0ff', label: 'LEONIDA TOWER', style: 'skyscraper' },
      { x: 24, z: -186, w: 44, d: 38, h: 88, wall: '#4d417a', roof: '#1d1e3d', neon: '#ff2e97', label: 'VICE PLAZA', style: 'skyscraper' },
      { x: 86, z: -186, w: 40, d: 36, h: 66, wall: '#3a6278', roof: '#1b2b40', neon: '#38ef7d', label: 'VICE RESERVE BANK', style: 'skyscraper' },
      { x: 24, z: -46, w: 44, d: 36, h: 60, wall: '#5e3d78', roof: '#231d3c', neon: '#ffb830', label: 'SUNSET MEDIA', style: 'skyscraper' },
      { x: -124, z: -280, w: 44, d: 36, h: 76, wall: '#44588a', roof: '#1b223d', neon: '#00f0ff', label: 'NORTH TOWER', style: 'skyscraper' },
      { x: 24, z: -280, w: 46, d: 36, h: 68, wall: '#5f4280', roof: '#231b3d', neon: '#ff2e97', label: 'VICE ARENA', style: 'skyscraper' },
      { x: 176, z: -278, w: 42, d: 34, h: 32, wall: '#ffa0cb', roof: '#34224f', neon: '#ff2e97', label: 'SUNSET RESORT', style: 'artdeco' },
      { x: 24, z: 96, w: 34, d: 28, h: 14, wall: '#f6ead7', roof: '#c45b47', neon: '#38ef7d', label: 'VERCETTI ESTATE', style: 'mansion' },
      { x: 96, z: 96, w: 32, d: 26, h: 13, wall: '#f8e6ce', roof: '#b84f40', neon: '#00f0ff', label: 'STARFISH VILLA', style: 'mansion' },
      { x: -124, z: 98, w: 34, d: 34, h: 24, wall: '#7896bf', roof: '#1d2d4a', neon: '#3a86ff', label: 'VCPD HQ', style: 'modern' },
      { x: -124, z: -46, w: 34, d: 32, h: 18, wall: '#e08b63', roof: '#2d243b', neon: '#ff2e97', label: 'CLUB 305', style: 'artdeco' },
      { x: -54, z: 16, w: 30, d: 24, h: 12, wall: '#48cae4', roof: '#1c2b3a', neon: '#00f0ff', label: "PAY 'N' SPRAY", style: 'garage' },
      { x: 234, z: -122, w: 28, d: 24, h: 12, wall: '#48cae4', roof: '#1c2b3a', neon: '#00f0ff', label: "PAY 'N' SPRAY", style: 'garage' },
      { x: -54, z: -122, w: 30, d: 24, h: 13, wall: '#d96b43', roof: '#2b1e1e', neon: '#ff6b35', label: 'AMMU-NATION', style: 'garage' }
    ];
    heroes.forEach(b => this._addBuilding(b));

    const margin = WORLD.HALF_ROAD + WORLD.SIDEWALK + 5;
    const pastelWalls = ['#f7a1c4', '#9be7f5', '#ffd399', '#c7b8ff', '#a8f0c6', '#f2e8d5'];
    const neonCols = ['#ff2e97', '#00f0ff', '#ffb830', '#9d4edd', '#38ef7d'];

    for (let xi = 0; xi < WORLD.V_ROADS.length - 1; xi++) {
      for (let zi = 0; zi < WORLD.H_ROADS.length - 1; zi++) {
        const bx1 = WORLD.V_ROADS[xi] + margin, bx2 = WORLD.V_ROADS[xi + 1] - margin;
        const bz1 = WORLD.H_ROADS[zi] + margin, bz2 = WORLD.H_ROADS[zi + 1] - margin;
        if (bx1 > 165 && bz1 > 80) continue;
        const cw = (bx2 - bx1) / 2, cd = (bz2 - bz1) / 2;
        for (let sc = 0; sc < 2; sc++) {
          for (let sr = 0; sr < 2; sr++) {
            const x = bx1 + sc * cw + 4, z = bz1 + sr * cd + 4;
            const w = cw - 10 - this._rand() * 4, d = cd - 10 - this._rand() * 4;
            if (w < 14 || d < 14 || this.isRawWater(x + w / 2, z + d / 2) || this._overlapsClearance(x, z, w, d)) continue;
            if (this.buildings.some(ob => x < ob.x + ob.w + 5 && x + w + 5 > ob.x && z < ob.z + ob.d + 5 && z + d + 5 > ob.z)) continue;
            const dist = this.getDistrict(x + w / 2, z + d / 2);
            let h = 16 + this._rand() * 20, wall = pastelWalls[Math.floor(this._rand() * pastelWalls.length)], roof = '#25213d', style = 'artdeco';
            let neon = this._rand() > 0.35 ? neonCols[Math.floor(this._rand() * neonCols.length)] : null;
            if (dist.name === 'DOWNTOWN VICE') { h = 38 + this._rand() * 38; wall = this._rand() > 0.5 ? '#3a4f7a' : '#4a3d6b'; roof = '#182238'; style = 'skyscraper'; }
            else if (dist.name === 'STARFISH ISLAND') { h = 10 + this._rand() * 6; wall = '#f5e7d0'; roof = '#b85343'; style = 'mansion'; }
            else if (dist.name === 'LEONIDA KEYS') { if (this._rand() > 0.5) continue; h = 9 + this._rand() * 6; wall = '#e8d7b7'; roof = '#4b6b5c'; style = 'mansion'; neon = null; }
            this._addBuilding({ x, z, w, d, h, wall, roof, neon, style, label: null });
          }
        }
      }
    }
  }

  // High-Poly Organic Curved Palm Tree (TubeGeometry Curved Trunk + Coconuts + 8 Drooping Multi-Segment Fronds!)
  _createPalmTree(x, z, scale = 1) {
    if (!this._palmBarkMat) {
      const bark = getPalmBarkPBR();
      bark.map.repeat.set(1, 6);
      bark.bumpMap.repeat.set(1, 6);
      this._palmBarkMat = new THREE.MeshStandardMaterial({ map: bark.map, bumpMap: bark.bumpMap, bumpScale: 0.25, roughness: 0.9 });
      this._palmLeafMat = new THREE.MeshStandardMaterial({ color: '#29b872', roughness: 0.62, side: THREE.DoubleSide });
      this._cocoMat = new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.8 });
    }
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const leanX = (this._rand() - 0.5) * 2.2 * scale;
    const leanZ = (this._rand() - 0.5) * 2.2 * scale;
    const topY = 10.2 * scale;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.45, topY * 0.45, leanZ * 0.45),
      new THREE.Vector3(leanX, topY, leanZ)
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.36 * scale, 8, false), this._palmBarkMat);
    trunk.castShadow = true;
    group.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(leanX, topY, leanZ);
    // 3 Coconuts under crown
    for (let c = 0; c < 3; c++) {
      const ang = (c / 3) * Math.PI * 2;
      const coco = new THREE.Mesh(new THREE.SphereGeometry(0.28 * scale, 8, 6), this._cocoMat);
      coco.position.set(Math.cos(ang) * 0.45 * scale, -0.35 * scale, Math.sin(ang) * 0.45 * scale);
      crown.add(coco);
    }
    // 8 Arched Drooping Tropical Fronds
    const frondGeo = getArchedFrondGeo();
    for (let i = 0; i < 8; i++) {
      const frond = new THREE.Mesh(frondGeo, this._palmLeafMat);
      frond.scale.setScalar(scale * (i % 2 === 0 ? 1.0 : 0.85));
      frond.rotation.y = (i / 8) * Math.PI * 2 + (this._rand() - 0.5) * 0.2;
      frond.rotation.z = i % 2 === 0 ? 0.14 : -0.12;
      crown.add(frond);
    }
    group.add(crown);
    this.scene.add(group);
    this.palmMeshes.push({ crown, phase: this._rand() * Math.PI * 2 });
  }

  // Iconic Pastel Miami Beach Lifeguard Tower!
  _createLifeguardTower(x, z, colorHex) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const woodMat = new THREE.MeshStandardMaterial({ color: '#e2d4be', roughness: 0.85 });
    const paintMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 });
    // 4 Stilts
    [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]].forEach(([sx, sz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.6, 8), woodMat);
      p.position.set(sx, 1.8, sz); g.add(p);
    });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.3, 4.6), woodMat);
    deck.position.y = 3.6;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.5, 3.2), paintMat);
    cabin.position.y = 4.95; cabin.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.4, 4), roofMat);
    roof.rotation.y = Math.PI / 4; roof.position.y = 6.9;
    g.add(deck, cabin, roof);
    this.scene.add(g);
  }

  _createPropsPalmsAndRamps() {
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
    for (let i = 0; i < 24; i++) {
      const px = -395 + this._rand() * 140, pz = -240 + this._rand() * 480;
      if (!this.isRawWater(px, pz) && !this.isOnSidewalk(px, pz) && !this.collidesBuildings(px, pz, 5)) {
        this._createPalmTree(px, pz, 0.95 + this._rand() * 0.35);
      }
    }

    // Pastel Miami Beach Lifeguard Towers along Ocean Beach!
    this._createLifeguardTower(332, -55, '#00d2ff');
    this._createLifeguardTower(332, 35, '#ff5fa2');
    this._createLifeguardTower(332, 185, '#ffb830');

    // Starfish Island Glossy Turquoise Swimming Pool + Marble Coping
    const coping = new THREE.Mesh(new THREE.BoxGeometry(26, 0.25, 14), new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.4 }));
    coping.position.set(76, 0.08, 134);
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.32, 12),
      new THREE.MeshPhysicalMaterial({ color: '#00f0ff', emissive: '#007799', emissiveIntensity: 0.75, roughness: 0.08, clearcoat: 1.0 })
    );
    pool.position.set(76, 0.1, 134);
    this.scene.add(coping, pool);

    // Beveled 3D Neon Stunt Ramps
    STUNT_RAMPS.forEach(r => {
      const shape = new THREE.Shape();
      shape.moveTo(-r.l / 2, 0); shape.lineTo(r.l / 2, 0); shape.lineTo(r.l / 2, r.h); shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: r.w, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 2 });
      geo.translate(0, 0, -r.w / 2);
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ff2e97', emissive: '#780b42', emissiveIntensity: 0.9, roughness: 0.35, metalness: 0.3 }));
      mesh.position.set(r.x, 0.05, r.z);
      mesh.rotation.y = Math.atan2(-r.dirZ, r.dirX);
      this.scene.add(mesh);
    });

    // Ground Helipads
    const padMat = new THREE.MeshStandardMaterial({ color: '#273245', roughness: 0.7 });
    const ringMat = new THREE.MeshStandardMaterial({ color: '#ffe082', emissive: '#ffe082', emissiveIntensity: 1.3 });
    [LANDMARKS.helipad1, LANDMARKS.helipad2].forEach(hp => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.5, 0.3, 28), padMat);
      disc.position.set(hp.x, 0.15, hp.z);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.36, 10, 32), ringMat);
      ring.rotation.x = Math.PI / 2; ring.position.set(hp.x, 0.36, hp.z);
      this.scene.add(disc, ring);
    });

    // High-Poly Curved Cobra-Head Neon Streetlamps & Fire Hydrants!
    const poleMat = new THREE.MeshStandardMaterial({ color: '#788499', metalness: 0.78, roughness: 0.25 });
    const hydMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.35, metalness: 0.25 });
    const lampCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 6.8, 0),
      new THREE.Vector3(-0.6, 7.9, 0),
      new THREE.Vector3(-2.1, 8.1, 0)
    ]);
    const lampGeo = new THREE.TubeGeometry(lampCurve, 12, 0.16, 8, false);

    WORLD.V_ROADS.forEach(rx => {
      for (let z = -180; z <= 180; z += 65) {
        const lx = rx + WORLD.HALF_ROAD + 2.2;
        if (!this.isOnRoadDeck(lx, z) && !this.isRawWater(lx, z)) {
          const g = new THREE.Group();
          g.position.set(lx, 0, z);
          const pole = new THREE.Mesh(lampGeo, poleMat);
          const bulbCol = rx === 280 ? '#ff2e97' : '#ffd88a';
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({ color: bulbCol }));
          bulb.position.set(-2.2, 7.95, 0);
          g.add(pole, bulb);
          this.scene.add(g);
          this.destructibles.push({ type: 'lamp', x: lx, z, mesh: g, broken: false });
        }
        const hx = rx - WORLD.HALF_ROAD - 2.2;
        if (!this.isOnRoadDeck(hx, z + 30) && !this.isRawWater(hx, z + 30)) {
          const hg = new THREE.Group();
          hg.position.set(hx, 0, z + 30);
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 1.15, 10), hydMat);
          body.position.y = 0.58;
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), hydMat);
          cap.position.y = 1.16;
          hg.add(body, cap);
          this.scene.add(hg);
          this.destructibles.push({ type: 'hydrant', x: hx, z: z + 30, mesh: hg, broken: false, sprayTimer: 0 });
        }
      }
    });

    // Multi-Segment Beach Umbrellas
    const umbCols = ['#ff2e97', '#00f0ff', '#ffb830', '#38ef7d'];
    for (let z = -200; z <= 200; z += 38) {
      if (Math.abs(z - 114) < 22 || Math.abs(z + 135) < 22) continue;
      const ux = 324 + (this._rand() - 0.5) * 10;
      const g = new THREE.Group();
      g.position.set(ux, 0, z);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.2, 8), poleMat);
      stick.position.y = 1.6;
      const top = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.0, 14), new THREE.MeshStandardMaterial({ color: umbCols[Math.floor(this._rand() * umbCols.length)], roughness: 0.65 }));
      top.position.y = 3.2;
      g.add(stick, top);
      this.scene.add(g);
      this.destructibles.push({ type: 'umbrella', x: ux, z, mesh: g, broken: false });
    }
  }

  _createBeacons() {
    const addRing = (x, z, color, radius = 5.5) => {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.7, radius, 32), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.25, z);
      const colMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.45, radius * 0.65, 16, 18, 1, true),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
      );
      colMesh.position.set(x, 8.2, z);
      this.scene.add(ring, colMesh);
      this.beacons.push({ ring, colMesh });
    };

    ['payNSpray1', 'payNSpray2', 'ammuNation', 'safehouse', 'customs'].forEach(k => addRing(LANDMARKS[k].x, LANDMARKS[k].z, LANDMARKS[k].color, 6.2));
    STORES.forEach(st => addRing(st.x, st.z, '#fbbf24', 4.4));
    PROPERTIES.forEach(pr => addRing(pr.x, pr.z, '#a855f7', 5.2));

    this.missionBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 4.2, 95, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: '#ffd700', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
    );
    this.missionRing = new THREE.Mesh(new THREE.RingGeometry(5.5, 7.2, 32), new THREE.MeshBasicMaterial({ color: '#ffd700', side: THREE.DoubleSide }));
    this.missionRing.rotation.x = -Math.PI / 2;
    this.scene.add(this.missionBeam, this.missionRing);
  }

  updateVisuals(t, timeOfDay, rainAmt, focusX, focusZ, missionTarget) {
    // 1. Animate 84x84 Ocean Waves (max crest = -1.35 + 0.38 = -0.97m — strictly below all land!) & Shoreline Surf Foam!
    const pos = this.oceanGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vz = pos.getZ(i);
      pos.setY(i, Math.sin(vx * 0.038 + t * 2.0) * 0.22 + Math.cos(vz * 0.044 + t * 1.5) * 0.16);
    }
    pos.needsUpdate = true;
    if (this.foamMesh) this.foamMesh.position.x = 352.0 + Math.sin(t * 1.8) * 1.2;

    // 2. Dynamic Wet-Asphalt Mirror Reflections during Tropical Rain / Storm!
    const targetRough = 0.85 - rainAmt * 0.68;
    const targetMetal = 0.08 + rainAmt * 0.42;
    for (let i = 0; i < this.roadMats.length; i++) {
      this.roadMats[i].roughness = targetRough;
      this.roadMats[i].metalness = targetMetal;
    }

    // 3. Sway Curved Palm Crowns
    const wind = 1 + rainAmt * 1.8;
    for (let i = 0; i < this.palmMeshes.length; i++) {
      const pm = this.palmMeshes[i];
      pm.crown.rotation.z = Math.sin(t * 1.8 * wind + pm.phase) * 0.085 * wind;
    }

    // 4. Shadow Light & Dynamic Skybox
    this.sunLight.position.set(focusX + 110, 120, focusZ - 80);
    this.sunLight.target.position.set(focusX, 0, focusZ);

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
    this.scene.fog.density = 0.0013 + rainAmt * 0.0014 + night * 0.00045;

    this.sunLight.intensity = Math.max(0.55, (1.85 - night * 1.15) * (1 - rainAmt * 0.35));
    this.sunLight.color.set('#ffffff').lerp(new THREE.Color('#ff9d5c'), sunset).lerp(new THREE.Color('#8cb4ff'), night);
    this.hemiLight.intensity = Math.max(0.75, 1.2 - night * 0.4);
    if (this.playerGlow) {
      this.playerGlow.position.set(focusX, 14, focusZ);
      this.playerGlow.intensity = 0.45 + night * 2.1 + rainAmt * 0.5;
    }
    this.sunMesh.visible = night < 0.7 && rainAmt < 0.7;
    this.sunMesh.position.y = 40 + (1 - night) * 140;

    // Ramp Emissive Window & Neon Glow at Sunset & Midnight!
    const winGlow = 0.18 + sunset * 0.45 + night * 0.95;
    for (let i = 0; i < this.windowWallMats.length; i++) this.windowWallMats[i].emissiveIntensity = winGlow;
    const neonBoost = 1.15 + night * 1.45;
    for (let i = 0; i < this.neonMats.length; i++) this.neonMats[i].emissiveIntensity = neonBoost;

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
