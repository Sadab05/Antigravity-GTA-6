// Entities: Lucia & Jason, Weapons, Vehicles, Flyable Maverick Helicopter, Jet Ski, Spike Strips, Upgrades & Rain/Flat-Tire Physics
window.GTA6 = window.GTA6 || {};

GTA6.Entities = (function () {
  const WEAPONS = [
    { id: 0, name: 'FISTS', short: 'Fist', damage: 28, fireRate: 0.34, speed: 0, range: 46, spread: 0, pellets: 1, auto: false, melee: true, infinite: true, color: '#fff' },
    { id: 1, name: '9MM PISTOL', short: 'Pistol', damage: 34, fireRate: 0.25, speed: 920, range: 520, spread: 0.04, pellets: 1, auto: false, infinite: true, color: '#ffe082' },
    { id: 2, name: 'VICE SMG', short: 'SMG', damage: 22, fireRate: 0.09, speed: 980, range: 480, spread: 0.11, pellets: 1, auto: true, infinite: false, startAmmo: 150, color: '#00f0ff' },
    { id: 3, name: 'COMBAT SHOTGUN', short: 'Shotgun', damage: 24, fireRate: 0.62, speed: 840, range: 320, spread: 0.24, pellets: 5, auto: false, infinite: false, startAmmo: 32, color: '#ff9e44' },
    { id: 4, name: 'NEON RPG', short: 'RPG', damage: 180, fireRate: 1.15, speed: 560, range: 700, spread: 0.02, pellets: 1, auto: false, explosive: true, infinite: false, startAmmo: 6, color: '#ff2e97' }
  ];

  const VEHICLE_SPECS = {
    cheetah: { name: 'Cheetah Vice', w: 54, h: 26, accel: 640, maxSpeed: 640, turnRate: 3.1, grip: 0.92, hp: 145, color: '#ff2e97', accent: '#00f0ff', sports: true },
    banshee: { name: 'Banshee GT', w: 52, h: 25, accel: 600, maxSpeed: 600, turnRate: 3.25, grip: 0.91, hp: 135, color: '#00d2ff', accent: '#ffffff', sports: true },
    sabre: { name: 'Sabre Turbo', w: 54, h: 27, accel: 560, maxSpeed: 560, turnRate: 2.95, grip: 0.88, hp: 165, color: '#ffb830', accent: '#1e162e', sports: true },
    bike: { name: 'PCJ-600 Vice', w: 36, h: 14, accel: 670, maxSpeed: 620, turnRate: 4.1, grip: 0.94, hp: 90, color: '#a855f7', accent: '#00f0ff', sports: true, isBike: true },
    taxi: { name: 'Vice Cab', w: 50, h: 25, accel: 460, maxSpeed: 460, turnRate: 2.8, grip: 0.91, hp: 150, color: '#facc15', accent: '#111827' },
    suv: { name: 'Bison SUV', w: 58, h: 30, accel: 430, maxSpeed: 440, turnRate: 2.45, grip: 0.93, hp: 230, color: '#334155', accent: '#94a3b8' },
    police: { name: 'VCPD Interceptor', w: 54, h: 26, accel: 620, maxSpeed: 615, turnRate: 3.2, grip: 0.92, hp: 195, color: '#0f172a', accent: '#ffffff', isPolice: true },
    swat: { name: 'VCPD Enforcer', w: 62, h: 31, accel: 500, maxSpeed: 520, turnRate: 2.5, grip: 0.93, hp: 310, color: '#1e293b', accent: '#3b82f6', isPolice: true },
    armored: { name: 'Gruppe 6 Van', w: 66, h: 32, accel: 420, maxSpeed: 420, turnRate: 2.2, grip: 0.94, hp: 360, color: '#10b981', accent: '#ecfdf5' },
    boat: { name: 'Squalo Speedboat', w: 62, h: 26, accel: 520, maxSpeed: 540, turnRate: 2.85, grip: 0.94, hp: 180, color: '#ffffff', accent: '#ff2e97', isBoat: true },
    jetski: { name: 'Vice Wave Jet Ski', w: 40, h: 16, accel: 640, maxSpeed: 590, turnRate: 4.1, grip: 0.95, hp: 115, color: '#00f0ff', accent: '#ff2e97', isBoat: true, isJetSki: true },
    maverick: { name: 'Vice Maverick Heli', w: 66, h: 30, accel: 520, maxSpeed: 560, turnRate: 2.8, grip: 0.9, hp: 340, color: '#1e1b4b', accent: '#ff2e97', isHeli: true }
  };

  let nextId = 1;

  function createCharacter(id, name, x, y, shirtColor, accentColor) {
    return {
      id,
      name,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      radius: 12,
      hp: 100,
      maxHp: 100,
      armor: 60,
      maxArmor: 100,
      stamina: 100,
      weaponId: 1,
      ammo: [999, 999, 150, 32, 6],
      fireCooldown: 0,
      vehicle: null,
      passengerIn: null, // Used when partner AI rides shotgun!
      shirtColor,
      accentColor,
      walkPhase: 0,
      invulnTimer: 0
    };
  }

  function createVehicle(type, x, y, angle, opts) {
    const spec = VEHICLE_SPECS[type] || VEHICLE_SPECS.cheetah;
    const o = opts || {};
    const turboMult = o.turbo ? 1.25 : 1.0;
    const armorMult = o.armored ? 1.6 : 1.0;
    return {
      id: nextId++,
      type,
      name: spec.name,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: angle || 0,
      w: spec.w,
      h: spec.h,
      radius: Math.max(spec.w, spec.h) * 0.42,
      accel: spec.accel * turboMult,
      maxSpeed: spec.maxSpeed * turboMult,
      turnRate: spec.turnRate,
      grip: spec.grip,
      hp: Math.round(spec.hp * armorMult),
      maxHp: Math.round(spec.hp * armorMult),
      color: o.color || spec.color,
      accent: o.accent || spec.accent,
      sports: !!spec.sports,
      isBike: !!spec.isBike,
      isPolice: !!spec.isPolice,
      isBoat: !!spec.isBoat,
      isJetSki: !!spec.isJetSki,
      isHeli: !!spec.isHeli,
      driver: o.driver || null,
      sirenOn: !!o.sirenOn,
      nitro: 100,
      nitroActive: false,
      drifting: false,
      flatTires: false,
      underglow: o.underglow || null,
      turbo: !!o.turbo,
      armored: !!o.armored,
      rotorAngle: 0,
      destroyed: false,
      despawnTimer: 0,
      aiTurnCooldown: 0,
      aiTargetSpeed: spec.maxSpeed * (o.driver === 'traffic' ? 0.42 : 0.85),
      missionTag: o.missionTag || null,
      stuntAirTime: 0,
      zHeight: 0
    };
  }

  function createPed(x, y, opts) {
    const o = opts || {};
    const shirts = ['#ff5fa2', '#00d2ff', '#ffd166', '#38ef7d', '#c084fc', '#fb7185', '#f8fafc'];
    const skins = ['#f2c29b', '#d99c72', '#a86b46', '#f7d5b5'];
    return {
      id: nextId++,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: Math.random() * Math.PI * 2,
      radius: 10,
      hp: o.hp || (o.role === 'police' ? 75 : o.role === 'enemy' ? 85 : 35),
      maxHp: o.hp || (o.role === 'police' ? 75 : o.role === 'enemy' ? 85 : 35),
      role: o.role || 'civilian',
      shirt: o.shirt || (o.role === 'police' ? '#1d4ed8' : o.role === 'enemy' ? '#dc2626' : shirts[Math.floor(Math.random() * shirts.length)]),
      skin: skins[Math.floor(Math.random() * skins.length)],
      state: 'wander',
      panicTimer: 0,
      fireCooldown: 0.4 + Math.random() * 0.6,
      walkPhase: Math.random() * 10,
      dead: false,
      deathTimer: 0,
      missionTag: o.missionTag || null
    };
  }

  function createHelicopter(x, y) {
    return {
      x,
      y,
      vx: 0,
      vy: 0,
      angle: 0,
      rotorAngle: 0,
      hp: 420,
      maxHp: 420,
      fireCooldown: 0.8,
      active: true
    };
  }

  function createSpikeStrip(x, y, angle) {
    return {
      x,
      y,
      angle,
      length: 92,
      life: 45,
      triggered: false
    };
  }

  // Vehicle, Boat, Jet Ski & Flyable Helicopter Physics (with Rain Slip & Flat Tires!)
  function updateVehiclePhysics(v, throttle, steer, handbrake, boost, dt, world, particles, skids, rainSlip) {
    if (v.destroyed) {
      v.vx *= Math.pow(0.12, dt);
      v.vy *= Math.pow(0.12, dt);
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.zHeight = Math.max(0, v.zHeight - 90 * dt);
      return;
    }

    // Flyable Vice Maverick Helicopter flight model
    if (v.isHeli) {
      const flying = v.driver === 'player';
      if (flying) {
        v.rotorAngle += dt * 28;
        const targetZ = handbrake ? 0 : (boost ? 115 : 88);
        v.zHeight += (targetZ - v.zHeight) * Math.min(1, dt * 3.2);
        v.angle += steer * v.turnRate * dt;
        const fx = Math.cos(v.angle);
        const fy = Math.sin(v.angle);
        const thrust = boost ? v.accel * 1.3 : v.accel;
        if (throttle !== 0) {
          v.vx += fx * thrust * throttle * dt;
          v.vy += fy * thrust * throttle * dt;
        }
        v.vx *= Math.pow(0.28, dt);
        v.vy *= Math.pow(0.28, dt);
        const spd = Math.hypot(v.vx, v.vy);
        const cap = boost ? v.maxSpeed * 1.25 : v.maxSpeed;
        if (spd > cap) {
          v.vx = (v.vx / spd) * cap;
          v.vy = (v.vy / spd) * cap;
        }
        v.x = Math.max(80, Math.min(world.WIDTH - 80, v.x + v.vx * dt));
        v.y = Math.max(80, Math.min(world.HEIGHT - 80, v.y + v.vy * dt));
        // Only collide with buildings when landed low (< 22)
        if (v.zHeight < 22) {
          world.resolveBuildingCollision(v, v.radius);
        }
      } else {
        v.zHeight = Math.max(0, v.zHeight - 65 * dt);
        if (v.zHeight > 2) v.rotorAngle += dt * 14;
        v.vx *= Math.pow(0.12, dt);
        v.vy *= Math.pow(0.12, dt);
        v.x += v.vx * dt;
        v.y += v.vy * dt;
      }
      return;
    }

    const fx = Math.cos(v.angle);
    const fy = Math.sin(v.angle);
    const rx = -fy;
    const ry = fx;

    let forwardSpeed = v.vx * fx + v.vy * fy;
    let lateralSpeed = v.vx * rx + v.vy * ry;

    // Nitro boost
    v.nitroActive = false;
    let accelBoost = 1;
    let speedCap = v.flatTires ? v.maxSpeed * 0.54 : v.maxSpeed;
    if (boost && throttle > 0 && v.nitro > 4 && v.driver === 'player' && !v.flatTires) {
      v.nitroActive = true;
      v.nitro = Math.max(0, v.nitro - 38 * dt);
      accelBoost = 1.65;
      speedCap = v.maxSpeed * 1.34;
    } else {
      v.nitro = Math.min(100, v.nitro + 12 * dt);
    }

    if (throttle > 0) {
      forwardSpeed += v.accel * accelBoost * throttle * dt;
    } else if (throttle < 0) {
      if (forwardSpeed > 35) forwardSpeed += v.accel * 1.45 * throttle * dt;
      else forwardSpeed += v.accel * 0.58 * throttle * dt;
    } else {
      forwardSpeed *= Math.pow(v.isBoat ? 0.35 : 0.45, dt);
    }

    if (handbrake) forwardSpeed *= Math.pow(0.32, dt);
    forwardSpeed = Math.max(-v.maxSpeed * 0.38, Math.min(speedCap, forwardSpeed));

    const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 140);
    const dirSign = forwardSpeed >= -10 ? 1 : -1;
    const turnMult = handbrake ? 1.44 : 1.0;
    const wobble = v.flatTires ? Math.sin(performance.now() * 0.015) * 0.45 : 0;
    v.angle += (steer + wobble) * v.turnRate * turnMult * speedFactor * dirSign * dt;

    // Wet road rain slip & flat tire grip loss!
    const slipPenalty = (rainSlip || 0) * 0.24 + (v.flatTires ? 0.36 : 0);
    const baseGrip = handbrake ? 0.34 : (v.isBoat ? 0.56 : v.grip);
    const gripFactor = Math.max(0.18, baseGrip - slipPenalty);
    lateralSpeed *= Math.pow(1 - gripFactor, dt * 8);

    const nfx = Math.cos(v.angle);
    const nfy = Math.sin(v.angle);
    const nrx = -nfy;
    const nry = nfx;

    v.vx = nfx * forwardSpeed + nrx * lateralSpeed;
    v.vy = nfy * forwardSpeed + nry * lateralSpeed;

    v.drifting = !v.isBoat && (Math.abs(lateralSpeed) > 74 || (handbrake && Math.abs(forwardSpeed) > 115) || (v.flatTires && Math.abs(forwardSpeed) > 95));

    if (v.stuntAirTime > 0) {
      v.stuntAirTime = Math.max(0, v.stuntAirTime - dt);
      v.zHeight = Math.sin((v.stuntAirTime / 0.85) * Math.PI) * 52;
    } else {
      v.zHeight = 0;
    }

    const prevX = v.x;
    const prevY = v.y;
    v.x += v.vx * dt;
    v.y += v.vy * dt;

    if (v.isBoat) {
      if (!world.isRawWater(v.x, v.y) || world.isOnPier(v.x, v.y)) {
        v.x = prevX;
        v.y = prevY;
        v.vx *= -0.25;
        v.vy *= -0.25;
      }
      if (Math.hypot(v.vx, v.vy) > 65 && Math.random() < 0.78) {
        particles.push({
          x: v.x - nfx * (v.w * 0.48) + (Math.random() - 0.5) * 10,
          y: v.y - nfy * (v.w * 0.48) + (Math.random() - 0.5) * 10,
          vx: -v.vx * 0.15 + (Math.random() - 0.5) * 24,
          vy: -v.vy * 0.15 + (Math.random() - 0.5) * 24,
          r: (v.isJetSki ? 3 : 4.5) + Math.random() * 4.5,
          life: 0.42,
          maxLife: 0.42,
          color: 'rgba(210, 250, 255, 0.78)'
        });
      }
    } else {
      if (world.isBeach(v.x, v.y)) {
        v.vx *= Math.pow(0.58, dt);
        v.vy *= Math.pow(0.58, dt);
      }
      if (v.zHeight < 5 && world.isWater(v.x, v.y)) {
        v.x = prevX;
        v.y = prevY;
        v.vx *= -0.3;
        v.vy *= -0.3;
      }
      const hitWall = world.resolveBuildingCollision(v, v.radius);
      if (hitWall) {
        const impact = Math.hypot(v.vx, v.vy);
        if (impact > 180) {
          v.hp -= (impact - 150) * 0.04;
          if (v.driver === 'player') GTA6.Audio.playCrash(impact / 600);
          for (let s = 0; s < 5; s++) {
            particles.push({
              x: v.x + (Math.random() - 0.5) * 16,
              y: v.y + (Math.random() - 0.5) * 16,
              vx: (Math.random() - 0.5) * 160,
              vy: (Math.random() - 0.5) * 160,
              r: 2.5,
              life: 0.28,
              maxLife: 0.28,
              color: '#ffd166'
            });
          }
        }
        v.vx *= 0.45;
        v.vy *= 0.45;
      }
    }

    // Flat tire rim sparks!
    if (v.flatTires && Math.hypot(v.vx, v.vy) > 55 && Math.random() < 0.7) {
      const rearX = v.x - nfx * (v.w * 0.34);
      const rearY = v.y - nfy * (v.w * 0.34);
      particles.push({
        x: rearX + (Math.random() - 0.5) * 14,
        y: rearY + (Math.random() - 0.5) * 14,
        vx: -v.vx * 0.3 + (Math.random() - 0.5) * 80,
        vy: -v.vy * 0.3 + (Math.random() - 0.5) * 80,
        r: 2.2,
        life: 0.22,
        maxLife: 0.22,
        color: Math.random() > 0.4 ? '#ffe082' : '#ff6b35'
      });
    }

    // Drift tire skid marks & smoke
    if (v.drifting && v.zHeight < 3) {
      const rearX = v.x - nfx * (v.w * 0.34);
      const rearY = v.y - nfy * (v.w * 0.34);
      const halfT = v.h * 0.34;
      skids.push({
        x1: rearX + nrx * halfT,
        y1: rearY + nry * halfT,
        x2: rearX + nrx * halfT - v.vx * dt,
        y2: rearY + nry * halfT - v.vy * dt,
        alpha: 0.42
      });
      if (!v.isBike) {
        skids.push({
          x1: rearX - nrx * halfT,
          y1: rearY - nry * halfT,
          x2: rearX - nrx * halfT - v.vx * dt,
          y2: rearY - nry * halfT - v.vy * dt,
          alpha: 0.42
        });
      }
      if (Math.random() < 0.6) {
        particles.push({
          x: rearX + (Math.random() - 0.5) * 14,
          y: rearY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 28,
          vy: (Math.random() - 0.5) * 28,
          r: 5 + Math.random() * 5,
          life: 0.42,
          maxLife: 0.42,
          color: 'rgba(220, 220, 235, 0.45)'
        });
      }
    }

    // Nitro exhaust flames
    if (v.nitroActive) {
      const rearX = v.x - nfx * (v.w * 0.52);
      const rearY = v.y - nfy * (v.w * 0.52);
      particles.push({
        x: rearX + (Math.random() - 0.5) * 6,
        y: rearY + (Math.random() - 0.5) * 6,
        vx: -nfx * 180 + (Math.random() - 0.5) * 30,
        vy: -nfy * 180 + (Math.random() - 0.5) * 30,
        r: 4 + Math.random() * 4,
        life: 0.2,
        maxLife: 0.2,
        color: Math.random() > 0.4 ? '#00f0ff' : '#ff2e97'
      });
    }

    // Damage smoke & fire
    const hpRatio = v.hp / v.maxHp;
    if (hpRatio < 0.45 && Math.random() < 0.35) {
      const hoodX = v.x + nfx * (v.w * 0.3);
      const hoodY = v.y + nfy * (v.w * 0.3);
      particles.push({
        x: hoodX + (Math.random() - 0.5) * 8,
        y: hoodY + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 20,
        vy: -20 - Math.random() * 20,
        r: 6 + Math.random() * 6,
        life: 0.55,
        maxLife: 0.55,
        color: hpRatio < 0.2 ? (Math.random() > 0.45 ? '#ff5722' : '#ffca28') : 'rgba(60, 60, 72, 0.65)'
      });
    }
  }

  return {
    WEAPONS,
    VEHICLE_SPECS,
    createCharacter,
    createVehicle,
    createPed,
    createHelicopter,
    createSpikeStrip,
    updateVehiclePhysics
  };
})();
