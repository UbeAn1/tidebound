// 60 tide tasks (7 in regions 0-5, 6 in regions 6-8): live-evaluated from collected shrines, species, relics, NPCs and voyages.
import { REGIONS } from './regions.js';
import { NPCS_BY_REGION, npcById } from './npcs.js';
import { SHRINES_BY_REGION } from './shrines.js';
import { SPECIES_BY_REGION } from './species.js';
import { pad2 } from './random.js';

// per region rows: [title, giver 'a'|'b', kind, target, extra npc 'a'|'b']
const ROWS = [
  [['Odo\'s Toll', 'a', 'npc', 1, 'b'], ['Miren\'s Ledger', 'b', 'npc', 1, 'a'], ['Relic of the Drowned Belfry', 'a', 'landmark', 1], ['Sail the Flooded Arcade', 'b', 'sail', 1], ['Wake Three Waystones', 'a', 'shrines', 3], ['The Bazaar\'s Six Lanterns', 'b', 'shrines', 6], ['Bestiary of the Arcade', 'a', 'species', 3]],
  [['Sable\'s Signal', 'b', 'npc', 1, 'a'], ['Wen\'s Watch', 'a', 'npc', 1, 'b'], ['Lamp of the Reef', 'a', 'landmark', 1], ['Row the Lantern Channel', 'b', 'sail', 1], ['Light Three Reef Shrines', 'a', 'shrines', 3], ['Six Beacons Ablaze', 'b', 'shrines', 6], ['Reef Fauna Survey', 'a', 'species', 3]],
  [['Archivist\'s Errand', 'b', 'npc', 1, 'a'], ['Nema\'s Tidegate Note', 'a', 'npc', 1, 'b'], ['Seal of the Tidegate', 'a', 'landmark', 1], ['Sail Over the Archive', 'b', 'sail', 1], ['Four Archive Shrines', 'a', 'shrines', 4], ['Nine Sunken Niches', 'b', 'shrines', 9], ['Catalog the Sunken Species', 'a', 'species', 4]],
  [['Ysolde\'s Invitation', 'b', 'npc', 1, 'a'], ['Hollis\'s Tuning Fork', 'a', 'npc', 1, 'b'], ['Choir Pipe Relic', 'a', 'landmark', 1], ['Flood the Coral Nave', 'b', 'sail', 1], ['Three Coral Shrines', 'a', 'shrines', 3], ['Seven Choir Stones', 'b', 'shrines', 7], ['Listen for Four Species', 'a', 'species', 4]],
  [['Ansel\'s Bell', 'b', 'npc', 1, 'a'], ['Tamsin\'s Rope', 'a', 'npc', 1, 'b'], ['Relic of Bellwether', 'a', 'landmark', 1], ['Row Beneath the Spire', 'b', 'sail', 1], ['Four Spire Shrines', 'a', 'shrines', 4], ['Eight Bells of the Spire', 'b', 'shrines', 8], ['Spire Wildlife Log', 'a', 'species', 3]],
  [['Orin\'s Glass', 'b', 'npc', 1, 'a'], ['Mira\'s Map', 'a', 'npc', 1, 'b'], ['The Glass Keystone', 'a', 'landmark', 1], ['Sail the Causeway Arches', 'b', 'sail', 1], ['Three Causeway Shrines', 'a', 'shrines', 3], ['Six Glass Waystones', 'b', 'shrines', 6], ['Glasswing Survey', 'a', 'species', 3]],
  [['Kael\'s Descent', 'b', 'npc', 1, 'a'], ['Tull\'s Trench Lore', 'a', 'npc', 1, 'b'], ['The Brine Pearl', 'a', 'landmark', 1], ['Row the Brinefall Deep', 'b', 'sail', 1], ['Three Trench Shrines', 'a', 'shrines', 3], ['Four Deep Species', 'b', 'species', 4]],
  [['Sera\'s Reflection', 'b', 'npc', 1, 'a'], ['Ivo\'s Lantern', 'a', 'npc', 1, 'b'], ['The Moonwell Mirror', 'a', 'landmark', 1], ['Glide Across the Wells', 'b', 'sail', 1], ['Three Terrace Shrines', 'a', 'shrines', 3], ['Three Night Species', 'b', 'species', 3]],
  [['Anouk\'s Light', 'b', 'npc', 1, 'a'], ['Wren\'s Horizon', 'a', 'npc', 1, 'b'], ['The Apex Lens', 'a', 'landmark', 1], ['Sail Below the Light', 'b', 'sail', 1], ['Four Apex Shrines', 'a', 'shrines', 4], ['Four Apex Species', 'b', 'species', 4]],
];

export const QUESTS = [], QUESTS_BY_REGION = [];
let n = 0;
for (let r = 0; r < REGIONS.length; r++) {
  const list = ROWS[r].map(([title, g, kind, target, extra]) => {
    n++;
    const giver = NPCS_BY_REGION[r][g === 'a' ? 0 : 1].id, ref = kind === 'npc' ? NPCS_BY_REGION[r][extra === 'a' ? 0 : 1].id : null;
    const objective = kind === 'npc' ? `Speak with ${npcById(ref).name}` : kind === 'landmark' ? `Claim the relic of ${REGIONS[r].landmark.name}` : kind === 'sail' ? `Sail in ${REGIONS[r].name} at tide 4 or higher` : kind === 'shrines' ? `Light ${target} shrine${target > 1 ? 's' : ''} in ${REGIONS[r].name}` : `Record ${target} species in ${REGIONS[r].name}`;
    return { id: `q${pad2(n)}`, number: n, region: r, giver, title, kind, target, ref, objective };
  });
  QUESTS_BY_REGION.push(list); QUESTS.push(...list);
}
if (QUESTS.length !== 60) throw new Error('sixty quests required');

function count(set, byRegion, r) { let k = 0; if (set) for (const it of byRegion[r]) if (set.has(it.id)) k++; return k; }
export function questProgress(q, s) {
  const r = q.region;
  if (q.kind === 'npc') return { current: s.npcsMet?.has(q.ref) ? 1 : 0, target: q.target };
  if (q.kind === 'landmark') return { current: s.relics?.has(r) ? 1 : 0, target: q.target };
  if (q.kind === 'sail') return { current: s.sailedRegions?.has(r) ? 1 : 0, target: q.target };
  return { current: count(q.kind === 'shrines' ? s.shrines : s.species, q.kind === 'shrines' ? SHRINES_BY_REGION : SPECIES_BY_REGION, r), target: q.target };
}
export function evaluateQuest(q, s) { const p = questProgress(q, s); return { done: p.current >= p.target, current: Math.min(p.current, p.target), target: p.target }; }
