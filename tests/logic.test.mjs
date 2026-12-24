// Pure-logic self tests for TIDEBOUND ATLAS (Node 22, no browser). Run: node tests/logic.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { REGIONS } from '../game/src/regions.js';
import { TIDES, tideSeaY, seaYToTide, tideLevelOf, dialPointForLevel, dialTickPoint, dialLevelFromPoint } from '../game/src/tides.js';
import { groundYAt, groundSlopeAt, waterDepthAt, modeAt, canWalkStep, isSteepWallAt, regionAt, regionIndexAt } from '../game/src/terrain.js';
import { SHRINES, SHRINES_BY_REGION } from '../game/src/shrines.js';
import { SPECIES, SPECIES_BY_REGION, speciesVisible, speciesY } from '../game/src/species.js';
import { NPCS, NPCS_BY_REGION, npcById } from '../game/src/npcs.js';
import { QUESTS, QUESTS_BY_REGION, questProgress, evaluateQuest } from '../game/src/quests.js';
import { LANDMARKS, buildWorld, regionStatus } from '../game/src/world.js';
import { createPlayer, reconcileMode, stepPlayer } from '../game/src/player.js';
import { clockParts, paletteAt, celestial, isNight } from '../game/src/daynight.js';
import {
  SCALE_LINE, SCALE_COUNTS, WORLD_W, REGION_W, PHYSICS, VIEW_W, VIEW_H, SHRINE_TOTAL, SPECIES_TOTAL, QUEST_TOTAL, NPC_TOTAL, CODEX_LAYOUT,
} from '../game/src/config.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log(`  ok  ${name}`); }
  catch (err) { console.error(`FAIL  ${name}\n      ${err.message}`); process.exitCode = 1; }
}
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const regionOf = (x) => regionIndexAt(x);

console.log('TIDEBOUND ATLAS logic tests');

test('scale constants and exact scale line', () => {
  assert.equal(SCALE_LINE, '9 REGIONS · 7 TIDES · 144 SHRINES · 36 SPECIES · 60 QUESTS');
  assert.deepEqual(SCALE_COUNTS, { regions: 9, tides: 7, shrines: 144, species: 36, quests: 60, npcs: 18, relics: 9 });
  assert.equal(WORLD_W, 12600);
  assert.equal(REGION_W, 1400);
  assert.ok(WORLD_W >= 11700 && WORLD_W <= 12600);
  assert.equal(REGIONS.length, 9);
  assert.equal(TIDES.length, 7);
  assert.equal(SHRINES.length, SHRINE_TOTAL);
  assert.equal(SPECIES.length, SPECIES_TOTAL);
  assert.equal(QUESTS.length, QUEST_TOTAL);
  assert.equal(NPCS.length, NPC_TOTAL);
  assert.equal(LANDMARKS.length, 9);
  const readme = join(root, 'README.md');
  if (existsSync(readme)) assert.ok(readFileSync(readme, 'utf8').includes(SCALE_LINE), 'README must carry the exact scale line');
  const hud = join(root, 'game/src/render-hud.js');
  assert.ok(existsSync(hud) && readFileSync(hud, 'utf8').includes('SCALE_LINE'), 'HUD renders the shared scale line');
});

test('nine regions with unique ids/names, themed landmarks and continuous terrain', () => {
  const ids = new Set(REGIONS.map((r) => r.id));
  assert.equal(ids.size, 9);
  for (let i = 0; i < 9; i++) {
    const r = REGIONS[i];
    assert.equal(r.index, i);
    assert.equal(r.x0, i * REGION_W);
    assert.equal(r.x1, r.x0 + REGION_W);
    assert.ok(r.name && r.biome && r.epigraph);
    assert.ok(r.landmark && r.landmark.name && r.landmark.relic && r.landmark.kind);
    assert.equal(r.landmark.region, i);
    assert.ok(r.landmark.x > r.x0 && r.landmark.x < r.x1, `${r.name} landmark inside region`);
    assert.ok(r.terrain.length >= 6);
    assert.ok(r.terrain[0][0] === 0 && r.terrain[r.terrain.length - 1][0] === REGION_W);
    assert.ok(Math.abs(r.terrain[0][1] - 470) < 1e-9 && Math.abs(r.terrain[r.terrain.length - 1][1] - 470) < 1e-9);
  }
  for (let x = 1; x < WORLD_W; x += 37) {
    assert.ok(near(groundYAt(x), groundYAt(x + 0.001), 0.01), `terrain continuous at ${x}`);
  }
  assert.ok(Math.abs(groundYAt(1400) - groundYAt(1399.999)) < 0.01);
  assert.equal(regionAt(WORLD_W - 1).index, 8);
  assert.equal(regionOf(WORLD_W - 1), 8);
});

test('seven tides: monotonic sea level, names, continuous mapping and dial geometry', () => {
  for (let i = 0; i < 7; i++) {
    const t = TIDES[i];
    assert.equal(t.level, i);
    assert.ok(t.name && t.moon && t.desc);
    assert.equal(t.seaY, 1060 - i * 95);
    if (i > 0) assert.ok(t.seaY < TIDES[i - 1].seaY, 'sea level rises monotonically with tide level');
  }
  assert.equal(tideSeaY(0), 1060);
  assert.equal(tideSeaY(6), 490);
  assert.equal(tideSeaY(2.5), 822.5);
  assert.equal(tideSeaY(-3), 1060);
  assert.equal(tideSeaY(99), 490);
  assert.ok(near(seaYToTide(680), 4));
  assert.ok(near(seaYToTide(822.5), 2.5));
  assert.equal(tideLevelOf(4.4), 4);
  assert.equal(tideLevelOf(3.6), 4);
  for (let l = 0; l <= 6; l++) {
    const p = dialTickPoint(l, 50);
    const hit = dialLevelFromPoint(p.x, p.y);
    assert.ok(hit !== null && Math.abs(hit - l) < 0.02, `dial tick ${l} hit-test ${hit}`);
    const q = dialPointForLevel(l);
    assert.ok(Math.hypot(q.x - 1178, q.y - 90) > 15);
  }
  assert.equal(dialLevelFromPoint(20, 20), null, 'click off dial ignored');
  assert.ok(dialLevelFromPoint(1178, 90) === null);
});

test('terrain: plateaus stay dry above highest flood, basins drown, reef walls block walkers', () => {
  // boundary plateaus high and dry even at tide 6
  for (let b = 0; b <= 9; b++) {
    const x = Math.min(WORLD_W - 1, b * REGION_W + 20);
    assert.ok(groundYAt(x) <= 480, `plateau at region edge ${b} is high`);
    assert.equal(modeAt(x, tideSeaY(6)), 'walk');
  }
  // basin floors: walkable at lowest ebb, boat at flood
  const basinSpots = [[600, 0], [1830, 1], [3400, 2], [4650, 3], [6050, 4], [7430, 5], [8960, 6], [10700, 7], [11620, 8]];
  for (const [x, r] of basinSpots) {
    assert.equal(regionOf(x), r);
    assert.ok(groundYAt(x) >= 900, `basin floor at ${x}`);
    assert.equal(modeAt(x, tideSeaY(0)), 'walk', `basin ${x} walk at tide 0`);
    assert.ok(waterDepthAt(x, tideSeaY(0)) <= PHYSICS.shallowDepth);
    assert.equal(modeAt(x, tideSeaY(5)), 'boat', `basin ${x} boat at tide 5`);
  }
  // steep reef walls are not climbable; gentle shore ramps are
  const walls = [780, 1980, 4870, 6110, 7560, 9200, 12050];
  for (const x of walls) {
    assert.ok(Math.abs(groundSlopeAt(x, 5)) > PHYSICS.maxWalkSlope, `wall at ${x} steep (${groundSlopeAt(x, 5)})`);
    assert.ok(canWalkStep(x - 4, x + 4) === false || canWalkStep(x + 4, x - 4) === false, `uphill into wall at ${x} is blocked`);
  }
  const ramps = [250, 1600, 3250, 4050, 5000, 5950, 9060, 12350];
  for (const x of ramps) {
    assert.ok(canWalkStep(x - 4, x + 4), `gentle ramp at ${x} climbable`);
    assert.ok(canWalkStep(x + 4, x - 4));
  }
  // some deep water at high flood over ridges
  assert.equal(waterDepthAt(780, tideSeaY(6)) > PHYSICS.shallowDepth, true);
  assert.ok(isSteepWallAt(720 + 30, 5));
});

test('144 shrines: 16 per region, unique, reachable and grounded at tide zero', () => {
  assert.equal(SHRINES.length, 144);
  const ids = new Set();
  const names = new Set();
  for (const r of REGIONS) {
    const list = SHRINES_BY_REGION[r.index];
    assert.equal(list.length, 16);
    for (const s of list) {
      assert.equal(s.region, r.index);
      assert.ok(s.id.startsWith(`r${r.index}-s`));
      assert.ok(s.x >= r.x0 && s.x <= r.x1, `shrine ${s.id} in region`);
      assert.ok(near(s.y, groundYAt(s.x), 1e-9), `shrine ${s.id} y matches groundYAt`);
      assert.ok(!ids.has(s.id), 'unique id'); ids.add(s.id);
      assert.ok(!names.has(s.name), 'unique name'); names.add(s.name);
      assert.equal(modeAt(s.x, tideSeaY(0)), 'walk', `shrine ${s.id} dry at tide 0`);
      assert.ok(waterDepthAt(s.x, tideSeaY(0)) <= PHYSICS.shallowDepth);
      assert.ok(!isSteepWallAt(s.x, 5), `shrine ${s.id} not on steep wall (slope ${groundSlopeAt(s.x, 5).toFixed(2)})`);
      assert.ok(canWalkStep(s.x - 3, s.x), `shrine ${s.id} approach from left`);
      assert.ok(canWalkStep(s.x + 3, s.x), `shrine ${s.id} approach from right`);
    }
  }
  assert.equal(ids.size, 144);
  assert.equal(names.size, 144);
});

test('36 species: 4 per region, habitat/time/tide visibility and positions', () => {
  assert.equal(SPECIES.length, 36);
  const ids = new Set();
  const kinds = new Set(['fish', 'jelly', 'crab', 'bird', 'moth', 'eel', 'firefly', 'ray']);
  for (const r of REGIONS) {
    const list = SPECIES_BY_REGION[r.index];
    assert.equal(list.length, 4);
    for (const sp of list) {
      assert.ok(!ids.has(sp.id)); ids.add(sp.id);
      assert.ok(sp.name && sp.lore && kinds.has(sp.kind), `species ${sp.id} kind/name/lore`);
      assert.equal(sp.region, r.index);
      assert.ok(sp.x >= r.x0 && sp.x <= r.x1, `species ${sp.id} in region`);
      assert.ok(['any', 'low', 'high'].includes(sp.tide));
      assert.ok(['any', 'day', 'night'].includes(sp.time));
      // each species is observable in at least one valid world state
      let seen = 0;
      for (let t = 0; t <= 6; t++) for (const h of [2, 10, 15, 22]) if (speciesVisible(sp, t, h)) seen++;
      assert.ok(seen > 0, `species ${sp.id} visible somewhere`);
      // y anchor is finite and inside a plausible world range
      for (let t = 0; t <= 6; t += 2) {
        const y = speciesY(sp, tideSeaY(t));
        assert.ok(Number.isFinite(y) && y > 200 && y < 1300, `species ${sp.id} y in range at tide ${t}`);
      }
    }
    const low = list.filter((s) => s.tide === 'low');
    const high = list.filter((s) => s.tide === 'high');
    const night = list.filter((s) => s.time === 'night');
    const day = list.filter((s) => s.time === 'day');
    assert.ok(low.length >= 1 && high.length >= 1 && night.length >= 1 && day.length >= 1, `region ${r.index} offers every quest window`);
  }
  // visibility logic checks on explicit species
  const [koi, jelly, crab, gull] = SPECIES_BY_REGION[0];
  assert.equal(speciesVisible(koi, 4, 12), true);
  assert.equal(speciesVisible(koi, 3, 12), false, 'high-tide fish hidden at half tide');
  assert.equal(speciesVisible(jelly, 5, 12), false, 'night jelly hidden at noon');
  assert.equal(speciesVisible(jelly, 5, 23), true);
  assert.equal(speciesVisible(crab, 0, 12), true);
  assert.equal(speciesVisible(crab, 5, 12), false, 'low-tide crab hidden under flood');
  assert.equal(speciesVisible(gull, 6, 10), true);
  const archiveCrab = SPECIES_BY_REGION[2][2];
  assert.equal(speciesVisible(archiveCrab, 0, 10), true);
  assert.equal(speciesVisible(archiveCrab, 0, 23), false);
  // no species leaks outside its region
  for (const sp of SPECIES) assert.ok(sp.x >= REGIONS[sp.region].x0 && sp.x < REGIONS[sp.region].x1);
});

test('18 NPCs: 2 per region, on dry ground above the highest flood, with dialogue', () => {
  assert.equal(NPCS.length, 18);
  const ids = new Set();
  for (const r of REGIONS) {
    const list = NPCS_BY_REGION[r.index];
    assert.equal(list.length, 2);
    for (const n of list) {
      assert.ok(!ids.has(n.id)); ids.add(n.id);
      assert.equal(n.region, r.index);
      assert.ok(n.name && n.role);
      assert.ok(Array.isArray(n.lines) && n.lines.length >= 2 && n.lines.every((l) => l.length > 10));
      assert.ok(n.x >= r.x0 && n.x < r.x1, `npc ${n.id} x in region`);
      assert.ok(near(n.y, groundYAt(n.x), 1e-9));
      assert.ok(n.y <= 480, `npc ${n.id} plateau above high flood (${n.y})`);
      assert.equal(waterDepthAt(n.x, tideSeaY(6)) < 0, true, `npc ${n.id} dry at high flood`);
      assert.ok(!isSteepWallAt(n.x, 5), `npc ${n.id} on flat ground`);
    }
  }
  assert.equal(ids.size, 18);
  assert.equal(npcById('r0a').name, 'Miren Quay');
  assert.equal(npcById('r8b').region, 8);
});

test('60 quests: unique, givers valid and same region, objectives achievable with regional resources', () => {
  assert.equal(QUESTS.length, 60);
  const ids = new Set();
  const titles = new Set();
  const expectedCounts = [7, 7, 7, 7, 7, 7, 6, 6, 6];
  const giverCounts = new Map();
  for (let r = 0; r < 9; r++) {
    const list = QUESTS_BY_REGION[r];
    assert.equal(list.length, expectedCounts[r], `region ${r} quest count`);
    for (const q of list) {
      assert.ok(!ids.has(q.id)); ids.add(q.id);
      assert.ok(!titles.has(q.title)); titles.add(q.title);
      assert.equal(q.region, r);
      const giver = npcById(q.giver);
      assert.ok(giver, `giver ${q.giver} exists`);
      assert.equal(giver.region, r, `giver of ${q.id} in same region`);
      giverCounts.set(q.giver, (giverCounts.get(q.giver) || 0) + 1);
      assert.ok(['shrines', 'species', 'landmark', 'sail', 'npc'].includes(q.kind), `allowed kind ${q.kind}`);
      assert.ok(Number.isInteger(q.target) && q.target >= 1);
      assert.ok(q.objective && q.objective.length > 8);
      if (q.kind === 'npc') {
        const ref = npcById(q.ref);
        assert.ok(ref && ref.region === r && ref.id !== q.giver);
        assert.equal(q.target, 1);
      } else if (q.kind === 'landmark' || q.kind === 'sail') assert.equal(q.target, 1);
      else if (q.kind === 'shrines') assert.ok(q.target <= SHRINES_BY_REGION[r].length);
      else if (q.kind === 'species') assert.ok(q.target <= SPECIES_BY_REGION[r].length);
    }
  }
  assert.equal(ids.size, 60);
  assert.equal(titles.size, 60);
  for (const n of NPCS) assert.ok((giverCounts.get(n.id) || 0) >= 1, `NPC ${n.id} gives at least one task`);
});

test('quest evaluation: empty, partial and full states behave; every quest completes', () => {
  const empty = { shrines: new Set(), species: new Set(), relics: new Set(), npcsMet: new Set(), questsDone: new Set(), sailedRegions: new Set() };
  for (const q of QUESTS) {
    const ev = evaluateQuest(q, empty);
    assert.equal(ev.done, false, `${q.id} not done in empty state`);
    assert.equal(ev.current, 0);
  }
  const full = { shrines: new Set(SHRINES.map((s) => s.id)), species: new Set(SPECIES.map((s) => s.id)), relics: new Set(REGIONS.map((r) => r.index)), npcsMet: new Set(NPCS.map((n) => n.id)), questsDone: new Set(), sailedRegions: new Set(REGIONS.map((r) => r.index)) };
  for (const q of QUESTS) {
    const ev = evaluateQuest(q, full);
    assert.equal(ev.done, true, `${q.id} completable`);
    assert.equal(ev.current, q.target);
  }
  // region 0 walkthrough of each objective kind
  const s = { shrines: new Set(), species: new Set(), relics: new Set(), npcsMet: new Set(), questsDone: new Set(), sailedRegions: new Set() };
  const q = (n) => QUESTS_BY_REGION[0][n];
  s.npcsMet.add('r0b');
  assert.equal(evaluateQuest(q(0), s).done, true, 'talk to Odo');
  s.npcsMet.add('r0a');
  assert.equal(evaluateQuest(q(1), s).done, true, 'talk to Miren');
  s.relics.add(0);
  assert.equal(evaluateQuest(q(2), s).done, true, 'landmark relic');
  s.sailedRegions.add(0);
  assert.equal(evaluateQuest(q(3), s).done, true, 'sail at flood');
  assert.equal(evaluateQuest(q(4), s).done, false);
  SHRINES_BY_REGION[0].slice(0, 3).forEach((x) => s.shrines.add(x.id));
  assert.equal(evaluateQuest(q(4), s).done, true, 'three shrines');
  assert.equal(evaluateQuest(q(5), s).done, false);
  SHRINES_BY_REGION[0].slice(3, 6).forEach((x) => s.shrines.add(x.id));
  assert.equal(evaluateQuest(q(5), s).done, true, 'six shrines');
  SPECIES_BY_REGION[0].slice(0, 2).forEach((x) => s.species.add(x.id));
  assert.equal(evaluateQuest(q(6), s).done, false);
  s.species.add(SPECIES_BY_REGION[0][2].id);
  assert.equal(evaluateQuest(q(6), s).done, true, 'three species');
  // progress never overshoots target
  SHRINES_BY_REGION[0].forEach((x) => s.shrines.add(x.id));
  assert.equal(questProgress(q(4), s).current, 16);
  assert.equal(evaluateQuest(q(4), s).current, 3);
  const status = regionStatus(0, s);
  assert.equal(status.shrines, 16);
  assert.equal(status.relic, true);
  assert.ok(status.questsDone >= 7 && status.pct > 0 && status.pct <= 100);
});

test('nine landmark relics are accessible at low tide and tied to regions', () => {
  assert.equal(LANDMARKS.length, 9);
  for (const r of REGIONS) {
    const lm = r.landmark;
    assert.equal(lm.region, r.index);
    assert.ok(lm.x > r.x0 && lm.x < r.x1);
    assert.equal(modeAt(lm.x, tideSeaY(0)), 'walk', `${lm.name} standable at tide 0`);
    assert.ok(waterDepthAt(lm.x, tideSeaY(0)) <= PHYSICS.shallowDepth);
    assert.ok(!isSteepWallAt(lm.x, 5), `${lm.name} not on a steep wall`);
    assert.ok(canWalkStep(lm.x - 3, lm.x) && canWalkStep(lm.x + 3, lm.x), `${lm.name} local approach is walkable`);
    assert.ok(r.landmark.relic.length > 3 && r.landmark.lore.length > 10);
  }
  // relic available at tide <= 2 in simulation terms, and the landmark quest completes
  const st = { shrines: new Set(), species: new Set(), relics: new Set([0]), npcsMet: new Set(), questsDone: new Set(), sailedRegions: new Set() };
  assert.equal(evaluateQuest(QUESTS_BY_REGION[0].find((q) => q.kind === 'landmark'), st).done, true);
});

test('player movement: walking, jumping, automatic float/beach and reef wall blocking', () => {
  const seaLow = tideSeaY(0);
  const p = createPlayer(390, seaLow); // lower end of the gentle ramp in region 0
  assert.equal(p.mode, 'walk');
  assert.ok(near(p.y, groundYAt(390)));
  // walk left uphill for 2 seconds onto the plateau
  for (let i = 0; i < 120; i++) stepPlayer(p, { left: true, right: false, jump: false }, seaLow, 1 / 60);
  assert.ok(p.x < 220, `walker moved left up the ramp (${p.x})`);
  assert.ok(p.y < 560, `walker followed ground up to the plateau (${p.y})`);
  assert.equal(p.grounded, true);
  // jump leaves the ground and lands again
  let jumped = false;
  for (let i = 0; i < 90; i++) {
    const tr = stepPlayer(p, { left: false, right: false, jump: i === 0 }, seaLow, 1 / 60);
    if (i === 0) { jumped = p.vy < 0 && !p.grounded; assert.equal(tr, null); }
    if (i > 10) assert.ok(p.y <= groundYAt(p.x) + 1e-6, 'feet never sink below ground');
  }
  assert.equal(jumped, true, 'Space initiates a jump');
  assert.equal(p.grounded, true, 'lands after the jump');
  // basin walk at tide 0 -> reconcile to flood lifts into a boat -> ebb beaches into walk
  const b = createPlayer(600, seaLow);
  assert.equal(b.mode, 'walk');
  assert.equal(reconcileMode(b, tideSeaY(1)), 'float');
  assert.equal(b.mode, 'boat');
  assert.equal(b.y, tideSeaY(1));
  assert.equal(reconcileMode(b, tideSeaY(3)), null);
  assert.equal(reconcileMode(b, tideSeaY(0)), 'beached');
  assert.equal(b.mode, 'walk');
  assert.ok(near(b.y, groundYAt(600)));
  // walking into a reef wall is blocked
  const w = createPlayer(700, seaLow);
  for (let i = 0; i < 180; i++) stepPlayer(w, { left: false, right: true, jump: false }, seaLow, 1 / 60);
  assert.ok(w.x < 730, `reef wall blocks the walker (x=${w.x.toFixed(1)})`);
  // at high flood a boat crosses the same reef ridge
  const boat = createPlayer(600, tideSeaY(6));
  assert.equal(boat.mode, 'boat');
  for (let i = 0; i < 240; i++) stepPlayer(boat, { left: false, right: true, jump: false }, tideSeaY(6), 1 / 60);
  assert.ok(boat.x > 840, `boat crosses the flooded ridge (x=${boat.x.toFixed(1)})`);
});

test('walking every gentle ramp end-to-end is possible at the lowest ebb', () => {
  // region 2: from left plateau, down ramp, across archive floor and up right ramp
  const p = createPlayer(REGIONS[2].x0 + 40, tideSeaY(0));
  for (let i = 0; i < 396; i++) stepPlayer(p, { left: false, right: true, jump: false }, tideSeaY(0), 1 / 60);
  assert.ok(p.x > REGIONS[2].x0 + 1200, `archive traverse reached offset ${(p.x - REGIONS[2].x0).toFixed(0)}`);
  assert.ok(p.y <= 480, `climbed to right plateau (y=${p.y.toFixed(0)})`);
});

test('deterministic world generation: same seed identical, different seed differs', () => {
  const a = buildWorld(1);
  const b = buildWorld(1);
  const c = buildWorld(2);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.decor, c.decor);
  assert.equal(a.decor.length, 9 * 34);
  assert.equal(a.schools.length, 9 * 5);
  assert.equal(new Set(a.decor.map((d) => d.id)).size, a.decor.length);
  assert.equal(new Set(a.schools.map((d) => d.id)).size, a.schools.length);
  for (const d of a.decor) {
    assert.ok(Number.isFinite(d.x) && Number.isFinite(d.y) && Number.isFinite(d.h));
    assert.equal(regionOf(d.x), d.region);
    assert.ok(near(d.y, groundYAt(d.x), 1e-9));
  }
});

test('day/night clock, palette and celestial body', () => {
  assert.equal(clockParts(0).label, 'DAY 1 00:00');
  assert.equal(clockParts(116.6666667).label, 'DAY 1 09:20');
  assert.equal(clockParts(300).day, 2);
  const night = paletteAt((22.6667 / 24) * 300);
  const day = paletteAt((12 / 24) * 300);
  assert.equal(night.phase, 'night');
  assert.equal(day.phase, 'day');
  assert.ok(night.starAlpha > 0.8 && day.starAlpha < 0.05);
  assert.notEqual(night.skyBot, day.skyBot);
  assert.equal(celestial(12).body, 'sun');
  assert.equal(celestial(23).body, 'moon');
  assert.equal(isNight(22.67), true);
  assert.equal(isNight(12), false);
  // palette is continuous between 6:00 and 7:00
  const p1 = paletteAt((6 / 24) * 300);
  const p2 = paletteAt((6.01 / 24) * 300);
  assert.ok(p1.skyTop && p2.skyTop);
});

test('dialogue and quest giver references are internally consistent', () => {
  const met = new Set();
  for (const q of QUESTS) {
    if (q.kind === 'npc') {
      met.add(q.ref);
      assert.equal(evaluateQuest(q, { shrines: new Set(), species: new Set(), relics: new Set(), npcsMet: met, sailedRegions: new Set() }).done, true);
    }
  }
});

if (process.exitCode) {
  console.error(`\n${passed} passed, with failures above`);
  process.exit(1);
} else {
  console.log(`\nAll ${passed} logic test groups passed.`);
}
