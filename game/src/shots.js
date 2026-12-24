// Deterministic press scenes rendered through the real pipeline: ?shot=cover|lowtide|hightide|night|title|atlas&seed=1
import { DAY_LENGTH, CODEX_LAYOUT } from './config.js';
import { GameState } from './simulation.js';
import { REGIONS } from './regions.js';
import { SHRINES_BY_REGION } from './shrines.js';
import { SPECIES_BY_REGION } from './species.js';
import { groundYAt } from './terrain.js';
import { tideSeaY } from './tides.js';

const H = (h) => h / 24 * DAY_LENGTH;
export const SHOT_NAMES = ['cover', 'lowtide', 'hightide', 'night', 'title', 'atlas'];
const toast = (s, text, kind = 'tide') => { s.toasts = [{ text, kind, ttl: 3, maxTtl: 3 }]; };

function scene(sim, x, tide, hours, camX, camY, mode = 'walk', dir = 1, vx = 0) {
  Object.assign(sim, { panel: null, started: true, dialogue: null, dialDrag: false, cameraLocked: true, tide, targetTide: tide, timeSec: H(hours), toasts: [], prompt: null, respawnShrine: null });
  const st = sim.state; for (const k of Object.keys(st)) st[k].clear();
  const seaY = tideSeaY(tide), gy = groundYAt(x), p = sim.player;
  Object.assign(p, { x, dir, vx, vy: 0, animTime: .42 }, (mode === 'boat' || gy > seaY + 34) ? { mode: 'boat', y: seaY, grounded: false } : { mode: 'walk', y: gy, grounded: true });
  sim.camera.x = camX; sim.camera.y = camY;
}
const shrines = (s, r, idx) => idx.forEach((i) => s.state.shrines.add(SHRINES_BY_REGION[r][i].id));
const species = (s, r, idx) => idx.forEach((i) => s.state.species.add(SPECIES_BY_REGION[r][i].id));

function harbour(sim) {
  const r = REGIONS[0];
  scene(sim, r.x0 + 606, 4, 18.28, r.x0 + 44, 308, 'boat', 1, 45);
  shrines(sim, 0, [0, 1, 2, 6, 7]); species(sim, 0, [0, 3]); sim.state.npcsMet.add('r0a'); sim.evaluateQuests();
}

export function createShot(name, seed = 1) {
  const sim = new GameState({ seed, titleBackdrop: false }), clock = 2400;
  if (name === 'title') { harbour(sim); sim.panel = 'title'; sim.toasts = []; sim.started = false; return { sim, clock }; }
  if (name === 'cover' || !SHOT_NAMES.includes(name)) {
    harbour(sim); toast(sim, 'TIDE 4/7 · FLOOD — THE DROWNED BAZAAR RISES'); sim.respawnShrine = SHRINES_BY_REGION[0][7]; return { sim, clock };
  }
  if (name === 'lowtide') {
    const r = REGIONS[2]; scene(sim, r.x0 + 750, 0, 9 + 40 / 60, r.x0 + 200, 362);
    shrines(sim, 2, [6, 8, 9]); species(sim, 2, [3]); sim.state.npcsMet.add('r2b'); sim.evaluateQuests();
    toast(sim, 'LOWEST EBB — THE SUNKEN ARCHIVE LIES OPEN'); sim.respawnShrine = SHRINES_BY_REGION[2][8]; sim.updatePrompt(); return { sim, clock };
  }
  if (name === 'hightide') {
    const r = REGIONS[5]; scene(sim, r.x0 + 780, 6, 15 + 20 / 60, r.x0 + 180, 92, 'boat', 1, 60);
    shrines(sim, 5, [0, 1, 6]); species(sim, 5, [0, 3]); sim.state.sailedRegions.add(5); sim.evaluateQuests();
    toast(sim, 'HIGH FLOOD — THE GLASS CAUSEWAY DROWNS'); sim.updatePrompt(); return { sim, clock };
  }
  if (name === 'night') {
    const r = REGIONS[7]; scene(sim, r.x0 + 655, 2, 22 + 40 / 60, r.x0 + 84, 240);
    shrines(sim, 7, [8, 9, 10]); species(sim, 7, [0, 1, 2]);
    species(sim, 0, [0, 1]); species(sim, 2, [3]); species(sim, 4, [0]); species(sim, 6, [0]); species(sim, 8, [0]);
    sim.state.relics.add(2); sim.state.relics.add(6); sim.state.npcsMet.add('r7a'); sim.evaluateQuests();
    sim.codexScroll = Math.min(7 * CODEX_LAYOUT.regionH, Math.max(0, 9 * CODEX_LAYOUT.regionH - (CODEX_LAYOUT.h - 112)));
    sim.panel = 'codex'; sim.prompt = null; sim.respawnShrine = SHRINES_BY_REGION[7][9]; toast(sim, 'NIGHTFALL · 22:40 — THE MOONWELL WAKES'); return { sim, clock };
  }
  // atlas
  harbour(sim);
  for (let r = 0; r < 9; r++) {
    shrines(sim, r, [0, 2, 5, 8, 11, 14].filter((_, i) => (i + r) % 2 === 0 || r < 4)); species(sim, r, [0, 1, 2].slice(0, 1 + r % 3));
    sim.state.npcsMet.add(`r${r}a`); if (r % 2 === 0) sim.state.npcsMet.add(`r${r}b`); if ([2, 5, 7, 8].includes(r)) sim.state.relics.add(r); if (r < 5) sim.state.sailedRegions.add(r);
  }
  sim.teleport(REGIONS[0].x0 + 560); sim.camera.x = 44; sim.camera.y = 308; sim.evaluateQuests(); sim.panel = 'atlas'; sim.prompt = null; sim.toasts = [];
  return { sim, clock };
}
