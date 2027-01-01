import * as THREE from 'three';
import { createGlowTexture, createSignTexture } from './textures.js';
import { createAerialFireworks } from './fireworks.js';
import { createArticulatedHuman } from './humanoid.js';

/**
 * Phase 1 — New Year Thames Riverside Celebration District
 * Located south of the Ice Skating Rink (z > 57.5):
 * - Unlockable velvet-rope Celebration Gate (unlocks when all 20 presents are found)
 * - Thames riverside promenade & Celebration Square
 * - River Thames water with shimmering night reflections
 * - Westminster-inspired Bridge, Big Ben Clock Tower & London Eye Observation Wheel
 * - Animated New Year fireworks & countdown
 */
export function createNewYearDistrict() {
  const group = new THREE.Group();
  group.name = 'new-year-thames-district';

  const glowTex = createGlowTexture(
    'rgba(255, 240, 190, 0.95)',
    'rgba(255, 195, 90, 0.35)',
    'rgba(255, 140, 40, 0.0)'
  );

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#7b8494', roughness: 0.78 });
  const warmStoneMat = new THREE.MeshStandardMaterial({ color: '#c7b89c', roughness: 0.76 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1b222b', roughness: 0.45, metalness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f5ca64',
    roughness: 0.22,
    metalness: 0.85,
    emissive: '#6e470c',
    emissiveIntensity: 0.5,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#edf4fc', roughness: 0.82 });
  const bulbWarm = new THREE.MeshBasicMaterial({ color: '#ffeab0' });

  // 1. Unlockable Celebration Gate at z = 57.4
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 57.4);

  const ropeMat = new THREE.MeshStandardMaterial({ color: '#a81924', roughness: 0.5 });
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.2, 8), ropeMat);
  rope.rotation.z = Math.PI / 2;
  rope.position.y = 0.85;
  gateGroup.add(rope);

  for (const sx of [-3.1, 3.1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.3, 8), goldMat);
    post.position.set(sx, 0.65, 0);
    gateGroup.add(post);
  }
  const gateSignTex = createSignTexture('NEW YEAR THAMES · 20 PRESENTS', '#182b4d', '#fae298', '#d9ad4c');
  const gateSign = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 0.72, 0.14),
    new THREE.MeshStandardMaterial({ map: gateSignTex, emissive: '#2b3e5e', emissiveMap: gateSignTex, emissiveIntensity: 0.65 })
  );
  gateSign.position.set(0, 2.2, 0);
  gateGroup.add(gateSign);
  group.add(gateGroup);

  // 2. Celebration Square & Thames Riverside Promenade (z = 58..76, x = -26..26)
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(52, 0.24, 18), stoneMat);
  plaza.position.set(0, -0.08, 67);
  plaza.receiveShadow = true;
  group.add(plaza);

  // Riverside stone parapet wall along z = 75.8
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(52, 1.05, 0.6), warmStoneMat);
  parapet.position.set(0, 0.52, 75.8);
  parapet.castShadow = true;
  group.add(parapet);
  const parapetSnow = new THREE.Mesh(new THREE.BoxGeometry(52, 0.1, 0.66), snowMat);
  parapetSnow.position.set(0, 1.08, 75.8);
  group.add(parapetSnow);

  // 3. River Thames (z = 76..126)
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 52),
    new THREE.MeshStandardMaterial({
      color: '#0e2240',
      roughness: 0.1,
      metalness: 0.65,
      envMapIntensity: 1.6,
    })
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.45, 102);
  group.add(river);

  // 4. Westminster-inspired Bridge (x = -16, z = 76..120)
  const bridge = new THREE.Group();
  bridge.position.set(-18, 0.4, 96);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.8, 44), stoneMat);
  bridge.add(deck);
  for (const bz of [-14, 0, 14]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 3.4), warmStoneMat);
    pier.position.set(0, -1.6, bz);
    bridge.add(pier);
  }
  for (const bx of [-3.5, 3.5]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, 44), ironMat);
    rail.position.set(bx, 0.85, 0);
    bridge.add(rail);
  }
  group.add(bridge);

  // 5. Big Ben-inspired Elizabeth Clock Tower (east riverside, x = 22, z = 84)
  const bigBen = new THREE.Group();
  bigBen.position.set(22, -0.4, 84);
  const towerShaft = new THREE.Mesh(new THREE.BoxGeometry(5.2, 26, 5.2), warmStoneMat);
  towerShaft.position.y = 13;
  bigBen.add(towerShaft);

  const clockBox = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.4, 5.6), warmStoneMat);
  clockBox.position.y = 26.5;
  bigBen.add(clockBox);

  const clockFaceMat = new THREE.MeshBasicMaterial({ color: '#fff2c4' });
  for (const [fx, fz, ry] of [
    [0, 2.84, 0],
    [0, -2.84, Math.PI],
    [2.84, 0, Math.PI / 2],
    [-2.84, 0, -Math.PI / 2],
  ]) {
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.9, 20), clockFaceMat);
    face.position.set(fx, 26.5, fz);
    face.rotation.y = ry;
    bigBen.add(face);
  }

  const spire = new THREE.Mesh(new THREE.ConeGeometry(3.8, 9.5, 4), ironMat);
  spire.rotation.y = Math.PI / 4;
  spire.position.y = 33.8;
  bigBen.add(spire);
  group.add(bigBen);

  // 6. London Eye-inspired Observation Wheel (x = -2, z = 114)
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(-2, 19, 114);
  const wheelRadius = 17.5;
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(wheelRadius, 0.38, 10, 48), snowMat);
  eyeGroup.add(wheelRim);

  const spokeGeo = new THREE.CylinderGeometry(0.08, 0.08, wheelRadius * 2, 6);
  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(spokeGeo, ironMat);
    spoke.rotation.z = (i / 8) * Math.PI;
    eyeGroup.add(spoke);
  }

  // 16 upright-stabilized passenger capsules + colourful LED lights
  const ledColors = ['#ffe89c', '#ff4d6d', '#4cc9f0', '#ffffff'];
  const capsules = [];
  const podBodyGeo = new THREE.CylinderGeometry(0.85, 0.85, 1.5, 10);
  podBodyGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const capPivot = new THREE.Group();
    capPivot.position.set(Math.cos(a) * wheelRadius, Math.sin(a) * wheelRadius, 0);

    const pod = new THREE.Mesh(
      podBodyGeo,
      new THREE.MeshStandardMaterial({
        color: '#e8f2ff',
        emissive: ledColors[i % ledColors.length],
        emissiveIntensity: 0.55,
        roughness: 0.25,
      })
    );
    capPivot.add(pod);

    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 6, 6),
      new THREE.MeshBasicMaterial({ color: ledColors[i % ledColors.length] })
    );
    led.position.y = 0.95;
    capPivot.add(led);

    eyeGroup.add(capPivot);
    capsules.push(capPivot);
  }
  group.add(eyeGroup);

  // Support A-frame legs
  for (const sx of [-6, 6]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.7, 22, 8), ironMat);
    leg.position.set(-2 + sx * 0.6, 9.5, 114);
    leg.rotation.z = sx > 0 ? 0.25 : -0.25;
    group.add(leg);
  }

  // 6b. Two Illuminated Thames River Cruise Boats gliding along the river
  const boats = [];
  for (let bIdx = 0; bIdx < 2; bIdx++) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.1, 2.5),
      new THREE.MeshStandardMaterial({ color: bIdx === 0 ? '#1b2e4d' : '#7a1c24', roughness: 0.5 })
    );
    boat.add(hull);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1.0, 2.0),
      new THREE.MeshStandardMaterial({ color: '#ffe3a8', emissive: '#ffba52', emissiveIntensity: 1.2 })
    );
    cabin.position.y = 0.95;
    boat.add(cabin);
    boat.position.set(bIdx === 0 ? -35 : 35, 0.15, bIdx === 0 ? 86 : 96);
    group.add(boat);
    boats.push({ mesh: boat, dir: bIdx === 0 ? 1 : -1, speed: 3.4 + bIdx * 1.1 });
  }

  // 7. Festive riverside lamps & exact "HAPPY NEW YEAR" Sign (no "London" text)
  const nySignTex = createSignTexture('HAPPY NEW YEAR', '#1b2e52', '#ffe38f', '#f0c059');
  const nySign = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 1.4, 0.24),
    new THREE.MeshStandardMaterial({ map: nySignTex, emissive: '#3d2c08', emissiveMap: nySignTex, emissiveIntensity: 0.78 })
  );
  nySign.position.set(0, 4.4, 74.8);
  group.add(nySign);

  for (const lx of [-14, -7, 7, 14]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.6, 8), ironMat);
    pole.position.set(lx, 2.3, 74.8);
    group.add(pole);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bulbWarm);
    globe.position.set(lx, 4.75, 74.8);
    group.add(globe);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.position.set(lx, 4.75, 74.8);
    halo.scale.set(2.8, 2.8, 1);
    group.add(halo);
  }

  // 8. Festive Firework Cracker Launcher Stand in Celebration Square (0, 0, 72.5)
  const launcher = new THREE.Group();
  launcher.position.set(0, 0, 72.5);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.9), new THREE.MeshStandardMaterial({ color: '#7a1c24', roughness: 0.7 }));
  crate.position.y = 0.425;
  launcher.add(crate);
  for (const rx of [-0.35, 0, 0.35]) {
    const rocketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 8), goldMat);
    rocketBody.position.set(rx, 1.05, 0);
    launcher.add(rocketBody);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 8), new THREE.MeshStandardMaterial({ color: '#d92638', roughness: 0.4 }));
    tip.position.set(rx, 1.5, 0);
    launcher.add(tip);
  }
  group.add(launcher);

  // 7b. Organised New Year Rally: Stage, Crowd-Control Barriers & Celebrating Crowd
  const stage = new THREE.Group();
  stage.position.set(0, 0.1, 70.5);
  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.8, 4.2), ironMat);
  stageDeck.position.y = 0.4;
  stage.add(stageDeck);

  // DJ Booth + Speakers on stage
  const djDesk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 1.0), goldMat);
  djDesk.position.set(0, 1.3, 0.4);
  stage.add(djDesk);
  for (const sx of [-4.2, 4.2]) {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.9), ironMat);
    spk.position.set(sx, 1.8, 0.2);
    stage.add(spk);
  }
  const dj = createArticulatedHuman({ coatColor: '#244b78', hatColor: '#f5ca64', prop: 'glowstick' });
  dj.root.position.set(0, 0.8, -0.4);
  stage.add(dj.root);
  group.add(stage);

  // Crowd-control barriers framing the celebration square
  const barrierMat = new THREE.MeshStandardMaterial({ color: '#c4cdd9', roughness: 0.4, metalness: 0.7 });
  for (let bx = -16; bx <= 16; bx += 4) {
    if (Math.abs(bx) < 5) continue;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.12), barrierMat);
    bar.position.set(bx, 0.5, 60.5);
    group.add(bar);
  }

  // Organised celebrating crowd (friends, couples, phone-recorders, glowstick wavers)
  const crowdCoatCols = ['#8f2230', '#1f3b6e', '#1b543c', '#7a3359', '#9c6230', '#2b3240'];
  const crowdProps = ['phone', 'glowstick', 'glass', null];
  const crowd = [];
  for (let i = 0; i < 20; i++) {
    const row = Math.floor(i / 7);
    const col = i % 7;
    const cx = (col - 3) * 3.1 + (row % 2) * 0.9 + (Math.random() - 0.5) * 0.5;
    const cz = 63.0 + row * 2.2 + (Math.random() - 0.5) * 0.4;
    const person = createArticulatedHuman({
      coatColor: crowdCoatCols[i % crowdCoatCols.length],
      hatColor: i % 3 === 0 ? '#c42330' : null,
      prop: crowdProps[i % crowdProps.length],
    });
    person.root.position.set(cx, 0.05, cz);
    person.root.rotation.y = Math.atan2(0 - cx, 70.5 - cz);
    group.add(person.root);
    crowd.push({ ...person, phase: i * 0.8 });
  }

  // 9. Spectacular Pooled Aerial Fireworks System
  const aerialFireworks = createAerialFireworks();
  group.add(aerialFireworks.group);

  let unlocked = false;
  let autoShowTimer = 0;

  return {
    group,
    setUnlocked(val) {
      unlocked = val;
      gateGroup.visible = !val;
    },
    isUnlocked() {
      return unlocked;
    },
    isNearFireworks(playerPos) {
      return Math.hypot(playerPos.x - 0, playerPos.z - 72.5) < 3.6;
    },
    launchFireworkShow(waves = 5, audio = null) {
      aerialFireworks.launchShow(waves, audio);
    },
    update(dt, audio = null) {
      // Rotate London Eye smoothly & keep all 16 capsules upright!
      eyeGroup.rotation.z += dt * 0.08;
      for (let i = 0; i < capsules.length; i++) {
        capsules[i].rotation.z = -eyeGroup.rotation.z;
      }

      // Animate DJ & celebrating rally crowd (waving, cheering, dancing!)
      const tNow = performance.now() * 0.001;
      dj.joints.rightArm.rotation.x = -1.2 + Math.sin(tNow * 6) * 0.45;
      for (let i = 0; i < crowd.length; i++) {
        const c = crowd[i];
        c.root.position.y = 0.05 + Math.abs(Math.sin(tNow * 4.5 + c.phase)) * 0.09;
        c.joints.rightArm.rotation.x = -1.4 + Math.sin(tNow * 5.2 + c.phase) * 0.45;
        c.joints.leftArm.rotation.x = -0.9 + Math.cos(tNow * 4.8 + c.phase) * 0.35;
      }

      // Glide illuminated Thames river cruise boats
      for (let i = 0; i < boats.length; i++) {
        const b = boats[i];
        b.mesh.position.x += b.dir * b.speed * dt;
        if (b.mesh.position.x > 65) b.mesh.position.x = -65;
        if (b.mesh.position.x < -65) b.mesh.position.x = 65;
      }

      if (unlocked) {
        autoShowTimer -= dt;
        if (autoShowTimer <= 0) {
          aerialFireworks.launchSingle((Math.random() - 0.5) * 34, 84 + Math.random() * 18, audio);
          autoShowTimer = 1.4 + Math.random() * 1.1;
        }
      }

      aerialFireworks.update(dt, audio);
    },
  };
}
