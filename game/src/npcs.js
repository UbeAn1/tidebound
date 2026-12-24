// 18 tide-folk (2 per region) on dry plateaus above the highest flood.
import { REGIONS } from './regions.js';
import { groundYAt } from './terrain.js';

const N = [
  [['Miren Quay', 'Harbor Ledgerkeeper', 78, 0, 'The belfry opens only when the sea lets go.', 'Lower the moon or raise it to flood and row the arcades; both roads are honest.'], ['Odo Bell', 'Bell Ringer', 1320, 1, 'Hear that? The old bell is counting the water.', 'Light the waystones and the drowned bell will answer you.']],
  [['Sable Wick', 'Lampwright', 58, 2, 'I trim seven lamps for seven tides.', 'The reef ridge is too steep to climb; at high flood a boat slips over it.'], ['Wen Shoal', 'Reef Watcher', 1345, 3, 'The reef keeps its secrets at ebb tide.', 'At night watch for candle jelly: it glows like a lamp with a pulse.']],
  [['Archivist Lio', 'Keeper of the Archive', 50, 4, 'The archive has no roof, only a tide.', 'Read the shelves with your lamp, not your hands.'], ['Sister Nema', 'Tidegate Keeper', 1280, 5, 'The Tidegate opens for the moon, not for keys.', 'Lower the water and stand before it; the pagepool crab hides at flood.']],
  [['Cantor Ysolde', 'Coral Choir Cantor', 95, 0, 'The organ is alive: coral pipes, tidal breath.', 'At low water walk up and hear the bass notes hum.'], ['Hollis Reed', 'Coral Tuner', 1372, 2, 'When the choir floods, fish carry the tune.', 'Bring up the Choir Pipe relic and learn the seven-tide scale.']],
  [['Bellkeeper Ansel', 'Warden of the Spire', 52, 1, 'That sea stack rang hours before the map had regions.', 'Ridge walls are sheer; sail the high flood under the spire.'], ['Tamsin Rope', 'Rope Climber', 1340, 3, 'Some things you only see from a boat.', 'At ebb the basin shows a road of old ballast stones.']],
  [['Glasswright Orin', 'Glassblower', 48, 5, 'Each arch is a single pour of storm-glass.', 'At high flood the causeway is a nave for boats.'], ['Mira Chart', 'Cartographer', 1372, 4, 'I drew this coast for feet and for keels.', 'Look for glasswing rays at flood tide.']],
  [['Brine Diver Kael', 'Diver of the Brinefall', 55, 3, 'Only the lowest ebb bares the trench floor.', 'Set the moon to its lowest mark and climb down.'], ['Old Tull', 'Trench Guide', 1382, 0, 'The deep keeps its lanterns for the night.', 'The secret road runs under the waterfall; at any higher tide it is only water.']],
  [['Wellkeeper Sera', 'Keeper of the Moonwell', 45, 4, 'The terraces catch the moon in steps.', 'Fireflies wake when the low tide leaves the path open.'], ['Mothwarden Ivo', 'Warden of Night Moths', 1360, 2, 'Turn down your lantern and the dark will light you.', 'Record the moonwell medusa when night is deep.']],
  [['Lightkeeper Anouk', 'Keeper of the Apex', 60, 5, 'You crossed the whole atlas to reach my door.', 'From this cliff the beam sweeps every region.'], ['Wren Horizon', 'Horizon Watcher', 1365, 1, 'Here the sea fits in one hand.', 'Watch for the albatross riding the lighthouse beam.']],
];

export const NPCS = [], NPCS_BY_REGION = [];
for (let r = 0; r < REGIONS.length; r++) {
  const list = N[r].map(([name, role, dx, look, l1, l2], i) => ({ id: `r${r}${i ? 'b' : 'a'}`, index: i, region: r, name, role, x: REGIONS[r].x0 + dx, y: groundYAt(REGIONS[r].x0 + dx), look, lines: [l1, l2] }));
  NPCS_BY_REGION.push(list); NPCS.push(...list);
}
export function npcById(id) { const m = /^r(\d)([ab])$/.exec(id || ''); return m ? NPCS_BY_REGION[+m[1]]?.[m[2] === 'a' ? 0 : 1] ?? null : null; }
