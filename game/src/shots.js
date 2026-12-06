// The screenshot scenes behind ?shot=cover|harbour|kitchen|win. Each one stages a real game
// state — the same flags, inventory and dialogue a player would have at that moment — and
// paints it at a fixed time, so the frame is what the game really looks like and the same
// seed always gives the same frame. The cover shows the market mid-quest: Rani, three named
// hotspots, a dialogue line, and two items in the inventory.

import { createGame } from './state.js';
import { DIALOGUE } from './data.js';

/**
 * Build the staged state for `name` (cover, harbour, kitchen or win; anything else is the
 * cover) and return { game, forceLabels, fixedTime } for main.js to paint.
 */
export function stageShot(name) {
  const game = createGame();
  game.best = 300;
  game.screen = 'play';
  game.startedAt = 0;

  if (name === 'harbour') {
    game.scene = 'harbour';
    game.rani.x = 560;
    game.rani.facing = 1;
    game.inventory = ['key', 'halfA', 'net'];
    game.flags.banana = true;
    game.flags.key = true;
    game.flags.halfA = true;
    game.flags.chilli = true;
    game.flags.net = true;
    game.flags.monkeyFed = true;
    game.flags.chestOpen = true;
    game.flags.fishermanFed = true;
    game.flags.talkedDarman = true;
    game.flags.talkedSari = true;
    game.flags.talkedFisherman = true;
    game.score = 500;
    game.puzzlesSolved = 5;
    game.dialogueLine = DIALOGUE.fishermanFed[0];
    game.dialogue = [DIALOGUE.fishermanFed[1]];
    return { game, forceLabels: true, fixedTime: 12.4 };
  }
  if (name === 'kitchen') {
    game.scene = 'kitchen';
    game.rani.x = 460;
    game.rani.facing = 1;
    game.inventory = ['recipe', 'chilli'];
    // The staged kitchen keeps the chilli as a spare: the chain gives it away at the harbour,
    // but a second visit to Ibu Sari restocks it — the shot shows the inventory full.
    game.flags.banana = true;
    game.flags.key = true;
    game.flags.halfA = true;
    game.flags.chilli = true;
    game.flags.net = true;
    game.flags.halfB = true;
    game.flags.recipe = true;
    game.flags.monkeyFed = true;
    game.flags.chestOpen = true;
    game.flags.fishermanFed = true;
    game.flags.talkedDarman = true;
    game.flags.talkedSari = true;
    game.flags.talkedFisherman = true;
    game.score = 700;
    game.puzzlesSolved = 7;
    game.dialogueLine = { who: 'Rani', text: 'The recipe is whole. The stove is hot. One bowl of soto ayam, coming up — before dawn!' };
    game.dialogue = [];
    return { game, forceLabels: true, fixedTime: 21.8 };
  }
  if (name === 'win') {
    game.scene = 'kitchen';
    game.screen = 'win';
    game.inventory = ['recipe'];
    game.flags.banana = true;
    game.flags.key = true;
    game.flags.halfA = true;
    game.flags.chilli = true;
    game.flags.net = true;
    game.flags.halfB = true;
    game.flags.recipe = true;
    game.flags.monkeyFed = true;
    game.flags.chestOpen = true;
    game.flags.fishermanFed = true;
    game.flags.sideEnding = true;
    game.flags.cooking = true;
    game.score = 750;
    game.puzzlesSolved = 7;
    game.clicks = 42;
    game.startedAt = 0;
    game.wonAt = 372000;
    game.dialogueLine = DIALOGUE.win[1];
    game.dialogue = [];
    return { game, forceLabels: false, fixedTime: 30.0 };
  }
  // Cover: the night market, mid-quest.
  game.scene = 'market';
  game.rani.x = 700;
  game.rani.facing = -1;
  game.inventory = ['banana', 'chilli'];
  game.flags.banana = true;
  game.flags.chilli = true;
  game.flags.talkedDarman = true;
  game.flags.talkedSari = true;
  game.score = 200;
  game.puzzlesSolved = 2;
  game.dialogueLine = DIALOGUE.darmanFirst[0];
  game.dialogue = [DIALOGUE.darmanFirst[1], DIALOGUE.darmanFirst[2]];
  return { game, forceLabels: true, fixedTime: 6.2 };
}
