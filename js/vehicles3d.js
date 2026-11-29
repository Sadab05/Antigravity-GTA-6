// Sculpted High-Poly 3D Vehicles — Beveled Aerodynamic Bodies, Clearcoat Paint Reflections, 5-Spoke Alloy Rims, 6-Speed Drift Physics, Boats & Rounded Maverick Helicopter
import * as THREE from 'three';

export const VEHICLE_SPECS = {
  cheetah: { name: 'Cheetah Vice', w: 2.32, l: 5.05, h: 1.24, accel: 34, maxSpeed: 64, turnRate: 2.6, grip: 0.91, hp: 165, color: '#ff2e97', accent: '#00f0ff', sports: true, engine: 'v10', spoiler: true, bodyStyle: 'supercar' },
  banshee: { name: 'Banshee GT', w: 2.24, l: 4.88, h: 1.22, accel: 31, maxSpeed: 60, turnRate: 2.75, grip: 0.90, hp: 155, color: '#00d2ff', accent: '#ffffff', sports: true, engine: 'v10', spoiler: false, bodyStyle: 'supercar' },
  sabre: { name: 'Sabre Turbo', w: 2.36, l: 5.12, h: 1.38, accel: 29, maxSpeed: 56, turnRate: 2.45, grip: 0.86, hp: 185, color: '#ffb830', accent: '#1e162e', sports: true, engine: 'v8', spoiler: true, bodyStyle: 'muscle' },
  bike: { name: 'PCJ-600 Vice', w: 1.0, l: 2.6, h: 1.15, accel: 36, maxSpeed: 62, turnRate: 3.4, grip: 0.93, hp: 100, color: '#a855f7', accent: '#00f0ff', sports: true, isBike: true, engine: 'bike' },
  taxi: { name: 'Vice Cab', w: 2.22, l: 4.75, h: 1.48, accel: 23, maxSpeed: 46, turnRate: 2.4, grip: 0.91, hp: 160, color: '#facc15', accent: '#111827', engine: 'v8', bodyStyle: 'sedan' },
  suv: { name: 'Bison SUV', w: 2.5, l: 5.3, h: 1.85, accel: 22, maxSpeed: 45, turnRate: 2.1, grip: 0.92, hp: 240, color: '#334155', accent: '#94a3b8', engine: 'v8', bodyStyle: 'suv' },
  police: { name: 'VCPD Interceptor', w: 2.3, l: 5.05, h: 1.42, accel: 32, maxSpeed: 61, turnRate: 2.7, grip: 0.92, hp: 205, color: '#0f172a', accent: '#ffffff', isPolice: true, engine: 'v8', bodyStyle: 'sedan' },
  swat: { name: 'VCPD Enforcer', w: 2.7, l: 6.0, h: 2.35, accel: 24, maxSpeed: 50, turnRate: 2.0, grip: 0.93, hp: 330, color: '#1e293b', accent: '#3b82f6', isPolice: true, engine: 'v8', bodyStyle: 'truck' },
  ambulance: { name: 'Vice EMS Ambulance', w: 2.6, l: 5.8, h: 2.35, accel: 22, maxSpeed: 46, turnRate: 2.1, grip: 0.92, hp: 230, color: '#f8fafc', accent: '#ef4444', isEmergency: true, engine: 'v8', bodyStyle: 'truck' },
  firetruck: { name: 'Vice Fire Engine', w: 2.8, l: 7.0, h: 2.65, accel: 20, maxSpeed: 44, turnRate: 1.85, grip: 0.93, hp: 340, color: '#dc2626', accent: '#facc15', isEmergency: true, engine: 'v8', bodyStyle: 'truck' },
  armored: { name: 'Gruppe 6 Armored Van', w: 2.8, l: 6.4, h: 2.5, accel: 21, maxSpeed: 43, turnRate: 1.9, grip: 0.94, hp: 420, color: '#10b981', accent: '#ecfdf5', engine: 'v8', bodyStyle: 'truck' },
  boat: { name: 'Squalo Speedboat', w: 2.6, l: 6.8, h: 1.35, accel: 28, maxSpeed: 54, turnRate: 2.4, grip: 0.94, hp: 200, color: '#ffffff', accent: '#ff2e97', isBoat: true, engine: 'v10' },
  jetski: { name: 'Vice Wave Jet Ski', w: 1.4, l: 3.4, h: 1.0, accel: 34, maxSpeed: 58, turnRate: 3.4, grip: 0.95, hp: 120, color: '#00f0ff', accent: '#ff2e97', isBoat: true, isJetSki: true, engine: 'bike' },
  maverick: { name: 'Vice Maverick Heli', w: 2.8, l: 7.6, h: 2.8, accel: 30, maxSpeed: 56, turnRate: 2.4, grip: 0.9, hp: 380, color: '#1e1b4b', accent: '#ff2e97', isHeli: true, engine: 'heli' }
};

let nextVehId = 1;
let _glowTex = null;
const bodyGeoCache = new Map();
const sharedMats = {};

function getSharedMats() {
  if (sharedMats.tire) return sharedMats;
  sharedMats.tire = new THREE.MeshStandardMaterial({ color: '#14151c', roughness: 0.85, metalness: 0.08 });
  sharedMats.alloy = new THREE.MeshStandardMaterial({ color: '#d8e0eb', roughness: 0.18, metalness: 0.92 });
  sharedMats.chrome = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.1, metalness: 0.98 });
  sharedMats.caliper = new THREE.MeshStandardMaterial({ color: '#ff2e55', roughness: 0.35, metalness: 0.4 });
  sharedMats.glass = new THREE.MeshPhysicalMaterial({ color: '#0e1a30', roughness: 0.05, metalness: 0.25, clearcoat: 1.0, reflectivity: 1.0 });
  sharedMats.carbon = new THREE.MeshStandardMaterial({ color: '#1a1c26', roughness: 0.45, metalness: 0.35 });
  sharedMats.head = new THREE.MeshBasicMaterial({ color: '#fff9dc' });
  sharedMats.tail = new THREE.MeshBasicMaterial({ color: '#ff1f57' });
  return sharedMats;
}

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

// High-Poly 5-Spoke Metallic Alloy Wheel + Rubber Tire + Brake Rotor & Caliper!
const wheelTireGeo = new THREE.CylinderGeometry(0.43, 0.43, 0.34, 20);
wheelTireGeo.rotateZ(Math.PI / 2);
const wheelRimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.355, 16);
wheelRimGeo.rotateZ(Math.PI / 2);
const wheelSpokeGeo = new THREE.BoxGeometry(0.365, 0.5, 0.06);
const wheelHubGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.38, 10);
wheelHubGeo.rotateZ(Math.PI / 2);

function createAlloyWheel() {
  const m = getSharedMats();
  const g = new THREE.Group();
  const tire = new THREE.Mesh(wheelTireGeo, m.tire);
  const rim = new THREE.Mesh(wheelRimGeo, m.carbon);
  const hub = new THREE.Mesh(wheelHubGeo, m.alloy);
  g.add(tire, rim, hub);
  // 5 Metallic Alloy Spokes
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(wheelSpokeGeo, m.alloy);
    sp.rotation.x = (i / 5) * Math.PI;
    g.add(sp);
  }
  return g;
}

// Sculpted Beveled Car Body Geometry from true Automotive Side Profile!
function getSculptedBodyGeo(style, w, l, h) {
  const key = `${style}_${w.toFixed(2)}_${l.toFixed(2)}_${h.toFixed(2)}`;
  if (bodyGeoCache.has(key)) return bodyGeoCache.get(key);

  const hl = l / 2;
  const s = new THREE.Shape();
  if (style === 'supercar') {
    // Low wedge aerodynamic exotic supercar silhouette (front = +X before rotation!)
    s.moveTo(-hl, 0.38);
    s.lineTo(hl - 0.15, 0.36);
    s.quadraticCurveTo(hl + 0.08, 0.52, hl - 0.12, 0.72); // sculpted nose
    s.lineTo(hl * 0.42, 0.88); // sloped hood
    s.lineTo(hl * 0.06, h + 0.22); // raked windshield
    s.lineTo(-hl * 0.46, h + 0.2); // sleek roofline
    s.lineTo(-hl * 0.86, 0.92); // fastback rear deck
    s.lineTo(-hl, 0.82);
    s.closePath();
  } else if (style === 'muscle') {
    s.moveTo(-hl, 0.4);
    s.lineTo(hl, 0.4);
    s.lineTo(hl, 0.92);
    s.lineTo(hl * 0.32, 0.98); // long flat V8 hood
    s.lineTo(hl * 0.05, h + 0.24);
    s.lineTo(-hl * 0.48, h + 0.22);
    s.lineTo(-hl * 0.78, 0.96);
    s.lineTo(-hl, 0.92);
    s.closePath();
  } else if (style === 'sedan') {
    s.moveTo(-hl, 0.4);
    s.lineTo(hl - 0.08, 0.4);
    s.quadraticCurveTo(hl + 0.04, 0.65, hl - 0.12, 0.92);
    s.lineTo(hl * 0.38, 0.96);
    s.lineTo(hl * 0.12, h + 0.28);
    s.lineTo(-hl * 0.48, h + 0.28);
    s.lineTo(-hl * 0.72, 0.96);
    s.lineTo(-hl, 0.92);
    s.closePath();
  } else if (style === 'suv') {
    s.moveTo(-hl, 0.44);
    s.lineTo(hl - 0.05, 0.44);
    s.lineTo(hl, 1.05);
    s.lineTo(hl * 0.44, 1.12);
    s.lineTo(hl * 0.24, h + 0.3);
    s.lineTo(-hl * 0.88, h + 0.28);
    s.lineTo(-hl, 1.1);
    s.closePath();
  } else {
    // Truck / Armored Van / Ambulance / Firetruck
    s.moveTo(-hl, 0.46);
    s.lineTo(hl, 0.46);
    s.lineTo(hl, 1.25);
    s.lineTo(hl * 0.65, 1.32);
    s.lineTo(hl * 0.5, h + 0.28);
    s.lineTo(-hl, h + 0.28);
    s.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: w - 0.24,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 3
  });
  // Center extrusion width and align +X profile length to +Z forward!
  geo.translate(0, 0, -(w - 0.24) / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  bodyGeoCache.set(key, geo);
  return geo;
}

export function buildVehicleMesh(v) {
  const m = getSharedMats();
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  v.bodyGroup = bodyGroup;
  v.wheels = [];

  // Glossy Automotive Clearcoat Material (reflects Vice City Sunset Sky EnvMap!)
  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: v.color,
    roughness: 0.2,
    metalness: 0.55,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: v.accent,
    roughness: 0.25,
    metalness: 0.45,
    clearcoat: 0.8
  });
  v.primaryMat = primaryMat;
  v.accentMat = accentMat;

  // 1. Sculpted Aerodynamic Vice Maverick 3D Helicopter
  if (v.isHeli) {
    // Rounded bubble fuselage
    const hull = new THREE.Mesh(new THREE.SphereGeometry(1.45, 18, 14), primaryMat);
    hull.scale.set(0.95, 0.85, 1.85);
    hull.position.set(0, 1.85, 0.5);
    hull.castShadow = true;
    // Wraparound tinted glass canopy
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.38, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), m.glass);
    canopy.scale.set(0.92, 0.78, 1.35);
    canopy.position.set(0, 1.98, 1.35);
    // Streamlined tapered tail boom + twin vertical stabilizers
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.55, 5.2, 12), primaryMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.set(0, 2.05, -3.6);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 1.1), accentMat);
    fin.position.set(0, 2.6, -5.8);
    // Turbine cowling
    const turbine = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 2.2, 12), m.carbon);
    turbine.rotation.x = Math.PI / 2;
    turbine.position.set(0, 2.9, -0.3);
    // Chrome landing skids & struts
    [-1.15, 1.15].forEach(sx => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.4, 10), m.chrome);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.18, 0.4);
      const st1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), m.carbon);
      st1.position.set(sx * 0.85, 0.72, 1.2); st1.rotation.z = sx > 0 ? 0.25 : -0.25;
      const st2 = st1.clone(); st2.position.z = -0.5;
      bodyGroup.add(skid, st1, st2);
    });
    // 4-Blade Tapered Main Rotor
    const rotorHub = new THREE.Group();
    rotorHub.position.set(0, 3.45, 0.2);
    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.35, 12), m.chrome);
    rotorHub.add(hubCap);
    for (let i = 0; i < 4; i++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.05, 0.28), m.alloy);
      bl.position.x = 2.55;
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 4) * Math.PI * 2;
      pivot.add(bl);
      rotorHub.add(pivot);
    }
    const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.8, 0.2), m.alloy);
    tailRotor.position.set(0.32, 2.55, -5.85);
    bodyGroup.add(hull, canopy, tail, fin, turbine, rotorHub, tailRotor);
    v.mainRotor = rotorHub;
    v.tailRotor = tailRotor;
    return root;
  }

  // 2. Sculpted V-Hull Squalo Speedboat & Jet Ski
  if (v.isBoat) {
    const shape = new THREE.Shape();
    shape.moveTo(-v.l / 2, 0.1);
    shape.lineTo(v.l * 0.25, 0.1);
    shape.quadraticCurveTo(v.l * 0.52, 0.35, v.l * 0.55, 0.95);
    shape.lineTo(-v.l / 2, 0.88);
    shape.closePath();
    const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: v.w - 0.2, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 3 });
    hullGeo.translate(0, 0, -(v.w - 0.2) / 2);
    hullGeo.rotateY(-Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, primaryMat);
    hull.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.32, 0.12, v.l * 0.82), accentMat);
    stripe.position.set(0, 0.98, -0.1);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(v.w * 0.42, v.w * 0.46, 0.55, 14, 1, true, -Math.PI * 0.45, Math.PI * 0.9), m.glass);
    shield.position.set(0, 1.15, 0.45);
    // Twin chrome outboard motors
    const eng = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, 0.55), m.carbon);
    eng.position.set(0, 0.72, -v.l / 2 - 0.15);
    bodyGroup.add(hull, stripe, shield, eng);
    return root;
  }

  // 3. Sculpted Street Motorcycle (PCJ-600)
  if (v.isBike) {
    const tank = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.0, 8, 12), primaryMat);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(0, 0.92, 0.05);
    const cowl = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.9, 10), accentMat);
    cowl.rotation.x = Math.PI / 2 - 0.2;
    cowl.position.set(0, 1.05, 0.85);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.1, 8), m.chrome);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(0.28, 0.48, -0.5);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), m.head);
    head.position.set(0, 1.02, 1.25);
    [0.95, -0.95].forEach(wz => {
      const wm = createAlloyWheel();
      wm.scale.set(0.75, 0.95, 0.95);
      wm.position.set(0, 0.42, wz);
      bodyGroup.add(wm);
      v.wheels.push(wm);
    });
    bodyGroup.add(tank, cowl, pipe, head);
    return root;
  }

  // 4. Sculpted Beveled High-Poly Cars, Supercars, VCPD & Trucks!
  const bGeo = getSculptedBodyGeo(v.bodyStyle || 'supercar', v.w, v.l, v.h);
  const bodyMesh = new THREE.Mesh(bGeo, primaryMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyGroup.add(bodyMesh);

  // Recessed Tinted Greenhouse / Windshield Visor
  const isTruck = v.bodyStyle === 'truck';
  const glassW = v.w * 0.84;
  const glassL = isTruck ? 0.28 : v.l * 0.44;
  const glassH = v.h * 0.42;
  const glassMesh = new THREE.Mesh(new THREE.BoxGeometry(glassW, glassH, glassL), m.glass);
  glassMesh.position.set(0, isTruck ? v.h * 0.78 : v.h * 0.82, isTruck ? v.l * 0.28 : -v.l * 0.06);
  bodyGroup.add(glassMesh);

  // Side Wing Mirrors
  [-v.w * 0.54, v.w * 0.54].forEach(mx => {
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.22), primaryMat);
    mir.position.set(mx, 0.98, v.l * 0.12);
    bodyGroup.add(mir);
  });

  // Racing Stripe / Police Doors
  if (v.isPolice) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(v.w + 0.08, 0.56, v.l * 0.38), accentMat);
    door.position.set(0, 0.72, 0);
    bodyGroup.add(door);
  } else if (v.sports) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.22, 0.06, v.l * 0.92), accentMat);
    stripe.position.set(0, 0.95, 0.06);
    bodyGroup.add(stripe);
  }

  // Sculpted Rear Carbon Diffuser + Dual Chrome Exhaust Pipes!
  const diff = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.84, 0.24, 0.25), m.carbon);
  diff.position.set(0, 0.44, -v.l / 2 - 0.02);
  bodyGroup.add(diff);
  [-0.55, 0.55].forEach(ex => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 10), m.chrome);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.42, -v.l / 2 - 0.12);
    bodyGroup.add(pipe);
  });

  // Contoured GT Carbon Spoiler (Toggleable in Vice Auto Customs!)
  const spoilerGroup = new THREE.Group();
  const wing = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.98, 0.08, 0.46), m.carbon);
  wing.position.set(0, 1.32, -v.l / 2 + 0.34);
  wing.rotation.x = 0.08;
  const endL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.52), accentMat);
  endL.position.set(-v.w * 0.49, 1.32, -v.l / 2 + 0.34);
  const endR = endL.clone(); endR.position.x = v.w * 0.49;
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.22), m.carbon);
  strutL.position.set(-v.w * 0.32, 1.1, -v.l / 2 + 0.34);
  const strutR = strutL.clone(); strutR.position.x = v.w * 0.32;
  spoilerGroup.add(wing, endL, endR, strutL, strutR);
  spoilerGroup.visible = !!v.spoiler;
  bodyGroup.add(spoilerGroup);
  v.spoilerMesh = spoilerGroup;

  // Sleek LED Headlight Strips & Full-Width Neon Tail Lightbar
  [-v.w * 0.34, v.w * 0.34].forEach(hx => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.14), m.head);
    hl.position.set(hx, 0.68, v.l / 2 + 0.02);
    bodyGroup.add(hl);
  });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.88, 0.18, 0.12), m.tail);
  tailBar.position.set(0, 0.82, -v.l / 2 - 0.02);
  bodyGroup.add(tailBar);

  // Flashing Red/Blue Emergency Lightbar on VCPD, Ambulance & Firetruck
  if (v.isPolice || v.isEmergency) {
    const redMat = new THREE.MeshBasicMaterial({ color: '#ff1744' });
    const blueMat = new THREE.MeshBasicMaterial({ color: '#2979ff' });
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.32), redMat);
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.32), blueMat);
    const barY = v.h + 0.46;
    barL.position.set(-0.42, barY, 0.0);
    barR.position.set(0.42, barY, 0.0);
    bodyGroup.add(barL, barR);
    v.sirenL = barL;
    v.sirenR = barR;
  }

  // 4 High-Poly 5-Spoke Metallic Alloy Wheels
  const wx = v.w / 2 - 0.04;
  const wz = v.l * 0.31;
  [[wx, wz], [-wx, wz], [wx, -wz], [-wx, -wz]].forEach(([x, z]) => {
    const wm = createAlloyWheel();
    wm.position.set(x, 0.43, z);
    root.add(wm);
    v.wheels.push(wm);
  });

  // Soft-Radial Additive 3D Neon Underglow
  const glowMat = new THREE.MeshBasicMaterial({
    color: v.underglow || '#ff2e97',
    map: getSoftGlowTexture(),
    transparent: true,
    opacity: v.underglow ? 0.85 : 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(v.w + 2.5, v.l + 2.5), glowMat);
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
    bodyStyle: spec.bodyStyle || 'supercar',
    x,
    y: 0,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw,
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

  if (v.sirenL && v.sirenR) {
    const flash = Math.floor(performance.now() * 0.01) % 2 === 0;
    v.sirenL.material.color.set(v.sirenOn ? (flash ? '#ff1744' : '#2979ff') : '#334155');
    v.sirenR.material.color.set(v.sirenOn ? (flash ? '#2979ff' : '#ff1744') : '#334155');
  }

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
      if (throttle !== 0) { v.vx += fx * thrust * throttle * dt; v.vz += fz * thrust * throttle * dt; }
      v.vx *= Math.pow(0.28, dt); v.vz *= Math.pow(0.28, dt);
      const spd = Math.hypot(v.vx, v.vz), cap = boost ? v.maxSpeed * 1.25 : v.maxSpeed;
      if (spd > cap) { v.vx = (v.vx / spd) * cap; v.vz = (v.vz / spd) * cap; }
      v.x = Math.max(-410, Math.min(440, v.x + v.vx * dt));
      v.z = Math.max(-310, Math.min(350, v.z + v.vz * dt));
      if (v.y < 14) world.resolveBuildingCollision(v, v.radius, v.y);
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

  const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
  const rx = Math.cos(v.yaw), rz = -Math.sin(v.yaw);
  let fwd = v.vx * fx + v.vz * fz;
  let lat = v.vx * rx + v.vz * rz;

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

  const speedRatio = Math.min(1.15, Math.abs(fwd) / v.maxSpeed);
  const newGear = Math.max(1, Math.min(6, Math.floor(speedRatio * 5.6) + 1));
  if (newGear > v.gear && v.driver === 'player' && v.sports && audio) audio.playTurboShift();
  v.gear = newGear;
  const gf = (v.gear - 1) / 6, gc = v.gear / 6;
  v.rpm = Math.max(0.18, Math.min(1.0, 0.22 + ((speedRatio - gf) / (gc - gf + 0.01)) * 0.78));

  const prevX = v.x, prevZ = v.z;
  const prevGroundY = world.getGroundY(v.x, v.z);
  v.x += v.vx * dt;
  v.z += v.vz * dt;

  if (v.isBoat) {
    if (!world.isRawWater(v.x, v.z) || world.isOnPier(v.x, v.z)) {
      v.x = prevX; v.z = prevZ; v.vx *= -0.25; v.vz *= -0.25;
    }
    v.y = -1.12 + Math.sin(performance.now() * 0.004 + v.id) * 0.14;
    if (Math.hypot(v.vx, v.vz) > 6 && Math.random() < 0.6) {
      spawnParticle(v.x - nfx * (v.l * 0.5), -0.9, v.z - nfz * (v.l * 0.5), '#d8faff', 0.45, 0.7);
    }
  } else {
    if (world.isBeach(v.x, v.z)) { v.vx *= Math.pow(0.65, dt); v.vz *= Math.pow(0.65, dt); }
    const newGroundY = world.getGroundY(v.x, v.z);
    if (!v.airborne && world.isWater(v.x, v.z)) {
      v.x = prevX; v.z = prevZ; v.vx *= -0.3; v.vz *= -0.3;
    }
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
        v.y = newGroundY; v.vy = 0; v.airborne = false;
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

  const targetRoll = v.isBike ? steer * Math.min(1, Math.abs(fwd) / 20) * 0.55 : -steer * Math.min(1, Math.abs(fwd) / 28) * (handbrake ? 0.16 : 0.09);
  const targetPitch = v.airborne ? -v.vy * 0.022 : (v.nitroActive ? -0.075 : (throttle < 0 && fwd > 5 ? 0.08 : -throttle * 0.035));
  v.rollAngle += (targetRoll - v.rollAngle) * Math.min(1, dt * 8);
  v.pitchAngle += (targetPitch - v.pitchAngle) * Math.min(1, dt * 8);

  const wheelSpin = fwd * dt * 2.2;
  for (let i = 0; i < v.wheels.length; i++) v.wheels[i].rotation.x += wheelSpin;

  if (v.drifting && Math.random() < 0.55) spawnParticle(v.x - nfx * (v.l * 0.36), v.y + 0.3, v.z - nfz * (v.l * 0.36), '#d4d4e8', 0.5, 0.85);
  if (v.nitroActive) spawnParticle(v.x - nfx * (v.l * 0.52), v.y + 0.5, v.z - nfz * (v.l * 0.52), Math.random() > 0.4 ? '#00f0ff' : '#ff2e97', 0.22, 0.65);
  if (v.flatTires && Math.abs(fwd) > 6 && Math.random() < 0.65) spawnParticle(v.x - nfx * (v.l * 0.35), v.y + 0.25, v.z - nfz * (v.l * 0.35), '#ff9e44', 0.24, 0.4);
  if (v.hp / v.maxHp < 0.45 && Math.random() < 0.35) spawnParticle(v.x + nfx * (v.l * 0.35), v.y + 1.1, v.z + nfz * (v.l * 0.35), v.hp / v.maxHp < 0.2 ? '#ff5722' : '#4a4a58', 0.6, 1.0);

  v.mesh.position.set(v.x, v.y, v.z);
  v.mesh.rotation.y = v.yaw;
  v.bodyGroup.rotation.z = v.rollAngle;
  v.bodyGroup.rotation.x = v.pitchAngle;
}
