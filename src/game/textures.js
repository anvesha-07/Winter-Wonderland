import * as THREE from 'three';

function seededRand(seedStart) {
  let s = seedStart;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Soft radial glow sprite texture for streetlamps, fairy lights,
 * headlights, moon halo, and wet-road reflections.
 */
export function createGlowTexture(
  innerColor = 'rgba(255, 240, 200, 1.0)',
  midColor = 'rgba(255, 190, 95, 0.42)',
  outerColor = 'rgba(255, 150, 50, 0.0)'
) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.3, midColor);
  grad.addColorStop(0.7, outerColor);
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural wet winter London road texture set:
 * dark damp asphalt with subtle stone grain and glossy rain-slick puddles
 * that catch golden streetlights and Christmas lights.
 */
export function createWetRoadTextures() {
  const size = 512;
  const rand = seededRand(101);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  // Base wet dark slate tarmac
  cCtx.fillStyle = '#1b2029';
  cCtx.fillRect(0, 0, size, size);

  // Mid-wet asphalt roughness
  rCtx.fillStyle = 'rgb(138,138,138)';
  rCtx.fillRect(0, 0, size, size);

  // Fine asphalt aggregate speckles
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 22 + Math.floor(rand() * 24);
    cCtx.fillStyle = `rgba(${v},${v + 4},${v + 12},0.42)`;
    cCtx.fillRect(x, y, 2, 2);

    const rv = 110 + Math.floor(rand() * 55);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.35)`;
    rCtx.fillRect(x, y, 2, 2);
  }

  // Glossy wet wheel-track bands running along Z (V axis)
  const tracks = [0.22, 0.36, 0.64, 0.78];
  for (const tx of tracks) {
    const grad = rCtx.createLinearGradient(size * (tx - 0.08), 0, size * (tx + 0.08), 0);
    grad.addColorStop(0, 'rgba(35,35,35,0)');
    grad.addColorStop(0.5, 'rgba(28,28,28,0.68)');
    grad.addColorStop(1, 'rgba(35,35,35,0)');
    rCtx.fillStyle = grad;
    rCtx.fillRect(size * (tx - 0.08), 0, size * 0.16, size);
  }

  // Organic shallow winter puddles for mirror-like specular streaks
  for (let i = 0; i < 16; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rx = 26 + rand() * 58;
    const ry = 40 + rand() * 75;

    const pGrad = rCtx.createRadialGradient(px, py, 0, px, py, rx);
    pGrad.addColorStop(0.0, 'rgba(18,18,18,0.92)');
    pGrad.addColorStop(0.6, 'rgba(32,32,32,0.58)');
    pGrad.addColorStop(1.0, 'rgba(120,120,120,0)');

    rCtx.save();
    rCtx.translate(px, py);
    rCtx.scale(1, ry / rx);
    rCtx.translate(-px, -py);
    rCtx.fillStyle = pGrad;
    rCtx.fillRect(px - rx, py - rx, rx * 2, rx * 2);
    rCtx.restore();

    // Darken wet puddle slightly
    const dGrad = cCtx.createRadialGradient(px, py, 0, px, py, rx);
    dGrad.addColorStop(0.0, 'rgba(10,14,22,0.32)');
    dGrad.addColorStop(1.0, 'rgba(10,14,22,0)');
    cCtx.save();
    cCtx.translate(px, py);
    cCtx.scale(1, ry / rx);
    cCtx.translate(-px, -py);
    cCtx.fillStyle = dGrad;
    cCtx.fillRect(px - rx, py - rx, rx * 2, rx * 2);
    cCtx.restore();
  }

  // Frosty curb-side slush strips on far left and right edges
  for (const edge of [0, 1]) {
    const xStart = edge === 0 ? 0 : size * 0.86;
    const grad = cCtx.createLinearGradient(
      edge === 0 ? 0 : size,
      0,
      edge === 0 ? size * 0.14 : size * 0.86,
      0
    );
    grad.addColorStop(0, 'rgba(205, 222, 245, 0.58)');
    grad.addColorStop(0.55, 'rgba(160, 180, 210, 0.16)');
    grad.addColorStop(1, 'rgba(160, 180, 210, 0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(xStart, 0, size * 0.14, size);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 5);
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, 5);

  return { map, roughnessMap };
}

/**
 * Procedural snow-dusted London paving flagstones & cobblestones
 * used on Regent Street sidewalks and the Covent Garden market plaza.
 */
export function createCobbleSidewalkTextures(repeatX = 4, repeatY = 18, snowAmount = 0.52) {
  const size = 256;
  const rand = seededRand(303);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  ctx.fillStyle = '#333b4a';
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const cw = size / cols;
  const ch = size / rows;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const shade = 68 + Math.floor(rand() * 26);
      const blue = shade + 12;
      ctx.fillStyle = `rgb(${shade},${shade + 4},${blue})`;
      ctx.fillRect(c * cw + offset + 2, r * ch + 2, cw - 4, ch - 4);

      // Soft snow accumulation along edges & patches
      if (rand() < snowAmount) {
        const sAlpha = 0.35 + rand() * 0.42;
        ctx.fillStyle = `rgba(218, 232, 248, ${sAlpha})`;
        ctx.fillRect(c * cw + offset + 3, r * ch + 3, cw - 6, (ch - 6) * (0.4 + rand() * 0.55));
      }
    }
  }

  // Drifting snow patches across paving
  for (let i = 0; i < 14; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 18 + rand() * 42;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, rad);
    grad.addColorStop(0, `rgba(225, 237, 252, ${snowAmount * 0.65})`);
    grad.addColorStop(1, 'rgba(225, 237, 252, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

/**
 * Generates a festive warm-lit Victorian shop window display texture
 * (toys, bakery, books, jewelry, tea room, fashion, gifts).
 */
export function createShopWindowTexture(theme = 'toys', seedVal = 1) {
  const w = 256;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seededRand(seedVal * 97 + theme.length * 13);

  // Warm golden interior backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (theme === 'bakery') {
    bg.addColorStop(0, '#ffdfa0');
    bg.addColorStop(0.55, '#f2a94e');
    bg.addColorStop(1, '#7a3f1a');
  } else if (theme === 'jewelry') {
    bg.addColorStop(0, '#f5ecff');
    bg.addColorStop(0.5, '#d1b984');
    bg.addColorStop(1, '#3d2f24');
  } else if (theme === 'books') {
    bg.addColorStop(0, '#f7d294');
    bg.addColorStop(0.6, '#c97e38');
    bg.addColorStop(1, '#4f2814');
  } else {
    bg.addColorStop(0, '#ffe8b0');
    bg.addColorStop(0.55, '#f5b056');
    bg.addColorStop(1, '#6b3320');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Interior shelves & silhouettes
  ctx.fillStyle = 'rgba(72, 34, 18, 0.72)';
  ctx.fillRect(14, h * 0.66, w - 28, 12);
  ctx.fillRect(28, h * 0.36, w - 56, 8);

  // Tiny festive Christmas tree in corner of shop display
  ctx.fillStyle = '#184431';
  ctx.beginPath();
  ctx.moveTo(w * 0.78, h * 0.24);
  ctx.lineTo(w * 0.67, h * 0.66);
  ctx.lineTo(w * 0.89, h * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe585';
  ctx.beginPath();
  ctx.arc(w * 0.78, h * 0.22, 6, 0, Math.PI * 2);
  ctx.fill();
  // Mini ornaments on window tree
  const colors = ['#ff3b47', '#ffd966', '#ffffff', '#ff9b42'];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = colors[i % colors.length];
    const oy = h * (0.32 + rand() * 0.28);
    const spread = ((oy - h * 0.24) / (h * 0.42)) * 22;
    const ox = w * 0.78 + (rand() - 0.5) * spread * 1.4;
    ctx.beginPath();
    ctx.arc(ox, oy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wrapped gifts / display goods along lower shelf
  const boxColors = ['#b3202d', '#1e5b42', '#e0a943', '#2d477a', '#f0e2c6'];
  for (let i = 0; i < 6; i++) {
    const bw = 18 + rand() * 14;
    const bh = 16 + rand() * 22;
    const bx = 22 + i * 24 + rand() * 4;
    const by = h * 0.66 - bh;
    ctx.fillStyle = boxColors[(i + seedVal) % boxColors.length];
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#ffe082';
    ctx.fillRect(bx + bw / 2 - 1.5, by, 3, bh);
    ctx.fillRect(bx, by + bh / 2 - 1.5, bw, 3);
  }

  // Fairy lights draped along top of glass
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(w * 0.25, 42, w * 0.5, 16);
  ctx.quadraticCurveTo(w * 0.75, 42, w, 14);
  ctx.stroke();

  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const lx = t * w;
    const ly = 14 + Math.sin(t * Math.PI * 2) * 0 + Math.abs(Math.sin(t * Math.PI * 2)) * 18;
    ctx.fillStyle = '#fff5cf';
    ctx.beginPath();
    ctx.arc(lx, ly + 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Victorian wooden mullion frame bars
  ctx.strokeStyle = '#1f1916';
  ctx.lineWidth = 7;
  ctx.strokeRect(0, 0, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w / 3, 0);
  ctx.lineTo(w / 3, h);
  ctx.moveTo((w * 2) / 3, 0);
  ctx.lineTo((w * 2) / 3, h);
  ctx.moveTo(0, h * 0.3);
  ctx.lineTo(w, h * 0.3);
  ctx.stroke();

  // Subtle frost corners
  for (const [cx, cy] of [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
  ]) {
    const f = ctx.createRadialGradient(cx, cy, 0, cx, cy, 38);
    f.addColorStop(0, 'rgba(220, 236, 255, 0.42)');
    f.addColorStop(1, 'rgba(220, 236, 255, 0)');
    ctx.fillStyle = f;
    ctx.fillRect(0, 0, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an elegant gold-on-heritage-color signboard texture
 * for Victorian storefronts or Covent Garden wooden stalls.
 */
export function createSignTexture(title, bgColor = '#172923', textColor = '#f4d27d', borderColor = '#d4aa4c') {
  const w = 512;
  const h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = textColor;
  ctx.font = 'bold 34px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, w / 2, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Classic white-and-black London street sign with red borough accent.
 */
export function createLondonStreetSignTexture(streetName, borough = 'CITY OF WESTMINSTER') {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f4f2ec';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#181a1f';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  ctx.fillStyle = '#17191d';
  ctx.font = 'bold 46px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(streetName, w / 2, h * 0.44);

  ctx.fillStyle = '#c1202b';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillText(borough, w / 2, h * 0.78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Iconic London Underground roundel sign texture.
 */
export function createRoundelTexture(label = 'PICCADILLY') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  const c = size / 2;

  // White backing disc inside ring
  ctx.fillStyle = '#f8f9fc';
  ctx.beginPath();
  ctx.arc(c, c, 94, 0, Math.PI * 2);
  ctx.fill();

  // Red ring
  ctx.strokeStyle = '#d31f2d';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.arc(c, c, 84, 0, Math.PI * 2);
  ctx.stroke();

  // Royal blue horizontal bar
  ctx.fillStyle = '#123e8f';
  ctx.fillRect(10, c - 26, size - 20, 52);

  // Label
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, c, c + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
