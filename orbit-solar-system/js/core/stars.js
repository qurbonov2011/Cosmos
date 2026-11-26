// Yulduzli fon (miltillash bilan)

import * as THREE from 'three';
import { randomRange } from '../utils/helpers.js';

export class StarField {
  constructor(scene, count = 4000) {
    this.scene = scene;
    this.count = count;
    this.points = null;
    this.twinklePoints = null;
    this.build();
  }

  build() {
    this.dispose();
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const colors = new Float32Array(this.count * 3);

    const palette = [
      [1, 1, 1],
      [0.75, 0.85, 1],
      [0.9, 0.9, 1],
      [1, 0.92, 0.8],
    ];

    for (let i = 0; i < this.count; i++) {
      const r = randomRange(400, 1800);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(randomRange(-1, 1));
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      sizes[i] = randomRange(0.8, 3.0);
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c[0];
      colors[i * 3 + 1] = c[1];
      colors[i * 3 + 2] = c[2];
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 2.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(geo, mat);
    this.scene.add(this.points);
  }

  setCount(count) {
    this.count = count;
    this.build();
  }

  dispose() {
    if (this.points) {
      this.scene.remove(this.points);
      this.points.geometry.dispose();
      this.points.material.dispose();
      this.points = null;
    }
  }

  update(t) {
    // Sekin miltillash
    if (this.points) {
      this.points.material.opacity = 0.75 + Math.sin(t * 0.5) * 0.15;
      this.points.rotation.y = t * 0.005;
    }
  }
}