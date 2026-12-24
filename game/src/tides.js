// Seven tides, one global sea level (seaY = 1060 - level * 95) and the moon-dial geometry.
import { TIDE_COUNT } from './config.js';
import { clamp } from './random.js';

export const TIDES = [
  { level: 0, name: 'LOWEST EBB', moon: 'New Moon', seaY: 1060, desc: 'Seabed roads, temple floors and trench paths lie bare and walkable.' },
  { level: 1, name: 'EBB', moon: 'Waxing Crescent', seaY: 965, desc: 'Shallow basins show paving; only the deepest floors still hold water.' },
  { level: 2, name: 'LOW WATER', moon: 'First Quarter', seaY: 870, desc: 'Terraces and quays dry; reef walls remain steep barriers.' },
  { level: 3, name: 'HALF TIDE', moon: 'Waxing Gibbous', seaY: 775, desc: 'The middle water: basin floors drown and the first boats float free.' },
  { level: 4, name: 'FLOOD', moon: 'Full Moon', seaY: 680, desc: 'Half-sunken towns rise; boats cross the lower reefs.' },
  { level: 5, name: 'HIGH WATER', moon: 'Waning Gibbous', seaY: 585, desc: 'Reef ridges submerge and become navigable channels.' },
  { level: 6, name: 'HIGH FLOOD', moon: 'Last Quarter', seaY: 490, desc: 'The highest sea; every reef is drowned and causeways open to boats.' },
];
export const tideLevelOf = (t) => clamp(Math.round(t), 0, TIDE_COUNT - 1);
export const tideSeaY = (t) => 1060 - clamp(t, 0, TIDE_COUNT - 1) * 95;
export const seaYToTide = (y) => clamp((1060 - y) / 95, 0, TIDE_COUNT - 1);

// Dial: level 0 lower-left, arc over the top, level 6 lower-right.
export const DIAL = { cx: 1178, cy: 90, radius: 64, arcStart: 140, arcSpan: 260, tickR: 50, labelR: 37, pointerR: 25 };
const ang = (l) => (DIAL.arcStart + clamp(l, 0, 6) * DIAL.arcSpan / 6) * Math.PI / 180;
export const dialPointForLevel = (l) => ({ x: DIAL.cx + Math.cos(ang(l)) * DIAL.pointerR, y: DIAL.cy + Math.sin(ang(l)) * DIAL.pointerR });
export const dialTickPoint = (l, r = DIAL.tickR) => ({ x: DIAL.cx + Math.cos(ang(l)) * r, y: DIAL.cy + Math.sin(ang(l)) * r });
export function dialLevelFromPoint(x, y) {
  const dx = x - DIAL.cx, dy = y - DIAL.cy, r = Math.hypot(dx, dy);
  if (r < 12 || r > DIAL.radius + 6) return null;
  let a = Math.atan2(dy, dx) * 180 / Math.PI; if (a < 0) a += 360;
  if (a < DIAL.arcStart) { if (a <= 90) a += 360; else return 0; }
  return clamp((a - DIAL.arcStart) / DIAL.arcSpan * 6, 0, 6);
}
