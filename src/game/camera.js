import * as THREE from 'three';
import { getGroundHeight } from './worldLayout.js';

/**
 * Smooth third-person follow camera with frame-rate-independent damping
 * and subtle directional look-ahead for a cinematic feel.
 */
export function createFollowCamera(aspect) {
  const camera = new THREE.PerspectiveCamera(54, aspect, 0.1, 450);

  const followOffset = new THREE.Vector3(0, 3.8, 9.8);
  const lookOffset = new THREE.Vector3(0, 3.2, -9.5);
  const desiredPosition = new THREE.Vector3();
  const desiredLookAt = new THREE.Vector3();
  const currentLookAt = new THREE.Vector3(0, 3.2, -9.5);

  let yawOffset = 0;
  let pitchOffset = 0;

  return {
    camera,

    /**
     * Instantly snaps the camera to its starting composition behind the player.
     */
    snapTo(player) {
      desiredPosition.copy(player.position).add(followOffset);
      desiredLookAt.copy(player.position).add(lookOffset);
      camera.position.copy(desiredPosition);
      currentLookAt.copy(desiredLookAt);
      camera.lookAt(currentLookAt);
    },

    orbitBy(dx, dy) {
      yawOffset -= dx * 0.0045;
      pitchOffset = THREE.MathUtils.clamp(pitchOffset + dy * 0.003, -0.35, 0.55);
    },

    resetOrbit() {
      yawOffset = 0;
      pitchOffset = 0;
    },

    update(dt, player) {
      // Gentle look-ahead along movement direction (safe if target has no velocity)
      const vx = player.velocity ? player.velocity.x : 0;
      const vz = player.velocity ? player.velocity.z : 0;
      const leadX = vx * 0.35;
      const leadZ = vz * 0.3;

      const sinY = Math.sin(yawOffset);
      const cosY = Math.cos(yawOffset);
      const ox = followOffset.x * cosY + followOffset.z * sinY;
      const oz = -followOffset.x * sinY + followOffset.z * cosY;

      const insidePub = player.position.x < -34;
      const effFollowY = insidePub ? 2.6 : followOffset.y + pitchOffset * 4.5;
      const effFollowZ = insidePub ? 5.2 : followOffset.z;
      const effOx = insidePub ? 0 : ox;
      const effOz = insidePub ? effFollowZ : oz;

      desiredPosition.set(
        player.position.x + effOx + leadX * 0.35,
        player.position.y + effFollowY,
        player.position.z + effOz + leadZ * 0.25
      );

      // Keep camera cleanly above curbs and sidewalks
      const minCamY = getGroundHeight(desiredPosition.x, desiredPosition.z) + 1.9;
      if (desiredPosition.y < minCamY) {
        desiredPosition.y = minCamY;
      }

      // Keep camera inside Covent Garden south edge, or inside Pub bounds, or along Regent Street
      if (insidePub) {
        desiredPosition.x = THREE.MathUtils.clamp(desiredPosition.x, -56.5, -39.5);
        desiredPosition.z = THREE.MathUtils.clamp(desiredPosition.z, 35.5, 48.8);
      } else if (desiredPosition.x > 13.5) {
        desiredPosition.z = Math.min(desiredPosition.z, 10.8);
        desiredPosition.x = Math.min(desiredPosition.x, 43.2);
      } else if (desiredPosition.z < 58 && player.position.x > -14) {
        desiredPosition.x = THREE.MathUtils.clamp(desiredPosition.x, -11.6, 11.6);
      }

      const lx = lookOffset.x * cosY + lookOffset.z * sinY;
      const lz = -lookOffset.x * sinY + lookOffset.z * cosY;

      desiredLookAt.set(
        player.position.x + lx + leadX * 0.55,
        player.position.y + lookOffset.y,
        player.position.z + lz + leadZ * 0.45
      );

      const posBlend = 1 - Math.exp(-5.0 * dt);
      const lookBlend = 1 - Math.exp(-7.5 * dt);

      camera.position.lerp(desiredPosition, posBlend);
      currentLookAt.lerp(desiredLookAt, lookBlend);
      camera.lookAt(currentLookAt);
    },

    resize(width, height) {
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
    },
  };
}
