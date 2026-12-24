// Fully synthesized WebAudio ambience and event sounds; no-ops safely without an AudioContext or before a user gesture.
export class TideAudio {
  constructor() { this.ctx = null; this.master = null; this.ready = false; this.muted = false; this.amb = null; }
  unlock() {
    if (this.ready || typeof window === 'undefined') return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = this.ctx = new AC(); this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : .55; this.master.connect(c.destination);
      const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = buf.getChannelData(0); let l = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + .02 * w) / 1.02; d[i] = l * 3.2 + w * .06; }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; const g = c.createGain(); g.gain.value = .11;
      src.connect(f).connect(g).connect(this.master); src.start(); this.amb = { f, g }; this.ready = true;
      if (c.state === 'suspended') c.resume().catch(() => {});
    } catch { this.ctx = null; this.ready = false; }
  }
  setMuted(m) { this.muted = !!m; if (this.ctx && this.master) { try { this.master.gain.setTargetAtTime(this.muted ? 0 : .55, this.ctx.currentTime, .04); } catch { /* noop */ } } }
  updateAmbient(mode, tide, night) { if (!this.amb || !this.ctx) return; try { this.amb.f.frequency.setTargetAtTime((night ? 360 : 520) + tide * 55, this.ctx.currentTime, .4); this.amb.g.gain.setTargetAtTime(mode === 'boat' ? .16 : .1, this.ctx.currentTime, .3); } catch { /* noop */ } }
  tone(freq, dur = .2, type = 'sine', vol = .12, slideTo = null, delay = 0) {
    if (!this.ready || this.muted) return; try {
      const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + .03);
    } catch { /* noop */ }
  }
  hiss(dur = .2, vol = .08, freq = 800, delay = 0) {
    if (!this.ready || this.muted) return; try {
      const t = this.ctx.currentTime + delay, n = Math.floor(this.ctx.sampleRate * dur), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = this.ctx.createBufferSource(); s.buffer = b; const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8; const g = this.ctx.createGain(); g.gain.value = vol;
      s.connect(f).connect(g).connect(this.master); s.start(t);
    } catch { /* noop */ }
  }
  play(n) {
    if (!this.ready || this.muted) return;
    const notes = (fs, d, ty = 'triangle', v = .11, step = .085) => fs.forEach((f, i) => this.tone(f, d, ty, v, null, i * step));
    if (n === 'step') this.hiss(.07, .05, 260);
    else if (n === 'paddle') { this.hiss(.22, .08, 520); this.tone(180, .12, 'sine', .04, 120); }
    else if (n === 'jump') this.tone(300, .16, 'triangle', .1, 620);
    else if (n === 'shrine') notes([523, 659, 784, 1047], .5, 'sine', .12, .07);
    else if (n === 'species') { this.tone(740, .2, 'triangle', .1); this.tone(988, .32, 'sine', .1, null, .1); }
    else if (n === 'relic') notes([392, 523, 659, 784, 1047], .7, 'triangle', .12, .08);
    else if (n === 'npc') { this.tone(440, .09, 'triangle', .09); this.tone(554, .11, 'triangle', .08, null, .08); }
    else if (n === 'quest' || n === 'start') notes([523, 659, 784, 1047, 1319], n === 'start' ? .8 : .36, 'triangle', .1, .09);
    else if (n === 'tide') { this.hiss(.5, .06, 420); this.tone(196, .5, 'sine', .05, 294); }
    else if (n === 'beach') this.hiss(.38, .12, 700);
    else if (n === 'codex') this.hiss(.08, .05, 1800);
    else if (n === 'deny') this.tone(180, .16, 'square', .05, 120);
    else this.tone(440, .12, 'sine', .07);
  }
}
