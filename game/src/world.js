// Deterministic world decor, fish schools and region progress queries shared by render, atlas and minimap.
import { REGIONS } from './regions.js';
import { REGION_W } from './config.js';
import { makeRng } from './random.js';
import { groundYAt } from './terrain.js';
import { SHRINES_BY_REGION } from './shrines.js';
import { SPECIES_BY_REGION } from './species.js';
import { QUESTS_BY_REGION, evaluateQuest } from './quests.js';

const REEF = [['arch', 'column', 'tower', 'lantern', 'column'], ['lantern', 'post', 'column', 'rock', 'lantern'], ['column', 'arch', 'column', 'lantern', 'column'], ['coral', 'coral', 'kelp', 'column', 'coral'], ['column', 'rock', 'arch', 'lantern', 'column'], ['arch', 'glass', 'column', 'lantern', 'column'], ['rock', 'kelp', 'column', 'coral', 'arch'], ['pool', 'lantern', 'column', 'coral', 'pool'], ['arch', 'post', 'column', 'rock', 'lantern']];
const LAND = ['post', 'banner', 'lantern', 'tidepole', 'column'];

// Decor and schools are pure seeded data so tests can build identical worlds.
export function buildWorld(seed = 1) {
  const decor = [], schools = [];
  for (let r = 0; r < REGIONS.length; r++) {
    const reg = REGIONS[r], rng = makeRng(seed * 7919 + r * 104729 + 13);
    for (let i = 0; i < 34; i++) {
      const x = reg.x0 + 24 + rng() * (REGION_W - 48), gy = groundYAt(x), high = gy < 560;
      let kind = high ? rng.pick(LAND) : rng.pick(REEF[r]);
      if (!high && rng.chance(.3)) kind = rng.chance(.55) ? 'kelp' : 'rock';
      if (Math.abs(x - reg.landmark.x) < 95) kind = rng.chance(.5) ? 'column' : 'lantern';
      decor.push({ id: `r${r}-d${i}`, region: r, kind, x, y: gy, h: Math.round(high ? 18 + rng() * 34 : 24 + rng() * 105), w: Math.round(10 + rng() * 22), tilt: (rng() - .5) * .35, phase: rng() * 6.28, shade: Math.floor(rng() * 5), glow: rng() < .45 });
    }
    for (let i = 0; i < 5; i++) schools.push({ id: `r${r}-f${i}`, region: r, x: reg.x0 + 120 + rng() * (REGION_W - 240), yOff: 55 + rng() * 150, count: 4 + Math.floor(rng() * 4), size: 5 + rng() * 4, speed: 12 + rng() * 20, dir: rng.chance(.5) ? 1 : -1, phase: rng() * 6.28 });
  }
  return { seed, decor, schools };
}
export const WORLD = buildWorld(1);
export const LANDMARKS = REGIONS.map((r) => r.landmark);

export function regionStatus(r, state) {
  let sh = 0, sp = 0, qd = 0;
  for (const s of SHRINES_BY_REGION[r]) if (state.shrines.has(s.id)) sh++;
  for (const s of SPECIES_BY_REGION[r]) if (state.species.has(s.id)) sp++;
  for (const q of QUESTS_BY_REGION[r]) if (evaluateQuest(q, state).done) qd++;
  const relic = state.relics.has(r), total = 16 + 4 + 1 + QUESTS_BY_REGION[r].length, got = sh + sp + (relic ? 1 : 0) + qd;
  return { region: r, shrines: sh, species: sp, relic, questsDone: qd, total, got, pct: Math.round(got / total * 100) };
}
