import * as THREE from 'three';
import { createGlowTexture } from './textures.js';

const MAX_PARTICLES = 3600;

/**
 * High-performance pooled 3D aerial fireworks system inspired by
 * London's New Year's Eve celebrations over the Thames & London Eye.
 * Supports:
 * - Rising rocket trails from ground/barge to burst altitude
 * - Chrysanthemum, Peony, Willow (long golden falling trails), Ring, and Secondary bursts
 * - Dynamic sky/water flash PointLights
 * - Zero per-frame geometry allocation (pooled Float32Arrays)
 */
export function createAerialFireworks() {
  const group = new THREE.Group();
  group.name = 'aerial-fireworks';

  const positions = new Float32Array(MAX_PARTICLES * 3);
  const colors = new Float32Array(MAX_PARTICLES * 3);
  const sizes = new Float32Array(MAX_PARTICLES);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const sparkTex = createGlowTexture(
    'rgba(255, 255, 255, 1.0)',
    'rgba(255, 230, 170, 0.72)',
    'rgba(255, 160, 60, 0.0)'
  );

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uMap: { value: sparkTex },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute float aSize;
      uniform float uPixelRatio;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (280.0 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying vec3 vColor;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        if (tex.a < 0.02) discard;
        gl_FragColor = vec4(vColor * tex.rgb, tex.a);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  // Dynamic flash light illuminating the Thames, London Eye & buildings
  const flashLight = new THREE.PointLight('#ffe29c', 0, 140, 1.2);
  flashLight.position.set(0, 34, 96);
  group.add(flashLight);

  // Pooled particle slots
  const pool = new Array(MAX_PARTICLES);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    pool[i] = {
      active: false,
      x: 0, y: -999, z: 0,
      vx: 0, vy: 0, vz: 0,
      r: 1, g: 1, b: 1,
      size: 0,
      age: 0,
      life: 1,
      drag: 0.98,
      gravity: 4.5,
      trail: false,
    };
  }
  let cursor = 0;

  const allocParticle = () => {
    for (let n = 0; n < MAX_PARTICLES; n++) {
      const idx = (cursor + n) % MAX_PARTICLES;
      if (!pool[idx].active) {
        cursor = (idx + 1) % MAX_PARTICLES;
        return pool[idx];
      }
    }
    const slot = pool[cursor];
    cursor = (cursor + 1) % MAX_PARTICLES;
    return slot;
  };

  const spawnParticle = (x, y, z, vx, vy, vz, color, size, life, drag = 0.975, gravity = 4.5) => {
    const p = allocParticle();
    p.active = true;
    p.x = x; p.y = y; p.z = z;
    p.vx = vx; p.vy = vy; p.vz = vz;
    p.r = color.r; p.g = color.g; p.b = color.b;
    p.size = size;
    p.age = 0;
    p.life = life;
    p.drag = drag;
    p.gravity = gravity;
  };

  const PALETTES = [
    [new THREE.Color('#ffd269'), new THREE.Color('#fff1bd')], // Gold
    [new THREE.Color('#ff3b5c'), new THREE.Color('#ffd166')], // Crimson & Gold
    [new THREE.Color('#4cc9f0'), new THREE.Color('#e0f7ff')], // Royal Blue & Silver
    [new THREE.Color('#c77dff'), new THREE.Color('#ff9ebb')], // Purple & Rose
    [new THREE.Color('#80ffdb'), new THREE.Color('#ffe66d')], // Emerald & Gold
  ];

  const rockets = [];
  const subBursts = [];

  const triggerExplosion = (x, y, z, style, audio) => {
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const c1 = pal[0];
    const c2 = pal[1];

    // Bright central flash
    flashLight.position.set(x, y, z);
    flashLight.color.copy(c1);
    flashLight.intensity = 95;
    if (audio) audio.playSfx('fireworkBoom');

    // Central core flash particles
    for (let i = 0; i < 16; i++) {
      spawnParticle(
        x, y, z,
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4,
        c2, 4.2, 0.28, 0.9, 0
      );
    }

    if (style === 'willow') {
      // Long golden falling sparkles
      const count = 160;
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 10 + Math.random() * 12;
        spawnParticle(
          x, y, z,
          Math.sin(phi) * Math.cos(theta) * spd,
          Math.cos(phi) * spd * 0.85 + 2,
          Math.sin(phi) * Math.sin(theta) * spd,
          i % 3 === 0 ? c2 : c1,
          1.45,
          2.2 + Math.random() * 0.9,
          0.955,
          5.8
        );
      }
    } else if (style === 'ring') {
      //倾斜/tilted glowing ring + inner starburst
      const count = 110;
      const tilt = (Math.random() - 0.5) * 0.7;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const spd = 16 + Math.random() * 2.5;
        const vx = Math.cos(a) * spd;
        const vy = Math.sin(a) * spd * Math.sin(tilt);
        const vz = Math.sin(a) * spd * Math.cos(tilt);
        spawnParticle(x, y, z, vx, vy, vz, i % 2 === 0 ? c1 : c2, 1.8, 1.55, 0.96, 3.8);
      }
    } else {
      // Large spherical Chrysanthemum / Peony
      const count = 180;
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 12 + Math.random() * 13;
        spawnParticle(
          x, y, z,
          Math.sin(phi) * Math.cos(theta) * spd,
          Math.cos(phi) * spd,
          Math.sin(phi) * Math.sin(theta) * spd,
          i % 4 === 0 ? c2 : c1,
          1.65 + Math.random() * 0.5,
          1.6 + Math.random() * 0.7,
          0.962,
          4.4
        );
      }
      // Schedule 3 secondary miniature sub-bursts!
      for (let s = 0; s < 3; s++) {
        subBursts.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 8,
          z: z + (Math.random() - 0.5) * 10,
          delay: 0.35 + s * 0.14,
          color: c2,
        });
      }
    }
  };

  const styles = ['chrysanthemum', 'peony', 'willow', 'ring'];

  const launchRocket = (x, z, targetY, audio) => {
    if (audio) audio.playSfx('fireworkLaunch');
    rockets.push({
      x,
      y: 1.2,
      z,
      vx: (Math.random() - 0.5) * 3.5,
      vy: 28 + Math.random() * 10,
      targetY,
      style: styles[Math.floor(Math.random() * styles.length)],
    });
  };

  let showWaves = 0;
  let waveTimer = 0;

  return {
    group,

    launchShow(waves = 4, audio = null) {
      showWaves = Math.max(showWaves, waves);
      waveTimer = 0;
      this._audio = audio;
    },

    launchSingle(x = (Math.random() - 0.5) * 36, z = 84 + Math.random() * 20, audio = null) {
      launchRocket(x, z, 28 + Math.random() * 14, audio || this._audio);
    },

    update(dt, audio = null) {
      const sfx = audio || this._audio;

      // Coordinated multi-wave London New Year show
      if (showWaves > 0) {
        waveTimer -= dt;
        if (waveTimer <= 0) {
          const salvo = 3 + Math.floor(Math.random() * 2);
          for (let i = 0; i < salvo; i++) {
            launchRocket(
              (i - (salvo - 1) / 2) * 13 + (Math.random() - 0.5) * 6,
              84 + Math.random() * 18,
              28 + Math.random() * 15,
              sfx
            );
          }
          showWaves -= 1;
          waveTimer = 1.15;
        }
      }

      // Update rising rockets with glowing gold trail
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        spawnParticle(
          r.x, r.y, r.z,
          (Math.random() - 0.5) * 1.2,
          -2.5,
          (Math.random() - 0.5) * 1.2,
          PALETTES[0][1],
          1.2,
          0.35,
          0.95,
          1.5
        );
        if (r.y >= r.targetY) {
          triggerExplosion(r.x, r.y, r.z, r.style, sfx);
          rockets.splice(i, 1);
        }
      }

      // Secondary miniature bursts
      for (let i = subBursts.length - 1; i >= 0; i--) {
        const sb = subBursts[i];
        sb.delay -= dt;
        if (sb.delay <= 0) {
          for (let k = 0; k < 36; k++) {
            const a = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const spd = 5 + Math.random() * 6;
            spawnParticle(
              sb.x, sb.y, sb.z,
              Math.sin(phi) * Math.cos(a) * spd,
              Math.cos(phi) * spd,
              Math.sin(phi) * Math.sin(a) * spd,
              sb.color,
              1.15,
              0.85,
              0.95,
              4.0
            );
          }
          subBursts.splice(i, 1);
        }
      }

      // Fade flash light
      flashLight.intensity = Math.max(0, flashLight.intensity - dt * 160);

      // Update pooled particles
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = pool[i];
        const i3 = i * 3;
        if (!p.active) {
          sizes[i] = 0;
          positions[i3 + 1] = -999;
          continue;
        }
        p.age += dt;
        if (p.age >= p.life) {
          p.active = false;
          sizes[i] = 0;
          positions[i3 + 1] = -999;
          continue;
        }
        const damp = Math.pow(p.drag, dt * 60);
        p.vx *= damp;
        p.vy = p.vy * damp - p.gravity * dt;
        p.vz *= damp;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;

        const fade = 1 - p.age / p.life;
        positions[i3] = p.x;
        positions[i3 + 1] = p.y;
        positions[i3 + 2] = p.z;
        colors[i3] = p.r * fade;
        colors[i3 + 1] = p.g * fade;
        colors[i3 + 2] = p.b * fade;
        sizes[i] = p.size * (0.4 + 0.6 * fade);
      }

      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
      geometry.attributes.aSize.needsUpdate = true;
    },
  };
}
