// Full 3D Vehicles, 6-Speed Transmission, Suspension Pitch/Roll, Ramp Jumps, Boats, Jet Skis, Flyable Maverick Helicopter & Vice Auto Customs
import * as THREE from 'three';

export const VEHICLE_SPECS = {
  cheetah: { name: 'Cheetah Vice', w: 2.3, l: 5.0, h: 1.25, accel: 34, maxSpeed: 64, turnRate: 2.6, grip: 0.91, hp: 165, color: '#ff2e97', accent: '#00f0ff', sports: true, engine: 'v10', spoiler: true },
  banshee: { name: 'Banshee GT', w: 2.2, l: 4.8, h: 1.22, accel: 31, maxSpeed: 60, turnRate: 2.75, grip: 0.90, hp: 155, color: '#00d2ff', accent: '#ffffff', sports: true, engine: 'v10', spoiler: false },
  sabre: { name: 'Sabre Turbo', w: 2.35, l: 5.1, h: 1.38, accel: 29, maxSpeed: 56, turnRate: 2.45, grip: 0.86, hp: 185, color: '#ffb830', accent: '#1e162e', sports: true, engine: 'v8', spoiler: true },
  bike: { name: 'PCJ-600 Vice', w: 1.0, l: 2.6, h: 1.15, accel: 36, maxSpeed: 62, turnRate: 3.4, grip: 0.93, hp: 100, color: '#a855f7', accent: '#00f0ff', sports: true, isBike: true, engine: 'bike' },
  taxi: { name: 'Vice Cab', w: 2.2, l: 4.7, h: 1.48, accel: 23, maxSpeed: 46, turnRate: 2.4, grip: 0.91, hp: 160, color: '#facc15', accent: '#111827', engine: 'v8' },
  suv: { name: 'Bison SUV', w: 2.5, l: 5.3, h: 1.85, accel: 22, maxSpeed: 45, turnRate: 2.1, grip: 0.92, hp: 240, color: '#334155', accent: '#94a3b8', engine: 'v8' },
  police: { name: 'VCPD Interceptor', w: 2.3, l: 5.0, h: 1.42, accel: 32, maxSpeed: 61, turnRate: 2.7, grip: 0.92, hp: 205, color: '#0f172a', accent: '#ffffff', isPolice: true, engine: 'v8' },
  swat: { name: 'VCPD Enforcer', w: 2.7, l: 6.0, h: 2.35, accel: 24, maxSpeed: 50, turnRate: 2.0, grip: 0.93, hp: 330, color: '#1e293b', accent: '#3b82f6', isPolice: true, engine: 'v8' },
  ambulance: { name: 'Vice EMS Ambulance', w: 2.6, l: 5.8, h: 2.35, accel: 22, maxSpeed: 46, turnRate: 2.1, grip: 0.92, hp: 230, color: '#f8fafc', accent: '#ef4444', isEmergency: true, engine: 'v8' },
  firetruck: { name: 'Vice Fire Engine', w: 2.8, l: 7.0, h: 2.65, accel: 20, maxSpeed: 44, turnRate: 1.85, grip: 0.93, hp: 340, color: '#dc2626', accent: '#facc15', isEmergency: true, engine: 'v8' },
  armored: { name: 'Gruppe 6 Armored Van', w: 2.8, l: 6.4, h: 2.5, accel: 21, maxSpeed: 43, turnRate: 1.9, grip: 0.94, hp: 420, color: '#10b981', accent: '#ecfdf5', engine: 'v8' },
  boat: { name: 'Squalo Speedboat', w: 2.6, l: 6.8, h: 1.35, accel: 28, maxSpeed: 54, turnRate: 2.4, grip: 0.94, hp: 200, color: '#ffffff', accent: '#ff2e97', isBoat: true, engine: 'v10' },
  jetski: { name: 'Vice Wave Jet Ski', w: 1.4, l: 3.4, h: 1.0, accel: 34, maxSpeed: 58, turnRate: 3.4, grip: 0.95, hp: 120, color: '#00f0ff', accent: '#ff2e97', isBoat: true, isJetSki: true, engine: 'bike' },
  maverick: { name: 'Vice Maverick Heli', w: 2.8, l: 7.6, h: 2.8, accel: 30, maxSpeed: 56, turnRate: 2.4, grip: 0.9, hp: 380, color: '#1e1b4b', accent: '#ff2e97', isHeli: true, engine: 'heli' }
};

let nextVehId = 1;
let _glowTex = null;
function getSoftGlowTexture() {
  if (_glowTex) return _glowTex;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.42)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  _glowTex = new THREE.CanvasTexture(c);
  return _glowTex;
}

export function buildVehicleMesh(v) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group(); // Tilts for suspension pitch/roll!
  root.add(bodyGroup);
  v.bodyGroup = bodyGroup;
  v.wheels = [];

  const primaryMat = new THREE.MeshStandardMaterial({ color: v.color, roughness: 0.24, metalness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: v.accent, roughness: 0.35, metalness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#111c33', roughness: 0.08, metalness: 0.9 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#11131c', roughness: 0.8 });
  const headMat = new THREE.MeshBasicMaterial({ color: '#fff8d6' });
  const tailMat = new THREE.MeshBasicMaterial({ color: '#ff1f57' });
  v.primaryMat = primaryMat;
  v.accentMat = accentMat;

  // 1. Flyable Vice Maverick 3D Helicopter
  if (v.isHeli) {
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 4.2), primaryMat);
    cabin.position.set(0, 1.8, 0.3);
    cabin.castShadow = true;
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.9), glassMat);
    cockpit.position.set(0, 1.9, 1.9);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 4.6), primaryMat);
    tail.position.set(0, 2.0, -3.6);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.8, 1.2), accentMat);
    fin.position.set(0, 2.5, -5.6);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.35, 3.8), accentMat);
    stripe.position.set(0, 1.4, 0.3);
    // Landing skids
    [-1.1, 1.1].forEach(sx => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.2, 6), darkMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.2, 0.3);
      bodyGroup.add(skid);
    });
    // Main Rotor Assembly
    const rotorHub = new THREE.Group();
    rotorHub.position.set(0, 3.15, 0.2);
    const bladeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.3, metalness: 0.7 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.08, 0.38), bladeMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 9.6), bladeMat);
    rotorHub.add(b1, b2);
    bodyGroup.add(cabin, cockpit, tail, fin, stripe, rotorHub);
    v.mainRotor = rotorHub;

    const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.8, 0.22), bladeMat);
    tailRotor.position.set(0.45, 2.4, -5.6);
    bodyGroup.add(tailRotor);
    v.tailRotor = tailRotor;
    return root;
  }

  // 2. Boats & Jet Skis
  if (v.isBoat) {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(v.w, v.h * 0.7, v.l), primaryMat);
    hull.position.y = v.h * 0.35;
    hull.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(v.w * 0.62, v.l * 0.32, 4), primaryMat);
    nose.rotation.x = Math.PI / 2;
    nose.rotation.y = Math.PI / 4;
    nose.position.set(0, v.h * 0.38, v.l * 0.64);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.35, 0.16, v.l * 0.85), accentMat);
    stripe.position.set(0, v.h * 0.72, 0);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.72, 0.55, 1.0), glassMat);
    shield.position.set(0, v.h * 0.85, 0.5);
    shield.rotation.x = -0.45;
    bodyGroup.add(hull, nose, stripe, shield);
    return root;
  }

  // 3. Street Motorcycle (PCJ-600)
  if (v.isBike) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 2.1), primaryMat);
    frame.position.set(0, 0.78, 0);
    frame.castShadow = true;
    const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.85), accentMat);
    fairing.position.set(0, 0.95, 0.75);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.12), headMat);
    head.position.set(0, 0.98, 1.2);
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    [0.95, -0.95].forEach(wz => {
      const wMesh = new THREE.Mesh(wheelGeo, darkMat);
      wMesh.position.set(0, 0.42, wz);
      bodyGroup.add(wMesh);
      v.wheels.push(wMesh);
    });
    bodyGroup.add(frame, fairing, head);
    return root;
  }

  // 4. Sculpted Cars, Supercars, VCPD, Ambulance, Firetruck & Armored Van
  const chassisH = v.h * 0.54;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(v.w, chassisH, v.l), primaryMat);
  chassis.position.y = 0.44 + chassisH / 2;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyGroup.add(chassis);

  // Cabin / Windshield
  const isTruck = v.type === 'swat' || v.type === 'armored' || v.type === 'ambulance' || v.type === 'firetruck' || v.type === 'suv';
  const cabL = isTruck ? v.l * 0.72 : v.l * 0.46;
  const cabH = v.h * 0.48;
  const cabZ = isTruck ? -v.l * 0.05 : -v.l * 0.06;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.86, cabH, cabL), isTruck ? primaryMat : glassMat);
  cabin.position.set(0, 0.44 + chassisH + cabH / 2 - 0.05, cabZ);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  // Roof cap on sports/sedans
  if (!isTruck) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.82, 0.14, cabL * 0.74), primaryMat);
    roof.position.set(0, 0.44 + chassisH + cabH - 0.04, cabZ);
    bodyGroup.add(roof);
  } else {
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.78, cabH * 0.58, 0.18), glassMat);
    windshield.position.set(0, 0.44 + chassisH + cabH * 0.5, cabZ + cabL / 2 + 0.04);
    bodyGroup.add(windshield);
  }

  // Racing Stripe / Police Doors
  if (v.isPolice) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(v.w + 0.06, chassisH * 0.88, v.l * 0.36), accentMat);
    door.position.set(0, 0.44 + chassisH / 2, 0);
    bodyGroup.add(door);
  } else if (v.sports) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.24, 0.08, v.l * 0.96), accentMat);
    stripe.position.set(0, 0.44 + chassisH + 0.02, 0);
    bodyGroup.add(stripe);
  }

  // Rear GT Spoiler (toggleable in Vice Auto Customs!)
  const spoilerGroup = new THREE.Group();
  const wing = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.96, 0.1, 0.45), accentMat);
  wing.position.set(0, 0.44 + chassisH + 0.42, -v.l / 2 + 0.35);
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.24), darkMat);
  strutL.position.set(-v.w * 0.34, 0.44 + chassisH + 0.2, -v.l / 2 + 0.35);
  const strutR = strutL.clone(); strutR.position.x = v.w * 0.34;
  spoilerGroup.add(wing, strutL, strutR);
  spoilerGroup.visible = !!v.spoiler;
  bodyGroup.add(spoilerGroup);
  v.spoilerMesh = spoilerGroup;

  // Glowing Headlights & Red Tail Lightbar
  [-v.w * 0.34, v.w * 0.34].forEach(hx => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.1), headMat);
    hl.position.set(hx, 0.44 + chassisH * 0.55, v.l / 2 + 0.02);
    bodyGroup.add(hl);
  });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.86, 0.2, 0.1), tailMat);
  tailBar.position.set(0, 0.44 + chassisH * 0.58, -v.l / 2 - 0.02);
  bodyGroup.add(tailBar);

  // Flashing Red/Blue Emergency Lightbar on Police, Ambulance & Firetruck
  if (v.isPolice || v.isEmergency) {
    const redMat = new THREE.MeshBasicMaterial({ color: '#ff1744' });
    const blueMat = new THREE.MeshBasicMaterial({ color: '#2979ff' });
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, 0.35), redMat);
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, 0.35), blueMat);
    const barY = 0.44 + chassisH + cabH + 0.12;
    barL.position.set(-0.42, barY, cabZ + 0.2);
    barR.position.set(0.42, barY, cabZ + 0.2);
    bodyGroup.add(barL, barR);
    v.sirenL = barL;
    v.sirenR = barR;
  }

  // 4 Spinning 3D Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wx = v.w / 2 - 0.05;
  const wz = v.l * 0.32;
  [[wx, wz], [-wx, wz], [wx, -wz], [-wx, -wz]].forEach(([x, z]) => {
    const wm = new THREE.Mesh(wheelGeo, darkMat);
    wm.position.set(x, 0.42, z);
    root.add(wm);
    v.wheels.push(wm);
  });

  // Glowing 3D Soft-Radial Neon Underglow!
  const glowMat = new THREE.MeshBasicMaterial({
    color: v.underglow || '#ff2e97',
    map: getSoftGlowTexture(),
    transparent: true,
    opacity: v.underglow ? 0.85 : 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(v.w + 2.4, v.l + 2.4), glowMat);
  glowPlane.rotation.x = -Math.PI / 2;
  glowPlane.position.y = 0.14;
  root.add(glowPlane);
  v.underglowMat = glowMat;

  return root;
}

export function createVehicle3D(scene, type, x, z, yaw = 0, opts = {}) {
  const spec = VEHICLE_SPECS[type] || VEHICLE_SPECS.cheetah;
  const turboMult = opts.turbo ? 1.26 : 1.0;
  const armorMult = opts.armored ? 1.65 : 1.0;
  const v = {
    id: nextVehId++,
    type,
    name: spec.name,
    x,
    y: 0,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw, // 0 = +Z forward in Three.js!
    w: spec.w,
    l: spec.l,
    h: spec.h,
    radius: Math.max(spec.w, spec.l) * 0.42,
    accel: spec.accel * turboMult,
    maxSpeed: spec.maxSpeed * turboMult,
    turnRate: spec.turnRate,
    grip: spec.grip,
    hp: Math.round(spec.hp * armorMult),
    maxHp: Math.round(spec.hp * armorMult),
    color: opts.color || spec.color,
    accent: opts.accent || spec.accent,
    engine: spec.engine || 'v8',
    sports: !!spec.sports,
    isBike: !!spec.isBike,
    isPolice: !!spec.isPolice,
    isEmergency: !!spec.isEmergency,
    isBoat: !!spec.isBoat,
    isJetSki: !!spec.isJetSki,
    isHeli: !!spec.isHeli,
    spoiler: opts.spoiler !== undefined ? opts.spoiler : !!spec.spoiler,
    turbo: !!opts.turbo,
    armored: !!opts.armored,
    bulletproofTires: !!opts.bulletproofTires,
    underglow: opts.underglow || null,
    driver: opts.driver || null,
    sirenOn: !!opts.sirenOn,
    nitro: 100,
    nitroActive: false,
    drifting: false,
    flatTires: false,
    gear: 1,
    rpm: 0.18,
    airborne: false,
    airTime: 0,
    rollAngle: 0,
    pitchAngle: 0,
    destroyed: false,
    despawnTimer: 0,
    aiTurnCooldown: 0,
    aiTargetSpeed: spec.maxSpeed * (opts.driver === 'traffic' ? 0.36 : 0.82),
    missionTag: opts.missionTag || null,
    mesh: null
  };

  v.mesh = buildVehicleMesh(v);
  v.mesh.position.set(x, 0, z);
  v.mesh.rotation.y = yaw;
  scene.add(v.mesh);
  return v;
}

export function updateVehiclePhysics3D(v, throttle, steer, handbrake, boost, dt, world, audio, spawnParticle, rainSlip = 0) {
  if (v.destroyed) {
    v.vx *= Math.pow(0.12, dt);
    v.vz *= Math.pow(0.12, dt);
    v.x += v.vx * dt;
    v.z += v.vz * dt;
    const gy = world.getGroundY(v.x, v.z);
    v.y = Math.max(gy, v.y - 16 * dt);
    v.mesh.position.set(v.x, v.y, v.z);
    return;
  }

  // Flashing Police / Emergency Lightbar
  if (v.sirenL && v.sirenR) {
    const flash = Math.floor(performance.now() * 0.01) % 2 === 0;
    v.sirenL.material.color.set(v.sirenOn ? (flash ? '#ff1744' : '#2979ff') : '#334155');
    v.sirenR.material.color.set(v.sirenOn ? (flash ? '#2979ff' : '#ff1744') : '#334155');
  }

  // 1. Flyable Vice Maverick 3D Helicopter Physics!
  if (v.isHeli) {
    const flying = v.driver === 'player';
    if (flying) {
      if (v.mainRotor) v.mainRotor.rotation.y += dt * 28;
      if (v.tailRotor) v.tailRotor.rotation.x += dt * 36;
      const targetAlt = handbrake ? world.getGroundY(v.x, v.z) : (boost ? 48 : 26);
      v.y += (targetAlt - v.y) * Math.min(1, dt * 2.6);
      v.yaw -= steer * v.turnRate * dt;
      const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
      const thrust = boost ? v.accel * 1.35 : v.accel;
      if (throttle !== 0) {
        v.vx += fx * thrust * throttle * dt;
        v.vz += fz * thrust * throttle * dt;
      }
      v.vx *= Math.pow(0.28, dt);
      v.vz *= Math.pow(0.28, dt);
      const spd = Math.hypot(v.vx, v.vz);
      const cap = boost ? v.maxSpeed * 1.25 : v.maxSpeed;
      if (spd > cap) { v.vx = (v.vx / spd) * cap; v.vz = (v.vz / spd) * cap; }
      v.x = Math.max(-410, Math.min(440, v.x + v.vx * dt));
      v.z = Math.max(-310, Math.min(350, v.z + v.vz * dt));
      if (v.y < 14) world.resolveBuildingCollision(v, v.radius, v.y);

      // Authentic helicopter nose-down forward tilt & banking!
      v.pitchAngle += (throttle * 0.24 - v.pitchAngle) * Math.min(1, dt * 6);
      v.rollAngle += (-steer * 0.28 - v.rollAngle) * Math.min(1, dt * 6);
      v.rpm = Math.min(1, 0.45 + spd / v.maxSpeed * 0.55);
    } else {
      const gy = world.getGroundY(v.x, v.z);
      v.y = Math.max(gy, v.y - 12 * dt);
      if (v.y > gy + 0.5 && v.mainRotor) v.mainRotor.rotation.y += dt * 14;
      v.pitchAngle *= 0.9; v.rollAngle *= 0.9;
    }
    v.mesh.position.set(v.x, v.y, v.z);
    v.mesh.rotation.y = v.yaw;
    v.bodyGroup.rotation.x = v.pitchAngle;
    v.bodyGroup.rotation.z = v.rollAngle;
    return;
  }

  // Forward (+Z local) and Right (+X local) vectors in Three.js yaw convention
  const fx = Math.sin(v.yaw);
  const fz = Math.cos(v.yaw);
  const rx = Math.cos(v.yaw);
  const rz = -Math.sin(v.yaw);

  let fwd = v.vx * fx + v.vz * fz;
  let lat = v.vx * rx + v.vz * rz;

  // Nitro Boost
  v.nitroActive = false;
  let accelMult = 1;
  let speedCap = v.flatTires ? v.maxSpeed * 0.52 : v.maxSpeed;
  if (boost && throttle > 0 && v.nitro > 4 && v.driver === 'player' && !v.flatTires) {
    v.nitroActive = true;
    v.nitro = Math.max(0, v.nitro - 34 * dt);
    accelMult = 1.65;
    speedCap = v.maxSpeed * 1.32;
  } else {
    v.nitro = Math.min(100, v.nitro + 12 * dt);
  }

  if (!v.airborne) {
    if (throttle > 0) fwd += v.accel * accelMult * throttle * dt;
    else if (throttle < 0) fwd += v.accel * (fwd > 4 ? 1.55 : 0.55) * throttle * dt;
    else fwd *= Math.pow(v.isBoat ? 0.35 : 0.48, dt);

    if (handbrake) fwd *= Math.pow(0.32, dt);
    fwd = Math.max(-v.maxSpeed * 0.36, Math.min(speedCap, fwd));

    const spdFact = Math.min(1, Math.abs(fwd) / 14);
    const dirSign = fwd >= -1 ? 1 : -1;
    const wobble = v.flatTires ? Math.sin(performance.now() * 0.015) * 0.42 : 0;
    v.yaw -= (steer + wobble) * v.turnRate * (handbrake ? 1.42 : 1) * spdFact * dirSign * dt;

    const slipPen = rainSlip * 0.24 + (v.flatTires ? 0.38 : 0);
    const baseGrip = handbrake ? 0.34 : (v.isBoat ? 0.56 : v.grip);
    lat *= Math.pow(1 - Math.max(0.18, baseGrip - slipPen), dt * 8);
  }

  const nfx = Math.sin(v.yaw), nfz = Math.cos(v.yaw);
  const nrx = Math.cos(v.yaw), nrz = -Math.sin(v.yaw);
  v.vx = nfx * fwd + nrx * lat;
  v.vz = nfz * fwd + nrz * lat;
  v.drifting = !v.isBoat && !v.airborne && (Math.abs(lat) > 7.5 || (handbrake && Math.abs(fwd) > 12));

  // 6-Speed Automatic Transmission + Turbo Blow-Off Valve on Upshift!
  const speedRatio = Math.min(1.15, Math.abs(fwd) / v.maxSpeed);
  const newGear = Math.max(1, Math.min(6, Math.floor(speedRatio * 5.6) + 1));
  if (newGear > v.gear && v.driver === 'player' && v.sports && audio) {
    audio.playTurboShift();
  }
  v.gear = newGear;
  const gearFloor = (v.gear - 1) / 6;
  const gearCeil = v.gear / 6;
  v.rpm = Math.max(0.18, Math.min(1.0, 0.22 + ((speedRatio - gearFloor) / (gearCeil - gearFloor + 0.01)) * 0.78));

  const prevX = v.x, prevZ = v.z;
  const prevGroundY = world.getGroundY(v.x, v.z);
  v.x += v.vx * dt;
  v.z += v.vz * dt;

  // Vertical Elevation, Ramp Launches & Gravity!
  if (v.isBoat) {
    if (!world.isRawWater(v.x, v.z) || world.isOnPier(v.x, v.z)) {
      v.x = prevX; v.z = prevZ; v.vx *= -0.25; v.vz *= -0.25;
    }
    v.y = -0.5 + Math.sin(performance.now() * 0.004 + v.id) * 0.16;
    if (Math.hypot(v.vx, v.vz) > 6 && Math.random() < 0.6) {
      spawnParticle(v.x - nfx * (v.l * 0.5), 0.1, v.z - nfz * (v.l * 0.5), '#d8faff', 0.45, 0.7);
    }
  } else {
    if (world.isBeach(v.x, v.z)) { v.vx *= Math.pow(0.65, dt); v.vz *= Math.pow(0.65, dt); }
    const newGroundY = world.getGroundY(v.x, v.z);

    // Keep cars out of deep ocean/bay
    if (!v.airborne && world.isWater(v.x, v.z)) {
      v.x = prevX; v.z = prevZ; v.vx *= -0.3; v.vz *= -0.3;
    }

    // Ramp launch detection (just left a raised ramp lip at high speed!)
    if (!v.airborne && prevGroundY > 1.8 && newGroundY < prevGroundY - 0.8 && Math.abs(fwd) > 22) {
      v.airborne = true;
      v.vy = Math.min(22, Math.abs(fwd) * 0.36);
      v.airTime = 0;
    }

    if (v.airborne) {
      v.vy -= 26 * dt;
      v.y += v.vy * dt;
      v.airTime += dt;
      if (v.y <= newGroundY) {
        v.y = newGroundY;
        v.vy = 0;
        v.airborne = false;
        if (v.driver === 'player' && audio && v.airTime > 0.45) audio.playCrash(0.28);
      }
    } else {
      v.y = newGroundY;
    }

    const hitWall = world.resolveBuildingCollision(v, v.radius, v.y);
    if (hitWall) {
      const imp = Math.hypot(v.vx, v.vz);
      if (imp > 16) {
        v.hp -= (imp - 14) * 0.65;
        if (v.driver === 'player' && audio) audio.playCrash(imp / 55);
        spawnParticle(v.x, v.y + 1.0, v.z, '#ffd166', 0.35, 1.1);
      }
      v.vx *= 0.4; v.vz *= 0.4;
    }
  }

  // Real 3D Suspension Body Roll & Pitch!
  const targetRoll = v.isBike ? steer * Math.min(1, Math.abs(fwd) / 20) * 0.55 : -steer * Math.min(1, Math.abs(fwd) / 28) * (handbrake ? 0.16 : 0.09);
  const targetPitch = v.airborne ? -v.vy * 0.022 : (v.nitroActive ? -0.075 : (throttle < 0 && fwd > 5 ? 0.08 : -throttle * 0.035));
  v.rollAngle += (targetRoll - v.rollAngle) * Math.min(1, dt * 8);
  v.pitchAngle += (targetPitch - v.pitchAngle) * Math.min(1, dt * 8);

  // Spin wheels & animate nitro/smoke/sparks
  const wheelSpin = fwd * dt * 2.2;
  for (let i = 0; i < v.wheels.length; i++) v.wheels[i].rotation.x += wheelSpin;

  if (v.drifting && Math.random() < 0.55) {
    spawnParticle(v.x - nfx * (v.l * 0.36), v.y + 0.3, v.z - nfz * (v.l * 0.36), '#d4d4e8', 0.5, 0.85);
  }
  if (v.nitroActive) {
    spawnParticle(v.x - nfx * (v.l * 0.52), v.y + 0.5, v.z - nfz * (v.l * 0.52), Math.random() > 0.4 ? '#00f0ff' : '#ff2e97', 0.22, 0.65);
  }
  if (v.flatTires && Math.abs(fwd) > 6 && Math.random() < 0.65) {
    spawnParticle(v.x - nfx * (v.l * 0.35), v.y + 0.25, v.z - nfz * (v.l * 0.35), '#ff9e44', 0.24, 0.4);
  }
  if (v.hp / v.maxHp < 0.45 && Math.random() < 0.35) {
    spawnParticle(v.x + nfx * (v.l * 0.35), v.y + 1.1, v.z + nfz * (v.l * 0.35), v.hp / v.maxHp < 0.2 ? '#ff5722' : '#4a4a58', 0.6, 1.0);
  }

  v.mesh.position.set(v.x, v.y, v.z);
  v.mesh.rotation.y = v.yaw;
  v.bodyGroup.rotation.z = v.rollAngle;
  v.bodyGroup.rotation.x = v.pitchAngle;
}
