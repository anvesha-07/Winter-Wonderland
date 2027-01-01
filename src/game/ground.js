import * as THREE from 'three';

/**
 * Deterministic terrain height function so ground mesh, trees,
 * and player all sit flush on the snow with zero floating.
 */
export function getGroundHeight(x, z) {
  const dist = Math.hypot(x, z);
  // Keep the central clearing mostly flat for clean movement & framing
  const clearingBlend = THREE.MathUtils.smoothstep(dist, 12, 42);

  const gentleRolls =
    Math.sin(x * 0.07) * Math.cos(z * 0.065) * 1.15 +
    Math.sin(x * 0.032 - z * 0.04) * 1.65;
  const microDrifts = Math.sin(x * 0.19 + z * 0.15) * 0.22;

  // Soft rising snow banks near the distant perimeter
  const rim = THREE.MathUtils.smoothstep(dist, 55, 118) * 6.5;

  return (gentleRolls + microDrifts) * clearingBlend + rim;
}

/**
 * Generates subtle procedural snow grain textures for bump & roughness
 * variation so moonlight sparkles delicately across the snowfield.
 */
function createSnowTextures() {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, size, size);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft wind-blown patches
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 18 + rand() * 36;
    const ry = 8 + rand() * 16;
    const alpha = 0.04 + rand() * 0.07;

    const grad = bCtx.createRadialGradient(x, y, 0, x, y, rx);
    grad.addColorStop(0, `rgba(220, 220, 220, ${alpha})`);
    grad.addColorStop(1, 'rgba(128, 128, 128, 0)');
    bCtx.save();
    bCtx.translate(x, y);
    bCtx.scale(1, ry / rx);
    bCtx.translate(-x, -y);
    bCtx.fillStyle = grad;
    bCtx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
    bCtx.restore();
  }

  // Fine ice-crystal glint specks in the roughness map
  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(170 + rand() * 70);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(x, y, 1.5, 1.5);

    if (rand() > 0.92) {
      // Occasional tiny crystalline sparkle
      rCtx.fillStyle = 'rgb(75, 85, 100)';
      rCtx.fillRect(x, y, 1.5, 1.5);
    }
  }

  const configure = (canvas, isColor = false) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 22);
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    return tex;
  };

  return {
    bumpMap: configure(bumpCanvas),
    roughnessMap: configure(roughCanvas),
  };
}

/**
 * Builds the large undulating snowy ground plane.
 */
export function createSnowGround() {
  const size = 240;
  const segments = 128;
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);

  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    positions.setY(i, getGroundHeight(x, z));
  }
  geometry.computeVertexNormals();

  const { bumpMap, roughnessMap } = createSnowTextures();

  const material = new THREE.MeshStandardMaterial({
    color: '#d8e5f5',
    roughness: 0.84,
    metalness: 0.04,
    bumpMap,
    bumpScale: 0.14,
    roughnessMap,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'snow-ground';
  mesh.receiveShadow = true;

  return mesh;
}
