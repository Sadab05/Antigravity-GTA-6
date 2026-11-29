// Full 3D GTA VI Engine — Three.js + UnrealBloomPass, Chase/Hood/Cinematic Cams, 6-Speed Drift, Sniper/C4/RPG, Partner AI, Emergency AI, Heist Board, Vice Auto Customs, Photo Mode, Save/Load & Gamepad
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { AudioEngine3D } from './audio3d.js';
import { createViceEnvironmentMap } from './textures3d.js';
import { ViceWorld3D, WORLD, LANDMARKS, STORES, PROPERTIES, STUNT_RAMPS } from './world3d.js';
import { createVehicle3D, updateVehiclePhysics3D } from './vehicles3d.js';
import { WEAPONS, createProtagonist3D, createPed3D, animateCharacter3D, createPoliceHeli3D } from './characters3d.js';
import { getMission3D, spawnRandomWorldEvent } from './missions3d.js';
import { drawMinimap3D, drawFullMap3D } from './minimap3d.js';

const SAVE_KEY = 'gta6_3d_vice_save_v1';
const WEATHERS = ['clear', 'rain', 'storm'];
const CAM_MODES = ['chase', 'hood', 'cinematic'];

// DOM Elements
const webglRoot = document.getElementById('webglRoot');
const sniperScope = document.getElementById('sniperScope');
const crosshair = document.getElementById('crosshair');
const hitMarker = document.getElementById('hitMarker');
const splashScreen = document.getElementById('splashScreen');
const continueBtn = document.getElementById('continueBtn');
const hud = document.getElementById('hud');
const minimapCanvas = document.getElementById('minimapCanvas');
const fullMapCanvas = document.getElementById('fullMapCanvas');

const missionTagEl = document.getElementById('missionTag');
const missionTitleEl = document.getElementById('missionTitle');
const missionObjEl = document.getElementById('missionObjective');
const missionProgWrap = document.getElementById('missionProgressWrap');
const missionProgFill = document.getElementById('missionProgressFill');
const partnerBtn = document.getElementById('partnerBtn');
const c4Pill = document.getElementById('c4Pill');
const gamepadPill = document.getElementById('gamepadPill');

const centerBanner = document.getElementById('centerBanner');
const bannerTitle = document.getElementById('bannerTitle');
const bannerSub = document.getElementById('bannerSub');
const charBadge = document.getElementById('charBadge');
const charBadgeName = document.getElementById('charBadgeName');
const camPill = document.getElementById('camPill');
const weatherPill = document.getElementById('weatherPill');
const clockDisplay = document.getElementById('clockDisplay');
const wantedStarsEl = document.getElementById('wantedStars');
const starNodes = wantedStarsEl.querySelectorAll('.star');
const cashDisplay = document.getElementById('cashDisplay');
const weaponNameEl = document.getElementById('weaponName');
const weaponAmmoEl = document.getElementById('weaponAmmo');
const weaponSlotBtns = document.querySelectorAll('.w-slot');

const districtLabel = document.getElementById('districtLabel');
const healthFill = document.getElementById('healthFill');
const armorFill = document.getElementById('armorFill');
const focusFill = document.getElementById('focusFill');
const nitroFill = document.getElementById('nitroFill');
const dialogueBox = document.getElementById('dialogueBox');
const dialogueSpeaker = document.getElementById('dialogueSpeaker');
const dialogueText = document.getElementById('dialogueText');
const interactPrompt = document.getElementById('interactPrompt');

const vehicleHud = document.getElementById('vehicleHud');
const vehicleNameEl = document.getElementById('vehicleName');
const radioNameEl = document.getElementById('radioName');
const gearBadge = document.getElementById('gearBadge');
const speedValueEl = document.getElementById('speedValue');
const speedUnitEl = document.getElementById('speedUnit');
const vehHpFill = document.getElementById('vehHpFill');
const rpmFill = document.getElementById('rpmFill');

const vicePhone = document.getElementById('vicePhone');
const phoneBank = document.getElementById('phoneBank');
const phonePropLabel = document.getElementById('phonePropLabel');
const phoneWeatherLabel = document.getElementById('phoneWeatherLabel');
const weaponWheel = document.getElementById('weaponWheel');
const wheelSelectedName = document.getElementById('wheelSelectedName');
const wheelItems = weaponWheel.querySelectorAll('.wheel-item');
const toastStack = document.getElementById('toastStack');

const photoBar = document.getElementById('photoBar');
const heistModal = document.getElementById('heistModal');
const customsModal = document.getElementById('customsModal');
const customsLabel = document.getElementById('customsLabel');
const mapModal = document.getElementById('mapModal');
const pauseModal = document.getElementById('pauseModal');
const statsSummary = document.getElementById('statsSummary');
const statusOverlay = document.getElementById('statusOverlay');
const statusText = document.getElementById('statusText');
const statusSub = document.getElementById('statusSub');

// Mobile Touch Controls DOM
const mobileControls = document.getElementById('mobileControls');
const touchToggleBtn = document.getElementById('touchToggleBtn');
const touchStickZone = document.getElementById('touchStickZone');
const touchStickKnob = document.getElementById('touchStickKnob');
const touchFootBtns = document.getElementById('touchFootBtns');
const touchDriveBtns = document.getElementById('touchDriveBtns');
const mEnterBtn = document.getElementById('mEnterBtn');
const mC4Btn = document.getElementById('mC4Btn');
const mFocusBtn = document.getElementById('mFocusBtn');
const mScopeBtn = document.getElementById('mScopeBtn');

const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth <= 900;

// Initialize Three.js WebGL + Neon Bloom Composer (Optimized for Mobile GPUs + Crisp Depth Precision!)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.6, 1800);
const renderer = new THREE.WebGLRenderer({ antialias: !isTouchDevice, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.25 : 1.75));
renderer.shadowMap.enabled = !isTouchDevice;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.14;
webglRoot.appendChild(renderer.domElement);

// Real-time PMREM Sunset & Neon Sky Environment Map for Clearcoat Cars, Glass Towers & Ocean Reflections!
const viceEnvMap = createViceEnvironmentMap(renderer);
scene.environment = viceEnvMap;
let ultraGraphics = !isTouchDevice;

const qualityBtn = document.getElementById('qualityBtn');
function applyGraphicsPreset(isUltra) {
  ultraGraphics = isUltra;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isUltra ? 1.75 : 1.15));
  renderer.shadowMap.enabled = isUltra;
  scene.environment = isUltra ? viceEnvMap : null;
  if (qualityBtn) qualityBtn.textContent = isUltra ? '✨ GFX: ULTRA' : '⚡ GFX: BALANCED';
}
applyGraphicsPreset(!isTouchDevice);
if (qualityBtn) {
  qualityBtn.addEventListener('click', () => {
    applyGraphicsPreset(!ultraGraphics);
    toast(ultraGraphics ? 'Graphics: ULTRA PBR Reflections & Shadows!' : 'Graphics: BALANCED (Mobile Boost)', 'gold');
  });
}

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.42, 0.55, 0.84);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// 3D Rain Particle Field (falls around camera during Rain/Storm)
const RAIN_COUNT = 900;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(RAIN_COUNT * 3);
for (let i = 0; i < RAIN_COUNT; i++) {
  rainPos[i * 3] = (Math.random() - 0.5) * 90;
  rainPos[i * 3 + 1] = Math.random() * 45;
  rainPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
}
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainPoints = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: '#a8e4ff', size: 0.35, transparent: true, opacity: 0.65 }));
rainPoints.visible = false;
scene.add(rainPoints);

// Shared 3D Particle Pool (Explosions, Smoke, Sparks, Water Wake)
const particles = [];
const pGeo = new THREE.SphereGeometry(0.45, 6, 6);
function spawnParticle(x, y, z, color, life = 0.45, size = 1.0) {
  if (particles.length > 160) return;
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
  const mesh = new THREE.Mesh(pGeo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(size);
  scene.add(mesh);
  particles.push({
    mesh,
    vx: (Math.random() - 0.5) * 9,
    vy: 2 + Math.random() * 6,
    vz: (Math.random() - 0.5) * 9,
    life,
    maxLife: life,
    baseScale: size
  });
}

// Game State Object
const audio = new AudioEngine3D();
const world = new ViceWorld3D(scene);
const keys = Object.create(null);
const mouse = { down: false, rightDown: false, dx: 0, dy: 0, dragging: false };
const padPrev = {};
const touch = {
  enabled: isTouchDevice,
  moveX: 0,
  moveY: 0,
  gas: false,
  brake: false,
  nitro: false,
  fire: false,
  scoping: false,
  stickId: null,
  stickCx: 0,
  stickCy: 0,
  lookId: null,
  lookX: 0,
  lookY: 0
};

function setTouchMode(on) {
  touch.enabled = on;
  document.body.classList.toggle('touch-active', on);
  mobileControls.classList.toggle('hidden', !on);
}
setTouchMode(isTouchDevice);

const g = {
  scene,
  world,
  audio,
  spawnParticle,
  mode: 'splash', // 'splash'|'playing'|'paused'|'map'|'customs'|'heist'|'photo'|'wasted'
  elapsed: 0,
  timeOfDay: 18.25, // Iconic Miami Pink/Gold Sunset!
  weather: 'clear',
  weatherTimer: 100,
  lightningTimer: 8,
  camModeIdx: 0,
  camOrbitYaw: 0,
  camOrbitPitch: 0.0,
  camShake: 0,
  photoPos: new THREE.Vector3(),
  photoYaw: 0,
  photoPitch: 0.2,
  wheelOpen: false,
  phoneOpen: false,
  focusActive: false,
  partnerFollow: true,
  cash: 2500,
  wanted: 0,
  wantedSightTimer: 0,
  roadblockCooldown: 0,
  eventTimer: 45,
  worldEvent: null,
  heistApproach: null,
  storeRobProgress: 0,
  robbingStoreId: null,
  characters: [],
  activeCharIdx: 0,
  player: null,
  vehicles: [],
  peds: [],
  bullets: [],
  c4Bombs: [],
  spikeStrips: [],
  helicopter: null,
  personalCarConfig: { type: 'cheetah', color: '#ff2e97', accent: '#00f0ff', turbo: false, armored: false, bulletproofTires: false, spoiler: true, underglow: '#ff2e97' },
  missionIndex: 0,
  currentMission: null,
  missionStage: 0,
  missionProgress: 0,
  missionTarget: null,
  customWaypoint: null,
  lastDistrict: '',
  bannerTimer: 0,
  dialogueTimer: 0,
  hitMarkerTimer: 0,
  landmarkCooldown: 0,
  autoSaveTimer: 22,
  skills: { driving: 1, shooting: 1, flying: 1, xpDrive: 0, xpShoot: 0, xpFly: 0 },
  stats: { missionsDone: 0, carsStolen: 0, stuntsDone: 0, copsEvaded: 0, takedowns: 0, storesRobbed: 0 },
  toast,
  banner,
  showDialogue,
  setWanted,
  clearMissionTag,
  openHeistBoard
};

function toast(msg, style) {
  const el = document.createElement('div');
  el.className = 'toast' + (style ? ' ' + style : '');
  el.textContent = msg;
  toastStack.appendChild(el);
  while (toastStack.children.length > 4) toastStack.removeChild(toastStack.firstChild);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 4200);
}

function banner(title, sub, dur = 2.6) {
  bannerTitle.textContent = title;
  bannerSub.textContent = sub || '';
  centerBanner.classList.remove('hidden');
  g.bannerTimer = dur;
}

function showDialogue(speaker, text) {
  dialogueSpeaker.textContent = speaker + ':';
  dialogueSpeaker.className = 'dialogue-speaker ' + (speaker === 'JASON' ? 'jason' : 'lucia');
  dialogueText.textContent = text;
  dialogueBox.classList.remove('hidden');
  g.dialogueTimer = 6.2;
}

function clearMissionTag(tag) {
  for (let i = g.vehicles.length - 1; i >= 0; i--) {
    if (g.vehicles[i].missionTag === tag) { scene.remove(g.vehicles[i].mesh); g.vehicles.splice(i, 1); }
  }
  for (let i = g.peds.length - 1; i >= 0; i--) {
    if (g.peds[i].missionTag === tag) { scene.remove(g.peds[i].mesh); g.peds.splice(i, 1); }
  }
}

function openHeistBoard() {
  releasePointerLock();
  g.mode = 'heist';
  heistModal.classList.remove('hidden');
}

function setWanted(stars) {
  const clamped = Math.max(0, Math.min(5, Math.floor(stars)));
  if (clamped > g.wanted) {
    g.wantedSightTimer = 14;
    audio.playPoliceScanner();
  } else if (clamped === 0 && g.wanted > 0) {
    g.stats.copsEvaded++;
    if (g.helicopter) { scene.remove(g.helicopter.mesh); g.helicopter = null; }
    g.spikeStrips.forEach(s => scene.remove(s.mesh));
    g.spikeStrips.length = 0;
    g.vehicles.forEach(v => { if (v.isPolice) v.sirenOn = false; });
  }
  g.wanted = clamped;
  if (clamped >= 5 && !g.helicopter) {
    g.helicopter = createPoliceHeli3D(scene, g.player.x + 80, g.player.z - 60);
    toast('5-STAR LOCKDOWN! Armed VCPD 3D Helicopter overhead!', 'pink');
  }
}

function setWeather(w, announce) {
  g.weather = w;
  g.weatherTimer = 95 + Math.random() * 55;
  rainPoints.visible = w !== 'clear';
  const map = { clear: '☀ CLEAR', rain: '🌧 RAIN', storm: '⛈ STORM' };
  weatherPill.textContent = map[w];
  phoneWeatherLabel.textContent = 'Weather: ' + w.toUpperCase();
  if (announce) banner({ clear: 'VICE SUNSHINE', rain: 'TROPICAL RAIN', storm: 'MIAMI THUNDERSTORM' }[w], 'WEATHER', 2.0);
}

// Save / Load (`localStorage`)
function saveGame(silent) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      cash: Math.floor(g.cash),
      missionIndex: g.missionIndex,
      timeOfDay: g.timeOfDay,
      weather: g.weather,
      activeCharIdx: g.activeCharIdx,
      ammo: g.player ? g.player.ammo : [999, 999, 180, 36, 16, 6, 6],
      personalCarConfig: g.personalCarConfig,
      ownedProperties: PROPERTIES.filter(p => p.owned).map(p => p.id),
      doneStunts: STUNT_RAMPS.filter(s => s.done).map(s => s.id),
      skills: g.skills,
      stats: g.stats
    }));
    if (!silent) toast('3D Vice City progress saved!', 'gold');
  } catch {}
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    g.cash = typeof d.cash === 'number' ? d.cash : 2500;
    g.timeOfDay = typeof d.timeOfDay === 'number' ? d.timeOfDay : 18.25;
    if (d.personalCarConfig) g.personalCarConfig = { ...g.personalCarConfig, ...d.personalCarConfig };
    if (Array.isArray(d.ownedProperties)) PROPERTIES.forEach(p => { p.owned = d.ownedProperties.includes(p.id); });
    if (Array.isArray(d.doneStunts)) STUNT_RAMPS.forEach(s => { s.done = d.doneStunts.includes(s.id); });
    if (d.skills) g.skills = { ...g.skills, ...d.skills };
    if (d.stats) g.stats = { ...g.stats, ...d.stats };
    initWorldEntities(d.activeCharIdx === 1 ? 'jason' : 'lucia', d.missionIndex || 0);
    if (Array.isArray(d.ammo)) g.player.ammo = d.ammo.slice(0, 7);
    setWeather(WEATHERS.includes(d.weather) ? d.weather : 'clear', false);
    updateWeaponHud();
    return true;
  } catch { return false; }
}

function resetEntities() {
  g.vehicles.forEach(v => scene.remove(v.mesh));
  g.peds.forEach(p => scene.remove(p.mesh));
  g.characters.forEach(c => scene.remove(c.mesh));
  g.bullets.forEach(b => scene.remove(b.mesh));
  g.c4Bombs.forEach(c => scene.remove(c.mesh));
  g.spikeStrips.forEach(s => scene.remove(s.mesh));
  if (g.helicopter) scene.remove(g.helicopter.mesh);
  g.vehicles = []; g.peds = []; g.characters = []; g.bullets = []; g.c4Bombs = []; g.spikeStrips = []; g.helicopter = null;
}

function initWorldEntities(startChar, startMissionIdx) {
  resetEntities();
  g.characters = [
    createProtagonist3D(scene, 'lucia', 'LUCIA', 268, 56, '#ff2e97', '#ff2e97'),
    createProtagonist3D(scene, 'jason', 'JASON', 263, 58, '#00b4d8', '#00f0ff')
  ];
  g.activeCharIdx = startChar === 'jason' ? 1 : 0;
  g.player = g.characters[g.activeCharIdx];

  // Signature 3D Vice City Fleet!
  g.vehicles.push(createVehicle3D(scene, 'cheetah', 286, 54, Math.PI, { color: '#ff2e97', accent: '#00f0ff', underglow: '#ff2e97', spoiler: true }));
  g.vehicles.push(createVehicle3D(scene, 'banshee', 274, -20, 0, { color: '#00f0ff', accent: '#ffffff', underglow: '#00f0ff' }));
  g.vehicles.push(createVehicle3D(scene, 'sabre', 66, 114, Math.PI / 2, { color: '#ffb830', accent: '#1b1026' }));
  g.vehicles.push(createVehicle3D(scene, 'bike', 290, 82, Math.PI, { color: '#a855f7', accent: '#00f0ff' }));
  g.vehicles.push(createVehicle3D(scene, 'police', -60, 142, Math.PI / 2));
  // Boats & Jet Skis on Atlantic Ocean & Vice Port Marina
  g.vehicles.push(createVehicle3D(scene, 'boat', 392, 114, Math.PI / 2, { color: '#ffffff', accent: '#ff2e97' }));
  g.vehicles.push(createVehicle3D(scene, 'boat', 16, 278, -Math.PI / 2, { color: '#ffffff', accent: '#00f0ff' }));
  g.vehicles.push(createVehicle3D(scene, 'jetski', 356, 48, 0, { color: '#00f0ff', accent: '#ff2e97' }));
  g.vehicles.push(createVehicle3D(scene, 'jetski', 356, -40, 0, { color: '#ffb830', accent: '#ff2e97' }));
  // Flyable 3D Vice Maverick Helicopters on Beach & Downtown Helipads!
  g.vehicles.push(createVehicle3D(scene, 'maverick', LANDMARKS.helipad1.x, LANDMARKS.helipad1.z, Math.PI));
  g.vehicles.push(createVehicle3D(scene, 'maverick', LANDMARKS.helipad2.x, LANDMARKS.helipad2.z, 0));

  for (let i = 0; i < 20; i++) spawnTrafficVehicle();
  for (let i = 0; i < 30; i++) spawnAmbientPed();

  startMission(startMissionIdx || 0);
  updateCharHud();
  updateWeaponHud();
  updatePhoneHud();
}

function startMission(idx) {
  g.missionIndex = idx;
  g.currentMission = getMission3D(idx);
  if (g.currentMission.init) g.currentMission.init(g);
  missionTagEl.textContent = g.currentMission.tag;
  missionTitleEl.textContent = g.currentMission.title;
}

function spawnTrafficVehicle() {
  const types = ['taxi', 'suv', 'banshee', 'sabre', 'cheetah', 'bike', 'taxi', 'suv'];
  const type = types[Math.floor(Math.random() * types.length)];
  const horiz = Math.random() > 0.5;
  let x, z, yaw;
  if (horiz) {
    const rz = WORLD.H_ROADS[Math.floor(Math.random() * WORLD.H_ROADS.length)];
    const dir = Math.random() > 0.5 ? 1 : -1;
    x = -260 + Math.random() * 500;
    z = rz + (dir > 0 ? 5.5 : -5.5);
    yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  } else {
    const rx = WORLD.V_ROADS[Math.floor(Math.random() * WORLD.V_ROADS.length)];
    const dir = Math.random() > 0.5 ? 1 : -1;
    x = rx + (dir > 0 ? -5.5 : 5.5);
    z = -185 + Math.random() * 370;
    yaw = dir > 0 ? 0 : Math.PI;
  }
  if (g.player && Math.hypot(x - g.player.x, z - g.player.z) < 55) return;
  if (g.vehicles.some(v => Math.hypot(x - v.x, z - v.z) < 18)) return;
  const pal = ['#ff4d8d', '#38bdf8', '#fbbf24', '#a78bfa', '#34d399', '#f8fafc', '#fb7185'];
  g.vehicles.push(createVehicle3D(scene, type, x, z, yaw, { driver: 'traffic', color: type === 'taxi' ? '#facc15' : pal[Math.floor(Math.random() * pal.length)] }));
}

function spawnAmbientPed() {
  let x, z;
  if (Math.random() < 0.25) {
    x = 304 + Math.random() * 32; z = -200 + Math.random() * 400;
  } else {
    const rx = WORLD.V_ROADS[Math.floor(Math.random() * WORLD.V_ROADS.length)];
    x = rx + (Math.random() > 0.5 ? 1 : -1) * (WORLD.HALF_ROAD + 2.4);
    z = -195 + Math.random() * 390;
  }
  if (world.isWater(x, z) || world.collidesBuildings(x, z, 2)) return;
  g.peds.push(createPed3D(scene, x, z));
}

function spawnPoliceUnit() {
  const p = g.player;
  const rx = WORLD.V_ROADS[Math.floor(Math.random() * WORLD.V_ROADS.length)];
  const z = Math.max(-195, Math.min(195, p.z + (Math.random() > 0.5 ? 1 : -1) * 115));
  if (Math.hypot(rx - p.x, z - p.z) < 55) return;
  const t = g.wanted >= 4 && Math.random() > 0.45 ? 'swat' : 'police';
  g.vehicles.push(createVehicle3D(scene, t, rx, z, Math.atan2(p.x - rx, p.z - z), { driver: 'police', sirenOn: true }));
}

// Emergency Response AI: Dispatch Vice Fire Engine or Ambulance after explosions/shootouts!
function dispatchEmergency(type, targetX, targetZ) {
  if (g.vehicles.filter(v => v.isEmergency && !v.destroyed).length >= 2) return;
  const rx = WORLD.V_ROADS.reduce((best, r) => Math.abs(r - targetX) < Math.abs(best - targetX) ? r : best, WORLD.V_ROADS[0]);
  const sz = Math.max(-195, Math.min(195, targetZ + (targetZ > 0 ? -110 : 110)));
  const v = createVehicle3D(scene, type, rx, sz, Math.atan2(targetX - rx, targetZ - sz), { driver: 'emergency', sirenOn: true });
  v.emergencyTarget = { x: targetX, z: targetZ };
  g.vehicles.push(v);
}

function deploySpikeStrip() {
  const p = g.player;
  if (!p.vehicle || p.vehicle.isBoat || p.vehicle.isHeli) return;
  const ax = p.x + Math.sin(p.vehicle.yaw) * 85;
  const az = p.z + Math.cos(p.vehicle.yaw) * 85;
  const rx = WORLD.V_ROADS.reduce((b, r) => Math.abs(r - ax) < Math.abs(b - ax) ? r : b, WORLD.V_ROADS[0]);
  if (Math.hypot(rx - p.x, az - p.z) < 42) return;
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.25, 1.2),
    new THREE.MeshStandardMaterial({ color: '#ff3b5c', emissive: '#660018', metalness: 0.8 })
  );
  mesh.position.set(rx, 0.2, Math.max(-195, Math.min(195, az)));
  scene.add(mesh);
  g.spikeStrips.push({ x: rx, z: mesh.position.z, life: 45, mesh });
  toast('VCPD deployed a 3D SPIKE STRIP roadblock ahead!', 'pink');
}

function createExplosion3D(x, y, z, radius, damage) {
  audio.playExplosion();
  g.camShake = Math.min(2.2, g.camShake + 1.5);
  for (let i = 0; i < 24; i++) {
    const cols = ['#fff59d', '#ffca28', '#ff5722', '#ff2e97', '#333'];
    spawnParticle(x + (Math.random() - 0.5) * 4, y + 1 + Math.random() * 2, z + (Math.random() - 0.5) * 4, cols[i % cols.length], 0.55 + Math.random() * 0.4, 1.8 + Math.random() * 1.4);
  }
  g.vehicles.forEach(v => {
    if (v.destroyed) return;
    const d = Math.hypot(v.x - x, v.z - z);
    if (d < radius) {
      const f = 1 - d / radius;
      v.hp -= damage * f;
      const ang = Math.atan2(v.x - x, v.z - z);
      v.vx += Math.sin(ang) * 28 * f; v.vz += Math.cos(ang) * 28 * f; v.vy += 9 * f; v.airborne = true;
      if (v.hp <= 0) destroyVehicle(v);
    }
  });
  g.peds.forEach(pe => {
    if (pe.dead) return;
    const d = Math.hypot(pe.x - x, pe.z - z);
    if (d < radius) { pe.hp -= damage * (1 - d / radius); if (pe.hp <= 0) killPed(pe); }
  });
  const pd = Math.hypot(g.player.x - x, g.player.z - z);
  if (pd < radius) damagePlayer(damage * 0.45 * (1 - pd / radius));
  if (g.wanted < 2) setWanted(g.wanted + 1);
  dispatchEmergency('firetruck', x, z);
}

function destroyVehicle(v) {
  if (v.destroyed) return;
  v.destroyed = true; v.hp = 0; v.sirenOn = false; v.driver = null; v.despawnTimer = 18;
  v.primaryMat.color.set('#222024');
  g.characters.forEach(ch => {
    if (ch.vehicle === v) { ch.vehicle = null; ch.mesh.visible = true; ch.x = v.x + 4; damagePlayer(45); }
    if (ch.passengerIn === v) { ch.passengerIn = null; ch.mesh.visible = true; ch.x = v.x - 4; }
  });
  if (g.worldEvent && g.worldEvent.type === 'convoy' && g.worldEvent.entity === v) {
    g.cash += g.worldEvent.reward; audio.playCash();
    banner('CONVOY LOOTED!', `+$${g.worldEvent.reward.toLocaleString()}`, 2.4);
    g.worldEvent = null;
  }
  createExplosion3D(v.x, v.y, v.z, 20, 140);
}

function killPed(pe) {
  if (pe.dead) return;
  pe.dead = true; pe.deathTimer = 14;
  g.stats.takedowns++;
  g.skills.xpShoot += 15;
  if (g.skills.xpShoot >= 100) { g.skills.xpShoot = 0; g.skills.shooting++; toast(`Shooting Skill Level ${g.skills.shooting}!`, 'gold'); }
  g.cash += pe.role === 'enemy' ? 280 : pe.role === 'police' ? 160 : 75;
  audio.playCash();
  if (pe.role === 'police') setWanted(Math.min(5, g.wanted + 1));
  else if (pe.role === 'civilian') { setWanted(Math.max(g.wanted, 1)); dispatchEmergency('ambulance', pe.x, pe.z); }
}

function damagePlayer(amount) {
  const p = g.player;
  if (p.invulnTimer > 0 || g.mode !== 'playing') return;
  let rem = amount;
  if (p.armor > 0) { const ab = Math.min(p.armor, rem * 0.7); p.armor -= ab; rem -= ab; }
  p.hp -= rem;
  g.camShake = Math.min(1.6, g.camShake + 0.45);
  if (p.hp <= 0) triggerWasted();
}

function triggerWasted() {
  if (g.mode === 'wasted') return;
  g.mode = 'wasted';
  audio.playWasted(); audio.setRadioActive(false);
  statusOverlay.classList.remove('hidden', 'mission-passed');
  statusText.textContent = 'WASTED';
  statusSub.textContent = 'Ocean View Hospital patched you up (-$250)';
  g.cash = Math.max(0, g.cash - 250);
  setTimeout(() => {
    const p = g.player;
    if (p.vehicle) { p.vehicle.driver = null; p.vehicle = null; }
    g.characters.forEach(c => { c.passengerIn = null; c.mesh.visible = true; });
    p.x = LANDMARKS.hospital.x; p.z = LANDMARKS.hospital.z + 10;
    p.hp = 100; p.armor = 50; p.invulnTimer = 2.5;
    setWanted(0);
    statusOverlay.classList.add('hidden');
    g.mode = 'playing';
    vehicleHud.classList.add('hidden');
  }, 2800);
}

// Firing Weapons: Fists, Pistol, SMG, Shotgun, Heavy Sniper, Remote C4 Sticky Bombs, Neon RPG!
function fireWeapon(shooter = g.player, overrideYaw = null, forceWId = null) {
  if (shooter.fireCooldown > 0) return;
  let wId = typeof forceWId === 'number' ? forceWId : shooter.weaponId;
  if ((shooter.vehicle || shooter.passengerIn) && (wId === 0 || wId === 5 || wId === 6)) wId = shooter.ammo[2] > 0 ? 2 : 1;
  const w = WEAPONS[wId];

  if (shooter === g.player && !w.infinite && shooter.ammo[wId] <= 0) {
    toast(`${w.name} out of ammo! Visit Ammu-Nation.`, 'pink');
    shooter.weaponId = 1; updateWeaponHud(); return;
  }

  shooter.fireCooldown = w.fireRate;
  if (shooter === g.player && !w.infinite) shooter.ammo[wId]--;
  audio.playShot(wId);

  const yaw = typeof overrideYaw === 'number' ? overrideYaw : shooter.yaw;

  // Melee Punch
  if (w.melee) {
    g.peds.forEach(pe => {
      if (!pe.dead && Math.hypot(pe.x - shooter.x, pe.z - shooter.z) < w.range) {
        pe.hp -= w.damage; pe.panicTimer = 8;
        if (pe.hp <= 0) killPed(pe);
      }
    });
    return;
  }

  // Plant Remote C4 Sticky Bomb!
  if (w.c4) {
    const bx = shooter.x + Math.sin(yaw) * 3.2;
    const bz = shooter.z + Math.cos(yaw) * 3.2;
    const attachVeh = g.vehicles.find(v => !v.destroyed && Math.hypot(v.x - bx, v.z - bz) < v.radius + 2.5);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.25, 0.4),
      new THREE.MeshBasicMaterial({ color: '#ff1744' })
    );
    mesh.position.set(bx, attachVeh ? attachVeh.y + 1.4 : world.getGroundY(bx, bz) + 0.2, bz);
    scene.add(mesh);
    g.c4Bombs.push({ x: bx, y: mesh.position.y, z: bz, attachVeh: attachVeh || null, mesh });
    c4Pill.classList.remove('hidden');
    mC4Btn.classList.remove('hidden');
    toast(attachVeh ? `C4 planted on ${attachVeh.name}! Press [Z] to detonate!` : 'Remote C4 planted! Press [Z] to detonate!', 'pink');
    updateWeaponHud();
    return;
  }

  const originY = shooter.vehicle ? shooter.vehicle.y + 1.5 : shooter.y + 1.55;
  const aimPitch = (shooter === g.player && !shooter.vehicle) ? g.camOrbitPitch : 0;
  const cosP = Math.cos(aimPitch);
  const sinP = Math.sin(aimPitch);
  const sx = shooter.x + Math.sin(yaw) * cosP * 1.4;
  const sy = originY + sinP * 1.1;
  const sz = shooter.z + Math.cos(yaw) * cosP * 1.4;
  spawnParticle(sx, sy, sz, '#fff59d', 0.08, 0.55);

  const bGeo = new THREE.BoxGeometry(w.explosive ? 0.35 : 0.12, w.explosive ? 0.35 : 0.12, w.explosive ? 1.4 : 0.9);
  for (let i = 0; i < w.pellets; i++) {
    const a = yaw + (Math.random() - 0.5) * w.spread;
    const pSpread = aimPitch + (Math.random() - 0.5) * w.spread;
    const vx = Math.sin(a) * Math.cos(pSpread) * w.speed;
    const vy = Math.sin(pSpread) * w.speed;
    const vz = Math.cos(a) * Math.cos(pSpread) * w.speed;
    const mesh = new THREE.Mesh(bGeo, new THREE.MeshBasicMaterial({ color: w.color }));
    mesh.position.set(sx, sy, sz);
    mesh.lookAt(sx + vx, sy + vy, sz + vz);
    scene.add(mesh);
    g.bullets.push({
      x: sx, y: sy, z: sz,
      vx, vy, vz,
      damage: w.damage, life: w.range / w.speed, owner: 'player', explosive: !!w.explosive, mesh
    });
  }

  g.peds.forEach(pe => { if (!pe.dead && pe.role === 'civilian' && Math.hypot(pe.x - shooter.x, pe.z - shooter.z) < 42) pe.panicTimer = 7; });
  if (shooter === g.player) updateWeaponHud();
}

function detonateAllC4() {
  if (g.c4Bombs.length === 0) return;
  const bombs = g.c4Bombs.splice(0);
  bombs.forEach(b => {
    scene.remove(b.mesh);
    const x = b.attachVeh ? b.attachVeh.x : b.x;
    const y = b.attachVeh ? b.attachVeh.y + 1 : b.y;
    const z = b.attachVeh ? b.attachVeh.z : b.z;
    createExplosion3D(x, y, z, 24, 220);
  });
  c4Pill.classList.add('hidden');
  mC4Btn.classList.add('hidden');
}

function contextInteract() {
  const p = g.player;
  // 1. Exit Vehicle
  if (p.vehicle) {
    const v = p.vehicle;
    if (v.isHeli && (v.y > world.getGroundY(v.x, v.z) + 3.5 || world.isWater(v.x, v.z))) {
      toast('Hold SPACE to land over dry ground before exiting the helicopter!', 'pink');
      return;
    }
    const sx = v.x + Math.cos(v.yaw) * (v.w * 0.8 + 1.8);
    const sz = v.z - Math.sin(v.yaw) * (v.w * 0.8 + 1.8);
    if (v.isBoat) {
      let ex = sx, ez = sz, ok = !world.isWater(ex, ez);
      for (let r = 3; r <= 24 && !ok; r += 3) {
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
          const tx = v.x + Math.cos(a) * r, tz = v.z + Math.sin(a) * r;
          if (!world.isWater(tx, tz) && !world.collidesBuildings(tx, tz, 1.2)) { ex = tx; ez = tz; ok = true; break; }
        }
      }
      if (!ok) { toast('Pull closer to a pier or Vice Beach to step out!', 'pink'); return; }
      p.x = ex; p.z = ez;
    } else {
      p.x = sx; p.z = sz;
    }
    v.driver = null; p.vehicle = null; p.mesh.visible = true;
    const partner = g.characters[1 - g.activeCharIdx];
    if (partner && partner.passengerIn === v) { partner.passengerIn = null; partner.mesh.visible = true; partner.x = p.x - 2.5; partner.z = p.z + 2; }
    audio.setRadioActive(false);
    vehicleHud.classList.add('hidden');
    return;
  }

  // 2. Buy Property?
  for (let i = 0; i < PROPERTIES.length; i++) {
    const pr = PROPERTIES[i];
    if (!pr.owned && Math.hypot(p.x - pr.x, p.z - pr.z) < pr.r + 3) {
      if (g.cash >= pr.price) {
        g.cash -= pr.price; pr.owned = true;
        audio.playMissionPassed();
        banner('PROPERTY PURCHASED!', `${pr.name} • +$${pr.income.toLocaleString()}/DAY`, 3.0);
        updatePhoneHud(); saveGame(true);
      } else {
        toast(`Need $${pr.price.toLocaleString()} to purchase ${pr.name}!`, 'pink');
      }
      return;
    }
  }

  // 3. Enter / Hijack Nearest Vehicle, Boat, Jet Ski or Flyable 3D Maverick Helicopter!
  let best = null, bestD = 16;
  for (let i = 0; i < g.vehicles.length; i++) {
    const v = g.vehicles[i];
    if (v.destroyed) continue;
    const d = Math.hypot(v.x - p.x, v.z - p.z);
    const maxR = (v.isBoat || v.isHeli) ? 16 : 9;
    if (d < maxR && d < bestD) { best = v; bestD = d; }
  }

  if (best) {
    if (best.driver === 'traffic' || best.driver === 'police' || best.driver === 'racer') {
      g.stats.carsStolen++;
      g.peds.push(createPed3D(scene, best.x + 3.2, best.z + 2, { role: best.isPolice ? 'police' : 'civilian' }));
      if (best.isPolice) { setWanted(Math.max(g.wanted, 2)); toast('Jacked a VCPD Interceptor! 2-Star Wanted!', 'pink'); }
      else if (Math.random() < 0.4 && g.wanted === 0) setWanted(1);
    }
    best.driver = 'player'; p.vehicle = best; p.mesh.visible = false;
    g.camOrbitYaw = 0;

    // Partner AI hops in shotgun!
    const partner = g.characters[1 - g.activeCharIdx];
    if (g.partnerFollow && partner && !best.isBike && !best.isJetSki && Math.hypot(partner.x - p.x, partner.z - p.z) < 55) {
      partner.passengerIn = best; partner.mesh.visible = false;
      toast(`${partner.name} hopped in as co-op gunner!`, 'gold');
    }

    audio.setRadioActive(!best.isHeli);
    vehicleHud.classList.remove('hidden');
    vehicleNameEl.textContent = best.name.toUpperCase();
    speedUnitEl.textContent = best.isHeli ? 'KTS' : 'MPH';
    radioNameEl.textContent = best.isHeli ? '🚁 VICE AIRSPACE' : '♪ ' + audio.getStation().name;
    banner(best.name.toUpperCase(), best.isHeli ? 'HOLD SPACE TO LAND • SHIFT BOOST' : audio.getStation().name, 1.9);
  }
}

function switchProtagonist() {
  const oldP = g.player;
  g.activeCharIdx = (g.activeCharIdx + 1) % g.characters.length;
  g.player = g.characters[g.activeCharIdx];
  if (g.player.passengerIn) {
    const v = g.player.passengerIn;
    g.player.passengerIn = null; g.player.vehicle = v;
    oldP.vehicle = null; oldP.passengerIn = v;
  }
  updateCharHud(); updateWeaponHud();
  if (g.player.vehicle) {
    audio.setRadioActive(!g.player.vehicle.isHeli);
    vehicleHud.classList.remove('hidden');
    vehicleNameEl.textContent = g.player.vehicle.name.toUpperCase();
  } else {
    audio.setRadioActive(false);
    vehicleHud.classList.add('hidden');
  }
  banner(g.player.name, 'PROTAGONIST SWITCH', 1.6);
  audio.playClick();
}

function updateCharHud() {
  charBadgeName.textContent = g.player.name;
  charBadge.className = 'char-badge ' + g.player.id;
}

function updateWeaponHud() {
  const p = g.player, w = WEAPONS[p.weaponId];
  weaponNameEl.textContent = w.name;
  weaponAmmoEl.textContent = w.infinite ? '∞' : p.ammo[p.weaponId];
  weaponSlotBtns.forEach(b => b.classList.toggle('active', Number(b.dataset.w) === p.weaponId));
  wheelItems.forEach(b => b.classList.toggle('active', Number(b.dataset.w) === p.weaponId));
  wheelSelectedName.textContent = w.name;
}

function updatePhoneHud() {
  phoneBank.textContent = '$' + Math.floor(g.cash).toLocaleString();
  const owned = PROPERTIES.filter(p => p.owned).length;
  const inc = PROPERTIES.filter(p => p.owned).reduce((s, p) => s + p.income, 0);
  phonePropLabel.textContent = `Properties (${owned}/${PROPERTIES.length}) • $${inc.toLocaleString()}/day`;
}

// Main 3D Simulation Tick
function update(rawDt) {
  // Photo Mode Free 3D Orbit Camera
  if (g.mode === 'photo') {
    const spd = 28 * rawDt;
    const fx = Math.sin(g.photoYaw), fz = Math.cos(g.photoYaw);
    const rx = Math.cos(g.photoYaw), rz = -Math.sin(g.photoYaw);
    if (keys['KeyW']) { g.photoPos.x -= fx * spd; g.photoPos.z -= fz * spd; }
    if (keys['KeyS']) { g.photoPos.x += fx * spd; g.photoPos.z += fz * spd; }
    if (keys['KeyA']) { g.photoPos.x -= rx * spd; g.photoPos.z -= rz * spd; }
    if (keys['KeyD']) { g.photoPos.x += rx * spd; g.photoPos.z += rz * spd; }
    if (keys['Space']) g.photoPos.y += spd * 0.7;
    if (keys['ShiftLeft']) g.photoPos.y = Math.max(1.2, g.photoPos.y - spd * 0.7);
    camera.position.copy(g.photoPos);
    camera.lookAt(g.photoPos.x - Math.sin(g.photoYaw) * 18, g.photoPos.y - g.photoPitch * 12, g.photoPos.z - Math.cos(g.photoYaw) * 18);
    return;
  }

  // Slow-Motion from Weapon Wheel OR Vice Sense Focus (`CapsLock`)!
  const p = g.player;
  if (g.mode === 'playing' && g.focusActive && p.focus > 2) {
    p.focus = Math.max(0, p.focus - 26 * rawDt);
  } else if (p) {
    if (p.focus <= 2) g.focusActive = false;
    p.focus = Math.min(100, p.focus + 14 * rawDt);
  }
  const timeScale = g.wheelOpen ? 0.22 : (g.focusActive ? 0.34 : 1.0);
  const dt = rawDt * timeScale;
  g.elapsed += dt;

  // Splash Screen Animated 3D Drone Flyover over Vice City Skyline & Ocean Drive!
  if (g.mode === 'splash') {
    const ang = g.elapsed * 0.14;
    const cx = 140 + Math.cos(ang) * 210;
    const cz = -20 + Math.sin(ang) * 180;
    camera.position.set(cx, 54 + Math.sin(ang * 2) * 10, cz);
    camera.lookAt(130, 12, -10);
    world.updateVisuals(g.elapsed, g.timeOfDay, 0, 130, -10, null);
    return;
  }

  // Vice Auto Customs Rotating 3D Showroom Camera!
  if (g.mode === 'customs' && p.vehicle) {
    const v = p.vehicle;
    const ang = g.elapsed * 0.55;
    camera.position.set(v.x + Math.sin(ang) * 9.5, v.y + 3.6, v.z + Math.cos(ang) * 9.5);
    camera.lookAt(v.x, v.y + 1.0, v.z);
    world.updateVisuals(g.elapsed, g.timeOfDay, 0, v.x, v.z, null);
    return;
  }

  if (g.mode !== 'playing') return;

  // Gamepad polling
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = pads[0];
  let pad = null;
  if (gp) {
    gamepadPill.classList.remove('hidden');
    const dz = v => Math.abs(v) < 0.18 ? 0 : v;
    const edge = idx => { const n = !!(gp.buttons[idx] && gp.buttons[idx].pressed); const h = n && !padPrev[idx]; padPrev[idx] = n; return h; };
    if (edge(3)) contextInteract();
    if (edge(13)) switchProtagonist();
    if (edge(8)) toggleMap();
    if (edge(9)) togglePause();
    pad = { lx: dz(gp.axes[0] || 0), ly: dz(gp.axes[1] || 0), rx: dz(gp.axes[2] || 0), rt: gp.buttons[7]?.value || 0, lt: gp.buttons[6]?.value || 0, a: !!gp.buttons[0]?.pressed, b: !!gp.buttons[1]?.pressed };
  } else {
    gamepadPill.classList.add('hidden');
  }

  // Time of Day & Daily Property Payday
  const prevH = g.timeOfDay;
  g.timeOfDay = (g.timeOfDay + dt * 0.04) % 24;
  if (g.timeOfDay < prevH) {
    const inc = PROPERTIES.filter(pr => pr.owned).reduce((s, pr) => s + pr.income, 0);
    if (inc > 0) { g.cash += inc; audio.playCash(); banner('PROPERTY PAYDAY!', `+$${inc.toLocaleString()} DEPOSITED`, 2.6); saveGame(true); }
  }

  // Weather & Lightning
  const rainAmt = g.weather === 'storm' ? 1.0 : g.weather === 'rain' ? 0.58 : 0;
  g.weatherTimer -= dt;
  if (g.weatherTimer <= 0) setWeather(WEATHERS[Math.floor(Math.random() * WEATHERS.length)], false);
  if (g.weather === 'storm') {
    g.lightningTimer -= dt;
    if (g.lightningTimer <= 0) {
      g.lightningTimer = 7 + Math.random() * 11;
      bloomPass.strength = 2.1;
      audio.playThunder();
    }
  }
  bloomPass.strength += (0.42 - bloomPass.strength) * Math.min(1, rawDt * 6);

  // Move 3D Rain around camera
  if (rainPoints.visible) {
    const arr = rainGeo.attributes.position.array;
    for (let i = 0; i < RAIN_COUNT; i++) {
      arr[i * 3 + 1] -= 42 * rawDt;
      if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 44;
    }
    rainGeo.attributes.position.needsUpdate = true;
    rainPoints.position.set(p.x, 0, p.z);
  }

  // Timers
  STORES.forEach(s => { if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt); });
  if (p.fireCooldown > 0) p.fireCooldown -= dt;
  if (p.invulnTimer > 0) p.invulnTimer -= dt;
  if (p.dodgeTimer > 0) p.dodgeTimer -= dt;
  if (g.landmarkCooldown > 0) g.landmarkCooldown -= dt;
  if (g.roadblockCooldown > 0) g.roadblockCooldown -= dt;
  if (g.hitMarkerTimer > 0) { g.hitMarkerTimer -= rawDt; if (g.hitMarkerTimer <= 0) hitMarker.classList.add('hidden'); }
  if (g.dialogueTimer > 0) { g.dialogueTimer -= rawDt; if (g.dialogueTimer <= 0) dialogueBox.classList.add('hidden'); }
  if (g.bannerTimer > 0) { g.bannerTimer -= rawDt; if (g.bannerTimer <= 0) centerBanner.classList.add('hidden'); }
  g.autoSaveTimer -= rawDt;
  if (g.autoSaveTimer <= 0) { g.autoSaveTimer = 22; saveGame(true); }

  // Random Free-Roam World Events timer
  g.eventTimer -= dt;
  if (g.eventTimer <= 0 && !g.worldEvent && g.wanted === 0) {
    g.eventTimer = 90 + Math.random() * 60;
    spawnRandomWorldEvent(g);
  }
  if (g.worldEvent) {
    g.worldEvent.timer -= dt;
    if (g.worldEvent.type === 'cartel') {
      const alive = g.peds.filter(pe => pe.missionTag === 'event_cartel' && !pe.dead);
      if (alive.length === 0) {
        g.cash += g.worldEvent.reward; audio.playCash();
        banner('CARTEL RAID CLEARED!', `+$${g.worldEvent.reward.toLocaleString()}`, 2.5);
        g.worldEvent = null;
      }
    }
    if (g.worldEvent && g.worldEvent.timer <= 0) g.worldEvent = null;
  }

  // 1. Player Controls (3D Driving / Flying / On-Foot!)
  const up = keys['KeyW'] || keys['ArrowUp'];
  const down = keys['KeyS'] || keys['ArrowDown'];
  const left = keys['KeyA'] || keys['ArrowLeft'];
  const right = keys['KeyD'] || keys['ArrowRight'];
  const boostKey = keys['ShiftLeft'] || keys['ShiftRight'] || touch.nitro || (pad && pad.b);
  const brakeKey = keys['Space'] || (touch.brake && p.vehicle && (p.vehicle.isHeli || Math.abs(touch.moveX) > 0.35)) || (pad && pad.a);

  if (p.vehicle) {
    const v = p.vehicle;
    const touchThrottle = (touch.gas ? 1 : 0) - (touch.brake ? 1 : 0) + (Math.abs(touch.moveY) > 0.25 && !touch.gas && !touch.brake ? -touch.moveY : 0);
    const throttle = Math.max(-1, Math.min(1, ((up ? 1 : 0) - (down ? 1 : 0)) + touchThrottle + (pad ? pad.rt - pad.lt : 0)));
    const steer = Math.max(-1, Math.min(1, ((right ? 1 : 0) - (left ? 1 : 0)) + touch.moveX + (pad ? pad.lx : 0)));
    updateVehiclePhysics3D(v, throttle, steer, brakeKey, boostKey, dt, world, audio, spawnParticle, rainAmt);
    p.x = v.x; p.y = v.y; p.z = v.z; p.yaw = v.yaw;

    const spd = Math.hypot(v.vx, v.vz);
    if (v.isHeli && v.y > 8) {
      g.skills.xpFly += dt * 4;
      if (g.skills.xpFly >= 100) { g.skills.xpFly = 0; g.skills.flying++; toast(`Flying Skill Level ${g.skills.flying}!`, 'gold'); }
    } else if (spd > 28) {
      g.skills.xpDrive += dt * 3;
      if (g.skills.xpDrive >= 100) { g.skills.xpDrive = 0; g.skills.driving++; toast(`Driving Skill Level ${g.skills.driving}!`, 'gold'); }
    }

    // Stunt Ramp Air Completion Check!
    if (v.airborne && v.airTime > 0.65) {
      STUNT_RAMPS.forEach(sr => {
        if (!sr.done && Math.hypot(v.x - sr.x, v.z - sr.z) < 48) {
          sr.done = true; g.stats.stuntsDone++; g.cash += 1500; audio.playCash();
          banner('3D STUNT JUMP COMPLETED!', `${sr.name.toUpperCase()} • +$1,500`, 2.6);
          saveGame(true);
        }
      });
    }

    // Check Spike Strips!
    if (!v.isBoat && !v.isHeli && !v.bulletproofTires && !v.flatTires) {
      for (let i = 0; i < g.spikeStrips.length; i++) {
        if (Math.hypot(v.x - g.spikeStrips[i].x, v.z - g.spikeStrips[i].z) < 8) {
          v.flatTires = true; audio.playTirePop(); g.camShake += 1.0;
          toast('TIRES BLOWN BY SPIKE STRIP! Hit Pay \'n\' Spray or Vice Customs!', 'pink');
        }
      }
    }

    // Destructible 3D Lamps, Hydrants & Beach Umbrellas!
    if (spd > 10 && !v.isHeli) {
      for (let i = 0; i < world.destructibles.length; i++) {
        const d = world.destructibles[i];
        if (!d.broken && Math.hypot(v.x - d.x, v.z - d.z) < v.radius + 1.4) {
          d.broken = true;
          audio.playCrash(0.25);
          if (d.type === 'lamp') { d.mesh.rotation.x = Math.PI / 2; d.mesh.rotation.y = v.yaw; }
          else if (d.type === 'hydrant') { d.sprayTimer = 16; toast('Fire hydrant busted!', 'cyan'); }
          else { d.mesh.visible = false; }
          spawnParticle(d.x, 1.4, d.z, '#ffe082', 0.4, 1.2);
        }
      }
    }

    if (spd > 14 && !v.isHeli) {
      g.peds.forEach(pe => { if (!pe.dead && Math.hypot(pe.x - v.x, pe.z - v.z) < v.radius + pe.radius) { killPed(pe); audio.playCrash(0.3); } });
    }
    if (v.hp <= 0) destroyVehicle(v);
  } else {
    // True Shooter / GTA PC Controls: WASD moves purely relative to Mouse Aim (Forward / Backpedal / Strafe Left & Right) — Mouse ONLY changes character facing & aim!
    const aimYaw = p.yaw;
    const fwdX = Math.sin(aimYaw), fwdZ = Math.cos(aimYaw);
    // Right vector in Three.js when facing (sin(yaw), cos(yaw)) is (-cos(yaw), sin(yaw))!
    const rightX = -Math.cos(aimYaw), rightZ = Math.sin(aimYaw);
    const inFwd = ((up ? 1 : 0) - (down ? 1 : 0)) - touch.moveY - (pad ? pad.ly : 0);
    const inStrafe = ((right ? 1 : 0) - (left ? 1 : 0)) + touch.moveX + (pad ? pad.lx : 0);

    let mx = fwdX * inFwd + rightX * inStrafe;
    let mz = fwdZ * inFwd + rightZ * inStrafe;
    const len = Math.hypot(mx, mz);
    const autoSprint = touch.enabled && Math.hypot(touch.moveX, touch.moveY) > 0.85;
    let spd = p.crouching ? 6.5 : 10.5;
    if (p.dodgeTimer > 0) spd = 17.5;
    else if ((boostKey || autoSprint) && len > 0.1 && p.stamina > 2) { spd = 16.5; p.stamina = Math.max(0, p.stamina - 28 * dt); }
    else p.stamina = Math.min(100, p.stamina + 20 * dt);

    if (len > 0.1) {
      mx /= Math.max(1, len); mz /= Math.max(1, len);
      const nx = p.x + mx * spd * dt, nz = p.z + mz * spd * dt;
      if (!world.isWater(nx, nz)) { p.x = nx; p.z = nz; }
    }
    // Gamepad right stick rotates aim direction too
    if (pad && Math.abs(pad.rx) > 0.18) {
      p.yaw -= pad.rx * 2.8 * dt;
    }
    // Visually tilt player's weapon arm to match vertical aim pitch!
    if (p.parts && p.parts.armR) {
      p.parts.armR.rotation.x = -Math.PI / 2 - g.camOrbitPitch;
    }
    world.resolveBuildingCollision(p, p.radius, p.y);
    p.y = world.getGroundY(p.x, p.z);
    animateCharacter3D(p, len > 0.1, boostKey || autoSprint, dt);
  }

  // Sniper Scope Zoom Overlay (Right-Click or Mobile Aim Toggle while holding Sniper!)
  const scoping = !p.vehicle && p.weaponId === 4 && (mouse.rightDown || touch.scoping);
  sniperScope.classList.toggle('hidden', !scoping);
  crosshair.classList.toggle('hidden', scoping || g.wheelOpen);
  const targetFov = scoping ? 22 : (p.vehicle && p.vehicle.nitroActive ? 74 : 62);
  camera.fov += (targetFov - camera.fov) * Math.min(1, rawDt * 10);
  camera.updateProjectionMatrix();

  if ((mouse.down || touch.fire || keys['KeyJ'] || (pad && !p.vehicle && pad.rt > 0.4)) && !g.wheelOpen && !g.phoneOpen) {
    fireWeapon(p);
  }

  // Update C4 attached to moving cars
  g.c4Bombs.forEach(b => {
    if (b.attachVeh) { b.x = b.attachVeh.x; b.y = b.attachVeh.y + 1.4; b.z = b.attachVeh.z; b.mesh.position.set(b.x, b.y, b.z); }
    b.mesh.material.color.set(Math.floor(g.elapsed * 8) % 2 === 0 ? '#ff1744' : '#ffffff');
  });

  // Update spraying hydrants
  world.destructibles.forEach(d => {
    if (d.type === 'hydrant' && d.sprayTimer > 0) {
      d.sprayTimer -= dt;
      if (Math.random() < 0.5) spawnParticle(d.x, 1.5 + Math.random() * 2.5, d.z, '#00f0ff', 0.4, 0.7);
    }
  });

  updatePartnerAI(dt);
  checkLandmarksAndStores(dt);
  updateTrafficAndPeds(dt, rainAmt);
  updateVehicleCollisions();
  updateBulletsAndParticles(dt);
  updateWantedSystem(dt);
  updateMissions(dt);

  // 2. Smooth 3D Camera Controller (CHASE / HOOD / CINEMATIC!)
  updateCamera3D(rawDt);

  // 3. World Visuals (Animated 3D Ocean, Sunset Sky Dome, Swaying Palms, Mission Sky Beam)
  world.updateVisuals(g.elapsed, g.timeOfDay, rainAmt, p.x, p.z, g.customWaypoint || g.missionTarget);

  // 4. Audio Engine Continuous Update
  let nearSiren = 999;
  g.vehicles.forEach(v => {
    if ((v.isPolice || v.isEmergency) && v.sirenOn && !v.destroyed) {
      const d = Math.hypot(v.x - p.x, v.z - p.z);
      if (d < nearSiren) nearSiren = d;
    }
  });
  const spd = p.vehicle ? Math.hypot(p.vehicle.vx, p.vehicle.vz) : 0;
  audio.updateContinuous({
    rpm: p.vehicle ? p.vehicle.rpm : 0.2,
    engineStyle: p.vehicle ? p.vehicle.engine : 'v10',
    inVehicle: !!p.vehicle,
    inHeli: !!(p.vehicle && p.vehicle.isHeli),
    siren: nearSiren < 140 ? Math.max(0, 1 - nearSiren / 140) : 0,
    drift: p.vehicle && p.vehicle.drifting ? Math.min(1, spd / 35) : 0,
    rain: rainAmt,
    surf: p.x > 260 ? Math.min(1, (p.x - 260) / 80) : 0,
    timeSec: g.elapsed
  });

  // District popup & HUD sync
  const dist = world.getDistrict(p.x, p.z);
  if (dist.name !== g.lastDistrict) {
    g.lastDistrict = dist.name;
    districtLabel.textContent = dist.name;
    if (g.elapsed > 1.5 && g.bannerTimer <= 0) banner(dist.name, dist.sub, 2.2);
  }
  syncHud();
}

function updateCamera3D(rawDt) {
  const p = g.player;
  const mode = CAM_MODES[g.camModeIdx];
  const baseYaw = p.vehicle ? (p.vehicle.yaw + g.camOrbitYaw) : p.yaw;
  const fx = Math.sin(baseYaw), fz = Math.cos(baseYaw);
  const rightX = -Math.cos(baseYaw), rightZ = Math.sin(baseYaw);
  const lerpK = Math.min(1, rawDt * 12);

  // Smoothly re-center mouse look behind car when driving without moving mouse
  if (p.vehicle && !mouse.rightDown && Math.hypot(p.vehicle.vx, p.vehicle.vz) > 4) {
    g.camOrbitYaw *= Math.pow(0.18, rawDt);
  }

  let desiredPos = new THREE.Vector3();
  let lookAtPos = new THREE.Vector3();

  if (p.vehicle) {
    const v = p.vehicle;
    if (mode === 'hood') {
      desiredPos.set(v.x + fx * 0.8, v.y + v.h + 0.5, v.z + fz * 0.8);
      lookAtPos.set(v.x + fx * 40, v.y + v.h + 0.2, v.z + fz * 40);
    } else if (mode === 'cinematic') {
      const ang = g.elapsed * 0.35 + v.yaw;
      desiredPos.set(v.x - Math.sin(ang) * 14, v.y + 4.5, v.z - Math.cos(ang) * 14);
      lookAtPos.set(v.x, v.y + 1.4, v.z);
    } else {
      const dist = v.isHeli ? 20 : 12.5 + Math.min(4.5, Math.hypot(v.vx, v.vz) * 0.08);
      const height = v.isHeli ? 8.5 : 5.0 + g.camOrbitPitch * 5.5;
      desiredPos.set(v.x - fx * dist, v.y + height, v.z - fz * dist);
      lookAtPos.set(v.x + fx * 12, v.y + 1.6, v.z + fz * 12);
    }
  } else {
    // True Spherical Over-the-Shoulder 3D Aim Camera (+pitch = look UP, -pitch = look DOWN!)
    const pitch = g.camOrbitPitch;
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const dirX = fx * cosP;
    const dirY = sinP;
    const dirZ = fz * cosP;
    const pivotY = p.y + 1.85;

    if (mode === 'hood' || (p.weaponId === 4 && (mouse.rightDown || touch.scoping))) {
      desiredPos.set(p.x + fx * 0.45, pivotY, p.z + fz * 0.45);
      lookAtPos.set(p.x + dirX * 48, pivotY + dirY * 48, p.z + dirZ * 48);
    } else {
      const shoulderOff = 0.85;
      const dist = 6.2;
      const camX = p.x - dirX * dist + rightX * shoulderOff;
      const camZ = p.z - dirZ * dist + rightZ * shoulderOff;
      // Keep camera safely above ground even when aiming steeply up at skyscrapers & helicopters!
      const minCamY = world.getGroundY(camX, camZ) + 0.65;
      const camY = Math.max(minCamY, pivotY + 0.65 - dirY * dist);
      desiredPos.set(camX, camY, camZ);
      lookAtPos.set(p.x + dirX * 36 + rightX * shoulderOff, pivotY + dirY * 36, p.z + dirZ * 36 + rightZ * shoulderOff);
    }
  }

  camera.position.lerp(desiredPos, mode === 'hood' ? 0.72 : lerpK);
  if (g.camShake > 0.02) {
    camera.position.x += (Math.random() - 0.5) * g.camShake;
    camera.position.y += (Math.random() - 0.5) * g.camShake;
    g.camShake *= Math.pow(0.02, rawDt);
  }
  camera.lookAt(lookAtPos);
}

function updatePartnerAI(dt) {
  const p = g.player, partner = g.characters[1 - g.activeCharIdx];
  if (!partner) return;
  if (partner.fireCooldown > 0) partner.fireCooldown -= dt;
  if (!g.partnerFollow) { animateCharacter3D(partner, false, false, dt); return; }

  if (p.vehicle && !p.vehicle.isBike && !p.vehicle.isJetSki) {
    if (!partner.passengerIn && Math.hypot(partner.x - p.x, partner.z - p.z) < 55) {
      partner.passengerIn = p.vehicle; partner.mesh.visible = false;
    }
  } else if (partner.passengerIn && !p.vehicle) {
    partner.passengerIn = null; partner.mesh.visible = true;
    partner.x = p.x - 2.5; partner.z = p.z + 2;
  }

  let moving = false;
  if (partner.passengerIn) {
    partner.x = partner.passengerIn.x; partner.y = partner.passengerIn.y; partner.z = partner.passengerIn.z;
  } else {
    const dx = p.x - partner.x, dz = p.z - partner.z, d = Math.hypot(dx, dz);
    if (d > 85) { partner.x = p.x - 4; partner.z = p.z + 3; }
    else if (d > 5.5) {
      const ang = Math.atan2(dx, dz);
      const nx = partner.x + Math.sin(ang) * 11 * dt, nz = partner.z + Math.cos(ang) * 11 * dt;
      if (!world.isWater(nx, nz)) { partner.x = nx; partner.z = nz; }
      partner.yaw = ang; moving = true;
      world.resolveBuildingCollision(partner, partner.radius, partner.y);
    }
    partner.y = world.getGroundY(partner.x, partner.z);
    animateCharacter3D(partner, moving, true, dt);
  }

  // Partner auto-fires Vice SMG at nearby enemies or active VCPD!
  let tgt = null, bestD = 52;
  for (let i = 0; i < g.peds.length; i++) {
    const pe = g.peds[i];
    if (!pe.dead && (pe.role === 'enemy' || (pe.role === 'police' && g.wanted > 0))) {
      const d = Math.hypot(pe.x - partner.x, pe.z - partner.z);
      if (d < bestD && !world.rayHitsBuilding(partner.x, partner.z, pe.x, pe.z)) { bestD = d; tgt = pe; }
    }
  }
  if (tgt && partner.fireCooldown <= 0) {
    const ang = Math.atan2(tgt.x - partner.x, tgt.z - partner.z);
    partner.yaw = ang;
    fireWeapon(partner, ang, 2);
    partner.fireCooldown = 0.3;
  }
}

function checkLandmarksAndStores(dt) {
  const p = g.player;
  // Store Robberies
  let inStore = null;
  for (let i = 0; i < STORES.length; i++) {
    if (STORES[i].cooldown <= 0 && !p.vehicle && Math.hypot(p.x - STORES[i].x, p.z - STORES[i].z) < STORES[i].r) { inStore = STORES[i]; break; }
  }
  if (inStore) {
    g.robbingStoreId = inStore.id;
    g.storeRobProgress = Math.min(1, g.storeRobProgress + dt / 2.8);
    missionProgWrap.classList.remove('hidden');
    missionProgFill.style.width = `${Math.round(g.storeRobProgress * 100)}%`;
    if (g.storeRobProgress >= 1) {
      g.storeRobProgress = 0; g.robbingStoreId = null; inStore.cooldown = 90;
      g.cash += inStore.payout; g.stats.storesRobbed++; setWanted(Math.max(g.wanted, 2));
      audio.playCash(); banner('STORE ROBBED!', `${inStore.name} • +$${inStore.payout.toLocaleString()}`, 2.4);
      saveGame(true);
    }
  } else if (g.robbingStoreId) { g.storeRobProgress = 0; g.robbingStoreId = null; }

  if (g.landmarkCooldown > 0) return;

  // Pay 'n' Spray
  [LANDMARKS.payNSpray1, LANDMARKS.payNSpray2].forEach(pns => {
    if (p.vehicle && !p.vehicle.isHeli && Math.hypot(p.x - pns.x, p.z - pns.z) < pns.r) {
      if (g.cash >= 250 || g.wanted > 0 || p.vehicle.hp < p.vehicle.maxHp || p.vehicle.flatTires) {
        g.cash = Math.max(0, g.cash - 250);
        p.vehicle.hp = p.vehicle.maxHp; p.vehicle.flatTires = false;
        const c = ['#ff2e97', '#00f0ff', '#ffb830', '#38ef7d', '#a855f7'][Math.floor(Math.random() * 5)];
        p.vehicle.color = c; p.vehicle.primaryMat.color.set(c);
        setWanted(0); audio.playCash();
        banner("PAY 'N' SPRAY", 'REPAIRED, RESPRAYED & WANTED CLEARED!', 2.4);
        g.landmarkCooldown = 5;
      }
    }
  });

  // Vice Auto Customs 3D Rotating Showroom!
  if (p.vehicle && !p.vehicle.isBoat && !p.vehicle.isHeli && Math.hypot(p.x - LANDMARKS.customs.x, p.z - LANDMARKS.customs.z) < LANDMARKS.customs.r) {
    releasePointerLock();
    g.landmarkCooldown = 6;
    g.mode = 'customs';
    customsLabel.textContent = `${p.vehicle.name} — Cash: $${Math.floor(g.cash).toLocaleString()}`;
    customsModal.classList.remove('hidden');
    hud.classList.add('hidden');
    return;
  }

  // Ammu-Nation
  if (Math.hypot(p.x - LANDMARKS.ammuNation.x, p.z - LANDMARKS.ammuNation.z) < LANDMARKS.ammuNation.r) {
    if (g.cash >= 400 && (p.armor < 100 || p.ammo[2] < 200 || p.ammo[4] < 16 || p.ammo[5] < 6)) {
      g.cash -= 400; p.armor = 100; p.ammo = [999, 999, 260, 48, 24, 8, 8];
      audio.playCash(); updateWeaponHud();
      banner('AMMU-NATION', 'FULL 7-WEAPON AMMO & ARMOR RESTOCKED (-$400)', 2.4);
      g.landmarkCooldown = 5;
    }
  }

  // Safehouse Heal
  if (Math.hypot(p.x - LANDMARKS.safehouse.x, p.z - LANDMARKS.safehouse.z) < LANDMARKS.safehouse.r && p.hp < 100) {
    p.hp = 100; audio.playCash(); toast('Starfish Safehouse — Health 100%!', 'gold'); g.landmarkCooldown = 5;
  }
}

function updateTrafficAndPeds(dt, rainAmt) {
  const p = g.player;
  if (g.vehicles.filter(v => v.driver === 'traffic' && !v.missionTag).length < 18 && Math.random() < 0.08) spawnTrafficVehicle();
  if (g.peds.filter(pe => pe.role === 'civilian' && !pe.dead).length < 26 && Math.random() < 0.08) spawnAmbientPed();

  for (let i = g.vehicles.length - 1; i >= 0; i--) {
    const v = g.vehicles[i];
    if (v.destroyed) {
      v.despawnTimer -= dt;
      if (v.despawnTimer <= 0 && !v.missionTag) { scene.remove(v.mesh); g.vehicles.splice(i, 1); }
      continue;
    }
    if (v.driver === 'traffic') {
      let thr = 0.62, st = 0;
      const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
      for (let j = 0; j < g.vehicles.length; j++) {
        if (i === j) continue;
        const o = g.vehicles[j], dx = o.x - v.x, dz = o.z - v.z, d = Math.hypot(dx, dz);
        if (d < 16 && (dx * fx + dz * fz) / (d || 1) > 0.72) { thr = -0.3; break; }
      }
      v.aiTurnCooldown = Math.max(0, v.aiTurnCooldown - dt);
      if (v.x < -285 || v.x > 265 || v.z < -195 || v.z > 195) {
        let diff = Math.atan2(-v.x, -v.z) - v.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
        st = Math.max(-1, Math.min(1, -diff * 2.4));
      } else if (v.aiTurnCooldown <= 0) {
        for (let xi = 0; xi < WORLD.V_ROADS.length; xi++) {
          for (let zi = 0; zi < WORLD.H_ROADS.length; zi++) {
            if (Math.hypot(v.x - WORLD.V_ROADS[xi], v.z - WORLD.H_ROADS[zi]) < 8) {
              v.aiTurnCooldown = 2.5;
              if (Math.random() < 0.35) v.yaw += (Math.random() > 0.5 ? 1 : -1) * (Math.PI / 2);
            }
          }
        }
      }
      if (Math.hypot(v.vx, v.vz) > v.aiTargetSpeed) thr = 0;
      updateVehiclePhysics3D(v, thr, st, false, false, dt, world, null, spawnParticle, rainAmt);
    } else if (v.driver === 'police') {
      if (g.wanted === 0) { v.sirenOn = false; v.driver = 'traffic'; continue; }
      v.sirenOn = true;
      const dx = p.x - v.x, dz = p.z - v.z, d = Math.hypot(dx, dz);
      if (!p.vehicle && d < 26) {
        v.vx *= 0.85; v.vz *= 0.85;
        if (g.peds.filter(pe => pe.role === 'police' && !pe.dead).length < g.wanted * 2) {
          v.driver = null; g.peds.push(createPed3D(scene, v.x + 3.2, v.z + 2, { role: 'police' }));
        }
        continue;
      }
      let diff = Math.atan2(dx, dz) - v.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
      updateVehiclePhysics3D(v, Math.abs(diff) > 1.8 ? -0.5 : 1.0, Math.max(-1, Math.min(1, -diff * 2.8)), false, false, dt, world, null, spawnParticle, rainAmt);
      if (d > 260) { scene.remove(v.mesh); g.vehicles.splice(i, 1); }
    } else if (v.driver === 'emergency' && v.emergencyTarget) {
      const dx = v.emergencyTarget.x - v.x, dz = v.emergencyTarget.z - v.z, d = Math.hypot(dx, dz);
      if (d < 16) { v.vx *= 0.85; v.vz *= 0.85; v.despawnTimer = (v.despawnTimer || 0) + dt; if (v.despawnTimer > 12) { scene.remove(v.mesh); g.vehicles.splice(i, 1); } }
      else {
        let diff = Math.atan2(dx, dz) - v.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
        updateVehiclePhysics3D(v, 0.8, Math.max(-1, Math.min(1, -diff * 2.4)), false, false, dt, world, null, spawnParticle, rainAmt);
      }
    } else if (!v.driver) {
      updateVehiclePhysics3D(v, 0, 0, true, false, dt, world, null, spawnParticle, rainAmt);
    }
  }

  for (let i = g.peds.length - 1; i >= 0; i--) {
    const pe = g.peds[i];
    if (pe.dead) {
      animateCharacter3D(pe, false, false, dt);
      pe.deathTimer -= dt;
      if (pe.deathTimer <= 0 && !pe.missionTag) { scene.remove(pe.mesh); g.peds.splice(i, 1); }
      continue;
    }
    const dx = p.x - pe.x, dz = p.z - pe.z, d = Math.hypot(dx, dz);
    let moving = false;
    if (pe.role === 'civilian') {
      let spd = 3.2;
      if (pe.panicTimer > 0) { pe.panicTimer -= dt; pe.yaw = Math.atan2(-dx, -dz); spd = 9.5; }
      else if (Math.random() < 0.015) pe.yaw += (Math.random() - 0.5) * 1.4;
      const nx = pe.x + Math.sin(pe.yaw) * spd * dt, nz = pe.z + Math.cos(pe.yaw) * spd * dt;
      if (!world.isWater(nx, nz) && !world.collidesBuildings(nx, nz, 0.9)) { pe.x = nx; pe.z = nz; moving = true; }
      else pe.yaw += Math.PI * 0.65;
    } else {
      if (pe.role === 'police' && g.wanted === 0) { scene.remove(pe.mesh); g.peds.splice(i, 1); continue; }
      pe.yaw = Math.atan2(dx, dz);
      if (d > 22 && d < 95) {
        const nx = pe.x + Math.sin(pe.yaw) * 7.8 * dt, nz = pe.z + Math.cos(pe.yaw) * 7.8 * dt;
        if (!world.isWater(nx, nz) && !world.collidesBuildings(nx, nz, 0.9)) { pe.x = nx; pe.z = nz; moving = true; }
      }
      pe.fireCooldown -= dt;
      if (d < 56 && pe.fireCooldown <= 0 && !world.rayHitsBuilding(pe.x, pe.z, p.x, p.z)) {
        pe.fireCooldown = pe.role === 'police' ? 0.92 : 1.08;
        const a = pe.yaw + (Math.random() - 0.5) * 0.14;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.9), new THREE.MeshBasicMaterial({ color: pe.role === 'police' ? '#38bdf8' : '#ff4d6d' }));
        m.position.set(pe.x, pe.y + 1.4, pe.z); m.rotation.y = a; scene.add(m);
        g.bullets.push({ x: pe.x, y: pe.y + 1.4, z: pe.z, vx: Math.sin(a) * 85, vz: Math.cos(a) * 85, damage: pe.role === 'police' ? 7 : 9, life: 0.78, owner: 'enemy', mesh: m });
      }
    }
    pe.y = world.getGroundY(pe.x, pe.z);
    animateCharacter3D(pe, moving, pe.panicTimer > 0, dt);
  }

  // 5-Star Armed VCPD Police Helicopter
  if (g.helicopter && g.helicopter.active) {
    const h = g.helicopter;
    h.rotor.rotation.y += dt * 26;
    const tx = p.x + Math.cos(g.elapsed * 0.7) * 26, tz = p.z + Math.sin(g.elapsed * 0.7) * 26;
    const ang = Math.atan2(tx - h.x, tz - h.z);
    h.yaw = Math.atan2(p.x - h.x, p.z - h.z);
    h.vx += (Math.sin(ang) * 44 - h.vx) * dt * 2; h.vz += (Math.cos(ang) * 44 - h.vz) * dt * 2;
    h.x += h.vx * dt; h.z += h.vz * dt;
    h.mesh.position.set(h.x, 32, h.z); h.mesh.rotation.y = h.yaw;
    h.fireCooldown -= dt;
    if (h.fireCooldown <= 0 && Math.hypot(p.x - h.x, p.z - h.z) < 75) {
      h.fireCooldown = 0.55;
      const a = h.yaw + (Math.random() - 0.5) * 0.14;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.1), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
      m.position.set(h.x, 26, h.z); scene.add(m);
      g.bullets.push({ x: h.x, y: 1.5, z: h.z, vx: Math.sin(a) * 95, vz: Math.cos(a) * 95, damage: 6, life: 0.9, owner: 'enemy', mesh: m });
    }
  }
}

function updateVehicleCollisions() {
  const arr = g.vehicles;
  for (let i = 0; i < arr.length; i++) {
    const a = arr[i];
    for (let j = i + 1; j < arr.length; j++) {
      const b = arr[j];
      if (Math.abs(a.y - b.y) > 3.5) continue;
      const dx = b.x - a.x, dz = b.z - a.z, minD = a.radius + b.radius, d2 = dx * dx + dz * dz;
      if (d2 > 0.001 && d2 < minD * minD) {
        const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, ov = (minD - d) * 0.52;
        a.x -= nx * ov; a.z -= nz * ov; b.x += nx * ov; b.z += nz * ov;
        const imp = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
        if (imp > 0) {
          const jv = imp * 0.65;
          a.vx -= nx * jv; a.vz -= nz * jv; b.vx += nx * jv; b.vz += nz * jv;
          if (imp > 14) {
            const dmg = (imp - 12) * 0.7;
            a.hp -= dmg; b.hp -= dmg;
            if (a.driver === 'player' || b.driver === 'player') {
              audio.playCrash(imp / 50); g.camShake = Math.min(1.2, g.camShake + imp / 55);
              if (a.isPolice || b.isPolice) setWanted(Math.max(g.wanted, 1));
            }
            if (a.hp <= 0) destroyVehicle(a);
            if (b.hp <= 0) destroyVehicle(b);
          }
        }
      }
    }
  }
}

function updateBulletsAndParticles(dt) {
  const p = g.player;
  for (let i = g.bullets.length - 1; i >= 0; i--) {
    const b = g.bullets[i];
    b.x += b.vx * dt;
    b.y += (b.vy || 0) * dt;
    b.z += b.vz * dt;
    b.life -= dt;
    b.mesh.position.set(b.x, b.y, b.z);
    let rem = b.life <= 0;
    // Hit ground surface when aiming down
    if (!rem && b.y <= world.getGroundY(b.x, b.z) + 0.1) {
      rem = true;
      if (b.explosive) createExplosion3D(b.x, b.y, b.z, 22, b.damage);
      else spawnParticle(b.x, b.y + 0.15, b.z, '#ffd166', 0.2, 0.45);
    }
    if (!rem && world.collidesBuildings(b.x, b.z, 0.5, b.y)) {
      rem = true;
      if (b.explosive) createExplosion3D(b.x, b.y, b.z, 22, b.damage);
    }
    if (!rem && b.owner === 'player') {
      for (let k = 0; k < g.peds.length; k++) {
        const pe = g.peds[k];
        if (!pe.dead && Math.hypot(pe.x - b.x, pe.z - b.z) < 1.35 && Math.abs((pe.y + 1.1) - b.y) < 1.45) {
          pe.hp -= b.damage; pe.panicTimer = 8; rem = true;
          hitMarker.classList.remove('hidden'); g.hitMarkerTimer = 0.14;
          if (b.explosive) createExplosion3D(b.x, b.y, b.z, 22, b.damage);
          else if (pe.hp <= 0) killPed(pe);
          break;
        }
      }
      if (!rem) {
        for (let k = 0; k < g.vehicles.length; k++) {
          const v = g.vehicles[k];
          if (v === p.vehicle || v.destroyed) continue;
          if (Math.hypot(v.x - b.x, v.z - b.z) < v.radius + 0.6 && Math.abs((v.y + v.h * 0.6) - b.y) < v.h + 1.2) {
            v.hp -= b.damage * 0.7; rem = true;
            hitMarker.classList.remove('hidden'); g.hitMarkerTimer = 0.14;
            if (!v.bulletproofTires && Math.random() < 0.28) v.flatTires = true;
            if (b.explosive) createExplosion3D(b.x, b.y, b.z, 22, b.damage);
            else if (v.hp <= 0) destroyVehicle(v);
            break;
          }
        }
      }
      if (!rem && g.helicopter && g.helicopter.active && Math.hypot(g.helicopter.x - b.x, g.helicopter.y - b.y, g.helicopter.z - b.z) < 7.5) {
        g.helicopter.hp -= b.damage; rem = true;
        hitMarker.classList.remove('hidden'); g.hitMarkerTimer = 0.14;
        if (b.explosive) createExplosion3D(b.x, b.y, b.z, 22, b.damage);
        if (g.helicopter.hp <= 0) {
          scene.remove(g.helicopter.mesh);
          createExplosion3D(g.helicopter.x, g.helicopter.y, g.helicopter.z, 25, 120);
          g.helicopter = null; g.cash += 3000; toast('VCPD 3D Helicopter shot down! +$3,000', 'gold');
        }
      }
    } else if (!rem && b.owner === 'enemy') {
      if (Math.hypot(p.x - b.x, p.z - b.z) < (p.vehicle ? p.vehicle.radius : 1.1)) {
        if (p.vehicle) { p.vehicle.hp -= b.damage * 0.8; damagePlayer(b.damage * 0.25); }
        else damagePlayer(b.damage);
        rem = true;
      }
    }
    if (rem) { scene.remove(b.mesh); g.bullets.splice(i, 1); }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.mesh.position.x += pt.vx * dt; pt.mesh.position.y += pt.vy * dt; pt.mesh.position.z += pt.vz * dt;
    pt.life -= dt;
    const a = Math.max(0, pt.life / pt.maxLife);
    pt.mesh.material.opacity = a;
    pt.mesh.scale.setScalar(pt.baseScale * (1.7 - a * 0.7));
    if (pt.life <= 0) { scene.remove(pt.mesh); pt.mesh.material.dispose(); particles.splice(i, 1); }
  }
  for (let i = g.spikeStrips.length - 1; i >= 0; i--) {
    g.spikeStrips[i].life -= dt;
    if (g.spikeStrips[i].life <= 0) { scene.remove(g.spikeStrips[i].mesh); g.spikeStrips.splice(i, 1); }
  }
}

function updateWantedSystem(dt) {
  if (g.wanted === 0) return;
  const p = g.player;
  const activeCops = g.vehicles.filter(v => v.isPolice && v.driver === 'police' && !v.destroyed);
  if (activeCops.length < Math.min(6, g.wanted + 1) && Math.random() < 0.035) spawnPoliceUnit();
  if (g.wanted >= 3 && g.roadblockCooldown <= 0 && g.spikeStrips.length < 2 && p.vehicle && Math.hypot(p.vehicle.vx, p.vehicle.vz) > 22) {
    deploySpikeStrip(); g.roadblockCooldown = 20;
  }
  const seen = activeCops.some(v => Math.hypot(v.x - p.x, v.z - p.z) < 75) || (g.helicopter && Math.hypot(g.helicopter.x - p.x, g.helicopter.z - p.z) < 85);
  if (seen) { g.wantedSightTimer = 14 + g.wanted * 2; wantedStarsEl.classList.remove('flashing'); }
  else {
    g.wantedSightTimer -= dt; wantedStarsEl.classList.add('flashing');
    if (g.wantedSightTimer <= 0) { setWanted(0); wantedStarsEl.classList.remove('flashing'); banner('ESCAPED VCPD!', 'WANTED LEVEL CLEARED', 2.2); }
  }
}

function updateMissions(dt) {
  if (!g.currentMission) return;
  const res = g.currentMission.update(g, dt);
  if (!res) return;
  if (res.completed) {
    audio.playMissionPassed(); g.cash += g.currentMission.reward; g.stats.missionsDone++; saveGame(true);
    statusOverlay.classList.remove('hidden'); statusOverlay.classList.add('mission-passed');
    statusText.textContent = 'MISSION PASSED!'; statusSub.textContent = `${g.currentMission.title} • +$${g.currentMission.reward.toLocaleString()}`;
    setTimeout(() => { if (g.mode !== 'wasted') { statusOverlay.classList.add('hidden'); statusOverlay.classList.remove('mission-passed'); } }, 3000);
    startMission(g.missionIndex + 1);
    return;
  }
  missionObjEl.textContent = res.objective;
  g.missionTarget = res.target || null;
  if (!g.robbingStoreId) {
    if (typeof res.progress === 'number') { missionProgWrap.classList.remove('hidden'); missionProgFill.style.width = `${Math.round(res.progress * 100)}%`; }
    else missionProgWrap.classList.add('hidden');
  }
  if (g.customWaypoint && Math.hypot(g.player.x - g.customWaypoint.x, g.player.z - g.customWaypoint.z) < 16) {
    g.customWaypoint = null; toast('Arrived at GPS Waypoint!', 'gold');
  }
}

function syncHud() {
  const p = g.player;
  const h = Math.floor(g.timeOfDay) % 24, m = Math.floor((g.timeOfDay % 1) * 60);
  clockDisplay.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  cashDisplay.textContent = '$' + Math.floor(g.cash).toLocaleString();
  if (g.phoneOpen) updatePhoneHud();

  for (let i = 0; i < 5; i++) starNodes[i].classList.toggle('active', i < g.wanted);
  healthFill.style.width = `${Math.max(0, p.hp)}%`;
  armorFill.style.width = `${Math.max(0, p.armor)}%`;
  focusFill.style.width = `${Math.max(0, p.focus)}%`;
  nitroFill.style.width = `${p.vehicle ? p.vehicle.nitro : p.stamina}%`;

  if (p.vehicle) {
    touchFootBtns.classList.add('hidden');
    touchDriveBtns.classList.remove('hidden');
    const mph = Math.round(Math.hypot(p.vehicle.vx, p.vehicle.vz) * 2.45);
    speedValueEl.textContent = mph;
    gearBadge.textContent = p.vehicle.isHeli ? 'H' : p.vehicle.gear;
    rpmFill.style.width = `${Math.round(p.vehicle.rpm * 100)}%`;
    vehHpFill.style.width = `${Math.max(0, (p.vehicle.hp / p.vehicle.maxHp) * 100)}%`;
    interactPrompt.classList.add('hidden');
  } else {
    touchFootBtns.classList.remove('hidden');
    touchDriveBtns.classList.add('hidden');
    const nearProp = PROPERTIES.find(pr => !pr.owned && Math.hypot(p.x - pr.x, p.z - pr.z) < pr.r + 3);
    if (nearProp) {
      interactPrompt.innerHTML = `Press <kbd>F</kbd> to buy <strong>${nearProp.name}</strong> ($${nearProp.price.toLocaleString()})`;
      interactPrompt.classList.remove('hidden');
      mEnterBtn.textContent = '🏢 BUY';
    } else {
      let nearV = null, md = 16;
      for (let i = 0; i < g.vehicles.length; i++) {
        const v = g.vehicles[i]; if (v.destroyed) continue;
        const d = Math.hypot(v.x - p.x, v.z - p.z);
        if (d < ((v.isBoat || v.isHeli) ? 16 : 9) && d < md) { nearV = v; md = d; }
      }
      if (nearV) {
        interactPrompt.innerHTML = `Press <kbd>F</kbd> to ${nearV.isHeli ? 'fly' : (nearV.isBoat ? 'board' : 'drive')} <strong>${nearV.name}</strong>`;
        interactPrompt.classList.remove('hidden');
        mEnterBtn.textContent = nearV.isHeli ? '🚁 FLY' : (nearV.isBoat ? '🚤 BOARD' : '🚗 DRIVE');
      } else {
        interactPrompt.classList.add('hidden');
        mEnterBtn.textContent = '🚗 ENTER';
      }
    }
  }
}

// Modals & Controls Wiring
function releasePointerLock() {
  if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
}

function togglePhone(force) {
  if (g.mode !== 'playing') return;
  g.phoneOpen = typeof force === 'boolean' ? force : !g.phoneOpen;
  if (g.phoneOpen) releasePointerLock();
  vicePhone.classList.toggle('hidden', !g.phoneOpen);
  if (g.phoneOpen) updatePhoneHud();
  audio.playClick();
}

function toggleMap(force) {
  if (g.mode === 'splash' || g.mode === 'wasted') return;
  const open = typeof force === 'boolean' ? force : g.mode !== 'map';
  if (open) { releasePointerLock(); g.mode = 'map'; pauseModal.classList.add('hidden'); mapModal.classList.remove('hidden'); drawFullMap3D(fullMapCanvas, g); }
  else { mapModal.classList.add('hidden'); g.mode = 'playing'; }
}

function togglePause(force) {
  if (g.mode === 'splash' || g.mode === 'wasted') return;
  const open = typeof force === 'boolean' ? force : g.mode !== 'paused';
  if (open) {
    releasePointerLock();
    g.mode = 'paused'; mapModal.classList.add('hidden'); pauseModal.classList.remove('hidden');
    const own = PROPERTIES.filter(pr => pr.owned).length;
    statsSummary.innerHTML = `
      <strong>Skills:</strong> Driving Lv.${g.skills.driving} &bull; Shooting Lv.${g.skills.shooting} &bull; Flying Lv.${g.skills.flying}<br/>
      <strong>Missions:</strong> ${g.stats.missionsDone} &bull; <strong>Properties:</strong> ${own}/${PROPERTIES.length} &bull; <strong>Stores Robbed:</strong> ${g.stats.storesRobbed}<br/>
      <strong>Stunts:</strong> ${g.stats.stuntsDone}/${STUNT_RAMPS.length} &bull; <strong>Hijacks:</strong> ${g.stats.carsStolen} &bull; <strong>Takedowns:</strong> ${g.stats.takedowns}
    `;
  } else { pauseModal.classList.add('hidden'); g.mode = 'playing'; }
}

function togglePhotoMode() {
  if (g.mode === 'playing') {
    releasePointerLock();
    g.mode = 'photo';
    g.photoPos.copy(camera.position);
    g.photoYaw = g.player.yaw;
    g.photoPitch = 0.2;
    hud.classList.add('hidden'); crosshair.classList.add('hidden');
    photoBar.classList.remove('hidden');
  } else if (g.mode === 'photo') {
    g.mode = 'playing';
    webglRoot.className = '';
    photoBar.classList.add('hidden');
    hud.classList.remove('hidden');
  }
}

function cycleCamera() {
  g.camModeIdx = (g.camModeIdx + 1) % CAM_MODES.length;
  g.camOrbitYaw = 0;
  camPill.textContent = '🎥 ' + CAM_MODES[g.camModeIdx].toUpperCase();
  audio.playClick();
}

// UI Listeners
let selectedChar = 'lucia';
try { if (localStorage.getItem(SAVE_KEY)) continueBtn.classList.remove('hidden'); } catch {}
document.querySelectorAll('.char-pick[data-char]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.char-pick[data-char]').forEach(x => x.classList.remove('active'));
  b.classList.add('active'); selectedChar = b.dataset.char;
}));

document.getElementById('playBtn').addEventListener('click', () => {
  audio.init(); splashScreen.classList.add('hidden'); hud.classList.remove('hidden');
  initWorldEntities(selectedChar, 0); g.mode = 'playing';
  banner('WELCOME TO 3D VICE CITY', 'STATE OF LEONIDA • 2026', 2.8);
});
continueBtn.addEventListener('click', () => {
  audio.init(); splashScreen.classList.add('hidden'); hud.classList.remove('hidden');
  loadGame(); g.mode = 'playing'; banner('WELCOME BACK TO VICE', '3D SAVE LOADED', 2.5);
});
document.getElementById('resetSaveBtn').addEventListener('click', () => {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
  PROPERTIES.forEach(p => { p.owned = false; }); STUNT_RAMPS.forEach(s => { s.done = false; });
  g.cash = 2500; g.skills = { driving: 1, shooting: 1, flying: 1, xpDrive: 0, xpShoot: 0, xpFly: 0 };
  initWorldEntities('lucia', 0); togglePause(false); banner('NEW GAME STARTED', '3D VICE CITY', 2.2);
});

// Heist Planning Board Choices
document.getElementById('heistStealthBtn').addEventListener('click', () => {
  g.heistApproach = 'stealth'; heistModal.classList.add('hidden'); g.mode = 'playing';
  showDialogue('LUCIA', "Smart call. Head to Vice Reserve Bank — we slip in clean and hack the laser vault.");
});
document.getElementById('heistLoudBtn').addEventListener('click', () => {
  g.heistApproach = 'loud'; g.player.ammo = [999, 999, 320, 60, 24, 10, 10]; updateWeaponHud();
  heistModal.classList.add('hidden'); g.mode = 'playing';
  showDialogue('JASON', "Loud & proud! Loaded you up with extra C4 and RPGs — let's hit Vice Reserve Bank!");
});

// Vice Auto Customs 3D Showroom Upgrades
document.getElementById('closeCustomsBtn').addEventListener('click', () => {
  customsModal.classList.add('hidden'); hud.classList.remove('hidden'); g.mode = 'playing';
});
document.querySelectorAll('[data-up]').forEach(btn => btn.addEventListener('click', () => {
  const v = g.player.vehicle; if (!v) return;
  const u = btn.dataset.up;
  const pay = (amt) => { if (g.cash < amt) { toast(`Need $${amt.toLocaleString()}!`, 'pink'); return false; } g.cash -= amt; audio.playCash(); return true; };
  if (u === 'turbo' && !v.turbo && pay(2000)) { v.turbo = true; v.accel *= 1.26; v.maxSpeed *= 1.26; toast('Twin-Turbo fitted!', 'gold'); }
  else if (u === 'armor' && !v.armored && pay(2000)) { v.armored = true; v.maxHp = Math.round(v.maxHp * 1.65); v.hp = v.maxHp; toast('Reinforced Armor fitted!', 'gold'); }
  else if (u === 'tires' && !v.bulletproofTires && pay(1500)) { v.bulletproofTires = true; v.flatTires = false; toast('Bulletproof Tires fitted!', 'gold'); }
  else if (u === 'spoiler' && pay(500)) { v.spoiler = !v.spoiler; if (v.spoilerMesh) v.spoilerMesh.visible = v.spoiler; toast('GT Spoiler toggled!', 'gold'); }
  else if (u.startsWith('paint_') && pay(500)) {
    const map = { paint_pink: '#ff2e97', paint_cyan: '#00f0ff', paint_gold: '#ffb830', paint_black: '#111827' };
    v.color = map[u]; v.primaryMat.color.set(map[u]); toast('Fresh Vice coat painted!', 'gold');
  } else if (u.startsWith('glow_') && pay(1000)) {
    const map = { glow_pink: '#ff2e97', glow_cyan: '#00f0ff', glow_gold: '#ffb830' };
    v.underglow = map[u]; if (v.underglowMat) { v.underglowMat.color.set(map[u]); v.underglowMat.opacity = 0.65; }
    toast('3D Neon Underglow fitted!', 'pink');
  } else if (u === 'repair' && pay(250)) { v.hp = v.maxHp; v.flatTires = false; toast('Repaired to 100%!', 'gold'); }
  customsLabel.textContent = `${v.name} — Cash: $${Math.floor(g.cash).toLocaleString()}`;
}));
document.getElementById('savePersonalBtn').addEventListener('click', () => {
  const v = g.player.vehicle; if (!v) return;
  g.personalCarConfig = { type: v.type, color: v.color, accent: v.accent, turbo: v.turbo, armored: v.armored, bulletproofTires: v.bulletproofTires, spoiler: v.spoiler, underglow: v.underglow };
  saveGame(true); toast(`${v.name} saved as Personal Mechanic Car!`, 'gold');
});

// Vice Phone Apps
document.querySelectorAll('.phone-app').forEach(btn => btn.addEventListener('click', () => {
  const app = btn.dataset.app, p = g.player;
  if (app === 'mechanic') {
    if (g.cash < 500) { toast('Need $500 for Mechanic delivery!', 'pink'); return; }
    g.cash -= 500; audio.playCash();
    g.vehicles.push(createVehicle3D(scene, g.personalCarConfig.type, p.x + Math.sin(p.yaw) * 10, p.z + Math.cos(p.yaw) * 10, p.yaw, g.personalCarConfig));
    toast('Mechanic delivered your personal 3D ride!', 'gold');
  } else if (app === 'bribe') {
    if (g.wanted === 0) { toast('No Wanted Level to clear!'); return; }
    if (g.cash < 1500) { toast('Need $1,500 to bribe VCPD!', 'pink'); return; }
    g.cash -= 1500; setWanted(0); audio.playCash(); banner('VCPD BRIBED', 'WANTED CLEARED (-$1,500)', 2.2);
  } else if (app === 'event') { spawnRandomWorldEvent(g); togglePhone(false); }
  else if (app === 'properties') { toast('Visit purple Property beacons to buy & earn daily passive income!', 'gold'); }
  else if (app === 'weather') { setWeather(WEATHERS[(WEATHERS.indexOf(g.weather) + 1) % 3], true); }
  else if (app === 'save') { saveGame(false); }
  updatePhoneHud();
}));

// Photo Mode Controls
document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => {
  webglRoot.className = b.dataset.filter === 'none' ? '' : 'filter-' + b.dataset.filter;
}));
document.getElementById('snapPhotoBtn').addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = `gta6-vice-3d-${Date.now()}.png`;
  a.href = renderer.domElement.toDataURL('image/png');
  a.click();
  toast('3D Vice City snapshot saved!', 'gold');
});
document.getElementById('exitPhotoBtn').addEventListener('click', togglePhotoMode);

// Cheats
document.querySelectorAll('[data-cheat]').forEach(btn => btn.addEventListener('click', () => {
  const ch = btn.dataset.cheat, p = g.player; audio.playCash();
  if (ch === 'supercar') g.vehicles.push(createVehicle3D(scene, 'cheetah', p.x + 8, p.z, p.yaw, { turbo: true, armored: true, bulletproofTires: true, underglow: '#00f0ff', spoiler: true }));
  else if (ch === 'heli') g.vehicles.push(createVehicle3D(scene, 'maverick', p.x + 12, p.z, p.yaw));
  else if (ch === 'jetski') g.vehicles.push(createVehicle3D(scene, 'jetski', 356, Math.max(-180, Math.min(180, p.z)), 0));
  else if (ch === 'weapons') { p.ammo = [999, 999, 500, 120, 60, 20, 20]; updateWeaponHud(); }
  else if (ch === 'hesoyam') { p.hp = 100; p.armor = 100; g.cash += 25000; if (p.vehicle) { p.vehicle.hp = p.vehicle.maxHp; p.vehicle.flatTires = false; } }
  else if (ch === 'clearstars') setWanted(0);
  else if (ch === 'fiveStars') setWanted(5);
  else if (ch === 'storm') setWeather(g.weather === 'storm' ? 'clear' : 'storm', true);
  toast('CHEAT ACTIVATED!', 'gold'); togglePause(false);
}));

// HUD Buttons
camPill.addEventListener('click', cycleCamera);
weatherPill.addEventListener('click', () => setWeather(WEATHERS[(WEATHERS.indexOf(g.weather) + 1) % 3], true));
partnerBtn.addEventListener('click', () => {
  g.partnerFollow = !g.partnerFollow;
  partnerBtn.classList.toggle('active', g.partnerFollow);
  partnerBtn.textContent = g.partnerFollow ? '🤝 PARTNER: FOLLOW [G]' : '✋ PARTNER: HOLD [G]';
});
document.getElementById('phoneBtn').addEventListener('click', () => togglePhone());
document.getElementById('closePhoneBtn').addEventListener('click', () => togglePhone(false));
document.getElementById('photoBtn').addEventListener('click', togglePhotoMode);
document.getElementById('muteBtn').addEventListener('click', () => { audio.init(); document.getElementById('muteBtn').textContent = audio.toggleMute() ? '🔇' : '🔊'; });
document.getElementById('pauseBtn').addEventListener('click', () => togglePause());
document.getElementById('resumeBtn').addEventListener('click', () => togglePause(false));
document.getElementById('openMapBtn').addEventListener('click', () => toggleMap(true));
document.getElementById('closeMapBtn').addEventListener('click', () => toggleMap(false));

weaponSlotBtns.forEach(b => b.addEventListener('click', () => { g.player.weaponId = Number(b.dataset.w); updateWeaponHud(); audio.playClick(); }));
wheelItems.forEach(b => {
  b.addEventListener('mouseenter', () => { g.player.weaponId = Number(b.dataset.w); updateWeaponHud(); });
  b.addEventListener('click', () => { g.player.weaponId = Number(b.dataset.w); updateWeaponHud(); g.wheelOpen = false; weaponWheel.classList.add('hidden'); });
});

fullMapCanvas.addEventListener('click', (e) => {
  const rect = fullMapCanvas.getBoundingClientRect();
  const wx = WORLD.MIN_X + ((e.clientX - rect.left) / rect.width) * (WORLD.MAX_X - WORLD.MIN_X);
  const wz = WORLD.MIN_Z + ((e.clientY - rect.top) / rect.height) * (WORLD.MAX_Z - WORLD.MIN_Z);
  if (g.customWaypoint && Math.hypot(g.customWaypoint.x - wx, g.customWaypoint.z - wz) < 35) g.customWaypoint = null;
  else { g.customWaypoint = { x: wx, z: wz, color: '#ff2e97', label: 'GPS' }; toast('Turn-by-turn A* GPS route set!', 'pink'); }
  drawFullMap3D(fullMapCanvas, g);
});

// Keyboard & Mouse
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'F9') { e.preventDefault(); togglePhotoMode(); return; }
  if (g.mode === 'splash' && (e.code === 'Enter' || e.code === 'Space')) { document.getElementById('playBtn').click(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (g.mode === 'map') toggleMap(false);
    else if (g.mode === 'customs') { customsModal.classList.add('hidden'); hud.classList.remove('hidden'); g.mode = 'playing'; }
    else if (g.mode === 'photo') togglePhotoMode();
    else if (g.phoneOpen) togglePhone(false);
    else togglePause();
    return;
  }
  if (e.code === 'KeyM') { toggleMap(); return; }
  if (g.mode !== 'playing') return;

  if (e.code === 'KeyX' && !g.wheelOpen) { releasePointerLock(); g.wheelOpen = true; weaponWheel.classList.remove('hidden'); updateWeaponHud(); }
  else if (e.code === 'KeyZ') detonateAllC4();
  else if (e.code === 'KeyC') cycleCamera();
  else if (e.code === 'CapsLock') { e.preventDefault(); g.focusActive = !g.focusActive; toast(g.focusActive ? 'VICE SENSE SLOW-MO ACTIVE!' : 'Normal Time', 'pink'); }
  else if (e.code === 'ControlLeft' && !g.player.vehicle && g.player.dodgeTimer <= 0) { g.player.dodgeTimer = 0.42; audio.playClick(); }
  else if (e.code === 'KeyB') togglePhone();
  else if (e.code === 'KeyG') partnerBtn.click();
  else if (e.code === 'KeyV') setWeather(WEATHERS[(WEATHERS.indexOf(g.weather) + 1) % 3], true);
  else if (e.code === 'Tab') { e.preventDefault(); switchProtagonist(); }
  else if (e.code === 'KeyF' || e.code === 'KeyE') contextInteract();
  else if (e.code === 'KeyQ' && g.player.vehicle && !g.player.vehicle.isHeli) {
    const st = audio.cycleStation(); radioNameEl.textContent = '♪ ' + st.name; banner(st.name, 'VICE RADIO', 1.5);
  } else if (e.code === 'KeyH' && g.player.vehicle) {
    if (g.player.vehicle.isPolice) g.player.vehicle.sirenOn = !g.player.vehicle.sirenOn; else audio.playHorn();
  } else if (e.code === 'KeyT') {
    const stops = [13.0, 18.25, 22.5, 6.2];
    const next = stops.find(s => s > g.timeOfDay + 0.5) || stops[0];
    g.timeOfDay = next;
    banner({ 13.0: 'VICE NOON', 18.25: 'MIAMI SUNSET', 22.5: 'NEON MIDNIGHT', 6.2: 'LEONIDA DAWN' }[next], 'TIME OF DAY', 1.6);
  } else if (e.code === 'KeyN') { document.getElementById('muteBtn').textContent = audio.toggleMute() ? '🔇' : '🔊'; }
  else if (e.code >= 'Digit1' && e.code <= 'Digit7') { g.player.weaponId = Number(e.code.replace('Digit', '')) - 1; updateWeaponHud(); audio.playClick(); }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'KeyX' && g.wheelOpen) { g.wheelOpen = false; weaponWheel.classList.add('hidden'); }
});

renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
renderer.domElement.addEventListener('mousedown', (e) => {
  if (g.mode === 'photo') { mouse.dragging = true; return; }
  if (g.mode !== 'playing') return;
  audio.init();
  // Lock mouse pointer on desktop click for true 360° GTA mouse aiming!
  if (!touch.enabled && !g.wheelOpen && !g.phoneOpen && document.pointerLockElement !== renderer.domElement && renderer.domElement.requestPointerLock) {
    renderer.domElement.requestPointerLock();
  }
  if (e.button === 0) mouse.down = true;
  else if (e.button === 2) {
    mouse.rightDown = true;
    if (g.player.weaponId !== 4) { releasePointerLock(); g.wheelOpen = true; weaponWheel.classList.remove('hidden'); updateWeaponHud(); }
  }
});
window.addEventListener('mouseup', (e) => {
  mouse.dragging = false;
  if (e.button === 0) mouse.down = false;
  if (e.button === 2) { mouse.rightDown = false; if (g.wheelOpen) { g.wheelOpen = false; weaponWheel.classList.add('hidden'); } }
});
window.addEventListener('mousemove', (e) => {
  if (g.mode === 'photo' && mouse.dragging) {
    g.photoYaw -= e.movementX * 0.0045;
    g.photoPitch = Math.max(-0.6, Math.min(0.9, g.photoPitch + e.movementY * 0.004));
    return;
  }
  if (g.mode !== 'playing' || g.wheelOpen || g.phoneOpen) return;
  const sens = document.pointerLockElement === renderer.domElement ? 0.0028 : 0.0045;
  if (!g.player.vehicle) {
    // Mouse directly controls 360° yaw AND full vertical pitch (-49° down to +66° up!)
    g.player.yaw -= e.movementX * sens;
    g.camOrbitPitch = Math.max(-0.85, Math.min(1.15, g.camOrbitPitch - e.movementY * sens));
  } else if (document.pointerLockElement === renderer.domElement || mouse.rightDown) {
    // Free mouse look around vehicle!
    g.camOrbitYaw -= e.movementX * sens;
    g.camOrbitPitch = Math.max(-0.2, Math.min(0.65, g.camOrbitPitch + e.movementY * (sens * 0.55)));
  }
});
window.addEventListener('wheel', (e) => {
  if (g.mode !== 'playing') return;
  g.player.weaponId = (g.player.weaponId + (e.deltaY > 0 ? 1 : -1) + WEAPONS.length) % WEAPONS.length;
  updateWeaponHud();
}, { passive: true });

// Mobile Multi-Touch Event Wiring (Virtual Joystick, Swipe-to-Look & Adaptive Action Pedals!)
touchToggleBtn.addEventListener('click', () => {
  setTouchMode(!touch.enabled);
  toast(touch.enabled ? 'Touch controls enabled!' : 'Touch controls hidden.', 'gold');
});

function updateStickVisual(dx, dy) {
  const maxR = 44;
  const dist = Math.hypot(dx, dy);
  const clamped = Math.min(maxR, dist);
  const ang = Math.atan2(dy, dx);
  const kx = Math.cos(ang) * clamped;
  const ky = Math.sin(ang) * clamped;
  touchStickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
  touch.moveX = Math.abs(kx) < 6 ? 0 : kx / maxR;
  touch.moveY = Math.abs(ky) < 6 ? 0 : ky / maxR;
}

function resetStick() {
  touch.stickId = null;
  touch.moveX = 0;
  touch.moveY = 0;
  touchStickKnob.style.transform = 'translate(0px, 0px)';
}

touchStickZone.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.init();
  touch.stickId = e.pointerId;
  touchStickZone.setPointerCapture(e.pointerId);
  const r = touchStickZone.getBoundingClientRect();
  touch.stickCx = r.left + r.width / 2;
  touch.stickCy = r.top + r.height / 2;
  updateStickVisual(e.clientX - touch.stickCx, e.clientY - touch.stickCy);
});
touchStickZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== touch.stickId) return;
  e.preventDefault();
  updateStickVisual(e.clientX - touch.stickCx, e.clientY - touch.stickCy);
});
touchStickZone.addEventListener('pointerup', (e) => { if (e.pointerId === touch.stickId) resetStick(); });
touchStickZone.addEventListener('pointercancel', (e) => { if (e.pointerId === touch.stickId) resetStick(); });

// Swipe anywhere on 3D Canvas to Aim / Orbit Camera on Mobile!
renderer.domElement.addEventListener('touchstart', (e) => {
  audio.init();
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    if (touch.lookId === null && t.clientX > window.innerWidth * 0.28) {
      touch.lookId = t.identifier;
      touch.lookX = t.clientX;
      touch.lookY = t.clientY;
    }
  }
}, { passive: true });
renderer.domElement.addEventListener('touchmove', (e) => {
  if (touch.lookId === null) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    if (t.identifier === touch.lookId) {
      const dx = t.clientX - touch.lookX;
      const dy = t.clientY - touch.lookY;
      touch.lookX = t.clientX;
      touch.lookY = t.clientY;
      if (g.mode === 'photo') {
        g.photoYaw -= dx * 0.006;
        g.photoPitch = Math.max(-0.6, Math.min(0.9, g.photoPitch + dy * 0.005));
      } else if (g.mode === 'playing') {
        if (!g.player.vehicle) {
          g.player.yaw -= dx * 0.0065;
          g.camOrbitPitch = Math.max(-0.85, Math.min(1.15, g.camOrbitPitch - dy * 0.005));
        } else {
          g.camOrbitYaw -= dx * 0.0055;
        }
      }
    }
  }
}, { passive: true });
renderer.domElement.addEventListener('touchend', (e) => {
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === touch.lookId) touch.lookId = null;
  }
}, { passive: true });

// Hold-button helper for Gas, Brake, Nitro & Fire pedals
function bindHoldBtn(id, onState) {
  const el = document.getElementById(id);
  const start = (e) => { e.preventDefault(); audio.init(); el.classList.add('pressed'); onState(true); };
  const end = (e) => { e.preventDefault(); el.classList.remove('pressed'); onState(false); };
  el.addEventListener('pointerdown', start);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('pointerleave', end);
}
bindHoldBtn('mFireBtn', v => { touch.fire = v; });
bindHoldBtn('mDriveFireBtn', v => { touch.fire = v; });
bindHoldBtn('mGasBtn', v => { touch.gas = v; });
bindHoldBtn('mBrakeBtn', v => { touch.brake = v; });
bindHoldBtn('mNitroBtn', v => { touch.nitro = v; });

document.getElementById('mEnterBtn').addEventListener('click', () => { audio.init(); contextInteract(); });
document.getElementById('mExitBtn').addEventListener('click', () => { audio.init(); contextInteract(); });
document.getElementById('mRollBtn').addEventListener('click', () => {
  if (!g.player.vehicle && g.player.dodgeTimer <= 0) { g.player.dodgeTimer = 0.42; audio.playClick(); }
});
mScopeBtn.addEventListener('click', () => {
  touch.scoping = !touch.scoping;
  mScopeBtn.classList.toggle('pressed', touch.scoping);
  if (touch.scoping && g.player.weaponId !== 4) { g.player.weaponId = 4; updateWeaponHud(); }
});
document.getElementById('mRadioBtn').addEventListener('click', () => {
  if (g.player.vehicle && !g.player.vehicle.isHeli) {
    const st = audio.cycleStation(); radioNameEl.textContent = '♪ ' + st.name; banner(st.name, 'VICE RADIO', 1.5);
  }
});
document.getElementById('mSwitchChar').addEventListener('click', () => switchProtagonist());
document.getElementById('mWheelBtn').addEventListener('click', () => {
  g.wheelOpen = !g.wheelOpen;
  weaponWheel.classList.toggle('hidden', !g.wheelOpen);
  updateWeaponHud();
});
mFocusBtn.addEventListener('click', () => {
  g.focusActive = !g.focusActive;
  mFocusBtn.classList.toggle('active', g.focusActive);
  toast(g.focusActive ? 'VICE SENSE SLOW-MO!' : 'Normal Time', 'pink');
});
mC4Btn.addEventListener('click', () => detonateAllC4());

// Boot Animated 3D World Immediately!
initWorldEntities('lucia', 0);
window.GTA6_3D = g;

let lastT = performance.now();
function loop(now) {
  const rawDt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
  lastT = now;
  update(rawDt);
  composer.render();
  if (g.mode === 'playing') drawMinimap3D(minimapCanvas, g);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
