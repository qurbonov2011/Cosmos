// Global konstantalar

export const SPEEDS = [1, 2, 5, 10];

export const CAMERA = {
  initialPosition: { x: 0, y: 55, z: 95 },
  minDistance: 8,
  maxDistance: 320,
  resetDuration: 1400,
  selectDuration: 1600,
};

export const PLANET_SCALE = 1.0;

export const DEFAULT_SETTINGS = {
  showOrbits: true,
  glow: true,
  starCount: 4000,
  speed: 1,
  sound: false,
};

export const EVENTS = {
  PLANET_SELECTED: 'planet:selected',
  PLANET_DESELECTED: 'planet:deselected',
  SETTINGS_CHANGED: 'settings:changed',
  TRAVEL_START: 'travel:start',
  TRAVEL_END: 'travel:end',
  TOGGLE_ORBITS: 'toggle:orbits',
  SPEED_CHANGED: 'speed:changed',
  PLAY_PAUSE: 'play:pause',
  RESET_CAMERA: 'reset:camera',
};

export const COLORS = {
  accent: 0x00e5ff,
  accent2: 0x7cc7ff,
  white: 0xffffff,
};