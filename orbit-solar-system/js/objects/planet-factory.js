// Barcha planetalarni yaratish va sahnaga qo'shish

import * as THREE from 'three';
import { planetsData } from '../data/planets-data.js';
import { Planet } from './planet.js';
import { Sun } from './sun.js';
import { createOrbitLine } from './orbit-line.js';

export class SolarSystem {
  constructor(scene) {
    this.scene = scene;
    this.sun = null;
    this.planets = [];
    this.orbitLines = [];
    this.group = new THREE.Group();
    scene.add(this.group);
    this.build();
  }

  build() {
    // Quyosh
    this.sun = new Sun(this.group);

    // Planetalar
    planetsData.forEach((data) => {
      if (data.id === 'sun') return;

      const planet = new Planet(data);
      this.planets.push(planet);
      this.group.add(planet.group);

      // Orbita chizig'i
      const line = createOrbitLine(
        data.orbitRadius,
        new THREE.Color(data.colorHex).lerp(new THREE.Color(0x223355), 0.6).getHex(),
        0.35
      );
      this.orbitLines.push(line);
      this.group.add(line);
    });
  }

  getPlanetById(id) {
    if (id === 'sun') return this.sun;
    return this.planets.find((p) => p.data.id === id);
  }

  getMeshes() {
    const arr = this.planets.map((p) => p.mesh);
    if (this.sun?.mesh) arr.push(this.sun.mesh);
    return arr;
  }

  setOrbitsVisible(visible) {
    this.orbitLines.forEach((l) => (l.visible = visible));
  }

  setSelected(id) {
    this.planets.forEach((p) => p.setSelected(p.data.id === id));
  }

  update(dt, elapsed, speed, paused) {
    this.sun?.update(dt);
    if (!paused) {
      this.planets.forEach((p) => p.update(dt, speed));
    }
  }

  dispose() {
    this.planets.forEach((p) => p.dispose());
    this.sun?.mesh?.geometry?.dispose();
    this.sun?.mesh?.material?.map?.dispose();
    this.sun?.mesh?.material?.dispose();
    this.orbitLines.forEach((l) => {
      l.geometry.dispose();
      l.material.dispose();
    });
    this.scene.remove(this.group);
  }
}