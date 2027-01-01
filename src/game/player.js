import * as THREE from 'three';
import {
  getGroundHeight,
  WORLD_BOUNDS,
  resolveBoxCollider,
  resolveCircleCollider,
  isOnIceRink,
} from './worldLayout.js';

function normalizeAngleDiff(current, target) {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Stylized third-person winter traveler placeholder:
 * burgundy London wool coat, cream knit scarf, navy bobble beanie,
 * boots, mittens, and a glowing handheld brass lantern.
 * Built facing local +Z so rotation.y = Math.atan2(vx, vz) aligns smoothly.
 */
export function createPlayer() {
  const group = new THREE.Group();
  group.name = 'player';

  const body = new THREE.Group();
  group.add(body);

  const materials = {
    coat: new THREE.MeshStandardMaterial({
      color: '#912230',
      roughness: 0.78,
      metalness: 0.04,
    }),
    coatTrim: new THREE.MeshStandardMaterial({
      color: '#efe7dc',
      roughness: 0.9,
      metalness: 0.02,
    }),
    scarf: new THREE.MeshStandardMaterial({
      color: '#e8d7bd',
      roughness: 0.92,
      metalness: 0.02,
    }),
    skin: new THREE.MeshStandardMaterial({
      color: '#f2ccb2',
      roughness: 0.65,
      metalness: 0.02,
    }),
    hat: new THREE.MeshStandardMaterial({
      color: '#1e2c4a',
      roughness: 0.88,
      metalness: 0.04,
    }),
    boots: new THREE.MeshStandardMaterial({
      color: '#3b261c',
      roughness: 0.75,
      metalness: 0.08,
    }),
    mittens: new THREE.MeshStandardMaterial({
      color: '#262b38',
      roughness: 0.85,
      metalness: 0.05,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: '#d4a64a',
      roughness: 0.3,
      metalness: 0.82,
    }),
    lanternGlass: new THREE.MeshStandardMaterial({
      color: '#ffe49e',
      emissive: '#ffaa3d',
      emissiveIntensity: 3.0,
      roughness: 0.15,
    }),
  };

  // Helper to enable shadows cleanly
  const addPart = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // Boots & legs (pivoted at hip height for stride swing)
  const legGeo = new THREE.CylinderGeometry(0.095, 0.085, 0.48, 10);
  const bootGeo = new THREE.BoxGeometry(0.18, 0.14, 0.28);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.52, 0);
  addPart(leftLeg, legGeo, materials.boots, 0, -0.22, 0);
  addPart(leftLeg, bootGeo, materials.boots, 0, -0.44, 0.045);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.52, 0);
  addPart(rightLeg, legGeo, materials.boots, 0, -0.22, 0);
  addPart(rightLeg, bootGeo, materials.boots, 0, -0.44, 0.045);
  body.add(rightLeg);

  // Flared winter coat skirt + torso
  addPart(body, new THREE.CylinderGeometry(0.24, 0.42, 0.72, 14), materials.coat, 0, 0.68, 0);
  addPart(body, new THREE.TorusGeometry(0.41, 0.055, 8, 18), materials.coatTrim, 0, 0.34, 0).rotation.x = Math.PI / 2;
  addPart(body, new THREE.CylinderGeometry(0.26, 0.25, 0.46, 14), materials.coat, 0, 1.08, 0);

  // Brass buttons along front (+Z)
  const buttonGeo = new THREE.SphereGeometry(0.032, 8, 8);
  for (let i = 0; i < 3; i++) {
    addPart(body, buttonGeo, materials.brass, 0, 0.78 + i * 0.17, 0.27 - i * 0.015);
  }

  // Cozy knit scarf + trailing tails behind (-Z)
  const scarfCollar = addPart(
    body,
    new THREE.TorusGeometry(0.22, 0.075, 10, 18),
    materials.scarf,
    0,
    1.31,
    0
  );
  scarfCollar.rotation.x = Math.PI / 2;

  const scarfTailPivot = new THREE.Group();
  scarfTailPivot.position.set(-0.08, 1.29, -0.18);
  addPart(scarfTailPivot, new THREE.BoxGeometry(0.13, 0.44, 0.055), materials.scarf, 0, -0.2, -0.05).rotation.x = 0.22;
  addPart(scarfTailPivot, new THREE.BoxGeometry(0.1, 0.34, 0.05), materials.scarf, 0.13, -0.16, -0.04).rotation.set(0.18, 0, 0.18);
  body.add(scarfTailPivot);

  // Arms
  const armGeo = new THREE.CylinderGeometry(0.08, 0.075, 0.46, 10);
  const mittenGeo = new THREE.SphereGeometry(0.085, 10, 8);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.31, 1.18, 0);
  leftArm.rotation.z = -0.18;
  addPart(leftArm, armGeo, materials.coat, 0, -0.2, 0);
  addPart(leftArm, mittenGeo, materials.mittens, 0, -0.45, 0.01);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.31, 1.18, 0);
  rightArm.rotation.set(-0.42, 0, 0.18);
  addPart(rightArm, armGeo, materials.coat, 0, -0.2, 0);
  addPart(rightArm, mittenGeo, materials.mittens, 0, -0.45, 0.01);

  // Vintage handheld brass lantern in right hand
  const lantern = new THREE.Group();
  lantern.position.set(0.03, -0.66, 0.08);
  addPart(lantern, new THREE.CylinderGeometry(0.075, 0.095, 0.045, 8), materials.brass, 0, 0.14, 0);
  const lanternCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.15, 8),
    materials.lanternGlass
  );
  lanternCore.position.y = 0.045;
  lantern.add(lanternCore);
  addPart(lantern, new THREE.CylinderGeometry(0.09, 0.085, 0.04, 8), materials.brass, 0, -0.05, 0);

  const lanternLight = new THREE.PointLight('#ffb85c', 9.5, 13, 1.5);
  lanternLight.position.set(0, 0.05, 0);
  lantern.add(lanternLight);
  rightArm.add(lantern);
  body.add(rightArm);

  // Head + rosy face hint
  addPart(body, new THREE.SphereGeometry(0.24, 16, 14), materials.skin, 0, 1.56, 0);

  // Subtle eyes on +Z so orientation is clear when facing camera
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1d26', roughness: 0.35 });
  const eyeGeo = new THREE.SphereGeometry(0.025, 8, 8);
  addPart(body, eyeGeo, eyeMat, -0.075, 1.58, 0.215);
  addPart(body, eyeGeo, eyeMat, 0.075, 1.58, 0.215);

  // Navy knit beanie + cream brim + fluffy pom-pom
  const hatDome = addPart(
    body,
    new THREE.SphereGeometry(0.255, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    materials.hat,
    0,
    1.59,
    -0.01
  );
  hatDome.rotation.x = -0.14;
  const hatBrim = addPart(
    body,
    new THREE.TorusGeometry(0.24, 0.055, 8, 18),
    materials.coatTrim,
    0,
    1.62,
    -0.01
  );
  hatBrim.rotation.x = Math.PI / 2 - 0.14;
  addPart(body, new THREE.SphereGeometry(0.085, 10, 10), materials.coatTrim, 0, 1.88, -0.08);

  // Initial spawn on Regent Street looking North (-Z) under the Christmas lights
  group.rotation.y = Math.PI;
  const spawnX = 0;
  const spawnZ = 16;
  group.position.set(spawnX, getGroundHeight(spawnX, spawnZ), spawnZ);

  // Movement state
  const velocity = new THREE.Vector3();
  const maxSpeed = 7.4;
  const acceleration = 20.0;
  const damping = 13.0;
  const playerRadius = 0.48;
  let walkPhase = 0;
  let jumpVy = 0;
  let jumpOffset = 0;

  return {
    group,
    velocity,
    position: group.position,

    jump() {
      if (jumpOffset <= 0.02) {
        jumpVy = 6.2;
      }
    },

    resetPosition() {
      group.rotation.y = Math.PI;
      group.position.set(spawnX, getGroundHeight(spawnX, spawnZ), spawnZ);
      velocity.set(0, 0, 0);
      jumpVy = 0;
      jumpOffset = 0;
    },

    /**
     * Dynamically updates the player's visible winter outfit colors
     * when purchasing or equipping items from Covent Garden stalls!
     */
    applyOutfit(outfit) {
      if (outfit.coatColor) materials.coat.color.set(outfit.coatColor);
      if (outfit.scarfColor) materials.scarf.color.set(outfit.scarfColor);
      if (outfit.hatColor) materials.hat.color.set(outfit.hatColor);
      if (outfit.trimColor) materials.coatTrim.color.set(outfit.trimColor);
    },

    update(dt, input, colliders, time, options = {}) {
      const { inSleigh = false, onIceCallback = null, newYearUnlocked = false } = options;
      if (inSleigh) {
        // Seated gently while riding the festive sleigh
        leftLeg.rotation.x = -1.1;
        rightLeg.rotation.x = -1.1;
        leftArm.rotation.x = -0.5;
        rightArm.rotation.x = -0.5;
        body.position.y = 0;
        velocity.set(0, 0, 0);
        return false;
      }

      const move = input.getMoveVector();
      const onIce = isOnIceRink(group.position.x, group.position.z);
      const effectiveMax = onIce ? 9.4 : maxSpeed;
      const targetVx = move.x * effectiveMax;
      const targetVz = move.z * effectiveMax;
      // Smooth low-friction gliding on the outdoor ice skating rink!
      const rate = onIce
        ? move.isMoving
          ? 3.8
          : 1.55
        : move.isMoving
          ? acceleration
          : damping;
      const blend = 1 - Math.exp(-rate * dt);

      velocity.x = THREE.MathUtils.lerp(velocity.x, targetVx, blend);
      velocity.z = THREE.MathUtils.lerp(velocity.z, targetVz, blend);

      group.position.x += velocity.x * dt;
      group.position.z += velocity.z * dt;

      // Keep player inside the walkable London city district (or pub interior)
      if (group.position.x < -34) {
        group.position.x = THREE.MathUtils.clamp(group.position.x, -55.0, -40.8);
        group.position.z = THREE.MathUtils.clamp(group.position.z, 35.8, 48.2);
      } else {
        const minX =
          newYearUnlocked && group.position.z > 57.5
            ? WORLD_BOUNDS.newYearMinX
            : group.position.z > 35.5
              ? -19.2
              : WORLD_BOUNDS.minX;
        const maxX = newYearUnlocked && group.position.z > 57.5 ? WORLD_BOUNDS.newYearMaxX : WORLD_BOUNDS.maxX;
        const maxZ = newYearUnlocked ? WORLD_BOUNDS.newYearMaxZ : WORLD_BOUNDS.maxZ;
        group.position.x = THREE.MathUtils.clamp(group.position.x, minX, maxX);
        group.position.z = THREE.MathUtils.clamp(group.position.z, WORLD_BOUNDS.minZ, maxZ);
      }

      // Smooth collision push-out against buildings, buses, taxis, booths, stalls, lamps & tree
      const boxList = colliders.boxes || [];
      for (let i = 0; i < boxList.length; i++) {
        resolveBoxCollider(group.position, playerRadius, boxList[i]);
      }
      const circleList = colliders.circles || [];
      for (let i = 0; i < circleList.length; i++) {
        resolveCircleCollider(group.position, playerRadius, circleList[i]);
      }

      // Keep feet flush on ground + smooth jump arc
      if (jumpOffset > 0 || jumpVy > 0) {
        jumpVy -= 18.0 * dt;
        jumpOffset = Math.max(0, jumpOffset + jumpVy * dt);
        if (jumpOffset === 0) jumpVy = 0;
      }
      const targetY = (onIce ? 0.08 : getGroundHeight(group.position.x, group.position.z)) + jumpOffset;
      group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, 1 - Math.exp(-18 * dt));

      // Smoothly turn to face movement direction
      const speed = Math.hypot(velocity.x, velocity.z);
      const speedRatio = THREE.MathUtils.clamp(speed / effectiveMax, 0, 1);

      if (onIce && onIceCallback) {
        onIceCallback(group.position, speedRatio);
      }

      if (speed > 0.15) {
        const targetAngle = Math.atan2(velocity.x, velocity.z);
        const diff = normalizeAngleDiff(group.rotation.y, targetAngle);
        group.rotation.y += diff * (1 - Math.exp((onIce ? -6.5 : -12) * dt));
      }

      // Procedural walk / ice-glide animation + subtle idle breathing
      if (speed > 0.15) {
        walkPhase += dt * (onIce ? 2.6 : 4.5 + speedRatio * 6.5);
        const stride = Math.sin(walkPhase) * speedRatio * (onIce ? 0.35 : 1.0);
        leftLeg.rotation.x = stride * 0.55;
        rightLeg.rotation.x = -stride * 0.55;
        leftArm.rotation.x = -stride * 0.48;
        rightArm.rotation.x = -0.42 + stride * 0.16;
        body.position.y = onIce ? 0.03 : Math.abs(Math.sin(walkPhase)) * 0.075 * speedRatio;
        scarfTailPivot.rotation.x = 0.25 + speedRatio * 0.55 + Math.sin(time * 9) * 0.1;
        scarfTailPivot.rotation.z = Math.sin(time * 6) * 0.08 * speedRatio;
      } else {
        const idleBlend = 1 - Math.exp(-10 * dt);
        leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, idleBlend);
        rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, idleBlend);
        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, idleBlend);
        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -0.42, idleBlend);
        body.position.y = THREE.MathUtils.lerp(
          body.position.y,
          Math.sin(time * 2.1) * 0.018,
          idleBlend
        );
        scarfTailPivot.rotation.x = THREE.MathUtils.lerp(
          scarfTailPivot.rotation.x,
          0.08 + Math.sin(time * 1.8) * 0.04,
          idleBlend
        );
        scarfTailPivot.rotation.z = THREE.MathUtils.lerp(
          scarfTailPivot.rotation.z,
          Math.sin(time * 1.3) * 0.03,
          idleBlend
        );
      }

      // Cozy gentle lantern flicker
      lanternLight.intensity = 9.2 + Math.sin(time * 7.2) * 0.55 + Math.cos(time * 13.1) * 0.25;
      lantern.rotation.z = Math.sin(walkPhase * 0.5) * 0.12 * speedRatio + Math.sin(time * 1.8) * 0.025;
      return onIce;
    },
  };
}
