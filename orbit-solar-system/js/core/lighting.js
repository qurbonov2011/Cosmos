// Yorug'lik tizimi

import * as THREE from 'three';

export function createLighting(scene) {
  const lights = {};

  // Ambient — kosmosdagi yumshoq yorug'lik
  lights.ambient = new THREE.AmbientLight(0x223355, 0.35);
  scene.add(lights.ambient);

  // Quyoshdan tarqaladigan asosiy yorug'lik
  lights.sun = new THREE.PointLight(0xfff0d0, 3.2, 0, 1.2);
  lights.sun.position.set(0, 0, 0);
  scene.add(lights.sun);

  // Quyosh atrofidagi glow
  lights.sunGlow = new THREE.PointLight(0xff8a3a, 1.4, 80, 2);
  lights.sunGlow.position.set(0, 0, 0);
  scene.add(lights.sunGlow);

  // Chekka yorug'lik — chuqurlik hissi uchun
  lights.rim = new THREE.DirectionalLight(0x3366ff, 0.3);
  lights.rim.position.set(-1, 1, -1);
  scene.add(lights.rim);

  return lights;
}