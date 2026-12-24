// Continuous day/night cycle (300 real seconds per day), clock formatting and sky/sea colour palettes.
import { DAY_LENGTH, START_TIME_SEC, WAIT_MULTIPLIER } from './config.js';
import { clamp, lerp, pad2 } from './random.js';
export { DAY_LENGTH, START_TIME_SEC, WAIT_MULTIPLIER };

const KEYS = ['skyTop', 'skyMid', 'skyBot', 'haze', 'sun', 'sunGlow', 'cloud', 'cloudShade', 'far', 'mid', 'waterTop', 'waterMid', 'waterDeep', 'reflection', 'wash'];
const NIGHT = ['#040a1a', '#091833', '#123458', '#1c4562', '#f6edd6', '#9bd4ff', '#19304c', '#0b1a2f', '#0c223c', '#09192f', '#0d4d62', '#0a334f', '#03152d', '#c5ebff', '#0a1e48'];
const DAWN = ['#1b2e5e', '#794d78', '#f0a26b', '#f3b27a', '#ffddb0', '#ffb070', '#e9a07e', '#8e5874', '#5a4669', '#3a3055', '#3a8a94', '#1e5870', '#0a2742', '#ffd5a3', '#ffb27a'];
const DAY = ['#1b6c9d', '#4da4c4', '#a8dfdc', '#cdeee6', '#fff4c8', '#ffe08a', '#f6eedb', '#b7cfd1', '#7fb0b4', '#4b8b97', '#28a0a5', '#126d82', '#07395d', '#fff4cf', '#ffe9b0'];
const DUSK = ['#18234e', '#6b3f6d', '#f08a5e', '#f6ad77', '#ffcf8a', '#ff8a5c', '#e58d77', '#7c4a68', '#654768', '#3e3157', '#397f8c', '#1c4f68', '#081f3c', '#ffb47c', '#ff9c64'];
const OBJ = (arr) => Object.fromEntries(KEYS.map((k, i) => [k, arr[i]]));

function mix(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), ch = (s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, t)); return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1); }
function weave(base, other, t) { const o = {}; for (const k of KEYS) o[k] = mix(base[k], other[k], clamp(t, 0, 1)); return o; }

export function clockParts(timeSec) {
  const t = Math.max(0, timeSec), day = Math.floor(t / DAY_LENGTH) + 1, hours = (t % DAY_LENGTH) / DAY_LENGTH * 24, hh = Math.floor(hours), mm = Math.floor((hours - hh) * 60);
  return { day, hours, hh, mm, label: `DAY ${day} ${pad2(hh)}:${pad2(mm)}`, clock: `${pad2(hh)}:${pad2(mm)}` };
}
export function isNight(h) { return h >= 19.5 || h < 5; }
export function phaseOf(h) { return h < 5 || h >= 19.5 ? 'night' : h < 7 ? 'dawn' : h < 17 ? 'day' : 'dusk'; }

function weights(h) {
  const pts = [[0, 1, 0, 0, 0], [4.6, 1, 0, 0, 0], [5.8, .2, .8, 0, 0], [6.8, 0, 1, 0, 0], [8.2, 0, .2, .8, 0], [9.4, 0, 0, 1, 0], [16, 0, 0, 1, 0], [17.3, 0, 0, .35, .65], [18.3, 0, 0, 0, 1], [19.2, .25, 0, 0, .75], [20.5, 1, 0, 0, 0], [24, 1, 0, 0, 0]];
  for (let i = 0; i < pts.length - 1; i++) if (h >= pts[i][0] && h <= pts[i + 1][0]) { const a = pts[i], b = pts[i + 1], t = (h - a[0]) / (b[0] - a[0] || 1); return [1, 2, 3, 4].map((j) => lerp(a[j], b[j], t)); }
  return [1, 0, 0, 0];
}
export function paletteAt(timeSec) {
  const cp = clockParts(timeSec), [wn, wda, wdy, wdu] = weights(cp.hours);
  let p = weave(OBJ(NIGHT), OBJ(DAWN), wda);
  if (wdy > 0) p = weave(p, OBJ(DAY), wdy / Math.max(1e-4, wda + wdy));
  if (wdu > 0) p = weave(p, OBJ(DUSK), wdu / Math.max(1e-4, wda + wdy + wdu));
  p.hours = cp.hours; p.day = cp.day; p.starAlpha = clamp(wn * .95 + wdu * .28, 0, 1); p.dusk = clamp(wdu + wda * .4, 0, 1); p.phase = phaseOf(cp.hours); p.night = isNight(cp.hours);
  return p;
}
export function celestial(h) {
  h = ((h % 24) + 24) % 24;
  if (h >= 5.5 && h < 18.5) { const p = (h - 5.5) / 13; return { body: 'sun', p, x: .12 + .7 * p, y: .62 - .5 * Math.sin(Math.PI * p) }; }
  const p = clamp((h >= 18.5 ? h - 18.5 : h + 5.5) / 12, 0, 1);
  return { body: 'moon', p, x: .12 + .7 * p, y: .62 - .5 * Math.sin(Math.PI * p) };
}
export function advanceTime(t, dt, wait) { return t + dt * (wait ? WAIT_MULTIPLIER : 1); }
