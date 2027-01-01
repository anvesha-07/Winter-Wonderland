import * as THREE from 'three';
import { getGroundHeight } from './ground.js';

/**
 * Shared materials for efficient, cohesive stylized trees.
 */
function createTreeMaterials() {
  return {
    trunk: new THREE.MeshStandardMaterial({
      color: '#4a3122',
      roughness: 0.92,
      metalness: 0.02,
    }),
    foliageDark: new THREE.MeshStandardMaterial({
      color: '#1c4d3a',
      roughness: 0.86,
      metalness: 0.02,
      flatShading: true,
    }),
    foliageMid: new THREE.MeshStandardMaterial({
      color: '#256149',
      roughness: 0.84,
      metalness: 0.02,
      flatShading: true,
    }),
    snowCap: new THREE.MeshStandardMaterial({
      color: '#ecf3fc',
      roughness: 0.78,
      metalness: 0.04,
    }),
    ornamentRed: new THREE.MeshStandardMaterial({
      color: '#c42b38',
      roughness: 0.22,
      metalness: 0.55,
      emissive: '#42080d',
      emissiveIntensity: 0.45,
    }),
    ornamentGold: new THREE.MeshStandardMaterial({
      color: '#f0c059',
      roughness: 0.2,
      metalness: 0.75,
      emissive: '#593c08',
      emissiveIntensity: 0.45,
    }),
    star: new THREE.MeshStandardMaterial({
      color: '#ffe28a',
      emissive: '#ffb838',
      emissiveIntensity: 2.0,
      roughness: 0.18,
      metalness: 0.6,
    }),
    fairyLightWarm: new THREE.MeshStandardMaterial({
      color: '#fff1c4',
      emissive: '#ffbe52',
      emissiveIntensity: 2.2,
      roughness: 0.2,
    }),
    fairyLightCool: new THREE.MeshStandardMaterial({
      color: '#ffe8d1',
      emissive: '#ff9645',
      emissiveIntensity: 1.9,
      roughness: 0.2,
    }),
  };
}

/**
 * Builds a single stylized snow-covered Christmas tree.
 */
function buildChristmasTree(materials, options = {}) {
  const {
    scale = 1,
    isHero = false,
    seed = 1,
  } = options;

  let s = Math.max(1, Math.floor(seed * 997));
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const tree = new THREE.Group();

  // Trunk
  const trunkHeight = 1.65;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.34, trunkHeight, 9),
    materials.trunk
  );
  trunk.position.y = trunkHeight * 0.5 - 0.1;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Layered evergreen tiers + snow caps + lights/ornaments
  const tiers = isHero ? 5 : 4;
  const baseRadius = isHero ? 2.45 : 2.15;
  const baseHeight = isHero ? 2.25 : 2.1;
  const bulbGeo = new THREE.SphereGeometry(isHero ? 0.085 : 0.07, 8, 8);
  const baubleGeo = new THREE.SphereGeometry(isHero ? 0.13 : 0.105, 10, 10);

  let yCursor = 1.05;
  const animatedLights = [];

  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const radius = baseRadius * (1 - t * 0.62);
    const height = baseHeight * (1 - t * 0.26);
    const radialSegs = 9 + (i % 2);

    const tierMat = i % 2 === 0 ? materials.foliageDark : materials.foliageMid;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, radialSegs),
      tierMat
    );
    cone.position.y = yCursor + height * 0.5;
    cone.rotation.y = rand() * Math.PI * 2;
    cone.castShadow = true;
    cone.receiveShadow = true;
    tree.add(cone);

    // Stylized snow cap resting on the upper slope of each tier
    const snowHeight = height * 0.42;
    const snowRadius = radius * 0.56;
    const snowCone = new THREE.Mesh(
      new THREE.ConeGeometry(snowRadius, snowHeight, radialSegs),
      materials.snowCap
    );
    snowCone.position.y = yCursor + height - snowHeight * 0.44;
    snowCone.rotation.y = cone.rotation.y;
    snowCone.receiveShadow = true;
    tree.add(snowCone);

    // Soft snow puffs clinging snugly along the outer branch skirt
    const puffCount = Math.max(4, Math.round(radius * 3));
    for (let p = 0; p < puffCount; p++) {
      const angle = (p / puffCount) * Math.PI * 2 + rand() * 0.35;
      const dist = radius * (0.62 + rand() * 0.09);
      const puffSize = 0.24 + rand() * 0.14;
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(puffSize, 8, 6),
        materials.snowCap
      );
      puff.scale.set(1.25, 0.48, 0.95);
      puff.position.set(
        Math.cos(angle) * dist,
        yCursor + 0.2 + rand() * 0.18,
        Math.sin(angle) * dist
      );
      puff.receiveShadow = true;
      tree.add(puff);
    }

    // Fairy lights & baubles (more abundant on the hero tree)
    const lightCount = isHero ? Math.round(9 - i * 1.1) : Math.round(5 - i * 0.6);
    for (let l = 0; l < Math.max(2, lightCount); l++) {
      const angle = (l / Math.max(2, lightCount)) * Math.PI * 2 + i * 0.8 + rand() * 0.3;
      const ringHeight = yCursor + height * (0.14 + rand() * 0.32);
      const relH = (ringHeight - yCursor) / height;
      const r = radius * (1 - relH) * 0.99;

      const isBauble = rand() > (isHero ? 0.55 : 0.62);
      const mesh = new THREE.Mesh(
        isBauble ? baubleGeo : bulbGeo,
        isBauble
          ? rand() > 0.45
            ? materials.ornamentRed
            : materials.ornamentGold
          : rand() > 0.45
            ? materials.fairyLightWarm
            : materials.fairyLightCool
      );
      mesh.position.set(Math.cos(angle) * r, ringHeight, Math.sin(angle) * r);
      tree.add(mesh);

      if (!isBauble) {
        animatedLights.push({
          mesh,
          phase: rand() * Math.PI * 2,
          baseScale: 0.9 + rand() * 0.35,
        });
      }
    }

    yCursor += height * 0.58;
  }

  // Golden star topper
  const topY = yCursor + baseHeight * (1 - (tiers - 1) / tiers * 0.26) * 0.42 + 0.12;
  if (isHero || seed % 2 === 0) {
    const starGroup = new THREE.Group();
    starGroup.position.y = topY;

    const starScale = isHero ? 0.48 : 0.26;
    const starA = new THREE.Mesh(
      new THREE.OctahedronGeometry(starScale, 0),
      materials.star
    );
    starA.scale.set(1, 1.35, 0.45);
    starGroup.add(starA);

    const starB = new THREE.Mesh(
      new THREE.OctahedronGeometry(starScale * 0.88, 0),
      materials.star
    );
    starB.rotation.z = Math.PI / 4;
    starB.scale.set(1, 1, 0.45);
    starGroup.add(starB);

    tree.add(starGroup);
  }

  // Subtle warm festive glow for the centerpiece tree
  if (isHero) {
    const heroGlow = new THREE.PointLight('#ffb95e', 14, 18, 1.6);
    heroGlow.position.set(0, 3.8, 0);
    tree.add(heroGlow);

    const starGlow = new THREE.PointLight('#ffd27a', 6, 12, 1.6);
    starGlow.position.set(0, topY, 0);
    tree.add(starGlow);
  }

  tree.scale.setScalar(scale);

  return { tree, animatedLights };
}

/**
 * Curated grove of snow-covered Christmas trees framing the clearing
 * and leading the eye toward the hero tree under the moon.
 */
const TREE_PLACEMENTS = [
  // Centerpiece hero Christmas tree ahead and slightly right of spawn so the
  // moon shines cleanly beside it and clear of the top-left title badge
  { x: 2.6, z: -18.5, scale: 1.32, isHero: true, seed: 11 },

  // Framing grove around the snowy clearing
  { x: -11.5, z: -12.5, scale: 1.08, seed: 2 },
  { x: 11.2, z: -12.0, scale: 1.15, seed: 3 },
  { x: 14.5, z: -19.5, scale: 1.38, seed: 4 },
  { x: -16.0, z: -21.0, scale: 1.3, seed: 5 },
  { x: 2.5, z: -25.5, scale: 1.18, seed: 6 },
  { x: -8.5, z: -27.5, scale: 1.05, seed: 7 },
  { x: 12.8, z: -1.5, scale: 1.0, seed: 8 },
  { x: -13.2, z: 2.2, scale: 1.08, seed: 9 },
  { x: 10.2, z: 10.5, scale: 0.96, seed: 10 },
  { x: -11.8, z: 11.8, scale: 1.15, seed: 12 },
  { x: -21.5, z: -6.0, scale: 1.28, seed: 14 },
  { x: 22.0, z: -10.5, scale: 1.34, seed: 15 },
];

export function createChristmasTrees() {
  const group = new THREE.Group();
  group.name = 'christmas-trees';

  const materials = createTreeMaterials();
  const colliders = [];
  const twinklingBulbs = [];

  for (const cfg of TREE_PLACEMENTS) {
    const { tree, animatedLights } = buildChristmasTree(materials, cfg);
    const groundY = getGroundHeight(cfg.x, cfg.z);
    tree.position.set(cfg.x, groundY, cfg.z);
    group.add(tree);

    colliders.push({
      x: cfg.x,
      z: cfg.z,
      radius: 0.9 * cfg.scale,
    });

    twinklingBulbs.push(...animatedLights);
  }

  return {
    group,
    colliders,
    update(time) {
      for (let i = 0; i < twinklingBulbs.length; i++) {
        const b = twinklingBulbs[i];
        const pulse = 0.85 + Math.sin(time * 2.8 + b.phase) * 0.28;
        b.mesh.scale.setScalar(b.baseScale * pulse);
      }
    },
  };
}
