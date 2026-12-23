import * as THREE from 'three';
import { Controls } from './controls.js';
import { Player } from './player.js';
import { buildGion } from '../worlds/gion/district.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const host=document.getElementById('game');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;host.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#b9d2d6');scene.fog=new THREE.Fog('#b9d2d6',42,105);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,180);
scene.add(new THREE.HemisphereLight('#e8f5ff','#77634d',1.65));const sun=new THREE.DirectionalLight('#ffe1b4',2.1);sun.position.set(-24,38,18);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;scene.add(sun);
const fill=new THREE.DirectionalLight('#b6d9ef',.55);fill.position.set(20,12,-20);scene.add(fill);
buildGion(scene);const player=new Player(scene);const controls=new Controls(camera,renderer.domElement);
// Asset hook: drop a licensed tourist GLB at assets/characters/tourist.glb to replace the prototype avatar.
const loader=new GLTFLoader();loader.load('./assets/characters/tourist.glb',g=>{const old=player.root;scene.remove(old);player.root=g.scene;player.root.position.set(0,0,5);player.root.scale.setScalar(1);scene.add(player.root);player.isExternalModel=true;},undefined,()=>{});
const qualityBtn=document.getElementById('quality');let high=false;qualityBtn.addEventListener('click',()=>{high=!high;renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.8:1.15));sun.shadow.mapSize.set(high?1536:1024,high?1536:1024);sun.shadow.map?.dispose();sun.shadow.needsUpdate=true;qualityBtn.textContent=high?'HD+':'HD'});
document.getElementById('landscape').addEventListener('click',async()=>{try{await document.documentElement.requestFullscreen?.();await screen.orientation?.lock?.('landscape')}catch(e){document.getElementById('rotate-note').style.display='block'}});
let last=performance.now();function frame(now){const dt=Math.min((now-last)/1000,.04);last=now;const input=controls.update(dt);player.update(input,dt);const target=player.root.position.clone().add(new THREE.Vector3(0,1.35,0));const dist=7.6;const cp=Math.cos(input.pitch);const offset=new THREE.Vector3(Math.sin(input.yaw)*dist*cp,2.5-Math.sin(input.pitch)*dist,Math.cos(input.yaw)*dist*cp);camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target);renderer.render(scene,camera);requestAnimationFrame(frame)}requestAnimationFrame(frame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
setTimeout(()=>document.getElementById('loading').classList.add('done'),1200);
