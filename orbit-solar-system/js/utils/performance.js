// FPS monitor

export class FpsMonitor {
  constructor(callback, interval = 500) {
    this.callback = callback;
    this.interval = interval;
    this.frames = 0;
    this.lastTime = performance.now();
    this.running = false;
  }
  start() { this.running = true; this.loop(); }
  stop() { this.running = false; }
  loop = () => {
    if (!this.running) return;
    this.frames++;
    const now = performance.now();
    if (now - this.lastTime >= this.interval) {
      const fps = Math.round((this.frames * 1000) / (now - this.lastTime));
      this.callback(fps);
      this.frames = 0;
      this.lastTime = now;
    }
    requestAnimationFrame(this.loop);
  };
}