// Saturn halqasi

import * as THREE from 'three';

export function createSaturnRings(planetRadius) {
  const inner = planetRadius * 1.35;
  const outer = planetRadius * 2.2;
  const segments = 128;

  const geo = new THREE.RingGeometry(inner, outer, segments);

  // UV larni radial yo'nalishda to'g'rilash (tekstura uchun)
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const r = v3.length();
    const t = (r - inner) / (outer - inner);
    uv.setXY(i, t, 0.5);
  }

  // Procedural halqa teksturasi
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  for (let x = 0; x < 512; x++) {
    const t = x / 512;
    const a = 0.35 + Math.sin(t * 40) * 0.15 + Math.sin(t * 90 + 1.3) * 0.08;
    const gray = Math.floor(190 + Math.sin(t * 60) * 40);
    ctx.fillStyle = `rgba(${gray}, ${gray - 20}, ${gray - 60}, ${Math.max(0.12, a)})`;
    ctx.fillRect(x, 0, 1, 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });

  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = Math.PI / 2 - 0.22; // Saturnning 26.7° egilishi
  return ring;
}