// End-to-end self-test: local server + Edge headless over CDP with real keyboard, mouse and dialogue interaction.
// Run: node tests/e2e.mjs   (starts serve.ts on 8094 if it is not already listening)
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchEdge, sleep } from './cdp.mjs';

const base = 'http://127.0.0.1:8094';
const results = [];
let failed = 0;
const ok = (name, cond, detail = '') => { results.push({ name, pass: !!cond, detail }); if (!cond) failed++; console.log(`${cond ? '  ok ' : 'FAIL '} ${name}${detail ? ' — ' + detail : ''}`); };

async function serverUp() { try { const r = await fetch(base + '/'); return r.ok; } catch { return false; } }
let server = null;
if (!(await serverUp())) {
  server = spawn('node', ['serve.ts', '--port', '8094'], { cwd: process.cwd(), stdio: 'ignore', windowsHide: true });
  for (let i = 0; i < 40 && !(await serverUp()); i++) await sleep(200);
}
if (!(await serverUp())) { console.error('server did not start on 8094'); process.exit(2); }

const { proc, cdp, errors, external, requests } = await launchEdge({ port: 9342, profile: 'C:\\Users\\An1\\AppData\\Local\\Temp\\edge-tb-e2e' });
const snap = () => cdp.eval('window.__TIDEBOUND__.snapshot()');
const call = (expr) => cdp.eval(expr);
const waitSnap = async (pred, ms = 8000, label = 'condition') => {
  const t0 = Date.now(); let s;
  while (Date.now() - t0 < ms) { try { s = await snap(); if (pred(s)) return s; } catch { /* retry */ } await sleep(80); }
  throw new Error(`timeout waiting for ${label}; last=${JSON.stringify(s)}`);
};

try {
  errors.length = 0; external.length = 0; requests.length = 0;
  await cdp.navigate(`${base}/?test=1`);
  await cdp.waitFor('!!window.__TIDEBOUND__ && window.__READY__ === true', 15000, 'game boot');
  let s = await snap();
  const counts = await call('window.__TIDEBOUND__.counts');
  ok('boot: counts 9/7/144/36/60/18', counts.regions === 9 && counts.tides === 7 && counts.shrines === 144 && counts.species === 36 && counts.quests === 60 && counts.npcs === 18, JSON.stringify(counts));
  ok('boot: title panel shown, canvas 1280x720', s.panels.includes('title') && (await call('document.getElementById("game").width')) === 1280 && (await call('document.getElementById("game").height')) === 720);
  ok('boot: no console errors or exceptions', errors.length === 0, errors.slice(0, 3).join(' | '));

  // start with Enter
  await cdp.key('Enter', 'Enter');
  s = await waitSnap((x) => x.panels.length === 0 && x.player.x < 200, 5000, 'title dismissed');
  ok('start: Enter begins at region 1, tide 3, walk mode', s.region.index === 0 && s.tideLevel === 3 && s.mode === 'walk', `x=${s.player.x} tide=${s.tide}`);

  // A/D movement
  const x0 = s.player.x;
  await cdp.keyDown('ArrowRight', 'ArrowRight'); await sleep(550); await cdp.keyUp('ArrowRight', 'ArrowRight'); await sleep(120);
  s = await snap(); const x1 = s.player.x;
  ok('move: hold D/ArrowRight walks right', x1 > x0 + 40, `x ${x0} -> ${x1}`);
  await cdp.keyDown('KeyA', 'a'); await sleep(280); await cdp.keyUp('KeyA', 'a'); await sleep(100);
  s = await snap(); const x2 = s.player.x;
  ok('move: hold A walks left with deceleration', x2 < x1 - 10, `x ${x1} -> ${x2}`);

  // jump
  await cdp.key('Space', ' ');
  let jumped = false;
  for (let i = 0; i < 20; i++) { s = await snap(); if (!s.player.grounded) { jumped = true; break; } await sleep(25); }
  ok('jump: Space leaves the ground', jumped);
  s = await waitSnap((x) => x.player.grounded, 3000, 'landing');
  ok('jump: lands back on the plateau', s.player.grounded && s.mode === 'walk');

  // moon dial drag (real mouse events, CSS->canvas mapping)
  const p2 = await call('window.__TIDEBOUND__.dialPoint(2)'), p5 = await call('window.__TIDEBOUND__.dialPoint(5)');
  await cdp.drag(p2.x, p2.y, p5.x, p5.y, 10);
  s = await waitSnap((x) => Math.abs(x.targetTide - 5) < 0.15, 2500, 'dial drag target 5');
  ok('dial: mouse drag sets target tide ~5', Math.abs(s.targetTide - 5) < 0.15, `target=${s.targetTide}`);
  s = await waitSnap((x) => x.tide > 4.6, 5000, 'tide easing up');
  ok('dial: water surface eases up to flood (level 5)', s.tideLevel === 5 && s.seaY < 640, `tide=${s.tide} seaY=${s.seaY}`);
  // click a tick mark (level 4)
  const p4 = await call('window.__TIDEBOUND__.dialPoint(4)');
  await cdp.click(p4.x, p4.y);
  s = await waitSnap((x) => Math.abs(x.targetTide - 4) < 0.15, 2500, 'dial click 4');
  ok('dial: clicking tick 4 sets target 4', Math.abs(s.targetTide - 4) < 0.15, `target=${s.targetTide}`);

  // teleport to the bazaar basin at tide 4 -> automatic boat
  await call('window.__TIDEBOUND__.teleport(600)');
  s = await waitSnap((x) => x.mode === 'boat', 3000, 'boat transition');
  ok('mode: basin at tide 4 floats the boat at seaY', s.mode === 'boat' && Math.abs(s.player.y - s.seaY) < 1.5, `y=${s.player.y} seaY=${s.seaY}`);
  // lower tide with Q -> walk; raise with E -> float again
  for (let i = 0; i < 4; i++) { await cdp.key('KeyQ', 'q'); await sleep(90); }
  s = await waitSnap((x) => x.targetTide < 0.05, 2500, 'Q target 0');
  await call('window.__TIDEBOUND__.teleport(600)');
  s = await waitSnap((x) => x.tide < 0.08 && x.mode === 'walk', 7000, 'Q tide 0 walk');
  ok('mode: Q lowers tide to lowest ebb and beaches the boat into walking', s.mode === 'walk' && s.tideLevel === 0, `mode=${s.mode} tide=${s.tide}`);
  await cdp.key('KeyE', 'e');
  s = await waitSnap((x) => x.tideLevel === 1 && x.mode === 'boat', 5000, 'E tide 1 float');
  ok('mode: E raises tide and lifts walker back into the boat', s.mode === 'boat' && s.tideLevel === 1, `mode=${s.mode} tide=${s.tide}`);
  await call('window.__TIDEBOUND__.setTide(0)'); await sleep(150);

  // shrine interaction
  const shrine = await call('import("./src/shrines.js").then(m => m.SHRINES_BY_REGION[0][5])');
  await call(`window.__TIDEBOUND__.teleport(${shrine.x})`); await sleep(250);
  s = await snap();
  ok('prompt: near an unlit shrine shows LIGHT SHRINE', s.prompt && /LIGHT SHRINE/.test(s.prompt.text), JSON.stringify(s.prompt));
  await cdp.key('KeyF', 'f'); await sleep(200);
  s = await waitSnap((x) => x.shrines === 1 && x.respawn === shrine.id, 3000, 'shrine lit');
  ok('interact: F lights the shrine, counts it and sets respawn anchor', s.shrines === 1 && s.respawn === shrine.id, `respawn=${s.respawn}`);

  // NPC dialogue
  const npc = await call('import("./src/npcs.js").then(m => m.NPCS_BY_REGION[0][1])');
  await call(`window.__TIDEBOUND__.teleport(${npc.x})`); await sleep(250);
  s = await snap();
  ok('prompt: near NPC shows TALK TO ... with NPC priority', s.prompt && /TALK TO/.test(s.prompt.text), JSON.stringify(s.prompt));
  await cdp.key('KeyF', 'f'); await sleep(200);
  s = await snap();
  ok('dialogue: F opens dialogue with the NPC and records the meeting', s.panel === 'dialogue' && s.npcsMet >= 1 && s.dialogue && s.dialogue.npcId === npc.id, `npcsMet=${s.npcsMet}`);
  for (let i = 0; i < 6; i++) { s = await snap(); if (s.panel !== 'dialogue') break; await cdp.key('Enter', 'Enter'); await sleep(180); }
  s = await snap();
  ok('dialogue: Enter advances and closes; quest completion tracked', s.panel === null && s.questsDone >= 1, `questsDone=${s.questsDone} toasts=${s.toasts.slice(0, 2)}`);

  // species observation at high tide in the basin
  await call('window.__TIDEBOUND__.setTide(4)'); await call(`window.__TIDEBOUND__.teleport(480)`); await sleep(300);
  s = await snap();
  const gilded = await call('import("./src/species.js").then(m => m.SPECIES_BY_REGION[0][0].id)');
  ok('species: visible high-tide koi is offered for observation', s.prompt && /OBSERVE/.test(s.prompt.text), JSON.stringify(s.prompt));
  await cdp.key('KeyF', 'f'); await sleep(200);
  s = await snap();
  ok('species: F records the species in the codex', s.species === 1, `species=${s.species}`);
  await call('window.__TIDEBOUND__.setTide(0)'); await sleep(150);

  // panels: codex, atlas, pause with B / M / Tab / P
  await cdp.key('KeyB', 'b'); s = await waitSnap((x) => x.panels.includes('codex'), 2500, 'codex open');
  ok('panel: B opens codex drawer', s.panels.includes('codex'));
  await cdp.key('KeyB', 'b'); s = await waitSnap((x) => x.panels.length === 0, 2500, 'codex close');
  await cdp.key('KeyM', 'm'); s = await waitSnap((x) => x.panels.includes('atlas'), 2500, 'atlas open');
  ok('panel: M opens ATLAS overlay', s.panels.includes('atlas'));
  await cdp.key('Escape', 'Escape'); s = await waitSnap((x) => x.panels.length === 0, 2500, 'atlas esc');
  await cdp.key('Tab', 'Tab'); s = await waitSnap((x) => x.panels.includes('atlas'), 2500, 'atlas tab open');
  await cdp.key('Tab', 'Tab'); s = await waitSnap((x) => x.panels.length === 0, 2500, 'atlas tab close');
  await cdp.key('KeyP', 'p'); s = await waitSnap((x) => x.panels.includes('pause'), 2500, 'pause open');
  await cdp.key('KeyP', 'p'); s = await waitSnap((x) => x.panels.length === 0, 2500, 'pause close');
  ok('panel: Tab toggles atlas, P toggles pause, Esc closes', true);

  // wheel micro-adjust
  const preWheel = (await snap()).targetTide;
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 640, y: 360, deltaX: 0, deltaY: -120 });
  s = await waitSnap((x) => x.targetTide > preWheel + 0.05, 2000, 'wheel tide');
  ok('wheel: mouse wheel fine-tunes target tide', s.targetTide > preWheel + 0.05, `${preWheel} -> ${s.targetTide}`);
  await call('window.__TIDEBOUND__.setTide(0)'); await sleep(100);

  // hold T to wait (25x time)
  const t0 = (await snap()).timeSec;
  await cdp.keyDown('KeyT', 't'); await sleep(650); await cdp.keyUp('KeyT', 't'); await sleep(120);
  s = await snap(); const dt = s.timeSec - t0;
  ok('time: holding T fast-forwards the day/night clock (~25x)', dt > 8, `advanced ${dt.toFixed(1)}s in ~0.75s`);

  // R respawn to the lit shrine
  await call('window.__TIDEBOUND__.teleport(600)'); await sleep(150);
  await cdp.key('KeyR', 'r'); await sleep(350);
  s = await snap();
  const shrineGroundOk = s.player.y > 400 && s.player.y < 1080 && s.mode === 'walk';
  ok('respawn: R returns to the last lit shrine', Math.abs(s.player.x - shrine.x) < 2 && shrineGroundOk, `x=${s.player.x} y=${s.player.y} mode=${s.mode}`);
  ok('events: zero console errors during full play test', errors.length === 0, errors.slice(0, 4).join(' | '));

  // screenshot scenes: every shot page renders with no errors and a non-blank canvas
  mkdirSync(join(process.cwd(), 'tests', '.e2e'), { recursive: true });
  for (const name of ['cover', 'lowtide', 'hightide', 'night', 'title', 'atlas']) {
    errors.length = 0;
    await cdp.navigate(`${base}/?shot=${name}&seed=1`);
    await cdp.waitFor('window.__SHOT_READY__ === true', 12000, name + ' ready');
    await sleep(250);
    const dims = await call('(() => { const c = document.getElementById("game"); const x = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let lit = 0; for (let i = 0; i < x.length; i += 4000) if (x[i] + x[i + 1] + x[i + 2] > 30) lit++; return { w: c.width, h: c.height, lit }; })()');
    const shotSnap = await snap();
    const blank = dims.w !== 1280 || dims.h !== 720 || dims.lit < 100;
    ok(`shot: ${name} renders 1280x720 non-blank with 0 errors`, !blank && errors.length === 0, `litSamples=${dims.lit} errors=${errors.length} region=${shotSnap.region.name}`);
    if (name !== 'title' && name !== 'atlas') await cdp.screenshot(join(process.cwd(), 'tests', '.e2e', `e2e-${name}.png`));
  }
  ok('network: zero external requests across the run', external.length === 0, external.slice(0, 4).join(', '));
  writeFileSync(join(process.cwd(), 'tests', '.e2e', 'e2e-report.json'), JSON.stringify({ passed: results.filter((r) => r.pass).length, failed, requests: requests.length, external: external.length, errors, results }, null, 2));
} catch (err) {
  failed++; console.error('E2E FAILED:', err.message); if (errors.length) console.error('errors:', errors.slice(0, 8));
  try { await cdp.screenshot(join(process.cwd(), 'tests', '.e2e', 'e2e-failure.png')); } catch { /* noop */ }
} finally {
  cdp.close(); try { proc.kill(); } catch { /* noop */ }
  if (server) { try { server.kill(); } catch { /* noop */ } }
  await sleep(300);
}
console.log(`\n${results.filter((r) => r.pass).length} passed, ${failed} failed, ${requests.length} local requests, ${external.length} external`);
process.exitCode = failed ? 1 : 0;
