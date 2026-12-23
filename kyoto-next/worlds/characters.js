import * as THREE from 'three';

function makeTex(draw, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const mat = (color, roughness = 0.72, metalness = 0.05) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

function addNameTag(parent, label, y, borderHex = '#ffd27d') {
  const tex = makeTex((ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    ctx.fillStyle = 'rgba(18,22,40,0.86)';
    ctx.beginPath(); ctx.roundRect(10, 88, s - 20, 78, 22); ctx.fill();
    ctx.strokeStyle = borderHex; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#fff5e0'; ctx.font = 'bold 31px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, s / 2, 127);
  }, 256);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.position.set(0, y, 0); sp.scale.set(1.25, 1.25, 1);
  parent.add(sp);
}

const tanjiroHaoriTex = makeTex((ctx, s) => {
  const cell = s / 8;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#2fa872' : '#181a1f';
    ctx.fillRect(x * cell, y * cell, cell, cell);
  }
}, 128);

function makeKimonoTex(baseHex, accentHex) {
  return makeTex((ctx, s) => {
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 36; i++) {
      const x = Math.random() * s, y = Math.random() * s, r = 7 + Math.random() * 8;
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : accentHex;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }, 128);
}

export function buildCharacters(scene) {
  const npcs = [];
  const heroes = [];
  const interactables = [];

  // --- 1. SHIN-CHAN & SHIRO (Welcoming you on Gion Main Street!) ---
  let shinRightArm = null, shinHead = null, shiroTail = null;
  {
    const g = new THREE.Group();
    g.position.set(3.8, 0.02, 2.0);
    g.rotation.y = -0.65;
    scene.add(g);

    const skin = mat('#f6c9a8'), redShirt = mat('#e3322e'), yellow = mat('#f7d031'), white = mat('#fafafa'), black = mat('#16161d');
    for (const s of [-1, 1]) {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.18), yellow); shoe.position.set(s * 0.09, 0.04, 0.03); shoe.castShadow = true; g.add(shoe);
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.1, 8), white); sock.position.set(s * 0.09, 0.11, 0); g.add(sock);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.12, 8), skin); leg.position.set(s * 0.09, 0.21, 0); g.add(leg);
    }
    const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.17, 0.22), yellow); shorts.position.y = 0.34; shorts.castShadow = true; g.add(shorts);
    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.34, 12), redShirt); shirt.position.y = 0.56; shirt.castShadow = true; g.add(shirt);

    const rightArm = new THREE.Group(); rightArm.position.set(0.18, 0.69, 0); g.add(rightArm);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.12, 8), redShirt); sl.position.set(0.04, 0.03, 0); sl.rotation.z = -1.1; rightArm.add(sl);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.20, 8), skin); arm.position.set(0.14, 0.12, 0.03); arm.rotation.z = -0.55; rightArm.add(arm);
    shinRightArm = rightArm;

    const headG = new THREE.Group(); headG.position.set(0, 0.92, 0); g.add(headG); shinHead = headG;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), skin); cranium.scale.set(1.06, 0.96, 1.0); headG.add(cranium);
    for (const s of [-1, 1]) {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), skin); ch.position.set(s * 0.11, -0.06, 0.09); headG.add(ch);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.042, 0.032), black); brow.position.set(s * 0.075, 0.085, 0.19); brow.rotation.z = s * -0.12; headG.add(brow);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), black); eye.position.set(s * 0.072, 0.018, 0.185); headG.add(eye);
    }
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.48), black); hair.position.set(0, 0.035, -0.015); headG.add(hair);
    addNameTag(g, 'SHIN-CHAN', 1.48, '#ffd27d');

    // Shiro the fluffy dog
    const shiro = new THREE.Group(); shiro.position.set(0.62, 0, 0.22); shiro.rotation.y = -0.35; g.add(shiro);
    const sBody = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), white); sBody.scale.set(0.95, 0.9, 1.25); sBody.position.set(0, 0.22, 0); shiro.add(sBody);
    const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), white); sHead.position.set(0, 0.38, 0.14); shiro.add(sHead);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), white); tail.position.set(0, 0.28, -0.22); shiro.add(tail); shiroTail = tail;

    heroes.push({ g, baseY: 0.02, phase: 0.1 });
    const lines = [
      'Shin-chan: "Yo! Welcome to Kyoto! Shiro and I are looking for Chocobi in these walk-in shops! Action BEEEAM!"',
      'Shin-chan: "Walk right through any open doorway to check out the tatami rooms inside!"'
    ];
    let idx = 0;
    interactables.push({ name: 'Shin-chan & Shiro', getPos: () => g.position, pitch: 1.55, rate: 1.12, getLine: () => lines[(idx++) % lines.length] });
  }

  // --- 2. DORAEMON (Outside Ninenzaka Wagashi Shop) ---
  {
    const g = new THREE.Group(); g.position.set(-7.2, 0.02, -4.0); g.rotation.y = Math.PI / 2; scene.add(g);
    const blue = mat('#1f8fe5', 0.45), white = mat('#ffffff', 0.5), red = mat('#e0322b'), gold = mat('#ffd54f', 0.25, 0.85);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), blue); body.position.y = 0.56; body.scale.set(1, 1.1, 0.95); body.castShadow = true; g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 10), white); belly.position.set(0, 0.56, 0.14); g.add(belly);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 16), red); collar.rotation.x = Math.PI / 2; collar.position.y = 0.86; g.add(collar);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), gold); bell.position.set(0, 0.81, 0.31); g.add(bell);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), blue); head.position.y = 1.24; head.castShadow = true; g.add(head);
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), white); face.position.set(0, 1.2, 0.13); g.add(face);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), red); nose.position.set(0, 1.28, 0.46); g.add(nose);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), white); eye.scale.set(0.85, 1.15, 0.6); eye.position.set(s * 0.08, 1.39, 0.41); g.add(eye);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.24, 6, 8), blue); arm.position.set(s * 0.42, 0.72, 0.06); arm.rotation.z = s * -0.6; g.add(arm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), white); hand.position.set(s * 0.54, 0.62, 0.12); g.add(hand);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), white); foot.scale.set(0.9, 0.55, 1.3); foot.position.set(s * 0.18, 0.08, 0.06); g.add(foot);
    }
    addNameTag(g, 'DORAEMON', 1.92, '#4fc3f7');
    heroes.push({ g, baseY: 0.02, phase: 1.2 });
    interactables.push({ name: 'Doraemon', getPos: () => g.position, pitch: 1.35, rate: 1.04, getLine: () => 'Doraemon: "Hello! I used the Anywhere Door to visit Gion! Do they sell Dorayaki inside this Wagashi shop?"' });
  }

  // --- 3. NARUTO UZUMAKI (Outside Ichiraku Kyoto Ramen Bar) ---
  {
    const g = new THREE.Group(); g.position.set(7.2, 0.02, -4.0); g.rotation.y = -Math.PI / 2; scene.add(g);
    const orange = mat('#f57c20', 0.6), blk = mat('#1c1e26'), skin = mat('#f5c8a8'), blond = mat('#ffd63b');
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.68, 8), orange); leg.position.set(s * 0.12, 0.42, 0); leg.castShadow = true; g.add(leg);
    }
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.24), orange); torso.position.y = 1.06; torso.castShadow = true; g.add(torso);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.22, 0.25), blk); chest.position.y = 1.24; g.add(chest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), skin); head.position.y = 1.56; head.castShadow = true; g.add(head);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.198, 0.198, 0.07, 12), mat('#223866')); band.position.y = 1.63; g.add(band);
    for (let i = 0; i < 7; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 6), blond);
      const a = (i / 7) * Math.PI * 2;
      sp.position.set(Math.cos(a) * 0.12, 1.76, Math.sin(a) * 0.12);
      sp.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(sp);
    }
    addNameTag(g, 'NARUTO', 2.22, '#ff9800');
    heroes.push({ g, baseY: 0.02, phase: 2.3 });
    interactables.push({ name: 'Naruto', getPos: () => g.position, pitch: 1.18, rate: 1.14, getLine: () => 'Naruto: "Believe it! This Kyoto Ramen bar smells almost as good as Ichiraku Ramen! Dattebayo!"' });
  }

  // --- 4. TANJIRO KAMADO (At the West Fushimi Inari Torii Entrance) ---
  {
    const g = new THREE.Group(); g.position.set(-13.5, 0.02, 6.0); g.rotation.y = Math.PI / 2; scene.add(g);
    const haoriMat = new THREE.MeshStandardMaterial({ map: tanjiroHaoriTex, roughness: 0.72 });
    const uni = mat('#1f2229'), skin = mat('#f4c7ad'), hairM = mat('#5c1a24');
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 8), uni); leg.position.set(s * 0.12, 0.4, 0); leg.castShadow = true; g.add(leg);
    }
    const coat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.68, 0.28), haoriMat); coat.position.y = 1.06; coat.castShadow = true; g.add(coat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 10), skin); head.position.y = 1.56; head.castShadow = true; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hairM); hair.position.set(0, 1.61, -0.02); g.add(hair);
    addNameTag(g, 'TANJIRO', 2.18, '#4ce09b');
    heroes.push({ g, baseY: 0.02, phase: 3.1 });
    interactables.push({ name: 'Tanjiro', getPos: () => g.position, pitch: 1.04, rate: 1.0, getLine: () => 'Tanjiro: "Walk through the vermilion Torii gates behind me to reach the peaceful Arashiyama Bamboo Forest!"' });
  }

  // --- 5. GOJO SATORU (Admiring Kinkaku-ji Golden Pavilion) ---
  {
    const g = new THREE.Group(); g.position.set(-34.0, 0.02, -34.0); g.rotation.y = Math.PI / 2; scene.add(g);
    const uni = mat('#161a2b', 0.6), skin = mat('#f7d4be'), whiteHair = mat('#f4f7ff');
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.86, 8), uni); leg.position.set(s * 0.13, 0.45, 0); leg.castShadow = true; g.add(leg);
    }
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.66, 0.24), uni); torso.position.y = 1.2; torso.castShadow = true; g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 10), skin); head.position.y = 1.72; head.castShadow = true; g.add(head);
    const blindfold = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.11, 12), mat('#111116')); blindfold.position.y = 1.75; g.add(blindfold);
    for (let i = 0; i < 7; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 6), whiteHair);
      const a = (i / 7) * Math.PI * 2;
      sp.position.set(Math.cos(a) * 0.11, 1.92, Math.sin(a) * 0.11);
      sp.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); g.add(sp);
    }
    addNameTag(g, 'GOJO SATORU', 2.42, '#90caf9');
    heroes.push({ g, baseY: 0.02, phase: 4.0 });
    interactables.push({ name: 'Gojo Satoru', getPos: () => g.position, pitch: 0.90, rate: 0.98, getLine: () => 'Gojo: "Yo! Kinkaku-ji is shining almost as bright as my Six Eyes. Throughout Kyoto and Tokyo, I alone am the honored tourist!"' });
  }

  // --- 6. STROLLING KIMONO & YUKATA KYOTO LOCALS ---
  const npcSpecs = [
    { name: 'Sakura (Gion Maiko)', x: -6.2, z: 0, range: 12, speed: 1.0, base: '#e87ca0', accent: '#ffe4ee', obi: '#e6b84c', parasol: '#d9463e', line: 'Konbanwa! Welcome to Gion. Try walking inside our teahouses and sake shops!' },
    { name: 'Haruka (Kimono)',     x: 6.2,  z: 8, range: 12, speed: 1.1, base: '#2c4c7a', accent: '#9cc7f2', obi: '#e0584a', parasol: null,      line: 'Cross the arched canal bridge to visit Kinkaku-ji to the left and Nijo Castle to the right!' },
    { name: 'Yui (Furisode)',      x: -6.4, z: 16, range: 9, speed: 0.95, base: '#b5384b', accent: '#f7d694', obi: '#f4e3b8', parasol: '#f4b6c8', line: 'Follow the road south to see the giant vermilion gate of Heian Shrine!' }
  ];

  npcSpecs.forEach((cfg, idx) => {
    const g = new THREE.Group();
    const kMat = new THREE.MeshStandardMaterial({ map: makeKimonoTex(cfg.base, cfg.accent), roughness: 0.78 });
    const obiM = mat(cfg.obi, 0.55, 0.15), skinM = mat('#f4c7ad'), hairM = mat('#211d29');
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.31, 0.96, 10), kMat); skirt.position.y = 0.54; skirt.castShadow = true; g.add(skirt);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.48, 10), kMat); torso.position.y = 1.18; g.add(torso);
    const obi = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.21, 0.24, 10), obiM); obi.position.y = 1.03; g.add(obi);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skinM); head.position.y = 1.62; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.195, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM); hair.position.set(0, 1.66, -0.01); g.add(hair);
    const arms = [];
    for (const s of [-1, 1]) {
      const a = new THREE.Group(); a.position.set(s * 0.22, 1.34, 0); g.add(a);
      const sl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.24), kMat); sl.position.set(s * 0.03, -0.2, -0.02); a.add(sl);
      arms.push(a);
    }
    if (cfg.parasol) {
      const pG = new THREE.Group(); pG.position.set(0.04, -0.26, 0.08); pG.rotation.x = -0.22; arms[1].add(pG);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.05, 6), mat('#6b4734')); stick.position.y = 0.46; pG.add(stick);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.22, 12), new THREE.MeshStandardMaterial({ color: cfg.parasol, side: THREE.DoubleSide })); canopy.position.y = 0.96; pG.add(canopy);
      arms[1].rotation.x = -0.45;
    }
    g.position.set(cfg.x, 0, cfg.z); scene.add(g);
    npcs.push({ g, arms, hasParasol: !!cfg.parasol, originZ: cfg.z, range: cfg.range, speed: cfg.speed, phase: idx * 1.4 });
    interactables.push({ name: cfg.name, getPos: () => g.position, pitch: 1.2, rate: 1.0, getLine: () => `${cfg.name}: "${cfg.line}"` });
  });

  return {
    interactables,
    update(elapsed) {
      for (const n of npcs) {
        const t = elapsed * (n.speed / Math.max(2, n.range)) + n.phase;
        n.g.position.z = n.originZ + Math.sin(t) * n.range;
        n.g.rotation.y = Math.cos(t) >= 0 ? 0 : Math.PI;
        const sw = Math.sin(elapsed * 5.2 + n.phase) * 0.24;
        n.arms[0].rotation.x = sw;
        if (!n.hasParasol) n.arms[1].rotation.x = -sw;
      }
      for (const h of heroes) h.g.position.y = h.baseY + Math.abs(Math.sin(elapsed * 2.8 + h.phase)) * 0.04;
      if (shinRightArm) shinRightArm.rotation.z = Math.sin(elapsed * 7.5) * 0.35;
      if (shinHead) shinHead.rotation.z = Math.sin(elapsed * 2.2) * 0.08;
      if (shiroTail) shiroTail.position.x = Math.sin(elapsed * 14) * 0.055;
    }
  };
}
