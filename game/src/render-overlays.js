// Title, ATLAS world map, codex drawer, dialogue and pause overlays.
import { VIEW_W, VIEW_H, FONT_TITLE, FONT_UI, SCALE_LINE, CODEX_LAYOUT, UI_HIT } from './config.js';
import { clamp } from './random.js';
import { TIDES, tideLevelOf } from './tides.js';
import { REGIONS } from './regions.js';
import { groundYAt } from './terrain.js';
import { SHRINES } from './shrines.js';
import { SPECIES, speciesY } from './species.js';
import { NPCS, npcById } from './npcs.js';
import { regionStatus } from './world.js';
import { panel, txt, fitText, textWidth, wrapText, roundRect, diamond, keyCap, landmarkIcon, speciesIcon, hexA } from './paint.js';

const T = (c, s, x, y, z, col, al = 'left', fo = FONT_UI, ex = {}) => txt(c, s, x, y, { size: z, color: col, align: al, font: fo, weight: 'bold', ...ex });
const ln = (c, x, y, X, Y, col, w = 1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); };

function title(c, sim, pal, clk) {
  let g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, 'rgba(4,12,26,.85)'); g.addColorStop(.55, 'rgba(4,12,26,.4)'); g.addColorStop(1, 'rgba(4,12,26,0)'); c.fillStyle = g; c.fillRect(0, 0, VIEW_W, 330);
  g = c.createLinearGradient(0, 430, 0, VIEW_H); g.addColorStop(0, 'rgba(3,11,22,0)'); g.addColorStop(1, 'rgba(2,9,18,.93)'); c.fillStyle = g; c.fillRect(0, 430, VIEW_W, 290);
  T(c, 'A  D R A W N  T I D E - C H A R T  O P E N  W O R L D', 640, 64, 9.6, '#e9c98c', 'center', FONT_UI, { shadow: true });
  c.save(); c.font = `bold 78px ${FONT_TITLE}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#050f1c'; c.lineWidth = 11; c.strokeText('TIDEBOUND ATLAS', 640, 150); c.strokeText('TIDEBOUND ATLAS', 640, 146);
  g = c.createLinearGradient(0, 82, 0, 156); g.addColorStop(0, '#fff9e6'); g.addColorStop(.46, '#f8d98e'); g.addColorStop(.8, '#e3a848'); g.addColorStop(1, '#b4782c'); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 24; c.shadowOffsetY = 6; c.fillStyle = g; c.fillText('TIDEBOUND ATLAS', 640, 146); c.restore();
  T(c, 'THE DROWNED ARCHIPELAGO', 640, 186, 21, '#f4ead4', 'center', FONT_TITLE, { letterSpacing: 7.5, shadow: true, stroke: 'rgba(5,14,26,.7)', strokeW: 3 });
  const d = { shadow: true, stroke: 'rgba(5,14,26,.8)', strokeW: 4 };
  T(c, 'DRAG THE MOON TO RAISE & LOWER THE SEA —', 640, 232, 13, '#f8efdc', 'center', FONT_UI, d);
  T(c, 'SAIL THE FLOOD AT HIGH TIDE, WALK THE DROWNED ROADS AT LOW TIDE.', 640, 253, 12, '#a8f0e8', 'center', FONT_UI, d);
  // large scale ribbon under the title block so the scale string reads even at thumbnail size
  const sw = 836, sh = 40, sx = 640 - sw / 2, sy = 262;
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 4; roundRect(c, sx, sy, sw, sh, 9); c.fillStyle = 'rgba(4,16,28,.86)'; c.fill(); c.restore();
  roundRect(c, sx, sy, sw, sh, 9); const sg = c.createLinearGradient(sx, sy, sx + sw, sy + sh); sg.addColorStop(0, '#e7bd6a'); sg.addColorStop(.5, '#9b6d30'); sg.addColorStop(1, '#e7bd6a'); c.strokeStyle = sg; c.lineWidth = 1.8; c.stroke();
  let fs = 22; while (fs > 15 && textWidth(c, SCALE_LINE, fs, 'bold', FONT_TITLE) > sw - 96) fs -= .25;
  T(c, SCALE_LINE, 640, 289, fs, '#fff3cb', 'center', FONT_TITLE, { shadow: true, shadowColor: 'rgba(0,0,0,.85)', shadowBlur: 4, shadowY: 1, stroke: 'rgba(5,16,26,.55)', strokeW: 2 });
  diamond(c, sx + 22, sy + sh / 2, 4.6, '#ffe6a8'); diamond(c, sx + sw - 22, sy + sh / 2, 4.6, '#ffe6a8');
  T(c, 'ONE GLOBAL SEA: THE MOON DIAL SHIFTS EVERY SHORE AT ONCE', 640, 488, 9, '#f6d68a', 'center', FONT_UI, { shadow: true });
  ['A/D · ←/→ WALK / ROW    SPACE / W JUMP    Q / E · DRAG THE MOON DIAL · WHEEL SET TIDE', 'F / ENTER TALK · OBSERVE · LIGHT SHRINE · CLAIM RELIC    B CODEX    M / TAB ATLAS', 'T (HOLD) WAIT    R SHRINE RETURN    P / ESC PAUSE    V MUTE    CLICK SUPPORTS PANELS'].forEach((s, i) => T(c, s, 640, 526 + i * 20, 9.6, '#e6f0ea', 'center', FONT_UI, { weight: '600', shadow: true, shadowBlur: 4 }));
  const b = UI_HIT.titleStart, p = .6 + .4 * Math.sin(clk * .004);
  c.save(); c.shadowColor = 'rgba(143,244,234,.55)'; c.shadowBlur = 22; roundRect(c, b.x, b.y, b.w, b.h, 14); g = c.createLinearGradient(b.x, b.y, b.x, b.y + b.h); g.addColorStop(0, 'rgba(20,78,92,.96)'); g.addColorStop(1, 'rgba(6,34,50,.96)'); c.fillStyle = g; c.fill(); c.restore();
  roundRect(c, b.x, b.y, b.w, b.h, 14); c.strokeStyle = `rgba(255,226,160,${.65 + p * .35})`; c.lineWidth = 2.2; c.stroke();
  diamond(c, b.x + 30, b.y + b.h / 2, 5, '#ffd27a'); diamond(c, b.x + b.w - 30, b.y + b.h / 2, 5, '#ffd27a');
  T(c, 'CLICK OR PRESS ENTER TO BEGIN', 640, b.y + b.h / 2 + 1, 17.5, '#fff4d4', 'center', FONT_TITLE, { baseline: 'middle', letterSpacing: 1.2, shadow: true, shadowBlur: 6 });
}

const AM = { x: 64, y: 92, w: 1152, h: 420, y0: 300, y1: 1130 };
const mp = (x, y) => ({ x: AM.x + clamp(x, 0, 12600) / 12600 * AM.w, y: AM.y + clamp((y - AM.y0) / (AM.y1 - AM.y0), 0, 1) * AM.h });

function atlas(c, sim, pal, clk) {
  c.fillStyle = 'rgba(2,9,18,.84)'; c.fillRect(0, 0, VIEW_W, VIEW_H); panel(c, 36, 26, 1208, 668, { radius: 14, fill: 'rgba(5,21,33,.97)' });
  T(c, 'ATLAS OF THE DROWNED ARCHIPELAGO', 64, 63, 25, '#f6d68a', 'left', FONT_TITLE, { letterSpacing: 1.2, shadow: true });
  T(c, 'EVERY COAST, WAYSTONE, LANDMARK AND TIDE ON ONE CHART · DRAWN FROM THE LIVE WORLD TABLES', 66, 80, 8.2, 'rgba(190,230,228,.72)', 'left', FONT_UI, { letterSpacing: .6 });
  const cb = UI_HIT.atlasClose; roundRect(c, cb.x, cb.y, cb.w, cb.h, 7); c.fillStyle = 'rgba(10,38,52,.95)'; c.fill(); c.strokeStyle = '#e7bd6a'; c.lineWidth = 1.4; c.stroke(); T(c, 'CLOSE ×', cb.x + cb.w / 2, cb.y + cb.h / 2 + .5, 10, '#ffe6a8', 'center', FONT_UI, { baseline: 'middle' });
  const m = AM, rw = m.w / 9, ti = tideLevelOf(sim.tide);
  c.save(); roundRect(c, m.x, m.y, m.w, m.h, 6); c.clip(); c.fillStyle = '#082033'; c.fillRect(m.x, m.y, m.w, m.h);
  for (let r = 0; r < 9; r++) {
    const reg = REGIONS[r], x0 = m.x + r * rw; c.fillStyle = r % 2 ? 'rgba(43,139,148,.09)' : 'rgba(43,139,148,.03)'; c.fillRect(x0, m.y, rw, m.h);
    c.beginPath(); c.moveTo(x0, m.y + m.h); for (let lx = 0; lx <= 1400; lx += 20) { const p = mp(reg.x0 + lx, groundYAt(reg.x0 + lx)); c.lineTo(p.x, p.y); } c.lineTo(x0 + rw, m.y + m.h); c.closePath();
    c.fillStyle = hexA(reg.theme.earth, .58); c.fill(); c.strokeStyle = 'rgba(255,236,196,.62)'; c.lineWidth = 1.2; c.stroke(); ln(c, x0, m.y, x0, m.y + m.h, 'rgba(246,214,138,.25)');
    T(c, `0${r + 1} · ${fitText(c, reg.short, rw - 8, 8.2, 'bold')}`, x0 + rw / 2, m.y + 15, 8.2, r === sim.regionIndex ? '#fff0c4' : '#e8dfca', 'center');
  }
  const sy = clamp(mp(0, sim.seaY).y, m.y, m.y + m.h); c.fillStyle = 'rgba(42,150,172,.24)'; c.fillRect(m.x, sy, m.w, m.y + m.h - sy);
  c.save(); c.shadowColor = '#8ff4e8'; c.shadowBlur = 8; c.strokeStyle = '#b4fbf4'; c.lineWidth = 1.8; c.beginPath(); for (let x = m.x; x <= m.x + m.w; x += 14) { const y = sy + Math.sin(x * .035 + clk * .002) * 1.8; x === m.x ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.restore();
  T(c, `SEA LEVEL · TIDE ${ti}/7 ${TIDES[ti].name}`, m.x + m.w - 10, Math.max(m.y + 44, sy - 7), 8.2, '#d6fffa', 'right', FONT_UI, { shadow: true });
  for (const sp of SPECIES) if (sim.state.species.has(sp.id)) { const p = mp(sp.x, speciesY(sp, sim.seaY)); c.strokeStyle = '#8ff4ea'; c.fillStyle = 'rgba(143,244,234,.4)'; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, clamp(p.y, m.y + 44, m.y + m.h - 24), 3.2, 0, 7); c.fill(); c.stroke(); }
  for (const s of SHRINES) { const p = mp(s.x, s.y), on = sim.state.shrines.has(s.id); c.fillStyle = '#ffe6a8'; c.strokeStyle = 'rgba(240,226,198,.55)'; c.lineWidth = 1; c.beginPath(); c.arc(p.x, p.y, on ? 2.6 : 1.7, 0, 7); on ? c.fill() : c.stroke(); }
  for (const n of NPCS) { const p = mp(n.x, n.y); c.fillStyle = sim.state.npcsMet.has(n.id) ? '#ffe6a8' : '#f0a26b'; c.beginPath(); c.arc(p.x, p.y - 2, 2.5, 0, 7); c.fill(); }
  for (const reg of REGIONS) { const p = mp(reg.landmark.x, groundYAt(reg.landmark.x)); landmarkIcon(c, reg.landmark.kind, p.x, p.y - 16, 7.5, sim.state.relics.has(reg.index) ? '#ffe6a8' : '#f6d68a'); }
  const pp = mp(sim.player.x, sim.player.y), bob = Math.sin(clk * .004) * 2.5; c.strokeStyle = '#a8fbf2'; c.fillStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.arc(pp.x, pp.y - 3 + bob, 7, 0, 7); c.stroke(); c.beginPath(); c.arc(pp.x, pp.y - 3 + bob, 3.4, 0, 7); c.fill();
  c.fillStyle = 'rgba(3,14,24,.72)'; c.fillRect(m.x, m.y + m.h - 22, m.w, 22);
  for (let r = 0; r < 9; r++) { const st = regionStatus(r, sim.state), x0 = m.x + r * rw; c.fillStyle = 'rgba(143,244,234,.22)'; c.fillRect(x0 + 8, m.y + m.h - 7, rw - 16, 3); c.fillStyle = '#f6d68a'; c.fillRect(x0 + 8, m.y + m.h - 7, (rw - 16) * st.pct / 100, 3); T(c, `0${r + 1} · ${st.pct}%`, x0 + rw / 2, m.y + m.h - 11, 7.4, r === sim.regionIndex ? '#ffe6a8' : 'rgba(238,230,210,.8)', 'center'); }
  c.restore(); roundRect(c, m.x, m.y, m.w, m.h, 6); c.strokeStyle = 'rgba(231,189,106,.8)'; c.lineWidth = 1.8; c.stroke();
  const pr = sim.progress(), st = regionStatus(sim.regionIndex, sim.state);
  T(c, `SHRINES ${pr.shrines}/144  ·  SPECIES ${pr.species}/36  ·  RELICS ${pr.relics}/9  ·  QUESTS ${pr.questsDone}/60  ·  NPCs ${pr.npcsMet}/18`, 64, 540, 12.5, '#ffe6a8', 'left', FONT_TITLE);
  T(c, `0${sim.regionIndex + 1} ${sim.region.name.toUpperCase()} · ${st.pct}%`, 1216, 540, 9.2, '#a8f0e8', 'right');
  T(c, '◉ YOU   ● LIT SHRINE   ○ UNLIT SHRINE   ◆ LANDMARK   ● NPC MET / UNMET   ◌ SPECIES LOGGED   ✦ RELIC CLAIMED', 68, 569, 9.2, 'rgba(234,240,232,.88)');
  T(c, `${sim.region.name.toUpperCase()} — ${sim.region.epigraph}`, 64, 602, 12, '#f6d68a', 'left', FONT_TITLE, { weight: 'normal' });
  T(c, `TIDE ${ti}/7 · ${TIDES[ti].name} — ${TIDES[ti].desc}`, 64, 622, 9.4, 'rgba(190,236,232,.85)', 'left', FONT_UI, { weight: 'normal' });
  for (let i = 0; i < 7; i++) { const on = i === ti; T(c, `${on ? '▸ ' : ''}${i} ${TIDES[i].name}`, 64 + i * 150, 652, on ? 10 : 9, on ? '#ffe6a8' : 'rgba(210,222,216,.6)'); }
  T(c, 'M / TAB / ESC — CLOSE ATLAS', 1216, 652, 9, '#f6d68a', 'right');
}

function codex(c, sim) {
  const { x, y, w, h, regionH, rowH, headerH } = CODEX_LAYOUT; panel(c, x, y, w, h, { radius: 12, fill: 'rgba(5,22,35,.95)' });
  T(c, 'TIDEBOUND CODEX', x + 15, y + 25, 17, '#f6d68a', 'left', FONT_TITLE, { letterSpacing: .8, shadow: true }); T(c, 'B / ESC', x + w - 38, y + 24, 8.2, 'rgba(200,230,226,.7)', 'right');
  const cb = UI_HIT.codexClose; roundRect(c, cb.x, cb.y, cb.w, cb.h, 6); c.fillStyle = 'rgba(10,38,52,.95)'; c.fill(); c.strokeStyle = '#e7bd6a'; c.lineWidth = 1.3; c.stroke(); T(c, '×', cb.x + cb.w / 2, cb.y + cb.h / 2 + 1, 14, '#ffe6a8', 'center', FONT_UI, { baseline: 'middle' });
  const pr = sim.progress(), tw = (w - 39) / 4;
  [['SHRINES', `${pr.shrines}/144`], ['SPECIES', `${pr.species}/36`], ['RELICS', `${pr.relics}/9`], ['QUESTS', `${pr.questsDone}/60`]].forEach(([l, v], i) => {
    const tx = x + 12 + i * (tw + 5), ty = y + 36, on = i === 1;
    roundRect(c, tx, ty, tw, 46, 6); c.fillStyle = on ? 'rgba(22,76,86,.72)' : 'rgba(8,32,46,.85)'; c.fill(); c.strokeStyle = on ? 'rgba(143,244,234,.75)' : 'rgba(231,189,106,.4)'; c.lineWidth = 1.2; c.stroke();
    T(c, l, tx + tw / 2, ty + 13, 7.4, on ? '#a8f4ea' : 'rgba(246,214,138,.82)', 'center'); T(c, v, tx + tw / 2, ty + 34, 16, on ? '#e8fffb' : '#f6ecd2', 'center', FONT_TITLE);
  });
  const vx = x + 10, vy = y + 100, vw = w - 20, vh = h - 112, ch = 9 * regionH, sc = clamp(sim.codexScroll, 0, Math.max(0, ch - vh));
  c.save(); roundRect(c, vx, vy, vw, vh, 5); c.clip(); c.fillStyle = 'rgba(4,18,30,.5)'; c.fillRect(vx, vy, vw, vh); c.translate(0, vy - sc);
  for (let r = 0; r < 9; r++) {
    const ry = r * regionH; if (ry + regionH < sc - 5 || ry > sc + vh + 5) continue;
    const reg = REGIONS[r], list = SPECIES.filter((s) => s.region === r), rec = list.filter((s) => sim.state.species.has(s.id)).length;
    c.fillStyle = 'rgba(24,74,86,.55)'; c.fillRect(vx, ry + 2, vw, headerH - 3); c.fillStyle = hexA(reg.theme.accent, .9); c.fillRect(vx, ry + 2, 3.5, headerH - 3);
    T(c, `0${r + 1} · ${reg.name.toUpperCase()}`, vx + 11, ry + 15, 9.3, r === sim.regionIndex ? '#ffe6a8' : '#f2e8d2'); T(c, `${rec}/4 LOGGED`, vx + vw - 10, ry + 15, 7.6, rec === 4 ? '#ffe6a8' : 'rgba(160,226,224,.8)', 'right');
    for (let i = 0; i < 4; i++) {
      const sp = list[i], y2 = ry + headerH + i * rowH, on = sim.state.species.has(sp.id), tx = vx + 41;
      if (on) { roundRect(c, vx + 5, y2 + 1, vw - 10, rowH - 3, 4); c.fillStyle = 'rgba(26,78,88,.42)'; c.fill(); }
      c.beginPath(); c.arc(vx + 23, y2 + 15, 11.5, 0, 7); c.fillStyle = on ? hexA(reg.theme.water, .85) : 'rgba(8,24,36,.95)'; c.fill(); c.strokeStyle = on ? 'rgba(246,214,138,.8)' : 'rgba(120,150,160,.4)'; c.lineWidth = 1.2; c.stroke();
      if (on) {
        speciesIcon(c, sp.kind, vx + 23, y2 + 15, 7.2, '#e8fffb', reg.theme.accent); T(c, sp.name, tx, y2 + 11, 10.6, '#fff2d4');
        T(c, fitText(c, `${sp.kind.toUpperCase()} · ${sp.time === 'night' ? 'NIGHT' : sp.time === 'day' ? 'DAY' : 'ANY HOUR'} · ${sp.tide === 'low' ? 'LOW TIDE' : sp.tide === 'high' ? 'HIGH TIDE' : 'ANY TIDE'} · ${reg.short}`, vw - 58, 7.1, 'bold'), tx, y2 + 20, 7.1, 'rgba(143,244,234,.85)');
        txt(c, fitText(c, sp.lore, vw - 60, 7.1), tx, y2 + 28.5, { size: 7.1, color: 'rgba(228,238,232,.72)' });
      } else {
        T(c, '?', vx + 23, y2 + 15.5, 12, 'rgba(150,180,188,.65)', 'center', FONT_TITLE, { baseline: 'middle' }); T(c, '? ? ?', tx, y2 + 11, 10.6, 'rgba(196,214,216,.65)', 'left', FONT_UI, { letterSpacing: 1.2 });
        T(c, fitText(c, `UNDISCOVERED · ${reg.name.toUpperCase()}`, vw - 58, 7.1, 'bold'), tx, y2 + 20, 7.1, 'rgba(140,174,180,.7)');
      }
    }
  }
  c.restore();
  const tx = x + w - 8, th = Math.max(26, vh / ch * vh), ty = vy + clamp(sc / Math.max(1, ch - vh), 0, 1) * (vh - th);
  roundRect(c, tx, vy, 3.5, vh, 2); c.fillStyle = 'rgba(246,214,138,.15)'; c.fill(); roundRect(c, tx, ty, 3.5, th, 2); c.fillStyle = 'rgba(246,214,138,.75)'; c.fill();
}

function dialogue(c, sim) {
  const npc = sim.dialogue && npcById(sim.dialogue.npcId); if (!npc) return;
  const g = c.createLinearGradient(0, 400, 0, 720); g.addColorStop(0, 'rgba(3,12,22,0)'); g.addColorStop(1, 'rgba(3,12,22,.82)'); c.fillStyle = g; c.fillRect(0, 400, VIEW_W, 320);
  const px = 250, py = 474, pw = 780, li = clamp(sim.dialogue.line, 0, npc.lines.length - 1), last = li >= npc.lines.length - 1;
  panel(c, px, py, pw, 156, { radius: 12, fill: 'rgba(5,22,35,.95)' });
  roundRect(c, px + 18, py - 30, Math.max(180, textWidth(c, npc.name, 13, 'bold', FONT_TITLE) + 36), 30, 8); c.fillStyle = 'rgba(9,38,52,.98)'; c.fill(); c.strokeStyle = '#e7bd6a'; c.lineWidth = 1.5; c.stroke();
  T(c, npc.name, px + 34, py - 10, 13.5, '#ffe6a8', 'left', FONT_TITLE, { shadow: true });
  T(c, `${npc.role.toUpperCase()} · ${npc.region + 1}/9`, px + 24, py + 30, 9, 'rgba(143,244,234,.88)', 'left', FONT_UI, { letterSpacing: .7 });
  wrapText(c, npc.lines[li], px + 24, py + 64, pw - 48, 25, { size: 16, font: FONT_TITLE, color: '#f8f1df', shadow: true });
  const hint = last ? 'F / ENTER / CLICK — CLOSE' : 'F / ENTER / CLICK — CONTINUE';
  T(c, hint, px + pw - 22, py + 138, 9, '#ffe6a8', 'right'); keyCap(c, 'F', px + pw - 52 - textWidth(c, hint, 9, 'bold'), py + 124, { h: 18, size: 10 });
}

function pause(c, sim) {
  c.fillStyle = 'rgba(2,9,18,.7)'; c.fillRect(0, 0, VIEW_W, VIEW_H); panel(c, 360, 142, 560, 420, { radius: 14, fill: 'rgba(5,22,35,.96)' });
  T(c, 'PAUSED', 640, 234, 42, '#f6d68a', 'center', FONT_TITLE, { letterSpacing: 3, shadow: true });
  const pr = sim.progress(); T(c, `SHRINES ${pr.shrines}/144 · SPECIES ${pr.species}/36 · RELICS ${pr.relics}/9 · QUESTS ${pr.questsDone}/60`, 640, 292, 10.5, '#e8f4ee', 'center');
  T(c, 'A / D MOVE · SPACE JUMP · Q / E TIDE · F INTERACT · B CODEX · M ATLAS', 640, 352, 10, 'rgba(232,240,234,.86)', 'center');
  T(c, 'T (HOLD) WAIT · R SHRINE RETURN · V MUTE · DRAG THE MOON DIAL', 640, 374, 10, '#ffe6a8', 'center');
  const b = UI_HIT.pauseResume; roundRect(c, b.x, b.y, b.w, b.h, 10); c.fillStyle = 'rgba(23,86,96,.95)'; c.fill(); c.strokeStyle = '#ffe2a0'; c.lineWidth = 1.8; c.stroke();
  T(c, 'RESUME', b.x + b.w / 2, b.y + b.h / 2 + 1, 15, '#fff4d4', 'center', FONT_TITLE, { baseline: 'middle', letterSpacing: 2 }); T(c, 'P / ESC / ENTER — RESUME · CLICK ANYWHERE', 640, 538, 8.6, 'rgba(190,226,224,.72)', 'center');
}

export function renderOverlays(c, sim, pal, clk) {
  const p = sim.panel; if (p === 'title') title(c, sim, pal, clk); else if (p === 'atlas') atlas(c, sim, pal, clk); else if (p === 'codex') codex(c, sim); else if (p === 'dialogue') dialogue(c, sim); else if (p === 'pause') pause(c, sim);
}
