// Quyosh 3D obyekti (glow + shader)

import * as THREE from 'three';

export class Sun {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.build();
    scene.add(this.group);
  }

  /** Procedural quyosh teksturasi */
  createTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    const base = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    base.addColorStop(0, '#fff8c0');
    base.addColorStop(0.5, '#ffb347');
    base.addColorStop(0.85, '#ff7b1a');
    base.addColorStop(1, '#cc4400');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    // sirt "granulalari"
    for (let i = 0; i < 600; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * 6 + 1;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const bright = Math.random() > 0.5;
      g.addColorStop(0, bright ? 'rgba(255,255,220,0.5)' : 'rgba(180,80,20,0.35)');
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
    // Asosiy sfera
    const geo = new THREE.SphereGeometry(5, 48, 48);
    const mat = new THREE.MeshBasicMaterial({
      map: this.createTexture(),
      color: 0xffffff,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.userData.planetId = 'sun';
    this.mesh.userData.isSun = true;
    this.group.add(this.mesh);

    // Glow — additive sfera
    const glowMat = new THREE.SpriteMaterial({
      map: this.createGlowTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffaa44,
    });
    this.glow = new THREE.Sprite(glowMat);
    this.glow.scale.set(22, 22, 1);
    this.group.add(this.glow);

    // Kichikroq ichki glow
    const innerGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.createGlowTexture(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: 0xffe0a0,
      })
    );
    innerGlow.scale.set(12, 12, 1);
    this.group.add(innerGlow);
    this.innerGlow = innerGlow;
  }

  createGlowTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,220,140,0.9)');
    g.addColorStop(0.25, 'rgba(255,170,60,0.5)');
    g.addColorStop(0.55, 'rgba(255,120,30,0.15)');
    g.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  update(dt) {
    if (this.mesh) this.mesh.rotation.y += dt * 0.05;
    if (this.glow) {
      const s = 22 + Math.sin(performance.now() * 0.001) * 0.6;
      this.glow.scale.set(s, s, 1);
    }
  }
}