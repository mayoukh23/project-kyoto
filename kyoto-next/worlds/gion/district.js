import * as THREE from 'three';

// --- PROCEDURAL TEXTURE & PBR MATERIAL HELPERS (ZERO EXTERNAL ASSETS) ---
function makeCanvasTex(draw, size = 256, isColor = true, repeat = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function makeTiledPBR(diffTex, repX, repY, opts = {}) {
  const map = diffTex.clone();
  map.needsUpdate = true;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repX, repY);

  let bumpMap = null;
  let roughnessMap = null;
  if (opts.bumpTex) {
    bumpMap = opts.bumpTex.clone();
    bumpMap.needsUpdate = true;
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(repX, repY);
  }
  if (opts.roughTex) {
    roughnessMap = opts.roughTex.clone();
    roughnessMap.needsUpdate = true;
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(repX * 0.5, repY * 0.5);
  }

  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: opts.bumpScale ?? 0.04,
    roughnessMap,
    roughness: opts.roughness ?? 0.8,
    metalness: opts.metalness ?? 0.05,
    color: opts.color ?? 0xffffff,
    side: opts.side ?? THREE.FrontSide
  });
}

// --- PROCEDURAL TEXTURES ---
const pavingDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#5c626d';
  ctx.fillRect(0, 0, s, s);
  const cols = 4, rows = 8, cw = s / cols, ch = s / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off, y = r * ch;
      const v = 122 + (Math.random() - 0.5) * 26;
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
      ctx.fillRect(x + 3, y + 3, cw - 6, ch - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 5, y + 4, cw - 10, 3);
      ctx.strokeStyle = 'rgba(30,34,46,0.6)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
    }
  }
}, 512, true);

const pavingBump = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#242424';
  ctx.fillRect(0, 0, s, s);
  const cols = 4, rows = 8, cw = s / cols, ch = s / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off, y = r * ch;
      const v = 195 + (Math.random() - 0.5) * 30;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x + 4, y + 4, cw - 8, ch - 8);
    }
  }
}, 256, false);

const pavingRough = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#bcbcbc';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 10; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 40 + Math.random() * 75;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(36,36,36,0.85)');
    g.addColorStop(1, 'rgba(188,188,188,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}, 256, false);

const stoneDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#cfc0ad';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 64) {
    for (let x = 0; x < s; x += 64) {
      const n = (Math.random() - 0.5) * 18;
      ctx.fillStyle = `rgb(${212 + n},${198 + n},${182 + n})`;
      ctx.fillRect(x + 2, y + 2, 60, 60);
      ctx.strokeStyle = 'rgba(84,68,60,0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, 60, 60);
    }
  }
}, 256, true);

const grassDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#799c63';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = Math.random() > 0.5
      ? `rgba(168,204,132,${0.1 + Math.random() * 0.14})`
      : `rgba(56,96,52,${0.1 + Math.random() * 0.12})`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 2, 4);
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = 'rgba(255,204,222,0.55)';
    ctx.beginPath(); ctx.arc(Math.random() * s, Math.random() * s, 1.5, 0, Math.PI * 2); ctx.fill();
  }
}, 256, true);

const roofTileDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#3b4e63';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 32) {
    ctx.strokeStyle = 'rgba(16,24,38,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    for (let x = ((y / 32) % 2) * 16; x < s; x += 32) {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.arc(x, y + 16, 14, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(205,222,238,0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y + 16, 15, Math.PI, Math.PI * 2); ctx.stroke();
    }
  }
}, 256, true);

const roofTileBump = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#606060';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 32) {
    for (let x = ((y / 32) % 2) * 16; x < s; x += 32) {
      ctx.fillStyle = '#e0e0e0';
      ctx.beginPath(); ctx.arc(x, y + 16, 13, Math.PI, Math.PI * 2); ctx.fill();
    }
  }
}, 256, false);

const plasterDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#f2e7d8';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 4000; i++) {
    const v = 224 + Math.random() * 24;
    ctx.fillStyle = `rgba(${v},${v - 10},${v - 22},0.14)`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 3, 2);
  }
}, 256, true);

const yakisugiDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#3b302b';
  ctx.fillRect(0, 0, s, s);
  for (let x = 0; x < s; x += 24) {
    const v = (Math.random() - 0.5) * 16;
    ctx.fillStyle = `rgb(${56 + v},${46 + v * 0.8},${40 + v * 0.7})`;
    ctx.fillRect(x + 1, 0, 22, s);
    ctx.fillStyle = 'rgba(18,14,12,0.6)';
    ctx.fillRect(x, 0, 2, s);
  }
}, 256, true);

const namakoDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#2d333d';
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = '#f2ede4';
  ctx.lineWidth = 10;
  for (let i = -s; i < s * 2; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + s, s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i + s, 0); ctx.lineTo(i, s); ctx.stroke();
  }
}, 256, true);

const sudareDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#b9935f';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? '#a27c4b' : '#cfa870';
    ctx.fillRect(0, y, s, 4);
  }
  ctx.fillStyle = '#5c4128';
  for (let x = 40; x < s; x += 64) ctx.fillRect(x, 0, 3, s);
}, 256, true);

const sakuraClusterTex = makeCanvasTex((ctx, s) => {
  ctx.clearRect(0, 0, s, s);
  const cx = s / 2, cy = s / 2;
  ctx.strokeStyle = '#573c33';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * s * 0.34, cy + Math.sin(a) * s * 0.34); ctx.stroke();
  }
  const pinks = ['#dc7ca4', '#f09abc', '#f9b8d2', '#ffd3e5', '#ffebf3'];
  for (let i = 0; i < 95; i++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.pow(Math.random(), 0.72) * (s * 0.39);
    const x = cx + Math.cos(ang) * dist, y = cy + Math.sin(ang) * dist;
    const r = 10 + Math.random() * 14;
    const shade = Math.max(0, Math.min(4, Math.floor((1 - y / s) * 3.2 + Math.random() * 2.2)));
    ctx.fillStyle = pinks[shade];
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.random() * Math.PI * 2);
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(pa) * r * 0.48, Math.sin(pa) * r * 0.48, r * 0.48, r * 0.34, pa, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#d6628c';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}, 256, true, false);

const glowOrbTex = makeCanvasTex((ctx, s) => {
  const g = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,244,214,1)');
  g.addColorStop(0.3, 'rgba(255,192,112,0.68)');
  g.addColorStop(0.68, 'rgba(255,142,68,0.16)');
  g.addColorStop(1, 'rgba(255,120,50,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
}, 128, true, false);

const warmPoolTex = makeCanvasTex((ctx, s) => {
  const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,194,112,0.88)');
  g.addColorStop(0.4, 'rgba(255,154,76,0.42)');
  g.addColorStop(0.75, 'rgba(240,120,58,0.1)');
  g.addColorStop(1, 'rgba(240,110,48,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
}, 128, true, false);

const signCache = new Map();
function shopSignTexture(label, bg = '#8d3947', fg = '#fff4df') {
  const key = label + bg + fg;
  if (signCache.has(key)) return signCache.get(key);
  const c = document.createElement('canvas');
  c.width = 128; c.height = 192;
  const q = c.getContext('2d');
  q.fillStyle = bg; q.fillRect(0, 0, 128, 192);
  q.strokeStyle = '#f6d7ad'; q.lineWidth = 6; q.strokeRect(7, 7, 114, 178);
  q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle';
  const chars = [...label];
  q.font = chars.length > 2 ? 'bold 34px serif' : 'bold 46px serif';
  const step = Math.min(46, 136 / chars.length);
  const startY = 96 - ((chars.length - 1) * step) / 2;
  chars.forEach((ch, i) => q.fillText(ch, 64, startY + i * step));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  signCache.set(key, t);
  return t;
}

// --- SHARED MATERIALS & GEOMETRY CACHES ---
const matCache = new Map();
const mat = (color, opts = {}) => {
  const key = `${color}|${opts.roughness ?? 0.75}|${opts.metalness ?? 0.05}|${opts.emissive || 0}|${opts.emissiveIntensity ?? 1}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.75,
      metalness: opts.metalness ?? 0.05,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: opts.emissiveIntensity ?? 1.0,
      side: opts.side ?? THREE.FrontSide
    }));
  }
  return matCache.get(key);
};

const M = {
  stone: mat('#d6c6b3', { roughness: 0.84 }),
  curb: mat('#e3d4c2', { roughness: 0.8 }),
  woodDark: mat('#442f26', { roughness: 0.68 }),
  woodLight: mat('#9b6e4e', { roughness: 0.68 }),
  bengara: mat('#87342b', { roughness: 0.62 }),
  vermilion: mat('#d64538', { roughness: 0.5 }),
  gold: mat('#f0c26c', { roughness: 0.28, metalness: 0.78 }),
  dark: mat('#2f3547', { roughness: 0.62 }),
  white: mat('#f7efe3', { roughness: 0.82 }),
  roofTint: mat('#43586e', { roughness: 0.56, metalness: 0.14 }),
  bark: mat('#5b3f34', { roughness: 0.92 }),
  lantern: mat('#ffe6b3', { roughness: 0.3, emissive: '#ffa74d', emissiveIntensity: 1.65 }),
  lanternRed: mat('#ff8e7a', { roughness: 0.35, emissive: '#ff5a3c', emissiveIntensity: 1.45 }),
  shojiGlow: mat('#ffefd2', { roughness: 0.45, emissive: '#ffbe6b', emissiveIntensity: 0.82 }),
  tileRoof: makeTiledPBR(roofTileDiff, 3.2, 3.2, { bumpTex: roofTileBump, bumpScale: 0.07, roughness: 0.52, metalness: 0.14, side: THREE.DoubleSide }),
  darkTileRoof: makeTiledPBR(roofTileDiff, 3.2, 3.2, { color: 0x7b8899, bumpTex: roofTileBump, bumpScale: 0.07, roughness: 0.48, metalness: 0.18, side: THREE.DoubleSide }),
  yakisugi: makeTiledPBR(yakisugiDiff, 2.2, 2, { roughness: 0.78 }),
  namako: makeTiledPBR(namakoDiff, 2.6, 1.4, { roughness: 0.68 }),
  sudare: makeTiledPBR(sudareDiff, 2, 2, { roughness: 0.85 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x9ec9da, roughness: 0.1, metalness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.55 }),
  sakuraFoliage: new THREE.MeshStandardMaterial({ map: sakuraClusterTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.86, metalness: 0.02 }),
  poolMat: new THREE.MeshBasicMaterial({ map: warmPoolTex, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }),
  haloMat: new THREE.SpriteMaterial({ map: glowOrbTex, color: 0xffb866, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false }),
  redHaloMat: new THREE.SpriteMaterial({ map: glowOrbTex, color: 0xff7b54, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })
};

const boxCache = new Map();
const cylCache = new Map();
const poolGeo = new THREE.PlaneGeometry(1, 1);
const foliageCardGeo = new THREE.PlaneGeometry(2.15, 2.15);

function box(parent, w, h, d, m, x, y, z, cast = true) {
  const key = `${w.toFixed(2)}|${h.toFixed(2)}|${d.toFixed(2)}`;
  let geo = boxCache.get(key);
  if (!geo) { geo = new THREE.BoxGeometry(w, h, d); boxCache.set(key, geo); }
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = cast;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}

function cyl(parent, rt, rb, h, m, x, y, z, seg = 8, cast = true) {
  const key = `${rt.toFixed(2)}|${rb.toFixed(2)}|${h.toFixed(2)}|${seg}`;
  let geo = cylCache.get(key);
  if (!geo) { geo = new THREE.CylinderGeometry(rt, rb, h, seg); cylCache.set(key, geo); }
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = cast;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}

function addWarmPool(parent, x, z, w, d, y = 0.02) {
  const m = new THREE.Mesh(poolGeo, M.poolMat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.scale.set(w, d, 1);
  parent.add(m);
}

function addHalo(parent, x, y, z, size = 1.9, isRed = false) {
  const sp = new THREE.Sprite(isRed ? M.redHaloMat : M.haloMat);
  sp.position.set(x, y, z);
  sp.scale.set(size, size, 1);
  parent.add(sp);
}

function createCurvedRoof(halfW, ridgeH, halfD, material) {
  const segsX = 4;
  const positions = [], uvs = [], indices = [];
  for (const side of [-1, 1]) {
    const base = positions.length / 3;
    for (let i = 0; i <= segsX; i++) {
      const t = i / segsX;
      const x = side * t * halfW;
      const y = ridgeH * Math.pow(1 - t, 1.48);
      positions.push(x, y, -halfD, x, y, halfD);
      uvs.push(t, 0, t, 1);
    }
    for (let i = 0; i < segsX; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      if (side === 1) indices.push(a, c, b, b, c, d);
      else indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// --- 3 AUTHENTIC GION ARCHITECTURAL STYLES ---
const SHOP_SPECS = [
  { type: 'ochaya', label: '宇治茶', noren: '#355f52', wall: 0xf1e3d0 },
  { type: 'machiya', label: '和菓子', noren: '#8d3947', wall: 0xf5ebdd },
  { type: 'kura', label: '伏見酒', noren: '#2f4b6e', wall: 0xf8f3eb },
  { type: 'ochaya', label: '甘味処', noren: '#70446c', wall: 0xefe1cf },
  { type: 'machiya', label: '京蕎麦', noren: '#9c3632', wall: 0xebddc9 },
  { type: 'kura', label: '清水焼', noren: '#3b5a66', wall: 0xf7f2ea }
];

function buildMachiya(scene, x, z, side, variant = 0) {
  const spec = SHOP_SPECS[variant % SHOP_SPECS.length];
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  scene.add(g);

  const w = 6.8, d = 6.4, hw = w / 2, hd = d / 2;
  const wallM = makeTiledPBR(plasterDiff, 2, 2, { color: spec.wall, roughness: 0.86 });
  const timber = spec.type === 'ochaya' ? M.bengara : M.woodDark;
  const cloth = mat(spec.noren, { roughness: 0.88 });

  // Stone foundation
  box(g, w + 0.5, 0.2, d + 0.6, M.stone, 0, 0.1, 0, false);

  // Ground floor body
  const lowerMat = spec.type === 'kura' ? M.namako : (spec.type === 'machiya' ? M.yakisugi : wallM);
  box(g, w, 3.1, d, lowerMat, 0, 1.75, 0, true);

  // Glowing front doorway + shoji side windows
  box(g, 1.9, 2.25, 0.1, M.shojiGlow, 0, 1.32, hd + 0.04, false);
  for (const lx of [-0.95, 0, 0.95]) box(g, 0.07, 2.28, 0.14, timber, lx, 1.32, hd + 0.08, false);
  for (const s of [-1, 1]) {
    box(g, 1.75, 1.55, 0.08, spec.type === 'ochaya' ? M.shojiGlow : M.glass, s * 2.15, 1.78, hd + 0.04, false);
    for (let k = -2; k <= 2; k++) {
      box(g, 0.045, 1.6, 0.12, timber, s * 2.15 + k * 0.34, 1.78, hd + 0.09, false);
    }
    if (spec.type === 'ochaya') {
      // Curved bamboo inuyarai guard
      for (let k = 0; k < 4; k++) {
        box(g, 1.45, 0.045, 0.045, M.woodLight, s * 2.15, 0.24 + k * 0.13, hd + 0.42 - k * 0.055, false).rotation.x = -0.35;
      }
    }
  }

  // Lower pent eave
  box(g, w + 0.45, 0.18, 1.3, M.roofTint, 0, 3.24, hd + 0.58, true);

  // Parted noren curtains
  for (let i = 0; i < 4; i++) {
    const center = i === 1 || i === 2;
    box(g, 0.88, center ? 0.55 : 0.85, 0.05, cloth, -1.48 + i * 0.98, center ? 2.86 : 2.7, hd + 0.95, false);
    box(g, 0.72, 0.05, 0.03, M.white, -1.48 + i * 0.98, 3.04, hd + 0.98, false);
  }

  // Upper floor & curved tiled roof by archetype
  if (spec.type === 'ochaya') {
    box(g, w, 2.35, d, wallM, 0, 4.48, 0, true);
    for (const s of [-1, 1]) {
      box(g, 1.9, 1.42, 0.07, M.sudare, s * 1.6, 4.55, hd + 0.06, false);
      box(g, 1.9, 1.36, 0.04, M.shojiGlow, s * 1.6, 4.55, hd + 0.03, false);
    }
    // 2F Wooden balcony
    box(g, w + 0.35, 0.14, 0.85, M.bengara, 0, 3.68, hd + 0.4, true);
    box(g, w + 0.35, 0.1, 0.1, M.bengara, 0, 4.38, hd + 0.78, false);
    for (let bx = -hw; bx <= hw + 0.01; bx += 0.48) box(g, 0.055, 0.64, 0.055, M.bengara, bx, 4.02, hd + 0.78, false);

    const roof = createCurvedRoof(hd + 0.85, 2.2, hw + 0.75, M.tileRoof);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 5.65;
    g.add(roof);
    box(g, w + 1.5, 0.26, 0.28, M.dark, 0, 7.86, 0, false);

    // Twin red Gion lanterns
    for (const s of [-1, 1]) {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), M.lanternRed);
      ch.scale.set(0.95, 1.25, 0.95);
      ch.position.set(s * 1.55, 2.8, hd + 0.92);
      g.add(ch);
      addHalo(g, s * 1.55, 2.8, hd + 0.92, 1.6, true);
    }
  } else if (spec.type === 'kura') {
    box(g, w, 2.75, d, M.white, 0, 4.68, 0, true);
    for (const s of [-1, 1]) {
      box(g, 1.15, 1.22, 0.2, M.dark, s * 1.6, 4.82, hd + 0.08, false);
      box(g, 0.84, 0.92, 0.06, M.shojiGlow, s * 1.6, 4.82, hd + 0.18, false);
    }
    const roof = createCurvedRoof(hw + 0.9, 2.6, hd + 0.85, M.darkTileRoof);
    roof.position.y = 6.02;
    g.add(roof);
    box(g, 0.34, 0.36, d + 1.7, M.dark, 0, 8.62, 0, false);
    // Hanging green cedar sugidama ball
    cyl(g, 0.02, 0.02, 0.4, M.woodDark, 0, 2.95, hd + 1.05, 6, false);
    const sugi = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), mat('#5d7a47', { roughness: 0.95 }));
    sugi.position.set(0, 2.58, hd + 1.05);
    g.add(sugi);
  } else {
    // Historic Mushiko-mado machiya
    box(g, w, 1.9, d, wallM, 0, 4.25, 0, true);
    for (const mx of [-1.85, 0, 1.85]) {
      box(g, 1.2, 0.78, 0.1, M.dark, mx, 4.32, hd + 0.05, false);
      for (let k = -3; k <= 3; k++) box(g, 0.06, 0.78, 0.14, wallM, mx + k * 0.15, 4.32, hd + 0.08, false);
    }
    const roof = createCurvedRoof(hd + 0.85, 2.05, hw + 0.75, M.tileRoof);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 5.2;
    g.add(roof);
    box(g, w + 1.5, 0.24, 0.26, M.dark, 0, 7.26, 0, false);
    // Outdoor battari-shogi wooden bench
    box(g, 1.55, 0.38, 0.52, M.woodLight, -2.15, 0.32, hd + 0.44, true);
  }

  // Hanging Kyoto kanji signboard
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 1.48),
    new THREE.MeshBasicMaterial({ map: shopSignTexture(spec.label, spec.noren), side: THREE.DoubleSide })
  );
  sign.position.set(-hw + 0.2, 4.0, hd + 0.55);
  g.add(sign);

  // Warm doorway light pool on sidewalk
  addWarmPool(scene, x - side * (hd + 1.15), z, 4.2, 4.8, 0.025);
  return g;
}

// --- MOBILE-OPTIMIZED STREET LA
