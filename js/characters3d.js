// 3D Articulated Characters (Lucia, Jason, Civilians, VCPD, Cartel), 7-Weapon Arsenal (including Heavy Sniper & Remote C4) & Police Helicopter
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

function buildHumanoidMesh(shirtColor, skinColor, hairColor, isProtagonist, ringColor) {
  const root = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.36), shirtMat);
  torso.position.y = 1.18;
  torso.castShadow = true;
  root.add(torso);

  // Head & Hair
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skinMat);
  head.position.y = 1.82;
  head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.45), hairMat);
  hair.position.set(0, 2.02, -0.02);
  root.add(head, hair);

  // Articulated Legs
  const legGeo = new THREE.BoxGeometry(0.24, 0.76, 0.26);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.18, 0.4, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.18, 0.4, 0);
  root.add(legL, legR);

  // Articulated Arms + Weapon mount on Right Arm
  const armGeo = new THREE.BoxGeometry(0.2, 0.68, 0.2);
  const armL = new THREE.Mesh(armGeo, shirtMat);
  armL.position.set(-0.46, 1.18, 0);
  const armR = new THREE.Mesh(armGeo, shirtMat);
  armR.position.set(0.46, 1.18, 0.14);
  armR.rotation.x = -0.65;
  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.65), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.7, roughness: 0.3 }));
  gun.position.set(0, -0.25, 0.36);
  armR.add(gun);
  root.add(armL, armR);

  // Subtle Neon Ground Ring for Protagonists
  let ring = null;
  if (isProtagonist) {
    ring = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.85, 24),
      new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    root.add(ring);
  }

  return { root, legL, legR, armL, armR, gun, ring };
}

export function createProtagonist3D(scene, id, name, x, z, shirtColor, ringColor) {
  const skin = id === 'lucia' ? '#e5ab84' : '#f1c29b';
  const hair = id === 'lucia' ? '#24140e' : '#5c3c22';
  const parts = buildHumanoidMesh(shirtColor, skin, hair, true, ringColor);
  parts.root.position.set(x, 0, z);
  scene.add(parts.root);

  return {
    id,
    name,
    x,
    y: 0,
    z,
    yaw: Math.PI, // Facing North (-Z) along Ocean Drive
    radius: 0.65,
    hp: 100,
    maxHp: 100,
    armor: 60,
    maxArmor: 100,
    stamina: 100,
    focus: 100, // "Vice Sense" Slow-Mo bar!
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
  const parts = buildHumanoidMesh(shirt, skins[Math.floor(Math.random() * skins.length)], '#1e1612', false, '#fff');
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
  if (ch.dodgeTimer > 0) {
    ch.mesh.rotation.x = (1 - ch.dodgeTimer / 0.42) * Math.PI * 2;
  } else {
    ch.mesh.rotation.x = 0;
  }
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
  const crouchScale = ch.crouching ? 0.72 : 1.0;
  ch.mesh.scale.y = crouchScale;
  ch.mesh.position.set(ch.x, ch.y, ch.z);
  ch.mesh.rotation.y = ch.yaw;
}

export function createPoliceHeli3D(scene, x, z) {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4, metalness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.6 });
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 4.4), darkMat);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.8), glassMat);
  glass.position.set(0, 0.2, 1.8);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 4.8), darkMat);
  tail.position.set(0, 0.2, -3.6);
  const rotor = new THREE.Group();
  rotor.position.y = 1.4;
  const rMat = new THREE.MeshBasicMaterial({ color: '#e2e8f0' });
  rotor.add(new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 0.4), rMat), new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 10), rMat));

  // Sweeping Spotlight Cone!
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(8.5, 32, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: '#d6f5ff', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.set(0, -16, 2);
  g.add(cabin, glass, tail, rotor, beam);
  g.position.set(x, 32, z);
  scene.add(g);

  return { x, y: 32, z, vx: 0, vz: 0, yaw: 0, hp: 460, fireCooldown: 0.8, active: true, mesh: g, rotor };
}
