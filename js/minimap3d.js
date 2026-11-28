// 2D Radar Minimap & Full-Screen Leonida A* Road-Following GPS Map Renderer synced to 3D World Coordinates
import { WORLD, LANDMARKS, STORES, PROPERTIES } from './world3d.js';

function drawRoute(ctx, pts, color, lw) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].z);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].z);
  ctx.stroke();
  ctx.restore();
}

export function drawMinimap3D(canvas, g) {
  const ctx = canvas.getContext('2d');
  const mw = canvas.width, mh = canvas.height;
  const p = g.player;
  const scale = 0.44;

  ctx.fillStyle = '#072242';
  ctx.fillRect(0, 0, mw, mh);

  ctx.save();
  ctx.translate(mw / 2, mh / 2);
  ctx.scale(scale, scale);
  ctx.translate(-p.x, -p.z);

  // Land, Beach & Water
  ctx.fillStyle = '#1b2b38';
  ctx.fillRect(-420, -320, 765, 566);
  ctx.fillStyle = '#c8a96e';
  ctx.fillRect(296, -260, 50, 510);
  ctx.fillStyle = '#072242';
  ctx.fillRect(176, 96, 76, 156);
  ctx.fillRect(-420, -20, 78, 280);

  // Roads
  ctx.fillStyle = '#4f5d75';
  const xMin = WORLD.V_ROADS[0] - WORLD.HALF_ROAD;
  const xMax = WORLD.V_ROADS[WORLD.V_ROADS.length - 1] + WORLD.HALF_ROAD;
  const zMin = WORLD.H_ROADS[0] - WORLD.HALF_ROAD;
  const zMax = WORLD.H_ROADS[WORLD.H_ROADS.length - 1] + WORLD.HALF_ROAD;
  WORLD.V_ROADS.forEach(rx => ctx.fillRect(rx - WORLD.HALF_ROAD, zMin, WORLD.ROAD_W, zMax - zMin));
  WORLD.H_ROADS.forEach(rz => ctx.fillRect(xMin, rz - WORLD.HALF_ROAD, xMax - xMin, WORLD.ROAD_W));

  // Buildings
  ctx.fillStyle = '#2d3a52';
  for (let i = 0; i < g.world.buildings.length; i++) {
    const b = g.world.buildings[i];
    ctx.fillRect(b.x, b.z, b.w, b.d);
  }

  // Turn-by-Turn A* Road-Following GPS Route
  const target = g.customWaypoint || g.missionTarget;
  if (target) {
    const straight = p.vehicle && (p.vehicle.isBoat || p.vehicle.isHeli);
    const pts = straight ? [{ x: p.x, z: p.z }, { x: target.x, z: target.z }] : g.world.computeGPSRoute(p.x, p.z, target.x, target.z);
    drawRoute(ctx, pts, g.customWaypoint ? '#ff2e97' : (target.color || '#ffd700'), 8.5);
  }

  // Landmarks & Stores
  Object.values(LANDMARKS).forEach(lm => {
    if (['paynspray', 'ammunation', 'safehouse', 'customs', 'helipad'].includes(lm.type)) {
      ctx.fillStyle = lm.color;
      ctx.beginPath(); ctx.arc(lm.x, lm.z, 8.5, 0, Math.PI * 2); ctx.fill();
    }
  });
  STORES.forEach(st => {
    if (st.cooldown <= 0) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(st.x, st.z, 6.5, 0, Math.PI * 2); ctx.fill();
    }
  });

  // Flashing Police & Emergency Units
  const flash = Math.floor(g.elapsed * 8) % 2 === 0;
  g.vehicles.forEach(v => {
    if (!v.destroyed && (v.isPolice || v.isEmergency) && v.sirenOn) {
      ctx.fillStyle = v.isEmergency ? '#ff9e44' : (flash ? '#ff2a55' : '#00b4ff');
      ctx.beginPath(); ctx.arc(v.x, v.z, 8, 0, Math.PI * 2); ctx.fill();
    }
  });

  // Active Target Blip
  if (target) {
    ctx.fillStyle = target.color || '#ffd700';
    ctx.beginPath(); ctx.arc(target.x, target.z, 11, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();

  // Player Arrow
  ctx.save();
  ctx.translate(mw / 2, mh / 2);
  const yaw = p.vehicle ? p.vehicle.yaw : p.yaw;
  // Convert Three.js yaw (0 = +Z down on map, +PI/2 = +X right on map) to Canvas rotation
  ctx.rotate(Math.atan2(Math.cos(yaw), Math.sin(yaw)));
  ctx.fillStyle = p.id === 'lucia' ? '#ff2e97' : '#00f0ff';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(8, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawFullMap3D(canvas, g) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const spanX = WORLD.MAX_X - WORLD.MIN_X;
  const spanZ = WORLD.MAX_Z - WORLD.MIN_Z;
  const sx = w / spanX;
  const sz = h / spanZ;

  ctx.fillStyle = '#072242';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.scale(sx, sz);
  ctx.translate(-WORLD.MIN_X, -WORLD.MIN_Z);

  ctx.fillStyle = '#1b2b38';
  ctx.fillRect(-420, -320, 765, 566);
  ctx.fillStyle = '#c8a96e';
  ctx.fillRect(296, -260, 50, 510);
  ctx.fillStyle = '#072242';
  ctx.fillRect(176, 96, 76, 156);
  ctx.fillRect(-420, -20, 78, 280);

  ctx.fillStyle = '#4f5d75';
  const xMin = WORLD.V_ROADS[0] - WORLD.HALF_ROAD;
  const xMax = WORLD.V_ROADS[WORLD.V_ROADS.length - 1] + WORLD.HALF_ROAD;
  const zMin = WORLD.H_ROADS[0] - WORLD.HALF_ROAD;
  const zMax = WORLD.H_ROADS[WORLD.H_ROADS.length - 1] + WORLD.HALF_ROAD;
  WORLD.V_ROADS.forEach(rx => ctx.fillRect(rx - WORLD.HALF_ROAD, zMin, WORLD.ROAD_W, zMax - zMin));
  WORLD.H_ROADS.forEach(rz => ctx.fillRect(xMin, rz - WORLD.HALF_ROAD, xMax - xMin, WORLD.ROAD_W));

  ctx.fillStyle = '#33415c';
  g.world.buildings.forEach(b => ctx.fillRect(b.x, b.z, b.w, b.d));

  const target = g.customWaypoint || g.missionTarget;
  if (target) {
    const pts = g.world.computeGPSRoute(g.player.x, g.player.z, target.x, target.z);
    drawRoute(ctx, pts, g.customWaypoint ? '#ff2e97' : (target.color || '#ffd700'), 6);
  }

  ctx.font = '900 18px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillText('DOWNTOWN VICE', -20, -240);
  ctx.fillText('OCEAN BEACH', 240, -240);
  ctx.fillText('STARFISH ISLAND', 90, 175);
  ctx.fillText('LITTLE LEONIDA', -95, 175);
  ctx.fillText('LEONIDA KEYS', -300, -120);
  ctx.fillText('VICE BAY', 90, 310);

  Object.values(LANDMARKS).forEach(lm => {
    ctx.fillStyle = lm.color;
    ctx.beginPath(); ctx.arc(lm.x, lm.z, 8, 0, Math.PI * 2); ctx.fill();
    ctx.font = '800 10px Segoe UI, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(lm.name, lm.x, lm.z - 11);
  });

  PROPERTIES.forEach(pr => {
    ctx.fillStyle = pr.owned ? '#38ef7d' : '#a855f7';
    ctx.beginPath(); ctx.arc(pr.x, pr.z, 7, 0, Math.PI * 2); ctx.fill();
  });

  if (g.missionTarget) {
    ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(g.missionTarget.x, g.missionTarget.z, 15, 0, Math.PI * 2); ctx.stroke();
  }
  if (g.customWaypoint) {
    ctx.strokeStyle = '#ff2e97'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(g.customWaypoint.x, g.customWaypoint.z, 14, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.fillStyle = '#ff2e97'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(g.player.x, g.player.z, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
