// Main Game Engine — Loop, Controls, Combat, Wanted System, Traffic AI, Landmarks & HUD Sync
window.GTA6 = window.GTA6 || {};

(function () {
  const W = GTA6.World;
  const E = GTA6.Entities;
  const R = GTA6.Renderer;
  const A = GTA6.Audio;
  const M = GTA6.Missions;

  // DOM References
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const minimapCanvas = document.getElementById('minimapCanvas');
  const fullMapCanvas = document.getElementById('fullMapCanvas');

  const splashScreen = document.getElementById('splashScreen');
  const hud = document.getElementById('hud');
  const mapModal = document.getElementById('mapModal');
  const pauseModal = document.getElementById('pauseModal');
  const statusOverlay = document.getElementById('statusOverlay');
  const statusText = document.getElementById('statusText');
  const statusSub = document.getElementById('statusSub');

  const missionTagEl = document.getElementById('missionTag');
  const missionTitleEl = document.getElementById('missionTitle');
  const missionObjEl = document.getElementById('missionObjective');
  const missionProgWrap = document.getElementById('missionProgressWrap');
  const missionProgFill = document.getElementById('missionProgressFill');

  const centerBanner = document.getElementById('centerBanner');
  const bannerTitle = document.getElementById('bannerTitle');
  const bannerSub = document.getElementById('bannerSub');

  const charBadge = document.getElementById('charBadge');
  const charBadgeName = document.getElementById('charBadgeName');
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
  const vehHpFill = document.getElementById('vehHpFill');
  const toastStack = document.getElementById('toastStack');
  const statsSummary = document.getElementById('statsSummary');

  // Input State
  const keys = Object.create(null);
  const mouse = { x: 0, y: 0, down: false, active: false };

  // Game State
  const state = {
    mode: 'splash', // 'splash' | 'playing' | 'paused' | 'map' | 'wasted'
    elapsed: 0,
    timeOfDay: 18.2, // Start at iconic Vice City golden sunset!
    cash: 2500,
    wanted: 0,
    wantedCooldown: 0,
    wantedSightTimer: 0,
    camera: { x: 3280, y: 1740, zoom: 1.0, shake: 0 },
    characters: [],
    activeCharIdx: 0,
    player: null,
    vehicles: [],
    peds: [],
    bullets: [],
    particles: [],
    skids: [],
    helicopter: null,
    missionIndex: 0,
    currentMission: null,
    missionStage: 0,
    missionProgress: 0,
    missionTarget: null,
    customWaypoint: null,
    lastDistrict: '',
    bannerTimer: 0,
    statusTimer: 0,
    landmarkCooldown: 0,
    stats: {
      missionsDone: 0,
      carsStolen: 0,
      stuntsDone: 0,
      copsEvaded: 0,
      takedowns: 0
    },
    ui: {
      toast,
      banner
    },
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
    while (toastStack.children.length > 4) {
      toastStack.removeChild(toastStack.firstChild);
    }
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 4200);
  }

  function banner(title, sub, duration) {
    bannerTitle.textContent = title;
    bannerSub.textContent = sub || '';
    centerBanner.classList.remove('hidden');
    state.bannerTimer = duration || 2.8;
  }

  function setWanted(stars) {
    const clamped = Math.max(0, Math.min(5, Math.floor(stars)));
    if (clamped > state.wanted) {
      state.wantedSightTimer = 14;
      state.wantedCooldown = 0;
    } else if (clamped === 0 && state.wanted > 0) {
      state.stats.copsEvaded++;
      if (state.helicopter) state.helicopter.active = false;
      state.vehicles.forEach(v => {
        if (v.isPolice) v.sirenOn = false;
      });
    }
    state.wanted = clamped;
    if (clamped >= 5) {
      if (!state.helicopter || !state.helicopter.active) {
        state.helicopter = E.createHelicopter(state.player.x + 650, state.player.y - 500);
        toast('5-STAR LOCKDOWN! VCPD Police Helicopter deployed!', 'pink');
      }
    }
  }

  function initWorldEntities(startCharId) {
    state.characters = [
      E.createCharacter('lucia', 'LUCIA', 3255, 1735, '#ff2e97', '#ffd166'),
      E.createCharacter('jason', 'JASON', 1520, 1735, '#00b4d8', '#38ef7d')
    ];
    state.activeCharIdx = startCharId === 'jason' ? 1 : 0;
    state.player = state.characters[state.activeCharIdx];
    state.camera.x = state.player.x;
    state.camera.y = state.player.y;

    state.vehicles = [];
    state.peds = [];
    state.bullets = [];
    state.particles = [];
    state.skids = [];
    state.helicopter = null;

    // Signature parked Vice City vehicles
    state.vehicles.push(E.createVehicle('cheetah', 3352, 1720, -Math.PI / 2, { color: '#ff2e97', accent: '#00f0ff' }));
    state.vehicles.push(E.createVehicle('banshee', 3288, 1380, Math.PI / 2, { color: '#00f0ff', accent: '#ffffff' }));
    state.vehicles.push(E.createVehicle('sabre', 1580, 1768, 0, { color: '#ffb830', accent: '#1b1026' }));
    state.vehicles.push(E.createVehicle('bike', 3365, 1845, -Math.PI / 2, { color: '#a855f7', accent: '#00f0ff' }));
    state.vehicles.push(E.createVehicle('police', 1520, 2130, 0, { sirenOn: false }));
    // Moored Squalo Speedboats at Ocean Beach Pier & Vice Port Marina
    state.vehicles.push(E.createVehicle('boat', 3768, 2120, 0, { color: '#ffffff', accent: '#ff2e97' }));
    state.vehicles.push(E.createVehicle('boat', 1922, 2745, Math.PI, { color: '#ffffff', accent: '#00f0ff' }));

    // Ambient AI Traffic across Vice City avenues
    for (let i = 0; i < 24; i++) {
      spawnTrafficVehicle();
    }

    // Ambient Vice City Pedestrians
    for (let i = 0; i < 38; i++) {
      spawnAmbientPed();
    }

    // Start Mission 1
    state.missionIndex = 0;
    startMission(0);
    updateWeaponHud();
    updateCharHud();
  }

  function startMission(index) {
    state.missionIndex = index;
    state.currentMission = M.getMission(index);
    if (state.currentMission.init) {
      state.currentMission.init(state);
    }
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

    // Avoid spawning right on top of player or another car
    if (state.player && Math.hypot(x - state.player.x, y - state.player.y) < 340) return;
    for (let i = 0; i < state.vehicles.length; i++) {
      if (Math.hypot(x - state.vehicles[i].x, y - state.vehicles[i].y) < 110) return;
    }

    const palette = ['#ff4d8d', '#38bdf8', '#fbbf24', '#a78bfa', '#34d399', '#f8fafc', '#fb7185', '#f97316'];
    const color = type === 'taxi' ? '#facc15' : palette[Math.floor(Math.random() * palette.length)];
    const v = E.createVehicle(type, x, y, angle, { driver: 'traffic', color });
    state.vehicles.push(v);
  }

  function spawnAmbientPed() {
    const horiz = Math.random() > 0.5;
    let x, y;
    if (Math.random() < 0.25) {
      // Beachgoers on Vice Beach!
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
    // Pick a road point ~720px away from player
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
    const copCar = E.createVehicle(unitType, spot.x, spot.y, ang, { driver: 'police', sirenOn: true });
    state.vehicles.push(copCar);
  }

  // Explosion with area damage, chain reactions, and camera shake
  function createExplosion(x, y, radius, damage) {
    A.playExplosion();
    state.camera.shake = Math.min(26, state.camera.shake + 18);

    // Visual fire & shockwave particles
    for (let i = 0; i < 34; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 240;
      const colors = ['#fff59d', '#ffca28', '#ff5722', '#ff2e97', '#424242'];
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 7 + Math.random() * 14,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        grow: true,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    // Damage nearby vehicles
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

    // Damage nearby peds
    state.peds.forEach(pe => {
      if (pe.dead) return;
      const d = Math.hypot(pe.x - x, pe.y - y);
      if (d < radius) {
        pe.hp -= damage * (1 - d / radius);
        if (pe.hp <= 0) killPed(pe);
      }
    });

    // Damage player if too close
    const pd = Math.hypot(state.player.x - x, state.player.y - y);
    if (pd < radius) {
      damagePlayer(damage * 0.55 * (1 - pd / radius));
    }

    if (state.wanted < 2) setWanted(state.wanted + 1);
  }

  function destroyVehicle(v) {
    if (v.destroyed) return;
    v.destroyed = true;
    v.hp = 0;
    v.sirenOn = false;
    v.driver = null;
    v.despawnTimer = 18;
    // Eject player if inside exploding car
    state.characters.forEach(ch => {
      if (ch.vehicle === v) {
        ch.vehicle = null;
        ch.x = v.x + 38;
        ch.y = v.y;
        damagePlayer(45);
      }
    });
    createExplosion(v.x, v.y, 130, 120);
  }

  function killPed(pe) {
    if (pe.dead) return;
    pe.dead = true;
    pe.deathTimer = 14;
    state.stats.takedowns++;
    // Cash drop
    const reward = pe.role === 'enemy' ? 250 : pe.role === 'police' ? 150 : 65;
    state.cash += reward;
    A.playCash();
    if (pe.role === 'police') {
      setWanted(Math.max(state.wanted, Math.min(5, state.wanted + 1)));
    } else if (pe.role === 'civilian') {
      setWanted(Math.max(state.wanted, 1));
    }
  }

  function damagePlayer(amount) {
    const p = state.player;
    if (p.invulnTimer > 0 || state.mode !== 'playing') return;
    let rem = amount;
    if (p.armor > 0) {
      const absorb = Math.min(p.armor, rem * 0.7);
      p.armor -= absorb;
      rem -= absorb;
    }
    p.hp -= rem;
    state.camera.shake = Math.min(18, state.camera.shake + 5);
    if (p.hp <= 0) {
      triggerWasted(false);
    }
  }

  function triggerWasted(busted) {
    if (state.mode === 'wasted') return;
    state.mode = 'wasted';
    state.statusTimer = 3.0;
    A.playWasted();
    A.setRadioActive(false);

    statusOverlay.classList.remove('hidden', 'mission-passed');
    statusText.textContent = busted ? 'BUSTED' : 'WASTED';
    statusSub.textContent = busted
      ? 'VCPD released you on bail (-$300)'
      : 'Ocean View Hospital patched you up (-$250)';

    state.cash = Math.max(0, state.cash - (busted ? 300 : 250));

    setTimeout(() => {
      const p = state.player;
      if (p.vehicle) {
        p.vehicle.driver = null;
        p.vehicle = null;
      }
      const spot = busted ? W.LANDMARKS.vcpd : W.LANDMARKS.hospital;
      p.x = spot.x;
      p.y = spot.y + 42;
      p.hp = p.maxHp;
      p.armor = Math.max(p.armor, 40);
      p.invulnTimer = 2.5;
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

  // Firing Weapons (On Foot OR Drive-By!)
  function fireWeapon() {
    const p = state.player;
    if (p.fireCooldown > 0) return;

    // In vehicle, drive-by uses SMG or Pistol automatically
    let wId = p.weaponId;
    if (p.vehicle && (wId === 0 || wId === 4)) wId = p.ammo[2] > 0 ? 2 : 1;
    const w = E.WEAPONS[wId];

    if (!w.infinite && p.ammo[wId] <= 0) {
      toast(`${w.name} out of ammo! Visit Ammu-Nation.`, 'pink');
      p.weaponId = 1;
      updateWeaponHud();
      return;
    }

    p.fireCooldown = w.fireRate;
    if (!w.infinite) p.ammo[wId]--;
    A.playShot(wId);

    const aimAng = p.angle;

    if (w.melee) {
      // Melee punch cone
      state.peds.forEach(pe => {
        if (pe.dead) return;
        const d = Math.hypot(pe.x - p.x, pe.y - p.y);
        if (d < w.range) {
          pe.hp -= w.damage;
          pe.panicTimer = 8;
          if (pe.hp <= 0) killPed(pe);
        }
      });
      return;
    }

    // Muzzle flash particle
    const mx = p.x + Math.cos(aimAng) * 18;
    const my = p.y + Math.sin(aimAng) * 18;
    state.particles.push({
      x: mx, y: my, vx: 0, vy: 0, r: w.explosive ? 9 : 6,
      life: 0.08, maxLife: 0.08, color: '#fff59d'
    });

    for (let i = 0; i < w.pellets; i++) {
      const spread = (Math.random() - 0.5) * w.spread;
      const ang = aimAng + spread;
      state.bullets.push({
        x: mx,
        y: my,
        vx: Math.cos(ang) * w.speed,
        vy: Math.sin(ang) * w.speed,
        damage: w.damage,
        life: w.range / w.speed,
        owner: 'player',
        explosive: !!w.explosive,
        color: w.color
      });
    }

    // Nearby civilians panic when guns are fired
    state.peds.forEach(pe => {
      if (!pe.dead && pe.role === 'civilian' && Math.hypot(pe.x - p.x, pe.y - p.y) < 320) {
        pe.panicTimer = 7;
      }
    });

    if (state.wanted === 0 && Math.random() < 0.35) {
      // Firing recklessly in public can draw attention
      const nearbyCop = state.vehicles.some(v => v.isPolice && Math.hypot(v.x - p.x, v.y - p.y) < 480);
      if (nearbyCop) setWanted(1);
    }

    updateWeaponHud();
  }

  // Enter / Exit / Hijack Nearest Vehicle
  function toggleVehicle() {
    const p = state.player;
    if (p.vehicle) {
      const v = p.vehicle;
      const sideX = v.x - Math.sin(v.angle) * (v.h * 0.9 + 14);
      const sideY = v.y + Math.cos(v.angle) * (v.h * 0.9 + 14);
      // If exiting a boat, snap to nearest pier or beach shore if nearby
      if (v.isBoat) {
        let exitX = sideX, exitY = sideY;
        let foundDry = !W.isWater(exitX, exitY);
        if (!foundDry) {
          for (let r = 24; r <= 120 && !foundDry; r += 16) {
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
              const tx = v.x + Math.cos(a) * r;
              const ty = v.y + Math.sin(a) * r;
              if (!W.isWater(tx, ty) && !W.collidesBuildings(tx, ty, 12)) {
                exitX = tx; exitY = ty; foundDry = true; break;
              }
            }
          }
        }
        if (!foundDry) {
          toast('Pull up closer to a pier or Vice Beach to disembark!', 'pink');
          return;
        }
        p.x = exitX;
        p.y = exitY;
      } else {
        p.x = W.collidesBuildings(sideX, sideY, 12) ? v.x + Math.sin(v.angle) * (v.h + 14) : sideX;
        p.y = W.collidesBuildings(sideX, sideY, 12) ? v.y - Math.cos(v.angle) * (v.h + 14) : sideY;
      }
      v.driver = null;
      p.vehicle = null;
      A.setRadioActive(false);
      vehicleHud.classList.add('hidden');
      return;
    }

    // Find closest vehicle within 88px (boats allow slightly longer pier boarding range)
    let best = null;
    let bestDist = 96;
    for (let i = 0; i < state.vehicles.length; i++) {
      const v = state.vehicles[i];
      if (v.destroyed) continue;
      const d = Math.hypot(v.x - p.x, v.y - p.y);
      const maxR = v.isBoat ? 115 : 80;
      if (d < maxR && d < bestDist) {
        best = v;
        bestDist = d;
      }
    }

    if (best) {
      if (best.driver === 'traffic' || best.driver === 'police' || best.driver === 'racer') {
        state.stats.carsStolen++;
        // Spawn ejected NPC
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
      p.x = best.x;
      p.y = best.y;
      A.setRadioActive(true);
      vehicleHud.classList.remove('hidden');
      vehicleNameEl.textContent = best.name.toUpperCase();
      radioNameEl.textContent = '♪ ' + A.getStation().name;
      banner(best.name.toUpperCase(), best.isBoat ? 'VICE MARINE' : A.getStation().name, 1.8);
    }
  }

  // Switch between Lucia & Jason
  function switchProtagonist() {
    state.activeCharIdx = (state.activeCharIdx + 1) % state.characters.length;
    state.player = state.characters[state.activeCharIdx];
    updateCharHud();
    updateWeaponHud();
    if (state.player.vehicle) {
      A.setRadioActive(true);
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
    weaponSlotBtns.forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.w) === p.weaponId);
    });
  }

  // Main Update Tick
  function update(dt) {
    state.elapsed += dt;

    // Live animated Vice City flyover on splash screen
    if (state.mode === 'splash') {
      state.camera.x = 2900 + Math.cos(state.elapsed * 0.14) * 520;
      state.camera.y = 1480 + Math.sin(state.elapsed * 0.11) * 440;
      state.camera.zoom = 0.85;
      updateTrafficAndPeds(dt, false);
      return;
    }

    if (state.mode !== 'playing') return;

    // Time of Day ticks gently (1 game minute = ~0.35s real time)
    state.timeOfDay = (state.timeOfDay + dt * 0.045) % 24;

    const p = state.player;
    if (p.fireCooldown > 0) p.fireCooldown -= dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (state.landmarkCooldown > 0) state.landmarkCooldown -= dt;

    // 1. Player Movement (Driving vs On Foot)
    const moveUp = keys['KeyW'] || keys['ArrowUp'];
    const moveDown = keys['KeyS'] || keys['ArrowDown'];
    const moveLeft = keys['KeyA'] || keys['ArrowLeft'];
    const moveRight = keys['KeyD'] || keys['ArrowRight'];
    const boostKey = keys['ShiftLeft'] || keys['ShiftRight'];
    const brakeKey = keys['Space'];

    if (p.vehicle) {
      const v = p.vehicle;
      const throttle = (moveUp ? 1 : 0) - (moveDown ? 1 : 0);
      const steer = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      E.updateVehiclePhysics(v, throttle, steer, brakeKey, boostKey, dt, W, state.particles, state.skids);
      p.x = v.x;
      p.y = v.y;

      // Aim for drive-by toward mouse or forward
      if (mouse.active) {
        const wx = state.camera.x + (mouse.x - viewW / 2) / state.camera.zoom;
        const wy = state.camera.y + (mouse.y - viewH / 2) / state.camera.zoom;
        p.angle = Math.atan2(wy - p.y, wx - p.x);
      } else {
        p.angle = v.angle;
      }

      // Check Stunt Jumps!
      const spd = Math.hypot(v.vx, v.vy);
      if (!v.isBoat && v.stuntAirTime <= 0 && spd > 330) {
        W.STUNT_JUMPS.forEach(sj => {
          if (Math.hypot(v.x - sj.x, v.y - sj.y) < 38) {
            v.stuntAirTime = 0.85;
            if (!sj.done) {
              sj.done = true;
              state.stats.stuntsDone++;
              state.cash += 1000;
              A.playCash();
              banner('STUNT JUMP COMPLETED!', `${sj.name.toUpperCase()}  •  +$1,000`, 2.6);
            } else {
              banner('INSANE AIR!', sj.name.toUpperCase(), 1.5);
            }
          }
        });
      }

      // Running over peds at speed
      if (spd > 150) {
        state.peds.forEach(pe => {
          if (!pe.dead && Math.hypot(pe.x - v.x, pe.y - v.y) < v.radius + pe.radius) {
            killPed(pe);
            A.playCrash(0.35);
          }
        });
      }

      // Destroy car at 0 HP
      if (v.hp <= 0) destroyVehicle(v);
    } else {
      // On-Foot movement
      let ix = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      let iy = (moveDown ? 1 : 0) - (moveUp ? 1 : 0);
      const len = Math.hypot(ix, iy);
      let speed = 185;
      if (boostKey && len > 0 && p.stamina > 2) {
        speed = 275;
        p.stamina = Math.max(0, p.stamina - 32 * dt);
      } else {
        p.stamina = Math.min(100, p.stamina + 22 * dt);
      }
      if (len > 0) {
        ix /= len; iy /= len;
        const nx = p.x + ix * speed * dt;
        const ny = p.y + iy * speed * dt;
        if (!W.isWater(nx, ny)) {
          p.x = nx;
          p.y = ny;
        }
        p.walkPhase += dt * 10;
        if (!mouse.active) p.angle = Math.atan2(iy, ix);
      }
      W.resolveBuildingCollision(p, p.radius);

      if (mouse.active) {
        const wx = state.camera.x + (mouse.x - viewW / 2) / state.camera.zoom;
        const wy = state.camera.y + (mouse.y - viewH / 2) / state.camera.zoom;
        p.angle = Math.atan2(wy - p.y, wx - p.x);
      }
    }

    // Firing
    if (mouse.down || keys['KeyJ']) {
      fireWeapon();
    }

    // 2. Interactive Landmarks (Pay 'n' Spray, Ammu-Nation, Safehouse)
    checkLandmarks();

    // 3. Traffic, Police & Pedestrian AI
    updateTrafficAndPeds(dt, true);
    updateVehicleCollisions();
    updateBullets(dt);
    updateParticlesAndSkids(dt);
    updateWantedSystem(dt);
    updateMissions(dt);

    // 4. Smooth Camera Follow + Speed Zoom + Shake
    const spd = p.vehicle ? Math.hypot(p.vehicle.vx, p.vehicle.vy) : 0;
    const lookAhead = p.vehicle ? 0.24 : 0;
    const targetX = p.x + (p.vehicle ? p.vehicle.vx * lookAhead : 0);
    const targetY = p.y + (p.vehicle ? p.vehicle.vy * lookAhead : 0);
    const targetZoom = p.vehicle ? Math.max(0.76, 1.0 - spd / 2100) : 1.05;

    state.camera.x += (targetX - state.camera.x) * Math.min(1, dt * 7.5);
    state.camera.y += (targetY - state.camera.y) * Math.min(1, dt * 7.5);
    state.camera.zoom += (targetZoom - state.camera.zoom) * Math.min(1, dt * 3.5);

    if (state.camera.shake > 0.1) {
      state.camera.x += (Math.random() - 0.5) * state.camera.shake;
      state.camera.y += (Math.random() - 0.5) * state.camera.shake;
      state.camera.shake *= Math.pow(0.02, dt);
    } else {
      state.camera.shake = 0;
    }

    // 5. Audio Continuous Update (Engine & Nearest Police Siren)
    let nearestSiren = 9999;
    state.vehicles.forEach(v => {
      if (v.isPolice && v.sirenOn && !v.destroyed) {
        const d = Math.hypot(v.x - p.x, v.y - p.y);
        if (d < nearestSiren) nearestSiren = d;
      }
    });
    const sirenVol = nearestSiren < 900 ? Math.max(0, 1 - nearestSiren / 900) : 0;
    A.updateContinuous(p.vehicle ? spd / p.vehicle.maxSpeed : 0, !!p.vehicle, sirenVol, state.elapsed);

    // 6. District Popup Check & HUD Sync
    const dist = W.getDistrict(p.x, p.y);
    if (dist.name !== state.lastDistrict) {
      state.lastDistrict = dist.name;
      districtLabel.textContent = dist.name;
      if (state.elapsed > 1.5 && state.bannerTimer <= 0) {
        banner(dist.name, dist.sub, 2.4);
      }
    }

    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) centerBanner.classList.add('hidden');
    }

    syncHud();
  }

  function checkLandmarks() {
    if (state.landmarkCooldown > 0) return;
    const p = state.player;
    const lms = W.LANDMARKS;

    // Pay 'n' Spray (either location)
    [lms.payNSpray1, lms.payNSpray2].forEach(pns => {
      if (p.vehicle && Math.hypot(p.x - pns.x, p.y - pns.y) < pns.r) {
        const cost = 250;
        if (state.cash >= cost || state.wanted > 0 || p.vehicle.hp < p.vehicle.maxHp) {
          state.cash = Math.max(0, state.cash - cost);
          p.vehicle.hp = p.vehicle.maxHp;
          const neonPaint = ['#ff2e97', '#00f0ff', '#ffb830', '#38ef7d', '#a855f7', '#ffffff'];
          p.vehicle.color = neonPaint[Math.floor(Math.random() * neonPaint.length)];
          setWanted(0);
          A.playCash();
          banner("PAY 'N' SPRAY", 'REPAIRED, RESPRAYED & WANTED CLEARED!', 2.4);
          state.landmarkCooldown = 5.0;
        }
      }
    });

    // Ammu-Nation
    const ammu = lms.ammuNation;
    if (Math.hypot(p.x - ammu.x, p.y - ammu.y) < ammu.r) {
      if (state.cash >= 400 && (p.armor < 100 || p.ammo[2] < 200 || p.ammo[3] < 40 || p.ammo[4] < 8)) {
        state.cash -= 400;
        p.armor = 100;
        p.ammo[2] = 240;
        p.ammo[3] = 48;
        p.ammo[4] = 8;
        A.playCash();
        updateWeaponHud();
        banner('AMMU-NATION', 'FULL ARMOR & WEAPON AMMO RESTOCKED (-$400)', 2.4);
        state.landmarkCooldown = 5.0;
      }
    }

    // Safehouse heal
    const safe = lms.safehouse;
    if (Math.hypot(p.x - safe.x, p.y - safe.y) < safe.r && p.hp < p.maxHp) {
      p.hp = p.maxHp;
      A.playCash();
      toast('Rested at Starfish Safehouse — Health 100%!', 'gold');
      state.landmarkCooldown = 5.0;
    }
  }

  function updateTrafficAndPeds(dt, combatActive) {
    const p = state.player;

    // Maintain healthy ambient traffic & ped population
    const trafficCount = state.vehicles.filter(v => v.driver === 'traffic' && !v.missionTag).length;
    if (trafficCount < 20 && Math.random() < 0.08) spawnTrafficVehicle();
    const civCount = state.peds.filter(pe => pe.role === 'civilian' && !pe.dead).length;
    if (civCount < 30 && Math.random() < 0.08) spawnAmbientPed();

    // Update Vehicles AI
    for (let i = state.vehicles.length - 1; i >= 0; i--) {
      const v = state.vehicles[i];
      if (v.destroyed) {
        v.despawnTimer -= dt;
        if (v.despawnTimer <= 0 && !v.missionTag) {
          state.vehicles.splice(i, 1);
        }
        continue;
      }

      if (v.driver === 'traffic') {
        // Simple lane cruising + intersection turning + obstacle braking
        let throttle = 0.65;
        let steer = 0;

        // Check ahead for another vehicle or player
        const fx = Math.cos(v.angle);
        const fy = Math.sin(v.angle);
        for (let j = 0; j < state.vehicles.length; j++) {
          if (i === j) continue;
          const o = state.vehicles[j];
          const dx = o.x - v.x;
          const dy = o.y - v.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && (dx * fx + dy * fy) / (dist || 1) > 0.72) {
            throttle = -0.35;
            break;
          }
        }

        // Turn cleanly near road edges or intersections
        v.aiTurnCooldown = Math.max(0, v.aiTurnCooldown - dt);
        const outX = v.x < W.V_ROADS[0] + 15 || v.x > W.V_ROADS[W.V_ROADS.length - 1] - 15;
        const outY = v.y < W.H_ROADS[0] + 15 || v.y > W.H_ROADS[W.H_ROADS.length - 1] - 15;
        if (outX || outY) {
          // Turn toward center of city
          const angCenter = Math.atan2(1480 - v.y, 1920 - v.x);
          let diff = angCenter - v.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          steer = Math.max(-1, Math.min(1, diff * 2.5));
        } else if (v.aiTurnCooldown <= 0) {
          // Near an intersection? Possibly turn 90 degrees
          for (let xi = 0; xi < W.V_ROADS.length; xi++) {
            for (let yi = 0; yi < W.H_ROADS.length; yi++) {
              if (Math.hypot(v.x - W.V_ROADS[xi], v.y - W.H_ROADS[yi]) < 36) {
                v.aiTurnCooldown = 2.4;
                if (Math.random() < 0.35) {
                  v.angle += (Math.random() > 0.5 ? 1 : -1) * (Math.PI / 2);
                }
              }
            }
          }
        }

        const curSpd = Math.hypot(v.vx, v.vy);
        if (curSpd > v.aiTargetSpeed) throttle = 0;
        E.updateVehiclePhysics(v, throttle, steer, false, false, dt, W, state.particles, state.skids);
      } else if (v.driver === 'police' && combatActive) {
        if (state.wanted === 0) {
          v.sirenOn = false;
          v.driver = 'traffic';
          continue;
        }
        v.sirenOn = true;
        const dx = p.x - v.x;
        const dy = p.y - v.y;
        const dist = Math.hypot(dx, dy);

        // If player is on foot and cop gets close, officer gets out to engage!
        if (!p.vehicle && dist < 170) {
          v.vx *= 0.85;
          v.vy *= 0.85;
          if (state.peds.filter(pe => pe.role === 'police' && !pe.dead).length < state.wanted * 2) {
            v.driver = null;
            state.peds.push(E.createPed(v.x + 24, v.y + 18, { role: 'police' }));
          }
          continue;
        }

        const targetAng = Math.atan2(dy, dx);
        let diff = targetAng - v.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const steer = Math.max(-1, Math.min(1, diff * 2.8));
        const throttle = Math.abs(diff) > 1.8 ? -0.5 : 1.0;
        E.updateVehiclePhysics(v, throttle, steer, false, false, dt, W, state.particles, state.skids);

        // Despawn cops that fall super far behind so fresh ones spawn ahead
        if (dist > 1900) {
          state.vehicles.splice(i, 1);
        }
      } else if (!v.driver) {
        // Parked vehicle friction coast
        E.updateVehiclePhysics(v, 0, 0, true, false, dt, W, state.particles, state.skids);
      }
    }

    // Update Pedestrians
    for (let i = state.peds.length - 1; i >= 0; i--) {
      const pe = state.peds[i];
      if (pe.dead) {
        pe.deathTimer -= dt;
        if (pe.deathTimer <= 0 && !pe.missionTag) state.peds.splice(i, 1);
        continue;
      }

      const dx = p.x - pe.x;
      const dy = p.y - pe.y;
      const dist = Math.hypot(dx, dy);

      if (pe.role === 'civilian') {
        let spd = 48;
        if (pe.panicTimer > 0) {
          pe.panicTimer -= dt;
          pe.angle = Math.atan2(-dy, -dx);
          spd = 135;
        } else if (Math.random() < 0.015) {
          pe.angle += (Math.random() - 0.5) * 1.4;
        }
        const nx = pe.x + Math.cos(pe.angle) * spd * dt;
        const ny = pe.y + Math.sin(pe.angle) * spd * dt;
        if (!W.isWater(nx, ny) && !W.collidesBuildings(nx, ny, pe.radius)) {
          pe.x = nx; pe.y = ny;
        } else {
          pe.angle += Math.PI * 0.65;
        }
      } else if ((pe.role === 'police' || pe.role === 'enemy') && combatActive) {
        if (pe.role === 'police' && state.wanted === 0) {
          state.peds.splice(i, 1);
          continue;
        }
        pe.angle = Math.atan2(dy, dx);
        const desired = pe.role === 'police' ? 150 : 185;
        if (dist > desired && dist < 720) {
          const nx = pe.x + Math.cos(pe.angle) * 115 * dt;
          const ny = pe.y + Math.sin(pe.angle) * 115 * dt;
          if (!W.isWater(nx, ny) && !W.collidesBuildings(nx, ny, pe.radius)) {
            pe.x = nx; pe.y = ny;
          }
        }
        // Police busted check if player is on foot, cornered & low speed
        if (pe.role === 'police' && !p.vehicle && dist < 24 && state.wanted > 0) {
          damagePlayer(22 * dt);
        }
        // Shoot at player if within sight
        pe.fireCooldown -= dt;
        if (dist < 420 && pe.fireCooldown <= 0 && !W.rayHitsBuilding(pe.x, pe.y, p.x, p.y)) {
          pe.fireCooldown = pe.role === 'police' ? 0.9 : 1.05;
          const spread = (Math.random() - 0.5) * 0.16;
          const a = pe.angle + spread;
          state.bullets.push({
            x: pe.x + Math.cos(a) * 14,
            y: pe.y + Math.sin(a) * 14,
            vx: Math.cos(a) * 620,
            vy: Math.sin(a) * 620,
            damage: pe.role === 'police' ? 7 : 9,
            life: 0.72,
            owner: 'enemy',
            color: pe.role === 'police' ? '#38bdf8' : '#ff4d6d'
          });
        }
      }
    }

    // Update 5-Star Police Helicopter
    if (state.helicopter && state.helicopter.active && combatActive) {
      const h = state.helicopter;
      h.rotorAngle += dt * 26;
      const targetX = p.x + Math.cos(state.elapsed * 0.7) * 180;
      const targetY = p.y + Math.sin(state.elapsed * 0.7) * 180;
      const ang = Math.atan2(targetY - h.y, targetX - h.x);
      h.angle = Math.atan2(p.y - h.y, p.x - h.x);
      h.vx += (Math.cos(ang) * 340 - h.vx) * dt * 2.2;
      h.vy += (Math.sin(ang) * 340 - h.vy) * dt * 2.2;
      h.x += h.vx * dt;
      h.y += h.vy * dt;

      h.fireCooldown -= dt;
      if (h.fireCooldown <= 0 && Math.hypot(p.x - h.x, p.y - h.y) < 520) {
        h.fireCooldown = 0.45;
        const a = h.angle + (Math.random() - 0.5) * 0.14;
        state.bullets.push({
          x: h.x, y: h.y,
          vx: Math.cos(a) * 740, vy: Math.sin(a) * 740,
          damage: 6, life: 0.85, owner: 'enemy', color: '#38bdf8'
        });
      }
    }
  }

  function updateVehicleCollisions() {
    const arr = state.vehicles;
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];
      for (let j = i + 1; j < arr.length; j++) {
        const b = arr[j];
        if (a.zHeight > 12 || b.zHeight > 12) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.01 && d2 < minDist * minDist) {
          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          const overlap = (minDist - d) * 0.52;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const relVx = a.vx - b.vx;
          const relVy = a.vy - b.vy;
          const impact = relVx * nx + relVy * ny;
          if (impact > 0) {
            const impulse = impact * 0.65;
            a.vx -= nx * impulse;
            a.vy -= ny * impulse;
            b.vx += nx * impulse;
            b.vy += ny * impulse;

            if (impact > 140) {
              const dmg = (impact - 120) * 0.05;
              a.hp -= dmg;
              b.hp -= dmg;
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
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      let remove = b.life <= 0;

      // Hit building
      if (!remove && W.collidesBuildings(b.x, b.y, 3)) {
        remove = true;
        if (b.explosive) createExplosion(b.x, b.y, 145, b.damage);
      }

      // Player bullet hits peds / vehicles / helicopter
      if (!remove && b.owner === 'player') {
        for (let k = 0; k < state.peds.length; k++) {
          const pe = state.peds[k];
          if (pe.dead) continue;
          if (Math.hypot(pe.x - b.x, pe.y - b.y) < pe.radius + 5) {
            pe.hp -= b.damage;
            pe.panicTimer = 8;
            remove = true;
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
              v.hp -= b.damage * 0.7;
              remove = true;
              if (b.explosive) createExplosion(b.x, b.y, 145, b.damage);
              else if (v.hp <= 0) destroyVehicle(v);
              break;
            }
          }
        }
        if (!remove && state.helicopter && state.helicopter.active) {
          if (Math.hypot(state.helicopter.x - b.x, state.helicopter.y - b.y) < 36) {
            state.helicopter.hp -= b.damage;
            remove = true;
            if (b.explosive) createExplosion(b.x, b.y, 145, b.damage);
            if (state.helicopter.hp <= 0) {
              state.helicopter.active = false;
              createExplosion(state.helicopter.x, state.helicopter.y, 150, 120);
              toast('VCPD Helicopter shot down! +$2,500', 'gold');
              state.cash += 2500;
            }
          }
        }
      } else if (!remove && b.owner === 'enemy') {
        if (Math.hypot(p.x - b.x, p.y - b.y) < (p.vehicle ? p.vehicle.radius : p.radius + 4)) {
          if (p.vehicle) {
            p.vehicle.hp -= b.damage * 0.8;
            damagePlayer(b.damage * 0.25);
          } else {
            damagePlayer(b.damage);
          }
          remove = true;
        }
      }

      if (remove) state.bullets.splice(i, 1);
    }
  }

  function updateParticlesAndSkids(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    while (state.skids.length > 420) state.skids.shift();
  }

  function updateWantedSystem(dt) {
    if (state.wanted === 0) return;

    const p = state.player;
    const activeCops = state.vehicles.filter(v => v.isPolice && v.driver === 'police' && !v.destroyed);
    const maxCops = Math.min(6, state.wanted + 1);
    if (activeCops.length < maxCops && Math.random() < 0.035) {
      spawnPoliceUnit();
    }

    // Check if any police unit sees the player nearby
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
    if (typeof res.progress === 'number') {
      missionProgWrap.classList.remove('hidden');
      missionProgFill.style.width = `${Math.round(res.progress * 100)}%`;
    } else {
      missionProgWrap.classList.add('hidden');
    }

    // Clear custom waypoint when reached
    if (state.customWaypoint && Math.hypot(state.player.x - state.customWaypoint.x, state.player.y - state.customWaypoint.y) < 85) {
      state.customWaypoint = null;
      toast('Arrived at GPS Waypoint!', 'gold');
    }
  }

  function syncHud() {
    const p = state.player;
    // Clock
    const hrs = Math.floor(state.timeOfDay) % 24;
    const mins = Math.floor((state.timeOfDay % 1) * 60);
    clockDisplay.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

    // Cash
    cashDisplay.textContent = '$' + Math.floor(state.cash).toLocaleString();

    // Wanted Stars
    for (let i = 0; i < 5; i++) {
      starNodes[i].classList.toggle('active', i < state.wanted);
    }

    // Bars
    healthFill.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    armorFill.style.width = `${Math.max(0, (p.armor / p.maxArmor) * 100)}%`;
    nitroFill.style.width = `${p.vehicle ? p.vehicle.nitro : p.stamina}%`;

    // Vehicle HUD & Contextual Interact Prompt
    if (p.vehicle) {
      const mph = Math.round(Math.hypot(p.vehicle.vx, p.vehicle.vy) * 0.28);
      speedValueEl.textContent = mph;
      vehHpFill.style.width = `${Math.max(0, (p.vehicle.hp / p.vehicle.maxHp) * 100)}%`;
      interactPrompt.classList.add('hidden');
    } else {
      // Check nearest enterable vehicle for clean prompt
      let nearV = null;
      let minD = 96;
      for (let i = 0; i < state.vehicles.length; i++) {
        const v = state.vehicles[i];
        if (v.destroyed) continue;
        const d = Math.hypot(v.x - p.x, v.y - p.y);
        if (d < (v.isBoat ? 115 : 80) && d < minD) { nearV = v; minD = d; }
      }
      if (nearV) {
        interactPrompt.innerHTML = `Press <kbd>F</kbd> to ${nearV.isBoat ? 'board' : (nearV.driver ? 'hijack' : 'drive')} <strong>${nearV.name}</strong>`;
        interactPrompt.classList.remove('hidden');
      } else {
        interactPrompt.classList.add('hidden');
      }
    }
  }

  // Cheats Handler
  function applyCheat(cheat) {
    const p = state.player;
    A.playCash();
    if (cheat === 'supercar') {
      const ang = p.vehicle ? p.vehicle.angle : p.angle;
      const sx = p.x + Math.cos(ang) * 70;
      const sy = p.y + Math.sin(ang) * 70;
      state.vehicles.push(E.createVehicle('cheetah', sx, sy, ang, { color: '#ff2e97', accent: '#00f0ff' }));
      toast('CHEAT ACTIVATED: Cheetah Vice spawned!', 'pink');
    } else if (cheat === 'weapons') {
      p.ammo = [999, 999, 500, 120, 25];
      updateWeaponHud();
      toast('CHEAT ACTIVATED: Full Vice Arsenal unlocked!', 'gold');
    } else if (cheat === 'hesoyam') {
      p.hp = 100; p.armor = 100; state.cash += 25000;
      if (p.vehicle) p.vehicle.hp = p.vehicle.maxHp;
      toast('CHEAT ACTIVATED: Full Health, Armor & +$25,000!', 'gold');
    } else if (cheat === 'clearstars') {
      setWanted(0);
      toast('CHEAT ACTIVATED: Wanted Level Cleared!', 'gold');
    } else if (cheat === 'fiveStars') {
      setWanted(5);
      toast('CHEAT ACTIVATED: 5-Star Vice City Lockdown!', 'pink');
    } else if (cheat === 'sunset') {
      state.timeOfDay = 18.4;
      toast('Time set to Vice City Golden Sunset!', 'gold');
    } else if (cheat === 'night') {
      state.timeOfDay = 22.5;
      toast('Time set to Neon Midnight!', 'pink');
    } else if (cheat === 'boat') {
      state.vehicles.push(E.createVehicle('boat', 3768, 2120, 0, { color: '#ffffff', accent: '#00f0ff' }));
      toast('Squalo Speedboat moored at Vice Beach Pier!', 'gold');
    }
    togglePause(false);
  }

  function toggleMap(force) {
    if (state.mode === 'splash' || state.mode === 'wasted') return;
    const open = typeof force === 'boolean' ? force : state.mode !== 'map';
    if (open) {
      state.mode = 'map';
      pauseModal.classList.add('hidden');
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
      pauseModal.classList.remove('hidden');
      statsSummary.innerHTML = `
        <strong>Missions Completed:</strong> ${state.stats.missionsDone}<br/>
        <strong>Vehicles Hijacked:</strong> ${state.stats.carsStolen}<br/>
        <strong>Stunt Jumps:</strong> ${state.stats.stuntsDone} / ${W.STUNT_JUMPS.length}<br/>
        <strong>Police Escapes:</strong> ${state.stats.copsEvaded}<br/>
        <strong>Takedowns:</strong> ${state.stats.takedowns}
      `;
    } else {
      pauseModal.classList.add('hidden');
      state.mode = 'playing';
    }
  }

  // Event Listeners
  let selectedStartChar = 'lucia';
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
    initWorldEntities(selectedStartChar);
    state.mode = 'playing';
    banner('WELCOME TO VICE CITY', 'STATE OF LEONIDA • 2026', 3.0);
    toast('Steal the pink Cheetah Vice right beside you [Press F]!', 'gold');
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
    btn.addEventListener('click', () => {
      state.player.weaponId = Number(btn.dataset.w);
      updateWeaponHud();
      A.playClick();
    });
  });

  document.querySelectorAll('.cheat-btn').forEach(btn => {
    btn.addEventListener('click', () => applyCheat(btn.dataset.cheat));
  });

  fullMapCanvas.addEventListener('click', (e) => {
    const rect = fullMapCanvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * W.WIDTH;
    const wy = ((e.clientY - rect.top) / rect.height) * W.HEIGHT;
    if (state.customWaypoint && Math.hypot(state.customWaypoint.x - wx, state.customWaypoint.y - wy) < 160) {
      state.customWaypoint = null;
      toast('GPS Waypoint cleared.');
    } else {
      state.customWaypoint = { x: wx, y: wy, color: '#ff2e97', label: 'GPS' };
      toast('Custom GPS Waypoint set!', 'pink');
    }
    R.drawFullMap(fullMapCanvas, state);
  });

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (state.mode === 'splash' && (e.code === 'Enter' || e.code === 'Space')) {
      document.getElementById('playBtn').click();
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (state.mode === 'map') toggleMap(false);
      else togglePause();
      return;
    }

    if (e.code === 'KeyM') {
      toggleMap();
      return;
    }

    if (state.mode !== 'playing') return;

    if (e.code === 'Tab') {
      e.preventDefault();
      switchProtagonist();
    } else if (e.code === 'KeyF' || e.code === 'KeyE') {
      toggleVehicle();
    } else if (e.code === 'KeyQ' && state.player.vehicle) {
      const st = A.cycleStation();
      radioNameEl.textContent = '♪ ' + st.name;
      banner(st.name, 'VICE RADIO', 1.6);
    } else if (e.code === 'KeyH' && state.player.vehicle) {
      if (state.player.vehicle.isPolice) {
        state.player.vehicle.sirenOn = !state.player.vehicle.sirenOn;
      } else {
        A.playHorn();
      }
    } else if (e.code === 'KeyT') {
      // Jump between Noon, Golden Sunset, Neon Night, Dawn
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
      updateWeaponHud();
      A.playClick();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0 && state.mode === 'playing') {
      A.init();
      mouse.down = true;
    }
  });

  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });

  window.addEventListener('wheel', (e) => {
    if (state.mode !== 'playing') return;
    const dir = e.deltaY > 0 ? 1 : -1;
    state.player.weaponId = (state.player.weaponId + dir + E.WEAPONS.length) % E.WEAPONS.length;
    updateWeaponHud();
  }, { passive: true });

  // Prepare animated city immediately for splash screen background
  initWorldEntities('lucia');

  // Expose read-only inspection helper
  window.GTA6.getState = () => state;

  // Main 60fps Loop
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    update(dt);
    R.drawWorld(ctx, state, viewW, viewH);
    if (state.mode === 'playing') {
      R.drawMinimap(minimapCanvas, state);
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
