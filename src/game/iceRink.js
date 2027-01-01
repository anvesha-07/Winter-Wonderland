import * as THREE from 'three';
import { RINK_BOUNDS } from './worldLayout.js';
import { createGlowTexture, createSignTexture } from './textures.js';

/**
 * Generates a subtle glacial blue-white ice texture with delicate skate scratches
 * so the outdoor London ice skating rink looks glistening and alive.
 */
function createIceTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size * 0.6);
  grad.addColorStop(0.0, '#d8f0ff');
  grad.addColorStop(0.6, '#b0dcf7');
  grad.addColorStop(1.0, '#8cc2eb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle curved skate etchings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 60; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const r = 24 + Math.random() * 80;
    const a0 = Math.random() * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a0 + 0.8 + Math.random() * 1.1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Somerset House-inspired outdoor Christmas Ice Skating Rink
 * placed cleanly south of Regent Street at z in [39, 55], x in [-11, 11].
 */
export function createIceSkatingRink() {
  const group = new THREE.Group();
  group.name = 'ice-skating-rink';

  const cx = RINK_BOUNDS.centerX;
  const cz = RINK_BOUNDS.centerZ;
  const w = RINK_BOUNDS.maxX - RINK_BOUNDS.minX;
  const d = RINK_BOUNDS.maxZ - RINK_BOUNDS.minZ;

  const boxColliders = [];
  const circleColliders = [];

  const glowTex = createGlowTexture(
    'rgba(255, 240, 195, 0.95)',
    'rgba(255, 190, 90, 0.36)',
    'rgba(255, 140, 40, 0.0)'
  );

  // Festive red welcome walkway connecting Regent Street (z=34) -> Rink entrance (z=39)
  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.2),
    new THREE.MeshStandardMaterial({ color: '#8f1f2b', roughness: 0.85 })
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(cx, 0.02, 36.6);
  carpet.receiveShadow = true;
  group.add(carpet);

  // Gleaming reflective glacial ice sheet
  const iceMat = new THREE.MeshStandardMaterial({
    map: createIceTexture(),
    color: '#c9e8ff',
    roughness: 0.08,
    metalness: 0.25,
    envMapIntensity: 1.75,
    emissive: '#315d87',
    emissiveIntensity: 0.22,
  });
  const iceMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), iceMat);
  iceMesh.rotation.x = -Math.PI / 2;
  iceMesh.position.set(cx, 0.06, cz);
  iceMesh.receiveShadow = true;
  group.add(iceMesh);

  // Glowing ice perimeter trim line
  const trimMat = new THREE.MeshBasicMaterial({ color: '#e6f6ff' });
  const borderEdges = [
    [w, 0.14, 0, -d / 2 + 0.07],
    [w, 0.14, 0, d / 2 - 0.07],
    [0.14, d, -w / 2 + 0.07, 0],
    [0.14, d, w / 2 - 0.07, 0],
  ];
  for (const [bw, bd, ox, oz] of borderEdges) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(bw, bd), trimMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(cx + ox, 0.075, cz + oz);
    group.add(line);
  }

  // Snow-dusted wooden dasher boards (leaving a wide 6m entrance gap at north center!)
  const boardMat = new THREE.MeshStandardMaterial({ color: '#5c3923', roughness: 0.8 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#edf4fc', roughness: 0.82 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1b2229', roughness: 0.45, metalness: 0.7 });
  const bulbWarm = new THREE.MeshBasicMaterial({ color: '#ffebb0' });
  const bulbGold = new THREE.MeshBasicMaterial({ color: '#ffb54d' });
  const pineMat = new THREE.MeshStandardMaterial({ color: '#1b503b', roughness: 0.86, flatShading: true });

  const addBoard = (bx, bz, bw, bd) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.92, bd), boardMat);
    board.position.set(bx, 0.46, bz);
    board.castShadow = true;
    board.receiveShadow = true;
    group.add(board);

    const snow = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.04, 0.1, bd + 0.08), snowMat);
    snow.position.set(bx, 0.96, bz);
    group.add(snow);

    boxColliders.push({
      minX: bx - bw / 2 - 0.1,
      maxX: bx + bw / 2 + 0.1,
      minZ: bz - bd / 2 - 0.1,
      maxZ: bz + bd / 2 + 0.1,
    });
  };

  // South wall (full width)
  addBoard(cx, RINK_BOUNDS.maxZ, w, 0.42);
  // West & East walls (full depth)
  addBoard(RINK_BOUNDS.minX, cz, 0.42, d);
  addBoard(RINK_BOUNDS.maxX, cz, 0.42, d);
  // North walls with 6m centered opening (x = -3..+3)
  addBoard(-7.0, RINK_BOUNDS.minZ, 8.0, 0.42);
  addBoard(7.0, RINK_BOUNDS.minZ, 8.0, 0.42);

  // Welcome rink sign arch over entrance
  for (const sx of [-3.1, 3.1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.4, 8), ironMat);
    post.position.set(sx, 2.2, RINK_BOUNDS.minZ);
    post.castShadow = true;
    group.add(post);

    // Festive potted pine flanking entrance
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.5, 8), pineMat);
    pine.position.set(sx + (sx > 0 ? 1.4 : -1.4), 1.35, RINK_BOUNDS.minZ - 1.1);
    pine.castShadow = true;
    group.add(pine);
    const pSnow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 8), snowMat);
    pSnow.position.set(sx + (sx > 0 ? 1.4 : -1.4), 2.25, RINK_BOUNDS.minZ - 1.1);
    group.add(pSnow);
  }
  const signTex = createSignTexture('ICE SKATING RINK', '#1b3557', '#fae298', '#d9ad4c');
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.82, 0.16),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: '#2b3e5e',
      emissiveMap: signTex,
      emissiveIntensity: 0.72,
      roughness: 0.35,
    })
  );
  signMesh.position.set(cx, 4.2, RINK_BOUNDS.minZ);
  group.add(signMesh);

  // Corner ornate lamp posts + criss-crossing golden Christmas lights over the ice
  const corners = [
    [RINK_BOUNDS.minX, RINK_BOUNDS.minZ],
    [RINK_BOUNDS.maxX, RINK_BOUNDS.minZ],
    [RINK_BOUNDS.maxX, RINK_BOUNDS.maxZ],
    [RINK_BOUNDS.minX, RINK_BOUNDS.maxZ],
  ];
  const bulbGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const twinklingBulbs = [];

  for (let i = 0; i < corners.length; i++) {
    const [px, pz] = corners[i];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5.4, 8), ironMat);
    pole.position.set(px, 2.7, pz);
    pole.castShadow = true;
    group.add(pole);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), bulbWarm);
    lamp.position.set(px, 5.55, pz);
    group.add(lamp);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#ffd27a',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.set(px, 5.55, pz);
    halo.scale.set(3.2, 3.2, 1);
    group.add(halo);

    // String lights around perimeter
    const [nx, nz] = corners[(i + 1) % corners.length];
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(px, 5.3, pz),
      new THREE.Vector3((px + nx) / 2, 4.35, (pz + nz) / 2),
      new THREE.Vector3(nx, 5.3, nz)
    );
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.025, 4, false), ironMat));
    for (let b = 1; b < 14; b++) {
      const pt = curve.getPoint(b / 14);
      const mesh = new THREE.Mesh(bulbGeo, b % 2 === 0 ? bulbWarm : bulbGold);
      mesh.position.copy(pt);
      mesh.position.y -= 0.08;
      group.add(mesh);
      twinklingBulbs.push({ mesh, phase: i * 1.4 + b * 0.4 });
    }
  }

  // Diagonal overhead twinkling canopy across center of rink
  for (let dIdx = 0; dIdx < 2; dIdx++) {
    const [ax, az] = corners[dIdx];
    const [bx, bz] = corners[dIdx + 2];
    const diag = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(ax, 5.3, az),
      new THREE.Vector3(cx, 4.65, cz),
      new THREE.Vector3(bx, 5.3, bz)
    );
    group.add(new THREE.Mesh(new THREE.TubeGeometry(diag, 20, 0.022, 4, false), ironMat));
    for (let b = 1; b < 16; b++) {
      const pt = diag.getPoint(b / 16);
      const mesh = new THREE.Mesh(bulbGeo, b % 2 === 0 ? bulbWarm : bulbGold);
      mesh.position.copy(pt);
      group.add(mesh);
      twinklingBulbs.push({ mesh, phase: dIdx * 2.1 + b * 0.35 });
    }
  }

  // Strategic soft light illuminating the ice sheet
  const iceGlow = new THREE.PointLight('#b8e2ff', 18, 28, 1.35);
  iceGlow.position.set(cx, 5.2, cz);
  group.add(iceGlow);

  const warmEdge = new THREE.PointLight('#ffca74', 14, 22, 1.4);
  warmEdge.position.set(cx, 4.2, RINK_BOUNDS.minZ + 1.5);
  group.add(warmEdge);

  // Subtle decorative ice-spray sparkle trail helper
  const sprays = [];
  const sprayGeo = new THREE.SphereGeometry(0.06, 5, 5);
  const sprayMat = new THREE.MeshBasicMaterial({ color: '#e6f6ff', transparent: true, opacity: 0.85 });

  return {
    group,
    boxColliders,
    circleColliders,
    spawnSkateSpray(pos, speedRatio) {
      if (speedRatio < 0.25 || Math.random() > 0.45) return;
      const m = new THREE.Mesh(sprayGeo, sprayMat.clone());
      m.position.set(
        pos.x + (Math.random() - 0.5) * 0.35,
        0.12,
        pos.z + (Math.random() - 0.5) * 0.35
      );
      group.add(m);
      sprays.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 0.8,
        vy: 0.8 + Math.random() * 1.1,
        vz: (Math.random() - 0.5) * 0.8,
        age: 0,
        life: 0.35,
      });
    },
    update(dt, time) {
      for (let i = 0; i < twinklingBulbs.length; i++) {
        const b = twinklingBulbs[i];
        b.mesh.scale.setScalar(0.82 + Math.sin(time * 2.8 + b.phase) * 0.28);
      }
      for (let i = sprays.length - 1; i >= 0; i--) {
        const s = sprays[i];
        s.age += dt;
        if (s.age >= s.life) {
          group.remove(s.mesh);
          s.mesh.material.dispose();
          sprays.splice(i, 1);
          continue;
        }
        s.vy -= 4.5 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.mesh.material.opacity = (1 - s.age / s.life) * 0.85;
      }
    },
  };
}
