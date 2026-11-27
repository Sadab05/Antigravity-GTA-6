// 2.5D Extruded Neon Renderer — Storms, Wet Reflections, Interiors, Underglow, Flyable Heli, Destructible Props & A* GPS Maps
window.GTA6 = window.GTA6 || {};

GTA6.Renderer = (function () {
  function drawWorld(ctx, state, viewW, viewH) {
    // If player walked inside an interior room (Malibu Neon Club, Ocean View Lobby, Ammu-Nation), render interior scene!
    if (state.activeInterior) {
      drawInteriorScene(ctx, state, viewW, viewH);
      return;
    }

    const W = GTA6.World;
    const cam = state.camera;
    const t = state.elapsed;
    const rainAmt = state.weather === 'storm' ? 1.0 : state.weather === 'rain' ? 0.58 : 0.0;

    ctx.save();
    ctx.translate(viewW / 2, viewH / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    const visW = viewW / cam.zoom;
    const visH = viewH / cam.zoom;
    const minX = cam.x - visW / 2 - 240;
    const maxX = cam.x + visW / 2 + 240;
    const minY = cam.y - visH / 2 - 240;
    const maxY = cam.y + visH / 2 + 240;

    // Ground Biomes
    ctx.fillStyle = '#253832';
    ctx.fillRect(0, 0, W.WIDTH, W.HEIGHT);
    ctx.fillStyle = '#1f3b2c';
    ctx.fillRect(0, 0, 920, W.HEIGHT);
    ctx.fillStyle = '#2d3042';
    ctx.fillRect(920, 320, 1780, 1200);
    ctx.fillStyle = '#295740';
    ctx.fillRect(1920, 1740, 860, 820);
    ctx.fillStyle = '#e7c98b';
    ctx.fillRect(3405, 240, 225, 2420);

    drawWaterZones(ctx, t, minX, maxX, minY, maxY);

    // Piers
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

    // Roads, Sidewalks, Wet Neon Shimmer & Puddle Ripples
    drawRoads(ctx, t, rainAmt, minX, maxX, minY, maxY);

    // Ground Helipads
    [W.LANDMARKS.helipad1, W.LANDMARKS.helipad2].forEach(hp => {
      ctx.save();
      ctx.fillStyle = '#283244';
      ctx.beginPath(); ctx.arc(hp.x, hp.y, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffe082';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(hp.x, hp.y, 44, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffe082';
      ctx.font = '900 32px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', hp.x, hp.y);
      ctx.restore();
    });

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

    // Persistent Explosion Scorch Craters
    for (let i = 0; i < state.craters.length; i++) {
      const cr = state.craters[i];
      if (cr.x < minX || cr.x > maxX || cr.y < minY || cr.y > maxY) continue;
      const g = ctx.createRadialGradient(cr.x, cr.y, 4, cr.x, cr.y, cr.r);
      g.addColorStop(0, 'rgba(8, 6, 10, 0.78)');
      g.addColorStop(0.55, 'rgba(22, 16, 20, 0.45)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2); ctx.fill();
    }

    // Tire Skid Marks
    ctx.lineWidth = 3.5;
    for (let i = 0; i < state.skids.length; i++) {
      const s = state.skids[i];
      if (s.x1 < minX || s.x1 > maxX || s.y1 < minY || s.y1 > maxY) continue;
      ctx.strokeStyle = `rgba(14, 12, 20, ${s.alpha})`;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
    }

    // Ejected Brass Shell Casings
    for (let i = 0; i < state.casings.length; i++) {
      const c = state.casings[i];
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-2.5, -1, 5, 2);
      ctx.restore();
    }

    // VCPD Police Spike Strips
    for (let i = 0; i < state.spikeStrips.length; i++) {
      const sp = state.spikeStrips[i];
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-sp.length / 2, -5, sp.length, 10);
      ctx.fillStyle = '#f8fafc';
      for (let x = -sp.length / 2 + 5; x < sp.length / 2 - 3; x += 10) {
        ctx.beginPath();
        ctx.moveTo(x, -5); ctx.lineTo(x + 3, 0); ctx.lineTo(x, 5); ctx.lineTo(x - 3, 0);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#ff3b5c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-sp.length / 2, -5, sp.length, 10);
      ctx.restore();
    }

    // Ground Props (Pools, Umbrellas, Shipping Containers, Crates) & Fire Hydrants
    drawPropsAndHydrants(ctx, t, minX, maxX, minY, maxY);

    // Landmarks, Stores, Buyable Properties & Walkable Interior Doors
    drawInteractiveMarkers(ctx, state, t);

    // Active Mission Marker & Custom GPS Marker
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

    // Ground-level Vehicles (zHeight <= 24 draw under rooftops; high-flying helicopters draw ABOVE rooftops!)
    const visVehicles = state.vehicles.filter(v => v.x > minX && v.x < maxX && v.y > minY && v.y < maxY);
    const groundVehicles = visVehicles.filter(v => !v.isHeli || v.zHeight <= 24).sort((a, b) => a.zHeight - b.zHeight);
    const airVehicles = visVehicles.filter(v => v.isHeli && v.zHeight > 24);
    const nightAmt = getNightFactor(state.timeOfDay);

    for (let i = 0; i < groundVehicles.length; i++) {
      drawVehicle(ctx, groundVehicles[i], t, nightAmt);
    }

    // Protagonists (Lucia & Jason when on foot)
    state.characters.forEach(ch => {
      if (!ch.vehicle && !ch.passengerIn) {
        drawProtagonist(ctx, ch, ch === state.player, state.partnerFollow);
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

    // 2.5D Extruded Perspective Buildings
    drawBuildings25D(ctx, cam, minX, maxX, minY, maxY, nightAmt);

    // Destructible Streetlamps & Swaying Palm Trees
    drawStreetlampsAndTrees(ctx, t, minX, maxX, minY, maxY);

    // Particles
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

    // High-Flying Player Vice Maverick Helicopters (soar cleanly OVER skyscrapers!)
    for (let i = 0; i < airVehicles.length; i++) {
      drawVehicle(ctx, airVehicles[i], t, nightAmt);
    }

    // 5-Star VCPD Police Helicopter
    if (state.helicopter && state.helicopter.active) {
      drawPoliceHelicopter(ctx, state.helicopter, t, nightAmt);
    }

    // Dynamic Additive Night & Storm Lighting
    if (nightAmt > 0.08 || rainAmt > 0.2) {
      drawNightLights(ctx, state, visVehicles, minX, maxX, minY, maxY, Math.max(nightAmt, rainAmt * 0.45), t);
    }

    // GPS Direction Pointer Arrow around Player
    const navTarget = state.customWaypoint || state.missionTarget;
    if (navTarget && state.mode === 'playing') {
      const dx = navTarget.x - state.player.x;
      const dy = navTarget.y - state.player.y;
      if (Math.hypot(dx, dy) > 140) {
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
        ctx.moveTo(12, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();

    // Screen-Space Time-of-Day Grade + Tropical Rain Streaks + Lightning Flash!
    drawAtmosphericTint(ctx, viewW, viewH, state.timeOfDay, rainAmt);

    if (rainAmt > 0) {
      drawRainOverlay(ctx, viewW, viewH, t, rainAmt, state.lightningFlash);
    }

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

  // Walkable Neon Interior Room Renderer (Malibu Neon Club, Ocean View Lobby, Ammu-Nation Armory)
  function drawInteriorScene(ctx, state, viewW, viewH) {
    const inter = state.activeInterior;
    const t = state.elapsed;
    const ox = (viewW - inter.roomW) / 2;
    const oy = (viewH - inter.roomH) / 2;

    // Dark atmospheric backdrop
    ctx.fillStyle = '#070612';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(ox, oy);

    // Floor style per interior
    if (inter.theme === 'club') {
      ctx.fillStyle = '#150c28';
      ctx.fillRect(0, 0, inter.roomW, inter.roomH);
      // Pulsing Neon Dancefloor Grid!
      const tile = 44;
      for (let x = 140; x < 540; x += tile) {
        for (let y = 120; y < 340; y += tile) {
          const pulse = (Math.sin(t * 5 + x * 0.03 + y * 0.03) + 1) / 2;
          ctx.fillStyle = pulse > 0.5 ? `rgba(255, 46, 151, ${0.18 + pulse * 0.28})` : `rgba(0, 240, 255, ${0.14 + pulse * 0.26})`;
          ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        }
      }
      // DJ Booth
      ctx.fillStyle = '#251742';
      ctx.fillRect(240, 26, 200, 52);
      ctx.strokeStyle = '#ff2e97';
      ctx.lineWidth = 3;
      ctx.strokeRect(240, 26, 200, 52);
      ctx.fillStyle = '#00f0ff';
      ctx.font = '900 13px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DJ BOOTH • VICE SYNTH', 340, 56);

      // Animated club dancers
      for (let i = 0; i < 10; i++) {
        const dx = 185 + (i % 5) * 76 + Math.sin(t * 4 + i) * 6;
        const dy = 160 + Math.floor(i / 5) * 115 + Math.cos(t * 5 + i) * 6;
        ctx.fillStyle = i % 2 === 0 ? '#ff5fa2' : '#00f0ff';
        ctx.beginPath(); ctx.arc(dx, dy, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f2c29b';
        ctx.beginPath(); ctx.arc(dx, dy, 5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (inter.theme === 'hotel') {
      ctx.fillStyle = '#1b2038';
      ctx.fillRect(0, 0, inter.roomW, inter.roomH);
      // Art Deco checkerboard marble
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      for (let x = 0; x < inter.roomW; x += 50) {
        for (let y = 0; y < inter.roomH; y += 50) {
          if (((x + y) / 50) % 2 === 0) ctx.fillRect(x, y, 50, 50);
        }
      }
      // Reception Desk & Lounge
      ctx.fillStyle = '#33224a';
      ctx.fillRect(190, 34, 240, 52);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 3;
      ctx.strokeRect(190, 34, 240, 52);
      ctx.fillStyle = '#ffe082';
      ctx.font = '900 13px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OCEAN VIEW RECEPTION & LOUNGE', 310, 64);
    } else {
      // Ammu-Nation Armory
      ctx.fillStyle = '#201a1e';
      ctx.fillRect(0, 0, inter.roomW, inter.roomH);
      // Tactical counter + shooting lanes
      ctx.fillStyle = '#3a2926';
      ctx.fillRect(160, 42, 300, 48);
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 3;
      ctx.strokeRect(160, 42, 300, 48);
      ctx.fillStyle = '#ff9e44';
      ctx.font = '900 13px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('AMMU-NATION • WEAPONS & ARMOR', 310, 70);
      // Weapon display silhouettes on back wall
      ctx.fillStyle = '#94a3b8';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(185 + i * 54, 16, 36, 10);
      }
    }

    // Room Neon Walls
    ctx.strokeStyle = inter.color;
    ctx.lineWidth = 5;
    ctx.strokeRect(0, 0, inter.roomW, inter.roomH);

    // Interactive Action Zone (near top counter)
    const ax = inter.roomW / 2;
    const ay = 132;
    drawBeacon(ctx, ax, ay, '#ffd700', inter.actionCooldown > 0 ? 'DONE (COOLDOWN)' : 'INTERACT [F]', t, 30);

    // Glowing Exit Mat (bottom center)
    const ex = inter.roomW / 2;
    const ey = inter.roomH - 36;
    ctx.fillStyle = 'rgba(56, 239, 125, 0.25)';
    ctx.fillRect(ex - 48, ey - 16, 96, 32);
    ctx.strokeStyle = '#38ef7d';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(ex - 48, ey - 16, 96, 32);
    ctx.fillStyle = '#38ef7d';
    ctx.font = '900 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT TO STREET [F]', ex, ey + 4);

    // Player inside room
    const ip = state.interiorPos;
    drawProtagonist(ctx, {
      ...state.player,
      x: ip.x,
      y: ip.y,
      angle: state.player.angle
    }, true, false);

    ctx.restore();
  }

  function getNightFactor(hour) {
    if (hour >= 10 && hour <= 16.5) return 0;
    if (hour > 16.5 && hour < 21) return (hour - 16.5) / 4.5;
    if (hour >= 21 || hour <= 4.5) return 1;
    if (hour > 4.5 && hour < 10) return Math.max(0, 1 - (hour - 4.5) / 5.5);
    return 0;
  }

  function drawAtmosphericTint(ctx, w, h, hour, rainAmt) {
    ctx.save();
    if (hour >= 16.5 && hour <= 20.5) {
      const peak = 1 - Math.abs(hour - 18.5) / 2.0;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, `rgba(255, 92, 141, ${0.2 * peak})`);
      g.addColorStop(1, `rgba(255, 168, 56, ${0.18 * peak})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    const night = getNightFactor(hour);
    const darkAlpha = Math.min(0.56, night * 0.44 + rainAmt * 0.16);
    if (darkAlpha > 0.04) {
      ctx.fillStyle = `rgba(10, 12, 34, ${darkAlpha})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function drawRainOverlay(ctx, w, h, t, rainAmt, lightningFlash) {
    ctx.save();
    const count = Math.floor(110 + rainAmt * 140);
    ctx.strokeStyle = `rgba(175, 228, 255, ${0.22 + rainAmt * 0.18})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const rx = ((i * 193.7 + t * (260 + (i % 4) * 55)) % (w + 120)) - 60;
      const ry = ((i * 317.3 + t * (780 + (i % 5) * 90)) % (h + 100)) - 50;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9 - rainAmt * 6, ry + 22 + rainAmt * 10);
    }
    ctx.stroke();

    if (lightningFlash > 0.01) {
      ctx.fillStyle = `rgba(220, 240, 255, ${lightningFlash * 0.52})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function drawWaterZones(ctx, t, minX, maxX, minY, maxY) {
    const W = GTA6.World;
    const oceanGrad = ctx.createLinearGradient(3615, 0, 4200, 0);
    oceanGrad.addColorStop(0, '#2ec4b6');
    oceanGrad.addColorStop(0.3, '#0096c7');
    oceanGrad.addColorStop(1, '#023e8a');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(3618, 0, W.WIDTH - 3618, W.HEIGHT);
    ctx.fillStyle = '#0077b6';
    ctx.fillRect(920, 2630, W.WIDTH - 920, W.HEIGHT - 2630);
    ctx.fillStyle = '#0096c7';
    ctx.fillRect(2760, 1920, 420, 740);
    ctx.fillStyle = '#1b5e5a';
    ctx.fillRect(0, 1250, 340, 1500);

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

    ctx.strokeStyle = 'rgba(180, 245, 255, 0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const rx = 3660 + ((i * 197) % 500);
      const ry = ((i * 293 + t * 18) % W.HEIGHT);
      if (rx < minX || rx > maxX || ry < minY || ry > maxY) continue;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 28 + Math.sin(t + i) * 8, ry); ctx.stroke();
    }
  }

  function drawRoads(ctx, t, rainAmt, minX, maxX, minY, maxY) {
    const W = GTA6.World;
    const xMin = W.V_ROADS[0] - W.HALF_ROAD;
    const xMax = W.V_ROADS[W.V_ROADS.length - 1] + W.HALF_ROAD;
    const yMin = W.H_ROADS[0] - W.HALF_ROAD;
    const yMax = W.H_ROADS[W.H_ROADS.length - 1] + W.HALF_ROAD;
    const sw = W.ROAD_W + W.SIDEWALK * 2;

    ctx.fillStyle = '#5c5a6b';
    W.V_ROADS.forEach(rx => ctx.fillRect(rx - sw / 2, yMin - W.SIDEWALK, sw, (yMax - yMin) + W.SIDEWALK * 2));
    W.H_ROADS.forEach(ry => ctx.fillRect(xMin - W.SIDEWALK, ry - sw / 2, (xMax - xMin) + W.SIDEWALK * 2, sw));

    ctx.fillStyle = rainAmt > 0 ? '#1c1e2e' : '#242533';
    W.V_ROADS.forEach(rx => ctx.fillRect(rx - W.HALF_ROAD, yMin, W.ROAD_W, yMax - yMin));
    W.H_ROADS.forEach(ry => ctx.fillRect(xMin, ry - W.HALF_ROAD, xMax - xMin, W.ROAD_W));

    // Wet Neon Reflections & Puddle Ripples on Roads during Rain!
    if (rainAmt > 0.1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Neon reflection shimmer along Ocean Drive
      const refGrad = ctx.createLinearGradient(3255, 0, 3385, 0);
      refGrad.addColorStop(0, `rgba(255, 46, 151, ${0.16 * rainAmt})`);
      refGrad.addColorStop(0.5, `rgba(0, 240, 255, ${0.12 * rainAmt})`);
      refGrad.addColorStop(1, `rgba(255, 184, 48, ${0.1 * rainAmt})`);
      ctx.fillStyle = refGrad;
      ctx.fillRect(3256, yMin, W.ROAD_W, yMax - yMin);
      ctx.restore();

      // Animated Rain Puddle Ripples
      ctx.strokeStyle = `rgba(160, 230, 255, ${0.26 * rainAmt})`;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 28; i++) {
        const rx = W.V_ROADS[i % W.V_ROADS.length] + Math.sin(i * 19.3) * 48;
        const ry = 520 + ((i * 211) % 1900);
        if (rx < minX || rx > maxX || ry < minY || ry > maxY) continue;
        const phase = (t * 2.2 + i * 0.37) % 1;
        ctx.beginPath();
        ctx.arc(rx, ry, 4 + phase * 14, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Bridge Railings
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(2756, 2460 - W.HALF_ROAD - 8, 428, 8);
    ctx.fillRect(2756, 2460 + W.HALF_ROAD, 428, 8);

    // Dashed Centerlines
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 206, 86, 0.72)';
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 18]);
    W.V_ROADS.forEach(rx => { ctx.beginPath(); ctx.moveTo(rx, yMin + 10); ctx.lineTo(rx, yMax - 10); ctx.stroke(); });
    W.H_ROADS.forEach(ry => { ctx.beginPath(); ctx.moveTo(xMin + 10, ry); ctx.lineTo(xMax - 10, ry); ctx.stroke(); });
    ctx.restore();

    // Intersections, Crosswalks & Traffic Lights
    const lightPhase = Math.floor(t / 5) % 2;
    W.V_ROADS.forEach(rx => {
      W.H_ROADS.forEach(ry => {
        ctx.fillStyle = rainAmt > 0 ? '#202234' : '#282938';
        ctx.fillRect(rx - W.HALF_ROAD, ry - W.HALF_ROAD, W.ROAD_W, W.ROAD_W);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        for (let k = -46; k <= 46; k += 18) {
          ctx.fillRect(rx + k - 4, ry - W.HALF_ROAD - 12, 8, 10);
          ctx.fillRect(rx + k - 4, ry + W.HALF_ROAD + 2, 8, 10);
          ctx.fillRect(rx - W.HALF_ROAD - 12, ry + k - 4, 10, 8);
          ctx.fillRect(rx + W.HALF_ROAD + 2, ry + k - 4, 10, 8);
        }
        ctx.fillStyle = lightPhase === 0 ? '#38ef7d' : '#ff3b5c';
        ctx.beginPath(); ctx.arc(rx + W.HALF_ROAD + 8, ry - W.HALF_ROAD - 8, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = lightPhase === 1 ? '#38ef7d' : '#ff3b5c';
        ctx.beginPath(); ctx.arc(rx - W.HALF_ROAD - 8, ry + W.HALF_ROAD + 8, 4, 0, Math.PI * 2); ctx.fill();
      });
    });
  }

  function drawPropsAndHydrants(ctx, t, minX, maxX, minY, maxY) {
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
      } else if (p.type === 'umbrella' && !p.broken) {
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
      } else if (p.type === 'crate' && !p.broken) {
        ctx.fillStyle = '#a16207';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }
    }

    // Fire Hydrants (with spraying water fountain when struck!)
    const hydrants = GTA6.World.hydrants;
    for (let i = 0; i < hydrants.length; i++) {
      const hy = hydrants[i];
      if (hy.x < minX || hy.x > maxX || hy.y < minY || hy.y > maxY) continue;
      ctx.fillStyle = hy.spraying ? '#94a3b8' : '#ef4444';
      ctx.beginPath(); ctx.arc(hy.x, hy.y, 5, 0, Math.PI * 2); ctx.fill();
      if (hy.spraying) {
        const geyserR = 14 + Math.sin(t * 22 + i) * 5;
        ctx.fillStyle = 'rgba(0, 240, 255, 0.55)';
        ctx.beginPath(); ctx.arc(hy.x, hy.y, geyserR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(230, 252, 255, 0.82)';
        ctx.beginPath(); ctx.arc(hy.x, hy.y, geyserR * 0.45, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function drawInteractiveMarkers(ctx, state, t) {
    const W = GTA6.World;
    const lms = W.LANDMARKS;
    ['payNSpray1', 'payNSpray2', 'ammuNation', 'safehouse', 'garage'].forEach(k => {
      const lm = lms[k];
      drawBeacon(ctx, lm.x, lm.y, lm.color, lm.name, t, 34);
    });

    // Robbable Convenience Stores
    W.STORES.forEach(st => {
      const ready = st.cooldown <= 0;
      drawBeacon(ctx, st.x, st.y, ready ? '#fbbf24' : '#64748b', ready ? `ROB $${st.payout}` : 'CLOSED', t, 28);
    });

    // Buyable Properties
    W.PROPERTIES.forEach(pr => {
      const col = pr.owned ? '#38ef7d' : '#a855f7';
      const lbl = pr.owned ? `${pr.name} (OWNED)` : `BUY $${(pr.price / 1000)}K`;
      drawBeacon(ctx, pr.x, pr.y, col, lbl, t, 28);
    });

    // Walkable Interior Doors
    W.INTERIORS.forEach(it => {
      drawBeacon(ctx, it.doorX, it.doorY, it.color, `ENTER ${it.name.split(' ')[0]}`, t, 22);
    });
  }

  function drawBeacon(ctx, x, y, color, label, t, radius) {
    const pulse = 0.85 + Math.sin(t * 4.5) * 0.15;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(x, y, radius * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.16;
    ctx.beginPath(); ctx.arc(x, y, radius * pulse, 0, Math.PI * 2); ctx.fill();

    if (label) {
      ctx.globalAlpha = 0.92;
      ctx.font = '800 10.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0c0a18';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillRect(x - tw / 2, y - radius - 20, tw, 16);
      ctx.fillStyle = color;
      ctx.fillText(label, x, y - radius - 9);
    }
    ctx.restore();
  }

  function drawBuildings25D(ctx, cam, minX, maxX, minY, maxY, nightAmt) {
    const buildings = GTA6.World.buildings;
    const vis = [];
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (b.x + b.w < minX || b.x > maxX || b.y + b.h < minY || b.y > maxY) continue;
      vis.push({ b, dist: Math.hypot(b.x + b.w / 2 - cam.x, b.y + b.h / 2 - cam.y) });
    }
    vis.sort((a, b) => b.dist - a.dist);

    const persp = 0.00058;
    for (let i = 0; i < vis.length; i++) {
      const b = vis[i].b;
      const h = b.h3d;
      const p1x = b.x + (b.x - cam.x) * h * persp;
      const p1y = b.y + (b.y - cam.y) * h * persp;
      const p2x = (b.x + b.w) + ((b.x + b.w) - cam.x) * h * persp;
      const p2y = b.y + (b.y - cam.y) * h * persp;
      const p3x = (b.x + b.w) + ((b.x + b.w) - cam.x) * h * persp;
      const p3y = (b.y + b.h) + ((b.y + b.h) - cam.y) * h * persp;
      const p4x = b.x + (b.x - cam.x) * h * persp;
      const p4y = (b.y + b.h) + ((b.y + b.h) - cam.y) * h * persp;

      ctx.fillStyle = 'rgba(6, 5, 14, 0.32)';
      ctx.fillRect(b.x + 12, b.y + 12, b.w, b.h);

      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      if (cam.y < b.y) drawWallQuad(ctx, b.x, b.y, b.x + b.w, b.y, p2x, p2y, p1x, p1y, b.wall, 0.92, nightAmt, b.style);
      if (cam.y > b.y + b.h) drawWallQuad(ctx, b.x, b.y + b.h, b.x + b.w, b.y + b.h, p3x, p3y, p4x, p4y, b.wall, 0.72, nightAmt, b.style);
      if (cam.x < b.x) drawWallQuad(ctx, b.x, b.y, b.x, b.y + b.h, p4x, p4y, p1x, p1y, b.wall, 0.82, nightAmt, b.style);
      if (cam.x > b.x + b.w) drawWallQuad(ctx, b.x + b.w, b.y, b.x + b.w, b.y + b.h, p3x, p3y, p2x, p2y, b.wall, 0.65, nightAmt, b.style);

      ctx.fillStyle = b.roof;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.lineTo(p3x, p3y); ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();

      const rw = p2x - p1x;
      const rh = p4y - p1y;
      ctx.strokeStyle = b.neon ? b.neon : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = b.neon ? (nightAmt > 0.3 ? 3 : 2) : 1.5;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(p1x + rw * 0.14, p1y + rh * 0.14, rw * 0.72, rh * 0.72);

      if (b.helipad) {
        const hcx = (p1x + p3x) / 2;
        const hcy = (p1y + p3y) / 2;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(hcx, hcy, Math.min(rw, rh) * 0.28, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.font = '900 22px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('H', hcx, hcy);
      }

      if (b.label) {
        const cx = (p1x + p3x) / 2;
        const cy = (p1y + p3y) / 2;
        ctx.save();
        ctx.font = '900 12px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = b.neon || '#fff';
        if (nightAmt > 0.25) { ctx.shadowColor = b.neon || '#ff2e97'; ctx.shadowBlur = 12; }
        ctx.fillText(b.label, cx, b.helipad ? cy + rh * 0.34 : cy);
        ctx.restore();
      }
    }
  }

  function drawWallQuad(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color, shade, nightAmt, style) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(10, 8, 22, ${1 - shade})`;
    ctx.fill();
    ctx.stroke();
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

  function drawStreetlampsAndTrees(ctx, t, minX, maxX, minY, maxY) {
    // Streetlamp poles (upright or knocked down!)
    const lamps = GTA6.World.streetlamps;
    for (let i = 0; i < lamps.length; i++) {
      const l = lamps[i];
      if (l.x < minX || l.x > maxX || l.y < minY || l.y > maxY) continue;
      if (l.broken) {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.fallAngle);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, 0); ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.arc(l.x, l.y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = l.color;
        ctx.beginPath(); ctx.arc(l.x, l.y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    const trees = GTA6.World.trees;
    for (let i = 0; i < trees.length; i++) {
      const tr = trees[i];
      if (tr.x < minX || tr.x > maxX || tr.y < minY || tr.y > maxY) continue;
      const sway = Math.sin(t * 1.9 + tr.phase) * 2.5;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.arc(tr.x + 8, tr.y + 8, tr.r * 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6d4c3d';
      ctx.beginPath(); ctx.arc(tr.x, tr.y, 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(tr.x + sway, tr.y + sway * 0.4);
      for (let f = 0; f < 6; f++) {
        ctx.save();
        ctx.rotate((f * Math.PI) / 3 + tr.phase * 0.3);
        ctx.fillStyle = f % 2 === 0 ? '#2ec27e' : '#26a269';
        ctx.beginPath(); ctx.ellipse(tr.r * 0.55, 0, tr.r * 0.62, tr.r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#1b6e4b';
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawVehicle(ctx, v, t, nightAmt) {
    const lift = v.zHeight || 0;
    const scale = 1 + lift * 0.006;

    ctx.save();
    ctx.translate(v.x, v.y);

    // Neon Underglow (Custom Garage Upgrade!)
    if (v.underglow && !v.destroyed) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.rotate(v.angle);
      ctx.shadowColor = v.underglow;
      ctx.shadowBlur = 22;
      ctx.fillStyle = v.underglow;
      ctx.globalAlpha = 0.45 + nightAmt * 0.35;
      ctx.beginPath();
      ctx.roundRect(-v.w / 2 - 4, -v.h / 2 - 4, v.w + 8, v.h + 8, 10);
      ctx.fill();
      ctx.restore();
    }

    ctx.rotate(v.angle);

    // Shadow offset by altitude
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.roundRect(-v.w / 2 + 5 + lift * 0.55, -v.h / 2 + 5 + lift * 0.55, v.w, v.h, 6);
    ctx.fill();

    ctx.scale(scale, scale);

    // Flyable Vice Maverick Helicopter
    if (v.isHeli) {
      ctx.fillStyle = v.destroyed ? '#222' : v.color;
      ctx.fillRect(-v.w * 0.72, -4, v.w * 0.58, 8);
      ctx.fillRect(-v.w * 0.76, -12, 6, 24);
      ctx.beginPath(); ctx.ellipse(4, 0, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = v.accent;
      ctx.fillRect(-14, -3, 28, 6);
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath(); ctx.ellipse(14, 0, 11, 9, 0, 0, Math.PI * 2); ctx.fill();

      // Spinning main rotor blades
      ctx.save();
      ctx.rotate(v.rotorAngle);
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.88)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-54, 0); ctx.lineTo(54, 0);
      ctx.moveTo(0, -54); ctx.lineTo(0, 54);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      return;
    }

    if (v.isBoat) {
      ctx.fillStyle = v.destroyed ? '#222' : v.color;
      ctx.beginPath();
      ctx.moveTo(v.w / 2 + 6, 0);
      ctx.lineTo(v.w * 0.15, -v.h / 2);
      ctx.lineTo(-v.w / 2, -v.h * 0.42);
      ctx.lineTo(-v.w / 2, v.h * 0.42);
      ctx.lineTo(v.w * 0.15, v.h / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = v.accent;
      ctx.fillRect(-v.w * 0.35, -3, v.w * 0.68, 6);
      if (!v.isJetSki) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(-10, -v.h * 0.32, 18, v.h * 0.64, 4); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (v.isBike) {
      ctx.fillStyle = '#111';
      ctx.fillRect(-v.w / 2, -3, 9, 6);
      ctx.fillRect(v.w / 2 - 9, -3, 9, 6);
      ctx.fillStyle = v.destroyed ? '#2a2a2a' : v.color;
      ctx.beginPath(); ctx.roundRect(-v.w * 0.36, -v.h * 0.42, v.w * 0.72, v.h * 0.84, 5); ctx.fill();
      ctx.fillStyle = v.accent;
      ctx.fillRect(4, -3, 9, 6);
      ctx.restore();
      return;
    }

    const hw = v.w / 2;
    const hh = v.h / 2;
    ctx.fillStyle = v.flatTires ? '#94a3b8' : '#0d0d12';
    ctx.fillRect(hw - 14, -hh - 2, 10, 4);
    ctx.fillRect(hw - 14, hh - 2, 10, 4);
    ctx.fillRect(-hw + 5, -hh - 2, 10, 4);
    ctx.fillRect(-hw + 5, hh - 2, 10, 4);

    ctx.fillStyle = v.destroyed ? '#2b282b' : v.color;
    ctx.beginPath(); ctx.roundRect(-hw, -hh, v.w, v.h, 6); ctx.fill();
    ctx.strokeStyle = v.armored ? '#00f0ff' : 'rgba(0,0,0,0.45)';
    ctx.lineWidth = v.armored ? 2.2 : 1.5;
    ctx.stroke();

    if (!v.destroyed) {
      if (v.isPolice) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-10, -hh + 1, 20, v.h - 2);
      } else if (v.sports) {
        ctx.fillStyle = v.accent;
        ctx.fillRect(-hw + 4, -2.5, v.w - 8, 5);
      }
    }

    ctx.fillStyle = '#142038';
    ctx.beginPath(); ctx.roundRect(-hw * 0.32, -hh + 3, v.w * 0.42, v.h - 6, 3); ctx.fill();
    ctx.fillStyle = v.destroyed ? '#1d1b1e' : v.color;
    ctx.fillRect(-hw * 0.22, -hh + 4.5, v.w * 0.22, v.h - 9);

    ctx.fillStyle = '#fff9c4';
    ctx.fillRect(hw - 3, -hh + 3, 3, 5);
    ctx.fillRect(hw - 3, hh - 8, 3, 5);
    ctx.fillStyle = '#ff2a55';
    ctx.fillRect(-hw, -hh + 3, 3, 5);
    ctx.fillRect(-hw, hh - 8, 3, 5);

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
        ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawProtagonist(ctx, ch, isActive, partnerFollow) {
    ctx.save();
    ctx.translate(ch.x, ch.y);
    if (isActive) {
      ctx.strokeStyle = ch.id === 'lucia' ? '#ff2e97' : '#00f0ff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
    } else if (partnerFollow) {
      ctx.strokeStyle = '#38ef7d';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.rotate(ch.angle);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.arc(2, 3, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ch.shirtColor;
    ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 12.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b691';
    ctx.fillRect(4, 3, 9, 4);
    if (ch.weaponId > 0) {
      ctx.fillStyle = ch.weaponId === 4 ? '#ff2e97' : '#cbd5e1';
      ctx.fillRect(10, 3, ch.weaponId === 1 ? 8 : 13, ch.weaponId === 4 ? 5 : 3);
    }
    ctx.fillStyle = ch.id === 'lucia' ? '#e5ab84' : '#f1c29b';
    ctx.beginPath(); ctx.arc(1, 0, 6.2, 0, Math.PI * 2); ctx.fill();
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

  function drawPoliceHelicopter(ctx, heli, t, nightAmt) {
    ctx.save();
    ctx.translate(heli.x, heli.y);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const spotGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 140);
    spotGrad.addColorStop(0, `rgba(215, 245, 255, ${0.22 + nightAmt * 0.25})`);
    spotGrad.addColorStop(1, 'rgba(215, 245, 255, 0)');
    ctx.fillStyle = spotGrad;
    ctx.beginPath(); ctx.arc(0, 0, 140, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.rotate(heli.angle);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(36, 44, 34, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-52, -4, 42, 8);
    ctx.fillRect(-54, -12, 6, 24);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.ellipse(4, 0, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.ellipse(14, 0, 11, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(heli.rotorAngle);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-56, 0); ctx.lineTo(56, 0); ctx.moveTo(0, -56); ctx.lineTo(0, 56); ctx.stroke();
    ctx.restore();
  }

  function drawNightLights(ctx, state, visVehicles, minX, maxX, minY, maxY, nightAmt) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lamps = GTA6.World.streetlamps;
    for (let i = 0; i < lamps.length; i++) {
      const l = lamps[i];
      if (l.broken || l.x < minX || l.x > maxX || l.y < minY || l.y > maxY) continue;
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, 92);
      g.addColorStop(0, l.color === '#ff66b2' ? `rgba(255, 46, 151, ${0.26 * nightAmt})` : `rgba(255, 208, 128, ${0.22 * nightAmt})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(l.x, l.y, 92, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = 0; i < visVehicles.length; i++) {
      const v = visVehicles[i];
      if (v.destroyed || v.isHeli) continue;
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

  function drawRoutePolyline(ctx, pts, color, lineWidth) {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.restore();
  }

  // Minimap with True Road-Following A* GPS Route!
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

    ctx.fillStyle = '#1b2b38';
    ctx.fillRect(0, 0, 3620, 2630);
    ctx.fillStyle = '#b99d6b';
    ctx.fillRect(3405, 240, 218, 2400);
    ctx.fillStyle = '#0a2d4d';
    ctx.fillRect(2760, 1920, 420, 740);
    ctx.fillRect(0, 1250, 340, 1500);

    ctx.fillStyle = '#475569';
    const xMin = W.V_ROADS[0] - W.HALF_ROAD;
    const xMax = W.V_ROADS[W.V_ROADS.length - 1] + W.HALF_ROAD;
    const yMin = W.H_ROADS[0] - W.HALF_ROAD;
    const yMax = W.H_ROADS[W.H_ROADS.length - 1] + W.HALF_ROAD;
    W.V_ROADS.forEach(rx => ctx.fillRect(rx - W.HALF_ROAD, yMin, W.ROAD_W, yMax - yMin));
    W.H_ROADS.forEach(ry => ctx.fillRect(xMin, ry - W.HALF_ROAD, xMax - xMin, W.ROAD_W));

    ctx.fillStyle = '#2d3a52';
    for (let i = 0; i < W.buildings.length; i++) {
      const b = W.buildings[i];
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    // Turn-by-Turn A* GPS Route!
    const target = state.customWaypoint || state.missionTarget;
    if (target) {
      const useStraight = p.vehicle && (p.vehicle.isBoat || p.vehicle.isHeli);
      const route = useStraight ? [{ x: p.x, y: p.y }, { x: target.x, y: target.y }] : W.computeGPSRoute(p.x, p.y, target.x, target.y);
      drawRoutePolyline(ctx, route, state.customWaypoint ? '#ff2e97' : (target.color || '#ffd700'), 42);
    }

    // Landmarks, Stores & Properties
    Object.values(W.LANDMARKS).forEach(lm => {
      if (['paynspray', 'ammunation', 'safehouse', 'garage', 'helipad'].includes(lm.type)) {
        ctx.fillStyle = lm.color;
        ctx.beginPath(); ctx.arc(lm.x, lm.y, 44, 0, Math.PI * 2); ctx.fill();
      }
    });
    W.STORES.forEach(st => {
      if (st.cooldown <= 0) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(st.x, st.y, 34, 0, Math.PI * 2); ctx.fill();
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

    if (target) {
      ctx.fillStyle = target.color || '#ffd700';
      ctx.beginPath(); ctx.arc(target.x, target.y, 58, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();

    ctx.save();
    ctx.translate(mw / 2, mh / 2);
    ctx.rotate(p.vehicle ? p.vehicle.angle : p.angle);
    ctx.fillStyle = p.id === 'lucia' ? '#ff2e97' : '#00f0ff';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawFullMap(canvas, state) {
    const ctx = canvas.getContext('2d');
    const W = GTA6.World;
    const sx = canvas.width / W.WIDTH;
    const sy = canvas.height / W.HEIGHT;

    ctx.fillStyle = '#072242';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(sx, sy);

    ctx.fillStyle = '#1d2d3d';
    ctx.fillRect(0, 0, 3620, 2630);
    ctx.fillStyle = '#1b352c';
    ctx.fillRect(0, 0, 920, 3200);
    ctx.fillStyle = '#c8a96e';
    ctx.fillRect(3405, 240, 218, 2400);
    ctx.fillStyle = '#072242';
    ctx.fillRect(2760, 1920, 420, 740);
    ctx.fillRect(0, 1250, 340, 1500);

    ctx.fillStyle = '#4f5d75';
    const xMin = W.V_ROADS[0] - W.HALF_ROAD;
    const xMax = W.V_ROADS[W.V_ROADS.length - 1] + W.HALF_ROAD;
    const yMin = W.H_ROADS[0] - W.HALF_ROAD;
    const yMax = W.H_ROADS[W.H_ROADS.length - 1] + W.HALF_ROAD;
    W.V_ROADS.forEach(rx => ctx.fillRect(rx - W.HALF_ROAD, yMin, W.ROAD_W, yMax - yMin));
    W.H_ROADS.forEach(ry => ctx.fillRect(xMin, ry - W.HALF_ROAD, xMax - xMin, W.ROAD_W));

    ctx.fillStyle = '#33415c';
    W.buildings.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

    // A* GPS Route Overlay on Full Map!
    const navTarget = state.customWaypoint || state.missionTarget;
    if (navTarget) {
      const route = W.computeGPSRoute(state.player.x, state.player.y, navTarget.x, navTarget.y);
      drawRoutePolyline(ctx, route, state.customWaypoint ? '#ff2e97' : (navTarget.color || '#ffd700'), 28);
    }

    ctx.font = '900 72px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillText('DOWNTOWN VICE', 1800, 360);
    ctx.fillText('OCEAN BEACH', 3180, 360);
    ctx.fillText('STARFISH ISLAND', 2380, 2240);
    ctx.fillText('LITTLE LEONIDA', 1350, 2240);
    ctx.fillText('LEONIDA KEYS', 520, 960);
    ctx.fillText('VICE BAY', 2400, 2940);

    Object.values(W.LANDMARKS).forEach(lm => {
      ctx.fillStyle = lm.color;
      ctx.beginPath(); ctx.arc(lm.x, lm.y, 40, 0, Math.PI * 2); ctx.fill();
      ctx.font = '800 40px Segoe UI, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(lm.name, lm.x, lm.y - 52);
    });

    W.PROPERTIES.forEach(pr => {
      ctx.fillStyle = pr.owned ? '#38ef7d' : '#a855f7';
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 34, 0, Math.PI * 2); ctx.fill();
    });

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
