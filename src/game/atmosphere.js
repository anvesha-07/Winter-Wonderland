import * as THREE from 'three';
import { SIDEWALK_HEIGHT } from './worldLayout.js';

/**
 * Soft puffy cloud texture shared by both rooftop chimney smoke
 * and cozy food-stall steam wisps.
 */
function createPuffTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.45, 'rgba(235, 240, 250, 0.34)');
  grad.addColorStop(1.0, 'rgba(220, 230, 245, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight atmospheric particle emitters for:
 * - Warm rising steam wisps above Covent Garden food & hot drink stalls
 * - Gentle drifting chimney smoke plumes above Victorian rooftops
 */
export function createMarketAtmosphere() {
  const group = new THREE.Group();
  group.name = 'market-atmosphere';

  const puffTex = createPuffTexture();
  const wisps = [];

  const spawnEmitter = (x, y, z, cfg) => {
    const {
      count = 5,
      color = '#ffffff',
      baseScale = 0.35,
      endScale = 1.15,
      riseHeight = 1.8,
      speed = 0.55,
      driftX = 0.25,
      driftZ = 0.12,
      maxOpacity = 0.35,
    } = cfg;

    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: puffTex,
        color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(x, y, z);
      group.add(sprite);

      wisps.push({
        sprite,
        originX: x,
        originY: y,
        originZ: z,
        phase: i / count,
        baseScale,
        endScale,
        riseHeight,
        speed,
        driftX,
        driftZ,
        maxOpacity,
        seed: x * 1.3 + z * 0.7 + i * 2.1,
      });
    }
  };

  // Food & warm drink stall steam emitters (matching counter coordinates)
  const steamSpots = [
    { x: 22.3, y: SIDEWALK_HEIGHT + 1.48, z: -16.1 }, // Hot Chocolate
    { x: 29.5, y: SIDEWALK_HEIGHT + 1.42, z: -17.4 }, // Gingerbread oven warmth
    { x: 21.7, y: SIDEWALK_HEIGHT + 1.48, z: 4.2 },   // Christmas Food mince pies
    { x: 19.9, y: SIDEWALK_HEIGHT + 1.5, z: 0.1 },    // Mulled Wine cauldron
  ];
  for (const spot of steamSpots) {
    spawnEmitter(spot.x, spot.y, spot.z, {
      count: 5,
      color: '#fff8eb',
      baseScale: 0.26,
      endScale: 0.92,
      riseHeight: 1.55,
      speed: 0.36,
      driftX: 0.22,
      driftZ: 0.1,
      maxOpacity: 0.38,
    });
  }

  // Subtle curling Victorian chimney smoke plumes high above Covent Garden rooftops
  const chimneySpots = [
    { x: 26.4, y: SIDEWALK_HEIGHT + 18.8, z: -27.4 },
    { x: 38.2, y: SIDEWALK_HEIGHT + 18.8, z: -27.4 },
    { x: 49.4, y: SIDEWALK_HEIGHT + 19.5, z: -9.5 },
    { x: 49.4, y: SIDEWALK_HEIGHT + 19.5, z: 2.5 },
  ];
  for (const ch of chimneySpots) {
    spawnEmitter(ch.x, ch.y, ch.z, {
      count: 6,
      color: '#b8c8e2',
      baseScale: 0.95,
      endScale: 3.1,
      riseHeight: 6.2,
      speed: 0.14,
      driftX: 2.4,
      driftZ: -0.9,
      maxOpacity: 0.24,
    });
  }

  return {
    group,
    update(dt, time) {
      for (let i = 0; i < wisps.length; i++) {
        const w = wisps[i];
        w.phase = (w.phase + dt * w.speed) % 1;
        const t = w.phase;

        const sway = Math.sin(time * 1.6 + w.seed) * 0.16 * t;
        w.sprite.position.set(
          w.originX + w.driftX * t + sway,
          w.originY + w.riseHeight * t,
          w.originZ + w.driftZ * t + Math.cos(time * 1.2 + w.seed) * 0.1 * t
        );

        const scale = w.baseScale + (w.endScale - w.baseScale) * t;
        w.sprite.scale.set(scale, scale, 1);

        // Smooth fade-in and fade-out lifecycle
        const alpha = Math.sin(t * Math.PI) * w.maxOpacity;
        w.sprite.material.opacity = alpha;
      }
    },
  };
}
