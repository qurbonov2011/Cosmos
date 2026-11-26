// requestAnimationFrame loop

export class AnimationLoop {
  constructor(callback) {
    this.callback = callback;
    this.running = true;
    this.clock = { start: performance.now(), last: performance.now(), delta: 0, elapsed: 0 };
    this._raf = null;
  }

  start() {
    this.running = true;
    this.clock.last = performance.now();
    this._tick();
  }

  _tick = () => {
    if (!this.running) return;
    const now = performance.now();
    const delta = (now - this.clock.last) / 1000;
    this.clock.last = now;
    this.clock.delta = Math.min(delta, 0.1); // sakrashni cheklash
    this.clock.elapsed = (now - this.clock.start) / 1000;
    try {
      this.callback(this.clock);
    } catch (e) {
      console.error('Animation loop error:', e);
    }
    this._raf = requestAnimationFrame(this._tick);
  };

  pause() { this.running = false; }
  resume() { if (!this.running) { this.running = true; this.clock.last = performance.now(); this._tick(); } }
  stop() { this.running = false; cancelAnimationFrame(this._raf); }
}