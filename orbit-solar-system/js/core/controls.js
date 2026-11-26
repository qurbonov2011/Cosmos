// OrbitControls setup

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAMERA } from '../utils/constants.js';

export function createControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.5;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.5;
  controls.minDistance = CAMERA.minDistance;
  controls.maxDistance = CAMERA.maxDistance;
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  controls.maxPolarAngle = Math.PI * 0.95;
  controls.minPolarAngle = Math.PI * 0.05;
  controls.autoRotate = false;
  controls.target.set(0, 0, 0);
  return controls;
}