// Modullar orasidagi communication uchun event bus

class EventBus {
  constructor() { this.events = new Map(); }
  on(event, cb) {
    if (!this.events.has(event)) this.events.set(event, []);
    this.events.get(event).push(cb);
    return () => this.off(event, cb);
  }
  off(event, cb) {
    const list = this.events.get(event);
    if (!list) return;
    this.events.set(event, list.filter((fn) => fn !== cb));
  }
  emit(event, payload) {
    const list = this.events.get(event);
    if (!list) return;
    list.forEach((cb) => { try { cb(payload); } catch (e) { console.error(e); } });
  }
}

export const eventBus = new EventBus();