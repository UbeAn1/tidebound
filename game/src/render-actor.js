// The tide-walker (on foot and under crescent sail), eighteen NPCs and animated species.
import { VIEW_W, FONT_UI } from './config.js';
import { clamp } from './random.js';
import { REGIONS } from './regions.js';
import { NPCS } from './npcs.js';
import { SPECIES, speciesVisible, speciesY } from './species.js';
import { QUESTS_BY_REGION } from './quests.js';
import { hexA, star4, fitText, textWidth, panel, txt } from './paint.js';

const K = '#0a1622', LOOKS = [['#2c7c86', '#e7bd6a', 0], ['#b85a43', '#f6d68a', 1], ['#c98a3c', '#1e4b5a', 2], ['#4f9a70', '#f6d68a', 3], ['#41618f', '#f6d68a', 4], ['#a85570', '#f6e2b0', 5]];
const T = (c, s, x, y, z, col, al = 'left', fo = FONT_UI, ex = {}) => txt(c, s, x, y, { size: z, color: col, align: al, font: fo, weight: 'bold', ...ex });
const hd = (c, x, y, r, col, a = .55) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, hexA(col, a)); g.addColorStop(.45, hexA(col, a * .3)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ln = (c, x, y, X, Y, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); };
const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };

function walker(c, ph, mv, air, pal, clk) {
  const sw = mv ? Math.sin(ph) : 0, fA = [-3 + sw * 9, air ? -8 : -Math.max(0, sw) * 3], fB = [4 - sw * 9, air ? -5 : -Math.max(0, -sw) * 3];
  if (!air) { c.fillStyle = 'rgba(5,14,22,.28)'; c.beginPath(); c.ellipse(0, 1, 16, 4, 0, 0, 7); c.fill(); }
  for (const [f, col] of [[fA, '#153847'], [fB, '#1e4b5c']]) {
    ln(c, -2, -22, f[0], f[1] - 3, K, 8.5); ln(c, -2, -22, f[0], f[1] - 3, col, 5.6); c.fillStyle = '#7a5220'; c.strokeStyle = K; c.lineWidth = 1.8; c.beginPath(); c.ellipse(f[0] + 2, f[1] - 1.5, 6.5, 3.6, .08, 0, 7); c.fill(); c.stroke();
    if (f === fA) { const sway = (mv ? -4 - Math.abs(sw) * 3 : 1.5) + Math.sin(clk * .002 + 1) * 1.5; c.beginPath(); c.moveTo(-6, -42); c.quadraticCurveTo(-21 + sway, -32, -17 + sway, -10); c.lineTo(-9, -14); c.quadraticCurveTo(-5, -22, -8, -36); c.closePath(); c.fillStyle = '#b8563f'; c.fill(); c.strokeStyle = K; c.lineWidth = 2.2; c.stroke(); }
  }
  c.beginPath(); c.moveTo(-8, -41); c.quadraticCurveTo(0, -45, 9, -40); c.lineTo(10, -20); c.lineTo(-7, -19); c.closePath(); c.fillStyle = '#236b78'; c.fill(); c.strokeStyle = K; c.lineWidth = 2.2; c.stroke();
  ln(c, -8, -25, 10, -24, '#7a5220', 3.2); c.fillStyle = '#b88a45'; c.fillRect(-11, -28, 7, 9); c.strokeStyle = K; c.lineWidth = 1.2; c.strokeRect(-11, -28, 7, 9);
  ln(c, -5, -38, -9, -22, K, 5.6); ln(c, -5, -38, -9, -22, '#23646f', 3.4);
  // hood, face and coral trim
  c.beginPath(); c.moveTo(-11, -46); c.quadraticCurveTo(-12, -59, -1, -61); c.quadraticCurveTo(11, -58, 11, -47); c.quadraticCurveTo(10, -39, 1, -37); c.quadraticCurveTo(-8, -39, -11, -46); c.closePath(); c.fillStyle = '#1d5b68'; c.fill(); c.strokeStyle = K; c.lineWidth = 2.2; c.stroke();
  c.strokeStyle = '#c65e45'; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -57); c.quadraticCurveTo(2, -63, 9, -53); c.stroke();
  c.fillStyle = '#0b1c2a'; c.beginPath(); c.ellipse(3.5, -50, 6.4, 7.4, .05, 0, 7); c.fill(); c.fillStyle = '#ffe6a8'; c.beginPath(); c.arc(5.2, -50.8, 1.5, 0, 7); c.arc(1.6, -50.5, 1.3, 0, 7); c.fill();
  // brass lantern staff and arm
  const lift = air ? -4 : sw * 2, lx = 25, ly = -40 + lift, s2 = Math.sin(clk * .004 + ph) * 2.4;
  ln(c, 17, -58 + lift, 9, -6, K, 9); ln(c, 17, -58 + lift, 9, -6, '#b88a45', 5.4);
  c.strokeStyle = K; c.lineWidth = 2.4; c.beginPath(); c.moveTo(17, -55 + lift); c.quadraticCurveTo(24, -56 + lift, 25, -46 + lift); c.stroke();
  hd(c, lx + s2 * .8, ly + 5, 34, '#ffd27a', .62); c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = 10; c.fillStyle = '#ffe6a8'; c.beginPath(); c.roundRect(lx + s2 - 4.6, ly, 9.2, 11, 3); c.fill(); c.restore(); c.strokeStyle = K; c.lineWidth = 1.4; c.stroke();
  ln(c, 4, -37, 16, -44 + lift * .5, K, 5.8); ln(c, 4, -37, 16, -44 + lift * .5, '#2c7c86', 3.6);
  c.fillStyle = '#e6c49a'; c.strokeStyle = K; c.lineWidth = 1.4; c.beginPath(); c.arc(16.5, -45 + lift * .5, 2.8, 0, 7); c.fill(); c.stroke();
}

function dinghy(c, sim, pal, clk) {
  const p = sim.player, px = p.x - sim.camera.x; if (px < -120 || px > VIEW_W + 120) return;
  c.save(); c.translate(p.x, p.y + Math.sin(clk * .0023 + p.x * .01) * 2.6); c.rotate(Math.sin(clk * .0017 + .6) * .025 + clamp(p.vx * .00028, -.055, .055)); c.scale(p.dir * 1.16, 1.16);
  poly(c, [[-54, -3], [-44, 18], [0, 20], [44, 18], [58, -5], [38, 6], [0, 7], [-34, 6]]);
  const hg = c.createLinearGradient(0, -4, 0, 20); hg.addColorStop(0, '#7b4c33'); hg.addColorStop(.6, '#4e2f24'); hg.addColorStop(1, '#2a1a1c'); c.fillStyle = hg; c.fill(); c.strokeStyle = K; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
  c.strokeStyle = '#c65e45'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-51, 0); c.quadraticCurveTo(-32, 8, 0, 9); c.quadraticCurveTo(34, 8, 55, -2); c.stroke();
  c.strokeStyle = '#e7bd6a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-45, 5); c.quadraticCurveTo(-30, 12, 0, 13); c.quadraticCurveTo(30, 12, 48, 2); c.stroke();
  ln(c, 4, 0, 4, -96, K, 5); ln(c, 4, 0, 4, -96, '#b88a45', 2.6); ln(c, 4, -94, 30, -8, '#8b5f25', 1.4);
  c.save(); c.shadowColor = hexA(pal.sun, .45); c.shadowBlur = 12; c.beginPath(); c.arc(-2, -56, 40, Math.PI * .42, Math.PI * 1.58); c.arc(16, -56, 33, Math.PI * 1.58, Math.PI * .42, true); c.closePath();
  const sg = c.createLinearGradient(-34, -92, 22, -20); sg.addColorStop(0, '#fff8e6'); sg.addColorStop(.55, '#f0dfbd'); sg.addColorStop(1, '#cfb68d'); c.fillStyle = sg; c.fill(); c.restore(); c.strokeStyle = K; c.lineWidth = 2.6; c.stroke();
  c.strokeStyle = 'rgba(139,95,37,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-12, -84); c.quadraticCurveTo(-24, -56, -12, -28); c.moveTo(2, -84); c.quadraticCurveTo(-10, -56, 2, -28); c.stroke();
  c.fillStyle = '#2b8b94'; c.beginPath(); c.arc(-12, -56, 5, 0, 7); c.fill(); c.fillStyle = '#d9a441'; c.beginPath(); c.arc(-12, -56, 2.2, 0, 7); c.fill();
  c.beginPath(); c.moveTo(4, -96); c.quadraticCurveTo(18, -95 + Math.sin(clk * .005) * 4, 28, -89); c.quadraticCurveTo(16, -86, 4, -86); c.closePath(); c.fillStyle = '#c65e45'; c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke();
  hd(c, 58, -21, 32, '#ffd27a', .6); c.fillStyle = '#ffe6a8'; c.beginPath(); c.roundRect(54, -27, 8, 10, 3); c.fill(); c.strokeStyle = K; c.lineWidth = 1.4; c.stroke();
  c.save(); c.translate(-25, -2); c.scale(.92, .92); walker(c, 0, false, false, pal, clk); c.restore(); c.restore();
}

function npc(c, n, sim, pal, clk) {
  const [robe, trim, hat] = LOOKS[n.look % 6], bob = Math.sin(clk * .0021 + n.index * 2.3 + n.region) * 1.3, met = sim.state.npcsMet.has(n.id);
  c.save(); c.translate(n.x, n.y); c.fillStyle = 'rgba(5,14,22,.28)'; c.beginPath(); c.ellipse(0, 2, 19, 4.5, 0, 0, 7); c.fill();
  c.save(); c.translate(0, bob); c.scale(n.index ? -1 : 1, 1);
  poly(c, [[-9, -42], [-16, -22], [-15, 0], [13, 0], [14, -24], [8, -42]]); c.fillStyle = robe; c.fill(); c.strokeStyle = K; c.lineWidth = 2.2; c.stroke();
  c.fillStyle = trim; c.fillRect(-14, -24, 27, 4); c.strokeStyle = K; c.lineWidth = 1.2; c.strokeRect(-14, -24, 27, 4);
  const hy = -25 + Math.sin(clk * .002 + n.x) * 2; ln(c, 3, -36, 15, hy, K, 5.6); ln(c, 3, -36, 15, hy, robe, 3.6);
  if (hat === 0) { ln(c, 15, hy, 18, 0, K, 2.6); hd(c, 17, hy - 8, 26, '#ffd27a', .55); c.fillStyle = '#ffe6a8'; c.strokeStyle = K; c.lineWidth = 1.4; c.beginPath(); c.roundRect(13, hy - 14, 8, 10, 3); c.fill(); c.stroke(); }
  else if (hat === 1) { c.fillStyle = '#f0e1bf'; c.strokeStyle = K; c.lineWidth = 1.6; c.beginPath(); c.roundRect(13, hy - 8, 15, 11, 2); c.fill(); c.stroke(); }
  else { ln(c, 10, hy + 14, 24, hy - 30, K, 3); ln(c, 10, hy + 14, 24, hy - 30, '#b88a45', 1.6); }
  c.fillStyle = '#e6c49a'; c.strokeStyle = K; c.lineWidth = 2; c.beginPath(); c.arc(1, -48, 8.4, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#0b1c2a'; c.beginPath(); c.arc(4.4, -48.5, 1.3, 0, 7); c.arc(.6, -48.5, 1.2, 0, 7); c.fill();
  if (hat === 0) { c.beginPath(); c.moveTo(-10, -48); c.quadraticCurveTo(-10, -62, 2, -62); c.quadraticCurveTo(12, -60, 11, -48); c.quadraticCurveTo(5, -54, -10, -48); c.closePath(); c.fillStyle = robe; c.fill(); c.strokeStyle = K; c.lineWidth = 2; c.stroke(); }
  else if (hat === 1) { c.fillStyle = robe; c.beginPath(); c.ellipse(1, -56, 11, 6, -.08, Math.PI, 0); c.fill(); c.strokeStyle = K; c.lineWidth = 2; c.stroke(); }
  else if (hat === 2) { c.fillStyle = robe; poly(c, [[-11, -55], [2, -67], [14, -55]]); c.fill(); c.strokeStyle = K; c.lineWidth = 2; c.stroke(); }
  else if (hat === 3) { c.fillStyle = trim; c.beginPath(); c.roundRect(-10, -58, 22, 7, 3); c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke(); }
  else if (hat === 4) { c.fillStyle = '#1a3146'; c.beginPath(); c.roundRect(-12, -62, 26, 7, 2); c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke(); }
  else { c.fillStyle = '#d9b472'; c.beginPath(); c.ellipse(1, -56, 18, 5, -.05, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(1, -58, 8, Math.PI, 0); c.fill(); c.stroke(); }
  c.restore();
  const sx = n.x - sim.camera.x, giver = QUESTS_BY_REGION[n.region].some((q) => q.giver === n.id && !sim.state.questsDone.has(q.id));
  if (sx > 78 && sx < VIEW_W - 78) {
    const tw = Math.max(64, textWidth(c, n.name, 10, 'bold') + 20);
    c.save(); c.translate(0, -88);
    if (giver) { const y = -18 + Math.sin(clk * .004 + n.index) * 2; hd(c, 0, y, 16, '#ffd27a', .5); star4(c, 0, y, 7, '#ffe6a8', K); T(c, '!', 0, y + .5, 10, '#6b3d14', 'center', FONT_UI, { baseline: 'middle' }); }
    panel(c, -tw / 2, -14, tw, 18, { radius: 7, fill: 'rgba(5,22,34,.82)', inner: false, rivets: false, lineWidth: 1.1 });
    T(c, fitText(c, n.name, tw - 12, 10, 'bold'), 0, -1.5, 10, met ? '#f6d68a' : '#f6ecd2', 'center', FONT_UI, { baseline: 'middle' });
    c.restore();
  }
  c.restore();
}

function species(c, sp, x, y, pal, clk, rec) {
  const reg = REGIONS[sp.region], gc = reg.theme.glow, ac = reg.theme.accent, t = clk * .001 + sp.index * 1.7 + sp.region, k = sp.kind;
  c.save(); c.translate(x, y);
  if (!rec) star4(c, 0, -31 + Math.sin(clk * .003 + sp.index) * 2, 4.2, hexA(gc, .95), 'rgba(8,20,31,.5)');
  if (pal.starAlpha > .35 || sp.time === 'night') { c.shadowColor = gc; c.shadowBlur = 12; }
  if (k === 'fish') {
    c.translate(Math.sin(t * .8) * 12, Math.sin(t * 2.4) * 4); c.scale(Math.sin(t * .35) > 0 ? 1 : -1, 1);
    c.fillStyle = ac; poly(c, [[-26, 0], [-36, -7], [-33, 0], [-36, 7]]); c.fill(); c.strokeStyle = K; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = ac; c.beginPath(); c.ellipse(0, 0, 17, 9, 0, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = 'rgba(255,240,200,.7)'; c.beginPath(); c.ellipse(2, -3, 10, 3, 0, 0, 7); c.fill(); c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(10, -1.5, 3, 0, 7); c.fill(); c.fillStyle = K; c.beginPath(); c.arc(11, -1.5, 1.5, 0, 7); c.fill();
  } else if (k === 'jelly') {
    c.translate(0, Math.sin(t * 1.6) * 6); hd(c, 0, -4, 42, gc, .45); c.strokeStyle = hexA(gc, .85); c.lineWidth = 1.6;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 5, 4); c.quadraticCurveTo(i * 7 + Math.sin(clk * .004 + i + sp.index) * 5, 17, i * 5 + Math.sin(clk * .003 + i * 2) * 4, 30); c.stroke(); }
    c.fillStyle = hexA(gc, .9); c.beginPath(); c.arc(0, -2, 14, Math.PI, 0); c.quadraticCurveTo(11, 7, 0, 5); c.quadraticCurveTo(-11, 7, -14, -2); c.closePath(); c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#fff8e8'; c.beginPath(); c.arc(-4, -5, 2.2, 0, 7); c.arc(4, -8, 2.4, 0, 7); c.fill();
  } else if (k === 'crab') {
    const wig = Math.sin(clk * .006 + sp.index) * 2;
    for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) ln(c, d * 9, -1, d * (16 + i * 2), 5 + i * 1.5, K, 3.4); ln(c, d * 10, -5, d * 20, -12 + wig * d, ac, 3.4); c.fillStyle = '#e8896b'; c.strokeStyle = K; c.lineWidth = 1.6; c.beginPath(); c.ellipse(d * 23, -14 + wig * d, 6, 4.5, d * .6, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = ac; c.beginPath(); c.ellipse(0, -3, 12.5, 8, 0, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(-4.5, -8, 2.5, 0, 7); c.arc(4.5, -8, 2.5, 0, 7); c.fill(); c.fillStyle = K; c.beginPath(); c.arc(-4.5, -8, 1.2, 0, 7); c.arc(4.5, -8, 1.2, 0, 7); c.fill();
  } else if (k === 'firefly') {
    for (let i = 0; i < 5; i++) { const fx = Math.sin(clk * .0013 + i * 1.9 + sp.index) * (16 + i * 8), fy = Math.cos(clk * .0017 + i * 1.3 + sp.index) * (11 + i * 3) + Math.sin(clk * .0027 + i) * 6; hd(c, fx, fy, 24, '#ffe6a0', .75); c.fillStyle = '#fff6d2'; c.beginPath(); c.arc(fx, fy, 2.8, 0, 7); c.fill(); }
  } else if (k === 'ray') {
    const fl = .65 + .35 * Math.sin(clk * .004 + sp.index); c.translate(Math.sin(t * .7) * 16, Math.sin(t * 1.3) * 8); c.scale(1, fl);
    c.fillStyle = ac; poly(c, [[0, -24], [32, 6], [24, 14], [0, 20], [-24, 14], [-32, 6]]); c.fill(); c.strokeStyle = K; c.lineWidth = 2; c.stroke();
    c.fillStyle = hexA(gc, .6); c.beginPath(); c.ellipse(0, -6, 14, 15, 0, 0, 7); c.fill(); ln(c, 0, 18, 5, 42, K, 3); c.fillStyle = K; c.beginPath(); c.arc(-6, -10, 1.7, 0, 7); c.arc(6, -10, 1.7, 0, 7); c.fill();
  } else if (k === 'bird') {
    const fl = Math.sin(clk * .007 + sp.index) * .7; c.translate(Math.sin(t * .6) * 26, Math.sin(t * 1.4 + 1) * 8);
    c.fillStyle = '#f6ecd2'; c.beginPath(); c.ellipse(0, 0, 9, 4.5, -.12, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = ac; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-1, -1); c.quadraticCurveTo(d * 14, -8 - fl * 16, d * 30, -2 - fl * 10); c.quadraticCurveTo(d * 14, 2 - fl * 4, 3, 2); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#e8896b'; poly(c, [[10, -3], [16, -2], [10, 0]]); c.fill();
  } else if (k === 'moth') {
    const fl = .55 + .45 * Math.sin(clk * .009 + sp.index); c.translate(Math.sin(t * .9) * 22, Math.cos(t * 1.2) * 10); hd(c, 0, 0, 26, gc, .45);
    c.fillStyle = hexA(gc, .9); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 11 * fl, -2, 12, 9, d * .4, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 1.6; c.stroke(); }
    c.fillStyle = '#3a2a38'; c.beginPath(); c.ellipse(0, 0, 2.2, 7, 0, 0, 7); c.fill();
  } else {
    c.translate(Math.sin(t * .8) * 10, 0); for (const [w, col] of [[9.5, K], [6, gc]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 10; i++) { const ex = -30 + i * 6, ey = Math.sin(i * .9 + clk * .005 + sp.index) * 9; i ? c.lineTo(ex, ey) : c.moveTo(ex, ey); } c.stroke(); }
    c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(29, 2, 2.4, 0, 7); c.fill();
  }
  c.restore();
}

export function renderActors(c, sim, pal, clk) {
  const cam = sim.camera, seaY = sim.seaY, l = cam.x - 100, r = cam.x + VIEW_W + 100;
  c.save(); c.translate(-cam.x, -cam.y);
  for (const n of NPCS) if (n.x > cam.x + 20 && n.x < cam.x + VIEW_W - 20) npc(c, n, sim, pal, clk);
  const tl = sim.tideLevel, hrs = sim.hours;
  for (const sp of SPECIES) if (sp.x >= l && sp.x <= r && speciesVisible(sp, tl, hrs)) { const y = speciesY(sp, seaY); if (y > cam.y - 80 && y < cam.y + 800) species(c, sp, sp.x, y, pal, clk, sim.state.species.has(sp.id)); }
  if (sim.player.mode === 'boat') dinghy(c, sim, pal, clk);
  else { const p = sim.player, px = p.x - cam.x; if (px > -100 && px < VIEW_W + 100) { c.save(); c.translate(p.x, p.y); c.scale(p.dir < 0 ? -1 : 1, 1); walker(c, p.animTime * 11 + (p.dir > 0 ? 0 : 1.4), Math.abs(p.vx) > 20 && p.grounded, !p.grounded, pal, clk); c.restore(); } }
  c.restore();
}
