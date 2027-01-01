import * as THREE from 'three';

function createSnowflakeTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.4, 'rgba(235, 244, 255, 0.85)');
  grad.addColorStop(1.0, 'rgba(205, 224, 255, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Dual-layer snowfall system wrapping seamlessly around the player:
 * - Crisp distant shimmering flakes for depth & density
 * - Soft larger foreground flakes catching warm market & streetlamp glow
 */
export function createSnowfall() {
  const group = new THREE.Group();
  group.name = 'falling-snow';

  const texture = createSnowflakeTexture();

  const buildLayer = (count, spreadXZ, height, size, speedMin, speedRange, opacity, seedStart) => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const drifts = new Float32Array(count);

    let seed = seedStart;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * spreadXZ;
      positions[i * 3 + 1] = rand() * height;
      positions[i * 3 + 2] = (rand() - 0.5) * spreadXZ;
      speeds[i] = speedMin + rand() * speedRange;
      drifts[i] = rand() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      map: texture,
      color: '#f2f7ff',
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    group.add(points);

    return {
      geometry,
      count,
      spreadXZ,
      halfXZ: spreadXZ / 2,
      height,
      speeds,
      drifts,
    };
  };

  const fineLayer = buildLayer(1150, 66, 30, 0.28, 1.0, 1.4, 0.88, 777);
  const softLayer = buildLayer(260, 42, 22, 0.48, 1.35, 1.1, 0.72, 2026);
  const layers = [fineLayer, softLayer];

  return {
    points: group,
    update(dt, time, focusPos) {
      for (let l = 0; l < layers.length; l++) {
        const layer = layers[l];
        const attr = layer.geometry.attributes.position;
        const arr = attr.array;

        for (let i = 0; i < layer.count; i++) {
          const ix = i * 3;
          let x = arr[ix];
          let y = arr[ix + 1];
          let z = arr[ix + 2];

          y -= layer.speeds[i] * dt;
          x += Math.sin(time * 0.72 + layer.drifts[i]) * (0.55 + l * 0.2) * dt;
          z += Math.cos(time * 0.54 + layer.drifts[i]) * (0.42 + l * 0.15) * dt;

          if (y < 0) y += layer.height;
          while (x - focusPos.x > layer.halfXZ) x -= layer.spreadXZ;
          while (x - focusPos.x < -layer.halfXZ) x += layer.spreadXZ;
          while (z - focusPos.z > layer.halfXZ) z -= layer.spreadXZ;
          while (z - focusPos.z < -layer.halfXZ) z += layer.spreadXZ;

          arr[ix] = x;
          arr[ix + 1] = y;
          arr[ix + 2] = z;
        }

        attr.needsUpdate = true;
      }
    },
  };
}
