// 144 tide-shrines (16 per region) on reachable ground; each lit shrine becomes a respawn anchor.
import { REGIONS } from './regions.js';
import { groundYAt } from './terrain.js';
import { SHRINES_PER_REGION } from './config.js';
import { pad2 } from './random.js';

const EP = ['Drowned Bell', 'Salt Lantern', 'Tide Clock', 'Coral Font', 'Moon Gate', 'Brine Cup', 'Kelp Crown', 'Harbor Eye', 'Anchor Stone', 'Gull Perch', 'Pearl Niche', 'Storm Glass', 'Reed Altar', 'Copper Wheel', 'Ebb Marker', 'Flood Seal'];
const PRE = ['Bazaar', 'Reef', 'Archive', 'Choir', 'Spire', 'Causeway', 'Trench', 'Moonwell', 'Apex'];
// Explicit local x offsets for the 16 shrines of each region (plateaus, gentle ramps, basin flats, terraces).
const OFFS = [
  [40, 110, 190, 260, 350, 430, 500, 560, 630, 700, 1060, 1100, 1160, 1230, 1300, 1370],
  [35, 95, 160, 230, 300, 360, 410, 470, 510, 1050, 1100, 1160, 1220, 1280, 1335, 1385],
  [30, 110, 200, 300, 380, 470, 560, 650, 730, 810, 890, 960, 1040, 1120, 1230, 1340],
  [30, 80, 140, 210, 290, 360, 430, 490, 550, 600, 1000, 1060, 1120, 1200, 1300, 1375],
  [30, 80, 140, 210, 280, 340, 390, 490, 940, 1000, 1060, 1120, 1200, 1310, 1340, 1380],
  [30, 85, 150, 220, 290, 350, 410, 460, 495, 1010, 1070, 1140, 1210, 1280, 1340, 1385],
  [30, 85, 150, 220, 300, 360, 400, 450, 500, 560, 620, 690, 740, 1130, 1260, 1378],
  [30, 90, 150, 220, 300, 380, 460, 540, 600, 660, 720, 780, 830, 940, 1150, 1360],
  [30, 85, 150, 210, 270, 330, 380, 430, 470, 920, 960, 1010, 1080, 1160, 1270, 1370],
];
export const SHRINES = [], SHRINES_BY_REGION = [];
for (let r = 0; r < REGIONS.length; r++) {
  const list = OFFS[r].map((dx, i) => { const x = REGIONS[r].x0 + dx; return { id: `r${r}-s${pad2(i + 1)}`, index: i, region: r, x, y: groundYAt(x), name: `${PRE[r]} ${EP[i]}`, epithet: EP[i] }; });
  SHRINES_BY_REGION.push(list); SHRINES.push(...list);
}

