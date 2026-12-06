// Boot and the one loop: input is read every frame, Rani walks to the clicked spot in fixed
// 1/60 s steps and the action runs when she arrives, and the renderer paints what is there.
// The game moves between three screens (title, play, win) and three scenes (market, harbour,
// kitchen). Clicks advance dialogue first; an inventory item selected first is used on the
// next hotspot clicked; right-click examines; H hints, M mutes, R restarts.
//
// ?seed=N fixes the ambience. ?shot=cover|harbour|kitchen|win (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady.

import { BEST_KEY, LAYOUT, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, advanceDialogue, arrive, combine, dialogueOpen, examine, hotspotAt, nextHint, startGame } from './state.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_MUTE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { ITEMS } from './data.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;
createRandom(seed); // The seed fixes the ambience; the world itself is hand-placed.

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

game.best = readBest();

// Debug handle for automated play-testing (read-only state inspection).
window.__game = game;

function playSound(kind) {
  if (kind === 'pickup') audio.pickup();
  else if (kind === 'success') audio.success();
  else if (kind === 'error') audio.error();
  else if (kind === 'talk') audio.talk();
  else audio.click();
}

/** The inventory slot (0-5) at logical coordinates, or -1. */
function slotAt(x, y) {
  const top = LAYOUT.inventoryTop + 8;
  if (y < top || y > top + LAYOUT.slotSize) return -1;
  const idx = Math.floor((x - 150) / (LAYOUT.slotSize + LAYOUT.slotGap));
  return idx >= 0 && idx < LAYOUT.inventorySlots ? idx : -1;
}

function inTopButton(x, y, bx) {
  return x >= bx && x <= bx + 40 && y >= 12 && y <= 52;
}

/** One click, resolved against the current screen. */
function handleClick(click) {
  game.clicks += 1;
  audio.unlock();
  if (game.screen === 'title') {
    startGame(game);
    announce('Playing. Recover the recipe before dawn.');
    return;
  }
  if (game.screen === 'win') {
    if (dialogueOpen(game)) {
      advanceDialogue(game);
      audio.click();
      return;
    }
    startGame(game);
    announce('Playing again.');
    return;
  }
  // Buttons in the top bar.
  if (inTopButton(click.x, click.y, 1030)) {
    game.muted = audio.toggleMute();
    return;
  }
  if (inTopButton(click.x, click.y, 1080)) {
    game.hint = nextHint(game);
    game.dialogueLine = null;
    game.dialogue = [];
    return;
  }
  // A click anywhere advances open dialogue first.
  if (dialogueOpen(game)) {
    advanceDialogue(game);
    audio.click();
    return;
  }
  game.hint = null;
  // Inventory slots.
  const slot = slotAt(click.x, click.y);
  if (slot >= 0) {
    const itemId = game.inventory[slot];
    if (!itemId) return;
    if (game.selected && game.selected !== itemId) {
      playSound(combine(game, game.selected, itemId));
      return;
    }
    game.selected = game.selected === itemId ? null : itemId;
    audio.click();
    return;
  }
  // Hotspots: right-click examines, left-click walks there and acts.
  const hotspot = hotspotAt(game, click.x, click.y);
  if (!hotspot) {
    game.selected = null;
    return;
  }
  if (click.button === 2) {
    examine(game, hotspot);
    audio.talk();
    return;
  }
  const usedItem = game.selected;
  game.selected = null;
  game.rani.targetX = Math.max(60, Math.min(1220, hotspot.x));
  game.rani.pending = { hotspot, usedItem };
  game.rani.facing = game.rani.targetX >= game.rani.x ? 1 : -1;
  audio.click();
}

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const staged = stageShot(name);
  const shotGame = staged.game;
  shotGame.best = game.best;
  let painted = 0;
  function paint() {
    const mouse = { x: -1, y: -1 };
    renderer.draw(shotGame, null, mouse, staged.fixedTime, staged.forceLabels);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let accumulator = 0;

  function step(dt) {
    const rani = game.rani;
    if (rani.targetX !== null) {
      const dx = rani.targetX - rani.x;
      const stepPx = 260 * dt;
      rani.walking = true;
      if (Math.abs(dx) <= stepPx) {
        rani.x = rani.targetX;
        rani.targetX = null;
        rani.walking = false;
        if (rani.pending) {
          const { hotspot, usedItem } = rani.pending;
          rani.pending = null;
          const result = arrive(game, hotspot, usedItem);
          playSound(result.sound);
          if (game.screen === 'win') saveBest(game.best);
        }
      } else {
        rani.x += Math.sign(dx) * stepPx;
        rani.facing = Math.sign(dx);
      }
    } else {
      rani.walking = false;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const t = now / 1000;
    audio.ambient(t);

    for (const key of input.takeKeys()) {
      if (key === 'escape') {
        game.selected = null;
        game.hint = null;
        if (dialogueOpen(game)) advanceDialogue(game);
      }
    }
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) game.muted = audio.toggleMute();
    if (actions & ACTION_HINT) {
      game.hint = nextHint(game);
      game.dialogueLine = null;
      game.dialogue = [];
    }
    if (actions & ACTION_RESTART && game.screen !== 'title') startGame(game);
    if (actions & ACTION_CONFIRM && dialogueOpen(game)) advanceDialogue(game);
    for (const click of input.takeClicks()) handleClick(click);

    if (game.screen === 'play') {
      accumulator += dt;
      while (accumulator >= STEP) {
        step(STEP);
        accumulator -= STEP;
      }
    }

    const mouse = input.hover();
    const hovered = game.screen === 'play' && !dialogueOpen(game)
      ? hotspotAt(game, mouse.x, mouse.y)
      : null;
    renderer.draw(game, hovered, mouse, t, false);
    canvas.style.cursor = hovered ? 'pointer' : 'default';
  }

  announce('Warung Kopi: The Missing Recipe. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
