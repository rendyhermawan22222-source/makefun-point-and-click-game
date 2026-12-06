// The story content of Warung Kopi: The Missing Recipe — every item, scene, hotspot and
// line of dialogue. The puzzle logic lives in state.js; this file only describes the world,
// so the writing can be read (and edited) on its own.
//
// The chain (7 steps, one inventory milestone each):
//   1. talk to Pak Darman ......... he gives you a Banana
//   2. give the Banana to Kiki .... the macaque drops a Brass Key
//   3. unlock the Recipe Chest .... Recipe Half A (+ a note: the other half is at the harbour)
//   4. talk to Ibu Sari .......... she gives you Chilli Paste
//   5. give Chilli Paste to the old fisherman ... he lends you his Fishing Net
//   6. cast the Net at the glinting water .......... Recipe Half B
//   7. combine the two halves .... the Whole Recipe — cook it on the stove before dawn

export const GAME_TITLE = 'WARUNG KOPI';
export const GAME_SUBTITLE = 'The Missing Recipe';
export const GAME_TAGLINE = '3 scenes · 13 hotspots · 7 puzzles · 2 endings';

export const ITEMS = {
  banana: { id: 'banana', name: 'Banana', desc: 'A fat pisang raja. Kiki the macaque is watching it.' },
  key: { id: 'key', name: 'Brass Key', desc: 'Warm brass, stamped with a coffee bean. It fits the recipe chest.' },
  chilli: { id: 'chilli', name: 'Chilli Paste', desc: 'Ibu Sari\u2019s sambal, hot enough to wake the dead — or a fisherman.' },
  net: { id: 'net', name: 'Fishing Net', desc: 'Pak Tua\u2019s net, mended a hundred times. It can scoop anything.' },
  halfA: { id: 'halfA', name: 'Recipe Half A', desc: 'Torn paper: "\u2026simmer the broth with galangal, lemongrass\u2026"' },
  halfB: { id: 'halfB', name: 'Recipe Half B', desc: 'Torn paper, damp: "\u2026and finish with fried shallots at dawn.\u2026"' },
  recipe: { id: 'recipe', name: 'Whole Recipe', desc: 'Soto Ayam Warung Kopi — the complete recipe, at last.' },
};

/** The seven inventory milestones, in chain order; progress is flags earned / 7. */
export const MILESTONES = ['banana', 'key', 'halfA', 'chilli', 'net', 'halfB', 'recipe'];

export const SCENES = {
  market: { id: 'market', name: 'Pasar Malam', english: 'Night Market' },
  harbour: { id: 'harbour', name: 'Pelabuhan Tua', english: 'Old Harbour' },
  kitchen: { id: 'kitchen', name: 'Warung Kopi', english: 'The Kitchen' },
};

/**
 * Hotspots. x/y are canvas coordinates; r is the click radius. `action` is the verb state.js
 * runs when Rani reaches the spot; `look` is the examine line (right-click, or the Hint key).
 * Exits change scene; everything else is a puzzle beat or a look.
 */
export const HOTSPOTS = [
  // ---- Night Market ----
  { id: 'darman', scene: 'market', x: 305, y: 448, r: 62, label: 'Pak Darman', action: 'talk-darman',
    look: 'Pak Darman, the warung\u2019s old cook, wrings his apron. His moustache droops like wet noodles.' },
  { id: 'kiki', scene: 'market', x: 1085, y: 185, r: 58, label: 'Kiki the Macaque', action: 'monkey',
    look: 'Kiki the macaque perches in the rambutan tree, tail curled around a branch, eyes fixed on anything yellow.' },
  { id: 'stall', scene: 'market', x: 625, y: 430, r: 78, label: 'Satay Stall', action: 'stall',
    look: 'Ibu Sari\u2019s satay stall: smoke, peanut sauce, and a row of skewers turning gold over charcoal.' },
  { id: 'chest', scene: 'market', x: 885, y: 478, r: 56, label: 'Recipe Chest', action: 'chest',
    look: 'A brass-bound chest under the stall, locked tight. The warung\u2019s recipes sleep inside.' },
  { id: 'lantern', scene: 'market', x: 120, y: 372, r: 48, label: 'Lantern Post', action: 'lantern',
    look: 'Paper lanterns hum with moths. Somewhere in the dark, a gamelan rehearses the same four notes.' },
  { id: 'exit-harbour', scene: 'market', x: 1242, y: 300, r: 46, label: 'To the Harbour →', action: 'exit-harbour',
    look: 'A hand-painted sign: "Pelabuhan — the tide keeps what it takes."' },
  { id: 'exit-kitchen', scene: 'market', x: 38, y: 300, r: 46, label: '← To the Warung', action: 'exit-kitchen',
    look: 'A hand-painted sign: "Warung Kopi — the stove is still warm."' },
  // ---- Old Harbour ----
  { id: 'fisherman', scene: 'harbour', x: 325, y: 452, r: 62, label: 'Pak Tua', action: 'fisherman',
    look: 'Pak Tua, the old fisherman, mends his net by lamplight. His noodles sit cold beside him.' },
  { id: 'water', scene: 'harbour', x: 770, y: 478, r: 60, label: 'Glinting Water', action: 'water',
    look: 'Something pale glints under the pier, caught between the pilings. The tide tugs at it.' },
  { id: 'boat', scene: 'harbour', x: 985, y: 400, r: 62, label: 'Old Boat', action: 'boat',
    look: 'The boat "Srikandi" rests on the mud, her paint peeling like old pastry. She has seen a hundred dawns.' },
  { id: 'lighthouse', scene: 'harbour', x: 1130, y: 215, r: 55, label: 'Lighthouse', action: 'lighthouse',
    look: 'The lighthouse blinks slow and patient, counting the hours until dawn. Four left. Maybe three.' },
  { id: 'exit-market', scene: 'harbour', x: 38, y: 300, r: 46, label: '← To the Market', action: 'exit-market',
    look: 'A hand-painted sign: "Pasar Malam — follow the smell of satay."' },
  // ---- Warung Kitchen ----
  { id: 'stove', scene: 'kitchen', x: 645, y: 442, r: 74, label: 'The Stove', action: 'stove',
    look: 'The warung\u2019s great stove, blackened by a thousand broths. It waits for the one recipe that matters.' },
  { id: 'board', scene: 'kitchen', x: 255, y: 290, r: 58, label: 'Recipe Board', action: 'board',
    look: 'A chalk board of today\u2019s menu. Every line is crossed out except one: "SOTO AYAM — recipe MISSING."' },
  { id: 'shelf', scene: 'kitchen', x: 1020, y: 290, r: 58, label: 'Spice Shelf', action: 'shelf',
    look: 'Jars of turmeric, galangal, candlenut and dried chillies, labelled in grandmother\u2019s handwriting.' },
  { id: 'window', scene: 'kitchen', x: 1150, y: 215, r: 52, label: 'Dawn Window', action: 'window',
    look: 'Through the window the sky is still indigo — but the east is starting to bruise pink. Hurry.' },
  { id: 'exit-market2', scene: 'kitchen', x: 38, y: 300, r: 46, label: '← To the Market', action: 'exit-market',
    look: 'A hand-painted sign: "Pasar Malam — follow the smell of satay."' },
];

/** Dialogue lines: { who, text }. state.js picks which script to play. */
export const DIALOGUE = {
  intro: [
    { who: 'Rani', text: 'Dawn is coming, and the recipe is gone. If the warung has no soto ayam by sunrise, grandmother\u2019s stall is finished.' },
    { who: 'Rani', text: 'Pak Darman saw who took it. Start with him — and click the glowing spots to look around.' },
  ],
  darmanFirst: [
    { who: 'Pak Darman', text: 'Rani! Thank the gods. Kiki the macaque snatched the recipe page right off my board and ran for the harbour!' },
    { who: 'Pak Darman', text: 'She dropped half of it in the chest under my stall — but the chest is locked, and the key is up in her tree.' },
    { who: 'Pak Darman', text: 'Here — take this banana. Monkeys never say no to pisang raja. Now go!' },
    { who: 'Rani', text: '(Got the Banana! Feed it to Kiki in the rambutan tree.)' },
  ],
  darmanAfter: [
    { who: 'Pak Darman', text: 'Kiki still has that key, Rani. A banana is the only language she speaks.' },
  ],
  darmanDone: [
    { who: 'Pak Darman', text: 'You got the key! Open the chest, child — half the recipe is inside, the other half went to the harbour.' },
    { who: 'Pak Darman', text: 'And if Ibu Sari offers you her sambal, take it. The harbour folk trade in favours, not coins.' },
  ],
  monkeyHungry: [
    { who: 'Kiki', text: 'Kiki chatters and points at her own belly, then at the banana, then at the brass key in her paw.' },
    { who: 'Rani', text: '(She wants the banana. Select it in the inventory, then click her.)' },
  ],
  monkeyFed: [
    { who: 'Kiki', text: 'Kiki snatches the banana, peels it in one pull, and tosses the Brass Key down at your feet. Fair trade!' },
    { who: 'Rani', text: '(Got the Brass Key! It fits the recipe chest under the stall.)' },
  ],
  chestLocked: [
    { who: 'Rani', text: 'Locked tight. The keyhole is shaped like a coffee bean — the key must be brass.' },
  ],
  chestOpen: [
    { who: 'Rani', text: 'The key turns! Inside: Recipe Half A — and a note in grandmother\u2019s hand: "the tide took the rest."' },
    { who: 'Rani', text: '(Got Recipe Half A! The other half is at the Old Harbour. Ibu Sari may know the way.)' },
  ],
  stallFirst: [
    { who: 'Ibu Sari', text: 'Rani, sayang! Your grandmother\u2019s recipe, stolen? The harbour tide took the other half, they say.' },
    { who: 'Ibu Sari', text: 'Take my sambal. Old Pak Tua at the harbour loves his noodles hot — hot enough to trade his net for.' },
    { who: 'Rani', text: '(Got the Chilli Paste! Pak Tua the fisherman is waiting at the Old Harbour.)' },
  ],
  stallAfter: [
    { who: 'Ibu Sari', text: 'The harbour, Rani. Pak Tua, his noodles, my sambal. Go on — the satay will keep.' },
  ],
  lantern: [
    { who: 'Rani', text: 'The lanterns sway. Somewhere a gamelan rehearses the same four notes, over and over, like a clue.' },
  ],
  fishermanFirst: [
    { who: 'Pak Tua', text: 'My noodles are cold, my net is mended, and the tide keeps teasing me with something pale under the pier.' },
    { who: 'Pak Tua', text: 'You want my net? Then warm these noodles up. I\u2019d trade my best net for a spoonful of real sambal.' },
    { who: 'Rani', text: '(He wants Chilli Paste. Select it in the inventory, then click him.)' },
  ],
  fishermanFed: [
    { who: 'Pak Tua', text: 'HOOH! That sambal could wake the dead! Here — my net, mended a hundred times. Scoop what the tide is hiding.' },
    { who: 'Rani', text: '(Got the Fishing Net! Cast it at the glinting water under the pier.)' },
  ],
  waterNoNet: [
    { who: 'Rani', text: 'Something pale glints under the pier — paper, I think! But the water is too deep to reach by hand.' },
  ],
  waterNet: [
    { who: 'Rani', text: 'Got it! The net comes up dripping — Recipe Half B, soggy but readable: "...finish with fried shallots at dawn."' },
    { who: 'Rani', text: '(Got Recipe Half B! Combine the two halves in the inventory — click one half, then the other.)' },
  ],
  boat: [
    { who: 'Rani', text: '"Srikandi" — grandmother sailed her once, or so she claims, with a cargo of nothing but recipes.' },
  ],
  lighthouse: [
    { who: 'Rani', text: 'The lighthouse blinks. Four hours to dawn. Maybe three. The recipe cannot wait.' },
  ],
  board: [
    { who: 'Rani', text: 'The chalk board reads: "SOTO AYAM — recipe MISSING." Underneath, in small letters: "jangan menyerah."' },
  ],
  shelf: [
    { who: 'Rani', text: 'Turmeric, galangal, candlenut, dried chillies — every jar labelled in grandmother\u2019s hand. The recipe will tell me the rest.' },
  ],
  window: [
    { who: 'Rani', text: 'The east is bruising pink. Dawn is close. Whatever I am going to cook, I must cook it now.' },
  ],
  stoveNoRecipe: [
    { who: 'Rani', text: 'The stove is hot and waiting, but I have no whole recipe. Half a soto is no soto at all.' },
  ],
  stoveBanana: [
    { who: 'Rani', text: 'A quick detour: pisang goreng, crisp and golden, eaten standing up. The night forgives a hungry cook.' },
    { who: 'Rani', text: '(Side ending found: Pisang Goreng! The banana is still in your pocket — Kiki never knew.)' },
  ],
  combine: [
    { who: 'Rani', text: 'The two halves fit like they were never torn. Soto Ayam Warung Kopi — galangal, lemongrass, fried shallots at dawn.' },
    { who: 'Rani', text: '(Got the Whole Recipe! Cook it on the stove in the warung kitchen!)' },
  ],
  win: [
    { who: 'Rani', text: 'The broth sings. The shallots crisp. As the sun breaks over the harbour, the first bowl of soto ayam goes out — and the whole market smells like grandmother again.' },
    { who: 'Rani', text: 'The recipe is home. THE DAWN FEAST begins!' },
  ],
};

/** Generic wrong-use lines, keyed by item id, with a fallback. */
export const WRONG_USE = {
  banana: 'Rani pockets the banana again. Not here — Kiki the macaque is the one who wants it. (Or the stove, for a snack.)',
  key: 'The brass key does not fit here. It was made for one lock: the recipe chest.',
  chilli: 'Nobody here wants sambal. Old Pak Tua at the harbour, though — his noodles are cold.',
  net: 'The net needs open water. The glint under the harbour pier is the place.',
  halfA: 'Half a recipe cooks half a soup. Find the other half first.',
  halfB: 'Half a recipe cooks half a soup. The two halves belong together — combine them in the inventory.',
  recipe: 'The whole recipe belongs on the stove, in the warung kitchen.',
  fallback: 'That does nothing here. Try somewhere — or someone — else.',
};

/** Hints, in chain order: the first unmet milestone decides the hint. */
export const HINTS = [
  'Talk to Pak Darman at the market — he saw who took the recipe.',
  'Select the Banana in the inventory, then click Kiki in the rambutan tree.',
  'Use the Brass Key on the Recipe Chest under the stall.',
  'Talk to Ibu Sari at the satay stall — she has something for the harbour.',
  'Select the Chilli Paste, then click Pak Tua the fisherman at the harbour.',
  'Cast the Fishing Net at the glinting water under the pier.',
  'Click Recipe Half A, then Recipe Half B, in the inventory to combine them.',
  'Cook the Whole Recipe on the stove in the warung kitchen — before dawn!',
];
