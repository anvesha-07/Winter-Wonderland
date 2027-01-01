import * as THREE from 'three';

/**
 * Shared moon direction vector so the sky dome, moon mesh,
 * and directional moonlight always stay perfectly aligned.
 */
export const MOON_DIRECTION = new THREE.Vector3(-0.18, 0.34, -0.92).normalize();

/**
 * Creates a stylized radial glow texture for the moon halo.
 */
function createGlowTexture(innerColor, midColor, outerColor) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.28, midColor);
  grad.addColorStop(0.62, outerColor);
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Builds the stylized winter night sky dome, twinkling starfield,
 * and glowing full moon.
 */
export function createNightSky() {
  const group = new THREE.Group();
  group.name = 'night-sky';

  // 1. Gradient sky dome shader
  const skyGeo = new THREE.SphereGeometry(280, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenithColor: { value: new THREE.Color('#071024') },
      uMidColor: { value: new THREE.Color('#13254b') },
      uHorizonColor: { value: new THREE.Color('#2c426b') },
      uGlowColor: { value: new THREE.Color('#5f7eb8') },
      uWarmHorizon: { value: new THREE.Color('#3a334a') },
      uMoonDir: { value: MOON_DIRECTION.clone() },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenithColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGlowColor;
      uniform vec3 uWarmHorizon;
      uniform vec3 uMoonDir;
      uniform float uTime;

      varying vec3 vWorldDir;

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        // Smooth three-stop vertical winter night gradient
        vec3 color = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        color = mix(color, uZenithColor, smoothstep(0.22, 0.85, h));

        // Subtle warm twilight tint right along the horizon band
        float horizonBand = exp(-abs(dir.y) * 9.0);
        color = mix(color, uWarmHorizon, horizonBand * 0.28);

        // Soft cool halo around the moon
        float moonDot = max(dot(dir, normalize(uMoonDir)), 0.0);
        float moonGlow = pow(moonDot, 12.0) * 0.42 + pow(moonDot, 64.0) * 0.35;
        color += uGlowColor * moonGlow;

        // Delicate high-altitude winter shimmer / aurora veil
        float veil = sin(dir.x * 5.0 + uTime * 0.08) * cos(dir.z * 3.5 - uTime * 0.05);
        float veilMask = smoothstep(0.18, 0.55, h) * (1.0 - smoothstep(0.55, 0.88, h));
        color += vec3(0.08, 0.16, 0.26) * smoothstep(-0.2, 1.0, veil) * veilMask * 0.25;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.frustumCulled = false;
  group.add(skyDome);

  // 2. Twinkling starfield
  const starCount = 1100;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const starSeeds = new Float32Array(starCount);
  const starSizes = new Float32Array(starCount);

  const palette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#cfe0ff'),
    new THREE.Color('#fff2d6'),
    new THREE.Color('#b8d1ff'),
  ];

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < starCount; i++) {
    const theta = rand() * Math.PI * 2;
    const u = rand();
    // Bias stars slightly above the horizon
    const elevation = 0.08 + Math.pow(u, 0.72) * 0.9;
    const y = elevation;
    const rXZ = Math.sqrt(Math.max(0, 1 - y * y));
    const radius = 235 + rand() * 25;

    starPositions[i * 3] = Math.cos(theta) * rXZ * radius;
    starPositions[i * 3 + 1] = y * radius;
    starPositions[i * 3 + 2] = Math.sin(theta) * rXZ * radius;

    const c = palette[Math.floor(rand() * palette.length)];
    const brightness = 0.55 + rand() * 0.45;
    starColors[i * 3] = c.r * brightness;
    starColors[i * 3 + 1] = c.g * brightness;
    starColors[i * 3 + 2] = c.b * brightness;

    starSeeds[i] = rand() * Math.PI * 2;
    starSizes[i] = 1.4 + Math.pow(rand(), 2.2) * 3.6;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeeds, 1));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));

  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute float aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vColor = color;
        vTwinkle = 0.62 + 0.38 * sin(uTime * 1.4 + aSeed * 12.0);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        float alpha = smoothstep(0.5, 0.06, dist) * vTwinkle;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
  });

  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  group.add(stars);

  // 3. Full moon disc + layered glow
  const moonPos = MOON_DIRECTION.clone().multiplyScalar(220);

  const moonGeo = new THREE.SphereGeometry(10.5, 32, 32);
  const moonMat = new THREE.MeshBasicMaterial({
    color: '#f5f4ea',
    fog: false,
  });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonMesh.position.copy(moonPos);
  group.add(moonMesh);

  const innerHaloMat = new THREE.SpriteMaterial({
    map: createGlowTexture(
      'rgba(240, 245, 255, 0.72)',
      'rgba(180, 206, 255, 0.28)',
      'rgba(96, 134, 210, 0.05)'
    ),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const innerHalo = new THREE.Sprite(innerHaloMat);
  innerHalo.position.copy(moonPos);
  innerHalo.scale.set(62, 62, 1);
  group.add(innerHalo);

  const outerHaloMat = new THREE.SpriteMaterial({
    map: createGlowTexture(
      'rgba(145, 180, 245, 0.22)',
      'rgba(88, 124, 198, 0.1)',
      'rgba(40, 65, 125, 0.0)'
    ),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const outerHalo = new THREE.Sprite(outerHaloMat);
  outerHalo.position.copy(moonPos);
  outerHalo.scale.set(145, 145, 1);
  group.add(outerHalo);

  return {
    group,
    update(time, cameraPosition) {
      // Keep the sky dome centered around the camera so it feels infinitely distant
      group.position.copy(cameraPosition);
      skyMat.uniforms.uTime.value = time;
      starMat.uniforms.uTime.value = time;
    },
    setPixelRatio(ratio) {
      starMat.uniforms.uPixelRatio.value = ratio;
    },
  };
}
