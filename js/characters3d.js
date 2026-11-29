// Rounded High-Poly 3D Articulated Characters (CapsuleGeometry Limbs, Sculpted Heads, Hair, Aviator Shades, Detailed Weapons) & Aerodynamic Police Helicopter
import * as THREE from 'three';

export const WEAPONS = [
  { id: 0, name: 'FISTS', short: 'Fist', damage: 30, fireRate: 0.34, speed: 0, range: 4.5, spread: 0, pellets: 1, melee: true, infinite: true, color: '#ffffff' },
  { id: 1, name: '9MM PISTOL', short: 'Pistol', damage: 36, fireRate: 0.25, speed: 120, range: 68, spread: 0.025, pellets: 1, infinite: true, color: '#ffe082' },
  { id: 2, name: 'VICE SMG', short: 'SMG', damage: 24, fireRate: 0.09, speed: 130, range: 64, spread: 0.07, pellets: 1, infinite: false, startAmmo: 180, color: '#00f0ff' },
  { id: 3, name: 'COMBAT SHOTGUN', short: 'Shotgun', damage: 26, fireRate: 0.62, speed: 115, range: 42, spread: 0.16, pellets: 5, infinite: false, startAmmo: 36, color: '#ff9e44' },
  { id: 4, name: 'HEAVY SNIPER', short: 'Sniper', damage: 135, fireRate: 0.92, speed: 240, range: 170, spread: 0.003, pellets: 1, sniper: true, infinite: false, startAmmo: 16, color: '#38ef7d' },
  { id: 5, name: 'REMOTE C4', short: 'C4 Bomb', damage: 220, fireRate: 0.55, speed: 0, range: 18, spread: 0, pellets: 1, c4: true, infinite: false, startAmmo: 6, color: '#ff3b5c' },
  { id: 6, name: 'NEON RPG', short: 'RPG', damage: 210, fireRate: 1.15, speed: 78, range: 115, spread: 0.012, pellets: 1, explosive: true, infinite: false, startAmmo: 6, color: '#ff2e97' }
];

let nextCharId = 1;

// Shared smooth high-poly humanoid geometries (reused across all NPCs & protagonists for zero perf overhead!)
const torsoGeo = new THREE.CapsuleGeometry(0.28, 0.42, 6, 12);
const headGeo = new THREE.SphereGeometry(0.23, 14, 12);
const legGeo = new THREE.CapsuleGeometry(0.11, 0.46, 5, 10);
const armGeo = new THREE.CapsuleGeometry(0.09, 0.42, 5, 10);
const shoeGeo = new THREE.BoxGeometry(0.18, 0.12, 0.3);
const shadeMat = new THREE.MeshPhysicalMaterial({ color: '#0b0e18', roughness: 0.05, metalness: 0.85, clearcoat: 1.0 });
const gunMetalMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.85, roughness: 0.24 });
const gunBarrelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.18 });

function buildHumanoidMesh(shirtColor, skinColor, hairColor, isProtagonist, ringColor, isFemale = false) {
  const root = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.62 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.68 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });

  // Rounded Capsule Torso
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.scale.set(isFemale ? 0.92 : 1.06, 1.0, 0.76);
  torso.position.y = 1.18;
  torso.castShadow = true;
  root.add(torso);

  // Sculpted Rounded Head + Hair + Vice Aviator Sunglasses!
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.y = 1.84;
  head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 1.86, -0.02);
  root.add(head, hair);

  if (isFemale) {
    // Lucia's sculpted dark hair ponytail/bun!
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), hairMat);
    bun.position.set(0, 1.88, -0.24);
    root.add(bun);
  }
  if (isProtagonist) {
    // Glossy Vice Aviator Sunglasses
    const shades = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.1), shadeMat);
    shades.position.set(0, 1.86, 0.2);
    root.add(shades);
  }

  // Articulated Capsule Legs + Sneakers
  const legL = new THREE.Group();
  legL.position.set(-0.16, 0.76, 0);
  const legMeshL = new THREE.Mesh(legGeo, pantsMat); legMeshL.position.y = -0.34;
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat); shoeL.position.set(0, -0.68, 0.05);
  legL.add(legMeshL, shoeL);

  const legR = new THREE.Group();
  legR.position.set(0.16, 0.76, 0);
  const legMeshR = new THREE.Mesh(legGeo, pantsMat); legMeshR.position.y = -0.34;
  const shoeR = new THREE.Mesh(shoeGeo, shoeMat); shoeR.position.set(0, -0.68, 0.05);
  legR.add(legMeshR, shoeR);
  root.add(legL, legR);

  // Articulated Capsule Arms + Multi-Part 3D Weapon
  const armL = new THREE.Mesh(armGeo, shirtMat);
  armL.position.set(-0.38, 1.18, 0);
  const armR = new THREE.Group();
  armR.position.set(0.38, 1.38, 0.05);
  armR.rotation.x = -0.7;
  const armMeshR = new THREE.Mesh(armGeo, shirtMat);
  armMeshR.position.y = -0.22;
  const gun = new THREE.Group();
  gun.position.set(0, -0.45, 0.25);
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.42), gunMetalMat);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8), gunBarrelMat);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.03, 0.34);
  gun.add(receiver, barrel);
  armR.add(armMeshR, gun);
  root.add(armL, armR);

  let ring = null;
  if (isProtagonist) {
    ring = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.85, 28),
      new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    root.add(ring);
  }

  return { root, legL, legR, armL, armR, gun, ring };
}

export function createProtagonist3D(scene, id, name, x, z, shirtColor, ringColor) {
  const isFemale = id === 'lucia';
  const skin = isFemale ? '#e5ab84' : '#f1c29b';
  const hair = isFemale ? '#24140e' : '#5c3c22';
  const parts = buildHumanoidMesh(shirtColor, skin, hair, true, ringColor, isFemale);
  parts.root.position.set(x, 0, z);
  scene.add(parts.root);

  return {
    id,
    name,
    x,
    y: 0,
    z,
    yaw: Math.PI,
    radius: 0.65,
    hp: 100,
    maxHp: 100,
    armor: 60,
    maxArmor: 100,
    stamina: 100,
    focus: 100,
    weaponId: 1,
    ammo: [999, 999, 180, 36, 16, 6, 6],
    fireCooldown: 0,
    dodgeTimer: 0,
    crouching: false,
    vehicle: null,
    passengerIn: null,
    walkPhase: 0,
    invulnTimer: 0,
    mesh: parts.root,
    parts
  };
}

export function createPed3D(scene, x, z, opts = {}) {
  const role = opts.role || 'civilian';
  const shirts = ['#ff5fa2', '#00d2ff', '#ffd166', '#38ef7d', '#c084fc', '#fb7185', '#f8fafc'];
  const skins = ['#f2c29b', '#d99c72', '#a86b46', '#f7d5b5'];
  const shirt = role === 'police' ? '#1d4ed8' : role === 'enemy' ? '#dc2626' : shirts[Math.floor(Math.random() * shirts.length)];
  const parts = buildHumanoidMesh(shirt, skins[Math.floor(Math.random() * skins.length)], '#1e1612', false, '#fff', role === 'civilian' && Math.random() > 0.5);
  parts.gun.visible = role !== 'civilian';
  parts.root.position.set(x, 0, z);
  scene.add(parts.root);

  return {
    id: nextCharId++,
    x,
    y: 0,
    z,
    yaw: Math.random() * Math.PI * 2,
    radius: 0.55,
    hp: opts.hp || (role === 'police' ? 75 : role === 'enemy' ? 90 : 35),
    role,
    panicTimer: 0,
    fireCooldown: 0.5 + Math.random() * 0.6,
    walkPhase: Math.random() * 10,
    dead: false,
    deathTimer: 0,
    missionTag: opts.missionTag || null,
    mesh: parts.root,
    parts
  };
}

export function animateCharacter3D(ch, moving, sprinting, dt) {
  if (!ch.mesh.visible) return;
  if (ch.dead) {
    ch.mesh.rotation.x = Math.PI / 2;
    ch.mesh.position.set(ch.x, ch.y + 0.25, ch.z);
    return;
  }
  const p = ch.parts;
  ch.mesh.rotation.x = ch.dodgeTimer > 0 ? (1 - ch.dodgeTimer / 0.42) * Math.PI * 2 : 0;
  if (moving) {
    ch.walkPhase += dt * (sprinting ? 14 : 9);
    const swing = Math.sin(ch.walkPhase) * (sprinting ? 0.72 : 0.45);
    p.legL.rotation.x = swing;
    p.legR.rotation.x = -swing;
    p.armL.rotation.x = -swing * 0.8;
  } else {
    p.legL.rotation.x *= 0.82;
    p.legR.rotation.x *= 0.82;
    p.armL.rotation.x *= 0.82;
  }
  ch.mesh.scale.y = ch.crouching ? 0.72 : 1.0;
  ch.mesh.position.set(ch.x, ch.y, ch.z);
  ch.mesh.rotation.y = ch.yaw;
}

// Sculpted Rounded VCPD Police Helicopter with Sweeping Volumetric Spotlight
export function createPoliceHeli3D(scene, x, z) {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', roughness: 0.25, metalness: 0.65, clearcoat: 0.9 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.5, roughness: 0.08, clearcoat: 1.0 });
  const cabin = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), darkMat);
  cabin.scale.set(0.95, 0.85, 1.8);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.38, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), glassMat);
  glass.scale.set(0.9, 0.75, 1.25); glass.position.set(0, 0.2, 0.95);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.52, 5.2, 10), darkMat);
  tail.rotation.x = Math.PI / 2; tail.position.set(0, 0.2, -3.6);
  const rotor = new THREE.Group();
  rotor.position.y = 1.6;
  const rMat = new THREE.MeshBasicMaterial({ color: '#e2e8f0' });
  rotor.add(new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.08, 0.34), rMat), new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 10.5), rMat));

  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(9.5, 32, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: '#d6f5ff', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.set(0, -16, 2);
  g.add(cabin, glass, tail, rotor, beam);
  g.position.set(x, 32, z);
  scene.add(g);

  return { x, y: 32, z, vx: 0, vz: 0, yaw: 0, hp: 460, fireCooldown: 0.8, active: true, mesh: g, rotor };
}
