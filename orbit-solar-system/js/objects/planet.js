// Planeta klassi — orbit va o'q aylanishi

import * as THREE from 'three';
import { createPlanetTexture } from './textures.js';
import { createSaturnRings } from './saturn-rings.js';

export class Planet {
  constructor(data) {
    this.data = data;
    this.orbitAngle = Math.random() * Math.PI * 2;
    this.mesh = null;
    this.ring = null;
    this.group = new THREE.Group();
    this.build();
  }

  build() {
    const { radius, colorHex } = this.data;

    // Sfera
    const geo = new THREE.SphereGeometry(radius, 40, 40);
    const tex = createPlanetTexture(this.data);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.05,
      emissive: colorHex,
      emissiveIntensity: 0.08,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.userData.planetId = this.data.id;
    this.mesh.userData.isPlanet = true;
    this.mesh.rotation.z = THREE.MathUtils.degToRad(8 + Math.random() * 10);

    // Orbitada joylashish uchun group ichida
    this.group.add(this.mesh);

    // Saturn halqasi
    if (this.data.id === 'saturn') {
      this.ring = createSaturnRings(radius);
      this.mesh.add(this.ring);
    }

    // Dastlabki pozitsiya
    this.updatePosition(0);
  }

  /** dt — animatsiya vaqtida chaqiriladi */
  update(dt, speed = 1) {
    // O'z o'qi atrofida aylanish
    if (this.mesh) this.mesh.rotation.y += this.data.rotationSpeed * dt * 60 * speed;

    // Orbitada harakatlanish
    this.orbitAngle += this.data.orbitalSpeed * dt * speed * 0.3;
    this.updatePosition();

    // Saturn halqasi o'q bilan birga aylanadi
    if (this.ring) this.ring.rotation.z += dt * 0.02;
  }

  updatePosition() {
    const r = this.data.orbitRadius;
    this.group.position.x = Math.cos(this.orbitAngle) * r;
    this.group.position.z = Math.sin(this.orbitAngle) * r;
  }

  /** Tanlanganda glow effekti qo'shish */
  setSelected(selected, glowEnabled = true) {
    if (!this.mesh) return;
    const mat = this.mesh.material;
    if (selected && glowEnabled) {
      mat.emissive = new THREE.Color(0x00e5ff);
      mat.emissiveIntensity = 0.55;
    } else if (selected) {
      mat.emissiveIntensity = 0.3;
    } else {
      mat.emissive = new THREE.Color(this.data.colorHex);
      mat.emissiveIntensity = 0.08;
    }
  }

  getWorldPosition(target = new THREE.Vector3()) {
    return this.mesh.getWorldPosition(target);
  }

  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.material.map?.dispose();
      this.mesh.material.dispose();
    }
    if (this.ring) {
      this.ring.geometry.dispose();
      this.ring.material.map?.dispose();
      this.ring.material.dispose();
    }
  }
}