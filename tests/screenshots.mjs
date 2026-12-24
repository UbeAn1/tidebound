// Render the four real press screenshots with Edge headless over CDP into tests/.e2e/*.png.
// Convert to JPG with tests/convert_shots.py (Pillow) afterwards. Requires: node serve.ts --port 8094
import { launchEdge, sleep } from './cdp.mjs';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = join(process.cwd(), 'tests', '.e2e');
mkdirSync(outDir, { recursive: true });
const base = process.env.TB_URL || 'http://127.0.0.1:8094';
const shots = [
  ['cover', '?shot=cover&seed=1'],
  ['lowtide', '?shot=lowtide&seed=1'],
  ['hightide', '?shot=hightide&seed=1'],
  ['night', '?shot=night&seed=1'],
  ['title', '?shot=title&seed=1'],
  ['atlas', '?shot=atlas&seed=1'],
];
const only = process.argv.slice(2);
const { proc, cdp, errors, external, requests } = await launchEdge({ port: 9341, profile: 'C:\\Users\\An1\\AppData\\Local\\Temp\\edge-tb-shots' });
let failed = false;
try {
  for (const [name, query] of shots) {
    if (only.length && !only.includes(name)) continue;
    errors.length = 0;
    await cdp.navigate(`${base}/${query}`);
    try {
      await cdp.waitFor('window.__SHOT_READY__ === true', 12000, `${name} ready`);
      await sleep(300);
      const file = join(outDir, `${name}.png`);
      await cdp.screenshot(file);
      const snap = await cdp.eval('window.__TIDEBOUND__ ? window.__TIDEBOUND__.snapshot() : null');
      console.log(`shot ${name}: ${statSync(file).size} bytes, errors=${errors.length}, panels=${JSON.stringify(snap?.panels)}, tide=${snap?.tide}, clock=${snap?.clock}, region=${snap?.region?.name}`);
      if (errors.length) { console.log('  errors:', errors.slice(0, 6)); failed = true; }
    } catch (err) {
      console.log(`shot ${name}: FAILED ${err.message}`);
      if (errors.length) console.log('  errors:', errors.slice(0, 8));
      failed = true;
    }
  }
  if (external.length) { console.log('EXTERNAL REQUESTS:', external); failed = true; }
  console.log('requests:', requests.length, 'external:', external.length);
} finally {
  cdp.close();
  try { proc.kill(); } catch { /* noop */ }
  await sleep(300);
}
process.exitCode = failed ? 1 : 0;
