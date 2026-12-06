// The game state and every puzzle rule: what happens when Rani reaches a hotspot, uses an
// item on it, or combines two items. Dialogue is a queue of lines; while it is open, clicks
// advance it instead of acting. NPCs remember what the player did (their lines change).

import { LAYOUT, PUZZLE_POINTS, SIDE_POINTS } from './config.js';
import { DIALOGUE, HINTS, HOTSPOTS, ITEMS, MILESTONES, WRONG_USE } from './data.js';

export function createGame() {
  return {
    scene: 'market',
    screen: 'title', // title | play | win
    rani: { x: 640, y: LAYOUT.groundY, facing: 1, walking: false, targetX: null, pending: null },
    inventory: [],
    selected: null, // id of the selected inventory item, or null
    flags: {
      banana: false, key: false, halfA: false, chilli: false, net: false, halfB: false, recipe: false,
      monkeyFed: false, chestOpen: false, fishermanFed: false, sideEnding: false, cooking: false,
      talkedDarman: false, talkedSari: false, talkedFisherman: false,
    },
    score: 0,
    clicks: 0,
    puzzlesSolved: 0,
    dialogue: [], // [{who, text}] waiting to be shown, first is current
    dialogueLine: null, // the line currently in the dialogue box
    hint: null,
    startedAt: 0,
    wonAt: 0,
    best: 0,
    muted: false,
  };
}

/** How many of the 7 milestones are earned. */
export function progress(game) {
  return MILESTONES.filter((id) => game.flags[id]).length;
}

export function hasItem(game, id) {
  return game.inventory.includes(id);
}

function giveItem(game, id) {
  if (hasItem(game, id)) return;
  game.inventory.push(id);
  game.flags[id] = true;
  game.score += PUZZLE_POINTS;
  game.puzzlesSolved += 1;
}

function takeItem(game, id) {
  game.inventory = game.inventory.filter((i) => i !== id);
  if (game.selected === id) game.selected = null;
}

function say(game, lines) {
  game.dialogue.push(...lines);
  advanceDialogue(game);
}

export function advanceDialogue(game) {
  game.dialogueLine = game.dialogue.shift() ?? null;
}

export function dialogueOpen(game) {
  return game.dialogueLine !== null;
}

export function nextHint(game) {
  const idx = MILESTONES.findIndex((id) => !game.flags[id]);
  return HINTS[idx === -1 ? HINTS.length - 1 : idx];
}

function hotspotsIn(game, scene) {
  return HOTSPOTS.filter((h) => h.scene === scene);
}

export function hotspotAt(game, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of hotspotsIn(game, game.scene)) {
    const d = Math.hypot(h.x - x, h.y - y);
    if (d <= h.r + 14 && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

/** The action Rani performs on arrival. Returns 'sound' hints for main.js. */
export function arrive(game, hotspot, usedItem) {
  const f = game.flags;
  const done = { sound: 'click' };
  if (!hotspot) return done;
  const id = hotspot.action;

  // ---- Exits ----
  if (id === 'exit-harbour') { game.scene = 'harbour'; game.rani.x = 120; game.rani.targetX = null; return { ...done, sound: 'click' }; }
  if (id === 'exit-kitchen') { game.scene = 'kitchen'; game.rani.x = 120; game.rani.targetX = null; return { ...done, sound: 'click' }; }
  if (id === 'exit-market') { game.scene = 'market'; game.rani.x = 120; game.rani.targetX = null; return { ...done, sound: 'click' }; }

  // ---- Using an item on a hotspot ----
  if (usedItem) {
    if (id === 'monkey' && usedItem === 'banana' && !f.monkeyFed) {
      f.monkeyFed = true;
      takeItem(game, 'banana');
      giveItem(game, 'key');
      say(game, DIALOGUE.monkeyFed);
      return { ...done, sound: 'success' };
    }
    if (id === 'chest' && usedItem === 'key' && !f.chestOpen) {
      f.chestOpen = true;
      giveItem(game, 'halfA');
      say(game, DIALOGUE.chestOpen);
      return { ...done, sound: 'success' };
    }
    if (id === 'fisherman' && usedItem === 'chilli' && !f.fishermanFed) {
      f.fishermanFed = true;
      takeItem(game, 'chilli');
      giveItem(game, 'net');
      say(game, DIALOGUE.fishermanFed);
      return { ...done, sound: 'success' };
    }
    if (id === 'water' && usedItem === 'net' && !f.halfB) {
      giveItem(game, 'halfB');
      say(game, DIALOGUE.waterNet);
      return { ...done, sound: 'success' };
    }
    if (id === 'stove' && usedItem === 'recipe' && !game.won) {
      f.cooking = true;
      game.wonAt = performance.now();
      game.screen = 'win';
      if (game.score > game.best) game.best = game.score;
      say(game, DIALOGUE.win);
      return { ...done, sound: 'success' };
    }
    if (id === 'stove' && usedItem === 'banana' && !f.sideEnding) {
      f.sideEnding = true;
      game.score += SIDE_POINTS;
      say(game, DIALOGUE.stoveBanana);
      return { ...done, sound: 'success' };
    }
    say(game, [{ who: 'Rani', text: WRONG_USE[usedItem] ?? WRONG_USE.fallback }]);
    return { ...done, sound: 'error' };
  }

  // ---- Plain interaction (no item selected) ----
  switch (id) {
    case 'talk-darman':
      if (!f.talkedDarman) {
        f.talkedDarman = true;
        giveItem(game, 'banana');
        say(game, DIALOGUE.darmanFirst);
        return { ...done, sound: 'pickup' };
      }
      if (f.monkeyFed) { say(game, DIALOGUE.darmanDone); return { ...done, sound: 'talk' }; }
      say(game, DIALOGUE.darmanAfter);
      return { ...done, sound: 'talk' };
    case 'monkey':
      if (f.monkeyFed) { say(game, [{ who: 'Kiki', text: 'Kiki licks banana off her fingers and waves at you with her tail. Friends now.' }]); return { ...done, sound: 'talk' }; }
      say(game, DIALOGUE.monkeyHungry);
      return { ...done, sound: 'talk' };
    case 'chest':
      if (f.chestOpen) { say(game, [{ who: 'Rani', text: 'The chest stands open and empty — its recipe is in my pocket now.' }]); return { ...done, sound: 'talk' }; }
      say(game, DIALOGUE.chestLocked);
      return { ...done, sound: 'talk' };
    case 'stall':
      if (!f.talkedSari) {
        f.talkedSari = true;
        giveItem(game, 'chilli');
        say(game, DIALOGUE.stallFirst);
        return { ...done, sound: 'pickup' };
      }
      // A second visit restocks the sambal once the harbour trade is done: the shot of the
      // kitchen keeps a spare jar, and a hungry player can always come back for more.
      if (f.fishermanFed && !hasItem(game, 'chilli')) {
        game.inventory.push('chilli');
        say(game, [{ who: 'Ibu Sari', text: 'Back for more sambal? Of course — a cook is never without it. Take another jar, sayang.' }]);
        return { ...done, sound: 'pickup' };
      }
      say(game, DIALOGUE.stallAfter);
      return { ...done, sound: 'talk' };
    case 'lantern':
      say(game, DIALOGUE.lantern);
      return { ...done, sound: 'talk' };
    case 'fisherman':
      if (f.fishermanFed) { say(game, [{ who: 'Pak Tua', text: 'That sambal! My noodles have never been happier. The net is yours, Rani — scoop away.' }]); return { ...done, sound: 'talk' }; }
      if (!f.talkedFisherman) { f.talkedFisherman = true; }
      say(game, DIALOGUE.fishermanFirst);
      return { ...done, sound: 'talk' };
    case 'water':
      if (f.halfB) { say(game, [{ who: 'Rani', text: 'The water is calm now. Whatever the tide was hiding, I already have it.' }]); return { ...done, sound: 'talk' }; }
      say(game, DIALOGUE.waterNoNet);
      return { ...done, sound: 'talk' };
    case 'boat':
      say(game, DIALOGUE.boat);
      return { ...done, sound: 'talk' };
    case 'lighthouse':
      say(game, DIALOGUE.lighthouse);
      return { ...done, sound: 'talk' };
    case 'stove':
      if (f.cooking) return done;
      say(game, DIALOGUE.stoveNoRecipe);
      return { ...done, sound: 'talk' };
    case 'board':
      say(game, DIALOGUE.board);
      return { ...done, sound: 'talk' };
    case 'shelf':
      say(game, DIALOGUE.shelf);
      return { ...done, sound: 'talk' };
    case 'window':
      say(game, DIALOGUE.window);
      return { ...done, sound: 'talk' };
    default:
      return done;
  }
}

/** Examine a hotspot (right-click): a look line, no puzzle effect. */
export function examine(game, hotspot) {
  if (!hotspot) return;
  say(game, [{ who: 'Rani', text: hotspot.look }]);
}

/** Combine two inventory items. Only the recipe halves combine. */
export function combine(game, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'halfA+halfB' && !game.flags.recipe) {
    takeItem(game, 'halfA');
    takeItem(game, 'halfB');
    giveItem(game, 'recipe');
    say(game, DIALOGUE.combine);
    return 'success';
  }
  say(game, [{ who: 'Rani', text: 'Those two do not go together. The recipe halves do — torn paper fits torn paper.' }]);
  return 'error';
}

/** Start a fresh game from the title screen. */
export function startGame(game) {
  const fresh = createGame();
  fresh.best = game.best;
  fresh.muted = game.muted;
  Object.assign(game, fresh);
  game.screen = 'play';
  game.startedAt = performance.now();
  say(game, DIALOGUE.intro);
}

export { ITEMS };
