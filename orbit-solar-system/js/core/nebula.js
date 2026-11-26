// Nebula / galaktik fon sprite'lari

import * as THREE from 'three';
import { randomRange } from '../utils/helpers.js';

export class Nebula {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.build();
    this.scene.add(this.group);
  }

  /** Canvas orqali procedural nebula tekstura yaratish */
  createNebulaTexture(hue) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, `hsla(${hue}, 80%, 60%, 0.55)`);
    gradient.addColorStop(0.4, `hsla(${hue + 20}, 70%, 45%, 0.28)`);
    gradient.addColorStop(1, `hsla(${hue + 40}, 60%, 30%, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    // yumshoq zarrachalar
    for (let i = 0; i < 40; i++) {
      const r = randomRange(4, 20);
      const x = randomRange(20, size - 20);
      const y = randomRange(20, size - 20);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `hsla(${hue + randomRange(-20, 20)}, 90%, 70%, 0.35)`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  build() {
    const hues = [210, 260, 190, 300];
    for (let i = 0; i < 8; i++) {
      const hue = hues[i % hues.length];
      const tex = this.createNebulaTexture(hue + randomRange(-15, 15));
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      const angle = Math.random() * Math.PI * 2;
      const radius = randomRange(500, 1200);
      sprite.position.set(
        Math.cos(angle) * radius,
        randomRange(-300, 300),
        Math.sin(angle) * radius
      );
      const scale = randomRange(300, 700);
      sprite.scale.set(scale, scale, 1);
      this.group.add(sprite);
    }
  }

  dispose() {
    this.group.children.forEach((s) => {
      s.material.map?.dispose();
      s.material.dispose();
    });
    this.scene.remove(this.group);
  }
}