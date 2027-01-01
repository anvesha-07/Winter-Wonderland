import * as THREE from 'three';
import {
  ROAD_HALF_WIDTH,
  SIDEWALK_HEIGHT,
  MARKET_BOUNDS,
  MARKET_OPENING,
} from './worldLayout.js';
import {
  createGlowTexture,
  createSignTexture,
  createLondonStreetSignTexture,
  createRoundelTexture,
} from './textures.js';

function createSharedLandmarkMaterials() {
  return {
    londonRed: new THREE.MeshStandardMaterial({
      color: '#c91b26',
      roughness: 0.28,
      metalness: 0.35,
      envMapIntensity: 1.2,
    }),
    taxiBlack: new THREE.MeshStandardMaterial({
      color: '#14171f',
      roughness: 0.18,
      metalness: 0.65,
      envMapIntensity: 1.6,
    }),
    castIron: new THREE.MeshStandardMaterial({
      color: '#1b2622',
      roughness: 0.45,
      metalness: 0.68,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: '#d8e0eb',
      roughness: 0.18,
      metalness: 0.88,
    }),
    rubber: new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.88 }),
    snow: new THREE.MeshStandardMaterial({ color: '#ebf2fc', roughness: 0.82 }),
    gold: new THREE.MeshStandardMaterial({
      color: '#f0c45c',
      roughness: 0.28,
      metalness: 0.78,
    }),
    warmGlass: new THREE.MeshStandardMaterial({
      color: '#ffe8b5',
      emissive: '#ffbc54',
      emissiveIntensity: 1.65,
      roughness: 0.2,
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: '#fff8de',
      emissive: '#ffeaad',
      emissiveIntensity: 3.0,
    }),
    taillight: new THREE.MeshStandardMaterial({
      color: '#ff4f54',
      emissive: '#ff1f29',
      emissiveIntensity: 2.5,
    }),
    taxiSign: new THREE.MeshStandardMaterial({
      color: '#ffcf6b',
      emissive: '#ffa629',
      emissiveIntensity: 2.4,
      roughness: 0.2,
    }),
    darkWood: new THREE.MeshStandardMaterial({ color: '#4f3321', roughness: 0.82 }),
  };
}

/**
 * Iconic British K6 Red Telephone Booth with domed roof, glazed mullions,
 * warm interior glow, and snow cap.
 */
function buildTelephoneBooth(mats, glowTex) {
  const booth = new THREE.Group();
  const w = 1.15;
  const h = 2.65;

  // Stone/black plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.16, w + 0.12), mats.rubber);
  base.position.y = 0.08;
  booth.add(base);

  // Lower red panels
  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, 0.65, w), mats.londonRed);
  lower.position.y = 0.48;
  lower.castShadow = true;
  booth.add(lower);

  // Glowing glazed core
  const glassCore = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, 1.55, w - 0.14), mats.warmGlass);
  glassCore.position.y = 1.55;
  booth.add(glassCore);

  // 4 corner red pillars
  const pillarGeo = new THREE.BoxGeometry(0.14, 1.65, 0.14);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = new THREE.Mesh(pillarGeo, mats.londonRed);
      p.position.set(sx * (w / 2 - 0.07), 1.6, sz * (w / 2 - 0.07));
      p.castShadow = true;
      booth.add(p);
    }
  }

  // Thin horizontal & vertical mullions on all 4 sides
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.05, w + 0.02), mats.londonRed);
  for (const my of [1.22, 1.72, 2.22]) {
    const bar = hBar.clone();
    bar.position.y = my;
    booth.add(bar);
  }

  // Top fascia collar + domed roof
  const topCollar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.24, w + 0.08), mats.londonRed);
  topCollar.position.y = 2.48;
  booth.add(topCollar);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(w * 0.56, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.londonRed
  );
  dome.scale.set(1, 0.45, 1);
  dome.position.y = 2.58;
  booth.add(dome);

  const snowCap = new THREE.Mesh(
    new THREE.SphereGeometry(w * 0.49, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.snow
  );
  snowCap.scale.set(1, 0.34, 1);
  snowCap.position.y = 2.66;
  booth.add(snowCap);

  // Subtle golden interior halo
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffd080',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.y = 1.6;
  halo.scale.set(2.8, 3.0, 1);
  booth.add(halo);

  return booth;
}

/**
 * Iconic Red London Double-Decker Bus (Routemaster-inspired).
 * Local front faces +Z.
 */
function buildDoubleDeckerBus(mats, destinationText, glowTex) {
  const bus = new THREE.Group();
  const w = 2.55;
  const l = 9.4;
  const h = 4.35;

  // Lower chassis
  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, 2.0, l), mats.londonRed);
  lower.position.y = 1.4;
  lower.castShadow = true;
  lower.receiveShadow = true;
  bus.add(lower);

  // White belt divider band
  const belt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.14, l + 0.04), mats.snow);
  belt.position.y = 2.42;
  bus.add(belt);

  // Upper deck
  const upper = new THREE.Mesh(new THREE.BoxGeometry(w, 1.95, l - 0.15), mats.londonRed);
  upper.position.set(0, 3.45, -0.05);
  upper.castShadow = true;
  bus.add(upper);

  // Rounded red roof + snow blanket
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.24, l - 0.35), mats.londonRed);
  roofCap.position.set(0, 4.5, -0.05);
  bus.add(roofCap);
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(w - 0.35, 0.14, l - 0.7), mats.snow);
  roofSnow.position.set(0, 4.66, -0.05);
  bus.add(roofSnow);

  // Warm glowing side windows on lower & upper decks
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const wz = -3.4 + i * 1.32;
      // Upper deck window
      const uw = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.88), mats.warmGlass);
      uw.position.set(side * (w / 2 + 0.015), 3.48, wz);
      uw.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      bus.add(uw);
      // Lower deck window
      const lw = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.82), mats.warmGlass);
      lw.position.set(side * (w / 2 + 0.015), 1.62, wz);
      lw.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      bus.add(lw);
    }
  }

  // Front windshield (upper & lower)
  const fUpper = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.38, 0.88), mats.warmGlass);
  fUpper.position.set(0, 3.55, l / 2 - 0.06);
  bus.add(fUpper);

  const fLower = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.42, 0.84), mats.warmGlass);
  fLower.position.set(0, 1.68, l / 2 + 0.015);
  bus.add(fLower);

  // Rear deck windows + route plate so the bus looks detailed from behind
  const rUpper = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.52, 0.84), mats.warmGlass);
  rUpper.position.set(0, 3.5, -l / 2 + 0.06);
  rUpper.rotation.y = Math.PI;
  bus.add(rUpper);

  const rLower = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.92, 0.82), mats.warmGlass);
  rLower.position.set(-0.22, 1.62, -l / 2 - 0.015);
  rLower.rotation.y = Math.PI;
  bus.add(rLower);

  const rBumper = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.16, 0.16), mats.chrome);
  rBumper.position.set(0, 0.55, -l / 2 - 0.05);
  bus.add(rBumper);

  const rearDestTex = createSignTexture(destinationText.split(' ')[0], '#161412', '#ffcf6b', '#2e2922');
  const rearDest = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.3),
    new THREE.MeshBasicMaterial({ map: rearDestTex })
  );
  rearDest.position.set(0, 2.55, -l / 2 - 0.02);
  rearDest.rotation.y = Math.PI;
  bus.add(rearDest);

  // Destination blind sign above lower windshield
  const destTex = createSignTexture(destinationText, '#161412', '#ffcf6b', '#2e2922');
  const destMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 0.34),
    new THREE.MeshBasicMaterial({ map: destTex })
  );
  destMesh.position.set(0, 2.55, l / 2 + 0.03);
  bus.add(destMesh);

  // Chrome front grille & bumpers
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.14), mats.chrome);
  grille.position.set(0, 0.86, l / 2 + 0.03);
  bus.add(grille);

  // Headlights & glowing beam pools on road
  const hlGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.1, 12);
  hlGeo.rotateX(Math.PI / 2);
  for (const sx of [-0.88, 0.88]) {
    const hl = new THREE.Mesh(hlGeo, mats.headlight);
    hl.position.set(sx, 0.86, l / 2 + 0.04);
    bus.add(hl);

    const hHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#ffebb0',
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    hHalo.position.set(sx, 0.86, l / 2 + 0.25);
    hHalo.scale.set(1.8, 1.8, 1);
    bus.add(hHalo);

    // Red taillights at rear (-Z)
    const tl = new THREE.Mesh(hlGeo, mats.taillight);
    tl.scale.setScalar(0.75);
    tl.position.set(sx, 0.9, -l / 2 - 0.03);
    bus.add(tl);
  }

  // Forward warm headlight pool on wet road
  const beamPool = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 6.2),
    new THREE.MeshBasicMaterial({
      map: createGlowTexture('rgba(255,240,190,0.4)', 'rgba(255,212,130,0.14)', 'rgba(255,190,100,0)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beamPool.rotation.x = -Math.PI / 2;
  beamPool.position.set(0, 0.03, l / 2 + 3.0);
  bus.add(beamPool);

  // Rear red glow pool on wet road
  const rearPool = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 3.2),
    new THREE.MeshBasicMaterial({
      map: createGlowTexture('rgba(255,55,60,0.34)', 'rgba(255,30,40,0.1)', 'rgba(255,0,0,0)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  rearPool.rotation.x = -Math.PI / 2;
  rearPool.position.set(0, 0.03, -l / 2 - 1.4);
  bus.add(rearPool);

  // 4 Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.36, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.39, 10);
  hubGeo.rotateZ(Math.PI / 2);
  for (const sx of [-w / 2, w / 2]) {
    for (const sz of [-2.95, 2.95]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.rubber);
      wheel.position.set(sx, 0.54, sz);
      wheel.castShadow = true;
      bus.add(wheel);
      const hub = new THREE.Mesh(hubGeo, mats.chrome);
      hub.position.set(sx, 0.54, sz);
      bus.add(hub);
    }
  }

  return bus;
}

/**
 * Iconic Black London Taxi (Hackney Carriage / FX4 silhouette).
 * Local front faces +Z.
 */
function buildBlackTaxi(mats, glowTex) {
  const taxi = new THREE.Group();
  const w = 1.92;
  const l = 4.65;

  // Lower sculpted body
  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, 0.85, l), mats.taxiBlack);
  lower.position.y = 0.72;
  lower.castShadow = true;
  taxi.add(lower);

  // Classic tall passenger cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.86, 2.55), mats.taxiBlack);
  cabin.position.set(0, 1.52, -0.32);
  cabin.castShadow = true;
  taxi.add(cabin);

  // Snow dusting on roof
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(w - 0.36, 0.08, 2.15), mats.snow);
  roofSnow.position.set(0, 1.98, -0.32);
  taxi.add(roofSnow);

  // Glowing amber TAXI roof light
  const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.18), mats.taxiSign);
  signBox.position.set(0, 2.02, 0.78);
  taxi.add(signBox);

  // Tinted cabin windows with gentle reflective sheen
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#20324c',
    roughness: 0.1,
    metalness: 0.72,
  });
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.38, 0.62), glassMat);
  frontGlass.position.set(0, 1.52, 0.96);
  taxi.add(frontGlass);

  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.42, 0.56), glassMat);
  rearGlass.position.set(0, 1.52, -1.61);
  rearGlass.rotation.y = Math.PI;
  taxi.add(rearGlass);

  for (const side of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.56), glassMat);
    sw.position.set(side * (w / 2 - 0.07), 1.52, -0.32);
    sw.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    taxi.add(sw);
  }

  // Chrome front grille & bumper
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.12), mats.chrome);
  grille.position.set(0, 0.76, l / 2 + 0.02);
  taxi.add(grille);

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.14, 0.18), mats.chrome);
  bumper.position.set(0, 0.42, l / 2 + 0.05);
  taxi.add(bumper);

  // Round headlights + road glow pool
  const hlGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12);
  hlGeo.rotateX(Math.PI / 2);
  for (const sx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(hlGeo, mats.headlight);
    hl.position.set(sx, 0.78, l / 2 + 0.03);
    taxi.add(hl);

    const hHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#ffecb3',
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    hHalo.position.set(sx, 0.78, l / 2 + 0.22);
    hHalo.scale.set(1.4, 1.4, 1);
    taxi.add(hHalo);

    const tl = new THREE.Mesh(hlGeo, mats.taillight);
    tl.scale.setScalar(0.68);
    tl.position.set(sx, 0.76, -l / 2 - 0.03);
    taxi.add(tl);
  }

  // Headlight road pool
  const beamPool = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 5.2),
    new THREE.MeshBasicMaterial({
      map: createGlowTexture('rgba(255,238,185,0.38)', 'rgba(255,208,125,0.12)', 'rgba(255,180,90,0)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beamPool.rotation.x = -Math.PI / 2;
  beamPool.position.set(0, 0.03, l / 2 + 2.4);
  taxi.add(beamPool);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.27, 8);
  hubGeo.rotateZ(Math.PI / 2);
  for (const sx of [-w / 2 + 0.02, w / 2 - 0.02]) {
    for (const sz of [-1.45, 1.5]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.rubber);
      wheel.position.set(sx, 0.36, sz);
      wheel.castShadow = true;
      taxi.add(wheel);
      const hub = new THREE.Mesh(hubGeo, mats.chrome);
      hub.position.set(sx, 0.36, sz);
      taxi.add(hub);
    }
  }

  return taxi;
}

/**
 * Traditional British Victorian cast-iron street lamp with hexagonal
 * glowing amber lantern head.
 */
function buildStreetLamp(mats, glowTex) {
  const lamp = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.95, 8), mats.castIron);
  plinth.position.y = 0.475;
  plinth.castShadow = true;
  lamp.add(plinth);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.1, 3.65, 8), mats.castIron);
  pole.position.y = 2.75;
  pole.castShadow = true;
  lamp.add(pole);

  // Classic ladder rest crossbar
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.68, 6), mats.castIron);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 4.18;
  lamp.add(bar);

  // Small festive holly wreath on pole
  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.055, 6, 12),
    new THREE.MeshStandardMaterial({ color: '#1b4f38', roughness: 0.85 })
  );
  wreath.position.set(0, 3.25, 0.11);
  lamp.add(wreath);

  // Hexagonal lantern head
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.54, 6), mats.warmGlass);
  glass.position.y = 4.82;
  lamp.add(glass);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.28, 6), mats.castIron);
  cap.position.y = 5.22;
  lamp.add(cap);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mats.gold);
  finial.position.y = 5.4;
  lamp.add(finial);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffd080',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.y = 4.82;
  halo.scale.set(3.4, 3.4, 1);
  lamp.add(halo);

  return lamp;
}

/**
 * Classic Royal Mail cylindrical red postbox.
 */
function buildPostbox(mats) {
  const box = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 1.38, 14), mats.londonRed);
  body.position.y = 0.69;
  body.castShadow = true;
  box.add(body);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.londonRed
  );
  dome.scale.set(1, 0.55, 1);
  dome.position.y = 1.36;
  box.add(dome);

  const snow = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.snow
  );
  snow.scale.set(1, 0.4, 1);
  snow.position.y = 1.43;
  box.add(snow);

  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.08), mats.rubber);
  slot.position.set(0, 1.12, 0.27);
  box.add(slot);

  return box;
}

/**
 * Snow-dusted Victorian wooden park/street bench.
 */
function buildBench(mats) {
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.52), mats.darkWood);
  seat.position.y = 0.48;
  seat.castShadow = true;
  bench.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.46, 0.08), mats.darkWood);
  back.position.set(0, 0.84, -0.22);
  back.rotation.x = -0.15;
  back.castShadow = true;
  bench.add(back);

  const seatSnow = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.05, 0.42), mats.snow);
  seatSnow.position.set(0, 0.54, 0.02);
  bench.add(seatSnow);

  for (const sx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.48), mats.castIron);
    leg.position.set(sx, 0.24, 0);
    bench.add(leg);
  }
  return bench;
}

/**
 * Places all iconic London landmarks along Regent Street & Covent Garden.
 */
export function createLondonLandmarks() {
  const group = new THREE.Group();
  group.name = 'london-landmarks';

  const mats = createSharedLandmarkMaterials();
  const glowTex = createGlowTexture(
    'rgba(255, 236, 186, 1.0)',
    'rgba(255, 180, 76, 0.42)',
    'rgba(255, 130, 35, 0.0)'
  );

  const boxColliders = [];
  const circleColliders = [];

  // 1. Red Telephone Booths (K6)
  const boothCoords = [
    { x: -10.2, z: 14.0, ry: Math.PI / 2 },
    { x: 10.2, z: 22.0, ry: -Math.PI / 2 },
    { x: 16.5, z: -20.5, ry: 0 },
  ];
  for (const bc of boothCoords) {
    const booth = buildTelephoneBooth(mats, glowTex);
    booth.position.set(bc.x, SIDEWALK_HEIGHT, bc.z);
    booth.rotation.y = bc.ry;
    group.add(booth);
    boxColliders.push({
      minX: bc.x - 0.65,
      maxX: bc.x + 0.65,
      minZ: bc.z - 0.65,
      maxZ: bc.z + 0.65,
    });
  }

  // 2. Red Double-Decker Buses on Regent Street lanes
  const busConfigs = [
    { x: 3.6, z: -6.5, ry: Math.PI, dest: '14 PICCADILLY' }, // Northbound
    { x: -3.6, z: -34.0, ry: 0, dest: '9 OXFORD CIRCUS' }, // Southbound
  ];
  for (const bc of busConfigs) {
    const bus = buildDoubleDeckerBus(mats, bc.dest, glowTex);
    bus.position.set(bc.x, 0, bc.z);
    bus.rotation.y = bc.ry;
    group.add(bus);
    boxColliders.push({
      minX: bc.x - 1.38,
      maxX: bc.x + 1.38,
      minZ: bc.z - 4.85,
      maxZ: bc.z + 4.85,
    });
  }

  // 3. Black London Taxis
  const taxiConfigs = [
    { x: -3.6, z: 1.5, ry: 0 }, // Southbound in foreground left!
    { x: 3.6, z: 25.0, ry: Math.PI }, // Northbound near south entrance
  ];
  for (const tc of taxiConfigs) {
    const taxi = buildBlackTaxi(mats, glowTex);
    taxi.position.set(tc.x, 0, tc.z);
    taxi.rotation.y = tc.ry;
    group.add(taxi);
    boxColliders.push({
      minX: tc.x - 1.05,
      maxX: tc.x + 1.05,
      minZ: tc.z - 2.45,
      maxZ: tc.z + 2.45,
    });
  }

  // 4. Traditional British Cast-Iron Street Lamps lining Regent Street & plaza edge
  const lampZs = [28, 17, 5, -7, -19, -31, -43];
  for (const z of lampZs) {
    // West sidewalk lamp
    const lW = buildStreetLamp(mats, glowTex);
    lW.position.set(-(ROAD_HALF_WIDTH + 0.85), SIDEWALK_HEIGHT, z);
    group.add(lW);
    circleColliders.push({ x: lW.position.x, z: lW.position.z, radius: 0.3 });

    // East sidewalk lamp (skip middle of Covent Garden opening)
    if (z < MARKET_OPENING.minZ + 1 || z > MARKET_OPENING.maxZ - 1) {
      const lE = buildStreetLamp(mats, glowTex);
      lE.position.set(ROAD_HALF_WIDTH + 0.85, SIDEWALK_HEIGHT, z);
      group.add(lE);
      circleColliders.push({ x: lE.position.x, z: lE.position.z, radius: 0.3 });
    }
  }

  // Strategic warm PointLights near foreground lamps for rich real light falloff
  for (const [lx, lz] of [
    [-7.8, 17],
    [7.8, 17],
    [-7.8, -7],
    [7.8, -19],
  ]) {
    const pl = new THREE.PointLight('#ffbe63', 18, 22, 1.45);
    pl.position.set(lx, SIDEWALK_HEIGHT + 4.8, lz);
    group.add(pl);
  }

  // 5. London Underground Roundel Signposts
  const roundelPlacements = [
    { x: 9.8, z: -20.0, label: 'COVENT GARDEN' },
    { x: -9.8, z: -29.0, label: 'OXFORD CIRCUS' },
  ];
  for (const rc of roundelPlacements) {
    const post = new THREE.Group();
    post.position.set(rc.x, SIDEWALK_HEIGHT, rc.z);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), mats.castIron);
    pole.position.y = 1.8;
    pole.castShadow = true;
    post.add(pole);

    const discTex = createRoundelTexture(rc.label);
    const discMat = new THREE.MeshBasicMaterial({ map: discTex, transparent: true, side: THREE.DoubleSide });
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), discMat);
    disc.position.y = 3.75;
    post.add(disc);

    group.add(post);
    circleColliders.push({ x: rc.x, z: rc.z, radius: 0.25 });
  }

  // 6. Classic London Street Name Signposts
  const streetSigns = [
    { x: 11.4, z: 6.4, name: 'REGENT ST W1', borough: 'CITY OF WESTMINSTER', ry: 0 },
    { x: 13.8, z: -17.4, name: 'COVENT GARDEN', borough: 'WESTMINSTER WC2', ry: -Math.PI / 2 },
  ];
  for (const ss of streetSigns) {
    const sp = new THREE.Group();
    sp.position.set(ss.x, SIDEWALK_HEIGHT, ss.z);
    sp.rotation.y = ss.ry;

    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.55, 6), mats.castIron);
    p.position.y = 1.27;
    sp.add(p);

    const sTex = createLondonStreetSignTexture(ss.name, ss.borough);
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.42, 0.06),
      new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.4 })
    );
    plaque.position.y = 2.52;
    sp.add(plaque);

    group.add(sp);
  }

  // 7. Royal Mail Red Postboxes
  for (const [px, pz] of [
    [-10.4, -2.5],
    [10.2, 10.6],
  ]) {
    const pb = buildPostbox(mats);
    pb.position.set(px, SIDEWALK_HEIGHT, pz);
    group.add(pb);
    circleColliders.push({ x: px, z: pz, radius: 0.4 });
  }

  // 8. Snow-dusted street benches along sidewalks & market edge
  const benches = [
    { x: -11.2, z: 22.0, ry: Math.PI / 2 },
    { x: -11.2, z: -13.0, ry: Math.PI / 2 },
    { x: MARKET_BOUNDS.centerX - 10.5, z: MARKET_BOUNDS.centerZ + 11.5, ry: 0 },
  ];
  for (const b of benches) {
    const bench = buildBench(mats);
    bench.position.set(b.x, SIDEWALK_HEIGHT, b.z);
    bench.rotation.y = b.ry;
    group.add(bench);
    circleColliders.push({ x: b.x, z: b.z, radius: 0.75 });
  }

  return { group, boxColliders, circleColliders };
}
