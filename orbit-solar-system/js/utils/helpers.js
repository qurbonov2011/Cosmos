// Yordamchi matematik funksiyalar

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export const lerp = (a, b, t) => a + (b - a) * t;

export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export const degToRad = (deg) => (deg * Math.PI) / 180;

export const randomRange = (min, max) => Math.random() * (max - min) + min;

export const formatNumber = (n) => {
  if (n === null || n === undefined) return '—';
  return new Intl.NumberFormat('uz-UZ').format(n);
};

export const selectEl = (sel, root = document) => root.querySelector(sel);
export const selectAll = (sel, root = document) => [...root.querySelectorAll(sel)];

export const createEl = (tag, className, innerHTML = '') => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (innerHTML) el.innerHTML = innerHTML;
  return el;
};

// Throttle - FPS uchun
export const throttle = (fn, delay) => {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn(...args);
    }
  };
};