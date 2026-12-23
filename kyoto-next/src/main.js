import * as THREE from 'three';
import { Controls } from './controls.js';
import { Player } from './player.js';
import { buildGion } from '../worlds/gion/district.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loadingEl = document.getElementById('loading');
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

// --- SAFE PROCEDURAL IBL ENVIRONMENT MAP (PMREM) ---
let pmrem = null;
try { pmrem = new THREE.PMREMGenerator(renderer); } catch (e) { pmrem = null; }
let currentEnvTex = null;

function buildSkyEnv(topHex, midHex, lowHex) {
  if (!pmrem) return null;
  try {
    const envScene = new THREE.Scene();
    const geo = new THREE.SphereGeometry(50, 24, 16);
    const pos = geo.attributes.position;
    const cols = [];
    const cTop = new THREE.Color(topHex);
    const cMid = new THREE.Color(midHex);
    const cLow = new THREE.Color(lowHex);

    for (let i = 0; i < pos.count; i++) {
      const t = THREE.MathUtils.clamp((pos.getY(i) / 50 + 0.2) / 1.2, 0, 1);
      const c = t < 0.45
        ? cLow.clone().lerp(cMid, t / 0.45)
        : cMid.clone().lerp(cTop, (t - 0.45) / 0.55);
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    envScene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const rt = pmrem.fromScene(envScene, 0.04);
    geo.dispose();
    return rt.texture;
  } catch (e) {
    return null;
  }
}

// --- GRADIENT ANIME SKY DOME & SUN/MOON DISC ---
const skyGeo = new THREE.SphereGeometry(520, 28, 18);
const skyColors = new Float32Array(skyGeo.attributes.position.count * 3);
skyGeo.setAttribute('color', new THREE.BufferAttribute(skyColors, 3));
const skyDome = new THREE.Mesh(
  skyGeo,
  new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false })
);
scene.add(skyDome);

const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.94, depthWrite: false });
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(14, 32), sunDiscMat);
scene.add(sunDisc);

// --- LIGHTING RIG (PLAYER-FOLLOWING SHADOW FRUSTUM) ---
const hemi = new THREE.HemisphereLight('#ffdbc7', '#3b3d46', 0.85);
scene.add(hemi);

const sun = new THREE.DirectionalLight('#ffab61', 2.95);
sun.position.set(-32, 34, 24);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
const shadowExtent = 34;
sun.shadow.camera.left = -shadowExtent;
sun.shadow.camera.right = shadowExtent;
sun.shadow.camera.top = shadowExtent;
sun.shadow.camera.bottom = -shadowExtent;
sun.shadow.camera.near = 4;
sun.shadow.camera.far = 140;
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.03;
scene.add(sun);
scene.add(sun.target);

const fill = new THREE.DirectionalLight('#86abff', 0.52);
fill.position.set(28, 18, -26);
scene.add(fill);

// --- ATMOSPHERIC TIME-OF-DAY PRESETS ---
const TIME_PRESETS = [
  {
    name: 'Golden Hour', icon: '🌅',
    skyTop: 0x2f4e87, skyMid: 0xd98386, skyLow: 0xffc48e,
    fog: 0xd4a29c, fogDensity: 0.0045,
    hemiSky: 0xffdbc7, hemiGround: 0x3b3d46, hemiInt: 0.85,
    sunColor: 0xffab61, sunInt: 2.95, sunOffset: [-32, 30, 24],
    fillColor: 0x86abff, fillInt: 0.52,
    exposure: 1.08, sunDiscColor: 0xfff0c4, sunPos: [-180, 62, -230]
  },
  {
    name: 'Sakura Noon', icon: '☀️',
    skyTop: 0x3f8ed4, skyMid: 0xb2dcf2, skyLow: 0xfce6dc,
    fog: 0xc5dfee, fogDensity: 0.0036,
    hemiSky: 0xfff6fc, hemiGround: 0x627c68, hemiInt: 1.25,
    sunColor: 0xffeacc, sunInt: 2.5, sunOffset: [-26, 52, 20],
    fillColor: 0xbce0ff, fillInt: 0.58,
    exposure: 1.04, sunDiscColor: 0xfff9ea, sunPos: [-120, 145, -230]
  },
  {
    name: 'Lantern Night', icon: '🏮',
    skyTop: 0x050814, skyMid: 0x0f1833, skyLow: 0x28213e,
    fog: 0x0e1428, fogDensity: 0.0062,
    hemiSky: 0x455ea6, hemiGround: 0x121522, hemiInt: 0.42,
    sunColor: 0x7aa2eb, sunInt: 0.65, sunOffset: [30, 44, -24],
    fillColor: 0xff9848, fillInt: 0.30,
    exposure: 1.15, sunDiscColor: 0xeaf2ff, sunPos: [130, 120, -230]
  }
];

let timeIdx = 0;
const timeBtn = document.getElementById('time-toggle');

function applyTimePreset(idx) {
  const p = TIME_PRESETS[idx];
  const pos = skyGeo.attributes.position;
  const col = skyGeo.attributes.color;
  const cTop = new THREE.Color(p.skyTop);
  const cMid = new THREE.Color(p.skyMid);
  const cLow = new THREE.Color(p.skyLow);

  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) / 520 + 0.06) / 1.06, 0, 1);
    const c = t < 0.42
      ? cLow.clone().lerp(cMid, t / 0.42)
      : cMid.clone().lerp(cTop, (t - 0.42) / 0.58);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;

  scene.background = new THREE.Color(p.fog);
  scene.fog = new THREE.FogExp2(p.fog, p.fogDensity);

  const envTex = buildSkyEnv(p.skyTop, p.skyMid, p.skyLow);
  if (envTex) {
    if (currentEnvTex) currentEnvTex.dispose();
    currentEnvTex = envTex;
    scene.environment = currentEnvTex;
  }

  hemi.color.setHex(p.hemiSky);
  hemi.groundColor.setHex(p.hemiGround);
  hemi.intensity = p.hemiInt;
  sun.color.setHex(p.sunColor);
  sun.intensity = p.sunInt;
  fill.color.setHex(p.fillColor);
  fill.intensity = p.fillInt;
  renderer.toneMappingExposure = p.exposure;

  sunDiscMat.color.setHex(p.sunDiscColor);
  sunDisc.position.set(...p.sunPos);
  sunDisc.lookAt(0, 0, 0);

  if (timeBtn) timeBtn.textContent = p.icon;
}

applyTimePreset(timeIdx);

if (timeBtn) {
  timeBtn.addEventListener('click', () => {
    timeIdx = (timeIdx + 1) % TIME_PRESETS.length;
    applyTimePreset(timeIdx);
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 't') {
    timeIdx = (timeIdx + 1) % TIME_PRESETS.length;
    applyTimePreset(timeIdx);
  }
});

// --- WORLD, PLAYER & CONTROLS ---
try {
  buildGion(scene);
} catch (err) {
  showError('buildGion: ' + err.message);
}

const player = new Player(scene);
const controls = new Controls(camera, renderer.domElement);

// Asset hook: drop a licensed tourist GLB at assets/characters/tourist.glb to replace the prototype avatar.
const loader = new GLTFLoader();
loader.load('./assets/characters/tourist.glb', (g) => {
  const old = player.root;
  scene.remove(old);
  player.root = g.scene;
  player.root.position.set(0, 0, 5);
  player.root.scale.setScalar(1);
  player.root.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
  });
  scene.add(player.root);
  player.isExternalModel = true;
}, undefined, () => {});

// --- QUALITY & LANDSCAPE CONTROLS ---
const qualityBtn = document.getElementById('quality');
let high = false;
qualityBtn.addEventListener('click', () => {
  high = !high;
  renderer.setPixelRatio(Math.min(devicePixelRatio, high ? 1.8 : 1.15));
  sun.shadow.mapSize.set(high ? 2048 : 1024, high ? 2048 : 1024);
  sun.shadow.map?.dispose();
  sun.shadow.needsUpdate = true;
  qualityBtn.textContent = high ? 'HD+' : 'HD';
});

document.getElementById('landscape').addEventListener('click', async () => {
  try {
    await document.documentElement.requestFullscreen?.();
    await screen.orientation?.lock?.('landscape');
  } catch (e) {
    document.getElementById('rotate-note').style.display = 'block';
  }
});

// --- MAIN LOOP ---
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.04);
  last = now;

  const input = controls.update(dt);
  player.update(input, dt);

  const so = TIME_PRESETS[timeIdx].sunOffset;
  sun.position.set(player.root.position.x + so[0], so[1], player.root.position.z + so[2]);
  sun.target.position.copy(player.root.position);

  const target = player.root.position.clone().add(new THREE.Vector3(0, 1.35, 0));
  const dist = 7.6;
  const cp = Math.cos(input.pitch);
  const offset = new THREE.Vector3(
    Math.sin(input.yaw) * dist * cp,
    2.5 - Math.sin(input.pitch) * dist,
    Math.cos(input.yaw) * dist * cp
  );
  camera.position.lerp(target.clone().add(offset), 1 - Math.pow(0.001, dt));
  camera.lookAt(target);

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, high ? 1.8 : 1.5));
});

setTimeout(() => loadingEl?.classList.add('done'), 900);
