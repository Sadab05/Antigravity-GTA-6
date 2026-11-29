// Procedural 512px PBR Texture Suite (Color + Bump + Roughness + Emissive) & Sunset Sky Environment Reflection Map (Zero External Assets!)
import * as THREE from 'three';

const cache = new Map();

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function wrapTex(canvas, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Generate a real-time PMREM Sunset & Neon Sky Environment Cubemap so cars, glass towers & water reflect Vice City!
export function createViceEnvironmentMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#181048');
  grad.addColorStop(0.28, '#4e1f6e');
  grad.addColorStop(0.46, '#ff4d94');
  grad.addColorStop(0.54, '#ffbe5c');
  grad.addColorStop(0.62, '#00b4d8');
  grad.addColorStop(1.0, '#12182b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Glowing sunset sun highlight + neon city reflection bands on horizon
  const sun = ctx.createRadialGradient(380, 118, 4, 380, 118, 52);
  sun.addColorStop(0, 'rgba(255, 245, 200, 1)');
  sun.addColorStop(0.4, 'rgba(255, 160, 90, 0.65)');
  sun.addColorStop(1, 'rgba(255, 100, 140, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
  ctx.fillRect(40, 128, 120, 8);
  ctx.fillStyle = 'rgba(255, 46, 151, 0.45)';
  ctx.fillRect(190, 126, 130, 8);

  const eqTex = new THREE.CanvasTexture(c);
  eqTex.mapping = THREE.EquirectangularReflectionMapping;
  eqTex.colorSpace = THREE.SRGBColorSpace;
  const envRT = pmrem.fromEquirectangular(eqTex);
  eqTex.dispose();
  pmrem.dispose();
  return envRT.texture;
}

// 512x512 Weathered Asphalt Road PBR Set (Color + Bump + Roughness)
export function getAsphaltPBR() {
  if (cache.has('asphalt')) return cache.get('asphalt');
  const rand = seededRand(90210);
  const colC = makeCanvas(512, 512);
  const bmpC = makeCanvas(512, 512);
  const rghC = makeCanvas(512, 512);
  const cCtx = colC.getContext('2d');
  const bCtx = bmpC.getContext('2d');
  const rCtx = rghC.getContext('2d');

  cCtx.fillStyle = '#242736';
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = '#cfcfcf';
  rCtx.fillRect(0, 0, 512, 512);

  // Subtle dark tire-wear tracks along both driving lanes
  cCtx.fillStyle = 'rgba(12, 13, 20, 0.34)';
  cCtx.fillRect(92, 0, 74, 512);
  cCtx.fillRect(346, 0, 74, 512);
  rCtx.fillStyle = '#a0a0a0';
  rCtx.fillRect(92, 0, 74, 512);
  rCtx.fillRect(346, 0, 74, 512);

  // Fine asphalt mineral aggregate noise
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = 24 + Math.floor(rand() * 34);
    const sz = rand() > 0.7 ? 2.5 : 1.5;
    cCtx.fillStyle = `rgb(${v},${v + 2},${v + 12})`;
    cCtx.fillRect(x, y, sz, sz);
    const bv = 95 + Math.floor(rand() * 75);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, sz, sz);
  }

  // Subtle tar crack lines
  cCtx.strokeStyle = 'rgba(10, 10, 16, 0.5)';
  bCtx.strokeStyle = '#383838';
  cCtx.lineWidth = 1.5;
  bCtx.lineWidth = 2;
  for (let k = 0; k < 6; k++) {
    let px = 40 + rand() * 432, py = rand() * 512;
    cCtx.beginPath(); bCtx.beginPath();
    cCtx.moveTo(px, py); bCtx.moveTo(px, py);
    for (let s = 0; s < 5; s++) {
      px += (rand() - 0.5) * 38; py += 14 + rand() * 22;
      cCtx.lineTo(px, py); bCtx.lineTo(px, py);
    }
    cCtx.stroke(); bCtx.stroke();
  }

  // Crisp double-dashed yellow Miami center markings & white shoulder lines
  cCtx.fillStyle = '#ffd257';
  cCtx.fillRect(247, 22, 7, 190);
  cCtx.fillRect(258, 22, 7, 190);
  cCtx.fillRect(247, 278, 7, 190);
  cCtx.fillRect(258, 278, 7, 190);

  cCtx.fillStyle = 'rgba(245, 248, 255, 0.55)';
  cCtx.fillRect(18, 0, 8, 512);
  cCtx.fillRect(486, 0, 8, 512);

  const set = {
    map: wrapTex(colC, true),
    bumpMap: wrapTex(bmpC, false),
    roughnessMap: wrapTex(rghC, false)
  };
  cache.set('asphalt', set);
  return set;
}

// 512x512 Intersection Crosswalk Texture
export function getIntersectionTexture() {
  if (cache.has('intersection')) return cache.get('intersection');
  const rand = seededRand(4411);
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#252838';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) {
    const v = 26 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 10})`;
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  // Crisp white zebra crosswalk stripes on all 4 edges
  ctx.fillStyle = 'rgba(240, 245, 255, 0.72)';
  for (let k = 48; k < 464; k += 44) {
    ctx.fillRect(k, 14, 24, 52);
    ctx.fillRect(k, 446, 24, 52);
    ctx.fillRect(14, k, 52, 24);
    ctx.fillRect(446, k, 52, 24);
  }
  const tex = wrapTex(c, true);
  cache.set('intersection', tex);
  return tex;
}

// 512x512 Sidewalk Art Deco Concrete Pavers PBR
export function getSidewalkPBR() {
  if (cache.has('sidewalk')) return cache.get('sidewalk');
  const rand = seededRand(7721);
  const col = makeCanvas(512, 512);
  const bmp = makeCanvas(512, 512);
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');

  c.fillStyle = '#8b8599';
  c.fillRect(0, 0, 512, 512);
  b.fillStyle = '#909090';
  b.fillRect(0, 0, 512, 512);

  const tile = 64;
  for (let x = 0; x < 512; x += tile) {
    for (let y = 0; y < 512; y += tile) {
      const tint = (rand() - 0.5) * 16;
      c.fillStyle = `rgb(${135 + tint},${130 + tint},${148 + tint})`;
      c.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      b.strokeStyle = '#3c3c3c';
      b.lineWidth = 3;
      b.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
    }
  }
  for (let i = 0; i < 3200; i++) {
    const v = 110 + Math.floor(rand() * 50);
    c.fillStyle = `rgba(${v},${v},${v + 12},0.35)`;
    c.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  const set = { map: wrapTex(col, true), bumpMap: wrapTex(bmp, false) };
  cache.set('sidewalk', set);
  return set;
}

// 512x512 Golden Vice Beach Sand with Wind Ripples PBR
export function getSandPBR() {
  if (cache.has('sand')) return cache.get('sand');
  const rand = seededRand(8832);
  const col = makeCanvas(512, 512);
  const bmp = makeCanvas(512, 512);
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');

  c.fillStyle = '#ebd092';
  c.fillRect(0, 0, 512, 512);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, 512, 512);

  // Soft wind-blown beach ripples
  for (let y = 0; y < 512; y += 14) {
    c.strokeStyle = 'rgba(205, 168, 102, 0.34)';
    b.strokeStyle = '#9c9c9c';
    c.lineWidth = 4; b.lineWidth = 5;
    c.beginPath(); b.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const yy = y + Math.sin(x * 0.03 + y * 0.1) * 4;
      if (x === 0) { c.moveTo(x, yy); b.moveTo(x, yy); }
      else { c.lineTo(x, yy); b.lineTo(x, yy); }
    }
    c.stroke(); b.stroke();
  }
  for (let i = 0; i < 5500; i++) {
    const x = rand() * 512, y = rand() * 512;
    c.fillStyle = rand() > 0.5 ? 'rgba(255,244,210,0.45)' : 'rgba(182,145,86,0.35)';
    c.fillRect(x, y, 2, 2);
    const bv = 100 + Math.floor(rand() * 60);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, 2, 2);
  }
  const set = { map: wrapTex(col, true), bumpMap: wrapTex(bmp, false) };
  cache.set('sand', set);
  return set;
}

// 512x512 Lush Tropical Florida Grass PBR
export function getGrassPBR() {
  if (cache.has('grass')) return cache.get('grass');
  const rand = seededRand(5519);
  const col = makeCanvas(512, 512);
  const bmp = makeCanvas(512, 512);
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');

  c.fillStyle = '#2d5c44';
  c.fillRect(0, 0, 512, 512);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512, y = rand() * 512;
    const g = 75 + Math.floor(rand() * 48);
    c.fillStyle = `rgb(${32 + Math.floor(rand() * 24)},${g},${48 + Math.floor(rand() * 28)})`;
    c.fillRect(x, y, 3, 6);
    const bv = 90 + Math.floor(rand() * 80);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, 2, 4);
  }
  const set = { map: wrapTex(col, true), bumpMap: wrapTex(bmp, false) };
  cache.set('grass', set);
  return set;
}

// 512x512 Weathered Wooden Pier Planks PBR
export function getWoodPierPBR() {
  if (cache.has('wood')) return cache.get('wood');
  const rand = seededRand(3318);
  const col = makeCanvas(512, 512);
  const bmp = makeCanvas(512, 512);
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');

  const plankH = 32;
  for (let y = 0; y < 512; y += plankH) {
    const shade = Math.floor((rand() - 0.5) * 26);
    c.fillStyle = `rgb(${128 + shade},${88 + shade},${58 + shade})`;
    c.fillRect(0, y + 1, 512, plankH - 2);
    c.fillStyle = '#3a2416';
    c.fillRect(0, y, 512, 2);
    b.fillStyle = '#9a9a9a';
    b.fillRect(0, y + 2, 512, plankH - 3);
    b.fillStyle = '#202020';
    b.fillRect(0, y, 512, 3);
    // Grain streaks
    c.fillStyle = 'rgba(50, 28, 12, 0.22)';
    for (let s = 0; s < 14; s++) c.fillRect(rand() * 420, y + 3 + rand() * (plankH - 6), 40 + rand() * 90, 1.5);
  }
  const set = { map: wrapTex(col, true), bumpMap: wrapTex(bmp, false) };
  cache.set('wood', set);
  return set;
}

// 512x512 Ringed Palm Bark Texture
export function getPalmBarkPBR() {
  if (cache.has('palmbark')) return cache.get('palmbark');
  const col = makeCanvas(128, 256);
  const bmp = makeCanvas(128, 256);
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');
  c.fillStyle = '#805b43';
  c.fillRect(0, 0, 128, 256);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 16) {
    c.fillStyle = '#5a3d2b';
    c.fillRect(0, y, 128, 4);
    c.fillStyle = '#9c7458';
    c.fillRect(0, y + 4, 128, 3);
    b.fillStyle = '#383838';
    b.fillRect(0, y, 128, 5);
    b.fillStyle = '#c0c0c0';
    b.fillRect(0, y + 5, 128, 4);
  }
  const set = { map: wrapTex(col, true), bumpMap: wrapTex(bmp, false) };
  cache.set('palmbark', set);
  return set;
}

// 512x512 High-Res Architectural Building PBR Set (Color + Bump + Emissive Window Glow!)
export function getBuildingPBR(wallHex, neonHex, style) {
  const key = `bld_${wallHex}_${neonHex || 'none'}_${style}`;
  if (cache.has(key)) return cache.get(key);

  const rand = seededRand(key.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7));
  const col = makeCanvas(512, 512);
  const bmp = makeCanvas(512, 512);
  const emi = makeCanvas(512, 512);
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');
  const e = emi.getContext('2d');

  c.fillStyle = wallHex;
  c.fillRect(0, 0, 512, 512);
  b.fillStyle = '#9e9e9e';
  b.fillRect(0, 0, 512, 512);
  e.fillStyle = '#000000';
  e.fillRect(0, 0, 512, 512);

  // Subtle architectural stucco/concrete texture
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 512, y = rand() * 512;
    c.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)';
    c.fillRect(x, y, 3, 3);
  }

  const cols = style === 'skyscraper' ? 8 : style === 'artdeco' ? 6 : 4;
  const rows = style === 'skyscraper' ? 14 : style === 'artdeco' ? 8 : 4;
  const cw = 512 / cols;
  const rh = 512 / rows;

  // Vertical metallic mullions / Art Deco pilasters
  for (let colIdx = 0; colIdx <= cols; colIdx++) {
    const px = colIdx * cw;
    c.fillStyle = style === 'skyscraper' ? 'rgba(180,210,240,0.22)' : 'rgba(255,255,255,0.18)';
    c.fillRect(px - 3, 0, 6, 512);
    b.fillStyle = '#d4d4d4';
    b.fillRect(px - 3, 0, 6, 512);
  }

  // Floor spandrel ledges + detailed recessed windows with blinds & glowing interiors!
  for (let r = 0; r < rows; r++) {
    const py = r * rh;
    // Horizontal floor slab / balcony ledge
    c.fillStyle = 'rgba(0,0,0,0.24)';
    c.fillRect(0, py, 512, 5);
    b.fillStyle = '#dadada';
    b.fillRect(0, py, 512, 6);

    for (let colIdx = 0; colIdx < cols; colIdx++) {
      const wx = colIdx * cw + 7;
      const wy = py + 8;
      const ww = cw - 14;
      const wh = rh - 14;
      const lit = rand() > 0.36;

      // Recessed window bump
      b.fillStyle = '#3a3a3a';
      b.fillRect(wx, wy, ww, wh);

      if (lit) {
        const warm = style === 'artdeco' || style === 'mansion' || rand() > 0.45;
        const winCol = warm ? '#ffe3a8' : (rand() > 0.25 ? '#9ceeff' : '#ffb8e6');
        const g = c.createLinearGradient(wx, wy, wx, wy + wh);
        g.addColorStop(0, winCol);
        g.addColorStop(1, warm ? '#c98842' : '#3a7ea8');
        c.fillStyle = g;
        c.fillRect(wx, wy, ww, wh);

        // Glowing emissive map for realistic nighttime skyline bloom!
        e.fillStyle = winCol;
        e.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        // Venetian blinds / office partition detail
        e.fillStyle = 'rgba(0,0,0,0.35)';
        e.fillRect(wx + 2, wy + 2, ww - 4, wh * 0.28);
      } else {
        const g = c.createLinearGradient(wx, wy, wx + ww, wy + wh);
        g.addColorStop(0, '#1a2742');
        g.addColorStop(0.5, '#2b3f66');
        g.addColorStop(1, '#101728');
        c.fillStyle = g;
        c.fillRect(wx, wy, ww, wh);
      }
      // Window frame outline
      c.strokeStyle = 'rgba(15, 20, 35, 0.55)';
      c.lineWidth = 2;
      c.strokeRect(wx, wy, ww, wh);
    }
  }

  // Bright Neon Strip at top & glowing storefront awning strip at ground level
  if (neonHex) {
    c.fillStyle = neonHex;
    c.fillRect(0, 0, 512, 10);
    e.fillStyle = neonHex;
    e.fillRect(0, 0, 512, 10);
  }

  const set = {
    map: wrapTex(col, true),
    bumpMap: wrapTex(bmp, false),
    emissiveMap: wrapTex(emi, true)
  };
  cache.set(key, set);
  return set;
}

// 512x112 Crisp Glowing Neon Marquee Sign Texture
export function getSignTexture(text, neonColor) {
  const key = `sign_${text}_${neonColor}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(512, 112);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c081c';
  ctx.fillRect(0, 0, 512, 112);
  // Subtle ribbed backing
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let y = 8; y < 104; y += 8) ctx.fillRect(8, y, 496, 3);
  ctx.strokeStyle = neonColor;
  ctx.lineWidth = 7;
  ctx.strokeRect(5, 5, 502, 102);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(11, 11, 490, 90);
  ctx.font = '900 44px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = neonColor;
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 256, 58);
  ctx.strokeStyle = neonColor;
  ctx.lineWidth = 2;
  ctx.strokeText(text, 256, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}
