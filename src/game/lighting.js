import * as THREE from 'three';
import { MOON_DIRECTION } from './sky.js';

/**
 * Sets up atmospheric winter night lighting:
 * - Soft ambient fill
 * - Blue-sky / cool-snow hemisphere bounce
 * - Shadow-casting directional moonlight aligned with the sky moon
 * - Subtle cool rim light for figure-ground separation
 */
export function createLighting(scene) {
  // Exponential mist matching the lower night sky horizon
  scene.fog = new THREE.FogExp2('#172645', 0.0072);

  const ambientLight = new THREE.AmbientLight('#546c9c', 0.46);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight('#86aceb', '#4d3f38', 0.78);
  scene.add(hemiLight);

  const moonLight = new THREE.DirectionalLight('#d8e6ff', 2.15);
  moonLight.position.copy(MOON_DIRECTION).multiplyScalar(78);
  moonLight.castShadow = true;

  moonLight.shadow.mapSize.set(2048, 2048);
  moonLight.shadow.camera.near = 10;
  moonLight.shadow.camera.far = 190;
  const shadowExtent = 46;
  moonLight.shadow.camera.left = -shadowExtent;
  moonLight.shadow.camera.right = shadowExtent;
  moonLight.shadow.camera.top = shadowExtent;
  moonLight.shadow.camera.bottom = -shadowExtent;
  moonLight.shadow.bias = -0.0005;
  moonLight.shadow.normalBias = 0.05;
  scene.add(moonLight);
  scene.add(moonLight.target);

  // Subtle rim light opposite the moon for crisp Victorian architecture separation
  const rimLight = new THREE.DirectionalLight('#7594d4', 0.52);
  rimLight.position.set(42, 24, 48);
  scene.add(rimLight);

  const sunOffset = MOON_DIRECTION.clone().multiplyScalar(78);

  return {
    ambientLight,
    hemiLight,
    moonLight,
    rimLight,
    /**
     * Keeps the moonlight shadow frustum centered around the player
     * so shadows stay crisp wherever they explore.
     */
    followTarget(targetPos) {
      moonLight.target.position.set(targetPos.x, 0, targetPos.z);
      moonLight.position.set(
        targetPos.x + sunOffset.x,
        sunOffset.y,
        targetPos.z + sunOffset.z
      );
    },
  };
}
