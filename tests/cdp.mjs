// Minimal Chrome DevTools Protocol helper for local Edge headless testing and real screenshot capture.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';

export const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launchEdge({ port = 9333, profile = 'C:\\Users\\An1\\AppData\\Local\\Temp\\edge-tb-cdp', fresh = true } = {}) {
  if (fresh) { try { rmSync(profile, { recursive: true, force: true }); } catch { /* noop */ } }
  const args = [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--mute-audio', '--no-sandbox',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1280,720', '--force-device-scale-factor=1', 'about:blank',
  ];
  const proc = spawn(EDGE, args, { stdio: 'ignore', windowsHide: true });
  let target = null;
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      target = list.find((t) => t.type === 'page') || null;
      if (target) break;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  if (!target) { try { proc.kill(); } catch { /* noop */ } throw new Error('Edge CDP endpoint did not come up'); }
  const cdp = await CDP.connect(target.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const errors = [];
  const external = [];
  const requests = [];
  cdp.on('Runtime.exceptionThrown', (p) => errors.push(`exception: ${p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'unknown'}`));
  cdp.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error' || p.type === 'warning' || p.type === 'assert') {
      const text = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      errors.push(`console.${p.type}: ${text}`);
    }
  });
  cdp.on('Log.entryAdded', (p) => { if (p.entry?.level === 'error') errors.push(`log: ${p.entry.text}`); });
  cdp.on('Network.requestWillBeSent', (p) => {
    const u = p.request?.url || '';
    requests.push(u);
    if (/^https?:/i.test(u) && !/^http:\/\/(127\.0\.0\.1|localhost)(:|\/)/i.test(u)) external.push(u);
  });
  return { proc, cdp, port, errors, external, requests, url: target.url };
}

export class CDP {
  static connect(wsUrl) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      const c = new CDP(ws);
      ws.addEventListener('open', () => resolve(c), { once: true });
      ws.addEventListener('error', (e) => reject(new Error('CDP websocket error')), { once: true });
    });
  }
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    this.handlers = new Map();
    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
        else resolve(msg.result);
      } else if (msg.method) {
        for (const fn of this.handlers.get(msg.method) || []) { try { fn(msg.params); } catch { /* noop */ } }
      }
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); reject(new Error(`CDP timeout ${method}`)); } }, 30000);
    });
  }
  async eval(expression, awaitPromise = true) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise });
    if (r.exceptionDetails) throw new Error(`eval failed: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    return r.result?.value;
  }
  async waitFor(expression, timeoutMs = 15000, label = expression) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeoutMs) {
      try { if (await this.eval(expression)) return true; } catch { /* retry */ }
      await sleep(100);
    }
    throw new Error(`waitFor timeout: ${label}`);
  }
  async navigate(url) {
    await this.send('Page.navigate', { url });
    await sleep(120);
    await this.waitFor('document.readyState === "complete"', 15000, 'document ready');
  }
  async screenshot(file) {
    mkdirSync(dirname(file), { recursive: true });
    const r = await this.send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    writeFileSync(file, Buffer.from(r.data, 'base64'));
  }
  async key(code, key, type = 'press', extra = {}) {
    const map = { Enter: 13, Space: 32, Tab: 9, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, KeyA: 65, KeyD: 68, KeyE: 69, KeyF: 70, KeyM: 77, KeyP: 80, KeyQ: 81, KeyR: 82, KeyT: 84, KeyV: 86, KeyW: 87, KeyB: 66 };
    const base = { code, key, windowsVirtualKeyCode: map[code] ?? 0, nativeVirtualKeyCode: map[code] ?? 0, ...extra };
    if (type === 'press' || type === 'down') await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base });
    if (type === 'press' || type === 'up') await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  }
  async keyDown(code, key) { await this.key(code, key, 'down'); }
  async keyUp(code, key) { await this.key(code, key, 'up'); }
  async mouse(type, x, y, extra = {}) {
    await this.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseMoved' && extra.held ? 1 : type === 'mousePressed' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, ...extra });
  }
  async drag(x1, y1, x2, y2, steps = 8) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1, y: y1, button: 'none', buttons: 0 });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x1, y: y1, button: 'left', buttons: 1, clickCount: 1 });
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, button: 'left', buttons: 1 });
      await sleep(25);
    }
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x2, y: y2, button: 'left', buttons: 0, clickCount: 1 });
  }
  async click(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
  }
  close() { try { this.ws.close(); } catch { /* noop */ } }
}

export { sleep };
