import * as THREE from 'three';
import { MARKET_BOUNDS, SIDEWALK_HEIGHT } from './worldLayout.js';
import { createGlowTexture, createSignTexture } from './textures.js';

/**
 * Rich, cozy Covent Garden Christmas Market:
 * - Welcoming Victorian entrance archway connecting Regent Street seamlessly
 * - Inlaid stone central gathering square with snow-dusted benches & glowing lanterns
 * - Giant decorated Christmas tree (colorful baubles, golden ribbons, twinkling lights,
 *   shining 3D star topper, abundant gift boxes)
 * - 8 detailed wooden Christmas stalls with vendors, themed goods, snow roofs,
 *   hanging ornaments, and crisp interaction zones ("Press E to explore")
 * - Overhead golden fairy light canopy & hanging ornaments
 */

const STALL_SPECS = [
  {
    id: 'hot-chocolate',
    x: 22.0,
    z: -17.5,
    ry: 0.22,
    category: 'Hot Drinks',
    title: 'HOT CHOCOLATE',
    trim: '#8f1f2b',
    goods: 'cocoa',
    vendorCoat: '#7d202b',
    vendorHat: '#f2ead8',
    tagline: 'Rich Belgian cocoa topped with toasted marshmallows, cinnamon, and whipped cream.',
    items: ['Classic Dark Cocoa', 'Peppermint Mocha', 'Toasted Marshmallow Cup'],
  },
  {
    id: 'gingerbread',
    x: 29.5,
    z: -18.8,
    ry: 0,
    category: 'Bakery',
    title: 'GINGERBREAD',
    trim: '#1b4f39',
    goods: 'gingerbread',
    vendorCoat: '#21543d',
    vendorHat: '#c42330',
    tagline: 'Freshly baked spiced gingerbread cookies, iced snowflakes, and festive cookie tins.',
    items: ['Iced Gingerbread Men', 'Spiced Star Biscuits', 'Miniature Cookie House'],
  },
  {
    id: 'sweets',
    x: 37.0,
    z: -17.5,
    ry: -0.22,
    category: 'Confectionery',
    title: 'FESTIVE SWEETS',
    trim: '#6e2348',
    goods: 'sweets',
    vendorCoat: '#692547',
    vendorHat: '#f4d582',
    tagline: 'Traditional British holiday treats, candy canes, butterscotch, and sugared almonds.',
    items: ['Peppermint Candy Canes', 'Honeycomb Toffee', 'Fudge Gift Box'],
  },
  {
    id: 'gifts',
    x: 41.2,
    z: -9.8,
    ry: -Math.PI / 2,
    category: 'Gift Shop',
    title: 'CHRISTMAS GIFTS',
    trim: '#1f3661',
    goods: 'gifts',
    vendorCoat: '#203863',
    vendorHat: '#d4a64a',
    tagline: 'Curated London keepsakes, ribbon-wrapped gift hampers, and stocking surprises.',
    items: ['London Snow Globe', 'Wrapped Gift Hamper', 'Brass Tree Keepsake'],
  },
  {
    id: 'decorations',
    x: 41.2,
    z: -2.2,
    ry: -Math.PI / 2,
    category: 'Handmade Decor',
    title: 'HANDMADE DECOR',
    trim: '#91222e',
    goods: 'decorations',
    vendorCoat: '#8f2430',
    vendorHat: '#1e4a38',
    tagline: 'Hand-painted glass baubles, holly wreaths, carved wooden nutcrackers, and garlands.',
    items: ['Blown Glass Baubles', 'Pine & Berry Wreath', 'Wooden Nutcracker'],
  },
  {
    id: 'candles',
    x: 37.0,
    z: 5.6,
    ry: Math.PI + 0.22,
    category: 'Home & Scent',
    title: 'WINTER CANDLES',
    trim: '#7d4d1b',
    goods: 'candles',
    vendorCoat: '#6e4318',
    vendorHat: '#f0e2c8',
    tagline: 'Beeswax tapers and warmly scented pillar candles glowing with pine, clove, and orange.',
    items: ['Spiced Orange Pillar', 'Cedar & Fir Jar', 'Golden Beeswax Pair'],
  },
  {
    id: 'scarves',
    x: 29.5,
    z: 6.8,
    ry: Math.PI,
    category: 'Winter Wear',
    title: 'WINTER SCARVES',
    trim: '#1c3b52',
    goods: 'scarves',
    vendorCoat: '#24445c',
    vendorHat: '#d14954',
    tagline: 'Soft tartan wool scarves, chunky knit bobble hats, and fleece-lined winter mittens.',
    items: ['Royal Tartan Scarf', 'Knit Pom-Pom Beanie', 'Woolen Winter Mittens'],
  },
  {
    id: 'food',
    x: 22.0,
    z: 5.6,
    ry: Math.PI - 0.22,
    category: 'Festive Food',
    title: 'CHRISTMAS FOOD',
    trim: '#5c2d1f',
    goods: 'food',
    vendorCoat: '#542a1d',
    vendorHat: '#244d39',
    tagline: 'Steaming mince pies, roasted chestnuts, artisan sourdough, and savory holiday tarts.',
    items: ['Warm Mince Pies', 'Roast Chestnuts Cone', 'Savory Festive Pie'],
  },
  {
    id: 'toys',
    x: 18.6,
    z: -12.6,
    ry: Math.PI / 2 - 0.35,
    category: 'Toy Shop',
    title: 'TOYS & TRAINS',
    trim: '#1b4738',
    goods: 'toys',
    vendorCoat: '#1f4f3f',
    vendorHat: '#c92a36',
    tagline: 'Charming wooden toys, painted steam train sets, tin soldiers, and spinning tops.',
    items: ['Wooden Steam Train', 'Painted Nutcracker Toy', 'Classic Stacking Blocks'],
  },
  {
    id: 'mulled-wine',
    x: 18.6,
    z: 0.6,
    ry: Math.PI / 2 + 0.35,
    category: 'Warm Drinks',
    title: 'MULLED WINE',
    trim: '#691b27',
    goods: 'wine',
    vendorCoat: '#6e1c28',
    vendorHat: '#e6b85c',
    tagline: 'Fragrant spiced mulled wine simmered with star anise, cinnamon sticks, and orange peel.',
    items: ['Traditional Mulled Wine', 'Spiced Apple Cider', 'Cinnamon Orange Punch'],
  },
];

function createMarketMaterials() {
  return {
    woodDark: new THREE.MeshStandardMaterial({ color: '#472c1d', roughness: 0.88 }),
    woodWarm: new THREE.MeshStandardMaterial({ color: '#6e4328', roughness: 0.82 }),
    woodCounter: new THREE.MeshStandardMaterial({ color: '#8f5d38', roughness: 0.74 }),
    snow: new THREE.MeshStandardMaterial({ color: '#edf4fc', roughness: 0.82 }),
    stoneLight: new THREE.MeshStandardMaterial({ color: '#96a0b0', roughness: 0.78 }),
    stoneDark: new THREE.MeshStandardMaterial({ color: '#626b7a', roughness: 0.84 }),
    pineDark: new THREE.MeshStandardMaterial({ color: '#184a37', roughness: 0.85, flatShading: true }),
    pineMid: new THREE.MeshStandardMaterial({ color: '#225e46', roughness: 0.82, flatShading: true }),
    garland: new THREE.MeshStandardMaterial({ color: '#1b543b', roughness: 0.88 }),
    gold: new THREE.MeshStandardMaterial({
      color: '#f5ca64',
      roughness: 0.22,
      metalness: 0.82,
      emissive: '#6e470c',
      emissiveIntensity: 0.55,
    }),
    silver: new THREE.MeshStandardMaterial({
      color: '#d8e3f2',
      roughness: 0.18,
      metalness: 0.86,
      emissive: '#222d3d',
      emissiveIntensity: 0.25,
    }),
    ornamentRed: new THREE.MeshStandardMaterial({
      color: '#cf2334',
      roughness: 0.22,
      metalness: 0.5,
      emissive: '#4d080f',
      emissiveIntensity: 0.45,
    }),
    ornamentBlue: new THREE.MeshStandardMaterial({
      color: '#2d68c4',
      roughness: 0.22,
      metalness: 0.55,
      emissive: '#091d42',
      emissiveIntensity: 0.45,
    }),
    ornamentEmerald: new THREE.MeshStandardMaterial({
      color: '#22a367',
      roughness: 0.24,
      metalness: 0.48,
      emissive: '#073620',
      emissiveIntensity: 0.4,
    }),
    star: new THREE.MeshStandardMaterial({
      color: '#fff0ad',
      emissive: '#ffc23d',
      emissiveIntensity: 2.8,
      roughness: 0.12,
      metalness: 0.5,
    }),
    bulbWarm: new THREE.MeshBasicMaterial({ color: '#ffeab0' }),
    bulbAmber: new THREE.MeshBasicMaterial({ color: '#ffae4a' }),
    bulbRed: new THREE.MeshBasicMaterial({ color: '#ff6b6b' }),
    stallGlow: new THREE.MeshStandardMaterial({
      color: '#ffe0a3',
      emissive: '#ffaa44',
      emissiveIntensity: 1.35,
      roughness: 0.36,
    }),
    iron: new THREE.MeshStandardMaterial({ color: '#1b2229', roughness: 0.45, metalness: 0.7 }),
    skin: new THREE.MeshStandardMaterial({ color: '#efc7ad', roughness: 0.68 }),
    apron: new THREE.MeshStandardMaterial({ color: '#f2e8d7', roughness: 0.9 }),
    mugRed: new THREE.MeshStandardMaterial({ color: '#c42432', roughness: 0.32 }),
    mugCream: new THREE.MeshStandardMaterial({ color: '#f5ebda', roughness: 0.38 }),
    ginger: new THREE.MeshStandardMaterial({ color: '#a8652d', roughness: 0.8 }),
    candleFlame: new THREE.MeshBasicMaterial({ color: '#ffe285' }),
    pieCrust: new THREE.MeshStandardMaterial({ color: '#c98a42', roughness: 0.78 }),
  };
}

/**
 * Friendly stylized vendor NPC standing behind each stall counter.
 */
function buildVendor(mats, coatColor, hatColor) {
  const vendor = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.8 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.84 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.75, 10), coatMat);
  torso.position.y = 1.15;
  vendor.add(torso);

  // Festive cream apron front
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.08), mats.apron);
  apron.position.set(0, 1.12, 0.2);
  vendor.add(apron);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), mats.skin);
  head.position.y = 1.72;
  vendor.add(head);

  const hat = new THREE.Mesh(
    new THREE.SphereGeometry(0.205, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6),
    hatMat
  );
  hat.position.y = 1.75;
  vendor.add(hat);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mats.snow);
  pom.position.set(0, 1.98, -0.04);
  vendor.add(pom);

  return vendor;
}

/**
 * Populates each stall's wooden counter with unmistakable themed festive goods.
 */
function addStallGoods(stall, mats, goodsType, counterY, frontZ, flickeringFlames) {
  if (goodsType === 'cocoa') {
    for (let i = 0; i < 4; i++) {
      const mx = -1.25 + i * 0.82;
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.075, 0.19, 10),
        i % 2 === 0 ? mats.mugRed : mats.mugCream
      );
      mug.position.set(mx, counterY + 0.095, frontZ);
      stall.add(mug);
      // Whipped cream / marshmallow puff
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), mats.snow);
      puff.position.set(mx, counterY + 0.21, frontZ);
      stall.add(puff);
    }
    // Brass cocoa kettle on side
    const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.28, 12), mats.gold);
    kettle.position.set(1.55, counterY + 0.14, frontZ - 0.12);
    stall.add(kettle);
  } else if (goodsType === 'gingerbread') {
    // Wooden baking tray + iced cookie stacks
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.45), mats.woodDark);
    tray.position.set(-0.7, counterY + 0.025, frontZ);
    stall.add(tray);
    for (let i = 0; i < 5; i++) {
      const cookie = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 8), mats.ginger);
      cookie.position.set(-1.25 + i * 0.27, counterY + 0.07, frontZ);
      stall.add(cookie);
      const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 6), mats.snow);
      icing.position.set(-1.25 + i * 0.27, counterY + 0.075, frontZ);
      stall.add(icing);
    }
    // Mini gingerbread house display
    const house = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.36), mats.ginger);
    house.position.set(1.05, counterY + 0.17, frontZ);
    stall.add(house);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.24, 4), mats.snow);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(1.05, counterY + 0.45, frontZ);
    stall.add(roof);
  } else if (goodsType === 'sweets') {
    const sweetColors = ['#ff4d6d', '#ffd166', '#4cc9f0', '#95d5b2', '#f72585'];
    for (let i = 0; i < 5; i++) {
      const sx = -1.3 + i * 0.65;
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.28 + (i % 2) * 0.08, 10),
        new THREE.MeshStandardMaterial({ color: sweetColors[i], roughness: 0.28 })
      );
      jar.position.set(sx, counterY + 0.16, frontZ);
      stall.add(jar);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 10), mats.gold);
      lid.position.set(sx, counterY + 0.32 + (i % 2) * 0.08, frontZ);
      stall.add(lid);
    }
  } else if (goodsType === 'candles') {
    const candleColors = ['#f7efe1', '#c92a36', '#e6b85c', '#2b6147', '#f7efe1'];
    for (let i = 0; i < 5; i++) {
      const cx = -1.25 + i * 0.62;
      const h = 0.24 + ((i * 7) % 3) * 0.12;
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.09, h, 10),
        new THREE.MeshStandardMaterial({ color: candleColors[i], roughness: 0.55 })
      );
      pillar.position.set(cx, counterY + h / 2, frontZ);
      stall.add(pillar);

      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), mats.candleFlame);
      flame.scale.set(0.7, 1.5, 0.7);
      flame.position.set(cx, counterY + h + 0.06, frontZ);
      stall.add(flame);
      flickeringFlames.push({ mesh: flame, phase: i * 1.3 });
    }
  } else if (goodsType === 'decorations') {
    // Festive wreaths & shiny baubles arranged along counter
    for (let i = 0; i < 3; i++) {
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 8, 12), mats.garland);
      wreath.position.set(-1.1 + i * 0.65, counterY + 0.2, frontZ - 0.04);
      stall.add(wreath);
    }
    const bMats = [mats.ornamentRed, mats.gold, mats.ornamentBlue, mats.silver];
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), bMats[i]);
      b.position.set(0.55 + i * 0.3, counterY + 0.1, frontZ + 0.05);
      stall.add(b);
    }
  } else if (goodsType === 'scarves') {
    const scarfColors = ['#b82332', '#1c4f3d', '#244578', '#d9a441', '#6e2849'];
    for (let i = 0; i < 5; i++) {
      const stack = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.14 + (i % 2) * 0.06, 0.36),
        new THREE.MeshStandardMaterial({ color: scarfColors[i], roughness: 0.92 })
      );
      stack.position.set(-1.25 + i * 0.62, counterY + 0.09, frontZ);
      stack.rotation.y = (i - 2) * 0.08;
      stall.add(stack);
    }
  } else if (goodsType === 'food') {
    // Warm golden mince pies & roasted chestnuts trays
    for (let i = 0; i < 4; i++) {
      const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.11, 10), mats.pieCrust);
      pie.position.set(-1.2 + i * 0.78, counterY + 0.055, frontZ);
      stall.add(pie);
      const sugar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 8), mats.snow);
      sugar.position.set(-1.2 + i * 0.78, counterY + 0.115, frontZ);
      stall.add(sugar);
    }
  } else if (goodsType === 'toys') {
    // Painted wooden steam train & colorful stacking blocks
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.24), mats.ornamentRed);
    engine.position.set(-1.1, counterY + 0.14, frontZ);
    stall.add(engine);
    const smokestack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.2, 8), mats.iron);
    smokestack.position.set(-1.24, counterY + 0.34, frontZ);
    stall.add(smokestack);
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.22), mats.ornamentBlue);
    carriage.position.set(-0.62, counterY + 0.11, frontZ);
    stall.add(carriage);

    const blkCols = ['#d92b3a', '#f2bf49', '#25875a', '#2d68c4'];
    for (let i = 0; i < 4; i++) {
      const blk = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.24, 0.24),
        new THREE.MeshStandardMaterial({ color: blkCols[i], roughness: 0.45 })
      );
      blk.position.set(0.35 + i * 0.34, counterY + 0.12 + (i === 1 ? 0.22 : 0), frontZ);
      blk.rotation.y = i * 0.22;
      stall.add(blk);
    }
  } else if (goodsType === 'wine') {
    // Steaming copper cauldron + spiced mulled wine glasses
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.34, 14), mats.gold);
    pot.position.set(-0.95, counterY + 0.17, frontZ - 0.04);
    stall.add(pot);
    for (let i = 0; i < 4; i++) {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.06, 0.19, 10),
        mats.ornamentRed
      );
      cup.position.set(-0.1 + i * 0.48, counterY + 0.095, frontZ);
      stall.add(cup);
    }
  } else {
    // Wrapped gifts stack
    const giftCols = ['#c22332', '#1d5740', '#e3b349', '#2b477d'];
    for (let i = 0; i < 4; i++) {
      const gx = -1.25 + i * 0.82;
      const gh = 0.28 + (i % 2) * 0.12;
      const gift = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, gh, 0.32),
        new THREE.MeshStandardMaterial({ color: giftCols[i], roughness: 0.45 })
      );
      gift.position.set(gx, counterY + gh / 2, frontZ);
      gift.rotation.y = (i - 1.5) * 0.18;
      stall.add(gift);

      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.38, gh + 0.02, 0.06), mats.gold);
      bow.position.copy(gift.position);
      bow.rotation.copy(gift.rotation);
      stall.add(bow);
    }
  }
}

/**
 * Builds one detailed wooden Christmas market stall with vendor, snow roof,
 * scalloped string lights, hanging baubles, and crisp readable signboard.
 */
function buildMarketStall(mats, spec, glowTex, vendorEntries, flickeringFlames) {
  const stall = new THREE.Group();
  const w = 4.35;
  const d = 2.7;

  // Timber rear & side walls
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, 2.55, 0.18), mats.woodDark);
  back.position.set(0, 1.27, -d / 2 + 0.09);
  back.castShadow = true;
  stall.add(back);

  const sideGeo = new THREE.BoxGeometry(0.18, 2.55, d);
  for (const sx of [-w / 2 + 0.09, w / 2 - 0.09]) {
    const side = new THREE.Mesh(sideGeo, mats.woodDark);
    side.position.set(sx, 1.27, 0);
    side.castShadow = true;
    stall.add(side);
  }

  // Timber corner posts supporting the pitched chalet roof
  const postGeo = new THREE.BoxGeometry(0.16, 2.7, 0.16);
  for (const sx of [-w / 2 + 0.1, w / 2 - 0.1]) {
    const post = new THREE.Mesh(postGeo, mats.woodDark);
    post.position.set(sx, 1.35, d / 2 - 0.1);
    post.castShadow = true;
    stall.add(post);
  }

  // Warm illuminated interior backwall + wooden display shelf
  const interior = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.36, 2.25), mats.stallGlow);
  interior.position.set(0, 1.32, -d / 2 + 0.2);
  stall.add(interior);

  const shelf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.08, 0.35), mats.woodCounter);
  shelf.position.set(0, 1.72, -d / 2 + 0.38);
  stall.add(shelf);

  // Front wooden serving counter
  const counterFront = new THREE.Mesh(new THREE.BoxGeometry(w, 1.0, 0.34), mats.woodWarm);
  counterFront.position.set(0, 0.5, d / 2 - 0.17);
  counterFront.castShadow = true;
  stall.add(counterFront);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.12, 0.78), mats.woodCounter);
  counterTop.position.set(0, 1.03, d / 2 - 0.05);
  stall.add(counterTop);

  // Vendor behind counter
  const vendor = buildVendor(mats, spec.vendorCoat, spec.vendorHat);
  vendor.position.set(0, 0, -0.18);
  stall.add(vendor);
  vendorEntries.push({ vendor, phase: spec.x * 0.4 + spec.z * 0.25 });

  // Themed goods displayed on the counter
  addStallGoods(stall, mats, spec.goods, 1.09, d / 2 - 0.02, flickeringFlames);

  // Crisp gold-leaf signboard mounted cleanly below the snow-covered roof overhang
  const sTex = createSignTexture(spec.title, spec.trim, '#f8dc8c', '#d8ab4c');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.22, 0.56, 0.14),
    new THREE.MeshStandardMaterial({
      map: sTex,
      emissive: '#3d2808',
      emissiveMap: sTex,
      emissiveIntensity: 0.65,
      roughness: 0.42,
    })
  );
  sign.position.set(0, 2.38, d / 2 + 0.34);
  stall.add(sign);

  // Snow-covered pitched chalet roof raised cleanly above the signboard
  const frontRoof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.52, 0.14, 1.92), mats.woodDark);
  frontRoof.position.set(0, 3.16, 0.72);
  frontRoof.rotation.x = 0.42;
  frontRoof.castShadow = true;
  stall.add(frontRoof);

  const frontSnow = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.13, 1.7), mats.snow);
  frontSnow.position.set(0, 3.28, 0.74);
  frontSnow.rotation.x = 0.42;
  stall.add(frontSnow);

  const backRoof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.52, 0.14, 1.92), mats.woodDark);
  backRoof.position.set(0, 3.16, -0.72);
  backRoof.rotation.x = -0.42;
  stall.add(backRoof);

  const backSnow = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.13, 1.7), mats.snow);
  backSnow.position.set(0, 3.28, -0.74);
  backSnow.rotation.x = -0.42;
  stall.add(backSnow);

  // Evergreen garland + fairy bulbs + hanging baubles along the eave
  const garland = new THREE.Mesh(new THREE.BoxGeometry(w - 0.15, 0.14, 0.16), mats.garland);
  garland.position.set(0, 2.04, d / 2 + 0.25);
  stall.add(garland);

  const miniBulbGeo = new THREE.SphereGeometry(0.06, 6, 6);
  for (let i = 0; i < 9; i++) {
    const bx = -w / 2 + 0.25 + (i / 8) * (w - 0.5);
    const bulb = new THREE.Mesh(miniBulbGeo, i % 2 === 0 ? mats.bulbWarm : mats.bulbAmber);
    bulb.position.set(bx, 1.98, d / 2 + 0.34);
    stall.add(bulb);
  }

  const baubleGeo = new THREE.SphereGeometry(0.085, 8, 8);
  for (const bx of [-1.55, -0.55, 0.55, 1.55]) {
    const b = new THREE.Mesh(
      baubleGeo,
      bx < 0 ? mats.ornamentRed : mats.gold
    );
    b.position.set(bx, 1.84, d / 2 + 0.3);
    stall.add(b);
  }

  // Soft warm glow sprite inside the stall window
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffc668',
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.set(0, 1.65, 0.42);
  halo.scale.set(4.5, 2.8, 1);
  stall.add(halo);

  return stall;
}

/**
 * Welcoming Covent Garden entrance archway spanning the wide walkway
 * from Regent Street into the Christmas market square.
 */
function buildMarketEntranceArch(mats, glowTex) {
  const arch = new THREE.Group();
  const spanHalf = 4.4;
  const colHeight = 5.4;

  // Two ornate cast-iron columns with stone bases
  for (const side of [-1, 1]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.75), mats.stoneDark);
    base.position.set(0, 0.275, side * spanHalf);
    base.castShadow = true;
    arch.add(base);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, colHeight, 10), mats.iron);
    pillar.position.set(0, colHeight / 2 + 0.4, side * spanHalf);
    pillar.castShadow = true;
    arch.add(pillar);

    // Lantern globe on each entrance column
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), mats.bulbWarm);
    lamp.position.set(0, colHeight + 0.55, side * spanHalf);
    arch.add(lamp);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#ffd17a',
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.set(0, colHeight + 0.55, side * spanHalf);
    halo.scale.set(2.4, 2.4, 1);
    arch.add(halo);

    // Small festive potted pine flanking each arch post
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.45, 8), mats.woodDark);
    pot.position.set(0.45, 0.225, side * (spanHalf - 0.95));
    arch.add(pot);
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.45, 8), mats.pineDark);
    pine.position.set(0.45, 1.1, side * (spanHalf - 0.95));
    pine.castShadow = true;
    arch.add(pine);
    const pSnow = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.55, 8), mats.snow);
    pSnow.position.set(0.45, 1.56, side * (spanHalf - 0.95));
    arch.add(pSnow);
  }

  // Sweeping overhead festive garland arch
  const archCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, colHeight + 0.2, -spanHalf),
    new THREE.Vector3(0, colHeight + 2.15, 0),
    new THREE.Vector3(0, colHeight + 0.2, spanHalf)
  );
  const garlandTube = new THREE.Mesh(
    new THREE.TubeGeometry(archCurve, 24, 0.2, 8, false),
    mats.garland
  );
  arch.add(garlandTube);

  // Sparkling bulbs & red/gold hanging baubles along the arch
  const bulbGeo = new THREE.SphereGeometry(0.085, 6, 6);
  const baubleGeo = new THREE.SphereGeometry(0.14, 8, 8);
  for (let i = 1; i < 16; i++) {
    const pt = archCurve.getPoint(i / 16);
    const b = new THREE.Mesh(bulbGeo, i % 2 === 0 ? mats.bulbWarm : mats.bulbAmber);
    b.position.set(pt.x - 0.16, pt.y + 0.12, pt.z);
    arch.add(b);
    const b2 = b.clone();
    b2.position.x = pt.x + 0.16;
    arch.add(b2);

    if (i % 3 === 0) {
      const ornament = new THREE.Mesh(baubleGeo, i % 6 === 0 ? mats.gold : mats.ornamentRed);
      ornament.position.set(pt.x, pt.y - 0.34, pt.z);
      arch.add(ornament);
    }
  }

  // Double-sided glowing entrance banner facing both Regent Street and the market
  const bannerTex = createSignTexture('CHRISTMAS MARKET', '#18362c', '#fae094', '#d9ad4c');
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.78, 5.1),
    new THREE.MeshStandardMaterial({
      map: bannerTex,
      emissive: '#3d2808',
      emissiveMap: bannerTex,
      emissiveIntensity: 0.72,
      roughness: 0.35,
    })
  );
  banner.position.set(0, colHeight + 0.55, 0);
  arch.add(banner);

  return arch;
}

/**
 * Snow-dusted wooden bench placed around the central gathering square.
 */
function buildMarketBench(mats) {
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.56), mats.woodWarm);
  seat.position.y = 0.48;
  seat.castShadow = true;
  bench.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.44, 0.08), mats.woodWarm);
  back.position.set(0, 0.84, -0.24);
  back.rotation.x = -0.15;
  back.castShadow = true;
  bench.add(back);

  const snow = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.05, 0.44), mats.snow);
  snow.position.set(0, 0.54, 0.02);
  bench.add(snow);

  for (const sx of [-0.78, 0.78]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.5), mats.iron);
    leg.position.set(sx, 0.24, 0);
    bench.add(leg);
  }
  return bench;
}

export function createChristmasMarket() {
  const group = new THREE.Group();
  group.name = 'covent-garden-market';

  const cx = MARKET_BOUNDS.centerX;
  const cz = MARKET_BOUNDS.centerZ;
  const baseY = SIDEWALK_HEIGHT;

  const boxColliders = [];
  const circleColliders = [];
  const twinklingBulbs = [];
  const hangingOrnaments = [];
  const vendorEntries = [];
  const flickeringFlames = [];
  const interactables = [];

  const glowTex = createGlowTexture(
    'rgba(255, 242, 198, 1.0)',
    'rgba(255, 185, 82, 0.38)',
    'rgba(255, 130, 35, 0.0)'
  );
  const mats = createMarketMaterials();

  // 1. CLEAR WELCOMING ENTRANCE ARCH connecting Regent Street -> Covent Garden
  const entranceArch = buildMarketEntranceArch(mats, glowTex);
  entranceArch.position.set(14.0, baseY, cz);
  group.add(entranceArch);
  circleColliders.push({ x: 14.0, z: cz - 4.4, radius: 0.45 });
  circleColliders.push({ x: 14.0, z: cz + 4.4, radius: 0.45 });

  // 2. CENTRAL GATHERING SQUARE paving medallion around the giant Christmas tree
  const medallionOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 0.04, 32),
    mats.stoneDark
  );
  medallionOuter.position.set(cx, baseY + 0.02, cz);
  medallionOuter.receiveShadow = true;
  group.add(medallionOuter);

  const medallionInner = new THREE.Mesh(
    new THREE.CylinderGeometry(6.6, 6.6, 0.045, 32),
    mats.stoneLight
  );
  medallionInner.position.set(cx, baseY + 0.025, cz);
  medallionInner.receiveShadow = true;
  group.add(medallionInner);

  // Subtle decorative bench ring facing the giant tree
  const benchConfigs = [
    { x: cx - 5.9, z: cz - 3.6, ry: -Math.PI * 0.32 },
    { x: cx - 5.9, z: cz + 3.6, ry: -Math.PI * 0.68 },
    { x: cx + 5.9, z: cz - 3.6, ry: Math.PI * 0.32 },
    { x: cx + 5.9, z: cz + 3.6, ry: Math.PI * 0.68 },
  ];
  for (const bc of benchConfigs) {
    const b = buildMarketBench(mats);
    b.position.set(bc.x, baseY + 0.03, bc.z);
    b.rotation.y = bc.ry;
    group.add(b);
    circleColliders.push({ x: bc.x, z: bc.z, radius: 0.85 });
  }

  // 3. GIANT DECORATED CHRISTMAS TREE (centerpiece!)
  const giantTree = new THREE.Group();
  giantTree.position.set(cx, baseY, cz);

  // Raised circular plinth & snow bed
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.05, 0.44, 18), mats.stoneDark);
  plinth.position.y = 0.22;
  plinth.receiveShadow = true;
  giantTree.add(plinth);

  const plinthSnow = new THREE.Mesh(new THREE.CylinderGeometry(2.74, 2.74, 0.12, 18), mats.snow);
  plinthSnow.position.y = 0.48;
  giantTree.add(plinthSnow);

  // Ornate wrought-iron ring draped with evergreen garland
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.065, 8, 32), mats.iron);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.96;
  giantTree.add(ring);

  const ringGarland = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.13, 6, 32), mats.garland);
  ringGarland.rotation.x = Math.PI / 2;
  ringGarland.position.y = 0.84;
  giantTree.add(ringGarland);

  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.05, 6), mats.iron);
    post.position.set(Math.cos(a) * 3.05, 0.52, Math.sin(a) * 3.05);
    giantTree.add(post);
  }

  // Sturdy trunk
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.74, 3.0, 10), mats.woodDark);
  trunk.position.y = 1.7;
  trunk.castShadow = true;
  giantTree.add(trunk);

  // 7 lush evergreen tiers raised cleanly above eye level so the player never clips into foliage
  const tiers = 7;
  const baseRadius = 4.05;
  const baseHeight = 3.15;
  let yCursor = 2.25;
  const bulbGeo = new THREE.SphereGeometry(0.115, 6, 6);
  const baubleGeo = new THREE.SphereGeometry(0.2, 10, 10);
  const colorfulMats = [
    mats.ornamentRed,
    mats.gold,
    mats.ornamentBlue,
    mats.silver,
    mats.ornamentEmerald,
  ];

  let seed = 88;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Golden sweeping double-spiral ribbons wrapping from the lowest tier up near the star
  for (let ribIdx = 0; ribIdx < 2; ribIdx++) {
    const ribbonPoints = [];
    const totalHeight = 9.9;
    const spiralSteps = 72;
    const phaseOffset = ribIdx * Math.PI;
    for (let s = 0; s <= spiralSteps; s++) {
      const frac = s / spiralSteps;
      const y = 2.55 + frac * totalHeight;
      const r = (baseRadius * (1 - frac * 0.84)) * 0.96 + 0.15;
      const ang = frac * Math.PI * 2 * 3.1 + phaseOffset;
      ribbonPoints.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints);
    const ribbonMesh = new THREE.Mesh(
      new THREE.TubeGeometry(ribbonCurve, 90, ribIdx === 0 ? 0.13 : 0.09, 6, false),
      ribIdx === 0 ? mats.gold : mats.ornamentRed
    );
    giantTree.add(ribbonMesh);
  }

  // Soft golden uplight reflection glow on the cobblestone medallion around the tree base
  const treeFloorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(13.5, 13.5),
    new THREE.MeshBasicMaterial({
      map: createGlowTexture(
        'rgba(255, 210, 118, 0.34)',
        'rgba(255, 168, 68, 0.15)',
        'rgba(255, 130, 35, 0.0)'
      ),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  treeFloorGlow.rotation.x = -Math.PI / 2;
  treeFloorGlow.position.y = 0.055;
  giantTree.add(treeFloorGlow);

  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const radius = baseRadius * (1 - t * 0.72);
    const height = baseHeight * (1 - t * 0.3);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 12),
      i % 2 === 0 ? mats.pineDark : mats.pineMid
    );
    cone.position.y = yCursor + height * 0.5;
    cone.rotation.y = i * 0.42;
    cone.castShadow = true;
    cone.receiveShadow = true;
    giantTree.add(cone);

    const snowCap = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.52, height * 0.38, 12),
      mats.snow
    );
    snowCap.position.y = yCursor + height - height * 0.18;
    snowCap.rotation.y = cone.rotation.y;
    giantTree.add(snowCap);

    // Colorful ornaments + warm twinkling fairy lights
    const items = Math.max(5, Math.round(16 - i * 1.6));
    for (let k = 0; k < items; k++) {
      const ang = (k / items) * Math.PI * 2 + i * 0.55;
      const fracH = 0.12 + rand() * 0.38;
      const ly = yCursor + height * fracH;
      const r = radius * (1 - fracH) * 0.99;

      const isBauble = k % 3 === 0;
      const mesh = new THREE.Mesh(
        isBauble ? baubleGeo : bulbGeo,
        isBauble
          ? colorfulMats[(k + i) % colorfulMats.length]
          : k % 2 === 0
            ? mats.bulbWarm
            : k % 5 === 0
              ? mats.bulbRed
              : mats.bulbAmber
      );
      mesh.position.set(Math.cos(ang) * r, ly, Math.sin(ang) * r);
      giantTree.add(mesh);

      if (!isBauble) {
        twinklingBulbs.push({ mesh, phase: rand() * Math.PI * 2 });
      }
    }

    yCursor += height * 0.56;
  }

  // Radiant shining 3D star topper
  const topY = yCursor + 1.05;
  const starGroup = new THREE.Group();
  starGroup.position.y = topY;

  const starA = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), mats.star);
  starA.scale.set(1, 1.4, 0.32);
  starGroup.add(starA);
  const starB = new THREE.Mesh(new THREE.OctahedronGeometry(0.8, 0), mats.star);
  starB.rotation.z = Math.PI / 4;
  starB.scale.set(1, 1, 0.32);
  starGroup.add(starB);
  giantTree.add(starGroup);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffe89c',
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  starHalo.position.y = topY;
  starHalo.scale.set(5.8, 5.8, 1);
  giantTree.add(starHalo);

  // Abundant colorful wrapped gift boxes around the base of the giant tree
  const giftPalette = ['#c42332', '#1d5e43', '#e6b44a', '#284a85', '#f2e6d0', '#872957'];
  for (let g = 0; g < 18; g++) {
    const ang = (g / 18) * Math.PI * 2 + (g % 2) * 0.08;
    const dist = g % 3 === 0 ? 1.55 : 2.15;
    const bw = 0.52 + (g % 3) * 0.14;
    const bh = 0.42 + ((g + 1) % 3) * 0.2;
    const boxMat = new THREE.MeshStandardMaterial({
      color: giftPalette[g % giftPalette.length],
      roughness: 0.44,
    });
    const gift = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw * 0.92), boxMat);
    gift.position.set(Math.cos(ang) * dist, 0.54 + bh / 2, Math.sin(ang) * dist);
    gift.rotation.y = ang + 0.4;
    gift.castShadow = true;
    giantTree.add(gift);

    const ribbonA = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.03, bh + 0.03, 0.08), mats.gold);
    ribbonA.position.copy(gift.position);
    ribbonA.rotation.copy(gift.rotation);
    giantTree.add(ribbonA);
    const ribbonB = new THREE.Mesh(new THREE.BoxGeometry(0.08, bh + 0.03, bw * 0.92 + 0.03), mats.gold);
    ribbonB.position.copy(gift.position);
    ribbonB.rotation.copy(gift.rotation);
    giantTree.add(ribbonB);
  }

  // Warm centerpiece glow illuminating the gathering area
  const treeGlow = new THREE.PointLight('#ffbf62', 36, 36, 1.35);
  treeGlow.position.set(0, 5.5, 0);
  giantTree.add(treeGlow);

  group.add(giantTree);
  circleColliders.push({ x: cx, z: cz, radius: 3.65 });

  // 4. EIGHT DETAILED WOODEN CHRISTMAS MARKET STALLS + VENDORS + INTERACTION ZONES
  for (const spec of STALL_SPECS) {
    const stall = buildMarketStall(mats, spec, glowTex, vendorEntries, flickeringFlames);
    stall.position.set(spec.x, baseY, spec.z);
    stall.rotation.y = spec.ry;
    group.add(stall);

    // Tight world-space AABB collider matching rotated footprint cleanly
    const isEastSide = Math.abs(Math.sin(spec.ry)) > 0.7;
    const halfX = isEastSide ? 1.55 : 2.3;
    const halfZ = isEastSide ? 2.3 : 1.55;
    boxColliders.push({
      minX: spec.x - halfX,
      maxX: spec.x + halfX,
      minZ: spec.z - halfZ,
      maxZ: spec.z + halfZ,
    });

    // Interaction trigger positioned just in front of the serving counter
    const fx = Math.sin(spec.ry) * 2.25;
    const fz = Math.cos(spec.ry) * 2.25;
    interactables.push({
      id: spec.id,
      category: spec.category,
      title: spec.title,
      tagline: spec.tagline,
      items: spec.items,
      x: spec.x + fx,
      z: spec.z + fz,
      radius: 3.35,
    });
  }

  // 4b. DECORATIVE OAK BARRELS, GLOWING BRASS BRAZIERS, POTTED PINES & WET COBBLE REFLECTIONS
  const buildBarrel = () => {
    const b = new THREE.Group();
    const cask = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.84, 12), mats.woodWarm);
    cask.position.y = 0.42;
    cask.castShadow = true;
    b.add(cask);
    for (const hy of [0.18, 0.66]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.024, 6, 14), mats.iron);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = hy;
      b.add(hoop);
    }
    const snowTop = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 12), mats.snow);
    snowTop.position.y = 0.85;
    b.add(snowTop);
    return b;
  };

  for (const [bx, bz] of [
    [25.0, -16.2],
    [24.4, 4.4],
    [20.6, -1.6],
    [39.8, -13.6],
  ]) {
    const barrel = buildBarrel();
    barrel.position.set(bx, baseY, bz);
    group.add(barrel);
    circleColliders.push({ x: bx, z: bz, radius: 0.4 });
  }

  // Cozy glowing brass brazier bowls framing the central market promenade
  const brazierSpots = [
    [cx - 7.8, cz - 2.4],
    [cx - 7.8, cz + 2.4],
  ];
  for (const [fx, fz] of brazierSpots) {
    const br = new THREE.Group();
    br.position.set(fx, baseY, fz);

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.72, 8), mats.iron);
    stand.position.y = 0.36;
    stand.castShadow = true;
    br.add(stand);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.22, 0.26, 10), mats.iron);
    bowl.position.y = 0.82;
    br.add(bowl);

    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 8), mats.candleFlame);
    fire.position.y = 1.08;
    br.add(fire);
    flickeringFlames.push({ mesh: fire, phase: fz * 0.7 });

    const fireHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#ffaa44',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    fireHalo.position.y = 1.1;
    fireHalo.scale.set(2.5, 2.5, 1);
    br.add(fireHalo);

    group.add(br);
    circleColliders.push({ x: fx, z: fz, radius: 0.48 });
  }

  // Subtle glossy wet-puddle reflection pools beneath stalls around the cobblestone plaza
  const wetRefTex = createGlowTexture(
    'rgba(255, 206, 120, 0.28)',
    'rgba(255, 158, 62, 0.11)',
    'rgba(255, 120, 30, 0.0)'
  );
  const wetRefMat = new THREE.MeshBasicMaterial({
    map: wetRefTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (const st of interactables) {
    const puddle = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), wetRefMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(st.x, baseY + 0.032, st.z);
    group.add(puddle);
  }

  // Subtle pulsing golden ground ring highlighting the active nearby stall
  const activeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 1.02, 28),
    new THREE.MeshBasicMaterial({
      color: '#ffe08a',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  activeRing.rotation.x = -Math.PI / 2;
  activeRing.position.y = baseY + 0.06;
  activeRing.visible = false;
  group.add(activeRing);

  // 5. OVERHEAD GOLDEN FAIRY LIGHT CANOPY + HANGING ORNAMENTS
  // Arranged in a crisp perimeter ring around the square so no cables pierce the giant tree!
  const poleCoords = [
    [cx - 11.2, cz - 10.5], // 0 NW
    [cx, cz - 14.5],        // 1 N
    [cx + 11.8, cz - 13.5], // 2 NE
    [cx + 11.8, cz + 13.5], // 3 SE
    [cx, cz + 14.5],        // 4 S
    [cx - 11.2, cz + 10.5], // 5 SW
  ];
  const baubleHangGeo = new THREE.SphereGeometry(0.18, 10, 10);
  for (let idx = 0; idx < poleCoords.length; idx++) {
    const [px, pz] = poleCoords[idx];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 6.4, 8), mats.iron);
    pole.position.set(px, baseY + 3.2, pz);
    pole.castShadow = true;
    group.add(pole);

    circleColliders.push({ x: px, z: pz, radius: 0.25 });

    // Connect each pole smoothly to the next pole around the courtyard
    const [nx, nz] = poleCoords[(idx + 1) % poleCoords.length];
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(px, baseY + 6.1, pz),
      new THREE.Vector3((px + nx) / 2, baseY + 4.95, (pz + nz) / 2),
      new THREE.Vector3(nx, baseY + 6.1, nz)
    );
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.025, 4, false), mats.iron));

    for (let i = 1; i < 14; i++) {
      const pt = curve.getPoint(i / 14);
      const b = new THREE.Mesh(bulbGeo, i % 2 === 0 ? mats.bulbWarm : mats.bulbAmber);
      b.scale.setScalar(0.85);
      b.position.copy(pt);
      b.position.y -= 0.08;
      group.add(b);

      // Oversized hanging ornaments sparkling along the market canopy
      if (i % 4 === 0) {
        const ornament = new THREE.Mesh(
          baubleHangGeo,
          (i + idx) % 2 === 0 ? mats.ornamentRed : mats.gold
        );
        ornament.position.set(pt.x, pt.y - 0.45, pt.z);
        group.add(ornament);
        hangingOrnaments.push({ mesh: ornament, baseX: ornament.position.x, phase: idx * 0.9 + i });
      }
    }
  }

  // Two gentle warm fill lights covering opposite halves of the market ring
  const northGlow = new THREE.PointLight('#ffbd62', 14, 24, 1.4);
  northGlow.position.set(cx + 2, baseY + 4.8, cz - 9.5);
  group.add(northGlow);

  const southGlow = new THREE.PointLight('#ffbd62', 14, 24, 1.4);
  southGlow.position.set(cx + 2, baseY + 4.8, cz + 9.5);
  group.add(southGlow);

  return {
    group,
    boxColliders,
    circleColliders,
    interactables,
    /**
     * Returns the closest interactable stall if the player is standing near its counter,
     * and smoothly positions the subtle golden interaction ring on the cobblestones.
     */
    getNearbyStall(playerPos) {
      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < interactables.length; i++) {
        const st = interactables[i];
        const d = Math.hypot(playerPos.x - st.x, playerPos.z - st.z);
        if (d <= st.radius && d < bestDist) {
          bestDist = d;
          best = st;
        }
      }
      if (best) {
        activeRing.visible = true;
        activeRing.position.x = best.x;
        activeRing.position.z = best.z;
      } else {
        activeRing.visible = false;
      }
      return best;
    },
    update(time) {
      if (activeRing.visible) {
        const p = 0.94 + Math.sin(time * 3.8) * 0.08;
        activeRing.scale.set(p, p, 1);
        activeRing.material.opacity = 0.45 + Math.sin(time * 3.8) * 0.25;
      }
      // Twinkle giant tree fairy bulbs
      for (let i = 0; i < twinklingBulbs.length; i++) {
        const b = twinklingBulbs[i];
        const pulse = 0.8 + 0.35 * Math.sin(time * 3.1 + b.phase);
        b.mesh.scale.setScalar(pulse);
      }

      // Gently spin shining golden star topper
      starGroup.rotation.y = Math.sin(time * 0.6) * 0.25;

      // Subtle breeze sway on hanging ornaments (drift-free relative to baseX)
      for (let i = 0; i < hangingOrnaments.length; i++) {
        const o = hangingOrnaments[i];
        o.mesh.position.x = o.baseX + Math.sin(time * 1.4 + o.phase) * 0.05;
      }

      // Gentle welcoming sway on market vendors
      for (let i = 0; i < vendorEntries.length; i++) {
        const v = vendorEntries[i];
        v.vendor.rotation.y = Math.sin(time * 1.0 + v.phase) * 0.16;
        v.vendor.position.y = Math.abs(Math.sin(time * 1.8 + v.phase)) * 0.025;
      }

      // Candle stall flames flicker delicately
      for (let i = 0; i < flickeringFlames.length; i++) {
        const f = flickeringFlames[i];
        const s = 0.9 + 0.22 * Math.sin(time * 8.5 + f.phase);
        f.mesh.scale.set(0.7, 1.5 * s, 0.7);
      }
    },
  };
}
