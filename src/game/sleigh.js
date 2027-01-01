import * as THREE from 'three';
import {
  getGroundHeight,
  WORLD_BOUNDS,
  resolveBoxCollider,
  resolveCircleCollider,
} from './worldLayout.js';
import { createGlowTexture } from './textures.js';

/**
 * Festive Royal London Sleigh parked along the open South Regent Street boulevard.
 * Players can press E to board and glide smoothly along open streets and the rink plaza
 * while respecting all building, bus, taxi, booth, and stall collisions.
 */
export function createFestiveSleigh() {
  const group = new THREE.Group();
  group.name = 'festive-sleigh';

  // Local front faces +Z (rotate PI to face North down Regent Street initially)
  const redMat = new THREE.MeshStandardMaterial({
    color: '#a81924',
    roughness: 0.28,
    metalness: 0.35,
    envMapIntensity: 1.4,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e8b954',
    roughness: 0.24,
    metalness: 0.85,
  });
  const seatMat = new THREE.MeshStandardMaterial({ color: '#f0e2c8', roughness: 0.85 });
  const lampMat = new THREE.MeshStandardMaterial({
    color: '#ffebb0',
    emissive: '#ffb84d',
    emissiveIntensity: 2.8,
  });

  // Curved gilded runners
  const runnerGeo = new THREE.BoxGeometry(0.12, 0.14, 3.2);
  for (const sx of [-0.72, 0.72]) {
    const runner = new THREE.Mesh(runnerGeo, goldMat);
    runner.position.set(sx, 0.16, 0);
    runner.castShadow = true;
    group.add(runner);

    // Front curled runner tip
    const tip = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 14, Math.PI), goldMat);
    tip.position.set(sx, 0.36, 1.55);
    tip.rotation.y = Math.PI / 2;
    tip.rotation.z = -Math.PI * 0.45;
    group.add(tip);

    // Vertical brass struts
    for (const sz of [-0.9, 0.9]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.48, 6), goldMat);
      strut.position.set(sx, 0.42, sz);
      group.add(strut);
    }
  }

  // Main sleigh body
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 2.7), redMat);
  floor.position.set(0, 0.65, -0.05);
  floor.castShadow = true;
  group.add(floor);

  for (const sx of [-0.72, 0.72]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 2.5), redMat);
    side.position.set(sx, 0.95, -0.05);
    side.castShadow = true;
    group.add(side);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 2.56), goldMat);
    rail.position.set(sx, 1.24, -0.05);
    group.add(rail);
  }

  // Curved front dashboard & rear backrest
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.68, 0.16), redMat);
  dash.position.set(0, 0.98, 1.22);
  dash.rotation.x = -0.25;
  group.add(dash);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.95, 0.16), redMat);
  back.position.set(0, 1.15, -1.25);
  back.rotation.x = 0.22;
  group.add(back);

  // Cream velvet seat bench
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.28, 0.75), seatMat);
  seat.position.set(0, 0.88, -0.2);
  group.add(seat);

  // Festive wrapped gift parcel tucked behind the seat
  const gift = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.44, 0.46),
    new THREE.MeshStandardMaterial({ color: '#1d5e42', roughness: 0.45 })
  );
  gift.position.set(-0.22, 0.98, -0.92);
  gift.rotation.y = 0.2;
  group.add(gift);
  const giftRib = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.46, 0.08), goldMat);
  giftRib.position.copy(gift.position);
  giftRib.rotation.copy(gift.rotation);
  group.add(giftRib);

  // Warm front brass headlamps + glow halo
  const glowTex = createGlowTexture(
    'rgba(255, 240, 190, 0.95)',
    'rgba(255, 190, 88, 0.35)',
    'rgba(255, 130, 35, 0.0)'
  );
  for (const sx of [-0.62, 0.62]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), lampMat);
    lamp.position.set(sx, 1.28, 1.36);
    group.add(lamp);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.set(sx, 1.28, 1.48);
    halo.scale.set(1.6, 1.6, 1);
    group.add(halo);
  }

  // Park cleanly on the wide South Regent Street plaza near the Ice Skating Rink entrance
  group.position.set(3.4, 0.0, 34.0);
  group.rotation.y = Math.PI; // Facing North down Regent Street

  // Sparkle dust trail when gliding
  const trail = [];
  const sparkGeo = new THREE.SphereGeometry(0.06, 5, 5);
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffe694', transparent: true, opacity: 0.85 });

  const velocity = new THREE.Vector3();
  let speed = 0;
  let heading = Math.PI;
  const maxSpeed = 12.5;
  const sleighRadius = 1.25;

  return {
    group,
    position: group.position,
    velocity,

    getRiderSeatWorldPos(targetVec) {
      targetVec.set(0, 0.72, -0.18);
      group.localToWorld(targetVec);
      return targetVec;
    },

    getExitWorldPos(targetVec) {
      targetVec.set(-1.75, 0, -0.1);
      group.localToWorld(targetVec);
      targetVec.y = getGroundHeight(targetVec.x, targetVec.z);
      return targetVec;
    },

    getHeading() {
      return heading;
    },

    isNearPlayer(playerPos) {
      return Math.hypot(playerPos.x - group.position.x, playerPos.z - group.position.z) < 3.4;
    },

    update(dt, input, colliders, riding) {
      if (riding) {
        const move = input.getMoveVector();
        // Smooth intuitive sleigh steering (W/S throttle, A/D smooth turn!)
        const throttle = -move.z;
        const steer = -move.x;

        if (Math.abs(throttle) > 0.05) {
          speed = THREE.MathUtils.lerp(speed, throttle * maxSpeed, 1 - Math.exp(-3.4 * dt));
        } else {
          speed = THREE.MathUtils.lerp(speed, 0, 1 - Math.exp(-2.6 * dt));
        }

        if (Math.abs(steer) > 0.05) {
          const turnScale = Math.abs(speed) > 0.35 ? (speed >= 0 ? 1 : -1) : 1;
          heading += steer * 1.95 * dt * turnScale;
        }

        group.rotation.y = heading;
        const vx = Math.sin(heading) * speed;
        const vz = Math.cos(heading) * speed;
        velocity.set(vx, 0, vz);
        group.position.x += vx * dt;
        group.position.z += vz * dt;

        // Clamp within walkable city bounds
        group.position.x = THREE.MathUtils.clamp(group.position.x, WORLD_BOUNDS.minX + 0.8, WORLD_BOUNDS.maxX - 0.8);
        group.position.z = THREE.MathUtils.clamp(group.position.z, WORLD_BOUNDS.minZ + 1.0, WORLD_BOUNDS.maxZ - 1.0);

        // Collision resolution against buildings, buses, taxis, booths & stalls
        const boxList = colliders.boxes || [];
        for (let i = 0; i < boxList.length; i++) {
          resolveBoxCollider(group.position, sleighRadius, boxList[i]);
        }
        const circleList = colliders.circles || [];
        for (let i = 0; i < circleList.length; i++) {
          resolveCircleCollider(group.position, sleighRadius, circleList[i]);
        }

        group.position.y = THREE.MathUtils.lerp(
          group.position.y,
          getGroundHeight(group.position.x, group.position.z),
          1 - Math.exp(-16 * dt)
        );

        // Spawn golden runner sparkle specks when moving briskly
        if (Math.abs(speed) > 2.0 && Math.random() < 0.65) {
          const m = new THREE.Mesh(sparkGeo, sparkMat.clone());
          m.position.set(
            group.position.x + (Math.random() - 0.5) * 1.4,
            group.position.y + 0.16,
            group.position.z + (Math.random() - 0.5) * 1.4
          );
          group.parent?.add(m);
          trail.push({ mesh: m, age: 0, life: 0.48 });
        }
      } else {
        speed = THREE.MathUtils.lerp(speed, 0, 1 - Math.exp(-5 * dt));
        velocity.set(0, 0, 0);
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        const t = trail[i];
        t.age += dt;
        if (t.age >= t.life) {
          t.mesh.parent?.remove(t.mesh);
          t.mesh.material.dispose();
          trail.splice(i, 1);
          continue;
        }
        t.mesh.position.y += 0.7 * dt;
        t.mesh.material.opacity = (1 - t.age / t.life) * 0.85;
      }
    },
  };
}
