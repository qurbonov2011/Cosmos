// Planeta teksturalari — procedural generation (yuklash shart emas)

import * as THREE from 'three';

/** Asosiy gradient + shovqin bilan sirt yaratish */
function makePlanetTexture(baseColor, accentColor, { noise = 0.15, bands = 0, craters = 0, landmasses = 0 } = {}) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Asosiy gradient
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, shade(baseColor, -0.25));
  grad.addColorStop(0.5, baseColor);
  grad.addColorStop(1, shade(baseColor, -0.3));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Gaz gigantlar uchun gorizontal tasmalar
  if (bands > 0) {
    for (let i = 0; i < bands; i++) {
      const y = (i / bands) * size + Math.random() * 6;
      const h = 4 + Math.random() * 14;
      ctx.fillStyle = shade(accentColor, (Math.random() - 0.5) * 0.3);
      ctx.globalAlpha = 0.35 + Math.random() * 0.3;
      ctx.fillRect(0, y, size, h);
    }
    ctx.globalAlpha = 1;
  }

  // Quruqlik dog'lari (Yer/Mars uchun)
  if (landmasses > 0) {
    for (let i = 0; i < landmasses; i++) {
      ctx.beginPath();
      const cx = Math.random() * size;
      const cy = Math.random() * size;
      const r = 20 + Math.random() * 60;
      ctx.moveTo(cx + r, cy);
      for (let a = 0; a <= Math.PI * 2; a += 0.3) {
        const rr = r * (0.6 + Math.random() * 0.6);
        ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7);
      }
      ctx.closePath();
      ctx.fillStyle = shade(accentColor, (Math.random() - 0.5) * 0.2);
      ctx.globalAlpha = 0.55 + Math.random() * 0.35;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Kraterlar (Merkuriy / Mars / Oy uchun)
  if (craters > 0) {
    for (let i = 0; i < craters; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 2 + Math.random() * 12;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,0.45)');
      g.addColorStop(0.7, 'rgba(0,0,0,0.15)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Umumiy shovqin
  if (noise > 0) {
    const imgData = ctx.getImageData(0, 0, size, size);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() - 0.5) * 255 * noise;
      data[i] = Math.max(0, Math.min(255, data[i] + n));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function shade(hex, amt) {
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);
  r = Math.max(0, Math.min(255, Math.floor(r + amt * 255)));
  g = Math.max(0, Math.min(255, Math.floor(g + amt * 255)));
  b = Math.max(0, Math.min(255, Math.floor(b + amt * 255)));
  return `rgb(${r},${g},${b})`;
}

/** Planeta id ga qarab tekstura konfiguratsiyasi */
export function createPlanetTexture(planet) {
  const cfg = {
    mercury: { accent: '#7a7169', noise: 0.18, craters: 120 },
    venus: { accent: '#f0cf9b', noise: 0.10, bands: 10 },
    earth: { accent: '#3e8a3a', noise: 0.08, landmasses: 8 },
    mars: { accent: '#8b3a0e', noise: 0.15, craters: 40, landmasses: 5 },
    jupiter: { accent: '#c68a4b', noise: 0.10, bands: 18 },
    saturn: { accent: '#c9b58b', noise: 0.08, bands: 14 },
    uranus: { accent: '#7ad9df', noise: 0.05, bands: 4 },
    neptune: { accent: '#3b5be0', noise: 0.06, bands: 5 },
  }[planet.id] || { noise: 0.1 };

  return makePlanetTexture(planet.color, cfg.accent || planet.color, cfg);
}