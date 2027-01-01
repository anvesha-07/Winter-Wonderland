import * as THREE from 'three';

/**
 * Generates a lightweight procedural night-London environment map via PMREMGenerator.
 * Gives wet road puddles, black London taxis, brass lanterns, ornaments, and shop glass
 * gorgeous warm-vs-cool reflections at virtually zero per-frame GPU cost.
 */
export function createCityEnvironmentMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0c1933');

  // Cool indigo sky dome glow
  const skyBand = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.MeshBasicMaterial({ color: '#1b315c', side: THREE.BackSide })
  );
  envScene.add(skyBand);

  // Bright moon spot
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(1.8, 12, 12),
    new THREE.MeshBasicMaterial({ color: '#e6eeff' })
  );
  moonDisc.position.set(-4, 6, -12);
  envScene.add(moonDisc);

  // Warm golden streetlamps & shopfront light bands on both sides
  const warmMat = new THREE.MeshBasicMaterial({ color: '#ffcb74' });
  const amberMat = new THREE.MeshBasicMaterial({ color: '#ff9d42' });
  const redMat = new THREE.MeshBasicMaterial({ color: '#ff4248' });

  for (let i = -3; i <= 3; i++) {
    const z = i * 4.5;
    const lampL = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), warmMat);
    lampL.position.set(-7.5, 1.2, z);
    envScene.add(lampL);

    const lampR = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), warmMat);
    lampR.position.set(7.5, 1.2, z);
    envScene.add(lampR);

    // Overhead golden angel arches reflection
    const arch = new THREE.Mesh(new THREE.BoxGeometry(8, 0.35, 0.35), amberMat);
    arch.position.set(0, 5.2, z);
    envScene.add(arch);
  }

  // Subtle red accents (bus / telephone booths)
  const redSpot = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), redMat);
  redSpot.position.set(6, 0.5, -3);
  envScene.add(redSpot);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();

  return envRT.texture;
}
