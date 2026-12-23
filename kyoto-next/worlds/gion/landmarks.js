import * as THREE from 'three';

// --- ULTRA-DETAILED ANIME-STYLE KYOTO MONUMENTS MODULE ---
function makeTex(draw, size = 256, isColor = true, repeat = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const stoneDiff = makeTex((ctx, s) => {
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

const zenGravelTex = makeTex((ctx, s) => {
  ctx.fillStyle = '#ebe6dc';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 10) {
    ctx.fillStyle = y % 20 === 0 ? 'rgba(155,150,142,0.38)' : 'rgba(255,255,255,0.5)';
    ctx.fillRect(0, y, s, 4);
  }
}, 256, true);

const darkTileTex = makeTex((ctx, s) => {
  ctx.fillStyle = '#2d3b4a';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 32) {
    ctx.strokeStyle = 'rgba(12,18,28,0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    for (let x = ((y / 32) % 2) * 16; x < s; x += 32) {
      ctx.fillStyle = 'rgba(255,255,255,0.11)';
      ctx.beginPath(); ctx.arc(x, y + 16, 14, Math.PI, Math.PI * 2); ctx.fill();
    }
  }
}, 256, true);

const greenLeafTex = makeTex((ctx, s) => {
  ctx.clearRect(0, 0, s, s);
  const cx = s / 2, cy = s / 2;
  const greens = ['#3f7349', '#578c5a', '#6fa365', '#8ab875', '#a6c989'];
  for (let i = 0; i < 95; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.pow(Math.random(), 0.72) * (s * 0.4);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, r = 10 + Math.random() * 14;
    ctx.fillStyle = greens[Math.max(0, Math.min(4, Math.floor((1 - y / s) * 3.0 + Math.random() * 2.2)))];
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.random() * Math.PI * 2);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.95, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}, 256, true, false);

function tiledMat(tex, rx, ry, opts = {}) {
  const m = tex.clone();
  m.needsUpdate = true;
  m.wrapS = m.wrapT = THREE.RepeatWrapping;
  m.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({
    map: m,
    roughness: opts.roughness ?? 0.75,
    metalness: opts.metalness ?? 0.08,
    side: opts.side ?? THREE.FrontSide
  });
}

const inkMat = new THREE.LineBasicMaterial({ color: 0x1e182b, transparent: true, opacity: 0.24 });
function addAnimeOutline(mesh, threshold = 32) {
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), inkMat);
  lines.raycast = () => {};
  mesh.add(lines);
}

const M = {
  stone: new THREE.MeshStandardMaterial({ color: '#d4c4b0', roughness: 0.84 }),
  stoneWall: new THREE.MeshStandardMaterial({ color: '#948f87', roughness: 0.88 }),
  white: new THREE.MeshStandardMaterial({ color: '#f8f2e8', roughness: 0.82 }),
  wood: new THREE.MeshStandardMaterial({ color: '#6b4734', roughness: 0.72 }),
  woodDark: new THREE.MeshStandardMaterial({ color: '#3b2820', roughness: 0.68 }),
  vermilion: new THREE.MeshStandardMaterial({ color: '#d94132', roughness: 0.48 }),
  dark: new THREE.MeshStandardMaterial({ color: '#2b3142', roughness: 0.62 }),
  goldLeaf: new THREE.MeshStandardMaterial({
    color: 0xffd54f, roughness: 0.22, metalness: 0.88, emissive: 0x6b4700, emissiveIntensity: 0.3
  }),
  copperRoof: new THREE.MeshStandardMaterial({ color: '#427366', roughness: 0.42, metalness: 0.36, side: THREE.DoubleSide }),
  darkTile: tiledMat(darkTileTex, 3, 3, { roughness: 0.5, metalness: 0.16, side: THREE.DoubleSide }),
  bamboo: new THREE.MeshStandardMaterial({ color: '#78ad5a', roughness: 0.48 }),
  bambooDark: new THREE.MeshStandardMaterial({ color: '#508240', roughness: 0.52 }),
  bambooLeaves: new THREE.MeshStandardMaterial({ map: greenLeafTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.86 }),
  lantern: new THREE.MeshStandardMaterial({ color: '#ffe6b3', emissive: '#ffa74d', emissiveIntensity: 1.65, roughness: 0.3 }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x2c7f91, roughness: 0.06, metalness: 0.22, clearcoat: 1.0, transparent: true, opacity: 0.92 })
};

function box(parent, w, h, d, m, x, y, z, outline = true) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  if (outline) addAnimeOutline(o);
  parent.add(o);
  return o;
}

function cyl(parent, rt, rb, h, m, x, y, z, seg = 10) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}

function curvedRoof(halfW, ridgeH, halfD, material) {
  const segsX = 4, pos = [], uvs = [], idx = [];
  for (const side of [-1, 1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= segsX; i++) {
      const t = i / segsX, x = side * t * halfW, y = ridgeH * Math.pow(1 - t, 1.48);
      pos.push(x, y, -halfD, x, y, halfD);
      uvs.push(t, 0, t, 1);
    }
    for (let i = 0; i < segsX; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      if (side === 1) idx.push(a, c, b, b, c, d);
      else idx.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  addAnimeOutline(mesh, 28);
  return mesh;
}

// --- 1. KINKAKU-JI (GOLDEN PAVILION & KYOKO-CHI MIRROR POND, NORTHWEST) ---
function buildKinkakuji(scene, kx, kz) {
  const g = new THREE.Group();
  g.position.set(kx, 0, kz);
  scene.add(g);

  // Kyoko-chi Mirror Pond + viewing promenade
  const pond = new THREE.Mesh(new THREE.PlaneGeometry(36, 32), M.water);
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(0, -0.1, 0);
  g.add(pond);

  const prom = new THREE.Mesh(new THREE.PlaneGeometry(10, 28), tiledMat(stoneDiff, 3, 9, { roughness: 0.72 }));
  prom.rotation.x = -Math.PI / 2;
  prom.position.set(22, 0.01, 0);
  prom.receiveShadow = true;
  g.add(prom);

  // Stone foundation island + Ashihara-jima rocks
  box(g, 13.5, 0.75, 11.2, M.stone, 0, 0.25, 0, true);
  for (const [rx, rz, rs] of [[8.5, 5.5, 1.1], [10.5, 3.2, 0.85], [-9.2, 6.0, 1.3], [7.8, -6.5, 1.0]]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), M.stoneWall);
    rock.scale.set(1.3, 0.65, 1.0);
    rock.position.set(rx, rs * 0.25, rz);
    g.add(rock);
  }

  // 1F: Shinden-zukuri style (natural wood pillars, white plaster, open veranda & tsuri-dono deck)
  box(g, 9.8, 2.8, 7.8, M.white, 0, 2.0, 0, true);
  box(g, 11.4, 0.16, 9.4, M.wood, 0, 0.72, 0, false);
  for (const sx of [-5.2, -2.6, 0, 2.6, 5.2]) {
    box(g, 0.22, 2.85, 0.22, M.wood, sx, 2.05, 4.35, false);
    box(g, 0.22, 2.85, 0.22, M.wood, sx, 2.05, -4.35, false);
  }
  // Tsuri-dono (fishing deck extending over water on the east side)
  box(g, 3.2, 0.16, 3.6, M.wood, 6.8, 0.72, 1.5, false);
  const r1 = curvedRoof(6.8, 1.15, 5.6, M.darkTile);
  r1.position.y = 3.45;
  g.add(r1);

  // 2F: Bukke-zukuri style (pure gold leaf + latticed windows + balcony railing)
  box(g, 8.6, 2.7, 6.8, M.goldLeaf, 0, 5.45, 0, true);
  for (const s of [-1, 1]) {
    box(g, 2.1, 1.2, 0.1, M.woodDark, s * 2.1, 5.5, 3.45, false);
  }
  box(g, 9.6, 0.14, 7.8, M.goldLeaf, 0, 4.2, 0, false);
  const r2 = curvedRoof(6.0, 1.15, 4.9, M.darkTile);
  r2.position.y = 6.85;
  g.add(r2);

  // 3F: Karayo Zen style (gold leaf + pyramidal shingle roof + golden Ho-o phoenix)
  box(g, 5.4, 2.4, 5.0, M.goldLeaf, 0, 8.75, 0, true);
  box(g, 1.2, 1.35, 0.12, M.woodDark, 0, 8.75, 2.55, false);
  const r3 = new THREE.Mesh(new THREE.ConeGeometry(4.8, 2.35, 4), M.darkTile);
  r3.position.set(0, 11.1, 0);
  r3.rotation.y = Math.PI / 4;
  r3.castShadow = true;
  addAnimeOutline(r3, 28);
  g.add(r3);

  // Golden Phoenix (Ho-o) roof finial
  cyl(g, 0.1, 0.15, 1.1, M.goldLeaf, 0, 12.6, 0, 8);
  const phoenix = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), M.goldLeaf);
  phoenix.scale.set(1.45, 0.85, 0.55);
  phoenix.position.set(0, 13.4, 0);
  g.add(phoenix);

  const glow = new THREE.PointLight('#ffd56b', 2.2, 32);
  glow.position.set(7, 6.5, 5);
  g.add(glow);
}

// --- 2. NIJO CASTLE (MOAT, ISHIGAKI WALLS, KARAMON GATE & MULTI-TIER KEEP, NORTHEAST) ---
function buildNijoCastle(scene, nx, nz) {
  const g = new THREE.Group();
  g.position.set(nx, 0, nz);
  scene.add(g);

  // Castle Moat & Stone Bridge
  const moat = new THREE.Mesh(new THREE.PlaneGeometry(38, 38), M.water);
  moat.rotation.x = -Math.PI / 2;
  moat.position.set(0, -0.12, 0);
  g.add(moat);

  box(g, 14, 0.35, 5.6, M.stone, -14, 0.06, 0, true);
  for (const sz of [-2.6, 2.6]) box(g, 14, 0.72, 0.22, M.woodDark, -14, 0.55, sz, false);

  // Sloped Ishigaki Stone Base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 15.0, 4.0, 4), M.stoneWall);
  base.rotation.y = Math.PI / 4;
  base.position.set(0, 1.9, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  addAnimeOutline(base, 25);
  g.add(base);

  // 3-Tier White Plaster Tenshu / Sumi-yagura Keep
  for (let tier = 0; tier < 3; tier++) {
    const w = 13.0 - tier * 3.1;
    const h = 3.0 - tier * 0.2;
    const y = 3.9 + tier * 3.35;
    box(g, w, h, w * 0.86, M.white, 0, y + h / 2, 0, true);
    box(g, w + 0.12, 0.32, w * 0.86 + 0.12, M.dark, 0, y + h * 0.24, 0, false);
    const roof = new THREE.Mesh(new THREE.ConeGeometry((w + 3.2) * 0.72, 1.3, 4), M.darkTile);
    roof.position.set(0, y + h + 0.55, 0);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    addAnimeOutline(roof, 28);
    g.add(roof);
  }

  // Golden Shachihoko roof ornaments
  for (const sx of [-1.6, 1.6]) box(g, 0.34, 1.05, 0.34, M.goldLeaf, sx, 15.2, 0, false);

  const glow = new THREE.PointLight('#ffdfb0', 2.0, 30);
  glow.position.set(-10, 7.5, 0);
  g.add(glow);
}

// --- 3. FUSHIMI INARI TORII PATH, ARASHIYAMA BAMBOO FOREST & ZEN ROCK GARDEN (WEST) ---
function buildWestSanctuary(scene) {
  // Stone path heading West from Gion street at z = 6
  const path = new THREE.Mesh(new THREE.PlaneGeometry(54, 4.8), tiledMat(stoneDiff, 18, 2, { roughness: 0.72 }));
  path.rotation.x = -Math.PI / 2;
  path.position.set(-34, 0.01, 6);
  path.receiveShadow = true;
  scene.add(path);

  // 10 Vermilion Senbon Torii Gates
  for (let i = 0; i < 10; i++) {
    const tg = new THREE.Group();
    tg.position.set(-16.5 - i * 3.2, 0, 6);
    tg.rotation.y = Math.PI / 2;
    scene.add(tg);
    for (const px of [-2.0, 2.0]) {
      cyl(tg, 0.21, 0.26, 4.5, M.vermilion, px, 2.25, 0, 10);
      cyl(tg, 0.28, 0.34, 0.55, M.dark, px, 0.27, 0, 10);
    }
    box(tg, 5.1, 0.28, 0.36, M.vermilion, 0, 3.85, 0, true);
    box(tg, 0.34, 0.65, 0.24, M.dark, 0, 4.2, 0, false);
    box(tg, 6.2, 0.28, 0.64, M.vermilion, 0, 4.72, 0, true);
    box(tg, 6.4, 0.14, 0.68, M.dark, 0, 4.92, 0, false);
  }

  // Ryoan-ji inspired Zen Rock Garden at (-56, 17)
  const zg = new THREE.Group();
  zg.position.set(-56, 0, 17);
  scene.add(zg);
  const gravel = new THREE.Mesh(new THREE.PlaneGeometry(18, 13), tiledMat(zenGravelTex, 4.5, 3.5, { roughness: 0.95 }));
  gravel.rotation.x = -Math.PI / 2;
  gravel.position.y = 0.02;
  gravel.receiveShadow = true;
  zg.add(gravel);
  box(zg, 18.6, 0.45, 0.36, M.woodDark, 0, 0.22, -6.5, false);
  box(zg, 18.6, 0.45, 0.36, M.woodDark, 0, 0.22, 6.5, false);
  for (const [rx, rz, rs] of [[-4.5, -1.5, 1.1], [-1.5, 2.0, 0.8], [2.5, -2.0, 1.25], [5.2, 1.8, 0.9], [0, 0, 0.72]]) {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), M.stoneWall);
    r.scale.set(1.25, 0.65, 0.95);
    r.position.set(rx, rs * 0.35, rz);
    r.castShadow = true;
    zg.add(r);
  }

  // Dense Arashiyama Bamboo Grove
  const leafCardGeo = new THREE.PlaneGeometry(2.2, 2.2);
  for (let i = 0; i < 56; i++) {
    const bx = -24 - Math.random() * 42;
    const bz = -10 + Math.random() * 38;
    if (Math.abs(bz - 6) < 3.6 || (bx < -45 && bz > 9 && bz < 25)) continue;
    const bh = 7.5 + Math.random() * 6.5;
    cyl(scene, 0.08, 0.12, bh, i % 2 ? M.bamboo : M.bambooDark, bx, bh / 2, bz, 6);
    const card = new THREE.Mesh(leafCardGeo, M.bambooLeaves);
    card.position.set(bx, bh - 0.3, bz);
    card.rotation.y = i * 1.1;
    scene.add(card);
  }
}

// --- 4. HEIAN SHRINE GRAND OTORII & EMERALD-ROOFED PAVILION (SOUTH) ---
function buildHeianShrine(scene, hz) {
  const g = new THREE.Group();
  g.position.set(0, 0, hz);
  scene.add(g);

  // Connecting South Avenue + Grand Plaza
  const ave = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 34), tiledMat(stoneDiff, 3.2, 11, { roughness: 0.72 }));
  ave.rotation.x = -Math.PI / 2;
  ave.position.set(0, 0.005, -24);
  ave.receiveShadow = true;
  g.add(ave);

  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(46, 32), tiledMat(stoneDiff, 14, 10, { roughness: 0.72 }));
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0.01, 4);
  plaza.receiveShadow = true;
  g.add(plaza);

  // Colossal 13m Vermilion Otorii Gate
  for (const px of [-6.2, 6.2]) {
    cyl(g, 0.62, 0.76, 11.2, M.vermilion, px, 5.6, -12, 12);
    cyl(g, 0.85, 0.94, 1.1, M.dark, px, 0.55, -12, 12);
  }
  box(g, 16.0, 0.68, 0.82, M.vermilion, 0, 9.6, -12, true);
  box(g, 18.2, 0.78, 1.28, M.vermilion, 0, 11.5, -12, true);
  box(g, 19.0, 0.4, 1.4, M.dark, 0, 12.0, -12, false);

  // Crimson & Emerald-Roofed Shrine Pavilion
  box(g, 20, 0.55, 11, M.stone, 0, 0.28, 10, true);
  box(g, 18, 4.8, 9, M.white, 0, 2.95, 10, true);
  for (let px = -8; px <= 8; px += 2.66) cyl(g, 0.22, 0.26, 4.9, M.vermilion, px, 2.95, 5.2, 8);
  const hRoof = curvedRoof(11.6, 3.1, 6.6, M.copperRoof);
  hRoof.position.set(0, 5.4, 10);
  g.add(hRoof);
  box(g, 0.4, 0.4, 13.4, M.goldLeaf, 0, 8.5, 10, false);

  const glow = new THREE.PointLight('#ffcb8a', 2.0, 26);
  glow.position.set(0, 5.0, 2);
  g.add(glow);
}

export function buildLandmarks(scene) {
  // East-West Monument Avenue at z = -34 connecting Kinkaku-ji (NW) and Nijo Castle (NE)
  const ewAve = new THREE.Mesh(new THREE.PlaneGeometry(110, 6.4), tiledMat(stoneDiff, 32, 2, { roughness: 0.72 }));
  ewAve.rotation.x = -Math.PI / 2;
  ewAve.position.set(0, 0.008, -34);
  ewAve.receiveShadow = true;
  scene.add(ewAve);

  buildKinkakuji(scene, -56, -34);
  buildNijoCastle(scene, 58, -34);
  buildWestSanctuary(scene);
  buildHeianShrine(scene, 62);
}
