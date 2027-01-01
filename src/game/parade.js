import * as THREE from 'three';
import { SIDEWALK_HEIGHT } from './worldLayout.js';

/**
 * London New Year's Day Parade & Street Entertainment:
 * - Moving colourful parade floats + marching performers gliding down Regent Street
 * - Street musicians (saxophone & guitar buskers) on sidewalks
 * - Small dancing & photo-taking NPC groups
 */
export function createParadeAndBuskers() {
  const group = new THREE.Group();
  group.name = 'london-parade-and-buskers';

  const goldMat = new THREE.MeshStandardMaterial({ color: '#f5ca64', roughness: 0.25, metalness: 0.8 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#c92030', roughness: 0.35 });
  const blueMat = new THREE.MeshStandardMaterial({ color: '#214585', roughness: 0.4 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f2f6fc', roughness: 0.7 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#efc7ad', roughness: 0.68 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.75 });

  // 1. Parade Floats moving smoothly along Regent Street (x = -1.6)
  const paradeGroup = new THREE.Group();
  const buildFloat = (baseColor, accentMat, zOffset) => {
    const f = new THREE.Group();
    f.position.set(-1.6, 0, zOffset);
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.85, 5.2),
      new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.45 })
    );
    deck.position.y = 0.75;
    deck.castShadow = true;
    f.add(deck);

    // Festive crown / star centerpiece
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), accentMat);
    crown.position.y = 2.25;
    f.add(crown);

    // 4 wheels
    const wGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12);
    wGeo.rotateZ(Math.PI / 2);
    for (const sx of [-1.25, 1.25]) {
      for (const sz of [-1.6, 1.6]) {
        const w = new THREE.Mesh(wGeo, darkMat);
        w.position.set(sx, 0.36, sz);
        f.add(w);
      }
    }
    return { f, crown };
  };

  const floatA = buildFloat('#9c1f2e', goldMat, -20);
  const floatB = buildFloat('#1d3f75', whiteMat, -32);
  paradeGroup.add(floatA.f, floatB.f);

  // Marching band performers behind floats
  const marchers = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.95, 8), i % 2 === 0 ? redMat : blueMat);
    body.position.y = 0.75;
    m.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), skinMat);
    head.position.y = 1.42;
    m.add(head);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.26, 8), darkMat);
    hat.position.y = 1.62;
    m.add(hat);
    m.position.set(-2.2 + (i % 2) * 1.2, 0, -26 - Math.floor(i / 2) * 1.8);
    paradeGroup.add(m);
    marchers.push(m);
  }
  group.add(paradeGroup);

  // 2. Street Musicians (Saxophone & Guitar Buskers on Regent Street sidewalks)
  const buskers = [];
  const addBusker = (x, z, ry, instrument) => {
    const b = new THREE.Group();
    b.position.set(x, SIDEWALK_HEIGHT, z);
    b.rotation.y = ry;

    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.0, 10), instrument === 'sax' ? blueMat : redMat);
    coat.position.y = 0.75;
    coat.castShadow = true;
    b.add(coat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), skinMat);
    head.position.y = 1.46;
    b.add(head);

    if (instrument === 'sax') {
      const sax = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 0.55, 8), goldMat);
      sax.position.set(0.18, 1.08, 0.25);
      sax.rotation.x = 0.45;
      b.add(sax);
    } else {
      const guitar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.1), new THREE.MeshStandardMaterial({ color: '#8f4f24', roughness: 0.6 }));
      guitar.position.set(0, 0.92, 0.28);
      guitar.rotation.z = 0.35;
      b.add(guitar);
    }
    group.add(b);
    buskers.push({ b, phase: x + z });
  };

  addBusker(-9.5, 11.5, Math.PI / 2, 'sax');
  addBusker(9.5, -19.5, -Math.PI / 2, 'guitar');

  return {
    group,
    update(dt, time) {
      // Glide parade smoothly South along Regent Street and loop
      paradeGroup.position.z += dt * 3.2;
      if (paradeGroup.position.z > 62) {
        paradeGroup.position.z = -24;
      }
      floatA.crown.rotation.y += dt * 1.2;
      floatB.crown.rotation.y -= dt * 1.2;

      for (let i = 0; i < marchers.length; i++) {
        marchers[i].position.y = Math.abs(Math.sin(time * 6 + i)) * 0.08;
      }
      for (let i = 0; i < buskers.length; i++) {
        buskers[i].b.rotation.z = Math.sin(time * 2.4 + buskers[i].phase) * 0.06;
      }
    },
  };
}
