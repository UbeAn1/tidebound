// Nine regions: cross-section terrain profiles, landmarks, themes and lore. Region width = 1400 px.
import { REGION_W, REGION_COUNT } from './config.js';

// [id, name, short, biome, epigraph, earth, deep, accent, glow, water, landmark kind, landmark name, x offset, relic, relic lore, terrain control points]
const R = [
  ['bazaar', 'The Drowned Bazaar', 'BAZAAR', 'Half-sunken city', 'Bells under brine, lanterns above.', '#c9a06b', '#6b4637', '#c65e45', '#ffd27a', '#1a7f8e', 'bazaar', 'The Drowned Belfry', 560, 'Bell of the First Quay', 'The belfry rings once for every returning tide.', [[0, 470], [150, 470], [420, 1020], [720, 1020], [840, 700], [1040, 690], [1160, 470], [1400, 470]]],
  ['lantern', 'Lantern Reef', 'LANTERN REEF', 'Beacon reef', 'A stair of lamps over a steep reef.', '#c8a873', '#5d4b46', '#e0a040', '#ffd67a', '#1d7e8c', 'lantern', 'Lantern Reef Spine', 445, 'Lamp of the Reef', 'Seven humours of oil keep the lamps lit through any flood.', [[0, 470], [110, 470], [370, 1010], [520, 1010], [640, 660], [820, 640], [920, 1005], [1040, 1005], [1300, 470], [1400, 470]]],
  ['archive', 'The Sunken Archive', 'ARCHIVE', 'Colonnaded library', 'Every book here was written in water.', '#d1b382', '#6b5748', '#b8c9c2', '#7ff0e6', '#1b7f92', 'archive', 'The Tidegate Archive', 800, 'Tidegate Seal', 'Its bronze doors answer only to the moon, never to a key.', [[0, 470], [100, 470], [360, 1010], [540, 1024], [940, 1024], [1200, 470], [1400, 470]]],
  ['choir', 'Coral Choir', 'CORAL CHOIR', 'Living coral cathedral', 'The reef sings when the water leaves it.', '#c79a78', '#6d4038', '#d96a52', '#ff9e8a', '#1c7c88', 'choir', 'The Coral Organ', 450, 'Choir Pipe', 'Cut from one living pipe; it hums when the tide turns.', [[0, 470], [110, 470], [360, 1000], [500, 1020], [620, 1020], [720, 690], [880, 670], [980, 1005], [1080, 1005], [1340, 470], [1400, 470]]],
  ['bellwether', 'Bellwether Spire', 'BELLWETHER', 'Sea-stack belfry', 'One bell, one reef, one weather.', '#b8a07d', '#584a40', '#c98a3c', '#ffd68a', '#1b7888', 'spire', 'Bellwether Spire', 450, 'Wether Bell', 'Its clapper is a salvaged ship weight; its rope is older.', [[0, 470], [100, 470], [350, 1000], [500, 1010], [620, 660], [820, 660], [920, 1010], [1020, 1010], [1280, 470], [1400, 470]]],
  ['causeway', 'The Glass Causeway', 'GLASS CAUSEWAY', 'Flooded glass arches', 'Walk it at ebb, sail it at flood.', '#b7b39c', '#4f6468', '#7fd8d8', '#c8fff4', '#1e8c98', 'causeway', 'The Glass Causeway', 430, 'Glass Keystone', 'The keystone throws the sun into seven coloured tides.', [[0, 470], [100, 470], [350, 1000], [500, 1010], [620, 690], [740, 660], [920, 660], [1000, 1005], [1100, 1005], [1360, 470], [1400, 470]]],
  ['brinefall', 'Brinefall Trench', 'BRINEFALL', 'Deep salt ravine', 'Only the lowest sea lets you in.', '#9d9584', '#3e4650', '#5ab8c4', '#8ff4ff', '#16727f', 'trench', 'Brinefall Maw', 560, 'Brine Pearl', 'A pearl grown in falling salt water, cold as a drowned bell.', [[0, 470], [110, 470], [360, 1000], [430, 1052], [660, 1054], [760, 1000], [850, 650], [1030, 650], [1110, 1000], [1370, 470], [1400, 470]]],
  ['moonwell', 'Moonwell Terrace', 'MOONWELL', 'Lunar terrace pools', 'The moon keeps its mirrors here.', '#a9a48c', '#3e4958', '#9fb6ff', '#b8e4ff', '#1c6e90', 'moonwell', 'The Moonwell Terrace', 690, 'Moonwell Mirror', 'It shows the tide that is coming, not the face that looks in.', [[0, 470], [90, 470], [260, 640], [500, 640], [580, 760], [760, 760], [840, 900], [960, 900], [1060, 1000], [1320, 470], [1400, 470]]],
  ['apex', 'The Apex Lighthouse', 'APEX LIGHTHOUSE', 'Cliff-top beacon', 'Every road of water ends in its beam.', '#c2a679', '#5a4a44', '#d96b4f', '#ffe39a', '#1c7a8c', 'lighthouse', 'The Apex Lighthouse', 1310, 'Apex Lens', 'Ground from storm-glass; it can wake sleepers two regions away.', [[0, 470], [100, 470], [340, 1000], [480, 1005], [600, 680], [800, 660], [900, 1000], [1000, 1000], [1260, 470], [1400, 470]]],
];

export const REGIONS = R.map((a, index) => {
  const x0 = index * REGION_W;
  return {
    index, id: a[0], name: a[1], short: a[2], biome: a[3], epigraph: a[4], x0, x1: x0 + REGION_W, width: REGION_W, terrain: a[15],
    theme: { earth: a[5], deep: a[6], accent: a[7], glow: a[8], water: a[9] },
    landmark: { id: `r${index}-landmark`, region: index, kind: a[10], name: a[11], x: x0 + a[12], relic: a[13], lore: a[14] },
  };
});
if (REGIONS.length !== REGION_COUNT) throw new Error('nine regions required');
