import * as THREE from 'three';
import { createGlowTexture } from './textures.js';
import { SIDEWALK_OUTER_X } from './worldLayout.js';

/**
 * Iconic Regent Street-inspired overhead Christmas lights:
 * sweeping golden illuminated arches spanning building-to-building,
 * cascading fairy icicle curtains, and a radiant golden winged angel/starburst
 * centerpiece above the boulevard.
 */
export function createRegentStreetLights() {
  const group = new THREE.Group();
  group.name = 'regent-street-lights';

  const goldBulbMat = new THREE.MeshBasicMaterial({ color: '#ffe49e' });
  const warmWhiteMat = new THREE.MeshBasicMaterial({ color: '#fff7de' });
  const cableMat = new THREE.MeshBasicMaterial({ color: '#2b241c' });

  const glowTex = createGlowTexture(
    'rgba(255, 244, 200, 0.92)',
    'rgba(255, 194, 88, 0.36)',
    'rgba(255, 140, 40, 0.0)'
  );
  const bigHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const bulbGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const spanZPositions = [26, 16, 6, -4, -14, -24, -34, -44];
  const twinkleSprites = [];

  for (let sIdx = 0; sIdx < spanZPositions.length; sIdx++) {
    const z = spanZPositions[sIdx];
    const span = new THREE.Group();
    span.position.z = z;

    const anchorX = SIDEWALK_OUTER_X - 0.1;
    const anchorY = 8.4;
    const peakY = 10.6;

    // Upper sweeping arch curve
    const upperCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-anchorX, anchorY, 0),
      new THREE.Vector3(0, peakY + 1.1, 0),
      new THREE.Vector3(anchorX, anchorY, 0)
    );
    const upperTube = new THREE.Mesh(
      new THREE.TubeGeometry(upperCurve, 28, 0.045, 5, false),
      cableMat
    );
    span.add(upperTube);

    // Lower festive swag curve
    const lowerCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-anchorX, anchorY - 0.35, 0),
      new THREE.Vector3(0, peakY - 1.2, 0),
      new THREE.Vector3(anchorX, anchorY - 0.35, 0)
    );
    const lowerTube = new THREE.Mesh(
      new THREE.TubeGeometry(lowerCurve, 28, 0.06, 5, false),
      goldBulbMat
    );
    span.add(lowerTube);

    // Sparkling fairy bulbs & short icicle drops along the span
    const bulbSteps = 22;
    for (let i = 1; i < bulbSteps; i++) {
      const t = i / bulbSteps;
      const pUpper = upperCurve.getPoint(t);
      const pLower = lowerCurve.getPoint(t);

      const b = new THREE.Mesh(bulbGeo, i % 2 === 0 ? goldBulbMat : warmWhiteMat);
      b.position.copy(pUpper);
      span.add(b);

      // Vertical hanging light strand between the two arches
      if (i % 2 === 0) {
        const dropLen = Math.max(0.4, pUpper.y - pLower.y + 0.55);
        const drop = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, dropLen, 4),
          warmWhiteMat
        );
        drop.position.set(pUpper.x, pUpper.y - dropLen / 2, 0);
        span.add(drop);

        const tip = new THREE.Mesh(bulbGeo, goldBulbMat);
        tip.position.set(pUpper.x, pUpper.y - dropLen, 0);
        span.add(tip);
      }
    }

    // Centerpiece Spectacular Angel-Wing LED Installation (Regent Street Spirit of Christmas)
    const crest = new THREE.Group();
    crest.position.set(0, peakY - 0.1, 0);

    // Central illuminated angel silhouette & halo
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 1.85, 8), warmWhiteMat);
    crest.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), warmWhiteMat);
    head.position.y = 1.12;
    crest.add(head);
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 16), goldBulbMat);
    haloRing.rotation.x = Math.PI / 2 - 0.2;
    haloRing.position.y = 1.42;
    crest.add(haloRing);

    // Symmetrical multi-layered Angel Wings with golden feather arcs & hundreds of LED points
    const ledPositions = [];
    for (const side of [-1, 1]) {
      // 4 sweeping primary & secondary feather arcs per wing
      const featherConfigs = [
        { p1: [0.15, 0.55], p2: [2.2, 2.35], p3: [5.4, 1.85], mat: goldBulbMat, r: 0.075 },
        { p1: [0.15, 0.35], p2: [2.0, 1.75], p3: [4.8, 0.85], mat: warmWhiteMat, r: 0.06 },
        { p1: [0.15, 0.15], p2: [1.7, 1.05], p3: [3.9, -0.05], mat: goldBulbMat, r: 0.055 },
        { p1: [0.12, -0.15], p2: [1.3, 0.25], p3: [2.9, -0.85], mat: warmWhiteMat, r: 0.048 },
      ];

      for (const fc of featherConfigs) {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(side * fc.p1[0], fc.p1[1], 0),
          new THREE.Vector3(side * fc.p2[0], fc.p2[1], 0),
          new THREE.Vector3(side * fc.p3[0], fc.p3[1], 0)
        );
        crest.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, fc.r, 5, false), fc.mat));

        // Populate tiny LED light points along each feather arc
        for (let k = 1; k <= 14; k++) {
          const pt = curve.getPoint(k / 14);
          ledPositions.push(pt.x, pt.y, pt.z);
        }
      }
    }

    const ledGeo = new THREE.BufferGeometry();
    ledGeo.setAttribute('position', new THREE.Float32BufferAttribute(ledPositions, 3));
    const ledPoints = new THREE.Points(
      ledGeo,
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#fff3cc',
        size: 0.36,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    crest.add(ledPoints);

    // Smaller flanking angel-wing accents in the distance
    for (const side of [-1, 1]) {
      const mini = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldBulbMat);
      mini.scale.set(1.6, 0.9, 0.35);
      mini.position.set(side * 7.2, -1.2, 0);
      span.add(mini);
    }

    const halo = new THREE.Sprite(bigHaloMat.clone());
    halo.scale.set(6.4, 3.8, 1);
    crest.add(halo);
    twinkleSprites.push({ sprite: halo, phase: sIdx * 0.9 });

    span.add(crest);
    group.add(span);
  }

  // Strategic warm overhead street wash light (just 2 for GPU efficiency)
  for (const lz of [11, -19]) {
    const wash = new THREE.PointLight('#ffcb73', 28, 34, 1.35);
    wash.position.set(0, 8.8, lz);
    group.add(wash);
  }

  return {
    group,
    update(time) {
      for (let i = 0; i < twinkleSprites.length; i++) {
        const s = twinkleSprites[i];
        s.sprite.material.opacity = 0.52 + 0.22 * Math.sin(time * 2.2 + s.phase);
      }
    },
  };
}
