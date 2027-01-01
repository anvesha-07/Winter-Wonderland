import * as THREE from 'three';
import {
  ROAD_HALF_WIDTH,
  SIDEWALK_OUTER_X,
  SIDEWALK_HEIGHT,
  MARKET_BOUNDS,
  MARKET_OPENING,
} from './worldLayout.js';
import {
  createWetRoadTextures,
  createCobbleSidewalkTextures,
  createShopWindowTexture,
  createSignTexture,
  createGlowTexture,
} from './textures.js';

/**
 * Shared materials across Victorian & Georgian facades for low draw overhead.
 */
function createBuildingMaterials() {
  return {
    trimStone: new THREE.MeshStandardMaterial({ color: '#ddd5c6', roughness: 0.78, metalness: 0.04 }),
    darkWood: new THREE.MeshStandardMaterial({ color: '#211c1a', roughness: 0.62, metalness: 0.08 }),
    iron: new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.45, metalness: 0.65 }),
    slateRoof: new THREE.MeshStandardMaterial({ color: '#272f3d', roughness: 0.72, metalness: 0.1 }),
    snow: new THREE.MeshStandardMaterial({ color: '#e6effa', roughness: 0.82, metalness: 0.03 }),
    brickChimney: new THREE.MeshStandardMaterial({ color: '#6b3a30', roughness: 0.88 }),
    litWindowWarm: new THREE.MeshStandardMaterial({
      color: '#ffe3a8',
      emissive: '#ffba52',
      emissiveIntensity: 1.55,
      roughness: 0.25,
    }),
    litWindowSoft: new THREE.MeshStandardMaterial({
      color: '#ffebd0',
      emissive: '#e09a48',
      emissiveIntensity: 0.95,
      roughness: 0.28,
    }),
    darkWindow: new THREE.MeshStandardMaterial({
      color: '#1b2840',
      roughness: 0.15,
      metalness: 0.55,
    }),
    wreathGreen: new THREE.MeshStandardMaterial({ color: '#1b4f38', roughness: 0.85 }),
    wreathRed: new THREE.MeshStandardMaterial({ color: '#c42330', roughness: 0.4 }),
    brass: new THREE.MeshStandardMaterial({ color: '#d8aa4a', roughness: 0.28, metalness: 0.82 }),
  };
}

/**
 * Builds a single detailed Victorian/Georgian London townhouse storefront.
 * Local front faces +Z; width along X, height along Y, depth along -Z.
 */
function buildTownhouse(shared, cfg, shopTexCache) {
  const {
    width = 11.5,
    height = 14.5,
    depth = 10.5,
    wallColor = '#c9bda8',
    shopBaseColor = '#1c332c',
    signText = 'REGENT GALLERY',
    awningColor = '#8f1f2b',
    windowTheme = 'toys',
    seed = 1,
    hasBalcony = true,
  } = cfg;

  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    color: wallColor,
    roughness: 0.84,
    metalness: 0.04,
  });
  const shopMat = new THREE.MeshStandardMaterial({
    color: shopBaseColor,
    roughness: 0.62,
    metalness: 0.08,
  });

  // Main upper building mass
  const mainBody = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    wallMat
  );
  mainBody.position.set(0, height / 2, -depth / 2);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  group.add(mainBody);

  // Ground-floor wooden shopfront surround
  const gfHeight = 4.2;
  const shopFrame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.14, gfHeight, 0.45),
    shopMat
  );
  shopFrame.position.set(0, gfHeight / 2, 0.1);
  shopFrame.receiveShadow = true;
  group.add(shopFrame);

  // Classical pilasters flanking the shopfront
  const pilasterGeo = new THREE.BoxGeometry(0.45, gfHeight + 0.15, 0.62);
  for (const sx of [-width / 2 + 0.25, width / 2 - 0.25]) {
    const pil = new THREE.Mesh(pilasterGeo, shared.trimStone);
    pil.position.set(sx, gfHeight / 2, 0.16);
    group.add(pil);
  }

  // Painted glowing shop display windows (left & right of doorway)
  const key = `${windowTheme}_${seed % 3}`;
  if (!shopTexCache.has(key)) {
    shopTexCache.set(key, createShopWindowTexture(windowTheme, seed));
  }
  const winMat = new THREE.MeshStandardMaterial({
    map: shopTexCache.get(key),
    emissive: '#ffbe6b',
    emissiveMap: shopTexCache.get(key),
    emissiveIntensity: 0.92,
    roughness: 0.18,
    metalness: 0.15,
  });

  const displayW = Math.min(3.5, width * 0.31);
  for (const side of [-1, 1]) {
    const winMesh = new THREE.Mesh(new THREE.PlaneGeometry(displayW, 2.35), winMat);
    winMesh.position.set(side * (width * 0.28), 1.85, 0.34);
    group.add(winMesh);

    // Stone sill beneath shop window
    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(displayW + 0.3, 0.22, 0.32),
      shared.trimStone
    );
    sill.position.set(side * (width * 0.28), 0.62, 0.32);
    group.add(sill);
  }

  // Central wooden doorway + Christmas wreath
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.85, 0.18), shared.darkWood);
  door.position.set(0, 1.42, 0.28);
  group.add(door);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), shared.brass);
  knob.position.set(0.45, 1.35, 0.42);
  group.add(knob);

  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.085, 8, 14), shared.wreathGreen);
  wreath.position.set(0, 2.15, 0.4);
  group.add(wreath);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), shared.wreathRed);
  bow.position.set(0, 1.85, 0.45);
  group.add(bow);

  // Fascia signboard with shop name
  const signTex = createSignTexture(signText, shopBaseColor, '#f6d584', '#d4aa4c');
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: '#3b290b',
    emissiveMap: signTex,
    emissiveIntensity: 0.42,
    roughness: 0.4,
  });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(width - 0.9, 0.85, 0.18), signMat);
  signBoard.position.set(0, 3.68, 0.36);
  group.add(signBoard);

  // Sloped fabric awning dusted with snow
  const awningMat = new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.78 });
  const awning = new THREE.Mesh(new THREE.BoxGeometry(width - 0.8, 0.12, 1.35), awningMat);
  awning.position.set(0, 3.12, 0.82);
  awning.rotation.x = 0.26;
  awning.castShadow = true;
  group.add(awning);

  const awningSnow = new THREE.Mesh(new THREE.BoxGeometry(width - 0.88, 0.08, 1.1), shared.snow);
  awningSnow.position.set(0, 3.21, 0.8);
  awningSnow.rotation.x = 0.26;
  group.add(awningSnow);

  // Stone belt courses separating floors
  const upperFloors = Math.max(2, Math.round((height - gfHeight) / 3.4));
  const floorH = (height - gfHeight - 0.5) / upperFloors;

  const belt = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.32, depth + 0.35), shared.trimStone);
  belt.position.set(0, gfHeight + 0.12, -depth / 2 + 0.1);
  group.add(belt);

  // Upper Georgian sash windows (3 or 4 columns)
  const cols = width >= 11 ? 4 : 3;
  const colSpacing = (width - 1.8) / cols;

  for (let f = 0; f < upperFloors; f++) {
    const wy = gfHeight + 0.4 + f * floorH + floorH * 0.52;
    for (let c = 0; c < cols; c++) {
      const wx = -((cols - 1) / 2) * colSpacing + c * colSpacing;
      const hash = (seed * 17 + f * 7 + c * 13) % 10;
      const wMat =
        hash < 4 ? shared.litWindowWarm : hash < 7 ? shared.litWindowSoft : shared.darkWindow;

      // Recessed dark window frame
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.02, 0.14), shared.trimStone);
      frame.position.set(wx, wy, 0.05);
      group.add(frame);

      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.74), wMat);
      pane.position.set(wx, wy, 0.14);
      group.add(pane);

      // Lintel & snow-dusted sill
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.24, 0.24), shared.trimStone);
      lintel.position.set(wx, wy + 1.08, 0.12);
      group.add(lintel);

      const wSill = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 0.28), shared.trimStone);
      wSill.position.set(wx, wy - 1.02, 0.14);
      group.add(wSill);
    }

    // Optional wrought-iron balcony on the first upper floor
    if (f === 0 && hasBalcony) {
      const balFloor = new THREE.Mesh(
        new THREE.BoxGeometry(width - 1.1, 0.18, 0.95),
        shared.trimStone
      );
      balFloor.position.set(0, gfHeight + 0.42, 0.52);
      balFloor.castShadow = true;
      group.add(balFloor);

      const railTop = new THREE.Mesh(
        new THREE.BoxGeometry(width - 1.1, 0.08, 0.08),
        shared.iron
      );
      railTop.position.set(0, gfHeight + 1.25, 0.94);
      group.add(railTop);

      const railSnow = new THREE.Mesh(
        new THREE.BoxGeometry(width - 1.15, 0.08, 0.12),
        shared.snow
      );
      railSnow.position.set(0, gfHeight + 1.32, 0.94);
      group.add(railSnow);

      const picketGeo = new THREE.BoxGeometry(0.05, 0.78, 0.05);
      const picketCount = Math.floor(width * 1.4);
      for (let p = 0; p <= picketCount; p++) {
        const px = -(width - 1.2) / 2 + (p / picketCount) * (width - 1.2);
        const picket = new THREE.Mesh(picketGeo, shared.iron);
        picket.position.set(px, gfHeight + 0.85, 0.94);
        group.add(picket);
      }

      // Garlands along the balcony front
      const garland = new THREE.Mesh(
        new THREE.BoxGeometry(width - 1.15, 0.18, 0.18),
        shared.wreathGreen
      );
      garland.position.set(0, gfHeight + 1.16, 0.96);
      group.add(garland);
    }
  }

  // Ornate roofline cornice
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.55, 0.52, depth + 0.55),
    shared.trimStone
  );
  cornice.position.set(0, height + 0.12, -depth / 2 + 0.12);
  group.add(cornice);

  // Mansard slate roof + thick winter snow blanket
  const roofH = 2.6;
  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.48, width * 0.62, roofH, 4),
    shared.slateRoof
  );
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.12, 1, depth / width * 1.05);
  roof.position.set(0, height + roofH / 2 + 0.3, -depth / 2);
  group.add(roof);

  const roofSnow = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.1, 0.38, depth + 0.1),
    shared.snow
  );
  roofSnow.position.set(0, height + 0.54, -depth / 2);
  group.add(roofSnow);

  // Classic London chimney stack with clay pots
  const chim = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 1.1), shared.brickChimney);
  chim.position.set((seed % 2 === 0 ? 1 : -1) * (width * 0.28), height + roofH + 0.3, -depth * 0.35);
  group.add(chim);
  for (const ox of [-0.32, 0.32]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.55, 8), shared.brickChimney);
    pot.position.set(
      chim.position.x + ox,
      chim.position.y + 1.32,
      chim.position.z
    );
    group.add(pot);
  }

  return group;
}

/**
 * Builds a white zebra pedestrian crossing with striped Belisha beacons
 * and glowing amber globes.
 */
function buildCrosswalk(zPos, glowTex) {
  const group = new THREE.Group();
  const stripeMat = new THREE.MeshStandardMaterial({
    color: '#dce4ef',
    roughness: 0.42,
    metalness: 0.05,
  });

  const stripeCount = 9;
  const stripeWidth = 0.72;
  const stripeLen = 3.2;
  for (let i = 0; i < stripeCount; i++) {
    const x = -ROAD_HALF_WIDTH + 1.4 + (i / (stripeCount - 1)) * (ROAD_HALF_WIDTH * 2 - 2.8);
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(stripeWidth, stripeLen), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(x, 0.015, zPos);
    stripe.receiveShadow = true;
    group.add(stripe);
  }

  // Belisha beacons on both sidewalks
  const blackMat = new THREE.MeshStandardMaterial({ color: '#1a1d24', roughness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#eceef2', roughness: 0.55 });
  const globeMat = new THREE.MeshStandardMaterial({
    color: '#ffce54',
    emissive: '#ff9d22',
    emissiveIntensity: 2.2,
    roughness: 0.18,
  });

  const beacons = [];
  for (const side of [-1, 1]) {
    const pole = new THREE.Group();
    pole.position.set(side * (ROAD_HALF_WIDTH + 0.55), SIDEWALK_HEIGHT, zPos);

    for (let s = 0; s < 6; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.42, 10),
        s % 2 === 0 ? blackMat : whiteMat
      );
      seg.position.y = 0.21 + s * 0.42;
      seg.castShadow = true;
      pole.add(seg);
    }

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), globeMat.clone());
    globe.position.y = 2.75;
    pole.add(globe);

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#ffae38',
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sprite.position.y = 2.75;
    sprite.scale.set(1.65, 1.65, 1);
    pole.add(sprite);

    group.add(pole);
    beacons.push({ globe, sprite, phase: side > 0 ? 0.5 : 0 });
  }

  return { group, beacons };
}

/**
 * Builds Regent Street: wet reflective boulevard, curbs, snow-dusted sidewalks,
 * zebra crossings, wet-road reflection pools, Victorian/Georgian buildings,
 * and the surrounding Covent Garden market townhouses.
 */
export function createLondonCity() {
  const group = new THREE.Group();
  group.name = 'london-city';
  const boxColliders = [];
  const beacons = [];

  const shared = createBuildingMaterials();
  const shopTexCache = new Map();
  const glowTex = createGlowTexture(
    'rgba(255, 232, 178, 0.95)',
    'rgba(255, 175, 78, 0.36)',
    'rgba(255, 120, 30, 0.0)'
  );

  // 1. Far winter snow apron under the whole city so horizon blends seamlessly
  const baseSnow = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260),
    new THREE.MeshStandardMaterial({ color: '#c9d7ea', roughness: 0.88 })
  );
  baseSnow.rotation.x = -Math.PI / 2;
  baseSnow.position.y = -0.08;
  baseSnow.receiveShadow = true;
  group.add(baseSnow);

  // 2. Wet reflective Regent Street road surface
  const roadLen = 104;
  const roadCenterZ = -10;
  const { map: roadMap, roughnessMap: roadRough } = createWetRoadTextures();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadMap,
    roughnessMap: roadRough,
    roughness: 0.42,
    metalness: 0.28,
    envMapIntensity: 1.45,
  });
  const roadMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(ROAD_HALF_WIDTH * 2, roadLen),
    roadMat
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, roadCenterZ);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // Dashed London center road markings
  const dashMat = new THREE.MeshStandardMaterial({ color: '#cfd6e2', roughness: 0.52 });
  for (let z = 34; z >= -52; z -= 5.2) {
    if (Math.abs(z - 10) < 3.2 || Math.abs(z - -24) < 3.2) continue;
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2.6), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.012, z);
    group.add(dash);
  }

  // Subtle elongated warm light reflection streaks on the wet road
  const refPlaneGeo = new THREE.PlaneGeometry(4.2, 10.5);
  const warmRefMat = new THREE.MeshBasicMaterial({
    map: createGlowTexture(
      'rgba(255, 206, 120, 0.34)',
      'rgba(255, 160, 68, 0.14)',
      'rgba(255, 120, 30, 0.0)'
    ),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (let z = 28; z >= -46; z -= 11) {
    for (const side of [-1, 1]) {
      const ref = new THREE.Mesh(refPlaneGeo, warmRefMat);
      ref.rotation.x = -Math.PI / 2;
      ref.position.set(side * 4.4, 0.02, z);
      group.add(ref);
    }
  }

  // Two pedestrian zebra crossings with glowing Belisha beacons
  for (const cz of [10, -24]) {
    const cw = buildCrosswalk(cz, glowTex);
    group.add(cw.group);
    beacons.push(...cw.beacons);
  }

  // 3. Raised snow-dusted sidewalks + stone curbs
  const sidewalkTex = createCobbleSidewalkTextures(2, 18, 0.45);
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: sidewalkTex,
    roughness: 0.72,
    metalness: 0.06,
  });
  const curbMat = new THREE.MeshStandardMaterial({ color: '#9ca7b8', roughness: 0.75 });
  const sideW = SIDEWALK_OUTER_X - ROAD_HALF_WIDTH;

  // West sidewalk (continuous)
  const westWalk = new THREE.Mesh(new THREE.BoxGeometry(sideW, SIDEWALK_HEIGHT, roadLen), sidewalkMat);
  westWalk.position.set(-(ROAD_HALF_WIDTH + sideW / 2), SIDEWALK_HEIGHT / 2, roadCenterZ);
  westWalk.receiveShadow = true;
  group.add(westWalk);

  const westCurb = new THREE.Mesh(new THREE.BoxGeometry(0.28, SIDEWALK_HEIGHT + 0.03, roadLen), curbMat);
  westCurb.position.set(-ROAD_HALF_WIDTH, SIDEWALK_HEIGHT / 2, roadCenterZ);
  group.add(westCurb);

  // East sidewalk (continuous along road + merges into Covent Garden plaza)
  const eastWalk = new THREE.Mesh(new THREE.BoxGeometry(sideW, SIDEWALK_HEIGHT, roadLen), sidewalkMat);
  eastWalk.position.set(ROAD_HALF_WIDTH + sideW / 2, SIDEWALK_HEIGHT / 2, roadCenterZ);
  eastWalk.receiveShadow = true;
  group.add(eastWalk);

  const eastCurb = new THREE.Mesh(new THREE.BoxGeometry(0.28, SIDEWALK_HEIGHT + 0.03, roadLen), curbMat);
  eastCurb.position.set(ROAD_HALF_WIDTH, SIDEWALK_HEIGHT / 2, roadCenterZ);
  group.add(eastCurb);

  // Covent Garden market cobblestone plaza surface
  const plazaW = MARKET_BOUNDS.maxX - MARKET_BOUNDS.minX;
  const plazaD = MARKET_BOUNDS.maxZ - MARKET_BOUNDS.minZ;
  const plazaTex = createCobbleSidewalkTextures(7, 7, 0.34);
  const plazaMesh = new THREE.Mesh(
    new THREE.BoxGeometry(plazaW, SIDEWALK_HEIGHT, plazaD),
    new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.68, metalness: 0.08 })
  );
  plazaMesh.position.set(
    (MARKET_BOUNDS.minX + MARKET_BOUNDS.maxX) / 2,
    SIDEWALK_HEIGHT / 2,
    (MARKET_BOUNDS.minZ + MARKET_BOUNDS.maxZ) / 2
  );
  plazaMesh.receiveShadow = true;
  group.add(plazaMesh);

  // 4. West Side Victorian & Georgian Shopping Row (faces +X)
  const westShops = [
    { z: 30, w: 12, h: 15.2, wall: '#cfc3ae', shop: '#183329', sign: 'MAYFAIR TEA', awning: '#1f4d3b', theme: 'bakery' },
    { z: 18, w: 11.8, h: 16.5, wall: '#b89f8d', shop: '#5e1a22', sign: 'REGENT TOYS', awning: '#9c202c', theme: 'toys' },
    { z: 6, w: 12, h: 14.2, wall: '#d6cdb8', shop: '#1b2842', sign: 'ROYAL BOOKS', awning: '#1d3666', theme: 'books' },
    { z: -6, w: 11.8, h: 17.4, wall: '#a86d5f', shop: '#1f2622', sign: 'ST. JAMES JEWELS', awning: '#2a3530', theme: 'jewelry' },
    { z: -18, w: 12, h: 15.0, wall: '#c7bdac', shop: '#612529', sign: 'WINTER BAKERY', awning: '#9e2630', theme: 'bakery' },
    { z: -30, w: 11.8, h: 16.2, wall: '#9eabba', shop: '#1d2d3d', sign: 'PICCADILLY CO.', awning: '#1e3a5c', theme: 'toys' },
    { z: -42, w: 12, h: 15.5, wall: '#d0c0a5', shop: '#243a2e', sign: 'FORTNUM GIFTS', awning: '#1d523d', theme: 'books' },
  ];

  westShops.forEach((s, idx) => {
    const b = buildTownhouse(
      shared,
      {
        width: s.w,
        height: s.h,
        depth: 10.5,
        wallColor: s.wall,
        shopBaseColor: s.shop,
        signText: s.sign,
        awningColor: s.awning,
        windowTheme: s.theme,
        seed: idx + 1,
        hasBalcony: idx % 2 === 0,
      },
      shopTexCache
    );
    b.position.set(-SIDEWALK_OUTER_X, SIDEWALK_HEIGHT, s.z);
    b.rotation.y = Math.PI / 2;
    group.add(b);

    boxColliders.push({
      minX: -SIDEWALK_OUTER_X - 10.5,
      maxX: -SIDEWALK_OUTER_X + 0.5,
      minZ: s.z - s.w / 2,
      maxZ: s.z + s.w / 2,
    });
  });

  // 5. East Side Shopping Row (leaves wide promenade opening z = -18..+6 into Covent Garden!)
  const eastShops = [
    { z: 29, w: 11.5, h: 15.4, wall: '#cbbca5', shop: '#4f1b24', sign: 'THE CANDY SHOP', awning: '#8c222e', theme: 'bakery' },
    { z: 17.5, w: 11.2, h: 16.4, wall: '#b5a898', shop: '#16302a', sign: 'LONDON GIFTS', awning: '#1e4f3f', theme: 'toys' },
    // <-- Market Promenade Opening here (z from 6 down to -18) -->
    { z: -26, w: 11.5, h: 15.8, wall: '#d1c4ad', shop: '#1c2b47', sign: 'SAVILE TAILORS', awning: '#213863', theme: 'jewelry' },
    { z: -38, w: 12, h: 16.8, wall: '#a86b5c', shop: '#591e23', sign: 'CHELSEA BOOKS', awning: '#8f222d', theme: 'books' },
  ];

  eastShops.forEach((s, idx) => {
    const b = buildTownhouse(
      shared,
      {
        width: s.w,
        height: s.h,
        depth: 10.5,
        wallColor: s.wall,
        shopBaseColor: s.shop,
        signText: s.sign,
        awningColor: s.awning,
        windowTheme: s.theme,
        seed: idx + 20,
        hasBalcony: idx % 2 === 1,
      },
      shopTexCache
    );
    b.position.set(SIDEWALK_OUTER_X, SIDEWALK_HEIGHT, s.z);
    b.rotation.y = -Math.PI / 2;
    group.add(b);

    boxColliders.push({
      minX: SIDEWALK_OUTER_X - 0.5,
      maxX: SIDEWALK_OUTER_X + 10.5,
      minZ: s.z - s.w / 2,
      maxZ: s.z + s.w / 2,
    });
  });

  // 6. North Landmark Facade framing the end of Regent Street (sits gracefully below the moon!)
  const northFacade = [
    { x: -12, w: 12, h: 13.5, wall: '#cfc3ae', shop: '#192a40', sign: 'OXFORD CIRCUS', awning: '#1f3657', theme: 'jewelry' },
    { x: 0, w: 12.2, h: 14.8, wall: '#d8ceb9', shop: '#611d26', sign: 'REGENT PALACE', awning: '#962230', theme: 'toys' },
    { x: 12, w: 12, h: 13.2, wall: '#b8aa98', shop: '#18362c', sign: 'WINTER ARCADE', awning: '#1e523f', theme: 'bakery' },
  ];
  northFacade.forEach((s, idx) => {
    const b = buildTownhouse(
      shared,
      {
        width: s.w,
        height: s.h,
        depth: 10,
        wallColor: s.wall,
        shopBaseColor: s.shop,
        signText: s.sign,
        awningColor: s.awning,
        windowTheme: s.theme,
        seed: idx + 40,
        hasBalcony: idx === 1,
      },
      shopTexCache
    );
    b.position.set(s.x, SIDEWALK_HEIGHT, -53);
    group.add(b);

    boxColliders.push({
      minX: s.x - s.w / 2,
      maxX: s.x + s.w / 2,
      minZ: -63,
      maxZ: -52.5,
    });
  });

  // 7. Covent Garden Perimeter Georgian Townhouses (North, East, South sides)
  const marketNorth = [
    { x: 29.8, sign: 'COVENT ARCADE', wall: '#c7b8a3', shop: '#1a332a', awning: '#1f4f3c', theme: 'bakery' },
    { x: 41.6, sign: 'OPERA HOUSE CAFE', wall: '#d6c8b0', shop: '#5c1f27', awning: '#942533', theme: 'books' },
  ];
  marketNorth.forEach((s, idx) => {
    const b = buildTownhouse(
      shared,
      { width: 12, height: 14.5, depth: 9.5, wallColor: s.wall, shopBaseColor: s.shop, signText: s.sign, awningColor: s.awning, windowTheme: s.theme, seed: idx + 60, hasBalcony: true },
      shopTexCache
    );
    b.position.set(s.x, SIDEWALK_HEIGHT, MARKET_BOUNDS.minZ);
    group.add(b);
    boxColliders.push({ minX: s.x - 6, maxX: s.x + 6, minZ: MARKET_BOUNDS.minZ - 9.5, maxZ: MARKET_BOUNDS.minZ + 0.5 });
  });

  // Add charming warm sash windows on the exposed side walls flanking the market entrance
  const sideWinSpecs = [
    { x: 18.2, z: -20.15, ry: 0, floors: 3 },
    { x: 18.2, z: 11.75, ry: Math.PI, floors: 3 },
  ];
  for (const sw of sideWinSpecs) {
    for (let f = 0; f < sw.floors; f++) {
      const wy = SIDEWALK_HEIGHT + 5.6 + f * 3.35;
      for (const ox of [-2.4, 2.4]) {
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.98, 0.14), shared.trimStone);
        wFrame.position.set(sw.x + ox, wy, sw.z);
        wFrame.rotation.y = sw.ry;
        group.add(wFrame);
        const wPane = new THREE.Mesh(
          new THREE.PlaneGeometry(1.16, 1.7),
          (f + (ox > 0 ? 1 : 0)) % 2 === 0 ? shared.litWindowWarm : shared.litWindowSoft
        );
        wPane.position.set(sw.x + ox, wy, sw.z + (sw.ry === 0 ? 0.09 : -0.09));
        wPane.rotation.y = sw.ry;
        group.add(wPane);
      }
    }
  }

  const marketEast = [
    { z: -18, sign: 'ROYAL TEA ROOM', wall: '#b87d6b', shop: '#1d2d45', awning: '#223b63', theme: 'bakery' },
    { z: -6, sign: 'MARKET HALL', wall: '#d4c9b2', shop: '#18382c', awning: '#1f5440', theme: 'toys' },
    { z: 6, sign: 'FLORAL STREET', wall: '#cbbca4', shop: '#591e27', awning: '#8c2231', theme: 'jewelry' },
  ];
  marketEast.forEach((s, idx) => {
    const b = buildTownhouse(
      shared,
      { width: 12, height: 15.2, depth: 9.5, wallColor: s.wall, shopBaseColor: s.shop, signText: s.sign, awningColor: s.awning, windowTheme: s.theme, seed: idx + 70, hasBalcony: idx === 1 },
      shopTexCache
    );
    b.position.set(MARKET_BOUNDS.maxX, SIDEWALK_HEIGHT, s.z);
    b.rotation.y = -Math.PI / 2;
    group.add(b);
    boxColliders.push({ minX: MARKET_BOUNDS.maxX - 0.5, maxX: MARKET_BOUNDS.maxX + 9.5, minZ: s.z - 6, maxZ: s.z + 6 });
  });

  const marketSouth = [
    { x: 29.8, sign: 'TINSEL EMPORIUM', wall: '#c4b8a5', shop: '#572027', awning: '#8a2230', theme: 'toys' },
    { x: 41.6, sign: 'COCOA & SPICE', wall: '#d0c2a8', shop: '#19362c', awning: '#1f4f3c', theme: 'bakery' },
  ];
  marketSouth.forEach((s, idx) => {
    const b = buildTownhouse(
      shared,
      { width: 12, height: 14.0, depth: 9.5, wallColor: s.wall, shopBaseColor: s.shop, signText: s.sign, awningColor: s.awning, windowTheme: s.theme, seed: idx + 80, hasBalcony: false },
      shopTexCache
    );
    b.position.set(s.x, SIDEWALK_HEIGHT, MARKET_BOUNDS.maxZ);
    b.rotation.y = Math.PI;
    group.add(b);
    boxColliders.push({ minX: s.x - 6, maxX: s.x + 6, minZ: MARKET_BOUNDS.maxZ - 0.5, maxZ: MARKET_BOUNDS.maxZ + 9.5 });
  });

  // Subtle decorative stone entrance bollards framing the Covent Garden opening
  const bollardGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.9, 8);
  const bollardMat = shared.iron;
  for (const bz of [MARKET_OPENING.minZ + 1.2, MARKET_OPENING.maxZ - 1.2]) {
    const bol = new THREE.Mesh(bollardGeo, bollardMat);
    bol.position.set(SIDEWALK_OUTER_X - 0.35, SIDEWALK_HEIGHT + 0.45, bz);
    bol.castShadow = true;
    group.add(bol);
  }

  return {
    group,
    boxColliders,
    update(time) {
      // Gentle rhythmic blink on London zebra crossing Belisha beacons
      for (let i = 0; i < beacons.length; i++) {
        const b = beacons[i];
        const pulse = 0.65 + 0.35 * Math.sin(time * 3.8 + b.phase);
        b.globe.material.emissiveIntensity = 1.2 + pulse * 1.6;
        b.sprite.material.opacity = 0.32 + pulse * 0.45;
      }
    },
  };
}
