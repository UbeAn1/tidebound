// Tide water body (tint, light shafts, fish, bubbles) and luminous surface (line, foam, moon road, wake).
import { VIEW_W, VIEW_H, WORLD_W } from './config.js';
import { hash01, clamp } from './random.js';
import { WORLD } from './world.js';
import { groundYAt, waterDepthAt } from './terrain.js';
import { bodyScreenPosition } from './render-sky.js';
import { hexA } from './paint.js';

const surf = (x, sy, cx, ck) => sy + Math.sin(x * .016 + cx * .004 + ck * .0022) * 4 + Math.sin(x * .039 - cx * .006 - ck * .0031) * 2.1 + Math.sin(x * .007 + ck * .0011) * 3;

export function renderWaterBase(c, sim, pal, clk) {
  const cam = sim.camera, seaY = sim.seaY, sy = seaY - cam.y; if (sy > VIEW_H + 20) return;
  const top = Math.max(0, sy), h = VIEW_H - top; if (h <= 0) return;
  c.save(); c.beginPath(); c.rect(0, top, VIEW_W, h); c.clip();
  const g = c.createLinearGradient(0, top, 0, VIEW_H); g.addColorStop(0, hexA(pal.waterTop, .5)); g.addColorStop(.35, hexA(pal.waterMid, .68)); g.addColorStop(1, hexA(pal.waterDeep, .86)); c.fillStyle = g; c.fillRect(0, top, VIEW_W, h);
  c.fillStyle = hexA(pal.waterTop, .14); c.fillRect(0, top, VIEW_W, h);
  const band = c.createLinearGradient(0, top, 0, top + 82); band.addColorStop(0, hexA(pal.waterTop, .52)); band.addColorStop(1, hexA(pal.waterTop, 0)); c.fillStyle = band; c.fillRect(0, top, VIEW_W, 82);
  // light shafts
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 230 + 70 - cam.x * .35) % 1520 + 1520) % 1520 - 120, wt = 28 + hash01(i * 3.1) * 44, sl = 70 + hash01(i * 7.3) * 80 + Math.sin(clk * .0006 + i) * 16, len = 270 + hash01(i * 2.7) * 170, a = .07 + .04 * Math.sin(clk * .001 + i * 1.9);
    const sg = c.createLinearGradient(0, top, 0, top + len); sg.addColorStop(0, hexA('#d8fff8', a)); sg.addColorStop(.7, hexA('#8ff4e8', a * .35)); sg.addColorStop(1, hexA('#8ff4e8', 0));
    c.fillStyle = sg; c.beginPath(); c.moveTo(bx, top); c.lineTo(bx + wt, top); c.lineTo(bx + wt + sl, top + len); c.lineTo(bx + sl - wt * .5, top + len); c.closePath(); c.fill();
  }
  // fish schools (dark silhouettes)
  for (const s of WORLD.schools) {
    const sx = s.x + Math.sin(clk * .00022 + s.phase) * 36 - cam.x; if (sx < -160 || sx > VIEW_W + 160) continue;
    const yy = seaY + s.yOff + Math.sin(clk * .0008 + s.phase) * 10 - cam.y; if (waterDepthAt(s.x, seaY) < s.yOff + 6 || yy < top + 26 || yy > VIEW_H - 10) continue;
    c.fillStyle = 'rgba(3,20,38,.55)';
    for (let i = 0; i < s.count; i++) {
      const fx = sx + (i - s.count / 2) * s.size * 2.6 + Math.sin(clk * .002 + i * 1.7 + s.phase) * 7, fy = yy + Math.sin(clk * .0015 + i * 1.1 + s.phase) * 9, len = s.size * 2.1;
      c.beginPath(); c.ellipse(fx, fy, len, s.size * .62, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(fx + len * .7, fy); c.lineTo(fx + len * 1.6, fy - s.size * .7); c.lineTo(fx + len * 1.6, fy + s.size * .7); c.closePath(); c.fill();
    }
  }
  // sparse rising motes
  for (let i = 0; i < 16; i++) {
    const wx = hash01(i * 7.3 + 1.7) * WORLD_W, sx = wx - cam.x; if (sx < -20 || sx > VIEW_W + 20) continue;
    const depth = (hash01(i * 5.1) * 420 + clk * .001 * (9 + hash01(i * 3.9) * 14)) % 430, yy = seaY + depth - cam.y; if (yy < Math.max(top, sy) + 8 || yy > VIEW_H - 6 || groundYAt(wx) < seaY + 6) continue;
    c.fillStyle = hexA(i % 3 ? '#bff8f0' : '#ffe6ac', (.18 + hash01(i * 2.2) * .34) * (1 - depth / 520)); c.beginPath(); c.arc(sx + Math.sin(clk * .0015 + i * 2) * 7, yy, 1.4 + hash01(i * 4.7) * 1.6, 0, 7); c.fill();
  }
  c.restore();
}

export function renderWaterFront(c, sim, pal, clk) {
  const cam = sim.camera, seaY = sim.seaY, sy = seaY - cam.y; if (sy > VIEW_H + 26) return;
  const p = sim.player, px = p.x - cam.x; c.save();
  // sun / moon road
  const body = bodyScreenPosition(pal, clamp(sy, 150, 660)), rs = pal.starAlpha * .9 + .45;
  if (sy > -10 && sy < VIEW_H + 10) for (let i = 0; i < 21; i++) {
    const y = sy + 5 + i * 9; if (y > VIEW_H + 8) break;
    c.fillStyle = hexA(pal.reflection, clamp((.55 - i * .026) * rs, 0, .8)); c.beginPath(); c.ellipse(body.x + Math.sin(clk * .0021 + i * 1.7 + cam.x * .002) * (5 + i * 2.4), y, 12 + i * 4.2 + Math.sin(clk * .003 + i * 1.3) * 6, 1.8 + i % 3 * .6, 0, 0, 7); c.fill();
  }
  // boat wake
  if (p.mode === 'boat' && px > -140 && px < VIEW_W + 140) {
    c.lineCap = 'round'; c.strokeStyle = hexA('#e8fffb', .5); c.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) { const d = i ? 1 : -1, off = 26 + i * 26, wob = Math.sin(clk * .004 + i * 2) * 4; c.beginPath(); c.moveTo(px + d * 22 - p.dir * 10, sy + 4); c.quadraticCurveTo(px + d * (34 + off * .4), sy + 8 + wob, px + d * (38 + off * .8) - p.dir * Math.min(70, Math.abs(p.vx) * .25), sy + 10 + wob * .5); c.stroke(); }
    c.strokeStyle = 'rgba(8,36,54,.42)'; c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(px, sy + 8 + i * 4, 42 - i * 9, 4.2, 0, .1, Math.PI - .1); c.stroke(); }
  }
  // wading tint
  if (p.mode === 'walk' && px > -60 && px < VIEW_W + 60) { const d = groundYAt(p.x) - seaY; if (d > 0 && d <= 34) { const gy = groundYAt(p.x) - cam.y; c.fillStyle = hexA(pal.waterTop, .42); c.beginPath(); c.moveTo(px - 24, sy); c.lineTo(px + 24, sy); c.lineTo(px + 20, gy + 4); c.lineTo(px - 20, gy + 4); c.closePath(); c.fill(); } }
  // luminous surface line
  const wave = () => { c.beginPath(); for (let x = -10; x <= VIEW_W + 10; x += 6) { const y = surf(x, sy, cam.x, clk); x === -10 ? c.moveTo(x, y) : c.lineTo(x, y); } };
  c.save(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(5,34,52,.5)'; c.lineWidth = 8; wave(); c.stroke();
  c.shadowColor = pal.starAlpha > .4 ? '#9fdcff' : '#8ff4e8'; c.shadowBlur = 14 + pal.starAlpha * 8;
  const lg = c.createLinearGradient(0, 0, VIEW_W, 0); lg.addColorStop(0, hexA('#dffef8', .72)); lg.addColorStop(.5, hexA(pal.reflection, .95)); lg.addColorStop(1, hexA('#dffef8', .72)); c.strokeStyle = lg; c.lineWidth = 3; wave(); c.stroke(); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.88)'; c.lineWidth = 1.1; wave(); c.stroke();
  // foam crests and glints
  c.lineCap = 'round';
  for (let i = 0; i < 44; i++) {
    const x = ((hash01(i * 4.7 + 2.3) * 1340 - (cam.x * .18) % 1340) + 1340) % 1340 - 30, y = surf(x, sy, cam.x, clk);
    if (Math.sin(x * .016 + cam.x * .004 + clk * .0022) + Math.sin(x * .039 - cam.x * .006 - clk * .0031) * .6 < .15) continue;
    c.strokeStyle = `rgba(232,255,250,${.3 + hash01(i) * .45})`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 7, y - 2.4); c.quadraticCurveTo(x, y - 5.6, x + 7 + hash01(i * 3) * 5, y - 2.2); c.stroke();
  }
  c.restore();
}
