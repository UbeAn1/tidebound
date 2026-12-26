// In-game HUD: identity panel, task list, brass moon dial, atlas strip minimap, toasts, prompts and bottom scale bar.
import { VIEW_W, FONT_TITLE, FONT_UI, SCALE_LINE, TAB_PANEL, REGION_SHORT } from './config.js';
import { clamp } from './random.js';
import { DIAL, TIDES, dialPointForLevel, dialTickPoint } from './tides.js';
import { clockParts, celestial } from './daynight.js';
import { REGIONS } from './regions.js';
import { SHRINES } from './shrines.js';
import { NPCS } from './npcs.js';
import { QUESTS_BY_REGION, evaluateQuest } from './quests.js';
import { regionStatus } from './world.js';
import { groundYAt } from './terrain.js';
import { panel, txt, fitText, textWidth, roundRect, diamond, keyCap, sunIcon, moonIcon } from './paint.js';

const T = (c, s, x, y, z, col, al = 'left', fo = FONT_UI, ex = {}) => txt(c, s, x, y, { size: z, color: col, align: al, font: fo, weight: 'bold', ...ex });
export const MINIMAP = { x: 1016, y: 192, w: 250, h: 118, map: { x: 1026, y: 198, w: 230, h: 84 } };
const mm = (x, y) => ({ x: 1026 + clamp(x, 0, 12600) / 12600 * 230, y: 198 + clamp((y - 350) / 780, -.2, 1.3) * 84 });

function identity(c, sim) {
  const x = 16, y = 14, w = 414, h = 114;
  panel(c, x, y, w, h, { lineWidth: 2 });
  T(c, 'TIDEBOUND ATLAS', x + 14, y + 29, 22, '#ffe7a6', 'left', FONT_TITLE, { shadow: true, shadowBlur: 7, shadowY: 2 });
  // scale ribbon tucked directly under the title, also legible at thumbnail size
  const sx = x + 10, sy = y + 36, sw = w - 20, sh = 21;
  roundRect(c, sx, sy, sw, sh, 5); c.fillStyle = 'rgba(3,14,24,.84)'; c.fill(); c.strokeStyle = 'rgba(246,214,138,.6)'; c.lineWidth = 1; c.stroke();
  let fs = 13.6; while (fs > 9 && textWidth(c, SCALE_LINE, fs, 'bold', FONT_TITLE) > sw - 22) fs -= .2;
  T(c, SCALE_LINE, sx + sw / 2, sy + 15.6, fs, '#fff1c2', 'center', FONT_TITLE, { shadow: true, shadowBlur: 4, shadowY: 1 });
  T(c, fitText(c, `REGION ${String(sim.regionIndex + 1).padStart(2, '0')}/09 · ${sim.region.name.toUpperCase()}`, w - 28, 11.2, 'bold'), x + 14, y + 78, 11.2, '#e8f4ee', 'left', FONT_UI, { letterSpacing: .4 });
  const cp = clockParts(sim.timeSec);
  if (celestial(cp.hours).body === 'sun') sunIcon(c, x + 23, y + 100, 5.6, '#ffe08a'); else moonIcon(c, x + 23, y + 100, 6.2, .7, '#e8f2ff', '#0b2233');
  T(c, cp.label, x + 36, y + 104, 12.5, '#ffe7a6', 'left', FONT_UI, { letterSpacing: .6 });
  T(c, `${sim.hours < 5 || sim.hours >= 19.5 ? 'NIGHT' : sim.hours < 7 ? 'DAWN' : sim.hours < 17 ? 'DAYLIGHT' : 'DUSK'} · ${sim.muted ? 'SOUND OFF' : 'SOUND ON'}`, x + w - 14, y + 104, 8.8, 'rgba(190,236,232,.86)', 'right', FONT_UI, { letterSpacing: .5 });
}

function tasks(c, sim) {
  const { x, y, w, h } = TAB_PANEL; panel(c, x, y, w, h, { lineWidth: 2 });
  T(c, 'TIDE TASKS', x + 14, y + 26, 16.5, '#ffe7a6', 'left', FONT_TITLE, { letterSpacing: .6, shadow: true, shadowBlur: 5, shadowY: 1 });
  T(c, `${sim.state.questsDone.size}/60`, x + w - 14, y + 26, 14.5, '#b8fff4', 'right', FONT_UI, { shadow: true, shadowBlur: 4, shadowY: 1 });
  c.strokeStyle = 'rgba(246,214,138,.6)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x + 14, y + 37); c.lineTo(x + w - 14, y + 37); c.stroke();
  const ev = (QUESTS_BY_REGION[sim.regionIndex] || []).map((q) => ({ q, ev: evaluateQuest(q, sim.state) })), open = ev.filter((e) => !e.ev.done), rows = [...open, ...ev.filter((e) => e.ev.done)].slice(0, 4);
  rows.forEach(({ q, ev: e }, i) => {
    const ry = y + 58 + i * 27.5, bx = x + 15, by = ry - 12;
    roundRect(c, bx, by, 13, 13, 3); c.fillStyle = e.done ? '#e2ae48' : 'rgba(6,22,36,.95)'; c.fill(); c.strokeStyle = e.done ? '#081c2c' : '#f2cf86'; c.lineWidth = 1.7; c.stroke();
    if (e.done) { c.beginPath(); c.moveTo(bx + 2.6, by + 6.6); c.lineTo(bx + 5.4, by + 9.6); c.lineTo(bx + 10.4, by + 3.2); c.strokeStyle = '#081c2c'; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
    else if (e.current > 0) { c.fillStyle = 'rgba(120,248,234,.85)'; c.fillRect(bx + 3.2, by + 8.2, Math.max(1.8, e.current / e.target * 6.6), 2.4); }
    T(c, fitText(c, q.title, w - 92, 12.8, '600'), x + 36, ry, 12.8, e.done ? 'rgba(255,226,160,.86)' : '#fbf8ef', 'left', FONT_UI, { weight: '600', shadow: true, shadowBlur: 3, shadowY: 1 });
    T(c, `${e.current}/${e.target}`, x + w - 14, ry, 12.6, e.done ? '#ffe7a6' : e.current > 0 ? '#b8fff4' : 'rgba(226,238,234,.66)', 'right', FONT_UI, { shadow: true, shadowBlur: 3, shadowY: 1 });
  });
  if (open.length > 4) T(c, `+${open.length - 4} MORE IN ${REGION_SHORT[sim.regionIndex]} · M FOR ATLAS`, x + 36, y + h - 13, 9.2, 'rgba(246,226,178,.85)', 'left', FONT_UI, { letterSpacing: .4 });
}

function dial(c, sim, clk) {
  const { cx, cy, radius } = DIAL, level = sim.tideLevel;
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  const bg = c.createRadialGradient(cx - 14, cy - 16, 6, cx, cy, radius); bg.addColorStop(0, 'rgba(19,60,78,.96)'); bg.addColorStop(.7, 'rgba(7,28,42,.94)'); bg.addColorStop(1, 'rgba(4,18,30,.95)'); c.fillStyle = bg; c.beginPath(); c.arc(cx, cy, radius, 0, 7); c.fill(); c.restore();
  const rim = c.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius); rim.addColorStop(0, '#f6d68a'); rim.addColorStop(.35, '#b88a45'); rim.addColorStop(.65, '#8b5f25'); rim.addColorStop(1, '#e7bd6a');
  c.strokeStyle = rim; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, radius - 2, 0, 7); c.stroke();
  const a0 = DIAL.arcStart * Math.PI / 180, a1 = (DIAL.arcStart + DIAL.arcSpan) * Math.PI / 180;
  c.lineCap = 'round'; c.strokeStyle = 'rgba(7,18,28,.8)'; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, DIAL.tickR, a0, a1); c.stroke();
  c.strokeStyle = 'rgba(246,214,138,.28)'; c.lineWidth = 1.2; c.beginPath(); c.arc(cx, cy, DIAL.tickR + 6, a0, a1); c.stroke();
  const ag = c.createLinearGradient(cx - 50, cy - 50, cx + 50, cy + 50); ag.addColorStop(0, '#6ef2e4'); ag.addColorStop(1, '#f6d68a');
  c.save(); c.shadowColor = '#6ef2e4'; c.shadowBlur = 8; c.strokeStyle = ag; c.lineWidth = 4.2; c.beginPath(); c.arc(cx, cy, DIAL.tickR, a0, a0 + clamp(sim.tide, 0, 6) / 6 * (a1 - a0)); c.stroke(); c.restore();
  for (let i = 0; i < 7; i++) {
    const on = i === level, p1 = dialTickPoint(i, DIAL.tickR - 6), p2 = dialTickPoint(i, DIAL.tickR + 4), p3 = dialTickPoint(i, DIAL.labelR);
    c.strokeStyle = on ? '#ffe6a8' : 'rgba(246,214,138,.55)'; c.lineWidth = on ? 2.6 : 1.4; c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.stroke();
    if (on) { c.fillStyle = '#ffe6a8'; c.beginPath(); c.arc(p2.x, p2.y, 2.6, 0, 7); c.fill(); }
    T(c, String(i), p3.x, p3.y + .5, on ? 10.5 : 9, on ? '#fff2c8' : 'rgba(232,218,186,.7)', 'center', FONT_UI, { baseline: 'middle' });
  }
  T(c, String(level), cx, cy + 5, 18, '#f6d68a', 'center', FONT_TITLE, { baseline: 'middle', shadow: true });
  const mp = dialPointForLevel(sim.tide), pr = 1 + Math.sin(clk * .003) * .06;
  c.save(); c.shadowColor = '#a8f4ea'; c.shadowBlur = 14; c.fillStyle = 'rgba(8,34,48,.95)'; c.beginPath(); c.arc(mp.x, mp.y, 12.5 * pr, 0, 7); c.fill(); c.strokeStyle = '#f6d68a'; c.lineWidth = 1.6; c.stroke(); c.restore();
  moonIcon(c, mp.x, mp.y, 8.2, .35 + level * .09, '#f8f2de', '#123247');
  T(c, `TIDE ${level}/7 · ${TIDES[level].name}`, cx, cy + 84, 13.4, '#fff0c6', 'center', FONT_TITLE, { shadow: true, shadowColor: 'rgba(0,0,0,.85)', shadowBlur: 5, stroke: 'rgba(3,12,20,.8)', strokeW: 3 });
  T(c, 'DRAG MOON DIAL · Q / E', cx, cy + 98, 8.6, 'rgba(222,244,240,.88)', 'center', FONT_UI, { letterSpacing: .9, shadow: true, shadowColor: 'rgba(0,0,0,.8)', shadowBlur: 3 });
}

function minimap(c, sim, clk) {
  const { x, y, w, h, map: m } = MINIMAP, rw = m.w / 9; panel(c, x, y, w, h, { radius: 9, lineWidth: 2, fill: 'rgba(4,20,32,.92)' });
  c.save(); roundRect(c, m.x, m.y, m.w, m.h, 5); c.clip(); c.fillStyle = 'rgba(3,15,26,.96)'; c.fillRect(m.x, m.y, m.w, m.h);
  for (let r = 0; r < 9; r++) {
    c.fillStyle = r % 2 ? 'rgba(58,176,184,.17)' : 'rgba(43,139,148,.07)'; c.fillRect(m.x + r * rw, m.y, rw, m.h);
    c.strokeStyle = 'rgba(246,214,138,.36)'; c.lineWidth = 1; c.beginPath(); c.moveTo(m.x + r * rw, m.y); c.lineTo(m.x + r * rw, m.y + m.h); c.stroke();
    T(c, String(r + 1), m.x + r * rw + rw / 2, m.y + 9, 7.6, r === sim.regionIndex ? '#fff4cc' : 'rgba(246,214,138,.78)', 'center', FONT_UI, { baseline: 'middle', shadow: true, shadowColor: 'rgba(0,0,0,.9)', shadowBlur: 3 });
  }
  const sy = clamp(mm(0, sim.seaY).y, m.y, m.y + m.h); c.fillStyle = 'rgba(34,148,176,.34)'; c.fillRect(m.x, sy, m.w, m.y + m.h - sy);
  c.beginPath(); c.moveTo(m.x, m.y + m.h); for (let i = 0; i <= 90; i++) { const p = mm(i / 90 * 12600, groundYAt(i / 90 * 12600)); c.lineTo(p.x, clamp(p.y, m.y, m.y + m.h)); } c.lineTo(m.x + m.w, m.y + m.h); c.closePath();
  const eg = c.createLinearGradient(0, m.y + 10, 0, m.y + m.h); eg.addColorStop(0, 'rgba(244,218,170,.9)'); eg.addColorStop(1, 'rgba(132,94,72,.9)'); c.fillStyle = eg; c.fill(); c.strokeStyle = 'rgba(255,246,216,.92)'; c.lineWidth = 1.3; c.stroke();
  c.save(); c.shadowColor = '#8ff4e8'; c.shadowBlur = 7; c.strokeStyle = '#d2fffa'; c.lineWidth = 1.9; c.beginPath(); c.moveTo(m.x, sy); c.lineTo(m.x + m.w, sy); c.stroke(); c.restore();
  for (const s of SHRINES) { const p = mm(s.x, s.y), on = sim.state.shrines.has(s.id); c.fillStyle = on ? '#ffe6a8' : 'rgba(244,230,208,.42)'; c.beginPath(); c.arc(p.x, p.y, on ? 1.9 : .95, 0, 7); c.fill(); }
  for (const r of REGIONS) { const p = mm(r.landmark.x, groundYAt(r.landmark.x)); diamond(c, p.x, p.y - 1, 3.8, sim.state.relics.has(r.index) ? '#ffe6a8' : '#ef8f6f', '#08141f', 1.1); }
  for (const n of NPCS) { const p = mm(n.x, n.y); c.fillStyle = sim.state.npcsMet.has(n.id) ? '#ffe6a8' : '#f6ab74'; c.beginPath(); c.arc(p.x, p.y - 1, 1.9, 0, 7); c.fill(); }
  const v0 = mm(sim.camera.x, 350), v1 = mm(sim.camera.x + VIEW_W, 1130), vy0 = clamp(mm(0, sim.camera.y).y, m.y, m.y + m.h), vy1 = clamp(mm(0, sim.camera.y + 720).y, m.y, m.y + m.h);
  c.strokeStyle = 'rgba(244,252,255,.75)'; c.lineWidth = 1.1; c.strokeRect(v0.x, vy0, Math.max(2, v1.x - v0.x), Math.max(2, vy1 - vy0));
  const pp = mm(sim.player.x, sim.player.y); c.save(); c.shadowColor = '#8ff4e8'; c.shadowBlur = 9; c.fillStyle = '#6ef2e4'; c.beginPath(); c.arc(pp.x, pp.y, 5.6 + Math.sin(clk * .003) * .5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(pp.x, pp.y, 3.2, 0, 7); c.fill(); c.strokeStyle = '#ffdf9a'; c.lineWidth = 1.5; c.beginPath(); c.arc(pp.x, pp.y, 5.6 + Math.sin(clk * .003) * .5, 0, 7); c.stroke(); c.restore();
  c.restore();
  T(c, 'M · OPEN ATLAS', x + 12, y + h - 8, 9.4, '#ffe7a6', 'left', FONT_UI, { letterSpacing: .5, shadow: true, shadowBlur: 3 }); T(c, `R${String(sim.regionIndex + 1).padStart(2, '0')} ${regionStatus(sim.regionIndex, sim.state).pct}%`, x + w - 12, y + h - 8, 9.4, '#b8fff4', 'right', FONT_UI, { shadow: true, shadowBlur: 3 });
}

function toasts(c, sim) {
  let y = 16;
  for (const t of sim.toasts.slice(-2)) {
    const a = clamp(t.ttl / .35, 0, 1), sz = t.kind === 'quest' ? 13.2 : 12, tw = Math.min(660, textWidth(c, t.text, sz, 'bold') + 52), x = 640 - tw / 2;
    const st = t.kind === 'quest' ? ['rgba(62,39,13,.94)', '#ffd27a', '#fff0c4'] : t.kind === 'relic' ? ['rgba(55,36,15,.93)', '#f6d68a', '#fff2cf'] : (t.kind === 'shrine' || t.kind === 'species') ? ['rgba(5,40,52,.93)', '#8ff4ea', '#e6fffb'] : ['rgba(5,32,50,.93)', '#7fd8e8', '#e2f8ff'];
    c.save(); c.globalAlpha = a; roundRect(c, x, y, tw, 29, 8); c.fillStyle = st[0]; c.fill(); c.strokeStyle = st[1]; c.lineWidth = 1.6; c.stroke();
    diamond(c, x + 18, y + 14.5, 4.6, st[1]); T(c, fitText(c, t.text, tw - 46, sz, 'bold'), x + 30, y + 15, sz, st[2], 'left', t.kind === 'quest' ? FONT_TITLE : FONT_UI, { baseline: 'middle' }); c.restore(); y += 33;
  }
}

function prompt(c, sim) {
  const p = sim.prompt; if (!p) return;
  const kw = p.key.length > 1 ? 32 : 24, w = Math.min(660, kw + textWidth(c, p.text, 12.4, 'bold') + 34), x = 640 - w / 2, y = 88;
  const acc = p.kind === 'locked' ? '#b8c8cf' : p.kind === 'relic' ? '#ffd27a' : p.kind === 'npc' ? '#ffe6a8' : '#8ff4ea';
  roundRect(c, x, y, w, 30, 9); c.fillStyle = 'rgba(5,25,38,.93)'; c.fill(); c.strokeStyle = acc; c.lineWidth = 1.7; c.stroke();
  keyCap(c, p.key, x + 7, y + 5, { h: 20, size: 11, stroke: acc, color: acc === '#b8c8cf' ? '#e6eef0' : '#fff2c8' });
  T(c, fitText(c, p.text, w - kw - 30, 12.4, 'bold'), x + kw + 16, y + 15.5, 12.4, acc === '#b8c8cf' ? '#e4eef0' : '#f8f6e8', 'left', FONT_UI, { baseline: 'middle', letterSpacing: .3 });
}

function bottom(c, sim) {
  const g = c.createLinearGradient(0, 630, 0, 720); g.addColorStop(0, 'rgba(4,16,26,0)'); g.addColorStop(.3, 'rgba(4,16,26,.72)'); g.addColorStop(.52, 'rgba(3,14,23,.9)'); g.addColorStop(1, 'rgba(3,11,19,.96)'); c.fillStyle = g; c.fillRect(0, 630, VIEW_W, 90);
  T(c, 'A/D MOVE · SPACE JUMP · F INTERACT · B CODEX · M ATLAS · T WAIT', 16, 664, 9.2, 'rgba(236,244,238,.9)', 'left', FONT_UI, { weight: '600', shadow: true, shadowBlur: 4, shadowY: 1 });
  T(c, 'V MUTE · R RETURN · P PAUSE · Q/E TIDE', 16, 679, 8.4, 'rgba(196,226,222,.82)', 'left', FONT_UI, { weight: '600', shadow: true, shadowBlur: 4, shadowY: 1 });
  const pr = sim.progress();
  T(c, `SHRINES ${pr.shrines}/144 · SPECIES ${pr.species}/36 · RELICS ${pr.relics}/9`, VIEW_W - 16, 692, 10.6, '#ffe9b4', 'right', FONT_UI, { shadow: true, shadowBlur: 4 });
  T(c, `QUESTS ${pr.questsDone}/60 · TIDE ${sim.tideLevel}/7 ${TIDES[sim.tideLevel].name}`, VIEW_W - 16, 708, 8.8, 'rgba(196,240,236,.88)', 'right', FONT_UI, { letterSpacing: .35 });
  // large thumbnail-readable scale ribbon on the bottom of the in-game HUD
  const sz = 21, tw = textWidth(c, SCALE_LINE, sz, 'bold', FONT_TITLE), pw = tw + 62, ph = 33, px = VIEW_W / 2 - pw / 2, py = 685;
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10; c.shadowOffsetY = 3; roundRect(c, px, py, pw, ph, 8); c.fillStyle = 'rgba(3,14,24,.9)'; c.fill(); c.restore();
  roundRect(c, px, py, pw, ph, 8); const pg = c.createLinearGradient(px, py, px + pw, py + ph); pg.addColorStop(0, '#e7bd6a'); pg.addColorStop(.5, '#9b6d30'); pg.addColorStop(1, '#e7bd6a'); c.strokeStyle = pg; c.lineWidth = 1.6; c.stroke();
  T(c, SCALE_LINE, VIEW_W / 2, 708, sz, '#fff3cb', 'center', FONT_TITLE, { shadow: true, shadowColor: 'rgba(0,0,0,.8)', shadowBlur: 3, shadowY: 1, stroke: 'rgba(5,16,26,.5)', strokeW: 2 });
  diamond(c, px + 16, py + ph / 2, 3.6, '#ffe6a8'); diamond(c, px + pw - 16, py + ph / 2, 3.6, '#ffe6a8');
}

export function renderHud(c, sim, clk = 0) {
  if (sim.panel === 'title') return;
  identity(c, sim); tasks(c, sim); dial(c, sim, clk); minimap(c, sim, clk); prompt(c, sim); toasts(c, sim); bottom(c, sim);
}
