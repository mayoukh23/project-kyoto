import * as THREE from 'three';
import { Controls } from './controls.js';
import { Player } from './player.js';
import { buildGion } from '../worlds/gion/district.js';
import { buildLandmarks } from '../worlds/landmarks.js';
import { buildCharacters } from '../worlds/characters.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const loadingEl = document.getElementById('loading');
const roomBadgeEl = document.getElementById('room-badge');
const toastEl = document.getElementById('toast');

function showToast(msg, ms = 3800) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.style.display = 'block';
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toastEl.style.display = 'none'; }, ms);
}

function speakVoice(text, pitch = 1.0, rate = 1.0) {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = pitch; u.rate = rate; u.volume = 0.92;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function showError(msg) {
  if (!loadingEl) return;
  loadingEl.classList.remove('done');
  loadingEl.style.background = '#7a1f2be6';
  loadingEl.style.maxWidth = '90vw';
  loadingEl.style.whiteSpace = 'normal';
  loadingEl.textContent = 'Error: ' + msg;
}
window.addEventListener('error', (e) => showError(e.message || 'Script error'));
window.addEventListener('unhandledrejection', (e) => showError(e.reason?.message || String(e.reason)));

const host = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 650);

// --- HALF-RESOLUTION MOBILE-OPTIMIZED BLOOM COMPOSER ---
let bloomEnabled = true;
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(Math.max(1, Math.floor(innerWidth / 2)), Math.max(1, Math.floor(innerHeight / 2))),
  0.30, 0.55, 0.84
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// --- SAFE PROCEDURAL IBL ENVIRONMENT MAP (PMREM) ---
let pmrem = null;
try { pmrem = new THREE.PMREMGenerator(renderer); } catch (e) { pmrem = null; }
let currentEnvTex = null;

function buildSkyEnv(topHex, midHex, lowHex) {
  if (!pmrem) return null;
  try {
    const envScene = new THREE.Scene();
    const geo = new THREE.SphereGeometry(50, 24, 16);
    const pos = geo.attributes.position, cols = [];
    const cTop = new THREE.Color(topHex), cMid = new THREE.Color(midHex), cLow = new THREE.Color(lowHex);
    for (let i = 0; i < pos.count; i++) {
      const t = THREE.MathUtils.clamp((pos.getY(i) / 50 + 0.2) / 1.2, 0, 1);
      const c = t < 0.45 ? cLow.clone().lerp(cMid, t / 0.45) : cMid.clone().lerp(cTop, (t - 0.45) / 0.55);
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    envScene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const rt = pmrem.fromScene(envScene, 0.04);
    geo.dispose();
    return rt.texture;
  } catch (e) { return null; }
}

const skyGeo = new THREE.SphereGeometry(520, 28, 18);
const skyColors = new Float32Array(skyGeo.attributes.position.count * 3);
skyGeo.setAttribute('color', new THREE.BufferAttribute(skyColors, 3));
scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false })));

const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.94, depthWrite: false });
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(14, 32), sunDiscMat);
scene.add(sunDisc);

const hemi = new THREE.HemisphereLight('#ffdbc7', '#3b3d46', 0.85);
scene.add(hemi);

const sun = new THREE.DirectionalLight('#ffab61', 2.95);
sun.position.set(-32, 34, 24);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
const shadowExtent = 34;
sun.shadow.camera.left = -shadowExtent; sun.shadow.camera.right = shadowExtent;
sun.shadow.camera.top = shadowExtent; sun.shadow.camera.bottom = -shadowExtent;
sun.shadow.camera.near = 4; sun.shadow.camera.far = 140;
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);

const fill = new THREE.DirectionalLight('#86abff', 0.52);
fill.position.set(28, 18, -26);
scene.add(fill);

// --- SAKURA PETALS & FIREFLIES ---
function makeSpriteTex(draw, size = 64) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const petalTex = makeSpriteTex((ctx, s) => {
  ctx.clearRect(0, 0, s, s); ctx.translate(s / 2, s / 2); ctx.rotate(-0.35);
  const g = ctx.createRadialGradient(-4, -6, 2, 0, 0, s * 0.42);
  g.addColorStop(0, '#fff5f9'); g.addColorStop(0.55, '#ffb7d0'); g.addColorStop(1, '#e87ca4');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, s * 0.36);
  ctx.bezierCurveTo(-s * 0.34, s * 0.14, -s * 0.32, -s * 0.28, -s * 0.06, -s * 0.36);
  ctx.lineTo(0, -s * 0.22); ctx.lineTo(s * 0.06, -s * 0.36);
  ctx.bezierCurveTo(s * 0.32, -s * 0.28, s * 0.34, s * 0.14, 0, s * 0.36); ctx.closePath(); ctx.fill();
}, 64);

const fireflyTex = makeSpriteTex((ctx, s) => {
  const g = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,248,215,1)'); g.addColorStop(0.35, 'rgba(255,205,120,0.75)');
  g.addColorStop(0.7, 'rgba(255,155,70,0.18)'); g.addColorStop(1, 'rgba(255,120,50,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
}, 64);

const petalCount = 320, petalPositions = new Float32Array(petalCount * 3);
for (let i = 0; i < petalCount; i++) { petalPositions[i * 3] = -26 + Math.random() * 52; petalPositions[i * 3 + 1] = 0.4 + Math.random() * 12; petalPositions[i * 3 + 2] = -26 + Math.random() * 52; }
const petalGeo = new THREE.BufferGeometry(); petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
scene.add(new THREE.Points(petalGeo, new THREE.PointsMaterial({ map: petalTex, color: 0xffd2e2, size: 0.34, transparent: true, opacity: 0.92, alphaTest: 0.04, depthWrite: false })));

const fireflyCount = 90, fireflyPositions = new Float32Array(fireflyCount * 3);
for (let i = 0; i < fireflyCount; i++) { fireflyPositions[i * 3] = -24 + Math.random() * 48; fireflyPositions[i * 3 + 1] = 0.6 + Math.random() * 4.5; fireflyPositions[i * 3 + 2] = -24 + Math.random() * 48; }
const fireflyGeo = new THREE.BufferGeometry(); fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPositions, 3));
const fireflyMat = new THREE.PointsMaterial({ map: fireflyTex, color: 0xffdf96, size: 0.44, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
scene.add(new THREE.Points(fireflyGeo, fireflyMat));

const TIME_PRESETS = [
  { name: 'Golden Hour', icon: '🌅', skyTop: 0x2f4e87, skyMid: 0xd98386, skyLow: 0xffc48e, fog: 0xd4a29c, fogDensity: 0.0045, hemiSky: 0xffdbc7, hemiGround: 0x3b3d46, hemiInt: 0.85, sunColor: 0xffab61, sunInt: 2.95, sunOffset: [-32, 30, 24], fillColor: 0x86abff, fillInt: 0.52, exposure: 1.08, bloomStrength: 0.30, fireflyOpacity: 0.72, sunDiscColor: 0xfff0c4, sunPos: [-180, 62, -230] },
  { name: 'Sakura Noon', icon: '☀️', skyTop: 0x3f8ed4, skyMid: 0xb2dcf2, skyLow: 0xfce6dc, fog: 0xc5dfee, fogDensity: 0.0036, hemiSky: 0xfff6fc, hemiGround: 0x627c68, hemiInt: 1.25, sunColor: 0xffeacc, sunInt: 2.5, sunOffset: [-26, 52, 20], fillColor: 0xbce0ff, fillInt: 0.58, exposure: 1.04, bloomStrength: 0.16, fireflyOpacity: 0.25, sunDiscColor: 0xfff9ea, sunPos: [-120, 145, -230] },
  { name: 'Lantern Night', icon: '🏮', skyTop: 0x050814, skyMid: 0x0f1833, skyLow: 0x28213e, fog: 0x0e1428, fogDensity: 0.0062, hemiSky: 0x455ea6, hemiGround: 0x121522, hemiInt: 0.42, sunColor: 0x7aa2eb, sunInt: 0.65, sunOffset: [30, 44, -24], fillColor: 0xff9848, fillInt: 0.30, exposure: 1.15, bloomStrength: 0.46, fireflyOpacity: 0.95, sunDiscColor: 0xeaf2ff, sunPos: [130, 120, -230] }
];

let timeIdx = 0;
const timeBtn = document.getElementById('time-toggle');
function applyTimePreset(idx) {
  const p = TIME_PRESETS[idx];
  const pos = skyGeo.attributes.position, col = skyGeo.attributes.color;
  const cTop = new THREE.Color(p.skyTop), cMid = new THREE.Color(p.skyMid), cLow = new THREE.Color(p.skyLow);
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) / 520 + 0.06) / 1.06, 0, 1);
    const c = t < 0.42 ? cLow.clone().lerp(cMid, t / 0.42) : cMid.clone().lerp(cTop, (t - 0.42) / 0.58);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
  scene.background = new THREE.Color(p.fog);
  scene.fog = new THREE.FogExp2(p.fog, p.fogDensity);
  const envTex = buildSkyEnv(p.skyTop, p.skyMid, p.skyLow);
  if (envTex) { if (currentEnvTex) currentEnvTex.dispose(); currentEnvTex = envTex; scene.environment = currentEnvTex; }
  hemi.color.setHex(p.hemiSky); hemi.groundColor.setHex(p.hemiGround); hemi.intensity = p.hemiInt;
  sun.color.setHex(p.sunColor); sun.intensity = p.sunInt;
  fill.color.setHex(p.fillColor); fill.intensity = p.fillInt;
  renderer.toneMappingExposure = p.exposure;
  bloomPass.strength = p.bloomStrength;
  fireflyMat.opacity = p.fireflyOpacity;
  sunDiscMat.color.setHex(p.sunDiscColor); sunDisc.position.set(...p.sunPos); sunDisc.lookAt(0, 0, 0);
  if (timeBtn) timeBtn.textContent = p.icon;
}
applyTimePreset(timeIdx);

// --- BUILD WORLD, MONUMENTS & VOICED ANIME CAST ---
let worldData = { colliders: [], interiorZones: [] };
let charSystem = { interactables: [], update: () => {} };
try {
  worldData = buildGion(scene) || worldData;
  buildLandmarks(scene);
  charSystem = buildCharacters(scene);
} catch (err) {
  showError('World build: ' + err.message);
}

const player = new Player(scene, worldData);
const controls = new Controls(camera, renderer.domElement);

// Interaction: talk to Shin-chan, Doraemon, Naruto, Tanjiro, Gojo & Kimono NPCs
function interact() {
  let best = null, bestDist = 1e9;
  for (const ch of charSystem.interactables) {
    const d = player.root.position.distanceTo(ch.getPos());
    if (d < bestDist) { bestDist = d; best = ch; }
  }
  if (best && bestDist < 6.0) {
    const line = best.getLine();
    showToast(line, 4200);
    speakVoice(line, best.pitch || 1.0, best.rate || 1.0);
  } else {
    showToast('Walk closer to Shin-chan, Doraemon, Naruto, Tanjiro, Gojo, or a Kimono local and tap VISIT!');
  }
}

document.getElementById('visit-btn')?.addEventListener('click', interact);
if (timeBtn) timeBtn.addEventListener('click', () => { timeIdx = (timeIdx + 1) % TIME_PRESETS.length; applyTimePreset(timeIdx); });
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 't') { timeIdx = (timeIdx + 1) % TIME_PRESETS.length; applyTimePreset(timeIdx); }
  else if (k === 'e') interact();
  else if (k === 'b') bloomEnabled = !bloomEnabled;
});

const loader = new GLTFLoader();
loader.load('./assets/characters/tourist.glb', (g) => {
  const old = player.root; scene.remove(old);
  player.root = g.scene; player.root.position.set(0, 0, 5); player.root.scale.setScalar(1);
  player.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(player.root); player.isExternalModel = true;
}, undefined, () => {});

const qualityBtn = document.getElementById('quality');
let high = false;
qualityBtn.addEventListener('click', () => {
  high = !high; bloomEnabled = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio, high ? 1.8 : 1.25));
  sun.shadow.mapSize.set(high ? 2048 : 1024, high ? 2048 : 1024);
  sun.shadow.map?.dispose(); sun.shadow.needsUpdate = true;
  composer.setSize(innerWidth, innerHeight);
  bloomPass.setSize(Math.max(1, Math.floor(innerWidth / 2)), Math.max(1, Math.floor(innerHeight / 2)));
  qualityBtn.textContent = high ? 'HD+' : 'HD';
});

document.getElementById('landscape').addEventListener('click', async () => {
  try { await document.documentElement.requestFullscreen?.(); await screen.orientation?.lock?.('landscape'); }
  catch (e) { document.getElementById('rotate-note').style.display = 'block'; }
});

// --- MAIN LOOP ---
let last = performance.now(), elapsed = 0, currentCamDist = 7.4;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.04);
  last = now; elapsed += dt;

  const input = controls.update(dt);
  player.update(input, dt);
  charSystem.update(elapsed);

  const px = player.root.position.x, pz = player.root.position.z;
  const so = TIME_PRESETS[timeIdx].sunOffset;
  sun.position.set(px + so[0], so[1], pz + so[2]);
  sun.target.position.copy(player.root.position);

  // Room badge & smooth indoor camera zoom
  const room = player.currentRoom;
  if (roomBadgeEl) {
    if (room) { roomBadgeEl.textContent = room.name; roomBadgeEl.style.display = 'block'; }
    else { roomBadgeEl.style.display = 'none'; }
  }

  const pArr = petalGeo.attributes.position.array;
  for (let i = 0; i < petalCount; i++) {
    const j = i * 3;
    pArr[j + 1] -= dt * (0.52 + (i % 7) * 0.08);
    pArr[j] += Math.sin(elapsed * 0.9 + i) * dt * 0.22;
    if (pArr[j + 1] < 0.1) { pArr[j] = px - 24 + Math.random() * 48; pArr[j + 1] = 8.5 + Math.random() * 4.5; pArr[j + 2] = pz - 24 + Math.random() * 48; }
  }
  petalGeo.attributes.position.needsUpdate = true;

  const fArr = fireflyGeo.attributes.position.array;
  for (let i = 0; i < fireflyCount; i++) {
    const j = i * 3;
    fArr[j + 1] += Math.sin(elapsed * 1.5 + i) * dt * 0.22;
    fArr[j] += Math.cos(elapsed * 0.8 + i * 0.6) * dt * 0.14;
    if (Math.hypot(fArr[j] - px, fArr[j + 2] - pz) > 30) { fArr[j] = px - 22 + Math.random() * 44; fArr[j + 2] = pz - 22 + Math.random() * 44; }
  }
  fireflyGeo.attributes.position.needsUpdate = true;

  const targetDist = room ? 2.9 : 7.4;
  currentCamDist = THREE.MathUtils.lerp(currentCamDist, targetDist, Math.min(1, dt * 7));
  const target = player.root.position.clone().add(new THREE.Vector3(0, 1.35, 0));
  const cp = Math.cos(input.pitch);
  const offset = new THREE.Vector3(
    Math.sin(input.yaw) * currentCamDist * cp,
    (room ? 1.45 : 2.4) - Math.sin(input.pitch) * currentCamDist,
    Math.cos(input.yaw) * currentCamDist * cp
  );
  const desired = target.clone().add(offset);
  if (room) desired.y = Math.min(desired.y, room.ceilY);
  camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
  camera.lookAt(target);

  if (bloomEnabled) composer.render();
  else renderer.render(scene, camera);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, high ? 1.8 : 1.5));
  composer.setSize(innerWidth, innerHeight);
  bloomPass.setSize(Math.max(1, Math.floor(innerWidth / 2)), Math.max(1, Math.floor(innerHeight / 2)));
});

setTimeout(() => loadingEl?.classList.add('done'), 900);
