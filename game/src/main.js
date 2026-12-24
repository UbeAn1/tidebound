// TIDEBOUND ATLAS bootstrap: fixed 60 Hz loop, real input, screenshot scenes and the read-only test API.
import { VIEW_W, VIEW_H, SCALE_COUNTS, SCALE_LINE } from './config.js';
import { Input } from './input.js';
import { TideAudio } from './audio.js';
import { GameState } from './simulation.js';
import { createShot, SHOT_NAMES } from './shots.js';
import { renderFrame } from './render.js';
import { TIDES } from './tides.js';
import { REGIONS } from './regions.js';
import { SHRINES } from './shrines.js';
import { SPECIES } from './species.js';
import { NPCS } from './npcs.js';
import { QUESTS } from './quests.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d'), statusEl = document.getElementById('status');
canvas.width = VIEW_W; canvas.height = VIEW_H; if (statusEl) statusEl.textContent = 'TIDEBOUND ATLAS ready';
const params = new URLSearchParams(location.search), shotName = params.get('shot'), seed = Number(params.get('seed')) || 1, isShot = !!shotName;
let sim, input = null, shotClock = 0, lastTs = 0, acc = 0, frameNo = 0;
if (isShot) { const shot = createShot(shotName, seed); sim = shot.sim; shotClock = shot.clock; window.__SHOT_MODE__ = true; window.__SHOT_NAME__ = shotName; }
else { const audio = new TideAudio(); input = new Input(canvas, () => audio.unlock()); sim = new GameState({ audio, seed }); }
const STEP = 1 / 60;

function loop(ts) {
  if (isShot) {
    renderFrame(ctx, sim, { clock: shotClock + (shotName === 'title' ? (ts % 100000) * .35 : 0) });
    if (frameNo === 1) window.__SHOT_READY__ = true;
    frameNo++; requestAnimationFrame(loop); return;
  }
  if (!lastTs) lastTs = ts;
  const dt = Math.min(.1, (ts - lastTs) / 1000); lastTs = ts; acc += dt;
  sim.processInput(input);
  let steps = 0;
  while (acc >= STEP && steps < 6) { sim.step(STEP, input.held); acc -= STEP; steps++; }
  if (steps === 6) acc = 0;
  renderFrame(ctx, sim, { clock: ts });
  frameNo++; if (frameNo === 1) window.__READY__ = true;
  requestAnimationFrame(loop);
}

// Read-only debug / self-test interface; the game is fully playable without it.
window.__TIDEBOUND__ = {
  counts: { regions: REGIONS.length, tides: TIDES.length, shrines: SHRINES.length, species: SPECIES.length, quests: QUESTS.length, npcs: NPCS.length, ...SCALE_COUNTS, scaleLine: SCALE_LINE },
  snapshot: () => sim.snapshot(),
  start: () => { sim.start(); return sim.snapshot().panels; },
  setTide: (v) => { sim.setTide(v); return sim.snapshot().tide; },
  setTimeSec: (s) => { sim.setTimeSec(s); return sim.snapshot().clock; },
  teleport: (x) => { sim.teleport(x); return sim.snapshot().player; },
  openPanel: (n) => { sim.openPanel(n); return sim.snapshot().panels; },
  closePanel: () => { sim.closePanel(); return sim.snapshot().panels; },
  dialPoint: (l) => { const a = (140 + Math.max(0, Math.min(6, l)) * 260 / 6) * Math.PI / 180; return { x: 1178 + Math.cos(a) * 50, y: 90 + Math.sin(a) * 50 }; },
  shotNames: SHOT_NAMES.slice(),
};
requestAnimationFrame(loop);
