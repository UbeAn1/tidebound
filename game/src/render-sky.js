// Sky gradient, chart stars, sun/moon halo, clouds, parallax horizon and the far Apex Lighthouse beam.
import { VIEW_W } from './config.js';
import { hash01, clamp } from './random.js';
import { celestial } from './daynight.js';
import { star4, hexA } from './paint.js';

export function bodyScreenPosition(pal, hy) {
  const cel = celestial(pal.hours), bottom = hy - 42, range = Math.max(50, bottom - 62);
  return { x: cel.x * VIEW_W, y: 62 + (cel.y - .12) / .5 * (bottom - 62), body: cel.body, cel };
}

export function renderSky(c, sim, pal, clk, horizonY) {
  const hy = clamp(horizonY, 150, 664), cam = sim.camera;
  const g = c.createLinearGradient(0, 0, 0, hy + 40); g.addColorStop(0, pal.skyTop); g.addColorStop(.55, pal.skyMid); g.addColorStop(1, pal.skyBot); c.fillStyle = g; c.fillRect(0, 0, VIEW_W, hy + 60);
  const low = c.createRadialGradient(640, hy, 10, 640, hy, 620); low.addColorStop(0, hexA(pal.haze, .28)); low.addColorStop(1, hexA(pal.haze, 0)); c.fillStyle = low; c.fillRect(0, 0, VIEW_W, hy + 40);
  // stars and a few chart diamonds
  const sa = pal.starAlpha;
  if (sa > .02) {
    const skyH = Math.max(80, hy - 24);
    for (let i = 0; i < 130; i++) {
      const x = hash01(i * 1.37 + 2.1) * VIEW_W, y = hash01(i * 2.71 + 5.3) * skyH, tw = .55 + .45 * Math.sin(clk * .0018 + i * 1.73);
      if (i % 19 === 0) star4(c, x, y, 4.4 + hash01(i) * 2, `rgba(246,236,210,${sa * tw})`, `rgba(255,236,180,${sa * .5})`);
      else { c.fillStyle = `rgba(230,240,255,${sa * (.32 + .5 * hash01(i * 9.1)) * tw})`; c.beginPath(); c.arc(x, y, .6 + hash01(i * 4.3) * 1.1, 0, 7); c.fill(); }
    }
  }
  // sun or moon with halo
  const b = bodyScreenPosition(pal, hy), R = b.body === 'sun' ? 190 : 150, hg = c.createRadialGradient(b.x, b.y, 4, b.x, b.y, R);
  hg.addColorStop(0, hexA(pal.sunGlow, .55)); hg.addColorStop(.35, hexA(pal.sunGlow, .24)); hg.addColorStop(1, hexA(pal.sunGlow, 0)); c.fillStyle = hg; c.fillRect(b.x - R, b.y - R, R * 2, R * 2);
  c.save();
  if (b.body === 'sun') {
    c.strokeStyle = hexA(pal.sun, .5); c.lineWidth = 1.4; for (let i = 0; i < 16; i++) { const a = Math.PI * 2 * i / 16 + clk * .00004, r2 = i % 2 ? 47 : 56; c.beginPath(); c.moveTo(b.x + Math.cos(a) * 38, b.y + Math.sin(a) * 38); c.lineTo(b.x + Math.cos(a) * r2, b.y + Math.sin(a) * r2); c.stroke(); }
    const s = c.createRadialGradient(b.x - 10, b.y - 12, 4, b.x, b.y, 33); s.addColorStop(0, '#fffbe6'); s.addColorStop(.55, pal.sun); s.addColorStop(1, pal.sunGlow); c.fillStyle = s; c.beginPath(); c.arc(b.x, b.y, 33, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,74,38,.45)'; c.lineWidth = 1.5; c.stroke();
  } else {
    c.setLineDash([3, 5]); c.strokeStyle = hexA(pal.sunGlow, .4); c.lineWidth = 1; c.beginPath(); c.arc(b.x, b.y, 47, 0, 7); c.stroke(); c.setLineDash([]);
    const m = c.createRadialGradient(b.x - 8, b.y - 9, 3, b.x, b.y, 30); m.addColorStop(0, '#fffdf2'); m.addColorStop(.6, pal.sun); m.addColorStop(1, '#cfd8e2'); c.fillStyle = m; c.beginPath(); c.arc(b.x, b.y, 28, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,60,92,.55)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(150,170,195,.35)'; for (const [x, y, r] of [[-9, -7, 5.5], [8, 4, 4], [-3, 10, 3], [13, -9, 2.4]]) { c.beginPath(); c.arc(b.x + x, b.y + y, r, 0, 7); c.fill(); }
    c.fillStyle = hexA(pal.skyMid, .24); c.beginPath(); c.arc(b.x - 17, b.y + 5, 25, 0, 7); c.fill(); star4(c, b.x - 38, b.y - 26, 4, '#f6ecd2'); star4(c, b.x + 35, b.y + 17, 3, '#f6ecd2');
  }
  c.restore();
  // drifting clouds
  for (let i = 0; i < 9; i++) {
    const sp = .4 + hash01(i * 3.3) * .9, x = ((i * 190 + hash01(i) * 120 + clk * .008 * sp - cam.x * .04) % 1580 + 1580) % 1580 - 150, y = 54 + hash01(i * 5.1) * Math.max(50, hy * .42), s = .55 + hash01(i * 7.7) * .55;
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = pal.cloud; c.globalAlpha = .8; c.beginPath();
    for (let k = 0; k < 4; k++) { const cx = -42 + k * 28, cy = -Math.sin(k / 3 * Math.PI) * 16 + (hash01(i * 9 + k) - .5) * 6, r = 17 + Math.sin(k / 3 * Math.PI) * 12; c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, 7); }
    c.fill(); c.restore();
  }
  // far ridge and mid-distance drowned islands
  c.fillStyle = hexA(pal.far, .5); c.beginPath(); c.moveTo(0, hy + 2);
  const fs = ((cam.x * .03) % 860 + 860) % 860;
  for (let x = -40; x <= VIEW_W + 40; x += 14) { const wx = x + fs; c.lineTo(x, hy - 20 - 36 * Math.abs(Math.sin(wx * .006 + .4)) ** 1.6 - 16 * Math.sin(wx * .017) - 8 * Math.sin(wx * .041)); }
  c.lineTo(VIEW_W + 40, hy + 2); c.closePath(); c.fill();
  const ms = ((cam.x * .085) % 820 + 820) % 820;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 4; i++) {
    const seed = i + pass * 7.3, bx = i * 780 - ms + (pass ? -80 : 150), w = 160 + hash01(seed) * 150, pk = 34 + hash01(seed + 2) * 56 + pass * 12;
    c.fillStyle = hexA(pass ? pal.mid : pal.far, pass ? .86 : .62); c.beginPath(); c.moveTo(bx - w / 2, hy + 3); c.lineTo(bx - w * .36, hy - pk * .32); c.lineTo(bx - w * .22, hy - pk * .45); c.lineTo(bx - w * .1, hy - pk); c.lineTo(bx + w * .04, hy - pk * .72); c.lineTo(bx + w * .16, hy - pk * .88); c.lineTo(bx + w * .3, hy - pk * .28); c.lineTo(bx + w / 2, hy + 3); c.closePath(); c.fill();
    if (pass) { const tx = bx - w * .04, th = 24 + hash01(seed + 9) * 30, ty = hy - pk * .88 - th; c.fillRect(tx, ty, 14, th + 8); c.beginPath(); c.moveTo(tx - 4, ty); c.lineTo(tx + 7, ty - 16); c.lineTo(tx + 18, ty); c.closePath(); c.fill(); c.fillStyle = `rgba(255,220,150,${.25 + sa * .65})`; for (let k = 0; k < 3; k++) c.fillRect(tx + 4 + k % 2 * 5, ty + 7 + k * 9, 3, 4); }
  }
  // the Apex Lighthouse on the horizon, always sweeping its beam
  const lx = (((980 - cam.x * .085) % 1160) + 1160) % 1160 + 34, by = hy + 1, top = by - 92, ba = (.07 + sa * .22 + .04 * Math.sin(clk * .0014)) * (.5 + pal.dusk * .6), sw = Math.sin(clk * .0007) * .05;
  for (const d of [-1, 1]) { const a = .1 + sw * d, len = 250, lg = c.createLinearGradient(lx, top, lx + d * len, top + Math.sin(a) * len); lg.addColorStop(0, `rgba(255,227,154,${ba + .2})`); lg.addColorStop(1, 'rgba(255,227,154,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(lx, top + 4); c.lineTo(lx + d * len, top - 34 + Math.sin(a) * len); c.lineTo(lx + d * len, top + 28 + Math.sin(a) * len); c.closePath(); c.fill(); }
  c.fillStyle = hexA(pal.mid, .95); c.beginPath(); c.moveTo(lx - 52, by + 2); c.lineTo(lx - 22, by - 12); c.lineTo(lx - 8, by - 20); c.lineTo(lx + 14, by - 17); c.lineTo(lx + 46, by + 2); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(lx - 11, by - 14); c.lineTo(lx - 7, top + 10); c.lineTo(lx + 7, top + 10); c.lineTo(lx + 11, by - 14); c.closePath(); c.fill(); c.fillRect(lx - 11, top + 2, 22, 8);
  c.beginPath(); c.moveTo(lx - 12, top + 2); c.lineTo(lx, top - 15); c.lineTo(lx + 12, top + 2); c.closePath(); c.fill(); c.fillStyle = '#ffe7a8'; c.fillRect(lx - 4, top + 4, 8, 5);
  const mist = c.createLinearGradient(0, hy - 42, 0, hy + 8); mist.addColorStop(0, hexA(pal.haze, 0)); mist.addColorStop(.75, hexA(pal.haze, .28)); mist.addColorStop(1, hexA(pal.haze, .05)); c.fillStyle = mist; c.fillRect(0, hy - 42, VIEW_W, 52);
  return { horizonY: hy, body: b };
}
