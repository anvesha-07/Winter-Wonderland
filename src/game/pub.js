import * as THREE from 'three';
import { createSignTexture } from './textures.js';
import { createArticulatedHuman } from './humanoid.js';

export const PUB_DRINKS = [
  { id: 'mulled-wine', name: 'Spiced Mulled Wine', price: 8, desc: 'Warm red wine with cinnamon & star anise.' },
  { id: 'prosecco', name: 'Sparkling Prosecco', price: 12, desc: 'Chilled golden flute for New Year toasts.' },
  { id: 'cider', name: 'Hot Spiced Cider', price: 6, desc: 'Sweet Somerset apple cider with cloves.' },
  { id: 'rum', name: 'Hot Buttered Rum', price: 10, desc: 'Rich winter warmer with nutmeg.' },
];

/**
 * Traditional British Pub ("The Crown & Lantern") with a spacious,
 * lively Christmas & New Year party interior:
 * - Large wooden bar counter + 3D wine bottles & glasses on illuminated shelves
 * - Glowing fireplace, pendant lamps, Christmas tree & garlands
 * - DJ corner with speakers & colourful rotating party lights
 * - Dancing couples, cheering patrons, seated customers & bartender
 * - Interactive Pub Television & Bartender drink ordering
 */
export function createBritishPub() {
  const group = new THREE.Group();
  group.name = 'british-pub';

  const woodDark = new THREE.MeshStandardMaterial({ color: '#3e2517', roughness: 0.85 });
  const woodWarm = new THREE.MeshStandardMaterial({ color: '#6b3f24', roughness: 0.78 });
  const brickMat = new THREE.MeshStandardMaterial({ color: '#78342b', roughness: 0.88 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#dfd4c1', roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#edf4fc', roughness: 0.82 });
  const warmGlass = new THREE.MeshStandardMaterial({
    color: '#ffe5a8',
    emissive: '#ffaa44',
    emissiveIntensity: 1.5,
  });
  const greenMat = new THREE.MeshStandardMaterial({ color: '#1b4f38', roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f5ca64', roughness: 0.25, metalness: 0.8 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#b8212e', roughness: 0.5 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#efc7ad', roughness: 0.68 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#181a20', roughness: 0.6 });

  // 1. EXTERIOR PUB BUILDING (x = -19.5, z = 42, facing +X)
  const ext = new THREE.Group();
  ext.position.set(-19.5, 0, 42);

  const body = new THREE.Mesh(new THREE.BoxGeometry(9, 8.2, 11), brickMat);
  body.position.set(-4.5, 4.1, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  ext.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.2, 4), woodDark);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(-4.5, 9.8, 0);
  ext.add(roof);

  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.3, 11.2), snowMat);
  roofSnow.position.set(-4.5, 8.3, 0);
  ext.add(roofSnow);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.7, 1.6), woodDark);
  door.position.set(0.05, 1.35, 0);
  ext.add(door);

  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 12), greenMat);
  wreath.rotation.y = Math.PI / 2;
  wreath.position.set(0.22, 2.0, 0);
  ext.add(wreath);

  for (const wz of [-3.2, 3.2]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.0), warmGlass);
    win.rotation.y = Math.PI / 2;
    win.position.set(0.04, 1.85, wz);
    ext.add(win);

    const upWin = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), warmGlass);
    upWin.rotation.y = Math.PI / 2;
    upWin.position.set(0.04, 5.5, wz);
    ext.add(upWin);
  }

  const signTex = createSignTexture('THE CROWN PUB', '#1a2e25', '#f7da88', '#d4a64a');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.85, 5.2),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: '#3d2808', emissiveMap: signTex, emissiveIntensity: 0.7 })
  );
  sign.position.set(0.2, 3.6, 0);
  ext.add(sign);
  group.add(ext);

  // 2. SPACIOUS INTERIOR PUB ROOM (x = -48, y = 0, z = 42, 20m x 16m)
  const intl = new THREE.Group();
  const IX = -48;
  const IZ = 42;
  intl.position.set(IX, 0, IZ);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), woodWarm);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.02;
  floor.receiveShadow = true;
  intl.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), woodDark);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 6.6;
  intl.add(ceiling);

  const addWall = (x, z, w, d) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 6.6, d), creamMat);
    wall.position.set(x, 3.3, z);
    intl.add(wall);
  };
  addWall(0, -8, 20, 0.3);
  addWall(0, 8, 20, 0.3);
  addWall(-10, 0, 0.3, 16);
  addWall(10, 0, 0.3, 16);

  // Exit door on East wall (+9.8)
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.8, 1.8), woodDark);
  exitDoor.position.set(9.8, 1.4, 0);
  intl.add(exitDoor);

  // Large Wooden Bar Counter + Back-Bar Wine Shelves (North wall, z = -5.4)
  const bar = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.15, 1.3), woodDark);
  bar.position.set(0, 0.575, -5.2);
  intl.add(bar);

  // Bar stools
  for (const sx of [-2.8, -1.0, 1.0, 2.8]) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.75, 10), woodWarm);
    stool.position.set(sx, 0.375, -4.1);
    intl.add(stool);
  }

  // Illuminated Wine Shelf behind bar with 3D wine bottles & glasses
  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.8, 0.3), woodDark);
  shelfBack.position.set(0, 2.3, -7.6);
  intl.add(shelfBack);

  const bottleCols = ['#1c5e3a', '#7a1924', '#c97e28', '#224b78'];
  const bottleGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.38, 8);
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 12; i++) {
      const b = new THREE.Mesh(
        bottleGeo,
        new THREE.MeshStandardMaterial({ color: bottleCols[(i + row) % bottleCols.length], roughness: 0.2 })
      );
      b.position.set(-3.2 + i * 0.58, 1.8 + row * 0.85, -7.3);
      intl.add(b);
    }
  }

  // 3D Wine glasses on bar counter
  const glassGeo = new THREE.CylinderGeometry(0.06, 0.03, 0.18, 8);
  for (const gx of [-2.2, -0.6, 1.4, 2.6]) {
    const gl = new THREE.Mesh(glassGeo, warmGlass);
    gl.position.set(gx, 1.24, -5.1);
    intl.add(gl);
  }

  // Brass Beer Taps on bar counter
  for (const tx of [-1.4, -0.4, 0.6]) {
    const tapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 8), goldMat);
    tapBase.position.set(tx, 1.36, -5.2);
    intl.add(tapBase);
  }

  // Bartender behind the bar (articulated human)
  const bartender = createArticulatedHuman({ coatColor: '#b8212e', scarfColor: '#f5e8d2', prop: 'glass' });
  bartender.root.position.set(0, 0, -6.4);
  intl.add(bartender.root);

  // Glowing Brick Fireplace on East-North corner (x = 7.8, z = -5.5)
  const fp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 1.4), brickMat);
  fp.position.set(7.8, 1.3, -6.8);
  intl.add(fp);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 8), new THREE.MeshBasicMaterial({ color: '#ffae42' }));
  fire.position.set(7.8, 0.7, -6.0);
  intl.add(fire);

  // Tables, Chairs & 3D Wine Glasses
  for (const [tx, tz] of [[-5.2, 2.4], [4.6, 2.6]]) {
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 12), woodWarm);
    tbl.position.set(tx, 0.78, tz);
    intl.add(tbl);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.78, 8), woodDark);
    leg.position.set(tx, 0.39, tz);
    intl.add(leg);

    const wg = new THREE.Mesh(glassGeo, warmGlass);
    wg.position.set(tx + 0.25, 0.92, tz);
    intl.add(wg);

    for (const cx of [-1.25, 1.25]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.45), woodDark);
      seat.position.set(tx + cx, 0.46, tz);
      intl.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.45), woodDark);
      back.position.set(tx + cx + (cx > 0 ? 0.18 : -0.18), 0.72, tz);
      intl.add(back);
    }
  }

  // DJ Corner & Speakers (South-West corner x = -7.6, z = -5.6)
  const djBooth = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.2), darkMat);
  djBooth.position.set(-7.6, 0.55, -6.2);
  intl.add(djBooth);
  const djNpc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.0, 8), new THREE.MeshStandardMaterial({ color: '#4cc9f0' }));
  djNpc.position.set(-7.6, 1.0, -7.0);
  intl.add(djNpc);

  for (const sx of [-9.0, -6.2]) {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.6), darkMat);
    spk.position.set(sx, 0.7, -6.4);
    intl.add(spk);
  }

  // Pub Christmas Tree in South-East corner (x = 7.6, z = 5.4)
  const tree = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.6, 9), greenMat);
  tree.position.set(7.6, 1.9, 5.4);
  intl.add(tree);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
  star.position.set(7.6, 3.9, 5.4);
  intl.add(star);

  // Interactive Pub Television on West wall (-9.7, 2.8, 0)
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.8, 3.1), darkMat);
  tvFrame.position.set(-9.7, 2.8, 0);
  intl.add(tvFrame);
  const tvTex = createSignTexture('NEW YEAR LIVE TV · PRESS E', '#0e1d38', '#ffe494', '#4cc9f0');
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.55), new THREE.MeshBasicMaterial({ map: tvTex }));
  tvScreen.rotation.y = Math.PI / 2;
  tvScreen.position.set(-9.56, 2.8, 0);
  intl.add(tvScreen);

  // Warm Pub Lights + Colourful Party Spotlights
  const pubLight = new THREE.PointLight('#ffca7a', 28, 24, 1.1);
  pubLight.position.set(0, 5.6, 0);
  intl.add(pubLight);

  const partyLightA = new THREE.PointLight('#ff4d94', 12, 16, 1.3);
  partyLightA.position.set(-5, 4.8, -2);
  intl.add(partyLightA);

  const partyLightB = new THREE.PointLight('#4cc9f0', 12, 16, 1.3);
  partyLightB.position.set(4, 4.8, 2);
  intl.add(partyLightB);

  // Dancing & Cheering Party NPCs (articulated humans)
  const dancers = [];
  const dancerSpecs = [
    [-2.4, 0.5, '#244b78', 'glass'],
    [-1.2, 1.0, '#c92e46', null],
    [1.4, -0.8, '#1e523e', 'glass'],
    [2.5, -0.3, '#8a4f24', null],
    [-5.2, 3.7, '#732544', 'phone'],
    [4.6, 1.3, '#2d4b78', 'glass'],
  ];
  for (const [px, pz, col, prop] of dancerSpecs) {
    const h = createArticulatedHuman({ coatColor: col, prop });
    h.root.position.set(px, 0, pz);
    intl.add(h.root);
    dancers.push({ p: h.root, joints: h.joints, phase: px * 0.7 + pz });
  }

  group.add(intl);

  const boxColliders = [
    { minX: -28.5, maxX: -19.2, minZ: 36.5, maxZ: 47.5 },
    { minX: IX - 4.2, maxX: IX + 4.2, minZ: IZ - 6.0, maxZ: IZ - 4.4 },
    { minX: IX - 6.2, maxX: IX - 4.2, minZ: IZ + 1.4, maxZ: IZ + 3.4 },
    { minX: IX + 3.6, maxX: IX + 5.6, minZ: IZ + 1.6, maxZ: IZ + 3.6 },
  ];

  return {
    group,
    boxColliders,
    getPrompt(playerPos, insidePub) {
      if (!insidePub) {
        if (Math.hypot(playerPos.x - -18.2, playerPos.z - 42) < 3.4) {
          return { type: 'pub-enter', label: 'to enter The Crown Pub' };
        }
        return null;
      }
      if (Math.hypot(playerPos.x - (IX + 8.6), playerPos.z - IZ) < 2.8) {
        return { type: 'pub-exit', label: 'to exit Pub' };
      }
      if (Math.hypot(playerPos.x - (IX - 8.0), playerPos.z - IZ) < 3.4) {
        return { type: 'pub-tv', label: 'to watch Pub Television' };
      }
      if (Math.hypot(playerPos.x - IX, playerPos.z - (IZ - 3.6)) < 3.2) {
        return { type: 'pub-bartender', label: 'to order Drinks from Bartender' };
      }
      return null;
    },
    getInteriorSpawn() {
      return { x: IX + 6.5, y: 0.05, z: IZ };
    },
    getExteriorSpawn() {
      return { x: -17.6, y: 0.0, z: 42 };
    },
    isInsideBounds(pos) {
      return pos.x < -34;
    },
    update(time) {
      bartender.root.rotation.y = Math.sin(time * 1.4) * 0.3;
      bartender.joints.rightArm.rotation.x = -0.7 + Math.sin(time * 2.5) * 0.25;
      djNpc.position.y = 1.0 + Math.abs(Math.sin(time * 5.0)) * 0.08;
      fire.scale.y = 0.9 + Math.sin(time * 9.0) * 0.18;
      partyLightA.intensity = 10 + Math.sin(time * 3.5) * 4;
      partyLightB.intensity = 10 + Math.cos(time * 3.5) * 4;

      for (let i = 0; i < dancers.length; i++) {
        const d = dancers[i];
        d.p.position.y = Math.abs(Math.sin(time * 4.5 + d.phase)) * 0.09;
        d.p.rotation.y = Math.sin(time * 2.2 + d.phase) * 0.45;
        d.joints.leftArm.rotation.x = -0.8 + Math.sin(time * 4.2 + d.phase) * 0.4;
        d.joints.rightArm.rotation.x = -0.9 + Math.cos(time * 4.2 + d.phase) * 0.4;
      }
    },
  };
}
