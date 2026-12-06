// Every tuning number, colour and layout constant in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule depends on the
// screen size. All art is drawn in code: no image files, no network request.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Layout bands, in logical pixels. */
export const LAYOUT = {
  topBar: 64,
  sceneTop: 64,
  sceneBottom: 556,
  groundY: 512,
  dialogueTop: 556,
  dialogueBottom: 640,
  inventoryTop: 640,
  inventoryBottom: 720,
  inventorySlots: 6,
  slotSize: 64,
  slotGap: 10,
};

export const RANI = {
  width: 46,
  height: 118,
  walkSpeed: 260,
};

export const PALETTE = {
  nightSkyTop: '#1a1440',
  nightSkyBottom: '#4a2b5e',
  dawnSkyTop: '#ff9d6b',
  dawnSkyBottom: '#ffd9a0',
  ground: '#3a2a22',
  groundLight: '#57402f',
  panel: '#241a2e',
  panelEdge: '#6b4a7a',
  gold: '#f2c94c',
  goldDim: '#b98f2e',
  text: '#fdf6e3',
  muted: '#c9b8a3',
  dialogueBg: '#1d1426',
  dialogueEdge: '#8a5f9e',
  inventoryBg: '#171022',
  slotBg: '#2a1e38',
  slotEdge: '#5c4470',
  selected: '#f2c94c',
  hotspot: '#ffd94d',
  danger: '#e5534b',
  success: '#7ddc8a',
  lantern: '#ff9d3c',
  teal: '#3fc1b0',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'warung-kopi-missing-recipe.best';

/** Points for each solved puzzle step. */
export const PUZZLE_POINTS = 100;
/** Points for the optional pisang-goreng side ending. */
export const SIDE_POINTS = 50;
