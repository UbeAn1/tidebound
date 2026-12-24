// Shared dimensions, physics, scale strings, UI hit boxes and the art palette.
export const VIEW_W = 1280, VIEW_H = 720, WORLD_W = 12600, WORLD_H = 1500, REGION_W = 1400, REGION_COUNT = 9, TIDE_COUNT = 7;
export const SHRINES_PER_REGION = 16, SPECIES_PER_REGION = 4, NPCS_PER_REGION = 2;
export const SHRINE_TOTAL = 144, SPECIES_TOTAL = 36, NPC_TOTAL = 18, QUEST_TOTAL = 60;
export const SCALE_LINE = '9 REGIONS · 7 TIDES · 144 SHRINES · 36 SPECIES · 60 QUESTS';
export const SCALE_COUNTS = { regions: 9, tides: 7, shrines: 144, species: 36, quests: 60, npcs: 18, relics: 9 };
export const PHYSICS = { walkSpeed: 188, boatSpeed: 238, walkAccel: 1500, boatAccel: 950, friction: 1250, jumpSpeed: 440, gravity: 1280, shallowDepth: 34, maxWalkSlope: 2.25, stepX: 4 };
export const TIDE_EASE = 1.35, WAIT_MULTIPLIER = 25, DAY_LENGTH = 300, START_CLOCK_HOURS = 9 + 20 / 60, START_TIME_SEC = (START_CLOCK_HOURS / 24) * DAY_LENGTH;
export const FONT_TITLE = "Georgia, 'Times New Roman', serif", FONT_UI = "'Segoe UI', Arial, sans-serif";
export const COLORS = { ink: '#08141f', moon: '#f6ecd2', brass: '#d9a441', brassLight: '#f6d68a', brassDark: '#8b5f25', cyanSoft: '#a8f4ea', coral: '#c65e45' };
export const REGION_SHORT = ['BAZAAR', 'LANTERN REEF', 'ARCHIVE', 'CORAL CHOIR', 'BELLWETHER', 'GLASS CAUSEWAY', 'BRINEFALL', 'MOONWELL', 'APEX LIGHTHOUSE'];
export const CODEX_LAYOUT = { x: 872, y: 310, w: 396, h: 374, regionH: 150, rowH: 31, headerH: 22 };
export const TAB_PANEL = { x: 16, y: 122, w: 296, h: 158 };
export const UI_HIT = { atlasClose: { x: 1122, y: 40, w: 92, h: 28 }, codexClose: { x: 1234, y: 318, w: 24, h: 24 }, pauseResume: { x: 548, y: 470, w: 184, h: 40 }, titleStart: { x: 430, y: 600, w: 420, h: 58 } };
export const hitBox = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
