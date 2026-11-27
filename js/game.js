// Main Game Engine — Loop, Partner Co-Op AI, Storms, Destructible Props, Interiors, Roadblocks, Stores, Properties, Garage, Phone, Weapon Wheel, Save/Load & Gamepad
window.GTA6 = window.GTA6 || {};

(function () {
  const W = GTA6.World;
  const E = GTA6.Entities;
  const R = GTA6.Renderer;
  const A = GTA6.Audio;
  const M = GTA6.Missions;
  const SAVE_KEY = 'gta6_vice_edition_save_v2';

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const minimapCanvas = document.getElementById('minimapCanvas');
  const fullMapCanvas = document.getElementById('fullMapCanvas');

  const splashScreen = document.getElementById('splashScreen');
  const continueBtn = document.getElementById('continueBtn');
  const hud = document.getElementById('hud');
  const mapModal = document.getElementById('mapModal');
  const pauseModal = document.getElementById('pauseModal');
  const garageModal = document.getElementById('garageModal');
  const garageVehLabel = document.getElementById('garageVehLabel');
  const statusOverlay = document.getElementById('statusOverlay');
  const statusText = document.getElementById('statusText');
  const statusSub = document.getElementById('statusSub');

  const missionTagEl = document.getElementById('missionTag');
  const missionTitleEl = document.getElementById('missionTitle');
  const missionObjEl = document.getElementById('missionObjective');
  const missionProgWrap = document.getElementById('missionProgressWrap');
  const missionProgFill = document.getElementById('missionProgressFill');
  const partnerBtn = document.getElementById('partnerBtn');
  const gamepadPill = document.getElementById('gamepadPill');

  const centerBanner = document.getElementById('centerBanner');
  const bannerTitle = document.getElementById('bannerTitle');
  const bannerSub = document.getElementById('bannerSub');

  const charBadge = document.getElementById('charBadge');
  const charBadgeName = document.getElementById('charBadgeName');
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
  const nitroFill = document.getElementById('nitroFill');
  const interactPrompt = document.getElementById('interactPrompt');

  const vehicleHud = document.getElementById('vehicleHud');
  const vehicleNameEl = document.getElementById('vehicleName');
  const radioNameEl = document.getElementById('radioName');
  const speedValueEl = document.getElementById('speedValue');
  const speedUnitEl = document.getElementById('speedUnit');
  const vehHpFill = document.getElementById('vehHpFill');
  const toastStack = document.getElementById('toastStack');
  const statsSummary = document.getElementById('statsSummary');

  const vicePhone = document.getElementById('vicePhone');
  const phoneBank = document.getElementById('phoneBank');
  const phonePropLabel = document.getElementById('phonePropLabel');
  const phoneWeatherLabel = document.getElementById('phoneWeatherLabel');
  const phonePartnerLabel = document.getElementById('phonePartnerLabel');

  const weaponWheel = document.getElementById('weaponWheel');
  const wheelSelectedName = document.getElementById('wheelSelectedName');
  const wheelItems = weaponWheel.querySelectorAll('.wheel-item');

  const keys = Object.create(null);
  const mouse = { x: 0, y: 0, down: false, active: false };
  const padPrev = {};

  const WEATHERS = ['clear', 'rain', 'storm'];

  const state = {
    mode: 'splash', // 'splash' | 'playing' | 'paused' | 'map' | 'garage' | 'wasted'
    elapsed: 0,
    timeOfDay: 18.2,
    lastDayIndex: 0,
    weather: 'clear',
    weatherTimer: 95,
    lightningFlash: 0,
    lightningTimer: 7,
    wheelOpen: false,
    phoneOpen: false,
    partnerFollow: true,
    activeInterior: null,
    interiorPos: { x: 310, y: 340 },
    cash: 2500,
    wanted: 0,
    wantedSightTimer: 0,
    roadblockCooldown: 0,
    storeRobProgress: 0,
    robbingStoreId: null,
    camera: { x: 3280, y: 1740, zoom: 1.0, shake: 0 },
    characters: [],
    activeCharIdx: 0,
    player: null,
    vehicles: [],
    peds: [],
    bullets: [],
    particles: [],
    skids: [],
    craters: [],
    casings: [],
    spikeStrips: [],
    helicopter: null,
    personalCarConfig: { type: 'cheetah', color: '#ff2e97', accent: '#00f0ff', turbo: false, armored: false, underglow: '#ff2e97' },
    missionIndex: 0,
    currentMission: null,
    missionStage: 0,
    missionProgress: 0,
    missionTarget: null,
    customWaypoint: null,
    lastDistrict: '',
    bannerTimer: 0,
    landmarkCooldown: 0,
    autoSaveTimer: 20,
    stats: {
      missionsDone: 0,
      carsStolen: 0,
      stuntsDone: 0,
      copsEvaded: 0,
      takedowns: 0,
      storesRobbed: 0
    },
    ui: { toast, banner },
    setWanted
  };

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;

  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function toast(msg, style) {
    const el = document.createElement('div');
    el.className = 'toast' + (style ? ' ' + style : '');
    el.textContent = msg;
    toastStack.appendChild(el);
    while (toastStack.children.length > 4) toastStack.removeChild(toastStack.firstChild);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 4200);
  }

  function banner(title, sub, duration) {
    bannerTitle.textContent = title;
    bannerSub.textContent = sub || '';
    centerBanner.classList.remove('hidden');
    state.bannerTimer = duration || 2.8;
  }

  // Save / Load (localStorage)
  function hasSavedGame() {
    try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
  }

  function saveGame(silent) {
    try {
      const payload = {
        cash: Math.floor(state.cash),
        missionIndex: state.missionIndex,
        timeOfDay: state.timeOfDay,
        weather: state.weather,
        activeCharIdx: state.activeCharIdx,
        ammo: state.player ? state.player.ammo : [999, 999, 150, 32, 6],
        personalCarConfig: state.personalCarConfig,
        ownedProperties: W.PROPERTIES.filter(p => p.owned).map(p => p.id),
        doneStunts: W.STUNT_JUMPS.filter(s => s.done).map(s => s.id),
        stats: state.stats
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      if (!silent) toast('Game progress saved to Leonida Cloud!', 'gold');
    } catch { /* ignore storage restrictions */ }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      state.cash = typeof d.cash === 'number' ? d.cash : 2500;
      state.timeOfDay = typeof d.timeOfDay === 'number' ? d.timeOfDay : 18.2;
      state.weather = WEATHERS.includes(d.weather) ? d.weather : 'clear';
      if (d.personalCarConfig) state.personalCarConfig = { ...state.personalCarConfig, ...d.personalCarConfig };
      if (Array.isArray(d.ownedProperties)) {
        W.PROPERTIES.forEach(p => { p.owned = d.ownedProperties.includes(p.id); });
      }
      if (Array.isArray(d.doneStunts)) {
        W.STUNT_JUMPS.forEach(s => { s.done = d.doneStunts.includes(s.id); });
      }
      if (d.stats) state.stats = { ...state.stats, ...d.stats };
      initWorldEntities(d.activeCharIdx === 1 ? 'jason' : 'lucia', d.missionIndex || 0);
      if (Array.isArray(d.ammo)) state.player.ammo = d.ammo.slice(0, 5);
      updateWeaponHud();
      updateWeatherHud();
      updatePhoneHud();
      return true;
    } catch {
      return false;
    }
  }

  function setWanted(stars) {
    const clamped = Math.max(0, Math.min(5, Math.floor(stars)));
    if (clamped > state.wanted) {
      state.wantedSightTimer = 14;
      A.playPoliceScanner();
    } else if (clamped === 0 && state.wanted > 0) {
      state.stats.copsEvaded++;
      if (state.helicopter) state.helicopter.active = false;
      state.spikeStrips.length = 0;
      state.vehicles.forEach(v => { if (v.isPolice) v.sirenOn = false; });
    }
    state.wanted = clamped;
    if (clamped >= 5 && (!state.helicopter || !state.helicopter.active)) {
      state.helicopter = E.createHelicopter(state.player.x + 650, state.player.y - 500);
      toast('5-STAR LOCKDOWN! VCPD Police Helicopter deployed!', 'pink');
    }
  }

  function setWeather(w, announce) {
    state.weather = w;
    state.weatherTimer = 95 + Math.random() * 60;
    updateWeatherHud();
    updatePhoneHud();
    if (announce) {
      const labels = { clear: 'VICE SUNSHINE', rain: 'TROPICAL RAIN', storm: 'MIAMI THUNDERSTORM' };
      banner(labels[w], 'WEATHER ALERT', 2.0);
    }
  }

  function cycleWeather() {
    const idx = (WEATHERS.indexOf(state.weather) + 1) % WEATHERS.length;
    setWeather(WEATHERS[idx], true);
  }

  function updateWeatherHud() {
    const map = { clear: '☀ CLEAR', rain: '🌧 RAIN', storm: '⛈ STORM' };
    weatherPill.textContent = map[state.weather] || '☀ CLEAR';
  }

  function togglePartnerFollow() {
    state.partnerFollow = !state.partnerFollow;
    const partner = state.characters[1 - state.activeCharIdx];
    if (!state.partnerFollow && partner && partner.passengerIn) {
      partner.x = partner.passengerIn.x + 36;
      partner.y = partner.passengerIn.y + 12;
      partner.passengerIn = null;
    }
    partnerBtn.classList.toggle('active', state.partnerFollow);
    partnerBtn.textContent = state.partnerFollow ? '🤝 PARTNER: FOLLOW [G]' : '✋ PARTNER: HOLD [G]';
    updatePhoneHud();
    toast(state.partnerFollow ? `${partner.name} is backing you up!` : `${partner.name} is holding position.`, 'gold');
  }

  function initWorldEntities(startCharId, startMissionIdx) {
    state.characters = [
      E.createCharacter('lucia', 'LUCIA', 3255, 1735, '#ff2e97', '#ffd166'),
      E.createCharacter('jason', 'JASON', 3215, 1745, '#00b4d8', '#38ef7d')
    ];
    state.activeCharIdx = startCharId === 'jason' ? 1 : 0;
    state.player = state.characters[state.activeCharIdx];
    state.camera.x = state.player.x;
    state.camera.y = state.player.y;
    state.activeInterior = null;

    state.vehicles = [];
    state.peds = [];
    state.bullets = [];
    state.particles = [];
    state.skids = [];
    state.craters = [];
    state.casings = [];
    state.spikeStrips = [];
    state.helicopter = null;

    // Signature Vice City Fleet: Supercars, Bikes, Boats, Jet Skis & Flyable Helicopters!
    state.vehicles.push(E.createVehicle('cheetah', 3352, 1720, -Math.PI / 2, { color: '#ff2e97', accent: '#00f0ff', underglow: '#ff2e97' }));
    state.vehicles.push(E.createVehicle('banshee', 3288, 1380, Math.PI / 2, { color: '#00f0ff', accent: '#ffffff' }));
    state.vehicles.push(E.createVehicle('sabre', 1580, 1768, 0, { color: '#ffb830', accent: '#1b1026' }));
    state.vehicles.push(E.createVehicle('bike', 3365, 1845, -Math.PI / 2, { color: '#a855f7', accent: '#00f0ff' }));
    state.vehicles.push(E.createVehicle('police', 1520, 2130, 0, { sirenOn: false }));
    // Moored Boats & Fast Beach Jet Skis
    state.vehicles.push(E.createVehicle('boat', 3768, 2120, 0, { color: '#ffffff', accent: '#ff2e97' }));
    state.vehicles.push(E.createVehicle('boat', 1922, 2745, Math.PI, { color: '#ffffff', accent: '#00f0ff' }));
    state.vehicles.push(E.createVehicle('jetski', 3660, 1740, 0, { color: '#00f0ff', accent: '#ff2e97' }));
    state.vehicles.push(E.createVehicle('jetski', 3660, 1320, 0, { color: '#ffb830', accent: '#ff2e97' }));
    // Flyable Vice Maverick Helicopters on Beach & Downtown Helipads!
    state.vehicles.push(E.createVehicle('maverick', W.LANDMARKS.helipad1.x, W.LANDMARKS.helipad1.y, -Math.PI / 2));
    state.vehicles.push(E.createVehicle('maverick', W.LANDMARKS.helipad2.x, W.LANDMARKS.helipad2.y, 0));

    for (let i = 0; i < 24; i++) spawnTrafficVehicle();
    for (let i = 0; i < 38; i++) spawnAmbientPed();

    startMission(startMissionIdx || 0);
    updateWeaponHud();
    updateCharHud();
    updateWeatherHud();
    updatePhoneHud();
  }

  function startMission(index) {
    state.missionIndex = index;
    state.currentMission = M.getMission(index);
    if (state.currentMission.init) state.currentMission.init(state);
    missionTagEl.textContent = state.currentMission.tag;
    missionTitleEl.textContent = state.currentMission.title;
  }

  function spawnTrafficVehicle() {
    const types = ['taxi', 'suv', 'banshee', 'sabre', 'cheetah', 'bike', 'taxi', 'suv'];
    const type = types[Math.floor(Math.random() * types.length)];
    const horiz = Math.random() > 0.5;
    let x, y, angle;
    if (horiz) {
      const ry = W.H_ROADS[Math.floor(Math.random() * W.H_ROADS.length)];
      const dir = Math.random() > 0.5 ? 1 : -1;
      x = 620 + Math.random() * 2550;
      y = ry + (dir > 0 ? 30 : -30);
      angle = dir > 0 ? 0 : Math.PI;
    } else {
      const rx = W.V_ROADS[Math.floor(Math.random() * W.V_ROADS.length)];
      const dir = Math.random() > 0.5 ? 1 : -1;
      x = rx + (dir > 0 ? -30 : 30);
      y = 580 + Math.random() * 1750;
      angle = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    if (state.player && Math.hypot(x - state.player.x, y - state.player.y) < 340) return;
    for (let i = 0; i < state.vehicles.length; i++) {
      if (Math.hypot(x - state.vehicles[i].x, y - state.vehicles[i].y) < 110) return;
    }
    const palette = ['#ff4d8d', '#38bdf8', '#fbbf24', '#a78bfa', '#34d399', '#f8fafc', '#fb7185', '#f97316'];
    const color = type === 'taxi' ? '#facc15' : palette[Math.floor(Math.random() * palette.length)];
    state.vehicles.push(E.createVehicle(type, x, y, angle, { driver: 'traffic', color }));
  }

  function spawnAmbientPed() {
    const horiz = Math.random() > 0.5;
    let x, y;
    if (Math.random() < 0.25) {
      x = 3440 + Math.random() * 140;
      y = 480 + Math.random() * 2000;
    } else if (horiz) {
      const ry = W.H_ROADS[Math.floor(Math.random() * W.H_ROADS.length)];
      x = 580 + Math.random() * 2650;
      y = ry + (Math.random() > 0.5 ? 1 : -1) * (W.HALF_ROAD + 14);
    } else {
      const rx = W.V_ROADS[Math.floor(Math.random() * W.V_ROADS.length)];
      x = rx + (Math.random() > 0.5 ? 1 : -1) * (W.HALF_ROAD + 14);
      y = 520 + Math.random() * 1850;
    }
    if (W.isWater(x, y) || W.collidesBuildings(x, y, 14)) return;
    state.peds.push(E.createPed(x, y));
  }

  function spawnPoliceUnit() {
    const p = state.player;
    const candidates = [];
    W.V_ROADS.forEach(rx => {
      candidates.push({ x: rx, y: Math.max(520, Math.min(2420, p.y - 680)) });
      candidates.push({ x: rx, y: Math.max(520, Math.min(2420, p.y + 680)) });
    });
    W.H_ROADS.forEach(ry => {
      candidates.push({ x: Math.max(560, Math.min(3280, p.x - 740)), y: ry });
      candidates.push({ x: Math.max(560, Math.min(3280, p.x + 740)), y: ry });
    });
    candidates.sort((a, b) => Math.abs(Math.hypot(a.x - p.x, a.y - p.y) - 750) - Math.abs(Math.hypot(b.x - p.x, b.y - p.y) - 750));
    const spot = candidates[0];
    if (!spot) return;
    const unitType = state.wanted >= 4 && Math.random() > 0.45 ? 'swat' : 'police';
    const ang = Math.atan2(p.y - spot.y, p.x - spot.x);
    state.vehicles.push(E.createVehicle(unitType, spot.x, spot.y, ang, { driver: 'police', sirenOn: true }));
  }

  // Deploy VCPD Roadblock + Spike Strip ahead of speeding player at 3★+!
  function deployPoliceRoadblock() {
    const p = state.player;
    if (!p.vehicle || p.vehicle.isBoat || p.vehicle.isHeli) return;
    const aheadX = p.x + Math.cos(p.vehicle.angle) * 560;
    const aheadY = p.y + Math.sin(p.vehicle.angle) * 560;
    // Snap to closest road point ahead
    let bestRx = W.V_ROADS[0], dX = Infinity;
    W.V_ROADS.forEach(rx => { if (Math.abs(rx - aheadX) < dX) { dX = Math.abs(rx - aheadX); bestRx = rx; } });
    let bestRy = W.H_ROADS[0], dY = Infinity;
    W.H_ROADS.forEach(ry => { if (Math.abs(ry - aheadY) < dY) { dY = Math.abs(ry - aheadY); bestRy = ry; } });

    const onVert = dX < dY;
    const rx = onVert ? bestRx : Math.max(560, Math.min(3280, aheadX));
    const ry = onVert ? Math.max(520, Math.min(2420, aheadY)) : bestRy;
    if (Math.hypot(rx - p.x, ry - p.y) < 280) return;

    const stripAng = onVert ? 0 : Math.PI / 2;
    state.spikeStrips.push(E.createSpikeStrip(rx, ry, stripAng));
    // Flank with a parked VCPD blockade cruiser
    const offX = onVert ? 48 : 0;
    const offY = onVert ? 0 : 48;
    state.vehicles.push(E.createVehicle('police', rx + offX, ry + offY, stripAng, { driver: null, sirenOn: true }));
    toast('VCPD deployed a SPIKE STRIP roadblock ahead!', 'pink');
  }

  function createExplosion(x, y, radius, damage) {
    A.playExplosion();
    state.camera.shake = Math.min(26, state.camera.shake + 18);

    // Persistent Scorch Crater!
    state.craters.push({ x, y, r: radius * 0.42 });
    if (state.craters.length > 35) state.craters.shift();

    for (let i = 0; i < 34; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 240;
      const colors = ['#fff59d', '#ffca28', '#ff5722', '#ff2e97', '#424242'];
      state.particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        r: 7 + Math.random() * 14, life: 0.45 + Math.random() * 0.45, maxLife: 0.9, grow: true,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    state.vehicles.forEach(v => {
      const d = Math.hypot(v.x - x, v.y - y);
      if (d < radius && !v.destroyed) {
        const falloff = 1 - d / radius;
        v.hp -= damage * falloff;
        const ang = Math.atan2(v.y - y, v.x - x);
        v.vx += Math.cos(ang) * 320 * falloff;
        v.vy += Math.sin(ang) * 320 * falloff;
        if (v.hp <= 0) destroyVehicle(v);
      }
    });

    state.peds.forEach(pe => {
      if (pe.dead) return;
      const d = Math.hypot(pe.x - x, pe.y - y);
      if (d < radius) {
        pe.hp -= damage * (1 - d / radius);
        if (pe.hp <= 0) killPed(pe);
      }
    });

    const pd = Math.hypot(state.player.x - x, state.player.y - y);
    if (pd < radius) damagePlayer(damage * 0.55 * (1 - pd / radius));
    if (state.wanted < 2) setWanted(state.wanted + 1);
  }

  function destroyVehicle(v) {
    if (v.destroyed) return;
    v.destroyed = true;
    v.hp = 0;
    v.sirenOn = false;
    v.driver = null;
    v.despawnTimer = 18;
    state.characters.forEach(ch => {
      if (ch.vehicle === v) { ch.vehicle = null; ch.x = v.x + 38; ch.y = v.y; damagePlayer(45); }
      if (ch.passengerIn === v) { ch.passengerIn = null; ch.x = v.x - 38; ch.y = v.y; }
    });
    createExplosion(v.x, v.y, 130, 120);
  }

  function killPed(pe) {
    if (pe.dead) return;
    pe.dead = true;
    pe.deathTimer = 14;
    state.stats.takedowns++;
    const reward = pe.role === 'enemy' ? 250 : pe.role === 'police' ? 150 : 65;
    state.cash += reward;
    A.playCash();
    if (pe.role === 'police') setWanted(Math.max(state.wanted, Math.min(5, state.wanted + 1)));
    else if (pe.role === 'civilian') setWanted(Math.max(state.wanted, 1));
  }

  function damagePlayer(amount) {
    const p = state.player;
    if (p.invulnTimer > 0 || state.mode !== 'playing' || state.activeInterior) return;
    let rem = amount;
    if (p.armor > 0) {
      const absorb = Math.min(p.armor, rem * 0.7);
      p.armor -= absorb;
      rem -= absorb;
    }
    p.hp -= rem;
    state.camera.shake = Math.min(18, state.camera.shake + 5);
    if (p.hp <= 0) triggerWasted(false);
  }

  function triggerWasted(busted) {
    if (state.mode === 'wasted') return;
    state.mode = 'wasted';
    A.playWasted();
    A.setRadioActive(false);
    statusOverlay.classList.remove('hidden', 'mission-passed');
    statusText.textContent = busted ? 'BUSTED' : 'WASTED';
    statusSub.textContent = busted ? 'VCPD released you on bail (-$300)' : 'Ocean View Hospital patched you up (-$250)';
    state.cash = Math.max(0, state.cash - (busted ? 300 : 250));

    setTimeout(() => {
      const p = state.player;
      if (p.vehicle) { p.vehicle.driver = null; p.vehicle = null; }
      state.characters.forEach(c => { c.passengerIn = null; });
      const spot = busted ? W.LANDMARKS.vcpd : W.LANDMARKS.hospital;
      p.x = spot.x; p.y = spot.y + 42;
      p.hp = p.maxHp; p.armor = Math.max(p.armor, 40); p.invulnTimer = 2.5;
      setWanted(0);
      state.vehicles = state.vehicles.filter(v => !(v.isPolice && v.driver === 'police'));
      state.peds = state.peds.filter(pe => pe.role !== 'police');
      statusOverlay.classList.add('hidden');
      state.mode = 'playing';
      toast('Back on the streets of Vice City.', 'gold');
    }, 2800);
  }

  function showMissionPassed(mission) {
    A.playMissionPassed();
    state.cash += mission.reward;
    state.stats.missionsDone++;
    saveGame(true);
    statusOverlay.classList.remove('hidden');
    statusOverlay.classList.add('mission-passed');
    statusText.textContent = 'MISSION PASSED!';
    statusSub.textContent = `${mission.title}  •  +$${mission.reward.toLocaleString()}`;
    setTimeout(() => {
      if (state.mode !== 'wasted') {
        statusOverlay.classList.add('hidden');
        statusOverlay.classList.remove('mission-passed');
      }
    }, 3000);
  }

  function fireWeapon(shooter, overrideAngle, forceWeaponId) {
    const p = shooter || state.player;
    if (p.fireCooldown > 0 || state.activeInterior) return;

    let wId = typeof forceWeaponId === 'number' ? forceWeaponId : p.weaponId;
    if ((p.vehicle || p.passengerIn) && (wId === 0 || wId === 4)) wId = p.ammo[2] > 0 ? 2 : 1;
    const w = E.WEAPONS[wId];

    if (p === state.player && !w.infinite && p.ammo[wId] <= 0) {
      toast(`${w.name} out of ammo! Visit Ammu-Nation.`, 'pink');
      p.weaponId = 1;
      updateWeaponHud();
      return;
    }

    p.fireCooldown = w.fireRate;
    if (p === state.player && !w.infinite) p.ammo[wId]--;
    A.playShot(wId);

    const aimAng = typeof overrideAngle === 'number' ? overrideAngle : p.angle;
    if (w.melee) {
      state.peds.forEach(pe => {
        if (!pe.dead && Math.hypot(pe.x - p.x, pe.y - p.y) < w.range) {
          pe.hp -= w.damage; pe.panicTimer = 8;
          if (pe.hp <= 0) killPed(pe);
        }
      });
      return;
    }

    const mx = p.x + Math.cos(aimAng) * 18;
    const my = p.y + Math.sin(aimAng) * 18;
    state.particles.push({ x: mx, y: my, vx: 0, vy: 0, r: w.explosive ? 9 : 6, life: 0.08, maxLife: 0.08, color: '#fff59d' });

    // Eject spinning brass shell casing!
    if (!w.explosive) {
      const side = aimAng + Math.PI / 2;
      state.casings.push({
        x: p.x + Math.cos(side) * 8,
        y: p.y + Math.sin(side) * 8,
        vx: Math.cos(side) * (35 + Math.random() * 35),
        vy: Math.sin(side) * (35 + Math.random() * 35),
        angle: Math.random() * Math.PI * 2,
        life: 6.0
      });
      if (state.casings.length > 90) state.casings.shift();
    }

    for (let i = 0; i < w.pellets; i++) {
      const ang = aimAng + (Math.random() - 0.5) * w.spread;
      state.bullets.push({
        x: mx, y: my, vx: Math.cos(ang) * w.speed, vy: Math.sin(ang) * w.speed,
        damage: w.damage, life: w.range / w.speed, owner: 'player', explosive: !!w.explosive, color: w.color
      });
    }

    state.peds.forEach(pe => {
      if (!pe.dead && pe.role === 'civilian' && Math.hypot(pe.x - p.x, pe.y - p.y) < 320) pe.panicTimer = 7;
    });

    if (p === state.player) updateWeaponHud();
  }

  // Unified Context Action (`F` / `E`): Exit/Interact Interior, Buy Property, Enter Interior, Enter/Exit Vehicle!
  function contextInteract() {
    const p = state.player;

    // 1. Inside an Interior Room?
    if (state.activeInterior) {
      const inter = state.activeInterior;
      const ip = state.interiorPos;
      // Exit Mat at bottom
      if (Math.hypot(ip.x - inter.roomW / 2, ip.y - (inter.roomH - 36)) < 68) {
        p.x = inter.exitX; p.y = inter.exitY;
        state.activeInterior = null;
        banner('VICE CITY STREETS', inter.name, 1.5);
        A.playClick();
        return;
      }
      // Action counter at top
      if (Math.hypot(ip.x - inter.roomW / 2, ip.y - 132) < 62) {
        if (inter.actionCooldown > 0) {
          toast('Already collected — come back later!', 'pink');
          return;
        }
        if (inter.theme === 'club') {
          state.cash += 750;
          inter.actionCooldown = 60;
          A.playCash();
          toast('VIP Malibu Club bar tab collected! +$750', 'gold');
        } else if (inter.theme === 'hotel') {
          p.hp = 100; p.armor = 100;
          inter.actionCooldown = 30;
          A.playCash();
          toast('Ocean View Suite Lounge — Health & Armor 100%!', 'gold');
        } else if (inter.theme === 'armory') {
          if (state.cash < 350) { toast('Need $350 for full restock!', 'pink'); return; }
          state.cash -= 350;
          p.armor = 100; p.ammo[2] = 240; p.ammo[3] = 48; p.ammo[4] = 8;
          inter.actionCooldown = 10;
          A.playCash();
          updateWeaponHud();
          toast('Ammu-Nation Armory restocked full ammo & armor (-$350)!', 'gold');
        }
        return;
      }
      return;
    }

    // 2. If in vehicle, exit vehicle!
    if (p.vehicle) {
      const v = p.vehicle;
      if (v.isHeli && (v.zHeight > 28 || W.isWater(v.x, v.y))) {
        toast('Hold SPACE to touch down over dry ground before exiting the helicopter!', 'pink');
        return;
      }
      const sideX = v.x - Math.sin(v.angle) * (v.h * 0.9 + 14);
      const sideY = v.y + Math.cos(v.angle) * (v.h * 0.9 + 14);
      if (v.isBoat) {
        let exitX = sideX, exitY = sideY, foundDry = !W.isWater(exitX, exitY);
        for (let r = 24; r <= 125 && !foundDry; r += 16) {
          for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
            const tx = v.x + Math.cos(a) * r, ty = v.y + Math.sin(a) * r;
            if (!W.isWater(tx, ty) && !W.collidesBuildings(tx, ty, 12)) { exitX = tx; exitY = ty; foundDry = true; break; }
          }
        }
        if (!foundDry) { toast('Pull up closer to a pier or Vice Beach to disembark!', 'pink'); return; }
        p.x = exitX; p.y = exitY;
      } else {
        p.x = W.collidesBuildings(sideX, sideY, 12) ? v.x + Math.sin(v.angle) * (v.h + 14) : sideX;
        p.y = W.collidesBuildings(sideX, sideY, 12) ? v.y - Math.cos(v.angle) * (v.h + 14) : sideY;
      }
      v.driver = null;
      p.vehicle = null;
      // Partner exits vehicle too
      const partner = state.characters[1 - state.activeCharIdx];
      if (partner && partner.passengerIn === v) {
        partner.passengerIn = null;
        partner.x = p.x - 24; partner.y = p.y + 16;
      }
      A.setRadioActive(false);
      vehicleHud.classList.add('hidden');
      return;
    }

    // 3. Buy Property?
    for (let i = 0; i < W.PROPERTIES.length; i++) {
      const pr = W.PROPERTIES[i];
      if (!pr.owned && Math.hypot(p.x - pr.x, p.y - pr.y) < pr.r + 14) {
        if (state.cash >= pr.price) {
          state.cash -= pr.price;
          pr.owned = true;
          A.playMissionPassed();
          banner('PROPERTY PURCHASED!', `${pr.name} • +$${pr.income.toLocaleString()}/DAY`, 3.0);
          updatePhoneHud();
          saveGame(true);
        } else {
          toast(`Need $${pr.price.toLocaleString()} to buy ${pr.name}!`, 'pink');
        }
        return;
      }
    }

    // 4. Enter Walkable Interior Door?
    for (let i = 0; i < W.INTERIORS.length; i++) {
      const it = W.INTERIORS[i];
      if (Math.hypot(p.x - it.doorX, p.y - it.doorY) < 42) {
        state.activeInterior = it;
        state.interiorPos = { x: it.roomW / 2, y: it.roomH - 76 };
        banner(it.name, it.sub, 2.2);
        A.playClick();
        return;
      }
    }

    // 5. Enter / Hijack Nearest Vehicle, Boat, Jet Ski or Helicopter
    let best = null, bestDist = 115;
    for (let i = 0; i < state.vehicles.length; i++) {
      const v = state.vehicles[i];
      if (v.destroyed) continue;
      const d = Math.hypot(v.x - p.x, v.y - p.y);
      const maxR = (v.isBoat || v.isHeli) ? 115 : 80;
      if (d < maxR && d < bestDist) { best = v; bestDist = d; }
    }

    if (best) {
      if (best.driver === 'traffic' || best.driver === 'police' || best.driver === 'racer') {
        state.stats.carsStolen++;
        state.peds.push(E.createPed(best.x + 28, best.y + 18, { role: best.isPolice ? 'police' : 'civilian' }));
        if (best.isPolice) {
          setWanted(Math.max(state.wanted, 2));
          toast('You jacked a VCPD cruiser! 2-Star Wanted!', 'pink');
        } else if (Math.random() < 0.45 && state.wanted === 0) {
          setWanted(1);
        }
      }
      best.driver = 'player';
      p.vehicle = best;
      p.x = best.x; p.y = best.y;

      // Partner hops in as co-op gunner if Following!
      const partner = state.characters[1 - state.activeCharIdx];
      if (state.partnerFollow && partner && !best.isBike && !best.isJetSki && Math.hypot(partner.x - p.x, partner.y - p.y) < 380) {
        partner.passengerIn = best;
        toast(`${partner.name} hopped in as co-op gunner!`, 'gold');
      }

      A.setRadioActive(!best.isHeli);
      vehicleHud.classList.remove('hidden');
      vehicleNameEl.textContent = best.name.toUpperCase();
      speedUnitEl.textContent = best.isHeli ? 'KTS' : 'MPH';
      radioNameEl.textContent = best.isHeli ? '🚁 AIRSPACE' : '♪ ' + A.getStation().name;
      banner(best.name.toUpperCase(), best.isHeli ? 'HOLD SPACE TO LAND • SHIFT BOOST' : (best.isBoat ? 'VICE MARINE' : A.getStation().name), 2.0);
    }
  }

  function switchProtagonist() {
    if (state.activeInterior) return;
    const oldP = state.player;
    state.activeCharIdx = (state.activeCharIdx + 1) % state.characters.length;
    state.player = state.characters[state.activeCharIdx];
    // If new player was riding shotgun, swap seats seamlessly!
    if (state.player.passengerIn) {
      const v = state.player.passengerIn;
      state.player.passengerIn = null;
      state.player.vehicle = v;
      oldP.vehicle = null;
      oldP.passengerIn = v;
    }
    updateCharHud();
    updateWeaponHud();
    if (state.player.vehicle) {
      A.setRadioActive(!state.player.vehicle.isHeli);
      vehicleHud.classList.remove('hidden');
      vehicleNameEl.textContent = state.player.vehicle.name.toUpperCase();
    } else {
      A.setRadioActive(false);
      vehicleHud.classList.add('hidden');
    }
    banner(state.player.name, 'PROTAGONIST SWITCH', 1.6);
    A.playClick();
  }

  function updateCharHud() {
    charBadgeName.textContent = state.player.name;
    charBadge.className = 'char-badge ' + state.player.id;
  }

  function updateWeaponHud() {
    const p = state.player;
    const w = E.WEAPONS[p.weaponId];
    weaponNameEl.textContent = w.name;
    weaponAmmoEl.textContent = w.infinite ? '∞' : p.ammo[p.weaponId];
    weaponSlotBtns.forEach(btn => btn.classList.toggle('active', Number(btn.dataset.w) === p.weaponId));
    wheelItems.forEach(btn => btn.classList.toggle('active', Number(btn.dataset.w) === p.weaponId));
    wheelSelectedName.textContent = w.name;
  }

  function updatePhoneHud() {
    phoneBank.textContent = '$' + Math.floor(state.cash).toLocaleString();
    const ownedCount = W.PROPERTIES.filter(p => p.owned).length;
    const daily = W.PROPERTIES.filter(p => p.owned).reduce((s, p) => s + p.income, 0);
    phonePropLabel.textContent = `Properties (${ownedCount}/${W.PROPERTIES.length}) • $${daily.toLocaleString()}/day`;
    phoneWeatherLabel.textContent = 'Weather: ' + state.weather.toUpperCase();
    phonePartnerLabel.textContent = 'Partner AI: ' + (state.partnerFollow ? 'FOLLOW' : 'HOLD');
  }

  // Native Gamepad Polling
  function readGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads[0];
    if (!gp) {
      gamepadPill.classList.add('hidden');
      return null;
    }
    gamepadPill.classList.remove('hidden');
    const dz = v => (Math.abs(v) < 0.18 ? 0 : v);
    const pressed = idx => !!(gp.buttons[idx] && gp.buttons[idx].pressed);
    const edge = idx => {
      const now = pressed(idx);
      const hit = now && !padPrev[idx];
      padPrev[idx] = now;
      return hit;
    };
    if (edge(3)) contextInteract(); // Y / Triangle
    if (edge(13)) switchProtagonist(); // D-Pad Down
    if (edge(8)) toggleMap(); // Select / Back
    if (edge(9)) togglePause(); // Start
    if (edge(4)) { state.player.weaponId = (state.player.weaponId + 4) % 5; updateWeaponHud(); } // LB
    if (edge(5)) { state.player.weaponId = (state.player.weaponId + 1) % 5; updateWeaponHud(); } // RB
    return {
      lx: dz(gp.axes[0] || 0),
      ly: dz(gp.axes[1] || 0),
      rx: dz(gp.axes[2] || 0),
      ry: dz(gp.axes[3] || 0),
      rt: gp.buttons[7] ? gp.buttons[7].value : 0,
      lt: gp.buttons[6] ? gp.buttons[6].value : 0,
      a: pressed(0),
      b: pressed(1),
      x: pressed(2)
    };
  }

  // Main Update Tick
  function update(rawDt) {
    // Slow-motion time dilation when Radial Weapon Wheel is open!
    const dt = state.wheelOpen ? rawDt * 0.22 : rawDt;
    state.elapsed += dt;

    if (state.mode === 'splash') {
      state.camera.x = 2900 + Math.cos(state.elapsed * 0.14) * 520;
      state.camera.y = 1480 + Math.sin(state.elapsed * 0.11) * 440;
      state.camera.zoom = 0.85;
      updateTrafficAndPeds(dt, false);
      return;
    }

    if (state.mode !== 'playing') return;

    const pad = readGamepad();

    // Update cooldowns on stores & interiors
    W.STORES.forEach(st => { if (st.cooldown > 0) st.cooldown = Math.max(0, st.cooldown - dt); });
    W.INTERIORS.forEach(it => { if (it.actionCooldown > 0) it.actionCooldown = Math.max(0, it.actionCooldown - dt); });

    // Inside Walkable Interior Room Movement
    if (state.activeInterior) {
      const inter = state.activeInterior;
      const ip = state.interiorPos;
      let ix = ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0) + (pad ? pad.lx : 0);
      let iy = ((keys['KeyS'] || keys['ArrowDown']) ? 1 : 0) - ((keys['KeyW'] || keys['ArrowUp']) ? 1 : 0) + (pad ? pad.ly : 0);
      const len = Math.hypot(ix, iy);
      if (len > 0.1) {
        ip.x = Math.max(26, Math.min(inter.roomW - 26, ip.x + (ix / Math.max(1, len)) * 185 * dt));
        ip.y = Math.max(96, Math.min(inter.roomH - 26, ip.y + (iy / Math.max(1, len)) * 185 * dt));
        state.player.angle = Math.atan2(iy, ix);
      }
      // Show helpful prompt inside room
      if (Math.hypot(ip.x - inter.roomW / 2, ip.y - (inter.roomH - 36)) < 68) {
        interactPrompt.innerHTML = 'Press <kbd>F</kbd> to exit back to Vice City';
        interactPrompt.classList.remove('hidden');
      } else if (Math.hypot(ip.x - inter.roomW / 2, ip.y - 132) < 62) {
        interactPrompt.innerHTML = `Press <kbd>F</kbd> — ${inter.actionLabel}`;
        interactPrompt.classList.remove('hidden');
      } else {
        interactPrompt.classList.add('hidden');
      }
      if (state.bannerTimer > 0) {
        state.bannerTimer -= rawDt;
        if (state.bannerTimer <= 0) centerBanner.classList.add('hidden');
      }
      A.updateContinuous({ rainIntensity: 0, surfIntensity: 0, timeSec: state.elapsed });
      syncHud();
      return;
    }

    // Time of Day & Daily Property Income Deposit!
    const prevHour = state.timeOfDay;
    state.timeOfDay = (state.timeOfDay + dt * 0.045) % 24;
    if (state.timeOfDay < prevHour) {
      const dailyIncome = W.PROPERTIES.filter(pr => pr.owned).reduce((s, pr) => s + pr.income, 0);
      if (dailyIncome > 0) {
        state.cash += dailyIncome;
        A.playCash();
        banner('PROPERTY PAYDAY!', `+$${dailyIncome.toLocaleString()} DEPOSITED`, 2.6);
        saveGame(true);
      }
    }

    // Dynamic Weather & Lightning Storms
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      const nextW = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
      setWeather(nextW, false);
    }
    if (state.weather === 'storm') {
      state.lightningTimer -= dt;
      if (state.lightningTimer <= 0) {
        state.lightningFlash = 1.0;
        state.lightningTimer = 7 + Math.random() * 11;
        A.playThunder();
      }
    }
    if (state.lightningFlash > 0) state.lightningFlash = Math.max(0, state.lightningFlash - rawDt * 3.2);

    const rainSlip = state.weather === 'storm' ? 1.0 : state.weather === 'rain' ? 0.6 : 0;

    // Auto-save timer
    state.autoSaveTimer -= rawDt;
    if (state.autoSaveTimer <= 0) {
      state.autoSaveTimer = 22;
      saveGame(true);
    }

    const p = state.player;
    if (p.fireCooldown > 0) p.fireCooldown -= dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (state.landmarkCooldown > 0) state.landmarkCooldown -= dt;
    if (state.roadblockCooldown > 0) state.roadblockCooldown -= dt;

    // 1. Player Controls (Keyboard + Gamepad!)
    const moveUp = keys['KeyW'] || keys['ArrowUp'];
    const moveDown = keys['KeyS'] || keys['ArrowDown'];
    const moveLeft = keys['KeyA'] || keys['ArrowLeft'];
    const moveRight = keys['KeyD'] || keys['ArrowRight'];
    const boostKey = keys['ShiftLeft'] || keys['ShiftRight'] || (pad && pad.b);
    const brakeKey = keys['Space'] || (pad && pad.a);

    if (p.vehicle) {
      const v = p.vehicle;
      const throttle = Math.max(-1, Math.min(1, ((moveUp ? 1 : 0) - (moveDown ? 1 : 0)) + (pad ? (pad.rt - pad.lt) : 0)));
      const steer = Math.max(-1, Math.min(1, ((moveRight ? 1 : 0) - (moveLeft ? 1 : 0)) + (pad ? pad.lx : 0)));
      E.updateVehiclePhysics(v, throttle, steer, brakeKey, boostKey, dt, W, state.particles, state.skids, rainSlip);
      p.x = v.x; p.y = v.y;

      if (pad && (Math.abs(pad.rx) > 0.2 || Math.abs(pad.ry) > 0.2)) {
        p.angle = Math.atan2(pad.ry, pad.rx);
      } else if (mouse.active) {
        const wx = state.camera.x + (mouse.x - viewW / 2) / state.camera.zoom;
        const wy = state.camera.y + (mouse.y - viewH / 2) / state.camera.zoom;
        p.angle = Math.atan2(wy - p.y, wx - p.x);
      } else {
        p.angle = v.angle;
      }

      const spd = Math.hypot(v.vx, v.vy);
      if (!v.isBoat && !v.isHeli) {
        // Stunt Jumps
        if (v.stuntAirTime <= 0 && spd > 330) {
          W.STUNT_JUMPS.forEach(sj => {
            if (Math.hypot(v.x - sj.x, v.y - sj.y) < 38) {
              v.stuntAirTime = 0.85;
              if (!sj.done) {
                sj.done = true; state.stats.stuntsDone++; state.cash += 1000; A.playCash();
                banner('STUNT JUMP COMPLETED!', `${sj.name.toUpperCase()} • +$1,000`, 2.6);
                saveGame(true);
              } else {
                banner('INSANE AIR!', sj.name.toUpperCase(), 1.5);
              }
            }
          });
        }
        // Check Spike Strips!
        for (let i = state.spikeStrips.length - 1; i >= 0; i--) {
          const sp = state.spikeStrips[i];
          if (!v.flatTires && Math.hypot(v.x - sp.x, v.y - sp.y) < 46) {
            v.flatTires = true;
            sp.triggered = true;
            A.playTirePop();
            state.camera.shake = Math.min(20, state.camera.shake + 12);
            toast('TIRES BLOWN BY VCPD SPIKE STRIP! Hit Pay \'n\' Spray or steal a new ride!', 'pink');
          }
        }
        // Destructible Streetlamps, Hydrants, Umbrellas & Crates!
        if (spd > 95) checkPropDestruction(v);
      }

      if (spd > 150 && !v.isHeli) {
        state.peds.forEach(pe => {
          if (!pe.dead && Math.hypot(pe.x - v.x, pe.y - v.y) < v.radius + pe.radius) {
            killPed(pe); A.playCrash(0.35);
          }
        });
      }
      if (v.hp <= 0) destroyVehicle(v);
    } else {
      let ix = ((moveRight ? 1 : 0) - (moveLeft ? 1 : 0)) + (pad ? pad.lx : 0);
      let iy = ((moveDown ? 1 : 0) - (moveUp ? 1 : 0)) + (pad ? pad.ly : 0);
      const len = Math.hypot(ix, iy);
      let speed = 185;
      if (boostKey && len > 0.1 && p.stamina > 2) {
        speed = 275; p.stamina = Math.max(0, p.stamina - 32 * dt);
      } else {
        p.stamina = Math.min(100, p.stamina + 22 * dt);
      }
      if (len > 0.1) {
        const norm = Math.max(1, len);
        const nx = p.x + (ix / norm) * speed * dt;
        const ny = p.y + (iy / norm) * speed * dt;
        if (!W.isWater(nx, ny)) { p.x = nx; p.y = ny; }
        p.walkPhase += dt * 10;
        if (!mouse.active && (!pad || Math.hypot(pad.rx, pad.ry) < 0.2)) p.angle = Math.atan2(iy, ix);
      }
      W.resolveBuildingCollision(p, p.radius);
      if (pad && Math.hypot(pad.rx, pad.ry) > 0.2) {
        p.angle = Math.atan2(pad.ry, pad.rx);
      } else if (mouse.active) {
        const wx = state.camera.x + (mouse.x - viewW / 2) / state.camera.zoom;
        const wy = state.camera.y + (mouse.y - viewH / 2) / state.camera.zoom;
        p.angle = Math.atan2(wy - p.y, wx - p.x);
      }
    }

    if ((mouse.down || keys['KeyJ'] || (pad && !p.vehicle && pad.rt > 0.4)) && !state.wheelOpen && !state.phoneOpen) {
      fireWeapon(p);
    }

    // 2. Partner Co-Op AI (Follow on foot, ride shotgun & auto-gun enemies!)
    updatePartnerAI(dt);

    // 3. Landmarks, Custom Garage & Store Robberies
    checkLandmarksAndStores(dt);

    // 4. World Entities, Hydrants, Traffic, Police & Missions
    updateHydrantsAndSpikes(dt);
    updateTrafficAndPeds(dt, true, rainSlip);
    updateVehicleCollisions();
    updateBullets(dt);
    updateParticlesAndSkids(dt);
    updateWantedSystem(dt);
    updateMissions(dt);

    // 5. Camera Follow (zooms out smoothly at Helicopter altitude!)
    const spd = p.vehicle ? Math.hypot(p.vehicle.vx, p.vehicle.vy) : 0;
    const heliZoomOffset = p.vehicle && p.vehicle.isHeli ? p.vehicle.zHeight * 0.0024 : 0;
    const lookAhead = p.vehicle ? 0.24 : 0;
    const targetX = p.x + (p.vehicle ? p.vehicle.vx * lookAhead : 0);
    const targetY = p.y + (p.vehicle ? p.vehicle.vy * lookAhead : 0);
    const targetZoom = p.vehicle ? Math.max(0.62, 1.0 - spd / 2100 - heliZoomOffset) : 1.05;

    state.camera.x += (targetX - state.camera.x) * Math.min(1, dt * 7.5);
    state.camera.y += (targetY - state.camera.y) * Math.min(1, dt * 7.5);
    state.camera.zoom += (targetZoom - state.camera.zoom) * Math.min(1, dt * 3.5);
    if (state.camera.shake > 0.1) {
      state.camera.x += (Math.random() - 0.5) * state.camera.shake;
      state.camera.y += (Math.random() - 0.5) * state.camera.shake;
      state.camera.shake *= Math.pow(0.02, dt);
    } else state.camera.shake = 0;

    // 6. Enhanced Procedural Audio Update (Engine, Heli Chop, Sirens, Tire Screech, Rain & Ocean Surf!)
    let nearestSiren = 9999;
    state.vehicles.forEach(v => {
      if (v.isPolice && v.sirenOn && !v.destroyed) {
        const d = Math.hypot(v.x - p.x, v.y - p.y);
        if (d < nearestSiren) nearestSiren = d;
      }
    });
    const sirenVol = nearestSiren < 900 ? Math.max(0, 1 - nearestSiren / 900) : 0;
    const driftInt = p.vehicle && p.vehicle.drifting && !p.vehicle.isBoat && !p.vehicle.isHeli ? Math.min(1, spd / 360) : 0;
    const surfInt = p.x > 3340 ? Math.min(1, (p.x - 3340) / 300) : 0;
    A.updateContinuous({
      speedRatio: p.vehicle ? spd / p.vehicle.maxSpeed : 0,
      inVehicle: !!p.vehicle,
      inHeli: !!(p.vehicle && p.vehicle.isHeli),
      sirenIntensity: sirenVol,
      driftIntensity: driftInt,
      rainIntensity: rainSlip,
      surfIntensity: surfInt,
      timeSec: state.elapsed
    });

    // 7. District Banner & HUD Sync
    const dist = W.getDistrict(p.x, p.y);
    if (dist.name !== state.lastDistrict) {
      state.lastDistrict = dist.name;
      districtLabel.textContent = dist.name;
      if (state.elapsed > 1.5 && state.bannerTimer <= 0) banner(dist.name, dist.sub, 2.4);
    }
    if (state.bannerTimer > 0) {
      state.bannerTimer -= rawDt;
      if (state.bannerTimer <= 0) centerBanner.classList.add('hidden');
    }

    syncHud();
  }

  function checkPropDestruction(v) {
    // Streetlamps
    for (let i = 0; i < W.streetlamps.length; i++) {
      const l = W.streetlamps[i];
      if (!l.broken && Math.hypot(v.x - l.x, v.y - l.y) < v.radius + 8) {
        l.broken = true;
        l.fallAngle = v.angle;
        A.playCrash(0.28);
        for (let s = 0; s < 6; s++) {
          state.particles.push({
            x: l.x, y: l.y, vx: (Math.random() - 0.5) * 180, vy: (Math.random() - 0.5) * 180,
            r: 2.5, life: 0.35, maxLife: 0.35, color: '#ffe082'
          });
        }
      }
    }
    // Fire Hydrants!
    for (let i = 0; i < W.hydrants.length; i++) {
      const hy = W.hydrants[i];
      if (!hy.spraying && Math.hypot(v.x - hy.x, v.y - hy.y) < v.radius + 8) {
        hy.spraying = true;
        hy.sprayTimer = 18;
        A.playCrash(0.25);
        toast('Fire hydrant busted!', 'cyan');
      }
    }
    // Beach Umbrellas & Port Crates
    for (let i = 0; i < W.props.length; i++) {
      const pr = W.props[i];
      if (pr.broken) continue;
      if ((pr.type === 'umbrella' || pr.type === 'crate') && Math.hypot(v.x - pr.x, v.y - pr.y) < v.radius + 14) {
        pr.broken = true;
        A.playCrash(0.2);
        for (let s = 0; s < 8; s++) {
          state.particles.push({
            x: pr.x, y: pr.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160,
            r: 3.5, life: 0.45, maxLife: 0.45, color: pr.color || '#ca8a04'
          });
        }
      }
    }
  }

  function updateHydrantsAndSpikes(dt) {
    W.hydrants.forEach(hy => {
      if (hy.spraying) {
        hy.sprayTimer -= dt;
        if (Math.random() < 0.4) {
          state.particles.push({
            x: hy.x + (Math.random() - 0.5) * 8, y: hy.y + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 55, vy: (Math.random() - 0.5) * 55,
            r: 4 + Math.random() * 4, life: 0.45, maxLife: 0.45, color: 'rgba(150, 245, 255, 0.72)'
          });
        }
        if (hy.sprayTimer <= 0) hy.spraying = false;
      }
    });
    for (let i = state.spikeStrips.length - 1; i >= 0; i--) {
      state.spikeStrips[i].life -= dt;
      if (state.spikeStrips[i].life <= 0) state.spikeStrips.splice(i, 1);
    }
  }

  function updatePartnerAI(dt) {
    const p = state.player;
    const partner = state.characters[1 - state.activeCharIdx];
    if (!partner) return;
    if (partner.fireCooldown > 0) partner.fireCooldown -= dt;

    if (state.partnerFollow) {
      if (p.vehicle && !p.vehicle.isBike && !p.vehicle.isJetSki) {
        if (!partner.passengerIn && Math.hypot(partner.x - p.x, partner.y - p.y) < 340) {
          partner.passengerIn = p.vehicle;
        }
      } else if (partner.passengerIn && !p.vehicle) {
        partner.passengerIn = null;
        partner.x = p.x - 26; partner.y = p.y + 18;
      }

      if (partner.passengerIn) {
        partner.x = partner.passengerIn.x;
        partner.y = partner.passengerIn.y;
      } else {
        const dx = p.x - partner.x;
        const dy = p.y - partner.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 650) {
          // Teleport catch-up if player sped far away
          partner.x = p.x - 42; partner.y = p.y + 20;
        } else if (dist > 56) {
          const ang = Math.atan2(dy, dx);
          const nx = partner.x + Math.cos(ang) * 182 * dt;
          const ny = partner.y + Math.sin(ang) * 182 * dt;
          if (!W.isWater(nx, ny)) { partner.x = nx; partner.y = ny; }
          partner.angle = ang;
          W.resolveBuildingCollision(partner, partner.radius);
        }
      }

      // Auto-shoot nearest hostile enemy or active chasing police!
      let target = null, bestD = 380;
      for (let i = 0; i < state.peds.length; i++) {
        const pe = state.peds[i];
        if (pe.dead) continue;
        if (pe.role === 'enemy' || (pe.role === 'police' && state.wanted > 0)) {
          const d = Math.hypot(pe.x - partner.x, pe.y - partner.y);
          if (d < bestD && !W.rayHitsBuilding(partner.x, partner.y, pe.x, pe.y)) { bestD = d; target = pe; }
        }
      }
      if (target && partner.fireCooldown <= 0) {
        const ang = Math.atan2(target.y - partner.y, target.x - partner.x);
        partner.angle = ang;
        fireWeapon(partner, ang, 2); // Fires Vice SMG bursts!
        partner.fireCooldown = 0.28;
      }
    }
  }

  function checkLandmarksAndStores(dt) {
    const p = state.player;
    const lms = W.LANDMARKS;

    // Convenience Store Robberies!
    let inStore = null;
    for (let i = 0; i < W.STORES.length; i++) {
      const st = W.STORES[i];
      if (st.cooldown <= 0 && !p.vehicle && Math.hypot(p.x - st.x, p.y - st.y) < st.r) {
        inStore = st;
        break;
      }
    }
    if (inStore) {
      state.robbingStoreId = inStore.id;
      state.storeRobProgress = Math.min(1, state.storeRobProgress + dt / 2.8);
      missionProgWrap.classList.remove('hidden');
      missionProgFill.style.width = `${Math.round(state.storeRobProgress * 100)}%`;
      if (state.storeRobProgress >= 1) {
        state.storeRobProgress = 0;
        state.robbingStoreId = null;
        inStore.cooldown = 90;
        state.cash += inStore.payout;
        state.stats.storesRobbed++;
        setWanted(Math.max(state.wanted, 2));
        A.playCash();
        banner('STORE ROBBED!', `${inStore.name} • +$${inStore.payout.toLocaleString()}`, 2.4);
        saveGame(true);
      }
    } else if (state.robbingStoreId) {
      state.storeRobProgress = 0;
      state.robbingStoreId = null;
    }

    if (state.landmarkCooldown > 0) return;

    // Pay 'n' Spray (repairs flat tires too!)
    [lms.payNSpray1, lms.payNSpray2].forEach(pns => {
      if (p.vehicle && !p.vehicle.isHeli && Math.hypot(p.x - pns.x, p.y - pns.y) < pns.r) {
        if (state.cash >= 250 || state.wanted > 0 || p.vehicle.hp < p.vehicle.maxHp || p.vehicle.flatTires) {
          state.cash = Math.max(0, state.cash - 250);
          p.vehicle.hp = p.vehicle.maxHp;
          p.vehicle.flatTires = false;
          const neonPaint = ['#ff2e97', '#00f0ff', '#ffb830', '#38ef7d', '#a855f7', '#ffffff'];
          p.vehicle.color = neonPaint[Math.floor(Math.random() * neonPaint.length)];
          setWanted(0);
          A.playCash();
          banner("PAY 'N' SPRAY", 'REPAIRED, NEW TIRES & WANTED CLEARED!', 2.4);
          state.landmarkCooldown = 5.0;
        }
      }
    });

    // Custom Garage at Starfish Safehouse
    if (p.vehicle && !p.vehicle.isBoat && !p.vehicle.isHeli && Math.hypot(p.x - lms.garage.x, p.y - lms.garage.y) < lms.garage.r) {
      state.landmarkCooldown = 6.0;
      openGarageModal();
      return;
    }

    // Ammu-Nation Drive-thru
    const ammu = lms.ammuNation;
    if (Math.hypot(p.x - ammu.x, p.y - ammu.y) < ammu.r) {
      if (state.cash >= 400 && (p.armor < 100 || p.ammo[2] < 200 || p.ammo[3] < 40 || p.ammo[4] < 8)) {
        state.cash -= 400; p.armor = 100; p.ammo[2] = 240; p.ammo[3] = 48; p.ammo[4] = 8;
        A.playCash(); updateWeaponHud();
        banner('AMMU-NATION', 'FULL ARMOR & WEAPON AMMO RESTOCKED (-$400)', 2.4);
        state.landmarkCooldown = 5.0;
      }
    }

    // Safehouse Heal
    if (Math.hypot(p.x - lms.safehouse.x, p.y - lms.safehouse.y) < lms.safehouse.r && p.hp < p.maxHp) {
      p.hp = p.maxHp; A.playCash();
      toast('Rested at Starfish Safehouse — Health 100%!', 'gold');
      state.landmarkCooldown = 5.0;
    }
  }

  function openGarageModal() {
    if (!state.player.vehicle) return;
    state.mode = 'garage';
    garageVehLabel.textContent = `Customizing: ${state.player.vehicle.name} (Cash: $${Math.floor(state.cash).toLocaleString()})`;
    garageModal.classList.remove('hidden');
  }

  function applyGarageUpgrade(up) {
    const v = state.player.vehicle;
    if (!v) return;
    if (up === 'turbo') {
      if (v.turbo) { toast('Twin-Turbo already installed!'); return; }
      if (state.cash < 2000) { toast('Need $2,000 for Twin-Turbo!', 'pink'); return; }
      state.cash -= 2000; v.turbo = true; v.accel *= 1.25; v.maxSpeed *= 1.25;
      toast('Twin-Turbo installed! +25% speed!', 'gold');
    } else if (up === 'armor') {
      if (v.armored) { toast('Reinforced Armor already installed!'); return; }
      if (state.cash < 2000) { toast('Need $2,000 for Reinforced Armor!', 'pink'); return; }
      state.cash -= 2000; v.armored = true; v.maxHp = Math.round(v.maxHp * 1.6); v.hp = v.maxHp;
      toast('Reinforced Armor installed! +60% durability!', 'gold');
    } else if (up.startsWith('glow_')) {
      if (state.cash < 1000) { toast('Need $1,000 for Neon Underglow!', 'pink'); return; }
      state.cash -= 1000;
      v.underglow = up === 'glow_pink' ? '#ff2e97' : up === 'glow_cyan' ? '#00f0ff' : '#ffb830';
      toast('Neon Underglow installed!', 'pink');
    } else if (up === 'repair') {
      if (state.cash < 250) { toast('Need $250 to repair!', 'pink'); return; }
      state.cash -= 250; v.hp = v.maxHp; v.flatTires = false;
      toast('Vehicle repaired & fresh tires fitted!', 'gold');
    }
    A.playCash();
    garageVehLabel.textContent = `Customizing: ${v.name} (Cash: $${Math.floor(state.cash).toLocaleString()})`;
  }

  function updateTrafficAndPeds(dt, combatActive, rainSlip) {
    const p = state.player;
    const trafficCount = state.vehicles.filter(v => v.driver === 'traffic' && !v.missionTag).length;
    if (trafficCount < 20 && Math.random() < 0.08) spawnTrafficVehicle();
    const civCount = state.peds.filter(pe => pe.role === 'civilian' && !pe.dead).length;
    if (civCount < 30 && Math.random() < 0.08) spawnAmbientPed();

    for (let i = state.vehicles.length - 1; i >= 0; i--) {
      const v = state.vehicles[i];
      if (v.destroyed) {
        v.despawnTimer -= dt;
        if (v.despawnTimer <= 0 && !v.missionTag) state.vehicles.splice(i, 1);
        continue;
      }

      if (v.driver === 'traffic') {
        let throttle = 0.65, steer = 0;
        const fx = Math.cos(v.angle), fy = Math.sin(v.angle);
        for (let j = 0; j < state.vehicles.length; j++) {
          if (i === j) continue;
          const o = state.vehicles[j];
          const dx = o.x - v.x, dy = o.y - v.y, dist = Math.hypot(dx, dy);
          if (dist < 110 && (dx * fx + dy * fy) / (dist || 1) > 0.72) { throttle = -0.35; break; }
        }
        v.aiTurnCooldown = Math.max(0, v.aiTurnCooldown - dt);
        const outX = v.x < W.V_ROADS[0] + 15 || v.x > W.V_ROADS[W.V_ROADS.length - 1] - 15;
        const outY = v.y < W.H_ROADS[0] + 15 || v.y > W.H_ROADS[W.H_ROADS.length - 1] - 15;
        if (outX || outY) {
          let diff = Math.atan2(1480 - v.y, 1920 - v.x) - v.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          steer = Math.max(-1, Math.min(1, diff * 2.5));
        } else if (v.aiTurnCooldown <= 0) {
          for (let xi = 0; xi < W.V_ROADS.length; xi++) {
            for (let yi = 0; yi < W.H_ROADS.length; yi++) {
              if (Math.hypot(v.x - W.V_ROADS[xi], v.y - W.H_ROADS[yi]) < 36) {
                v.aiTurnCooldown = 2.4;
                if (Math.random() < 0.35) v.angle += (Math.random() > 0.5 ? 1 : -1) * (Math.PI / 2);
              }
            }
          }
        }
        if (Math.hypot(v.vx, v.vy) > v.aiTargetSpeed) throttle = 0;
        E.updateVehiclePhysics(v, throttle, steer, false, false, dt, W, state.particles, state.skids, rainSlip);
      } else if (v.driver === 'police' && combatActive) {
        if (state.wanted === 0) { v.sirenOn = false; v.driver = 'traffic'; continue; }
        v.sirenOn = true;
        const dx = p.x - v.x, dy = p.y - v.y, dist = Math.hypot(dx, dy);
        if (!p.vehicle && dist < 170) {
          v.vx *= 0.85; v.vy *= 0.85;
          if (state.peds.filter(pe => pe.role === 'police' && !pe.dead).length < state.wanted * 2) {
            v.driver = null;
            state.peds.push(E.createPed(v.x + 24, v.y + 18, { role: 'police' }));
          }
          continue;
        }
        let diff = Math.atan2(dy, dx) - v.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        E.updateVehiclePhysics(v, Math.abs(diff) > 1.8 ? -0.5 : 1.0, Math.max(-1, Math.min(1, diff * 2.8)), false, false, dt, W, state.particles, state.skids, rainSlip);
        if (dist > 1900) state.vehicles.splice(i, 1);
      } else if (!v.driver) {
        E.updateVehiclePhysics(v, 0, 0, true, false, dt, W, state.particles, state.skids, rainSlip);
      }
    }

    for (let i = state.peds.length - 1; i >= 0; i--) {
      const pe = state.peds[i];
      if (pe.dead) {
        pe.deathTimer -= dt;
        if (pe.deathTimer <= 0 && !pe.missionTag) state.peds.splice(i, 1);
        continue;
      }
      const dx = p.x - pe.x, dy = p.y - pe.y, dist = Math.hypot(dx, dy);
      if (pe.role === 'civilian') {
        let spd = 48;
        if (pe.panicTimer > 0) { pe.panicTimer -= dt; pe.angle = Math.atan2(-dy, -dx); spd = 135; }
        else if (Math.random() < 0.015) pe.angle += (Math.random() - 0.5) * 1.4;
        const nx = pe.x + Math.cos(pe.angle) * spd * dt, ny = pe.y + Math.sin(pe.angle) * spd * dt;
        if (!W.isWater(nx, ny) && !W.collidesBuildings(nx, ny, pe.radius)) { pe.x = nx; pe.y = ny; }
        else pe.angle += Math.PI * 0.65;
      } else if ((pe.role === 'police' || pe.role === 'enemy') && combatActive) {
        if (pe.role === 'police' && state.wanted === 0) { state.peds.splice(i, 1); continue; }
        pe.angle = Math.atan2(dy, dx);
        const desired = pe.role === 'police' ? 150 : 185;
        if (dist > desired && dist < 720) {
          const nx = pe.x + Math.cos(pe.angle) * 115 * dt, ny = pe.y + Math.sin(pe.angle) * 115 * dt;
          if (!W.isWater(nx, ny) && !W.collidesBuildings(nx, ny, pe.radius)) { pe.x = nx; pe.y = ny; }
        }
        if (pe.role === 'police' && !p.vehicle && dist < 24 && state.wanted > 0) damagePlayer(22 * dt);
        pe.fireCooldown -= dt;
        if (dist < 420 && pe.fireCooldown <= 0 && !W.rayHitsBuilding(pe.x, pe.y, p.x, p.y)) {
          pe.fireCooldown = pe.role === 'police' ? 0.9 : 1.05;
          const a = pe.angle + (Math.random() - 0.5) * 0.16;
          state.bullets.push({
            x: pe.x + Math.cos(a) * 14, y: pe.y + Math.sin(a) * 14,
            vx: Math.cos(a) * 620, vy: Math.sin(a) * 620,
            damage: pe.role === 'police' ? 7 : 9, life: 0.72, owner: 'enemy',
            color: pe.role === 'police' ? '#38bdf8' : '#ff4d6d'
          });
        }
      }
    }

    if (state.helicopter && state.helicopter.active && combatActive) {
      const h = state.helicopter;
      h.rotorAngle += dt * 26;
      const targetX = p.x + Math.cos(state.elapsed * 0.7) * 180;
      const targetY = p.y + Math.sin(state.elapsed * 0.7) * 180;
      const ang = Math.atan2(targetY - h.y, targetX - h.x);
      h.angle = Math.atan2(p.y - h.y, p.x - h.x);
      h.vx += (Math.cos(ang) * 340 - h.vx) * dt * 2.2;
      h.vy += (Math.sin(ang) * 340 - h.vy) * dt * 2.2;
      h.x += h.vx * dt; h.y += h.vy * dt;
      h.fireCooldown -= dt;
      if (h.fireCooldown <= 0 && Math.hypot(p.x - h.x, p.y - h.y) < 520) {
        h.fireCooldown = 0.45;
        const a = h.angle + (Math.random() - 0.5) * 0.14;
        state.bullets.push({ x: h.x, y: h.y, vx: Math.cos(a) * 740, vy: Math.sin(a) * 740, damage: 6, life: 0.85, owner: 'enemy', color: '#38bdf8' });
      }
    }
  }

  function updateVehicleCollisions() {
    const arr = state.vehicles;
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];
      for (let j = i + 1; j < arr.length; j++) {
        const b = arr[j];
        if (Math.abs(a.zHeight - b.zHeight) > 18) continue;
        const dx = b.x - a.x, dy = b.y - a.y, minDist = a.radius + b.radius, d2 = dx * dx + dy * dy;
        if (d2 > 0.01 && d2 < minDist * minDist) {
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, overlap = (minDist - d) * 0.52;
          a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
          const impact = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (impact > 0) {
            const impulse = impact * 0.65;
            a.vx -= nx * impulse; a.vy -= ny * impulse; b.vx += nx * impulse; b.vy += ny * impulse;
            if (impact > 140) {
              const dmg = (impact - 120) * 0.05;
              a.hp -= dmg; b.hp -= dmg;
              if (a.driver === 'player' || b.driver === 'player') {
                A.playCrash(impact / 500);
                state.camera.shake = Math.min(12, state.camera.shake + impact / 65);
                if (a.isPolice || b.isPolice) setWanted(Math.max(state.wanted, 1));
              }
              if (a.hp <= 0) destroyVehicle(a);
              if (b.hp <= 0) destroyVehicle(b);
            }
          }
        }
      }
    }
  }

  function updateBullets(dt) {
    const p = state.player;
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      let remove = b.life <= 0;
      if (!remove && W.collidesBuildings(b.x, b.y, 3)) {
        remove = true;
        if (b.explosive) createExplosion(b.x, b.y, 145, b.damage);
      }
      if (!remove && b.owner === 'player') {
        for (let k = 0; k < state.peds.length; k++) {
          const pe = state.peds[k];
          if (!pe.dead && Math.hypot(pe.x - b.x, pe.y - b.y) < pe.radius + 5) {
            pe.hp -= b.damage; pe.panicTimer = 8; remove = true;
            if (b.explosive) createExplosion(b.x, b.y, 145, b.damage);
            else if (pe.hp <= 0) killPed(pe);
            break;
          }
        }
        if (!remove) {
          for (let k = 0; k < state.vehicles.length; k++) {
            const v = state.vehicles[k];
            if (v === p.vehicle || v.destroyed) continue;
            if (Math.hypot(v.x - b.x, v.y - b.y) < v.radius + 4) {
              v.hp -= b.damage * 0.7; remove = true;
              if (b.explosive) createExplosion(b.x, b.y, 145, b.damage);
              else if (v.hp <= 0) destroyVehicle(v);
              break;
            }
          }
        }
        if (!remove && state.helicopter && state.helicopter.active && Math.hypot(state.helicopter.x - b.x, state.helicopter.y - b.y) < 36) {
          state.helicopter.hp -= b.damage; remove = true;
          if (b.explosive) createExplosion(b.x, b.y, 145, b.damage);
          if (state.helicopter.hp <= 0) {
            state.helicopter.active = false;
            createExplosion(state.helicopter.x, state.helicopter.y, 150, 120);
            toast('VCPD Helicopter shot down! +$2,500', 'gold'); state.cash += 2500;
          }
        }
      } else if (!remove && b.owner === 'enemy') {
        if (Math.hypot(p.x - b.x, p.y - b.y) < (p.vehicle ? p.vehicle.radius : p.radius + 4)) {
          if (p.vehicle) { p.vehicle.hp -= b.damage * 0.8; damagePlayer(b.damage * 0.25); }
          else damagePlayer(b.damage);
          remove = true;
        }
      }
      if (remove) state.bullets.splice(i, 1);
    }
  }

  function updateParticlesAndSkids(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.casings.length - 1; i >= 0; i--) {
      const c = state.casings[i];
      c.x += c.vx * dt; c.y += c.vy * dt;
      c.vx *= Math.pow(0.05, dt); c.vy *= Math.pow(0.05, dt);
      c.angle += dt * 6; c.life -= dt;
      if (c.life <= 0) state.casings.splice(i, 1);
    }
    while (state.skids.length > 420) state.skids.shift();
  }

  function updateWantedSystem(dt) {
    if (state.wanted === 0) return;
    const p = state.player;
    const activeCops = state.vehicles.filter(v => v.isPolice && v.driver === 'police' && !v.destroyed);
    const maxCops = Math.min(6, state.wanted + 1);
    if (activeCops.length < maxCops && Math.random() < 0.035) spawnPoliceUnit();

    // Deploy VCPD Roadblocks & Spike Strips at 3★+!
    if (state.wanted >= 3 && state.roadblockCooldown <= 0 && state.spikeStrips.length < 3 && p.vehicle && Math.hypot(p.vehicle.vx, p.vehicle.vy) > 220) {
      deployPoliceRoadblock();
      state.roadblockCooldown = 18;
    }

    const seen = activeCops.some(v => Math.hypot(v.x - p.x, v.y - p.y) < 520) ||
                 (state.helicopter && state.helicopter.active && Math.hypot(state.helicopter.x - p.x, state.helicopter.y - p.y) < 560);
    if (seen) {
      state.wantedSightTimer = 14 + state.wanted * 2;
      wantedStarsEl.classList.remove('flashing');
    } else {
      state.wantedSightTimer -= dt;
      wantedStarsEl.classList.add('flashing');
      if (state.wantedSightTimer <= 0) {
        setWanted(0);
        wantedStarsEl.classList.remove('flashing');
        banner('ESCAPED VCPD!', 'WANTED LEVEL CLEARED', 2.2);
      }
    }
  }

  function updateMissions(dt) {
    if (!state.currentMission) return;
    const res = state.currentMission.update(state, dt);
    if (!res) return;
    if (res.completed) {
      showMissionPassed(state.currentMission);
      startMission(state.missionIndex + 1);
      return;
    }
    missionObjEl.textContent = res.objective;
    state.missionTarget = res.target || null;
    if (!state.robbingStoreId) {
      if (typeof res.progress === 'number') {
        missionProgWrap.classList.remove('hidden');
        missionProgFill.style.width = `${Math.round(res.progress * 100)}%`;
      } else {
        missionProgWrap.classList.add('hidden');
      }
    }
    if (state.customWaypoint && Math.hypot(state.player.x - state.customWaypoint.x, state.player.y - state.customWaypoint.y) < 85) {
      state.customWaypoint = null;
      toast('Arrived at GPS Waypoint!', 'gold');
    }
  }

  function syncHud() {
    const p = state.player;
    const hrs = Math.floor(state.timeOfDay) % 24;
    const mins = Math.floor((state.timeOfDay % 1) * 60);
    clockDisplay.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    cashDisplay.textContent = '$' + Math.floor(state.cash).toLocaleString();
    if (state.phoneOpen) updatePhoneHud();

    for (let i = 0; i < 5; i++) starNodes[i].classList.toggle('active', i < state.wanted);
    healthFill.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    armorFill.style.width = `${Math.max(0, (p.armor / p.maxArmor) * 100)}%`;
    nitroFill.style.width = `${p.vehicle ? p.vehicle.nitro : p.stamina}%`;

    if (state.activeInterior) return;

    if (p.vehicle) {
      const mph = Math.round(Math.hypot(p.vehicle.vx, p.vehicle.vy) * 0.28);
      speedValueEl.textContent = mph;
      vehHpFill.style.width = `${Math.max(0, (p.vehicle.hp / p.vehicle.maxHp) * 100)}%`;
      interactPrompt.classList.add('hidden');
    } else {
      // Context prompt priority: Property -> Interior -> Nearest Vehicle
      const nearProp = W.PROPERTIES.find(pr => !pr.owned && Math.hypot(p.x - pr.x, p.y - pr.y) < pr.r + 14);
      const nearDoor = W.INTERIORS.find(it => Math.hypot(p.x - it.doorX, p.y - it.doorY) < 42);
      if (nearProp) {
        interactPrompt.innerHTML = `Press <kbd>F</kbd> to buy <strong>${nearProp.name}</strong> ($${nearProp.price.toLocaleString()})`;
        interactPrompt.classList.remove('hidden');
      } else if (nearDoor) {
        interactPrompt.innerHTML = `Press <kbd>F</kbd> to enter <strong>${nearDoor.name}</strong>`;
        interactPrompt.classList.remove('hidden');
      } else {
        let nearV = null, minD = 115;
        for (let i = 0; i < state.vehicles.length; i++) {
          const v = state.vehicles[i];
          if (v.destroyed) continue;
          const d = Math.hypot(v.x - p.x, v.y - p.y);
          if (d < ((v.isBoat || v.isHeli) ? 115 : 80) && d < minD) { nearV = v; minD = d; }
        }
        if (nearV) {
          const verb = nearV.isHeli ? 'fly' : (nearV.isBoat ? 'board' : (nearV.driver ? 'hijack' : 'drive'));
          interactPrompt.innerHTML = `Press <kbd>F</kbd> to ${verb} <strong>${nearV.name}</strong>`;
          interactPrompt.classList.remove('hidden');
        } else {
          interactPrompt.classList.add('hidden');
        }
      }
    }
  }

  // Vice Phone Actions
  function handlePhoneApp(app) {
    const p = state.player;
    A.playClick();
    if (app === 'mechanic') {
      if (state.cash < 500) { toast('Need $500 for Mechanic delivery!', 'pink'); return; }
      state.cash -= 500;
      const cfg = state.personalCarConfig;
      const sx = p.x + Math.cos(p.angle) * 75, sy = p.y + Math.sin(p.angle) * 75;
      state.vehicles.push(E.createVehicle(cfg.type, sx, sy, p.angle, cfg));
      A.playCash();
      toast('Mechanic delivered your personal tuned ride!', 'gold');
    } else if (app === 'bribe') {
      if (state.wanted === 0) { toast('You have no Wanted Level to clear!'); return; }
      if (state.cash < 1500) { toast('Need $1,500 to bribe VCPD!', 'pink'); return; }
      state.cash -= 1500;
      setWanted(0);
      A.playCash();
      banner('VCPD BRIBED', 'WANTED LEVEL CLEARED (-$1,500)', 2.2);
    } else if (app === 'properties') {
      const owned = W.PROPERTIES.filter(pr => pr.owned);
      if (owned.length === 0) {
        toast('Buy Club 305, Starfish Villa, or Vice Port Docks (purple beacons)!', 'gold');
      } else {
        toast(`Owned: ${owned.map(o => o.name).join(', ')}`, 'gold');
      }
    } else if (app === 'weather') {
      cycleWeather();
    } else if (app === 'partner') {
      togglePartnerFollow();
    } else if (app === 'save') {
      saveGame(false);
    }
    updatePhoneHud();
  }

  // Cheats Handler
  function applyCheat(cheat) {
    const p = state.player;
    A.playCash();
    if (cheat === 'supercar') {
      const ang = p.vehicle ? p.vehicle.angle : p.angle;
      state.vehicles.push(E.createVehicle('cheetah', p.x + Math.cos(ang) * 72, p.y + Math.sin(ang) * 72, ang, {
        color: '#ff2e97', accent: '#00f0ff', turbo: true, armored: true, underglow: '#00f0ff'
      }));
      toast('CHEAT: Tuned Neon Cheetah Vice spawned!', 'pink');
    } else if (cheat === 'heli') {
      state.vehicles.push(E.createVehicle('maverick', p.x + 85, p.y, -Math.PI / 2));
      toast('CHEAT: Flyable Vice Maverick Helicopter spawned!', 'gold');
    } else if (cheat === 'jetski') {
      state.vehicles.push(E.createVehicle('jetski', 3660, Math.max(500, Math.min(2400, p.y)), 0));
      toast('CHEAT: Vice Wave Jet Ski spawned at Vice Beach!', 'gold');
    } else if (cheat === 'weapons') {
      p.ammo = [999, 999, 500, 120, 25]; updateWeaponHud();
      toast('CHEAT: Full Vice Arsenal unlocked!', 'gold');
    } else if (cheat === 'hesoyam') {
      p.hp = 100; p.armor = 100; state.cash += 25000;
      if (p.vehicle) { p.vehicle.hp = p.vehicle.maxHp; p.vehicle.flatTires = false; }
      toast('CHEAT: Full Health, Armor & +$25,000!', 'gold');
    } else if (cheat === 'clearstars') {
      setWanted(0); toast('CHEAT: Wanted Level Cleared!', 'gold');
    } else if (cheat === 'fiveStars') {
      setWanted(5); toast('CHEAT: 5-Star Vice City Lockdown!', 'pink');
    } else if (cheat === 'storm') {
      setWeather(state.weather === 'storm' ? 'clear' : 'storm', true);
    }
    togglePause(false);
  }

  function togglePhone(force) {
    if (state.mode !== 'playing') return;
    state.phoneOpen = typeof force === 'boolean' ? force : !state.phoneOpen;
    vicePhone.classList.toggle('hidden', !state.phoneOpen);
    if (state.phoneOpen) updatePhoneHud();
    A.playClick();
  }

  function toggleMap(force) {
    if (state.mode === 'splash' || state.mode === 'wasted') return;
    const open = typeof force === 'boolean' ? force : state.mode !== 'map';
    if (open) {
      state.mode = 'map';
      pauseModal.classList.add('hidden');
      garageModal.classList.add('hidden');
      mapModal.classList.remove('hidden');
      R.drawFullMap(fullMapCanvas, state);
    } else {
      mapModal.classList.add('hidden');
      state.mode = 'playing';
    }
  }

  function togglePause(force) {
    if (state.mode === 'splash' || state.mode === 'wasted') return;
    const open = typeof force === 'boolean' ? force : state.mode !== 'paused';
    if (open) {
      state.mode = 'paused';
      mapModal.classList.add('hidden');
      garageModal.classList.add('hidden');
      pauseModal.classList.remove('hidden');
      const ownedCount = W.PROPERTIES.filter(pr => pr.owned).length;
      statsSummary.innerHTML = `
        <strong>Missions Completed:</strong> ${state.stats.missionsDone}<br/>
        <strong>Properties Owned:</strong> ${ownedCount} / ${W.PROPERTIES.length}<br/>
        <strong>Stores Robbed:</strong> ${state.stats.storesRobbed} &bull; <strong>Stunt Jumps:</strong> ${state.stats.stuntsDone}/${W.STUNT_JUMPS.length}<br/>
        <strong>Vehicles Hijacked:</strong> ${state.stats.carsStolen} &bull; <strong>Police Escapes:</strong> ${state.stats.copsEvaded}<br/>
        <strong>Takedowns:</strong> ${state.stats.takedowns}
      `;
    } else {
      pauseModal.classList.add('hidden');
      state.mode = 'playing';
    }
  }

  // Event Listeners
  let selectedStartChar = 'lucia';
  if (hasSavedGame()) continueBtn.classList.remove('hidden');

  document.querySelectorAll('.char-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.char-pick').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedStartChar = btn.dataset.char;
    });
  });

  document.getElementById('playBtn').addEventListener('click', () => {
    A.init();
    splashScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    initWorldEntities(selectedStartChar, 0);
    state.mode = 'playing';
    banner('WELCOME TO VICE CITY', 'STATE OF LEONIDA • 2026', 3.0);
    toast('Steal the pink Cheetah Vice beside you [F] • Press [B] for Vice Phone!', 'gold');
  });

  continueBtn.addEventListener('click', () => {
    A.init();
    splashScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    loadGame();
    state.mode = 'playing';
    banner('WELCOME BACK TO VICE', 'SAVED GAME LOADED', 2.6);
  });

  document.getElementById('resetSaveBtn').addEventListener('click', () => {
    try { localStorage.removeItem(SAVE_KEY); } catch {}
    W.PROPERTIES.forEach(p => { p.owned = false; });
    W.STUNT_JUMPS.forEach(s => { s.done = false; });
    state.cash = 2500;
    state.stats = { missionsDone: 0, carsStolen: 0, stuntsDone: 0, copsEvaded: 0, takedowns: 0, storesRobbed: 0 };
    initWorldEntities('lucia', 0);
    togglePause(false);
    banner('NEW GAME STARTED', 'VICE CITY • FRESH SAVE', 2.4);
  });

  document.getElementById('phoneBtn').addEventListener('click', () => togglePhone());
  document.getElementById('closePhoneBtn').addEventListener('click', () => togglePhone(false));
  partnerBtn.addEventListener('click', () => togglePartnerFollow());
  weatherPill.addEventListener('click', () => cycleWeather());

  document.querySelectorAll('.phone-app').forEach(btn => {
    btn.addEventListener('click', () => handlePhoneApp(btn.dataset.app));
  });

  document.getElementById('closeGarageBtn').addEventListener('click', () => {
    garageModal.classList.add('hidden');
    state.mode = 'playing';
  });
  document.querySelectorAll('[data-upgrade]').forEach(btn => {
    btn.addEventListener('click', () => applyGarageUpgrade(btn.dataset.upgrade));
  });
  document.getElementById('savePersonalBtn').addEventListener('click', () => {
    const v = state.player.vehicle;
    if (!v) return;
    state.personalCarConfig = { type: v.type, color: v.color, accent: v.accent, turbo: v.turbo, armored: v.armored, underglow: v.underglow };
    saveGame(true);
    toast(`${v.name} saved as your personal Mechanic car!`, 'gold');
  });

  document.getElementById('muteBtn').addEventListener('click', () => {
    A.init();
    const m = A.toggleMute();
    document.getElementById('muteBtn').textContent = m ? '🔇' : '🔊';
  });
  document.getElementById('pauseBtn').addEventListener('click', () => togglePause());
  document.getElementById('resumeBtn').addEventListener('click', () => togglePause(false));
  document.getElementById('openMapBtn').addEventListener('click', () => toggleMap(true));
  document.getElementById('closeMapBtn').addEventListener('click', () => toggleMap(false));

  weaponSlotBtns.forEach(btn => {
    btn.addEventListener('click', () => { state.player.weaponId = Number(btn.dataset.w); updateWeaponHud(); A.playClick(); });
  });
  wheelItems.forEach(btn => {
    btn.addEventListener('mouseenter', () => { state.player.weaponId = Number(btn.dataset.w); updateWeaponHud(); });
    btn.addEventListener('click', () => {
      state.player.weaponId = Number(btn.dataset.w); updateWeaponHud();
      state.wheelOpen = false; weaponWheel.classList.add('hidden'); A.playClick();
    });
  });

  document.querySelectorAll('.cheat-btn[data-cheat]').forEach(btn => {
    btn.addEventListener('click', () => applyCheat(btn.dataset.cheat));
  });

  fullMapCanvas.addEventListener('click', (e) => {
    const rect = fullMapCanvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * W.WIDTH;
    const wy = ((e.clientY - rect.top) / rect.height) * W.HEIGHT;
    if (state.customWaypoint && Math.hypot(state.customWaypoint.x - wx, state.customWaypoint.y - wy) < 160) {
      state.customWaypoint = null; toast('GPS Waypoint cleared.');
    } else {
      state.customWaypoint = { x: wx, y: wy, color: '#ff2e97', label: 'GPS' };
      toast('Turn-by-turn A* GPS route set!', 'pink');
    }
    R.drawFullMap(fullMapCanvas, state);
  });

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (state.mode === 'splash' && (e.code === 'Enter' || e.code === 'Space')) {
      document.getElementById('playBtn').click(); return;
    }
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (state.mode === 'map') toggleMap(false);
      else if (state.mode === 'garage') { garageModal.classList.add('hidden'); state.mode = 'playing'; }
      else if (state.phoneOpen) togglePhone(false);
      else togglePause();
      return;
    }
    if (e.code === 'KeyM') { toggleMap(); return; }
    if (state.mode !== 'playing') return;

    if (e.code === 'KeyX' && !state.wheelOpen) {
      state.wheelOpen = true;
      weaponWheel.classList.remove('hidden');
      updateWeaponHud();
    } else if (e.code === 'KeyB') {
      togglePhone();
    } else if (e.code === 'KeyG') {
      togglePartnerFollow();
    } else if (e.code === 'KeyV') {
      cycleWeather();
    } else if (e.code === 'Tab') {
      e.preventDefault(); switchProtagonist();
    } else if (e.code === 'KeyF' || e.code === 'KeyE') {
      contextInteract();
    } else if (e.code === 'KeyQ' && state.player.vehicle && !state.player.vehicle.isHeli) {
      const st = A.cycleStation();
      radioNameEl.textContent = '♪ ' + st.name;
      banner(st.name, 'VICE RADIO', 1.6);
    } else if (e.code === 'KeyH' && state.player.vehicle) {
      if (state.player.vehicle.isPolice) state.player.vehicle.sirenOn = !state.player.vehicle.sirenOn;
      else A.playHorn();
    } else if (e.code === 'KeyT') {
      const stops = [13.0, 18.4, 22.5, 6.2];
      const next = stops.find(s => s > state.timeOfDay + 0.5) || stops[0];
      state.timeOfDay = next;
      const labels = { 13.0: 'VICE NOON', 18.4: 'MIAMI GOLDEN SUNSET', 22.5: 'NEON MIDNIGHT', 6.2: 'LEONIDA DAWN' };
      banner(labels[next], 'TIME OF DAY', 1.6);
    } else if (e.code === 'KeyN') {
      const m = A.toggleMute();
      document.getElementById('muteBtn').textContent = m ? '🔇' : '🔊';
    } else if (e.code >= 'Digit1' && e.code <= 'Digit5') {
      state.player.weaponId = Number(e.code.replace('Digit', '')) - 1;
      updateWeaponHud(); A.playClick();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyX' && state.wheelOpen) {
      state.wheelOpen = false;
      weaponWheel.classList.add('hidden');
      A.playClick();
    }
  });

  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
  canvas.addEventListener('mousedown', (e) => {
    if (state.mode !== 'playing') return;
    A.init();
    if (e.button === 0) mouse.down = true;
    else if (e.button === 2) { state.wheelOpen = true; weaponWheel.classList.remove('hidden'); updateWeaponHud(); }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.down = false;
    if (e.button === 2 && state.wheelOpen) { state.wheelOpen = false; weaponWheel.classList.add('hidden'); A.playClick(); }
  });
  window.addEventListener('wheel', (e) => {
    if (state.mode !== 'playing') return;
    const dir = e.deltaY > 0 ? 1 : -1;
    state.player.weaponId = (state.player.weaponId + dir + E.WEAPONS.length) % E.WEAPONS.length;
    updateWeaponHud();
  }, { passive: true });

  initWorldEntities('lucia', 0);
  window.GTA6.getState = () => state;

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    R.drawWorld(ctx, state, viewW, viewH);
    if (state.mode === 'playing' && !state.activeInterior) {
      R.drawMinimap(minimapCanvas, state);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
