// Terrain cross-sections, paving, deterministic decor, nine landmarks, shrines and relic markers.
import { VIEW_W, WORLD_H, REGION_W } from './config.js';
import { hash01, clamp } from './random.js';
import { REGIONS } from './regions.js';
import { groundYAt, groundSlopeAt } from './terrain.js';
import { SHRINES } from './shrines.js';
import { WORLD } from './world.js';
import { hexA, diamond, star4 } from './paint.js';

const K = '#0a1622';
const gl = (c, x, y, r, col, a = .55) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, hexA(col, a)); g.addColorStop(.45, hexA(col, a * .32)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ln = (c, x, y, X, Y, col = K, w = 2) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); };
const rr = (c, x, y, w, h, r, f, s = null, lw = 2) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
const pg = (c, pts, f, s = K, lw = 2) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
const win = (c, x, y, w, h, lit) => { c.beginPath(); c.moveTo(x - w / 2, y + h); c.lineTo(x - w / 2, y + w / 2); c.quadraticCurveTo(x - w / 2, y, x, y); c.quadraticCurveTo(x + w / 2, y, x + w / 2, y + w / 2); c.lineTo(x + w / 2, y + h); c.closePath(); c.fillStyle = lit ? '#ffd27a' : '#132a38'; if (lit) { c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = 7; c.fill(); c.restore(); } else c.fill(); c.strokeStyle = 'rgba(8,20,31,.6)'; c.lineWidth = 1; c.stroke(); };

function terrain(c, cam) {
  const vl = cam.x - 30, vr = cam.x + VIEW_W + 30;
  for (let r = Math.max(0, Math.floor(vl / REGION_W)); r <= Math.min(8, Math.floor(vr / REGION_W)); r++) {
    const reg = REGIONS[r], a = Math.max(vl, reg.x0 - (r ? 2 : 0)), b = Math.min(vr, reg.x1 + (r < 8 ?2 : 0)); if (b <= a) continue;
    const th = reg.theme, gy = (x) => groundYAt(clamp(x, 0, 12600));
    c.save(); c.beginPath(); c.moveTo(a, WORLD_H); for (let x = a; x <= b; x += 8) c.lineTo(x, gy(x)); c.lineTo(b, WORLD_H); c.closePath();
    const g = c.createLinearGradient(0, 380, 0, 1280); g.addColorStop(0, th.earth); g.addColorStop(.4, th.earth); g.addColorStop(.68, th.deep); g.addColorStop(1, '#201a24'); c.fillStyle = g; c.fill(); c.clip();
    for (const [o, w, al] of [[28, 1.3, .34], [72, 1.6, .36], [136, 1.4, .32], [220, 1.8, .28], [330, 1.5, .24], [460, 2.2, .2]]) {
      c.beginPath(); for (let x = a - 8; x <= b + 8; x += 18) { const y = gy(x) + o + Math.sin(x * .021 + o * .06) * 5 + Math.sin(x * .005) * 12; x === a - 8 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = `rgba(34,19,20,${al})`; c.lineWidth = w; c.stroke();
    }
    c.strokeStyle = 'rgba(36,21,20,.28)'; c.lineWidth = 1.1; c.beginPath(); for (let x = Math.ceil(a / 22) * 22; x < b; x += 22) { const y = gy(x); c.moveTo(x, y + 7); c.lineTo(x - 6, y + 17); } c.stroke();
    c.restore();
    for (const [col, w, dy] of [['rgba(255,238,200,.5)', 1.3, -1.5], [K, 3, 0]]) { c.beginPath(); for (let x = a; x <= b; x += 8) { x === a ? c.moveTo(x, gy(x) + dy) : c.lineTo(x, gy(x) + dy); } c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); }
  }
  for (let x = Math.floor((cam.x - 30) / 26) * 26; x < cam.x + VIEW_W + 30; x += 26) {
    if (x < 4 || x > 12596) continue; const y = groundYAt(x); if (Math.abs(groundSlopeAt(x, 7)) > .16) continue;
    if (y > 560) { rr(c, x - 9.5, y + 1, 19, 6, 2, 'rgba(250,233,198,.24)', 'rgba(34,20,20,.5)', 1.1); if (hash01(x) > .68) { c.fillStyle = 'rgba(110,242,228,.22)'; c.fillRect(x - 7, y + 3, 8, 2); } }
    else { c.fillStyle = 'rgba(255,240,205,.16)'; c.beginPath(); c.ellipse(x, y + 3, 6, 2.2, 0, 0, 7); c.fill(); }
  }
}

function tower(c, bx, by, w, top, tilt, body, roof, pal, clk, o = {}) {
  c.save(); c.translate(bx, by); c.rotate(tilt); const h = by - top;
  pg(c, [[-w / 2, 0], [-w * .41, -h], [w * .41, -h], [w / 2, 0]], body, K, 2.4);
  c.save(); c.clip(); const sh = c.createLinearGradient(-w / 2, 0, w / 2, 0); sh.addColorStop(0, 'rgba(20,14,22,.36)'); sh.addColorStop(.45, 'rgba(255,244,220,.08)'); sh.addColorStop(1, 'rgba(20,14,22,.42)'); c.fillStyle = sh; c.fillRect(-w, -h - 20, w * 2, h + 30);
  c.strokeStyle = 'rgba(45,28,24,.25)'; c.lineWidth = 1; c.beginPath(); for (let y = -38; y > -h; y -= 44) { c.moveTo(-w, y); c.lineTo(w, y); } c.stroke(); c.restore();
  const cols = w > 50 ? 2 : 1;
  for (let row = 0; row * 46 < h - 60; row++) for (let j = 0; j < cols; j++) { const wx = cols === 1 ? 0 : (j ? w * .19 : -w * .19); win(c, wx, -h + 26 + row * 46, cols === 1 ? w * .26 : w * .2, 15, hash01(row * 5.3 + j * 3.1 + bx * .07) < .5 + pal.dusk * .32); }
  if (o.belfry) {
    // illuminated clock face under the cornice, hands set to flood (four o'clock)
    const cy = -h + 31, cr = 16;
    gl(c, 0, cy, 44, '#ffd27a', .58);
    c.save(); c.shadowColor = '#ffe1a0'; c.shadowBlur = 16;
    c.beginPath(); c.arc(0, cy, cr + 3.6, 0, 7); c.fillStyle = '#8b5f25'; c.fill();
    c.beginPath(); c.arc(0, cy, cr, 0, 7); c.fillStyle = '#fff2cf'; c.fill(); c.restore();
    c.strokeStyle = K; c.lineWidth = 2; c.beginPath(); c.arc(0, cy, cr + 3.6, 0, 7); c.stroke();
    c.strokeStyle = '#8b5f25'; c.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = i % 3 === 0 ? cr - 5.4 : cr - 3.2; c.beginPath(); c.moveTo(Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(Math.cos(a) * (cr - 1), cy + Math.sin(a) * (cr - 1)); c.stroke(); }
    c.strokeStyle = '#12283a'; c.lineCap = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, cy); c.lineTo(Math.cos(Math.PI / 6) * (cr - 8), cy + Math.sin(Math.PI / 6) * (cr - 8)); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(0, cy); c.lineTo(5, cy - cr + 4.5); c.stroke();
    c.fillStyle = '#d9a441'; c.beginPath(); c.arc(0, cy, 2.7, 0, 7); c.fill();
    // gold cornice band and arched bell chamber with a swinging bronze bell
    c.fillStyle = '#c9963e'; c.fillRect(-w * .46, -h + 52, w * .92, 5); c.strokeStyle = K; c.lineWidth = 1.4; c.strokeRect(-w * .46, -h + 52, w * .92, 5);
    c.beginPath(); c.moveTo(-w * .3, -h + 62); c.lineTo(-w * .3, -h + 112); c.quadraticCurveTo(0, -h + 136, w * .3, -h + 112); c.lineTo(w * .3, -h + 62); c.closePath(); c.fillStyle = '#0d2433'; c.fill(); c.strokeStyle = K; c.lineWidth = 2.2; c.stroke();
    gl(c, 0, -h + 96, 30, '#ffd27a', .5);
    c.save(); c.translate(0, -h + 68); c.rotate(Math.sin(clk * .0018 + bx * .01) * .08);
    c.beginPath(); c.moveTo(-11, 6); c.quadraticCurveTo(-12, 30, -14, 36); c.lineTo(14, 36); c.quadraticCurveTo(12, 30, 11, 6); c.quadraticCurveTo(0, 0, -11, 6); c.closePath();
    const bgr = c.createLinearGradient(-14, 6, 14, 36); bgr.addColorStop(0, '#ffe6a0'); bgr.addColorStop(.55, '#d9a441'); bgr.addColorStop(1, '#9b6d30'); c.fillStyle = bgr; c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = '#8b5f25'; c.beginPath(); c.arc(0, 39, 4, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 1.2; c.stroke();
    c.restore();
  }
  if (o.spire) { c.strokeStyle = '#8b5f25'; c.lineWidth = 3; c.beginPath(); c.arc(0, -h + 28, 14, 0, 7); c.stroke(); c.strokeStyle = '#f6d68a'; c.lineWidth = 1.4; c.stroke(); }
  const wl = o.seaY - by;
  if (wl > -h - 10) { c.strokeStyle = 'rgba(70,130,96,.65)'; c.lineWidth = 3; c.beginPath(); for (let x = -w / 2; x <= w / 2; x += 4) { const y = wl + Math.sin(x * .5 + clk * .002) * 3; x === -w / 2 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
  const rh = o.roofH ?? Math.max(26, w * .7);
  if (o.steeple) {
    // tall pointed slate steeple with a gold weather-star, unique to the Drowned Belfry
    c.beginPath(); c.moveTo(-w * .58, -h); c.quadraticCurveTo(-w * .3, -h - rh * .5, -w * .05, -h - rh); c.lineTo(0, -h - rh - 6); c.lineTo(w * .05, -h - rh); c.quadraticCurveTo(w * .3, -h - rh * .5, w * .58, -h); c.closePath();
    const rg = c.createLinearGradient(-w * .5, -h - rh, w * .5, -h); rg.addColorStop(0, '#3a8a94'); rg.addColorStop(.5, '#2b6f80'); rg.addColorStop(1, '#1c4b5c'); c.fillStyle = rg; c.fill(); c.strokeStyle = K; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = '#e7bd6a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * .26, -h - rh * .3); c.lineTo(w * .26, -h - rh * .3); c.stroke();
    c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = 10; ln(c, 0, -h - rh, 0, -h - rh - 20, K, 2.4); ln(c, 0, -h - rh, 0, -h - rh - 20, '#e7bd6a', 1.5); star4(c, 0, -h - rh - 13, 6.5, '#ffe6a8', '#8b5f25'); c.restore();
  } else {
    c.beginPath();
    if (o.dome) { c.ellipse(0, -h, w * .46, rh, 0, Math.PI, Math.PI * 2); c.closePath(); } else { c.moveTo(-w * .58, -h); c.quadraticCurveTo(-w * .3, -h - rh * .45, 0, -h - rh); c.quadraticCurveTo(w * .3, -h - rh * .45, w * .58, -h); c.closePath(); }
    c.fillStyle = roof; c.fill(); c.strokeStyle = K; c.lineWidth = 2.2; c.stroke(); ln(c, 0, -h - rh, 0, -h - rh - 16, K, 2); c.fillStyle = '#f6d68a'; c.beginPath(); c.arc(0, -h - rh - 17, 3, 0, 7); c.fill();
  }
  c.restore();
}

function decor(c, d, pal, clk) {
  const { kind, h, w, shade } = d, gy = pal.glow || '#ffd27a', stone = ['#d4c2a2', '#c4b090', '#b7a487', '#cbb69a', '#a99880'][shade % 5];
  c.save(); c.translate(d.x, d.y); c.rotate(d.tilt * .45);
  if (kind === 'kelp') { for (let i = -1; i <= 1; i++) { const s = Math.sin(clk * .0012 + d.phase + i) * 11; c.strokeStyle = i ? '#3a7c62' : '#4f9a70'; c.lineWidth = i ? 2.2 : 3.4; c.beginPath(); c.moveTo(i * 6, 0); c.bezierCurveTo(i * 6 + s, -h * .35, i * 6 - s, -h * .7, i * 6 + s * .6, -h); c.stroke(); } }
  else if (kind === 'coral') { for (const [a, l, wd] of [[-1.65, h * .5, 5], [-2.2, h * .36, 3.4], [-1.1, h * .38, 3.4], [-2.6, h * .26, 2.2], [-.8, h * .26, 2.2]]) { ln(c, 0, 0, Math.cos(a) * l, Math.sin(a) * l, wd > 4 ? '#bd5a48' : '#e08268', wd); c.fillStyle = hexA(gy, .8); c.beginPath(); c.arc(Math.cos(a) * l, Math.sin(a) * l, 2.4, 0, 7); c.fill(); } }
  else if (kind === 'column') { const ch = 40 + h; rr(c, -w * .55, -6, w * 1.1, 6, 1, '#d3c0a0', K, 1.8); rr(c, -w / 2, -ch, w, ch - 6, 0, '#e4d2ad', K, 2); ln(c, 0, -ch + 6, 0, -8, 'rgba(60,40,32,.3)', 1); rr(c, -w * .62, -ch - 5, w * 1.24, 6, 1, '#dccbaa', K, 1.6); if (d.glow) { c.fillStyle = hexA(gy, .6); c.beginPath(); c.arc(0, -ch * .55, 2.6, 0, 7); c.fill(); } }
  else if (kind === 'arch') { const ah = 46 + h * .5, aw = Math.max(22, w + 12); c.strokeStyle = '#cdbb9b'; c.lineWidth = 7; c.beginPath(); c.moveTo(-aw, 0); c.lineTo(-aw, -ah); c.quadraticCurveTo(-aw, -ah - 28, 0, -ah - 30); c.quadraticCurveTo(aw, -ah - 28, aw, -ah); c.lineTo(aw, 0); c.stroke(); diamond(c, 0, -ah - 30, 4, '#e7bd6a', K, 1.2); }
  else if (kind === 'lantern' || kind === 'post' || kind === 'banner' || kind === 'tidepole') { const ph = 36 + h % 20; ln(c, 0, 0, 0, -ph, K, 3.4); ln(c, 0, 0, 0, -ph, '#b88a45', 1.8); gl(c, 0, -ph, 30, '#ffc76a', .5); rr(c, -4.5, -ph - 6, 9, 11, 3, '#ffe2a0', K, 1.4); if (kind === 'banner') pg(c, [[0, -ph + 2], [18, -ph + 8], [14, -ph + 20], [0, -ph + 15]], '#c65e45', null); }
  else if (kind === 'pool') { const g = c.createRadialGradient(0, -2, 2, 0, -2, 34); g.addColorStop(0, hexA(gy, .75)); g.addColorStop(1, 'rgba(20,70,90,.15)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -2, 34, 8, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(200,248,244,.6)'; c.lineWidth = 1.2; c.stroke(); }
  else if (kind === 'glass') { pg(c, [[-w * .5, 0], [-w * .25, -h * .62], [w * .3, -h * .5], [w * .6, 0]], 'rgba(160,240,238,.3)'); }
  else if (kind === 'tower') { const th = 50 + h * .55; rr(c, -w * .62, -th, w * 1.24, th, 0, '#c2ad8e', K, 2); c.fillStyle = '#b09a7d'; for (let i = -1; i <= 1; i++) c.fillRect(i * w * .45 - w * .18, -th - 7, w * .36, 8); win(c, 0, -th + 16, 8, 13, pal.starAlpha > .3 || pal.dusk > .4); }
  else { c.beginPath(); c.ellipse(0, -h * .35, w * .55, Math.max(7, h * .45), 0, 0, 7); c.fillStyle = kind === 'rock' ? '#7d7168' : stone; c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke(); }
  c.restore();
}

function bazaar(c, reg, pal, clk, seaY) {
  const x = reg.landmark.x, b = groundYAt(x);
  rr(c, x - 158, b - 16, 330, 18, 0, 'rgba(60,40,36,.6)', null);
  for (let i = 0; i < 4; i++) {
    const ax = x - 122 + i * 82; c.beginPath(); c.moveTo(ax - 31, b - 16); c.lineTo(ax - 31, b - 82); c.quadraticCurveTo(ax - 31, b - 117, ax, b - 121); c.quadraticCurveTo(ax + 31, b - 117, ax + 31, b - 82); c.lineTo(ax + 31, b - 16);
    c.strokeStyle = '#c8b28f'; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = K; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(ax - 20, b - 16); c.lineTo(ax - 20, b - 80); c.quadraticCurveTo(ax - 20, b - 106, ax, b - 108); c.quadraticCurveTo(ax + 20, b - 106, ax + 20, b - 80); c.lineTo(ax + 20, b - 16); c.closePath(); c.fillStyle = 'rgba(7,24,38,.82)'; c.fill();
    if (i === 1) { gl(c, ax, b - 45, 34, '#6ef2e4', .35); c.fillStyle = hexA('#6ef2e4', .5); c.beginPath(); c.arc(ax, b - 44, 5, 0, 7); c.fill(); }
  }
  c.strokeStyle = K; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - 64, b - 520); c.quadraticCurveTo(x + 2, b - 470, x + 70, b - 470); c.stroke(); c.strokeStyle = '#b88a45'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < 5; i++) { const lx = x - 34 + i * 16, ly = b - 486 + Math.abs(i - 2) * 7; gl(c, lx, ly, 22, '#ffc76a', .5); c.fillStyle = '#ffe1a0'; c.beginPath(); c.roundRect(lx - 3.5, ly - 6, 7, 9, 2); c.fill(); }
  const tw = [[-154, 34, 755, .1, '#a88c6d', '#b05846', {}], [-112, 40, 695, -.13, '#b99a78', '#b05846', {}], [-64, 44, 585, -.07, '#c9ad86', '#2c7c86', { dome: 1 }], [0, 64, 436, .035, '#d8bf98', '#2b6f80', { belfry: 1, steeple: 1, roofH: 60 }], [70, 48, 528, .11, '#c5a67f', '#2b6f80', { spire: 1 }], [128, 42, 600, .08, '#b8956f', '#b85a43', {}], [176, 36, 710, -.05, '#a98a68', '#2b6f80', {}]];
  for (const [dx, w, top, tilt, body, roof, o] of tw) tower(c, x + dx, b, w, top, tilt, body, roof, pal, clk, { ...o, seaY });
  drownedRoad(c, reg, pal, clk, seaY);
}

// The Drowned Processional: a timber landing, a flooded stone causeway with lamp beacons and quay stairs
// linking the western quay, the floating boat and the Belfry. Scenery only — no world/collision data changes.
function drownedRoad(c, reg, pal, clk, seaY) {
  const x0 = reg.x0, ground = (x) => groundYAt(x);
  // 1) timber landing where the western bank slides into the flooded basin
  const jx0 = x0 + 238, jx1 = x0 + 404, jy = 679;
  for (const px of [jx0 + 24, jx0 + 62, jx0 + 102, jx0 + 144]) {
    rr(c, px - 5, jy, 10, 76, 2, '#5a3d2c', K, 2);
    c.fillStyle = '#c9963e'; c.fillRect(px - 5, jy - 3, 10, 4);
    c.strokeStyle = 'rgba(30,18,16,.55)'; c.lineWidth = 1; c.beginPath(); for (let yy = jy + 14; yy < jy + 72; yy += 15) { c.moveTo(px - 5, yy); c.lineTo(px + 5, yy); } c.stroke();
  }
  rr(c, jx0, jy - 8, jx1 - jx0, 12, 2, '#8a5a3a', K, 2.4);
  c.fillStyle = 'rgba(255,226,170,.2)'; c.fillRect(jx0 + 2, jy - 7, jx1 - jx0 - 4, 4);
  c.strokeStyle = 'rgba(40,22,16,.6)'; c.lineWidth = 1.2; c.beginPath(); for (let px = jx0 + 14; px < jx1; px += 14) { c.moveTo(px, jy - 7); c.lineTo(px, jy + 3); } c.stroke();
  c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = 9; c.strokeStyle = '#ffe6a8'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(jx0 + 2, jy - 9); c.lineTo(jx1 - 2, jy - 9); c.stroke(); c.restore();
  for (const [lx, lh] of [[jx0 + 10, 42], [jx1 - 10, 46]]) {
    ln(c, lx, jy - 8, lx, jy - 8 - lh, K, 3.8); ln(c, lx, jy - 8, lx, jy - 8 - lh, '#b88a45', 2.2);
    gl(c, lx, jy - 12 - lh, 34, '#ffc76a', .62); rr(c, lx - 5.5, jy - 20 - lh, 11, 13, 3, '#ffe6a8', K, 1.6);
  }
  // landing steps down to the causeway
  for (let i = 0; i < 3; i++) rr(c, x0 + 400 + i * 8, 674 + i * 7, 12, 7, 1.5, '#dccba6', K, 1.8);

  // 2) flooded stone causeway across the bazaar basin on tall piers
  const deck = 696, d0 = x0 + 400, d1 = x0 + 840, shelf1 = x0 + 1040, stair1 = x0 + 1164;
  for (const px of [x0 + 438, x0 + 522, x0 + 612, x0 + 704, x0 + 792]) {
    const gy = ground(px), pgr = c.createLinearGradient(px - 9, 0, px + 9, 0); pgr.addColorStop(0, '#5d6f74'); pgr.addColorStop(.45, '#c9d6cf'); pgr.addColorStop(1, '#526267');
    rr(c, px - 9, deck, 18, gy - deck, 3, pgr, K, 2.2);
    c.fillStyle = 'rgba(231,189,106,.8)'; for (let yy = deck + 24; yy < gy - 8; yy += 54) { c.beginPath(); c.arc(px, yy, 2.3, 0, 7); c.fill(); }
  }
  const topAt = (x) => x <= d1 ? deck : ground(x) - 2;
  // road body: basin bridge slabs + shallow shelf paving
  c.beginPath(); c.moveTo(d0, topAt(d0));
  for (let x = d0; x <= shelf1; x += 10) c.lineTo(x, topAt(x));
  for (let x = shelf1; x >= d0; x -= 10) c.lineTo(x, topAt(x) + 15);
  c.closePath();
  const rg = c.createLinearGradient(0, 684, 0, 744); rg.addColorStop(0, '#f8e9c4'); rg.addColorStop(.3, '#dcc7a0'); rg.addColorStop(1, '#6d5544'); c.fillStyle = rg; c.fill(); c.strokeStyle = K; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke();
  // bright paved crown along the top of the causeway
  c.beginPath(); c.moveTo(d0, topAt(d0)); for (let x = d0; x <= shelf1; x += 10) c.lineTo(x, topAt(x)); for (let x = shelf1; x >= d0; x -= 10) c.lineTo(x, topAt(x) + 5); c.closePath(); c.fillStyle = 'rgba(255,246,220,.52)'; c.fill();
  // slab joints and worn courses
  c.save(); c.beginPath(); c.moveTo(d0, topAt(d0)); for (let x = d0; x <= shelf1; x += 10) c.lineTo(x, topAt(x)); for (let x = shelf1; x >= d0; x -= 10) c.lineTo(x, topAt(x) + 15); c.closePath(); c.clip();
  c.strokeStyle = 'rgba(52,34,28,.48)'; c.lineWidth = 1.3; c.beginPath();
  for (let x = d0 + 14; x < shelf1; x += 25) { const y = topAt(x); c.moveTo(x, y + 3); c.lineTo(x - 3, y + 16); }
  c.stroke();
  c.strokeStyle = 'rgba(52,34,28,.3)'; c.lineWidth = 1.1; c.beginPath();
  for (let x = d0; x <= shelf1; x += 10) { const y = topAt(x) + 8 + Math.sin(x * .07) * 1.2; x === d0 ? c.moveTo(x, y) : c.lineTo(x, y); }
  c.stroke(); c.restore();
  // 3) stone stair climbing the eastern bank to the quay and shrine
  for (let sx = shelf1; sx < stair1; sx += 15) {
    const y = ground(sx) - 2;
    rr(c, sx, y - 2, 15, 10, 1.5, '#e3d2ae', K, 1.9);
    c.fillStyle = 'rgba(255,246,214,.45)'; c.fillRect(sx + 2, y - 1, 11, 2.2);
    c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = 7; c.strokeStyle = '#ffe6a8'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx + 1, y - 2); c.lineTo(sx + 14, y - 2); c.stroke(); c.restore();
  }
  // luminous gold edge along the whole drowned road, linking landing to belfry to quay
  c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = 10; c.strokeStyle = '#ffe6a8'; c.lineWidth = 2.3; c.lineJoin = 'round'; c.beginPath();
  let first = true; for (let x = d0 + 2; x <= shelf1; x += 10) { const y = topAt(x) - 1; first ? c.moveTo(x, y) : c.lineTo(x, y); first = false; } c.stroke(); c.restore();
  c.strokeStyle = 'rgba(255,246,214,.55)'; c.lineWidth = 1.1; c.beginPath(); for (let x = d0 + 2; x <= shelf1; x += 10) { const y = topAt(x) + 6; x === d0 + 2 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  // gold waystones set into the paving
  for (let dx = d0 + 26; dx <= shelf1 - 14; dx += 68) { const y = topAt(dx) - 3; gl(c, dx, y, 12, '#ffe6a8', .5); diamond(c, dx, y, 3.4, '#fff2c8', '#8b5f25', 1); }
  // lamp beacons rising above the waterline keep the route readable at thumbnail size
  for (const lx of [x0 + 414, x0 + 492, x0 + 568, x0 + 646, x0 + 838, x0 + 930, x0 + 1020]) {
    const by = topAt(lx), lh = 54;
    ln(c, lx, by, lx, by - lh, K, 4.4); ln(c, lx, by, lx, by - lh, '#c9963e', 2.5);
    c.fillStyle = '#e7bd6a'; c.beginPath(); c.arc(lx, by - lh - 1, 3.4, 0, 7); c.fill();
    gl(c, lx, by - lh - 12, 36, '#ffc76a', .68);
    c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = 10; rr(c, lx - 6, by - lh - 21, 12, 14, 3, '#ffe6a8', K, 1.6); c.restore();
    pg(c, [[lx + 2, by - lh - 3], [lx + 17, by - lh + 2], [lx + 2, by - lh + 7]], '#c65e45', K, 1.1);
  }
}

function archive(c, reg, pal, clk) {
  const x = reg.landmark.x, b = groundYAt(x), t = b - 24;
  for (let i = 0; i < 3; i++) rr(c, x - (430 - i * 40) / 2, b - i * 12 - 12, 430 - i * 40, 13, 2, i % 2 ? '#c6b08e' : '#d3bf9d', K, 1.8);
  rr(c, x - 162, t - 196, 324, 196, 0, '#8e8272', K, 2.4);
  c.beginPath(); c.moveTo(x - 56, t); c.lineTo(x - 56, t - 108); c.quadraticCurveTo(x - 56, t - 168, x, t - 172); c.quadraticCurveTo(x + 56, t - 168, x + 56, t - 108); c.lineTo(x + 56, t); c.closePath();
  const tg = c.createRadialGradient(x, t - 84, 4, x, t - 84, 110); tg.addColorStop(0, '#8ff4e8'); tg.addColorStop(.35, '#2b8b9a'); tg.addColorStop(.8, '#102f4a'); tg.addColorStop(1, '#0a1e30'); c.fillStyle = tg; c.fill();
  gl(c, x, t - 80, 110, '#7ff0e6', .32); c.strokeStyle = 'rgba(160,248,238,.85)'; c.lineWidth = 2; for (let r = 16; r <= 44; r += 14) { c.beginPath(); c.arc(x, t - 80, r + Math.sin(clk * .0015 + r) * 2, .2, Math.PI * 1.2); c.stroke(); }
  c.strokeStyle = K; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; c.save(); c.translate(x + Math.cos(a) * 64, t - 106 + Math.sin(a) * 64); c.rotate(a + Math.PI / 2); rr(c, -7, -6, 14, 12, 1, '#d8c6a6', K, 1.3); c.restore(); }
  const ct = t - 278;
  for (let i = 0; i < 8; i++) {
    const cx = x - 147 + i * 42; rr(c, cx - 12, t - 8, 24, 8, 1, '#d8c6a6', K, 1.6); rr(c, cx - 6.5, ct, 13, 264, 0, '#e4d2ad', K, 1.8);
    ln(c, cx - 2, ct + 10, cx - 2, t - 14, 'rgba(58,38,30,.3)', 1); ln(c, cx + 2, ct + 10, cx + 2, t - 14, 'rgba(58,38,30,.3)', 1); rr(c, cx - 11, ct - 8, 22, 9, 1, '#dccbaa', K, 1.6);
    if (i % 2 === 0) { c.save(); c.shadowColor = '#7ff0e6'; c.shadowBlur = 7; c.fillStyle = '#7ff0e6'; c.beginPath(); c.arc(cx, ct + 84, 3, 0, 7); c.fill(); c.restore(); }
  }
  rr(c, x - 176, ct - 44, 352, 37, 2, '#cdbb9b', K, 2.4);
  for (let k = -150; k <= 150; k += 25) { ln(c, x + k - 5, ct - 40, x + k - 5, ct - 13, 'rgba(60,38,30,.45)', 1.2); ln(c, x + k + 5, ct - 40, x + k + 5, ct - 13, 'rgba(60,38,30,.45)', 1.2); }
  pg(c, [[x - 190, ct - 44], [x, ct - 134], [x + 190, ct - 44]], '#d9c8a8', K, 2.6); pg(c, [[x - 162, ct - 49], [x, ct - 119], [x + 162, ct - 49]], '#c3ad8b');
  c.save(); c.shadowColor = '#7ff0e6'; c.shadowBlur = 14; c.beginPath(); c.arc(x, ct - 74, 17, 0, 7); c.fillStyle = '#163b52'; c.fill(); c.strokeStyle = '#f6d68a'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#7ff0e6'; c.beginPath(); c.arc(x, ct - 74, 9, 0, 7); c.fill(); c.fillStyle = '#0b2435'; c.beginPath(); c.arc(x, ct - 74, 4, 0, 7); c.fill(); c.restore();
  for (const sx of [-204, 204]) { const bx = x + sx, by = t - 8; ln(c, bx, by, bx, by - 34, K, 3); gl(c, bx, by - 48, 34, '#ffc76a', .55); c.fillStyle = '#ffd27a'; c.beginPath(); c.moveTo(bx - 5, by - 38); c.quadraticCurveTo(bx - 7, by - 48, bx + Math.sin(clk * .006 + sx) * 2, by - 58); c.quadraticCurveTo(bx + 7, by - 47, bx + 5, by - 38); c.closePath(); c.fill(); }
}

function causeway(c, reg, pal, clk) {
  const x = reg.landmark.x, b = groundYAt(x);
  rr(c, x - 50, b - 12, 100, 12, 2, '#cdbfa4', K, 1.8); for (const sx of [-36, 36]) rr(c, x + sx - 4, b - 150, 8, 140, 1, '#e7bd6a', K, 1.6);
  const rg = c.createLinearGradient(0, b - 208, 0, b - 150); rg.addColorStop(0, 'rgba(190,255,248,.75)'); rg.addColorStop(1, 'rgba(60,150,170,.45)'); pg(c, [[x - 48, b - 150], [x, b - 208], [x + 48, b - 150]], rg, K, 2.2);
  gl(c, x, b - 96, 44, '#c8fff4', .45); diamond(c, x, b - 96, 9, '#d8fff8', '#e7bd6a', 1.6);
  const piers = [560, 700, 840, 980].map((o) => ({ x: reg.x0 + o, y: groundYAt(reg.x0 + o) })), dk = 462;
  for (const p of piers) {
    const g = c.createLinearGradient(p.x - 11, 0, p.x + 11, 0); g.addColorStop(0, '#6b8c92'); g.addColorStop(.45, '#d6efec'); g.addColorStop(1, '#5d7e86'); rr(c, p.x - 11, dk, 22, p.y - dk, 4, g, K, 2.2);
    c.fillStyle = 'rgba(246,214,138,.85)'; for (let y = dk + 14; y < p.y; y += 46) { c.beginPath(); c.arc(p.x, y, 2.4, 0, 7); c.fill(); }
  }
  for (let i = 0; i < 3; i++) {
    const a = piers[i].x, bx = piers[i + 1].x, mid = (a + bx) / 2, co = 246, ci = 300;
    c.beginPath(); c.moveTo(a + 10, dk); c.quadraticCurveTo(mid, co, bx - 10, dk); c.quadraticCurveTo(mid, ci, a + 10, dk); c.closePath();
    const gg = c.createLinearGradient(0, 350, 0, dk); gg.addColorStop(0, 'rgba(212,255,250,.64)'); gg.addColorStop(.5, 'rgba(132,232,232,.36)'); gg.addColorStop(1, 'rgba(65,130,160,.52)'); c.fillStyle = gg; c.fill();
    c.save(); c.shadowColor = '#aef8f2'; c.shadowBlur = 12; c.strokeStyle = '#e7bd6a'; c.lineWidth = 2.2; c.stroke(); c.restore();
    const cy = .25 * dk + .5 * co + .25 * dk; gl(c, mid, cy - 26, 26, '#ffe1a0', .55); c.fillStyle = '#ffe6ac'; c.beginPath(); c.arc(mid, cy - 26, 5, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 1.4; c.stroke();
    for (let k = 0; k < 4; k++) { const t = .2 + k * .2; star4(c, a + (bx - a) * t + Math.sin(clk * .002 + k + i) * 4, dk - 60 - Math.sin(t * Math.PI) * 70 + Math.cos(clk * .003 + k) * 5, 3 + Math.sin(clk * .004 + k * 2) * 1.2, 'rgba(255,250,224,.85)'); }
  }
}

function moonwell(c, reg, pal, clk) {
  const x = reg.landmark.x, b = groundYAt(x), nt = clamp(pal.starAlpha + pal.dusk * .35, 0, 1);
  for (const [px, rx] of [[reg.x0 + 380, 62], [reg.x0 + 920, 50]]) {
    const gy = groundYAt(px); c.fillStyle = '#b8b6a0'; c.beginPath(); c.ellipse(px, gy + 2, rx + 8, 10, 0, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke();
    const wg = c.createRadialGradient(px, gy + 1, 2, px, gy + 1, rx); wg.addColorStop(0, hexA('#bfe9ff', .85)); wg.addColorStop(.7, hexA('#4e9fb8', .75)); wg.addColorStop(1, 'rgba(20,70,98,.8)'); c.fillStyle = wg; c.beginPath(); c.ellipse(px, gy + 1, rx, 7, 0, 0, 7); c.fill();
  }
  c.beginPath(); c.moveTo(x - 122, b - 44); c.quadraticCurveTo(x - 108, b - 2, x - 60, b); c.lineTo(x + 60, b); c.quadraticCurveTo(x + 108, b - 2, x + 122, b - 44); c.closePath(); c.fillStyle = '#b9b5a0'; c.fill(); c.strokeStyle = K; c.lineWidth = 2.6; c.stroke();
  rr(c, x - 132, b - 50, 264, 12, 1, '#a5a28e', K, 2);
  const pgd = c.createRadialGradient(x, b - 44, 4, x, b - 44, 112); pgd.addColorStop(0, `rgba(232,250,255,${.85 + nt * .1})`); pgd.addColorStop(.55, 'rgba(140,214,242,.86)'); pgd.addColorStop(1, 'rgba(50,110,150,.86)'); c.fillStyle = pgd; c.beginPath(); c.ellipse(x, b - 44, 110, 13, 0, 0, 7); c.fill();
  c.strokeStyle = hexA('#d6f4ff', .65); c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, b - 44, 96, 9, 0, 0, 7); c.stroke();
  const cy = b - 118; gl(c, x, cy + 42, 150 + nt * 40, '#bfe9ff', .35 + nt * .25);
  c.save(); c.shadowColor = '#a8dcff'; c.shadowBlur = 18 + nt * 16; c.beginPath(); c.arc(x, cy, 50, Math.PI * .32, Math.PI * 1.68); c.arc(x + 18, cy, 43, Math.PI * 1.68, Math.PI * .32, true); c.closePath();
  const mg = c.createLinearGradient(x - 50, cy - 40, x + 20, cy + 40); mg.addColorStop(0, '#fffdf0'); mg.addColorStop(.5, '#e2f2ff'); mg.addColorStop(1, '#9dc8ea'); c.fillStyle = mg; c.fill(); c.restore(); c.strokeStyle = K; c.lineWidth = 2.2; c.stroke();
  star4(c, x + 42, cy - 32, 6, '#fff4cf');
  for (const sx of [-150, 150]) { const px = x + sx; rr(c, px - 9, b - 78, 18, 78, 1, '#b5b19d', K, 2); rr(c, px - 14, b - 86, 28, 9, 1, '#c5c1ad', K, 1.8); gl(c, px, b - 98, 34 + nt * 10, '#c8e8ff', .5 + nt * .2); c.save(); c.shadowColor = '#bfe9ff'; c.shadowBlur = 10 + nt * 8; rr(c, px - 7, b - 108, 14, 17, 4, '#eef9ff', K, 1.4); c.restore(); }
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? hexA('#a8f4ea', .9) : hexA('#ffe6ac', .9); c.beginPath(); c.arc(x - 78 + i * 30 + Math.sin(i * 2.3) * 5, b - 44 + Math.sin(clk * .002 + i) * 1.5, 2.6, 0, 7); c.fill(); }
  for (let i = 0; i < 8; i++) { const fx = x - 200 + i * 57; c.fillStyle = hexA(i % 2 ? '#bfe9ff' : '#ffe6ac', clamp(.45 + .4 * Math.sin(clk * .003 + i * 1.3) + nt * .2, 0, 1)); c.beginPath(); c.arc(fx, groundYAt(fx) - 6, 2.4, 0, 7); c.fill(); }
}

// Compact landmarks for the other five regions (still unique silhouettes on the horizon).
function simple(c, reg, pal, clk) {
  const x = reg.landmark.x, b = groundYAt(x), k = reg.landmark.kind;
  if (k === 'lantern') {
    st(c, '#8b5f25', 7, () => { c.moveTo(x - 18, b - 20); c.lineTo(x, b - 255); c.lineTo(x + 18, b - 20); }); gl(c, x, b - 285, 120, '#ffc76a', .65); rr(c, x - 15, b - 304, 30, 36, 6, '#ffe6a8', K, 2); pg(c, [[x - 20, b - 304], [x, b - 328], [x + 20, b - 304]], '#b85a43');
    for (let i = 0; i < 3; i++) { const px = reg.x0 + 670 + i * 60, gy = groundYAt(px); ln(c, px, gy, px, gy - 70, K, 4); gl(c, px, gy - 78, 30, '#ffbe62', .6); rr(c, px - 6, gy - 86, 12, 15, 4, '#ffe3a4', K, 1.4); }
  } else if (k === 'choir') {
    st(c, K, 14, () => { c.moveTo(x - 120, b); c.bezierCurveTo(x - 140, b - 170, x - 100, b - 300, x, b - 340); c.bezierCurveTo(x + 100, b - 300, x + 140, b - 170, x + 120, b); });
    for (let i = 0; i < 9; i++) { const h = 170 + Math.sin(i * .9 + 1) * 100; rr(c, x - 112 + i * 26, b - h, 16, h, 8, ['#c65e45', '#e07a5a', '#d96a8a', '#e39a58'][i % 4], K, 2); }
  } else if (k === 'spire') {
    pg(c, [[x - 84, b], [x - 30, b - 320], [x + 28, b - 328], [x + 92, b]], '#9a8470', K, 2.6); for (const s of [-30, 30]) rr(c, x + s - 5, b - 450, 10, 114, 1, '#8b5f25', K, 1.8);
    rr(c, x - 40, b - 452, 80, 9, 1, '#8b5f25', K, 2); c.beginPath(); c.moveTo(x - 20, b - 456); c.quadraticCurveTo(x - 24, b - 412, x, b - 406); c.quadraticCurveTo(x + 24, b - 412, x + 20, b - 456); c.closePath(); c.fillStyle = '#e7bd6a'; c.fill(); c.strokeStyle = K; c.lineWidth = 2; c.stroke(); pg(c, [[x - 46, b - 452], [x, b - 520], [x + 46, b - 452]], '#b85a43', K, 2.6);
  } else if (k === 'trench') {
    for (let i = 0; i < 5; i++) { const rx = x - 120 + i * 60, hg = 250 + Math.sin((i + .5) / 5 * Math.PI) * 100; c.strokeStyle = i % 2 ? '#eadcc2' : '#d9c8ad'; c.lineWidth = 6; c.beginPath(); c.moveTo(rx, b - 6); c.bezierCurveTo(rx - 26, b - hg * .5, rx + 4, b - hg * .9, rx + 52, b - hg); c.stroke(); }
    gl(c, x, b - 68, 50, '#8ff4ff', .6); c.fillStyle = '#e8feff'; c.beginPath(); c.arc(x, b - 66, 9, 0, 7); c.fill(); const wx = reg.x0 + 845, wf = c.createLinearGradient(0, 650, 0, b); wf.addColorStop(0, 'rgba(225,255,252,.85)'); wf.addColorStop(1, 'rgba(120,220,230,.18)'); c.fillStyle = wf; c.fillRect(wx - 26, 650, 52, b - 646);
  } else {
    const t = b - 286; for (const d of [-1, 1]) { const a = d > 0 ? .1 + Math.sin(clk * .00045) * .06 : Math.PI - .1 - Math.sin(clk * .00045) * .06, g = c.createLinearGradient(x, t - 16, x + Math.cos(a) * 400, t - 16 + Math.sin(a) * 400); g.addColorStop(0, `rgba(255,227,154,${.3 + pal.starAlpha * .12})`); g.addColorStop(1, 'rgba(255,227,154,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, t - 16); c.lineTo(x + Math.cos(a - .13) * 400, t - 16 + Math.sin(a - .13) * 400); c.lineTo(x + Math.cos(a + .13) * 400, t - 16 + Math.sin(a + .13) * 400); c.closePath(); c.fill(); }
    pg(c, [[x - 32, b], [x - 19, t], [x + 19, t], [x + 32, b]], '#f0e1bf', K, 2.6); c.save(); c.clip(); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#f0e1bf' : '#c65e45'; c.fillRect(x - 50, b - 26 - i * 52, 100, 26); } c.restore();
    rr(c, x - 34, t - 4, 68, 9, 1, '#8b5f25', K, 2); gl(c, x, t - 30, 110, '#ffe39a', .65); rr(c, x - 18, t - 46, 36, 34, 4, '#fff2c4', K, 2.2); pg(c, [[x - 25, t - 46], [x, t - 84], [x + 25, t - 46]], '#b85a43', K, 2.6);
  }
}

const st = (c, col, w, fn) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); fn(); c.stroke(); };

function drawLandmarks(c, cam, sim, pal, clk) {
  const fn = { bazaar, archive, causeway, moonwell };
  for (const reg of REGIONS) {
    const lm = reg.landmark; if (lm.x < cam.x - 520 || lm.x > cam.x + VIEW_W + 520) continue;
    fn[lm.kind] ? fn[lm.kind](c, reg, pal, clk, sim.seaY) : simple(c, reg, pal, clk, sim.seaY);
    if (lm.x < cam.x - 80 || lm.x > cam.x + VIEW_W + 80) continue;
    const ly = groundYAt(lm.x), ready = sim.tideLevel <= 2;
    if (!sim.state.relics.has(reg.index)) {
      const my = ly - 58 + Math.sin(clk * .0025 + reg.index) * 4; gl(c, lm.x, my, ready ? 44 : 20, ready ? '#ffe3a0' : '#7f9bb0', ready ? .6 : .25);
      if (ready) { c.save(); c.shadowColor = '#ffe3a0'; c.shadowBlur = 12; diamond(c, lm.x, my, 9, '#fff0c0', '#8b5f25', 1.6); c.restore(); }
      else { diamond(c, lm.x, my, 8, 'rgba(120,150,170,.55)', '#d8e8f0', 1.4); }
    } else star4(c, lm.x, ly - 40, 7, '#ffe3a0', K);
  }
}

function shrine(c, s, lit, pal, clk) {
  c.save(); c.translate(s.x, s.y); const gc = lit ? (pal.glow || '#8ff4e8') : '#8a9aa0';
  if (lit) {
    gl(c, 0, -28, 62 + Math.sin(clk * .003 + s.index) * 6, gc, .55);
    const bm = c.createLinearGradient(0, -30, 0, -130); bm.addColorStop(0, hexA(gc, .34)); bm.addColorStop(1, hexA(gc, 0)); c.fillStyle = bm; c.beginPath(); c.moveTo(-12, -32); c.lineTo(-24, -130); c.lineTo(24, -130); c.lineTo(12, -32); c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(7,14,22,.32)'; c.beginPath(); c.ellipse(0, 2, 20, 4, 0, 0, 7); c.fill();
  rr(c, -16, -6, 32, 7, 2, lit ? '#cdbb9c' : '#a89a86', K, 1.8); rr(c, -12, -12, 24, 6, 2, lit ? '#cdbb9c' : '#a89a86', K, 1.8);
  c.beginPath(); c.moveTo(-9, -12); c.lineTo(-9, -34); c.quadraticCurveTo(-9, -48, 0, -50); c.quadraticCurveTo(9, -48, 9, -34); c.lineTo(9, -12); c.closePath(); c.fillStyle = lit ? '#ecd9b6' : '#b3a48d'; c.fill(); c.strokeStyle = K; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.moveTo(-4, -14); c.lineTo(-4, -32); c.quadraticCurveTo(0, -41, 4, -32); c.lineTo(4, -14); c.closePath(); c.fillStyle = lit ? '#0f3a4a' : '#2a333a'; c.fill();
  if (lit) {
    c.save(); c.shadowColor = gc; c.shadowBlur = 12; c.fillStyle = gc; c.beginPath(); c.arc(0, -27, 3.6, 0, 7); c.fill(); c.restore();
    c.save(); c.shadowColor = gc; c.shadowBlur = 10; diamond(c, 0, -59 + Math.sin(clk * .004 + s.index) * 2.5, 5, '#f6ecd2', gc, 1.4); c.restore();
    for (let i = 0; i < 3; i++) { const a = clk * .002 + i * 2.1 + s.index; c.fillStyle = hexA(gc, .9); c.beginPath(); c.arc(Math.cos(a) * 14, -40 + Math.sin(a * 1.4) * 12, 1.7, 0, 7); c.fill(); }
  } else { c.fillStyle = 'rgba(127,240,230,.4)'; c.fillRect(-1, -31, 2, 9); c.fillRect(-3, -27, 6, 2); }
  c.restore();
}

export function renderWorldBack(c, sim, pal, clock) {
  const cam = sim.camera; c.save(); c.translate(-cam.x, -cam.y);
  terrain(c, cam);
  for (const d of WORLD.decor) if (d.x >= cam.x - 70 && d.x <= cam.x + VIEW_W + 70) decor(c, d, pal, clock);
  drawLandmarks(c, cam, sim, pal, clock);
  for (const s of SHRINES) if (s.x >= cam.x - 60 && s.x <= cam.x + VIEW_W + 60) shrine(c, s, sim.state.shrines.has(s.id), pal, clock);
  c.restore();
}
