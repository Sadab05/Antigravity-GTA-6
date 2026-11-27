// 2.5D Extruded Neon Renderer, Day/Sunset/Night Lighting, Minimap & Full Leonida Map
window.GTA6 = window.GTA6 || {};

GTA6.Renderer = (function () {
  function drawWorld(ctx, state, viewW, viewH) {
    const W = GTA6.World;
    const cam = state.camera;
    const t = state.elapsed;

    // 1. Base Ocean & Land Background
    ctx.save();
    ctx.translate(viewW / 2, viewH / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    const visW = viewW / cam.zoom;
    const visH = viewH / cam.zoom;
    const minX = cam.x - visW / 2 - 220;
    const maxX = cam.x + visW / 2 + 220;
    const minY = cam.y - visH / 2 - 220;
    const maxY = cam.y + visH / 2 + 220;

    // Grass / Urban Base Ground
    ctx.fillStyle = '#253832';
    ctx.fillRect(0, 0, W.WIDTH, W.HEIGHT);

    // Keys lush dark tropical grass
    ctx.fillStyle = '#1f3b2c';
    ctx.fillRect(0, 0, 920, W.HEIGHT);

    // Downtown concrete plaza tint
    ctx.fillStyle = '#2d3042';
    ctx.fillRect(920, 320, 1780, 1200);

    // Starfish Island manicured lawn
    ctx.fillStyle = '#295740';
    ctx.fillRect(1920, 1740, 860, 820);

    // Vice Beach Golden Sand
    ctx.fillStyle = '#e7c98b';
    ctx.fillRect(3405, 240, 225, 2420);

    // Animated Turquoise Ocean & Vice Bay Water
    drawWaterZones(ctx, t, minX, maxX, minY, maxY);

    // Wooden Piers
    W.PIERS.forEach(p => {
      ctx.fillStyle = '#6f4e37';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#4a3222';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      if (p.w > p.h) {
        for (let px = p.x + 12; px < p.x + p.w; px += 14) {
          ctx.beginPath(); ctx.moveTo(px, p.y); ctx.lineTo(px, p.y + p.h); ctx.stroke();
        }
      } else {
        for (let py = p.y + 12; py < p.y + p.h; py += 14) {
          ctx.beginPath(); ctx.moveTo(p.x, py); ctx.lineTo(p.x + p.w, py); ctx.stroke();
        }
      }
    });

    // Roads, Sidewalks, Bridges, Crosswalks & Lane Lines
    drawRoads(ctx, t);

    // Stunt Jump Ramps
    W.STUNT_JUMPS.forEach(sj => {
      ctx.save();
      ctx.translate(sj.x, sj.y);
      ctx.rotate(sj.angle);
      const grad = ctx.createLinearGradient(-30, 0, 30, 0);
      grad.addColorStop(0, '#334155');
      grad.addColorStop(1, sj.done ? '#38ef7d' : '#ff2e97');
      ctx.fillStyle = grad;
      ctx.fillRect(-30, -20, 60, 40);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -20, 60, 40);
      // Chevron arrows
      ctx.strokeStyle = '#ffe082';
      ctx.lineWidth = 3;
      for (let i = -14; i <= 12; i += 13) {
        ctx.beginPath();
        ctx.moveTo(i - 6, -10);
        ctx.lineTo(i + 4, 0);
        ctx.lineTo(i - 6, 10);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Ground Props (Pools, Umbrellas, Shipping Containers)
    drawProps(ctx, t, minX, maxX, minY, maxY);

    // Tire Skid Marks
    ctx.lineWidth = 3.5;
    for (let i = 0; i < state.skids.length; i++) {
      const s = state.skids[i];
      if (s.x1 < minX || s.x1 > maxX || s.y1 < minY || s.y1 > maxY) continue;
      ctx.strokeStyle = `rgba(14, 12, 20, ${s.alpha})`;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
    }

    // Landmark Ground Beacons (Pay 'n' Spray, Ammu-Nation, Safehouse, Vault)
    drawLandmarks(ctx, t);

    // Active Mission Marker Ring & Custom GPS Marker
    if (state.missionTarget) {
      drawBeacon(ctx, state.missionTarget.x, state.missionTarget.y, state.missionTarget.color || '#ffd700', state.missionTarget.label, t, 46);
    }
    if (state.customWaypoint) {
      drawBeacon(ctx, state.customWaypoint.x, state.customWaypoint.y, '#ff2e97', 'GPS', t, 36);
    }

    // Pedestrians
    for (let i = 0; i < state.peds.length; i++) {
      const pe = state.peds[i];
      if (pe.x < minX || pe.x > maxX || pe.y < minY || pe.y > maxY) continue;
      drawPed(ctx, pe);
    }

    // Vehicles (sorted by zHeight so jumping cars draw above road cars)
    const visVehicles = state.vehicles.filter(v => v.x > minX && v.x < maxX && v.y > minY && v.y < maxY);
    visVehicles.sort((a, b) => a.zHeight - b.zHeight);
    const nightAmt = getNightFactor(state.timeOfDay);
    for (let i = 0; i < visVehicles.length; i++) {
      drawVehicle(ctx, visVehicles[i], t, nightAmt);
    }

    // Characters (Lucia & Jason when on foot)
    state.characters.forEach(ch => {
      if (!ch.vehicle) {
        drawProtagonist(ctx, ch, ch === state.player);
      }
    });

    // Bullets & Rockets
    for (let i = 0; i < state.bullets.length; i++) {
      const b = state.bullets[i];
      ctx.save();
      ctx.strokeStyle = b.color || '#ffe082';
      ctx.lineWidth = b.explosive ? 4.5 : 2.4;
      ctx.shadowColor = b.color || '#ffe082';
      ctx.shadowBlur = b.explosive ? 12 : 6;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - b.vx * 0.028, b.y - b.vy * 0.028);
      ctx.stroke();
      ctx.restore();
    }

    // 2.5D Extruded Perspective Buildings (sorted back-to-front relative to camera!)
    drawBuildings25D(ctx, cam, minX, maxX, minY, maxY, nightAmt);

    // Swaying Tropical Palm Trees
    drawTrees(ctx, t, minX, maxX, minY, maxY);

    // Particles (Explosions, Smoke, Sparks, Water Wake)
    for (let i = 0; i < state.particles.length; i++) {
      const pt = state.particles[i];
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * (pt.grow ? (1.8 - a * 0.8) : 1), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5-Star VCPD Police Helicopter (flies high above rooftops!)
    if (state.helicopter && state.helicopter.active) {
      drawHelicopter(ctx, state.helicopter, t, nightAmt);
    }

    // Dynamic Additive Night / Sunset Lighting (Headlights, Streetlamps, Neon Glow)
    if (nightAmt > 0.08) {
      drawNightLights(ctx, state, visVehicles, minX, maxX, minY, maxY, nightAmt, t);
    }

    // Player GPS Direction Pointer Arrow (sleek floating arrow pointing to active target)
    const navTarget = state.customWaypoint || state.missionTarget;
    if (navTarget && state.mode === 'playing') {
      const dx = navTarget.x - state.player.x;
      const dy = navTarget.y - state.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 140) {
        const ang = Math.atan2(dy, dx);
        const ax = state.player.x + Math.cos(ang) * 58;
        const ay = state.player.y + Math.sin(ang) * 58;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.fillStyle = state.customWaypoint ? '#ff2e97' : (navTarget.color || '#ffd700');
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-7, -7);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-7, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();

    // Screen-Space Time-of-Day Color Grade (Miami Golden Sunset / Deep Vice Neon Night)
    drawAtmosphericTint(ctx, viewW, viewH, state.timeOfDay);

    // Subtle Vignette + Nitro Speed Lines
    if (state.player.vehicle && state.player.vehicle.nitroActive) {
      ctx.save();
      const grad = ctx.createRadialGradient(viewW / 2, viewH / 2, viewW * 0.28, viewW / 2, viewH / 2, viewW * 0.65);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0, 240, 255, 0.22)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
  }

  function getNightFactor(hour) {
    // 0 = bright day (10..16), 0.45 = Miami sunset (17..19.5), 1.0 = neon night (21..4.5)
    if (hour >= 10 && hour <= 16.5) return 0;
    if (hour > 16.5 && hour < 21) return (hour - 16.5) / 4.5;
    if (hour >= 21 || hour <= 4.5) return 1;
    if (hour > 4.5 && hour < 10) return Math.max(0, 1 - (hour - 4.5) / 5.5);
    return 0;
  }

  function drawAtmosphericTint(ctx, w, h, hour) {
    ctx.save();
    // Golden-pink Vice City sunset
    if (hour >= 16.5 && hour <= 20.5) {
      const peak = 1 - Math.abs(hour - 18.5) / 2.0;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, `rgba(255, 92, 141, ${0.2 * peak})`);
      g.addColorStop(1, `rgba(255, 168, 56, ${0.18 * peak})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    const night = getNightFactor(hour);
    if (night > 0.05) {
      ctx.fillStyle = `rgba(10, 8, 30, ${night * 0.44})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function drawWaterZones(ctx, t, minX, maxX, minY, maxY) {
    const W = GTA6.World;
    // Atlantic Ocean (East)
    const oceanGrad = ctx.createLinearGradient(3615, 0, 4200, 0);
    oceanGrad.addColorStop(0, '#2ec4b6');
    oceanGrad.addColorStop(0.3, '#0096c7');
    oceanGrad.addColorStop(1, '#023e8a');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(3618, 0, W.WIDTH - 3618, W.HEIGHT);

    // Vice Bay (South)
    ctx.fillStyle = '#0077b6';
    ctx.fillRect(920, 2630, W.WIDTH - 920, W.HEIGHT - 2630);

    // Starfish Canal
    ctx.fillStyle = '#0096c7';
    ctx.fillRect(2760, 1920, 420, 740);

    // Everglades Lagoon (West)
    ctx.fillStyle = '#1b5e5a';
    ctx.fillRect(0, 1250, 340, 1500);

    // Animated Ocean Surf Foam along Vice Beach shoreline
    ctx.strokeStyle = 'rgba(235, 252, 255, 0.78)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const startY = Math.max(0, Math.floor(minY / 40) * 40);
    const endY = Math.min(W.HEIGHT, maxY);
    for (let y = startY; y <= endY; y += 30) {
      const waveX = 3622 + Math.sin(t * 2.4 + y * 0.025) * 9;
      if (y === startY) ctx.moveTo(waveX, y);
      else ctx.lineTo(waveX, y);
    }
    ctx.stroke();

    // Subtle shimmer ripples on visible ocean/bay
    ctx.strokeStyle = 'rgba(180, 245, 255, 0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const rx = 3660 + ((i * 197) % 500);
      const ry = ((i * 293 + t * 18) % W.HEIGHT);
      if (rx < minX || rx > maxX || ry < minY || ry > maxY) continue;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 28 + Math.sin(t + i) * 8, ry);
      ctx.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const rx = 1000 + ((i * 241) % 2500);
      const ry = 2680 + ((i * 137) % 480);
      if (rx < minX || rx > maxX || ry < minY || ry > maxY) continue;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 34 + Math.cos(t * 1.5 + i) * 10, ry);
      ctx.stroke();
    }
  }

  function drawRoads(ctx, t) {
    const W = GTA6.World;
    const xMin = W.V_ROADS[0] - W.HALF_ROAD;
    const xMax = W.V_ROADS[W.V_ROADS.length - 1] + W.HALF_ROAD;
    const yMin = W.H_ROADS[0] - W.HALF_ROAD;
    const yMax = W.H_ROADS[W.H_ROADS.length - 1] + W.HALF_ROAD;
    const sw = W.ROAD_W + W.SIDEWALK * 2;

    // 1. Sidewalks
    ctx.fillStyle = '#5c5a6b';
    W.V_ROADS.forEach(rx => {
      ctx.fillRect(rx - sw / 2, yMin - W.SIDEWALK, sw, (yMax - yMin) + W.SIDEWALK * 2);
    });
    W.H_ROADS.forEach(ry => {
      ctx.fillRect(xMin - W.SIDEWALK, ry - sw / 2, (xMax - xMin) + W.SIDEWALK * 2, sw);
    });

    // 2. Asphalt Roadways
    ctx.fillStyle = '#242533';
    W.V_ROADS.forEach(rx => {
      ctx.fillRect(rx - W.HALF_ROAD, yMin, W.ROAD_W, yMax - yMin);
    });
    W.H_ROADS.forEach(ry => {
      ctx.fillRect(xMin, ry - W.HALF_ROAD, xMax - xMin, W.ROAD_W);
    });

    // 3. Bridge Railings where Starfish Causeway crosses Starfish Canal
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(2756, 2460 - W.HALF_ROAD - 8, 428, 8);
    ctx.fillRect(2756, 2460 + W.HALF_ROAD, 428, 8);

    // 4. Dashed Yellow Centerlines
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 206, 86, 0.72)';
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 18]);

    W.V_ROADS.forEach(rx => {
      ctx.beginPath();
      ctx.moveTo(rx, yMin + 10);
      ctx.lineTo(rx, yMax - 10);
      ctx.stroke();
    });
    W.H_ROADS.forEach(ry => {
      ctx.beginPath();
      ctx.moveTo(xMin + 10, ry);
      ctx.lineTo(xMax - 10, ry);
      ctx.stroke();
    });
    ctx.restore();

    // 5. Crisp Intersection Squares & Crosswalks + Animated Traffic Lights
    const lightPhase = Math.floor(t / 5) % 2; // 0 = NS green, 1 = EW green
    W.V_ROADS.forEach(rx => {
      W.H_ROADS.forEach(ry => {
        ctx.fillStyle = '#282938';
        ctx.fillRect(rx - W.HALF_ROAD, ry - W.HALF_ROAD, W.ROAD_W, W.ROAD_W);

        // White crosswalk bars
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        for (let k = -46; k <= 46; k += 18) {
          ctx.fillRect(rx + k - 4, ry - W.HALF_ROAD - 12, 8, 10);
          ctx.fillRect(rx + k - 4, ry + W.HALF_ROAD + 2, 8, 10);
          ctx.fillRect(rx - W.HALF_ROAD - 12, ry + k - 4, 10, 8);
          ctx.fillRect(rx + W.HALF_ROAD + 2, ry + k - 4, 10, 8);
        }

        // Tiny traffic light dots on corners
        ctx.fillStyle = lightPhase === 0 ? '#38ef7d' : '#ff3b5c';
        ctx.beginPath(); ctx.arc(rx + W.HALF_ROAD + 8, ry - W.HALF_ROAD - 8, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = lightPhase === 1 ? '#38ef7d' : '#ff3b5c';
        ctx.beginPath(); ctx.arc(rx - W.HALF_ROAD - 8, ry + W.HALF_ROAD + 8, 4, 0, Math.PI * 2); ctx.fill();
      });
    });
  }

  function drawProps(ctx, t, minX, maxX, minY, maxY) {
    const props = GTA6.World.props;
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      if (p.x < minX - 140 || p.x > maxX + 140 || p.y < minY - 140 || p.y > maxY + 140) continue;
      if (p.type === 'pool') {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(p.x - 6, p.y - 6, p.w + 12, p.h + 12);
        ctx.fillStyle = '#00e5ff';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x + 12, p.y + 18 + Math.sin(t * 2) * 3);
        ctx.lineTo(p.x + p.w - 14, p.y + 18 + Math.cos(t * 2) * 3);
        ctx.stroke();
      } else if (p.type === 'umbrella') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath(); ctx.arc(p.x + 5, p.y + 5, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'container') {
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(p.x + 5, p.y + 5, p.w, p.h);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 2;
        for (let cx = p.x + 10; cx < p.x + p.w; cx += 12) {
          ctx.beginPath(); ctx.moveTo(cx, p.y); ctx.lineTo(cx, p.y + p.h); ctx.stroke();
        }
      }
    }
  }

  function drawLandmarks(ctx, t) {
    const lms = GTA6.World.LANDMARKS;
    const keys = ['payNSpray1', 'payNSpray2', 'ammuNation', 'safehouse'];
    keys.forEach(k => {
      const lm = lms[k];
      drawBeacon(ctx, lm.x, lm.y, lm.color, lm.name, t, 36);
    });
  }

  function drawBeacon(ctx, x, y, color, label, t, radius) {
    const pulse = 0.85 + Math.sin(t * 4.5) * 0.15;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(x, y, radius * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.arc(x, y, radius * pulse, 0, Math.PI * 2);
    ctx.fill();

    if (label) {
      ctx.globalAlpha = 0.92;
      ctx.font = '800 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0c0a18';
      const tw = ctx.measureText(label).width + 14;
      ctx.fillRect(x - tw / 2, y - radius - 22, tw, 17);
      ctx.fillStyle = color;
      ctx.fillText(label, x, y - radius - 10);
    }
    ctx.restore();
  }

  // True 2.5D Extruded Perspective Buildings!
  function drawBuildings25D(ctx, cam, minX, maxX, minY, maxY, nightAmt) {
    const buildings = GTA6.World.buildings;
    const vis = [];
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (b.x + b.w < minX || b.x > maxX || b.y + b.h < minY || b.y > maxY) continue;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      vis.push({ b, dist: Math.hypot(cx - cam.x, cy - cam.y) });
    }
    // Painter's algorithm: farthest from camera first so tall roofs overlap cleanly
    vis.sort((a, b) => b.dist - a.dist);

    const persp = 0.00058;
    for (let i = 0; i < vis.length; i++) {
      const b = vis[i].b;
      const h = b.h3d;

      // Project 4 roof corners outward from camera center
      const p1x = b.x + (b.x - cam.x) * h * persp;
      const p1y = b.y + (b.y - cam.y) * h * persp;
      const p2x = (b.x + b.w) + ((b.x + b.w) - cam.x) * h * persp;
      const p2y = b.y + (b.y - cam.y) * h * persp;
      const p3x = (b.x + b.w) + ((b.x + b.w) - cam.x) * h * persp;
      const p3y = (b.y + b.h) + ((b.y + b.h) - cam.y) * h * persp;
      const p4x = b.x + (b.x - cam.x) * h * persp;
      const p4y = (b.y + b.h) + ((b.y + b.h) - cam.y) * h * persp;

      // Ground drop shadow
      ctx.fillStyle = 'rgba(6, 5, 14, 0.32)';
      ctx.fillRect(b.x + 12, b.y + 12, b.w, b.h);

      // Visible extruded walls based on camera side
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';

      // Top wall
      if (cam.y < b.y) {
        drawWallQuad(ctx, b.x, b.y, b.x + b.w, b.y, p2x, p2y, p1x, p1y, b.wall, 0.92, nightAmt, b.style);
      }
      // Bottom wall
      if (cam.y > b.y + b.h) {
        drawWallQuad(ctx, b.x, b.y + b.h, b.x + b.w, b.y + b.h, p3x, p3y, p4x, p4y, b.wall, 0.72, nightAmt, b.style);
      }
      // Left wall
      if (cam.x < b.x) {
        drawWallQuad(ctx, b.x, b.y, b.x, b.y + b.h, p4x, p4y, p1x, p1y, b.wall, 0.82, nightAmt, b.style);
      }
      // Right wall
      if (cam.x > b.x + b.w) {
        drawWallQuad(ctx, b.x + b.w, b.y, b.x + b.w, b.y + b.h, p3x, p3y, p2x, p2y, b.wall, 0.65, nightAmt, b.style);
      }

      // Roof polygon
      ctx.fillStyle = b.roof;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();

      // Rooftop inner architectural trim
      const rw = p2x - p1x;
      const rh = p4y - p1y;
      ctx.strokeStyle = b.neon ? b.neon : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = b.neon ? (nightAmt > 0.3 ? 3 : 2) : 1.5;
      ctx.stroke();

      // Rooftop AC units / glass skylight
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(p1x + rw * 0.14, p1y + rh * 0.14, rw * 0.72, rh * 0.72);

      // Helipad H on Downtown towers
      if (b.helipad) {
        const hcx = (p1x + p3x) / 2;
        const hcy = (p1y + p3y) / 2;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(hcx, hcy, Math.min(rw, rh) * 0.28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.font = '900 22px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('H', hcx, hcy);
      }

      // Neon Hotel / Landmark Rooftop Sign
      if (b.label) {
        const cx = (p1x + p3x) / 2;
        const cy = (p1y + p3y) / 2;
        ctx.save();
        ctx.font = '900 12px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = b.neon || '#fff';
        if (nightAmt > 0.25) {
          ctx.shadowColor = b.neon || '#ff2e97';
          ctx.shadowBlur = 12;
        }
        ctx.fillText(b.label, cx, b.helipad ? cy + rh * 0.34 : cy);
        ctx.restore();
      }
    }
  }

  function drawWallQuad(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color, shade, nightAmt, style) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();

    // Directional shade overlay
    ctx.fillStyle = `rgba(10, 8, 22, ${1 - shade})`;
    ctx.fill();
    ctx.stroke();

    // Illuminated window bands on skyscrapers & Art Deco walls
    if (style === 'skyscraper' || style === 'artdeco') {
      ctx.strokeStyle = nightAmt > 0.25 ? 'rgba(255, 232, 160, 0.42)' : 'rgba(180, 230, 255, 0.24)';
      ctx.lineWidth = 2;
      const bands = style === 'skyscraper' ? 4 : 2;
      for (let i = 1; i <= bands; i++) {
        const f = i / (bands + 1);
        ctx.beginPath();
        ctx.moveTo(x1 + (x4 - x1) * f, y1 + (y4 - y1) * f);
        ctx.lineTo(x2 + (x3 - x2) * f, y2 + (y3 - y2) * f);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawTrees(ctx, t, minX, maxX, minY, maxY) {
    const trees = GTA6.World.trees;
    for (let i = 0; i < trees.length; i++) {
      const tr = trees[i];
      if (tr.x < minX || tr.x > maxX || tr.y < minY || tr.y > maxY) continue;
      const sway = Math.sin(t * 1.9 + tr.phase) * 2.5;
      // Soft ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.arc(tr.x + 8, tr.y + 8, tr.r * 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Trunk dot
      ctx.fillStyle = '#6d4c3d';
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // 6 tropical palm fronds
      ctx.save();
      ctx.translate(tr.x + sway, tr.y + sway * 0.4);
      for (let f = 0; f < 6; f++) {
        ctx.save();
        ctx.rotate((f * Math.PI) / 3 + tr.phase * 0.3);
        ctx.fillStyle = f % 2 === 0 ? '#2ec27e' : '#26a269';
        ctx.beginPath();
        ctx.ellipse(tr.r * 0.55, 0, tr.r * 0.62, tr.r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#1b6e4b';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawVehicle(ctx, v, t, nightAmt) {
    const lift = v.zHeight || 0;
    const scale = 1 + lift * 0.008;

    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.angle);

    // Shadow stays on ground, shifted slightly when jumping
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.roundRect(-v.w / 2 + 5 + lift * 0.5, -v.h / 2 + 5 + lift * 0.5, v.w, v.h, 6);
    ctx.fill();

    ctx.scale(scale, scale);

    if (v.isBoat) {
      // Sleek V-hull Squalo Speedboat
      ctx.fillStyle = v.destroyed ? '#222' : v.color;
      ctx.beginPath();
      ctx.moveTo(v.w / 2 + 6, 0);
      ctx.lineTo(v.w * 0.15, -v.h / 2);
      ctx.lineTo(-v.w / 2, -v.h * 0.42);
      ctx.lineTo(-v.w / 2, v.h * 0.42);
      ctx.lineTo(v.w * 0.15, v.h / 2);
      ctx.closePath();
      ctx.fill();
      // Racing accent stripe
      ctx.fillStyle = v.accent;
      ctx.fillRect(-v.w * 0.35, -3, v.w * 0.68, 6);
      // Windshield & cockpit
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-10, -v.h * 0.32, 18, v.h * 0.64, 4);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (v.isBike) {
      // Street Motorcycle
      ctx.fillStyle = '#111';
      ctx.fillRect(-v.w / 2, -3, 9, 6);
      ctx.fillRect(v.w / 2 - 9, -3, 9, 6);
      ctx.fillStyle = v.destroyed ? '#2a2a2a' : v.color;
      ctx.beginPath();
      ctx.roundRect(-v.w * 0.36, -v.h * 0.42, v.w * 0.72, v.h * 0.84, 5);
      ctx.fill();
      ctx.fillStyle = v.accent;
      ctx.fillRect(4, -3, 9, 6);
      ctx.restore();
      return;
    }

    // Standard / Supercar / Police / Armored Van body
    const hw = v.w / 2;
    const hh = v.h / 2;

    // Tires
    ctx.fillStyle = '#0d0d12';
    ctx.fillRect(hw - 14, -hh - 2, 10, 4);
    ctx.fillRect(hw - 14, hh - 2, 10, 4);
    ctx.fillRect(-hw + 5, -hh - 2, 10, 4);
    ctx.fillRect(-hw + 5, hh - 2, 10, 4);

    // Main Chassis
    ctx.fillStyle = v.destroyed ? '#2b282b' : v.color;
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, v.w, v.h, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Racing stripes / Police white doors
    if (!v.destroyed) {
      if (v.isPolice) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-10, -hh + 1, 20, v.h - 2);
      } else if (v.sports) {
        ctx.fillStyle = v.accent;
        ctx.fillRect(-hw + 4, -2.5, v.w - 8, 5);
      }
    }

    // Windshield & Rear Window
    ctx.fillStyle = '#142038';
    ctx.beginPath();
    ctx.roundRect(-hw * 0.32, -hh + 3, v.w * 0.42, v.h - 6, 3);
    ctx.fill();
    // Cabin Roof
    ctx.fillStyle = v.destroyed ? '#1d1b1e' : v.color;
    ctx.fillRect(-hw * 0.22, -hh + 4.5, v.w * 0.22, v.h - 9);

    // Headlights & Taillights
    ctx.fillStyle = '#fff9c4';
    ctx.fillRect(hw - 3, -hh + 3, 3, 5);
    ctx.fillRect(hw - 3, hh - 8, 3, 5);
    ctx.fillStyle = '#ff2a55';
    ctx.fillRect(-hw, -hh + 3, 3, 5);
    ctx.fillRect(-hw, hh - 8, 3, 5);

    // VCPD Flashing Red & Blue Siren Bar
    if (v.isPolice && !v.destroyed) {
      const flash = Math.floor(t * 10) % 2 === 0;
      ctx.fillStyle = v.sirenOn ? (flash ? '#ff1744' : '#2979ff') : '#475569';
      ctx.fillRect(-2, -hh + 4, 5, (v.h - 8) / 2);
      ctx.fillStyle = v.sirenOn ? (flash ? '#2979ff' : '#ff1744') : '#475569';
      ctx.fillRect(-2, 0, 5, (v.h - 8) / 2);

      if (v.sirenOn) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = flash ? 'rgba(255, 30, 80, 0.34)' : 'rgba(30, 144, 255, 0.34)';
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawProtagonist(ctx, ch, isActive) {
    ctx.save();
    ctx.translate(ch.x, ch.y);

    // Subtle neon selection ring under active protagonist
    if (isActive) {
      ctx.strokeStyle = ch.id === 'lucia' ? '#ff2e97' : '#00f0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(ch.angle);
    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.arc(2, 3, 11, 0, Math.PI * 2); ctx.fill();

    // Shoulders / Jacket
    ctx.fillStyle = ch.shirtColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.5, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Aiming arms & Weapon
    ctx.fillStyle = '#e8b691';
    ctx.fillRect(4, 3, 9, 4);
    if (ch.weaponId > 0) {
      ctx.fillStyle = ch.weaponId === 4 ? '#ff2e97' : '#cbd5e1';
      ctx.fillRect(10, 3, ch.weaponId === 1 ? 8 : 13, ch.weaponId === 4 ? 5 : 3);
    }

    // Head
    ctx.fillStyle = ch.id === 'lucia' ? '#e5ab84' : '#f1c29b';
    ctx.beginPath(); ctx.arc(1, 0, 6.2, 0, Math.PI * 2); ctx.fill();
    // Hair
    ctx.fillStyle = ch.id === 'lucia' ? '#24140e' : '#5c3c22';
    ctx.beginPath(); ctx.arc(-1, 0, 5.8, Math.PI * 0.55, Math.PI * 1.45); ctx.fill();

    ctx.restore();
  }

  function drawPed(ctx, pe) {
    ctx.save();
    ctx.translate(pe.x, pe.y);
    if (pe.dead) {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = pe.shirt;
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 7, pe.angle, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    ctx.rotate(pe.angle);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.arc(2, 2, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pe.shirt;
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pe.skin;
    ctx.beginPath(); ctx.arc(1, 0, 5, 0, Math.PI * 2); ctx.fill();

    // Police hat or enemy red bandana
    if (pe.role === 'police') {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(1, -2, 3, 4);
    } else if (pe.role === 'enemy') {
      ctx.fillStyle = '#ff2a55';
      ctx.fillRect(-3, -5, 5, 10);
    }
    ctx.restore();
  }

  function drawHelicopter(ctx, heli, t, nightAmt) {
    ctx.save();
    ctx.translate(heli.x, heli.y);

    // Sweeping spotlight cone onto ground
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const spotGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 140);
    spotGrad.addColorStop(0, `rgba(215, 245, 255, ${0.22 + nightAmt * 0.25})`);
    spotGrad.addColorStop(1, 'rgba(215, 245, 255, 0)');
    ctx.fillStyle = spotGrad;
    ctx.beginPath(); ctx.arc(0, 0, 140, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.rotate(heli.angle);

    // Ground offset shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(36, 44, 34, 15, 0, 0, Math.PI * 2); ctx.fill();

    // Tail boom & fuselage
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-52, -4, 42, 8);
    ctx.fillRect(-54, -12, 6, 24);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.ellipse(4, 0, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.ellipse(14, 0, 11, 9, 0, 0, Math.PI * 2); ctx.fill();

    // Spinning rotor blades
    ctx.rotate(heli.rotorAngle);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-56, 0); ctx.lineTo(56, 0);
    ctx.moveTo(0, -56); ctx.lineTo(0, 56);
    ctx.stroke();

    ctx.restore();
  }

  function drawNightLights(ctx, state, visVehicles, minX, maxX, minY, maxY, nightAmt, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Streetlamp glow pools
    const lamps = GTA6.World.streetlamps;
    for (let i = 0; i < lamps.length; i++) {
      const l = lamps[i];
      if (l.x < minX || l.x > maxX || l.y < minY || l.y > maxY) continue;
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, 92);
      g.addColorStop(0, l.color === '#ff66b2' ? `rgba(255, 46, 151, ${0.26 * nightAmt})` : `rgba(255, 208, 128, ${0.22 * nightAmt})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(l.x, l.y, 92, 0, Math.PI * 2); ctx.fill();
    }

    // Car Headlight Cones
    for (let i = 0; i < visVehicles.length; i++) {
      const v = visVehicles[i];
      if (v.destroyed) continue;
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.rotate(v.angle);
      const cone = ctx.createLinearGradient(v.w / 2, 0, v.w / 2 + 160, 0);
      cone.addColorStop(0, `rgba(255, 250, 210, ${0.32 * nightAmt})`);
      cone.addColorStop(1, 'rgba(255, 250, 210, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(v.w / 2, -v.h * 0.35);
      ctx.lineTo(v.w / 2 + 160, -52);
      ctx.lineTo(v.w / 2 + 160, 52);
      ctx.lineTo(v.w / 2, v.h * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // Minimap Renderer (Bottom-Left)
  function drawMinimap(canvas, state) {
    const ctx = canvas.getContext('2d');
    const mw = canvas.width;
    const mh = canvas.height;
    const W = GTA6.World;
    const scale = 0.088;
    const p = state.player;

    ctx.fillStyle = '#09182e';
    ctx.fillRect(0, 0, mw, mh);

    ctx.save();
    ctx.translate(mw / 2, mh / 2);
    ctx.scale(scale, scale);
    ctx.translate(-p.x, -p.y);

    // Land & Beach & Water
    ctx.fillStyle = '#1b2b38';
    ctx.fillRect(0, 0, 3620, 2630);
    ctx.fillStyle = '#b99d6b';
    ctx.fillRect(3405, 240, 218, 2400);
    ctx.fillStyle = '#0a2d4d';
    ctx.fillRect(2760, 1920, 420, 740);
    ctx.fillRect(0, 1250, 340, 1500);

    // Roads
    ctx.fillStyle = '#475569';
    const xMin = W.V_ROADS[0] - W.HALF_ROAD;
    const xMax = W.V_ROADS[W.V_ROADS.length - 1] + W.HALF_ROAD;
    const yMin = W.H_ROADS[0] - W.HALF_ROAD;
    const yMax = W.H_ROADS[W.H_ROADS.length - 1] + W.HALF_ROAD;
    W.V_ROADS.forEach(rx => ctx.fillRect(rx - W.HALF_ROAD, yMin, W.ROAD_W, yMax - yMin));
    W.H_ROADS.forEach(ry => ctx.fillRect(xMin, ry - W.HALF_ROAD, xMax - xMin, W.ROAD_W));

    // Buildings
    ctx.fillStyle = '#2d3a52';
    for (let i = 0; i < W.buildings.length; i++) {
      const b = W.buildings[i];
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    // GPS Route Line to active target
    const target = state.customWaypoint || state.missionTarget;
    if (target) {
      ctx.strokeStyle = state.customWaypoint ? '#ff2e97' : (target.color || '#ffd700');
      ctx.lineWidth = 34;
      ctx.setLineDash([70, 50]);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Landmarks
    Object.values(W.LANDMARKS).forEach(lm => {
      if (lm.type === 'paynspray' || lm.type === 'ammunation' || lm.type === 'safehouse') {
        ctx.fillStyle = lm.color;
        ctx.beginPath(); ctx.arc(lm.x, lm.y, 46, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Police units
    const flash = Math.floor(state.elapsed * 8) % 2 === 0;
    state.vehicles.forEach(v => {
      if (v.isPolice && !v.destroyed && v.sirenOn) {
        ctx.fillStyle = flash ? '#ff2a55' : '#00b4ff';
        ctx.beginPath(); ctx.arc(v.x, v.y, 44, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Mission / Waypoint Blip
    if (target) {
      ctx.fillStyle = target.color || '#ffd700';
      ctx.beginPath(); ctx.arc(target.x, target.y, 58, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();

    // Player Triangle Always Centered
    ctx.save();
    ctx.translate(mw / 2, mh / 2);
    ctx.rotate(p.vehicle ? p.vehicle.angle : p.angle);
    ctx.fillStyle = p.id === 'lucia' ? '#ff2e97' : '#00f0ff';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-6, -5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Full-Screen Leonida Map Modal Renderer
  function drawFullMap(canvas, state) {
    const ctx = canvas.getContext('2d');
    const W = GTA6.World;
    const sx = canvas.width / W.WIDTH;
    const sy = canvas.height / W.HEIGHT;

    ctx.fillStyle = '#072242';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(sx, sy);

    // Land & Beach
    ctx.fillStyle = '#1d2d3d';
    ctx.fillRect(0, 0, 3620, 2630);
    ctx.fillStyle = '#1b352c';
    ctx.fillRect(0, 0, 920, 3200);
    ctx.fillStyle = '#c8a96e';
    ctx.fillRect(3405, 240, 218, 2400);
    ctx.fillStyle = '#072242';
    ctx.fillRect(2760, 1920, 420, 740);
    ctx.fillRect(0, 1250, 340, 1500);

    // Roads
    ctx.fillStyle = '#4f5d75';
    const xMin = W.V_ROADS[0] - W.HALF_ROAD;
    const xMax = W.V_ROADS[W.V_ROADS.length - 1] + W.HALF_ROAD;
    const yMin = W.H_ROADS[0] - W.HALF_ROAD;
    const yMax = W.H_ROADS[W.H_ROADS.length - 1] + W.HALF_ROAD;
    W.V_ROADS.forEach(rx => ctx.fillRect(rx - W.HALF_ROAD, yMin, W.ROAD_W, yMax - yMin));
    W.H_ROADS.forEach(ry => ctx.fillRect(xMin, ry - W.HALF_ROAD, xMax - xMin, W.ROAD_W));

    // Buildings
    ctx.fillStyle = '#33415c';
    W.buildings.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

    // District labels
    ctx.font = '900 72px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillText('DOWNTOWN VICE', 1800, 360);
    ctx.fillText('OCEAN BEACH', 3180, 360);
    ctx.fillText('STARFISH ISLAND', 2380, 2240);
    ctx.fillText('LITTLE LEONIDA', 1350, 2240);
    ctx.fillText('LEONIDA KEYS', 520, 960);
    ctx.fillText('VICE BAY', 2400, 2940);

    // Landmarks
    Object.values(W.LANDMARKS).forEach(lm => {
      ctx.fillStyle = lm.color;
      ctx.beginPath(); ctx.arc(lm.x, lm.y, 44, 0, Math.PI * 2); ctx.fill();
      ctx.font = '800 44px Segoe UI, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(lm.name, lm.x, lm.y - 56);
    });

    // Mission Target & Custom Waypoint
    if (state.missionTarget) {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 18;
      ctx.beginPath(); ctx.arc(state.missionTarget.x, state.missionTarget.y, 70, 0, Math.PI * 2); ctx.stroke();
    }
    if (state.customWaypoint) {
      ctx.strokeStyle = '#ff2e97';
      ctx.lineWidth = 18;
      ctx.beginPath(); ctx.arc(state.customWaypoint.x, state.customWaypoint.y, 65, 0, Math.PI * 2); ctx.stroke();
    }

    // Player Dot
    ctx.fillStyle = '#ff2e97';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(state.player.x, state.player.y, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  return {
    drawWorld,
    drawMinimap,
    drawFullMap
  };
})();
