import * as THREE from 'three';

export class Player {
  constructor(scene) {
    this.root = new THREE.Group();
    this.root.position.set(0, 0, 5);
    scene.add(this.root);

    this.walkTime = 0;
    this.speed = 5.8;
    this.isExternalModel = false;
    this.mixer = null;
    this.walkAction = null;
    this.idleAction = null;

    this.buildTouristAvatar();
  }

  buildTouristAvatar() {
    const mat = (c, r = 0.78, m = 0.04) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

    const skin = mat('#f1c7a6', 0.72);
    const shirt = mat('#f6efe6', 0.82);
    const jacket = mat('#d96b52', 0.76);
    const shorts = mat('#364c63', 0.84);
    const shoe = mat('#2e2d38', 0.65);
    const hair = mat('#3a2c28', 0.72);
    const hat = mat('#e8c391', 0.88);
    const hatRibbon = mat('#8d3947', 0.82);
    const bag = mat('#7a4b3a', 0.8);
    const cameraBody = mat('#2a2e38', 0.35, 0.55);
    const lens = mat('#151922', 0.12, 0.8);

    const addShadow = (mesh) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // Torso (layered shirt + open travel jacket)
    const torso = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.52, 6, 12), shirt));
    torso.position.y = 1.16;
    this.root.add(torso);

    for (const s of [-1, 1]) {
      const lapel = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.54, 0.28), jacket));
      lapel.position.set(s * 0.16, 1.15, -0.02);
      this.root.add(lapel);
    }

    // Neck & Head
    const neck = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 0.14, 10), skin));
    neck.position.y = 1.58;
    this.root.add(neck);

    const head = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), skin));
    head.position.y = 1.80;
    this.root.add(head);

    const hairCap = addShadow(new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hair
    ));
    hairCap.position.set(0, 1.85, -0.02);
    this.root.add(hairCap);

    // Straw tourist hat with red ribbon
    const brim = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.41, 0.04, 20), hat));
    brim.position.y = 1.98;
    this.root.add(brim);

    const crown = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.18, 16), hat));
    crown.position.y = 2.08;
    this.root.add(crown);

    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.242, 0.245, 0.045, 16), hatRibbon);
    ribbon.position.y = 2.02;
    this.root.add(ribbon);

    // Travel backpack
    const pack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.50, 0.20), bag));
    pack.position.set(0, 1.20, -0.28);
    this.root.add(pack);

    // Crossbody DSLR camera on chest
    const cam = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.10), cameraBody));
    cam.position.set(0.08, 1.26, 0.29);
    this.root.add(cam);
    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.08, 12), lens);
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0.08, 1.26, 0.36);
    this.root.add(camLens);

    // Articulated Arms (pivoting from shoulder)
    this.arms = [];
    for (const s of [-1, 1]) {
      const armGroup = new THREE.Group();
      armGroup.position.set(s * 0.34, 1.40, 0);
      this.root.add(armGroup);

      const upper = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 5, 8), jacket));
      upper.position.y = -0.18;
      armGroup.add(upper);

      const forearm = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24, 5, 8), skin));
      forearm.position.set(0, -0.44, 0.02);
      armGroup.add(forearm);

      this.arms.push(armGroup);
    }

    // Articulated Legs (pivoting from hip)
    this.legs = [];
    for (const s of [-1, 1]) {
      const legGroup = new THREE.Group();
      legGroup.position.set(s * 0.14, 0.80, 0);
      this.root.add(legGroup);

      const thigh = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.28, 5, 8), shorts));
      thigh.position.y = -0.20;
      legGroup.add(thigh);

      const shin = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 5, 8), skin));
      shin.position.y = -0.50;
      legGroup.add(shin);

      const foot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.30), shoe));
      foot.position.set(0, -0.74, 0.06);
      legGroup.add(foot);

      this.legs.push(legGroup);
    }
  }

  collides(x, z) {
    // Expanded Kyoto monument world bounds
    if (x < -82 || x > 82 || z < -62 || z > 80) return true;

    // Gion Machiya building rows (leave West Torii avenue open around z=6 and North monument avenue open at z=-34)
    if (Math.abs(x) > 7.8 && Math.abs(x) < 15.2) {
      const inSouthRow = z > -17.5 && z < 26.5 && !(x < 0 && z > 2.8 && z < 9.2);
      if (inSouthRow) return true;
    }

    // Canal water banks (allow crossing over the bridge at |x| < 2.8)
    if (z < -18.3 && z > -31.7 && Math.abs(x) > 2.75 && Math.abs(x) < 35) return true;

    // Kinkaku-ji Mirror Pond & Nijo Castle Keep solids
    if (x < -40 && x > -72 && z < -20 && z > -48) return true;
    if (x > 46 && x < 70 && z < -22 && z > -46) return true;

    return false;
  }

  update(input, dt) {
    const moving = Math.hypot(input.x, input.y) > 0.04;
    const angle = input.yaw;
    const forward = new THREE.Vector3(-Math.sin(angle), 0, -Math.cos(angle));
    const right = new THREE.Vector3(Math.cos(angle), 0, -Math.sin(angle));
    const dir = forward.multiplyScalar(input.y).add(right.multiplyScalar(input.x));

    if (moving) {
      dir.normalize();
      const nx = this.root.position.x + dir.x * this.speed * dt;
      const nz = this.root.position.z + dir.z * this.speed * dt;

      if (!this.collides(nx, this.root.position.z)) this.root.position.x = nx;
      if (!this.collides(this.root.position.x, nz)) this.root.position.z = nz;

      // Smooth turn toward movement direction
      const targetRot = Math.atan2(dir.x, dir.z);
      let diff = targetRot - this.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.root.rotation.y += diff * Math.min(1, dt * 12);

      this.walkTime += dt * 10;
    } else {
      this.walkTime *= Math.max(0, 1 - dt * 8);
    }

    // Follow the arched canal bridge height smoothly when crossing z = -18.5 to -31.5
    let targetY = 0;
    if (Math.abs(this.root.position.x) < 3.1 && this.root.position.z < -18.1 && this.root.position.z > -31.9) {
      const t = (this.root.position.z - -31.9) / 13.8;
      targetY = Math.sin(THREE.MathUtils.clamp(t, 0, 1) * Math.PI) * 0.42 + 0.14;
    }
    this.root.position.y = THREE.MathUtils.lerp(this.root.position.y, targetY, Math.min(1, dt * 14));

    if (this.mixer) {
      if (this.walkAction) this.walkAction.timeScale = moving ? 1 : 0.25;
      this.mixer.update(dt);
    } else if (!this.isExternalModel) {
      const swing = moving ? Math.sin(this.walkTime) * 0.58 : 0;
      this.legs[0].rotation.x = swing;
      this.legs[1].rotation.x = -swing;
      this.arms[0].rotation.x = -swing * 0.72;
      this.arms[1].rotation.x = swing * 0.72;
    }
  }
}
