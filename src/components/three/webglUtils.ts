import * as THREE from 'three';

/**
 * Checks whether WebGL is supported and enabled, and whether the user
 * prefers reduced motion. Used for device-aware quality & static fallbacks.
 */
export function canRenderWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Device-aware DPR cap to avoid excessive GPU load on high-DPI mobile screens.
 */
export function getOptimalDpr(): number {
  if (typeof window === 'undefined') return 1;
  const isMobile = window.innerWidth < 768;
  return Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
}

/**
 * Generates a fine woven linen PBR bump + roughness texture procedurally.
 */
export function createLinenTextures(repeat = 3): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle cross-weave fibers
  for (let i = 0; i < size; i += 2) {
    const alpha = 0.08 + Math.random() * 0.14;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(i, 0, 1, size);

    const alphaH = 0.06 + Math.random() * 0.12;
    ctx.fillStyle = `rgba(0,0,0,${alphaH})`;
    ctx.fillRect(0, i, size, 1);
  }

  // Slight organic mottling
  for (let n = 0; n < 450; n++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 2 + Math.random() * 6;
    const shade = Math.random() > 0.5 ? 210 : 75;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.05)`;
    ctx.fillRect(x, y, w, 1);
  }

  const bumpMap = new THREE.CanvasTexture(canvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat, repeat);

  const roughnessMap = new THREE.CanvasTexture(canvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeat, repeat);

  return { bumpMap, roughnessMap };
}

/**
 * Generates subtle brushed dark slate texture for the gift box plinth.
 */
export function createSlateTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#14181f';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 4 + Math.random() * 24;
    const v = 18 + Math.floor(Math.random() * 18);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${v},${v + 2},${v + 6},0.16)`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Generates a soft circular glow sprite texture for bokeh/snow particles.
 */
export function createSoftDiscTexture(innerColor = 'rgba(255,250,240,1)'): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, 'rgba(255,248,232,0.55)');
  grad.addColorStop(1, 'rgba(255,248,232,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}
