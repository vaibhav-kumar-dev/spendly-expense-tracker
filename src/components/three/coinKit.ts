import * as THREE from 'three';

/**
 * Procedural pieces shared by the hero scene and the mini coin:
 * a lathed coin body with a raised rim, canvas-drawn emblem / reeded-edge
 * textures, and the debit card face. Nothing is downloaded.
 */

/** Half the coin's thickness at the rim, in coin units (radius = 1). */
export const COIN_HALF = 0.085;
const FIELD = 0.055;

// Coin profile, bottom centre -> top centre, revolved around Y.
const PROFILE: [number, number][] = [
  [0, -FIELD],
  [0.8, -FIELD],
  [0.83, -COIN_HALF],
  [0.95, -COIN_HALF],
  [0.985, -0.076],
  [1, -0.056],
  [1, 0.056],
  [0.985, 0.076],
  [0.95, COIN_HALF],
  [0.83, COIN_HALF],
  [0.8, FIELD],
  [0, FIELD],
];

export function createCoinGeometry(segments = 64) {
  return new THREE.LatheGeometry(
    PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );
}

export const createFaceGeometry = () => new THREE.CircleGeometry(0.8, 48);

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** Reeded edge: vertical ridges only in the band of the lathe UVs that covers the coin's side. */
function reedingTexture() {
  const c = canvas(512, 44);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, c.width, c.height);
  const band = c.height / (PROFILE.length - 1);
  const y0 = band * 5;
  for (let x = 0; x < c.width; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? '#f0f0f0' : '#202020';
    ctx.fillRect(x, y0, 4, band);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// The brand "S" from the favicon, in a 64-unit box.
const S_PATH = 'M18 40c3 4 8 6 14 6 7 0 12-3 12-9 0-5-4-7-11-8.5-6-1.3-8-2.4-8-4.8 0-2.6 2.6-4.2 6.6-4.2 3.6 0 6.4 1.3 8.4 3.6';

function drawEmblem(ctx: CanvasRenderingContext2D, size: number, ink: string, base: string, guilloche: string | null) {
  const mid = size / 2;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  if (guilloche) {
    ctx.strokeStyle = guilloche;
    ctx.lineWidth = 1.5;
    for (let r = 26; r < mid * 0.86; r += 9) {
      ctx.beginPath();
      ctx.arc(mid, mid, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = size * 0.016;
  ctx.beginPath();
  ctx.arc(mid, mid, mid * 0.93, 0, Math.PI * 2);
  ctx.stroke();
  // dotted inner ring
  ctx.fillStyle = ink;
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(mid + Math.cos(a) * mid * 0.84, mid + Math.sin(a) * mid * 0.84, size * 0.006, 0, Math.PI * 2);
    ctx.fill();
  }
  const scale = size / 64 * 1.15;
  ctx.save();
  ctx.translate(mid - 31 * scale, mid - 32 * scale);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(S_PATH));
  ctx.restore();
}

function emblemTextures() {
  const size = 512;
  const color = canvas(size, size);
  drawEmblem(color.getContext('2d')!, size, '#a7a99a', '#ffffff', '#ececec');
  const bump = canvas(size, size);
  drawEmblem(bump.getContext('2d')!, size, '#ffffff', '#000000', '#2a2a2a');
  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return { map, bump: new THREE.CanvasTexture(bump) };
}

export interface CoinMaterials {
  body: THREE.MeshStandardMaterial;
  face: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/** Glossy metal for one coin finish (standard PBR + environment reflections; cheaper than physical). `tint` is the metal colour (lime-gold, mint-silver...). */
export function createCoinMaterials(tint: string, emissive = '#000000'): CoinMaterials {
  const reeding = reedingTexture();
  const { map, bump } = emblemTextures();
  const shared = {
    color: new THREE.Color(tint),
    metalness: 1,
    roughness: 0.18,
    emissive: new THREE.Color(emissive),
    emissiveIntensity: 0,
  };
  const body = new THREE.MeshStandardMaterial({ ...shared, bumpMap: reeding, bumpScale: 0.7 });
  const face = new THREE.MeshStandardMaterial({
    ...shared,
    map,
    bumpMap: bump,
    bumpScale: 1.6,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  return {
    body,
    face,
    dispose: () => {
      [body, face].forEach((m) => m.dispose());
      [reeding, map, bump].forEach((t) => t.dispose());
    },
  };
}

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

/** The printed face of the debit card (transparent outside the rounded corners). */
export function drawCardFace(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const display = '"Bricolage Grotesque Variable", "DM Sans Variable", system-ui, sans-serif';
  const body = '"DM Sans Variable", system-ui, sans-serif';
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  roundRect(ctx, 0, 0, w, h, h * 0.07);
  ctx.clip();

  // lime glow + sheen
  const glow = ctx.createRadialGradient(w * 0.88, h * 1.05, 10, w * 0.88, h * 1.05, w * 0.62);
  glow.addColorStop(0, 'rgba(198,244,50,0.55)');
  glow.addColorStop(0.55, 'rgba(52,211,153,0.16)');
  glow.addColorStop(1, 'rgba(52,211,153,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // topographic lines
  ctx.strokeStyle = 'rgba(214,251,92,0.12)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(w * 0.95, h * 0.1, w * 0.2 + i * 38, h * 0.18 + i * 30, -0.4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#ecfdf3';
  ctx.font = `700 ${h * 0.12}px ${display}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Spendly', w * 0.065, h * 0.2);

  // contactless arcs
  ctx.strokeStyle = 'rgba(236,253,243,0.85)';
  ctx.lineWidth = h * 0.012;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(w * 0.87, h * 0.16, h * (0.035 + i * 0.03), -0.8, 0.8);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(236,253,243,0.92)';
  ctx.font = `500 ${h * 0.075}px ${body}`;
  const digits = ['5280', '••••', '••••', '2026'];
  digits.forEach((d, i) => ctx.fillText(d, w * 0.065 + i * w * 0.17, h * 0.69));

  ctx.fillStyle = 'rgba(236,253,243,0.6)';
  ctx.font = `600 ${h * 0.045}px ${body}`;
  ctx.fillText('DEMO CARDHOLDER', w * 0.065, h * 0.86);
  ctx.fillText('12/29', w * 0.5, h * 0.86);

  // brand mark: two overlapping discs
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#c6f432';
  ctx.beginPath();
  ctx.arc(w * 0.83, h * 0.82, h * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(150,224,181,0.85)';
  ctx.beginPath();
  ctx.arc(w * 0.9, h * 0.82, h * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createCardTexture(onRedraw: () => void) {
  const w = 1024;
  const h = Math.round(w / 1.59);
  const c = canvas(w, h);
  const ctx = c.getContext('2d')!;
  drawCardFace(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  // Redraw once the self-hosted fonts are ready, so the wordmark uses Bricolage.
  Promise.all([document.fonts.load('700 64px "Bricolage Grotesque Variable"'), document.fonts.load('500 40px "DM Sans Variable"')])
    .then(() => {
      drawCardFace(ctx, w, h);
      tex.needsUpdate = true;
      onRedraw();
    })
    .catch(() => undefined);
  return tex;
}

/** Soft radial blob used as a fake contact shadow. */
export function createShadowTexture() {
  const c = canvas(128, 128);
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.6)');
  g.addColorStop(0.5, 'rgba(0,0,0,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Falls with gravity, lands, then makes one small bounce. Returns a 0..1 height factor (1 = start). */
export function dropCurve(p: number) {
  if (p <= 0) return 1;
  if (p < 0.68) return 1 - Math.pow(p / 0.68, 2);
  const q = clamp01((p - 0.68) / 0.32);
  return Math.sin(q * Math.PI) * 0.045 * (1 - q);
}
