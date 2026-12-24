// 36 species (4 per region): habitat, tide/time windows, world positions and lore.
import { REGIONS } from './regions.js';
import { groundYAt, waterDepthAt } from './terrain.js';
import { tideSeaY } from './tides.js';
import { isNight } from './daynight.js';
import { PHYSICS } from './config.js';
import { pad2 } from './random.js';

// anchor: sea = seaY+dy, ground = groundYAt(x)+dy, air = min(seaY, ground)+dy
const SPECS = [
  [['Gilded Koi', 'fish', 'high', 'day', 'sea', 480, 60, 'Coins of scale along the flooded arcades.'], ['Bell Jelly', 'jelly', 'high', 'night', 'sea', 620, 86, 'Rings the drowned belfry with soft sparks.'], ['Quay Crab', 'crab', 'low', 'any', 'ground', 1090, -14, 'Scuttles over ballast when the water lets go.'], ['Canvasback Gull', 'bird', 'any', 'day', 'air', 1320, -72, 'Nests in belfry windows and steals buttons.']],
  [['Lampfin Angler', 'fish', 'high', 'day', 'sea', 450, 62, 'Carries a tiny amber lantern to read the reef.'], ['Candle Jelly', 'jelly', 'high', 'night', 'sea', 740, 66, 'Glows over the drowned reef like a row of lamps.'], ['Reef Lantern Crab', 'crab', 'low', 'any', 'ground', 290, -14, 'Phosphor-rimmed crab that walks the ebb line.'], ['Wickwing Tern', 'bird', 'any', 'day', 'air', 1350, -70, 'Draws glittering lines with its wingtips.']],
  [['Inkfin Cod', 'fish', 'high', 'any', 'sea', 700, 74, 'Leaves neat black trails between temple columns.'], ['Vellum Eel', 'eel', 'high', 'night', 'sea', 830, 58, 'Its ribbon glows with old marginalia.'], ['Pagepool Crab', 'crab', 'low', 'day', 'ground', 690, -14, 'Hides between flagstones when the archive dries.'], ['Archive Moth', 'moth', 'any', 'night', 'air', 1250, -70, 'Dust on its wings is powdered drowned ink.']],
  [['Choir Pipefish', 'fish', 'high', 'day', 'sea', 470, 62, 'Hums a fifth above the coral organ.'], ['Hymnal Jelly', 'jelly', 'high', 'night', 'sea', 780, 64, 'Pulses in seven beats, one for each tide.'], ['Coral Fiddler Crab', 'crab', 'low', 'any', 'ground', 560, -14, 'Raps the exposed coral pipes with one claw.'], ['Chorister Moth', 'moth', 'any', 'night', 'air', 1370, -66, 'Rose-gold wings that flutter with the ebb.']],
  [['Bellows Ray', 'ray', 'high', 'day', 'sea', 450, 78, 'Glides beneath the spire like a bronze cloud.'], ['Vesper Jelly', 'jelly', 'high', 'night', 'sea', 730, 66, 'Tolls softly above the drowned reef.'], ['Ropespring Crab', 'crab', 'low', 'any', 'ground', 1080, -14, 'Waves from the ramp like a stranded bell rope.'], ['Tower Swift', 'bird', 'any', 'day', 'air', 1340, -78, 'Cries the hour before the bell does.']],
  [['Glasswing Ray', 'ray', 'high', 'day', 'sea', 430, 72, 'Throws rainbows across the causeway arches.'], ['Prism Jelly', 'jelly', 'high', 'night', 'sea', 800, 68, 'Splits moonlight into wandering colours.'], ['Causeway Crab', 'crab', 'low', 'any', 'ground', 1060, -14, 'Taps the ballast stones like a stonecutter.'], ['Shardwing Gull', 'bird', 'any', 'day', 'air', 1375, -70, 'Lines its nest with stolen glass glints.']],
  [['Brine Lanternfish', 'fish', 'high', 'night', 'sea', 550, 62, 'Schools through the trench like blue lamps.'], ['Fallcrest Ray', 'ray', 'high', 'day', 'sea', 940, 58, 'Rides the brinefall and leaps the ridge.'], ['Sump Crab', 'crab', 'low', 'day', 'ground', 470, -14, 'Seen only when the lowest ebb bares the trench.'], ['Trench Glowmoth', 'moth', 'any', 'night', 'air', 1384, -66, 'Glows sea-blue beside the guide posts.']],
  [['Moonwell Medusa', 'jelly', 'any', 'night', 'sea', 1000, 52, 'Pulses silver in the low basin pools.'], ['Terraced Pool Koi', 'fish', 'high', 'day', 'sea', 420, 52, 'Climbs from pool to pool when the sea rises.'], ['Wellkeeper Firefly', 'firefly', 'low', 'night', 'air', 660, -70, 'Carries moonwell light along the terrace.'], ['Poolstep Crab', 'crab', 'low', 'day', 'ground', 900, -14, 'Walks the wet rims of the wells, clicking.']],
  [['Beacon Ray', 'ray', 'high', 'day', 'sea', 1080, 76, 'Crosses the lighthouse beam like a signal.'], ['Horizon Jelly', 'jelly', 'high', 'night', 'sea', 720, 62, 'A tiny green moon over the drowned ridge.'], ['Cliffside Crab', 'crab', 'low', 'any', 'ground', 1310, -14, 'Shuffles along the lighthouse path after ebb.'], ['Apex Albatross', 'bird', 'any', 'day', 'air', 1330, -86, 'Rides the lighthouse beam for miles.']],
];

export const SPECIES = [], SPECIES_BY_REGION = [];
for (let r = 0; r < REGIONS.length; r++) {
  const list = [];
  SPECS[r].forEach(([name, kind, tide, time, anchor, dx, dy, lore], i) => {
    list.push({ id: `r${r}-sp${pad2(i + 1)}`, index: i, region: r, name, kind, tide, time, anchor, dx, x: REGIONS[r].x0 + dx, dy, lore });
  });
  SPECIES_BY_REGION.push(list); SPECIES.push(...list);
}

export function speciesY(sp, seaY) { return sp.anchor === 'sea' ? seaY + sp.dy : sp.anchor === 'ground' ? groundYAt(sp.x) + sp.dy : Math.min(seaY, groundYAt(sp.x)) + sp.dy; }
export function speciesVisible(sp, tide, hours) {
  if (!(sp.tide === 'any' || (sp.tide === 'low' ? tide <= 2 : tide >= 4))) return false;
  const night = typeof hours === 'number' ? isNight(hours) : hours;
  if (!(sp.time === 'any' || (sp.time === 'night' ? night : !night))) return false;
  const seaY = tideSeaY(tide), depth = waterDepthAt(sp.x, seaY);
  return sp.anchor === 'sea' ? depth >= 24 : sp.anchor === 'ground' ? depth <= PHYSICS.shallowDepth + 2 : true;
}

