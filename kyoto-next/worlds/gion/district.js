import * as THREE from 'three';

function makeCanvasTex(draw, size = 256, isColor = true, repeat = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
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
  let bumpMap = null, roughnessMap = null;
  if (opts.bumpTex) {
    bumpMap = opts.bumpTex.clone(); bumpMap.needsUpdate = true;
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(repX, repY);
  }
  if (opts.roughTex) {
    roughnessMap = opts.roughTex.clone(); roughnessMap.needsUpdate = true;
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping; roughnessMap.repeat.set(repX * 0.5, repY * 0.5);
  }
  return new THREE.MeshStandardMaterial({
    map, bumpMap, bumpScale: opts.bumpScale ?? 0.04, roughnessMap,
    roughness: opts.roughness ?? 0.8, metalness: opts.metalness ?? 0.05,
    color: opts.color ?? 0xffffff, side: opts.side ?? THREE.FrontSide
  });
}

// --- PROCEDURAL PBR TEXTURES ---
const pavingDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#5c626d'; ctx.fillRect(0, 0, s, s);
  const cols = 4, rows = 8, cw = s / cols, ch = s / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off, y = r * ch, v = 122 + (Math.random() - 0.5) * 26;
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 8})`; ctx.fillRect(x + 3, y + 3, cw - 6, ch - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 5, y + 4, cw - 10, 3);
      ctx.strokeStyle = 'rgba(30,34,46,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
    }
  }
}, 512, true);

const pavingBump = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#242424'; ctx.fillRect(0, 0, s, s);
  const cols = 4, rows = 8, cw = s / cols, ch = s / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off, y = r * ch, v = 195 + (Math.random() - 0.5) * 30;
      ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x + 4, y + 4, cw - 8, ch - 8);
    }
  }
}, 256, false);

const pavingRough = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#bcbcbc'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 10; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 40 + Math.random() * 75;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(36,36,36,0.85)'); g.addColorStop(1, 'rgba(188,188,188,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}, 256, false);

const stoneDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#cfc0ad'; ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 64) for (let x = 0; x < s; x += 64) {
    const n = (Math.random() - 0.5) * 18;
    ctx.fillStyle = `rgb(${212 + n},${198 + n},${182 + n})`; ctx.fillRect(x + 2, y + 2, 60, 60);
    ctx.strokeStyle = 'rgba(84,68,60,0.28)'; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, 60, 60);
  }
}, 256, true);

const grassDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#799c63'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(168,204,132,0.16)' : 'rgba(56,96,52,0.14)';
    ctx.fillRect(Math.random() * s, Math.random() * s, 2, 4);
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = 'rgba(255,204,222,0.55)';
    ctx.beginPath(); ctx.arc(Math.random() * s, Math.random() * s, 1.5, 0, Math.PI * 2); ctx.fill();
  }
}, 256, true);

const roofTileDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#3b4e63'; ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 32) {
    ctx.strokeStyle = 'rgba(16,24,38,0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    for (let x = ((y / 32) % 2) * 16; x < s; x += 32) {
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.arc(x, y + 16, 14, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(205,222,238,0.34)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 16, 15, Math.PI, Math.PI * 2); ctx.stroke();
    }
  }
}, 256, true);

const roofTileBump = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#606060'; ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 32) for (let x = ((y / 32) % 2) * 16; x < s; x += 32) {
    ctx.fillStyle = '#e0e0e0'; ctx.beginPath(); ctx.arc(x, y + 16, 13, Math.PI, Math.PI * 2); ctx.fill();
  }
}, 256, false);

const plasterDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#f2e7d8'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 4000; i++) {
    const v = 224 + Math.random() * 24;
    ctx.fillStyle = `rgba(${v},${v - 10},${v - 22},0.14)`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 3, 2);
  }
}, 256, true);

const tatamiDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#b9c68d'; ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(130,150,90,0.22)' : 'rgba(235,240,195,0.16)';
    ctx.fillRect(0, y, s, 2);
  }
  ctx.strokeStyle = '#3c4c39'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, s - 14, s - 14);
  ctx.beginPath(); ctx.moveTo(s / 2, 0); ctx.lineTo(s / 2, s); ctx.stroke();
}, 256, true);

const yakisugiDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#3b302b'; ctx.fillRect(0, 0, s, s);
  for (let x = 0; x < s; x += 24) {
    const v = (Math.random() - 0.5) * 16;
    ctx.fillStyle = `rgb(${56 + v},${46 + v * 0.8},${40 + v * 0.7})`; ctx.fillRect(x + 1, 0, 22, s);
    ctx.fillStyle = 'rgba(18,14,12,0.6)'; ctx.fillRect(x, 0, 2, s);
  }
}, 256, true);

const namakoDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#2d333d'; ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = '#f2ede4'; ctx.lineWidth = 10;
  for (let i = -s; i < s * 2; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + s, s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i + s, 0); ctx.lineTo(i, s); ctx.stroke();
  }
}, 256, true);

const sudareDiff = makeCanvasTex((ctx, s) => {
  ctx.fillStyle = '#b9935f'; ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 6) { ctx.fillStyle = y % 12 === 0 ? '#a27c4b' : '#cfa870'; ctx.fillRect(0, y, s, 4); }
  ctx.fillStyle = '#5c4128'; for (let x = 40; x < s; x += 64) ctx.fillRect(x, 0, 3, s);
}, 256, true);

const sakuraClusterTex = makeCanvasTex((ctx, s) => {
  ctx.clearRect(0, 0, s, s); const cx = s / 2, cy = s / 2;
  ctx.strokeStyle = '#573c33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * s * 0.34, cy + Math.sin(a) * s * 0.34); ctx.stroke(); }
  const pinks = ['#dc7ca4', '#f09abc', '#f9b8d2', '#ffd3e5', '#ffebf3'];
  for (let i = 0; i < 95; i++) {
    const ang = Math.random() * Math.PI * 2, dist = Math.pow(Math.random(), 0.72) * (s * 0.39);
    const x = cx + Math.cos(ang) * dist, y = cy + Math.sin(ang) * dist, r = 10 + Math.random() * 14;
    ctx.fillStyle = pinks[Math.max(0, Math.min(4, Math.floor((1 - y / s) * 3.2 + Math.random() * 2.2)))];
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.random() * Math.PI * 2);
    for (let p = 0; p < 5; p++) { const pa = (p / 5) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(pa) * r * 0.48, Math.sin(pa) * r * 0.48, r * 0.48, r * 0.34, pa, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#d6628c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}, 256, true, false);

const glowOrbTex = makeCanvasTex((ctx, s) => {
  const g = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,244,214,1)'); g.addColorStop(0.3, 'rgba(255,192,112,0.68)');
  g.addColorStop(0.68, 'rgba(255,142,68,0.16)'); g.addColorStop(1, 'rgba(255,120,50,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
}, 128, true, false);

const warmPoolTex = makeCanvasTex((ctx, s) => {
  const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,194,112,0.88)'); g.addColorStop(0.4, 'rgba(255,154,76,0.42)');
  g.addColorStop(0.75, 'rgba(240,120,58,0.1)'); g.addColorStop(1, 'rgba(240,110,48,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
}, 128, true, false);

const signCache = new Map();
function shopSignTexture(label, bg = '#8d3947', fg = '#fff4df') {
  const key = label + bg + fg;
  if (signCache.has(key)) return signCache.get(key);
  const c = document.createElement('canvas'); c.width = 128; c.height = 192;
  const q = c.getContext('2d'); q.fillStyle = bg; q.fillRect(0, 0, 128, 192);
  q.strokeStyle = '#f6d7ad'; q.lineWidth = 6; q.strokeRect(7, 7, 114, 178);
  q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle';
  const chars = [...label];
  q.font = chars.length > 2 ? 'bold 34px serif' : 'bold 46px serif';
  const step = Math.min(46, 136 / chars.length), startY = 96 - ((chars.length - 1) * step) / 2;
  chars.forEach((ch, i) => q.fillText(ch, 64, startY + i * step));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; signCache.set(key, t); return t;
}

const inkLineMat = new THREE.LineBasicMaterial({ color: 0x20192e, transparent: true, opacity: 0.24 });
const edgeGeoCache = new Map();
function addAnimeEdges(mesh, key = null, threshold = 32) {
  let eGeo = key ? edgeGeoCache.get(key) : null;
  if (!eGeo) { eGeo = new THREE.EdgesGeometry(mesh.geometry, threshold); if (key) edgeGeoCache.set(key, eGeo); }
  const lines = new THREE.LineSegments(eGeo, inkLineMat); lines.raycast = () => {}; mesh.add(lines);
}

const matCache = new Map();
const mat = (color, opts = {}) => {
  const key = `${color}|${opts.roughness ?? 0.75}|${opts.metalness ?? 0.05}|${opts.emissive || 0}|${opts.emissiveIntensity ?? 1}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color, roughness: opts.roughness ?? 0.75, metalness: opts.metalness ?? 0.05,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: opts.emissiveIntensity ?? 1.0, side: opts.side ?? THREE.FrontSide
    }));
  }
  return matCache.get(key);
};

const M = {
  stone: mat('#d6c6b3', { roughness: 0.84 }),
  curb: mat('#e3d4c2', { roughness: 0.8 }),
  wood: mat('#7b533e', { roughness: 0.7 }),
  woodDark: mat('#442f26', { roughness: 0.68 }),
  woodLight: mat('#9b6e4e', { roughness: 0.68 }),
  bengara: mat('#87342b', { roughness: 0.62 }),
  red: mat('#c94044', { roughness: 0.52 }),
  vermilion: mat('#d64538', { roughness: 0.5 }),
  gold: mat('#f0c26c', { roughness: 0.28, metalness: 0.78 }),
  dark: mat('#2f3547', { roughness: 0.62 }),
  white: mat('#f7efe3', { roughness: 0.82 }),
  roofTint: mat('#43586e', { roughness: 0.56, metalness: 0.14 }),
  bark: mat('#5b3f34', { roughness: 0.92 }),
  lantern: mat('#ffe6b3', { roughness: 0.3, emissive: '#ffa74d', emissiveIntensity: 1.65 }),
  lanternRed: mat('#ff8e7a', { roughness: 0.35, emissive: '#ff5a3c', emissiveIntensity: 1.45 }),
  shojiGlow: mat('#ffefd2', { roughness: 0.45, emissive: '#ffbe6b', emissiveIntensity: 0.82 }),
  tatami: makeTiledPBR(tatamiDiff, 2.4, 2.4, { roughness: 0.88 }),
  tileRoof: makeTiledPBR(roofTileDiff, 3.2, 3.2, { bumpTex: roofTileBump, bumpScale: 0.07, roughness: 0.52, metalness: 0.14, side: THREE.DoubleSide }),
  darkTileRoof: makeTiledPBR(roofTileDiff, 3.2, 3.2, { color: 0x7b8899, bumpTex: roofTileBump, bumpScale: 0.07, roughness: 0.48, metalness: 0.18, side: THREE.DoubleSide }),
  yakisugi: makeTiledPBR(yakisugiDiff, 2.2, 2, { roughness: 0.78, side: THREE.DoubleSide }),
  namako: makeTiledPBR(namakoDiff, 2.6, 1.4, { roughness: 0.68, side: THREE.DoubleSide }),
  sudare: makeTiledPBR(sudareDiff, 2, 2, { roughness: 0.85, side: THREE.DoubleSide }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x9ec9da, roughness: 0.1, metalness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.52 }),
  sakuraFoliage: new THREE.MeshStandardMaterial({ map: sakuraClusterTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.86, metalness: 0.02 }),
  poolMat: new THREE.MeshBasicMaterial({ map: warmPoolTex, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }),
  haloMat: new THREE.SpriteMaterial({ map: glowOrbTex, color: 0xffb866, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false }),
  redHaloMat: new THREE.SpriteMaterial({ map: glowOrbTex, color: 0xff7b54, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })
};

const boxCache = new Map(), cylCache = new Map();
const poolGeo = new THREE.PlaneGeometry(1, 1);
const foliageCardGeo = new THREE.PlaneGeometry(2.15, 2.15);

function box(parent, w, h, d, m, x, y, z, cast = true, outlined = false) {
  const key = `${w.toFixed(2)}|${h.toFixed(2)}|${d.toFixed(2)}`;
  let geo = boxCache.get(key);
  if (!geo) { geo = new THREE.BoxGeometry(w, h, d); boxCache.set(key, geo); }
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true;
  if (outlined) addAnimeEdges(o, 'b|' + key, 32);
  parent.add(o); return o;
}

function cyl(parent, rt, rb, h, m, x, y, z, seg = 8, cast = true) {
  const key = `${rt.toFixed(2)}|${rb.toFixed(2)}|${h.toFixed(2)}|${seg}`;
  let geo = cylCache.get(key);
  if (!geo) { geo = new THREE.CylinderGeometry(rt, rb, h, seg); cylCache.set(key, geo); }
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true;
  parent.add(o); return o;
}

function addWarmPool(parent, x, z, w, d, y = 0.02) {
  const m = new THREE.Mesh(poolGeo, M.poolMat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.set(w, d, 1);
  parent.add(m);
}
function addHalo(parent, x, y, z, size = 1.9, isRed = false) {
  const sp = new THREE.Sprite(isRed ? M.redHaloMat : M.haloMat);
  sp.position.set(x, y, z); sp.scale.set(size, size, 1);
  parent.add(sp);
}

function createCurvedRoof(halfW, ridgeH, halfD, material) {
  const segsX = 4, positions = [], uvs = [], indices = [];
  for (const side of [-1, 1]) {
    const base = positions.length / 3;
    for (let i = 0; i <= segsX; i++) {
      const t = i / segsX, x = side * t * halfW, y = ridgeH * Math.pow(1 - t, 1.48);
      positions.push(x, y, -halfD, x, y, halfD); uvs.push(t, 0, t, 1);
    }
    for (let i = 0; i < segsX; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      if (side === 1) indices.push(a, c, b, b, c, d); else indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true; mesh.receiveShadow = true;
  addAnimeEdges(mesh, null, 28);
  return mesh;
}

// --- WALK-IN 3D KYOTO BUILDINGS WITH INTERIORS ---
const SHOP_SPECS = [
  { type: 'ochaya',  label: '宇治茶', room: '🍵 GION UJI MATCHA OCHAYA',    noren: '#355f52', wall: 0xf1e3d0 },
  { type: 'machiya', label: '和菓子', room: '🍡 NINENZAKA WAGASHI SWEETS',  noren: '#8d3947', wall: 0xf5ebdd },
  { type: 'kura',    label: '伏見酒', room: '🍶 FUSHIMI SAKE BREWERY',      noren: '#2f4b6e', wall: 0xf8f3eb },
  { type: 'ochaya',  label: '甘味処', room: '🍡 HANAMIKOJI SWEET HOUSE',    noren: '#70446c', wall: 0xefe1cf },
  { type: 'machiya', label: '京蕎麦', room: '🍜 ICHIRAKU KYOTO RAMEN BAR',  noren: '#9c3632', wall: 0xebddc9 },
  { type: 'kura',    label: '清水焼', room: '🏺 KIYOMIZU-YAKI POTTERY',     noren: '#3b5a66', wall: 0xf7f2ea }
];

function buildWalkInMachiya(scene, x, z, side, variant, colliders, interiorZones) {
  const spec = SHOP_SPECS[variant % SHOP_SPECS.length];
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  scene.add(g);

  const w = 7.0, d = 7.4, hw = w / 2, hd = d / 2, gfH = 3.2;
  const wallM = makeTiledPBR(plasterDiff, 2, 2, { color: spec.wall, roughness: 0.86, side: THREE.DoubleSide });
  const lowerMat = spec.type === 'kura' ? M.namako : (spec.type === 'machiya' ? M.yakisugi : wallM);
  const timber = spec.type === 'ochaya' ? M.bengara : M.woodDark;
  const cloth = mat(spec.noren, { roughness: 0.88 });

  // Foundation & entry step
  box(g, w + 0.5, 0.14, d + 0.6, M.stone, 0, 0.07, 0, false, true);
  box(g, 3.0, 0.08, 0.9, M.curb, 0, 0.04, hd + 0.42, false);

  // Hollow 3D Walk-In Ground Floor Walls (2.4m wide open doorway in front!)
  const pierW = (w - 2.4) / 2, pierX = 1.2 + pierW / 2;
  box(g, w, gfH, 0.24, lowerMat, 0, 0.14 + gfH / 2, -hd, true, true);       // Back wall
  box(g, 0.24, gfH, d, lowerMat, -hw, 0.14 + gfH / 2, 0, true, true);       // Left wall
  box(g, 0.24, gfH, d, lowerMat, hw, 0.14 + gfH / 2, 0, true, true);        // Right wall
  box(g, pierW, gfH, 0.24, lowerMat, -pierX, 0.14 + gfH / 2, hd, true, true); // Front left pier
  box(g, pierW, gfH, 0.24, lowerMat, pierX, 0.14 + gfH / 2, hd, true, true);  // Front right pier
  box(g, 2.6, 0.72, 0.28, timber, 0, 2.98, hd, true, true);                 // Doorway lintel
  box(g, w - 0.15, 0.16, d - 0.15, M.wood, 0, 3.34, 0, false);              // Interior ceiling

  // Interior Floor (Tatami or Warm Timber) + Hanging Paper Lantern + Wall Scroll
  box(g, w - 0.45, 0.05, d - 0.45, spec.type === 'ochaya' ? M.tatami : M.wood, 0, 0.16, 0, false);
  cyl(g, 0.025, 0.025, 0.4, timber, 0, 3.02, -0.2, 6, false);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), M.lantern);
  lamp.scale.set(1.1, 0.82, 1.1); lamp.position.set(0, 2.68, -0.2); g.add(lamp);
  addHalo(g, 0, 2.68, -0.2, 2.2, false);

  const scroll = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 1.55),
    new THREE.MeshBasicMaterial({ map: shopSignTexture(spec.label, '#f5ebd6', '#3d2c27'), side: THREE.DoubleSide })
  );
  scroll.position.set(0, 1.9, -hd + 0.18);
  g.add(scroll);

  // Furnished 3D Shop Interiors by Archetype
  if (spec.type === 'ochaya') {
    // Low chabudai tea tables, red zabuton floor cushions & service counter
    for (const tz of [-1.4, 0.8]) {
      box(g, 1.4, 0.09, 0.95, M.woodDark, -hw * 0.45, 0.54, tz, false, true);
      box(g, 0.52, 0.08, 0.52, M.red, -hw * 0.45, 0.22, tz - 0.75, false);
      box(g, 0.52, 0.08, 0.52, M.red, -hw * 0.45, 0.22, tz + 0.75, false);
    }
    box(g, 0.85, 0.92, 3.4, M.wood, hw * 0.58, 0.62, -0.6, false, true);
  } else if (spec.type === 'kura') {
    // Stacked sake barrels (komodaru) + tasting counter
    for (let k = 0; k < 3; k++) {
      cyl(g, 0.34, 0.34, 0.68, M.white, -hw + 0.9, 0.52, -1.7 + k * 0.9, 10, false);
      cyl(g, 0.36, 0.36, 0.14, M.red, -hw + 0.9, 0.52, -1.7 + k * 0.9, 10, false);
    }
    box(g, 0.95, 0.94, 3.6, M.woodLight, hw - 1.05, 0.64, -0.4, false, true);
  } else {
    // Wagashi / Ramen glass display counter + red bench seating
    box(g, 0.95, 0.8, 3.6, M.wood, hw - 1.05, 0.56, -0.5, false, true);
    box(g, 0.9, 0.4, 3.5, M.glass, hw - 1.05, 1.16, -0.5, false);
    box(g, 1.05, 0.44, 2.8, M.red, -hw + 0.95, 0.38, -0.3, false, true);
  }

  // Facade Lattice Windows, Eaves, Parted Noren & Upper Floor
  for (const s of [-1, 1]) {
    box(g, pierW * 0.8, 1.55, 0.08, spec.type === 'ochaya' ? M.shojiGlow : M.glass, s * pierX, 1.78, hd + 0.12, false);
    for (let k = -2; k <= 2; k++) box(g, 0.045, 1.6, 0.12, timber, s * pierX + k * 0.3, 1.78, hd + 0.16, false);
  }
  box(g, w + 0.45, 0.18, 1.3, M.roofTint, 0, 3.24, hd + 0.58, true, true);

  for (let i = 0; i < 4; i++) {
    const center = i === 1 || i === 2;
    box(g, 0.88, center ? 0.52 : 0.84, 0.05, cloth, -1.48 + i * 0.98, center ? 2.88 : 2.7, hd + 0.95, false);
    box(g, 0.72, 0.05, 0.03, M.white, -1.48 + i * 0.98, 3.04, hd + 0.98, false);
  }

  if (spec.type === 'ochaya') {
    box(g, w, 2.35, d, wallM, 0, 4.55, 0, true, true);
    for (const s of [-1, 1]) {
      box(g, 1.9, 1.42, 0.07, M.sudare, s * 1.65, 4.62, hd + 0.06, false);
      box(g, 1.9, 1.36, 0.04, M.shojiGlow, s * 1.65, 4.62, hd + 0.03, false);
    }
    box(g, w + 0.35, 0.14, 0.85, M.bengara, 0, 3.72, hd + 0.4, true, true);
    box(g, w + 0.35, 0.1, 0.1, M.bengara, 0, 4.42, hd + 0.78, false);
    const roof = createCurvedRoof(hd + 0.85, 2.2, hw + 0.75, M.tileRoof);
    roof.rotation.y = Math.PI / 2; roof.position.y = 5.72; g.add(roof);
    box(g, w + 1.5, 0.26, 0.28, M.dark, 0, 7.92, 0, false, true);
    for (const s of [-1, 1]) {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), M.lanternRed);
      ch.scale.set(0.95, 1.25, 0.95); ch.position.set(s * 1.55, 2.8, hd + 0.92); g.add(ch);
      addHalo(g, s * 1.55, 2.8, hd + 0.92, 1.6, true);
    }
  } else if (spec.type === 'kura') {
    box(g, w, 2.75, d, M.white, 0, 4.75, 0, true, true);
    for (const s of [-1, 1]) {
      box(g, 1.15, 1.22, 0.2, M.dark, s * 1.65, 4.88, hd + 0.08, false, true);
      box(g, 0.84, 0.92, 0.06, M.shojiGlow, s * 1.65, 4.88, hd + 0.18, false);
    }
    const roof = createCurvedRoof(hw + 0.9, 2.6, hd + 0.85, M.darkTileRoof);
    roof.position.y = 6.1; g.add(roof);
    box(g, 0.34, 0.36, d + 1.7, M.dark, 0, 8.7, 0, false, true);
    cyl(g, 0.02, 0.02, 0.4, M.woodDark, 0, 2.95, hd + 1.05, 6, false);
    const sugi = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), mat('#5d7a47', { roughness: 0.95 }));
    sugi.position.set(0, 2.58, hd + 1.05); g.add(sugi);
  } else {
    box(g, w, 1.9, d, wallM, 0, 4.32, 0, true, true);
    for (const mx of [-1.85, 0, 1.85]) {
      box(g, 1.2, 0.78, 0.1, M.dark, mx, 4.38, hd + 0.05, false);
      for (let k = -3; k <= 3; k++) box(g, 0.06, 0.78, 0.14, wallM, mx + k * 0.15, 4.38, hd + 0.08, false);
    }
    const roof = createCurvedRoof(hd + 0.85, 2.05, hw + 0.75, M.tileRoof);
    roof.rotation.y = Math.PI / 2; roof.position.y = 5.26; g.add(roof);
    box(g, w + 1.5, 0.24, 0.26, M.dark, 0, 7.32, 0, false, true);
  }

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 1.48),
    new THREE.MeshBasicMaterial({ map: shopSignTexture(spec.label, spec.noren), side: THREE.DoubleSide })
  );
  sign.position.set(-hw + 0.2, 4.05, hd + 0.55); g.add(sign);
  addWarmPool(scene, x - side * (hd + 1.15), z, 4.2, 4.8, 0.025);

  // Register hollow wall colliders (leaving the 2.4m doorway wide open!)
  const pierZ = 1.2 + pierW / 2;
  colliders.push({ x: x + side * hd, z, w: 0.55, d: w + 0.3 });          // Back wall
  colliders.push({ x, z: z - hw, w: d + 0.2, d: 0.5 });                  // North side wall
  colliders.push({ x, z: z + hw, w: d + 0.2, d: 0.5 });                  // South side wall
  colliders.push({ x: x - side * hd, z: z - pierZ, w: 0.55, d: pierW }); // Front north pier
  colliders.push({ x: x - side * hd, z: z + pierZ, w: 0.55, d: pierW }); // Front south pier

  interiorZones.push({
    name: spec.room,
    minX: x - hd + 0.25, maxX: x + hd - 0.25,
    minZ: z - hw + 0.25, maxZ: z + hw - 0.25,
    floorY: 0.18, ceilY: 3.1
  });
}

function buildLantern(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cyl(g, 0.08, 0.12, 2.2, M.woodDark, 0, 1.1, 0, 8, true);
  box(g, 0.68, 0.74, 0.68, M.lantern, 0, 2.38, 0, false);
  box(g, 0.92, 0.11, 0.92, M.dark, 0, 2.8, 0, false);
  box(g, 0.76, 0.11, 0.76, M.dark, 0, 3.06, 0, false).rotation.y = Math.PI / 4;
  box(g, 0.12, 0.18, 0.12, M.gold, 0, 3.2, 0, false);
  addHalo(g, 0, 2.38, 0, 2.4, false);
  addWarmPool(scene, x, z, 4.8, 4.8, 0.028);
}

function branchBetween(parent, a, b, r) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const dir = new THREE.Vector3().subVectors(vb, va), len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.68, r, len, 7), M.bark);
  mesh.position.copy(va).add(vb).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true; parent.add(mesh);
}

function buildSakura(scene, x, z, scale = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); scene.add(g);
  branchBetween(g, [0, 0, 0], [0.1, 2.2, -0.06], 0.26);
  branchBetween(g, [0.1, 2.15, -0.06], [-0.06, 3.9, 0.05], 0.18);
  const tips = [[0, 4.45, 0]];
  for (let k = 0; k < 5; k++) {
    const a = (k * Math.PI * 2) / 5 + x * 0.17, reach = 1.45 + (k % 2) * 0.38, ty = 3.45 + (k % 3) * 0.42;
    const tx = Math.cos(a) * reach, tz = Math.sin(a) * reach;
    branchBetween(g, [0.04, 1.9 + (k % 2) * 0.35, 0], [tx, ty, tz], 0.11);
    tips.push([tx, ty + 0.2, tz]);
  }
  for (let b = 0; b < tips.length; b++) {
    const [bx, by, bz] = tips[b];
    for (let c = 0; c < 3; c++) {
      const card = new THREE.Mesh(foliageCardGeo, M.sakuraFoliage);
      card.position.set(bx + Math.cos(c * 2.1 + b) * 0.36, by + (c - 1) * 0.22, bz + Math.sin(c * 2.1 + b) * 0.36);
      card.rotation.set(c === 2 ? -0.45 : (c - 0.5) * 0.28, (c * Math.PI) / 3 + b * 0.7, (c - 1) * 0.2);
      card.scale.setScalar(b === 0 ? 1.18 : 0.94); card.castShadow = true; card.receiveShadow = true; g.add(card);
    }
  }
}

function buildMountainRidge(scene, radius, baseH, amp, segs, baseHex, peakHex, phase) {
  const positions = [], colors = [], indices = [];
  const cBase = new THREE.Color(baseHex), cPeak = new THREE.Color(peakHex);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const h = baseH + Math.sin(a * 3 + phase) * amp * 0.46 + Math.cos(a * 7 - phase * 1.3) * amp * 0.34 + Math.sin(a * 13 + phase) * amp * 0.16;
    const rOut = radius + Math.sin(a * 5 + phase) * 10, cos = Math.cos(a), sin = Math.sin(a);
    positions.push(cos * (rOut - 22), -3, sin * (rOut - 22)); colors.push(cBase.r, cBase.g, cBase.b);
    positions.push(cos * rOut, Math.max(4, h), sin * rOut); colors.push(cPeak.r, cPeak.g, cPeak.b);
  }
  for (let i = 0; i < segs; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; indices.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: THREE.DoubleSide })));
}

function buildPagoda(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 8.6, 0.45, 8.6, M.stone, 0, 0.22, 0, true, true);
  box(g, 7.6, 0.38, 7.6, M.curb, 0, 0.62, 0, true, true);
  for (let lvl = 0; lvl < 5; lvl++) {
    const y = 0.8 + lvl * 2.15, w = 5.6 - lvl * 0.68;
    box(g, w * 0.72, 1.42, w * 0.72, M.white, 0, y + 0.71, 0, true, true);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.2, 1.5, 0.2, M.vermilion, sx * w * 0.37, y + 0.71, sz * w * 0.37, false);
    const roof = new THREE.Mesh(new THREE.ConeGeometry((w + 2.2) * 0.72, 0.88, 4), M.tileRoof);
    roof.position.set(0, y + 1.82, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; addAnimeEdges(roof, null, 28); g.add(roof);
    box(g, w + 1.3, 0.14, w + 1.3, M.woodDark, 0, y + 1.42, 0, false);
  }
  cyl(g, 0.07, 0.16, 4.0, M.gold, 0, 13.0, 0, 10, false);
  const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), M.gold); jewel.position.set(0, 15.1, 0); g.add(jewel);
}

export function buildGion(scene) {
  const colliders = [];
  const interiorZones = [];

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), makeTiledPBR(grassDiff, 48, 48, { roughness: 0.94 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.18; ground.receiveShadow = true; scene.add(ground);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(10.4, 86),
    makeTiledPBR(pavingDiff, 3.2, 26, { bumpTex: pavingBump, bumpScale: 0.055, roughTex: pavingRough, roughness: 0.86, metalness: 0.12 })
  );
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.0, -6); road.receiveShadow = true; scene.add(road);

  const sidewalkMat = makeTiledPBR(stoneDiff, 1.4, 30, { roughness: 0.72 });
  for (const sx of [-6.9, 6.9]) {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 86), sidewalkMat);
    sw.rotation.x = -Math.PI / 2; sw.position.set(sx, 0.015, -6); sw.receiveShadow = true; scene.add(sw);
    box(scene, 0.22, 0.09, 86, M.dark, sx > 0 ? 5.25 : -5.25, 0.01, -6, false);
  }

  const puddleMat = new THREE.MeshPhysicalMaterial({ color: 0x2d3a4e, roughness: 0.04, metalness: 0.28, clearcoat: 1.0, clearcoatRoughness: 0.04, transparent: true, opacity: 0.52 });
  for (let i = 0; i < 8; i++) {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.95 + (i % 3) * 0.35, 14), puddleMat);
    puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.4, 0.85, 1);
    puddle.position.set((i % 2 === 0 ? -1 : 1) * (1.3 + (i % 3) * 0.9), 0.008, -14 + i * 5.2);
    scene.add(puddle);
  }

  const canalWater = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 12.6),
    new THREE.MeshPhysicalMaterial({ color: 0x3b94ab, roughness: 0.09, metalness: 0.16, clearcoat: 1.0, transparent: true, opacity: 0.92 })
  );
  canalWater.rotation.x = -Math.PI / 2; canalWater.position.set(0, -0.06, -25); scene.add(canalWater);
  box(scene, 70, 0.5, 0.9, M.stone, 0, -0.04, -18.5, true);
  box(scene, 70, 0.5, 0.9, M.stone, 0, -0.04, -31.5, true);

  const bridge = new THREE.Group(); bridge.position.set(0, 0, -25); scene.add(bridge);
  const segs = 11, span = 13.8;
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1), zPos = (t - 0.5) * span, archY = Math.sin(t * Math.PI) * 0.42, slope = Math.cos(t * Math.PI) * 0.09;
    box(bridge, 6.4, 0.22, span / segs + 0.14, M.woodLight, 0, archY + 0.04, zPos, true, true).rotation.x = -slope;
    for (const sx of [-3.05, 3.05]) {
      if (i % 2 === 0) {
        cyl(bridge, 0.08, 0.09, 0.95, M.vermilion, sx, archY + 0.52, zPos, 8, true);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), M.gold); cap.position.set(sx, archY + 1.04, zPos); bridge.add(cap);
      }
      box(bridge, 0.12, 0.11, span / segs + 0.16, M.vermilion, sx, archY + 0.92, zPos, false).rotation.x = -slope;
    }
  }

  // Walk-in 3D Machiya buildings (leaving West Torii Avenue open around z = 6)
  const buildingZ = [-13, -4, 15, 24];
  for (let i = 0; i < buildingZ.length; i++) {
    const z = buildingZ[i];
    buildWalkInMachiya(scene, -12.2, z, -1, i, colliders, interiorZones);
    buildWalkInMachiya(scene, 12.2, z, 1, i + 2, colliders, interiorZones);
  }
  buildWalkInMachiya(scene, 12.2, 6, 1, 5, colliders, interiorZones);

  const cableMat = mat('#222634', { roughness: 0.8 });
  for (const z of [-12, 2, 16]) {
    const pts = [];
    for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(new THREE.Vector3((t - 0.5) * 16.4, 6.2 - Math.sin(t * Math.PI) * 0.95, z)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.022, 5, false), cableMat));
    for (let j = 1; j <= 5; j++) {
      const p = curve.getPoint(j / 6), isRed = j % 2 === 1;
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), isRed ? M.lanternRed : M.lantern);
      ch.scale.set(0.88, 1.25, 0.88); ch.position.set(p.x, p.y - 0.3, p.z); scene.add(ch);
      addHalo(scene, p.x, p.y - 0.3, p.z, 1.4, isRed);
    }
  }

  for (const z of [-16, -7, 2, 11, 20]) { buildLantern(scene, -5.65, z); buildLantern(scene, 5.65, z + 2); }
  const streetWarmA = new THREE.PointLight('#ffb05c', 1.8, 28, 1.4); streetWarmA.position.set(0, 4.2, 4); scene.add(streetWarmA);
  const streetWarmB = new THREE.PointLight('#ffb05c', 1.6, 28, 1.4); streetWarmB.position.set(0, 4.0, -24); scene.add(streetWarmB);

  for (const [tx, tz, ts] of [[-8.2, -17.2, 1.05], [8.2, -17.2, 1.0], [-16.5, -20.5, 1.15], [16.5, -20.5, 1.1], [-18, -32.5, 1.12], [18, -32.5, 1.08], [-8.2, 19.8, 0.95], [8.2, 19.8, 0.98]]) {
    buildSakura(scene, tx, tz, ts);
  }

  buildPagoda(scene, 0, -47);
  buildMountainRidge(scene, 115, 16, 10, 80, 0x4b6962, 0x64827c, 0.4);
  buildMountainRidge(scene, 165, 28, 17, 96, 0x5d787a, 0x7e96a0, 2.2);
  buildMountainRidge(scene, 225, 42, 24, 112, 0x708596, 0x99abc0, 4.1);

  return { colliders, interiorZones };
}
