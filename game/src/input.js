// Keyboard, pointer and wheel input with CSS-to-canvas coordinate mapping for the 1280x720 stage.
import { VIEW_W, VIEW_H } from './config.js';

const STOP = new Set(['Space', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyQ', 'KeyE', 'KeyT', 'KeyW', 'KeyA', 'KeyS', 'KeyD']);
export function mapClientToCanvas(cv, cx, cy) { const r = cv.getBoundingClientRect(); return { x: (cx - r.left) * (r.width > 0 ? VIEW_W / r.width : 1), y: (cy - r.top) * (r.height > 0 ? VIEW_H / r.height : 1) }; }

export class Input {
  constructor(canvas, onGesture = null) {
    this.canvas = canvas; this.onGesture = onGesture; this.held = new Set(); this.events = []; this._down = null;
    const c = canvas, g = () => { if (this.onGesture) this.onGesture(); };
    window.addEventListener('keydown', (e) => { g(); if (STOP.has(e.code)) e.preventDefault(); if (!e.repeat) this.held.add(e.code); this.events.push({ type: 'key', code: e.code, repeat: e.repeat }); });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());
    c.addEventListener('pointerdown', (e) => { g(); try { c.setPointerCapture(e.pointerId); } catch { /* noop */ } const p = mapClientToCanvas(c, e.clientX, e.clientY); this._down = p; this.events.push({ type: 'down', x: p.x, y: p.y }); e.preventDefault(); });
    window.addEventListener('pointermove', (e) => { const p = mapClientToCanvas(c, e.clientX, e.clientY); this.events.push({ type: 'move', x: p.x, y: p.y }); });
    window.addEventListener('pointerup', (e) => { const p = mapClientToCanvas(c, e.clientX, e.clientY), d = this._down; this._down = null; this.events.push({ type: 'up', x: p.x, y: p.y, clicked: d ? Math.hypot(p.x - d.x, p.y - d.y) < 7 : false }); });
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.events.push({ type: 'wheel', dy: e.deltaY }); }, { passive: false });
  }
  consumeEvents() { const e = this.events; this.events = []; return e; }
}
