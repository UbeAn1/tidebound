// Continuous terrain ground function, slopes, depth and walk/boat rules.
import { REGIONS } from './regions.js';
import { REGION_W, WORLD_W, PHYSICS } from './config.js';
import { clamp } from './random.js';

export const regionIndexAt = (x) => clamp(Math.floor(clamp(x, 0, WORLD_W - .001) / REGION_W), 0, REGIONS.length - 1);
export const regionAt = (x) => REGIONS[regionIndexAt(x)];

// Piecewise-linear cross-section: control points [localX, y] per region, boundaries shared at y=470.
export function groundYAt(x) {
  const cx = clamp(x, 0, WORLD_W), reg = REGIONS[regionIndexAt(cx - 1e-6)], lx = clamp(cx - reg.x0, 0, REGION_W), pts = reg.terrain;
  for (let i = 0; i < pts.length - 1; i++) if (lx >= pts[i][0] && lx <= pts[i + 1][0]) { const a = pts[i], b = pts[i + 1]; return a[1] + (b[1] - a[1]) * ((lx - a[0]) / (b[0] - a[0] || 1)); }
  return pts[pts.length - 1][1];
}
export const groundSlopeAt = (x, h = 6) => (groundYAt(x + h) - groundYAt(x - h)) / (2 * h);
export const waterDepthAt = (x, seaY) => groundYAt(x) - seaY; // positive below the surface
export const isBoatWater = (x, seaY) => waterDepthAt(x, seaY) > PHYSICS.shallowDepth;
export const modeAt = (x, seaY) => isBoatWater(x, seaY) ? 'boat' : 'walk';
export const isShallowWater = (x, seaY) => { const d = waterDepthAt(x, seaY); return d > 0 && d <= PHYSICS.shallowDepth; };
// Gentle shore ramps (rise/run <= 2.25) pass; steep reef walls stop walkers.
export const canWalkStep = (fromX, toX) => { const dx = Math.abs(toX - fromX); return dx < 1e-9 || groundYAt(fromX) - groundYAt(toX) <= PHYSICS.maxWalkSlope * dx + .05; };
export const isSteepWallAt = (x, h = 8) => Math.abs(groundSlopeAt(x, h)) > PHYSICS.maxWalkSlope + .2;
