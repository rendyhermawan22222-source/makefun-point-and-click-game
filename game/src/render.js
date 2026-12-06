// The renderer: top bar, scene, dialogue box, inventory strip, hotspot markers, cursor
// label, title and win screens. Everything is drawn on one canvas so the screenshots are
// exactly what the player sees.

import { FIELD, FONT, FONT_DISPLAY, LAYOUT, PALETTE } from './config.js';
import { GAME_TAGLINE, GAME_TITLE, GAME_SUBTITLE, HOTSPOTS, ITEMS } from './data.js';
import { drawItemIcon, glow, paintScene } from './art.js';
import { progress } from './state.js';

const { width: W } = FIELD;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

/** Wrap text to fit `maxWidth`, returning lines. */
function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = 720 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  function drawTopBar(game) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, W, LAYOUT.topBar);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(0, LAYOUT.topBar - 3, W, 3);
    text(ctx, GAME_TITLE, 20, 26, `bold 24px ${FONT_DISPLAY}`, PALETTE.gold);
    text(ctx, `${GAME_SUBTITLE}  ·  ${GAME_TAGLINE}`, 20, 50, `13px ${FONT}`, PALETTE.muted);
    // Dawn meter: fills as the 7 milestones are earned.
    const p = progress(game);
    const mx = 640;
    text(ctx, 'DAWN', mx, 24, `bold 12px ${FONT}`, PALETTE.muted);
    ctx.fillStyle = '#3a2a3e';
    rr(ctx, mx + 52, 12, 180, 12, 6);
    ctx.fill();
    const dawnGrad = ctx.createLinearGradient(mx + 52, 0, mx + 232, 0);
    dawnGrad.addColorStop(0, '#7a4a8e');
    dawnGrad.addColorStop(1, '#ffb347');
    ctx.fillStyle = dawnGrad;
    if (p > 0) {
      rr(ctx, mx + 52, 12, (180 * p) / 7, 12, 6);
      ctx.fill();
    }
    text(ctx, `${p}/7`, mx + 240, 24, `bold 13px ${FONT}`, PALETTE.text);
    // Score + progress.
    text(ctx, `SCORE ${game.score}`, 1000, 26, `bold 16px ${FONT}`, PALETTE.text, 'right');
    text(ctx, `Recipe ${p}/7  ·  Best ${game.best}`, 1000, 48, `12px ${FONT}`, PALETTE.muted, 'right');
    // Mute + hint buttons.
    ctx.fillStyle = '#3a2a3e';
    rr(ctx, 1030, 12, 40, 40, 8);
    ctx.fill();
    rr(ctx, 1080, 12, 40, 40, 8);
    ctx.fill();
    text(ctx, game.muted ? '✕' : '♪', 1050, 38, `bold 18px ${FONT}`, PALETTE.text, 'center', 'middle');
    text(ctx, '?', 1100, 38, `bold 18px ${FONT}`, PALETTE.text, 'center', 'middle');
    text(ctx, 'H = hint · M = sound', 1160, 26, `11px ${FONT}`, PALETTE.muted);
    text(ctx, 'Click a glowing spot', 1160, 46, `11px ${FONT}`, PALETTE.muted);
  }

  function drawHotspotMarkers(game, hovered, t, forceLabels) {
    for (const h of HOTSPOTS.filter((s) => s.scene === game.scene)) {
      const isHover = hovered && hovered.id === h.id;
      const pulse = 0.55 + 0.35 * Math.sin(t * 3 + h.x);
      const r = isHover ? h.r : 10;
      // Glow dot at the hotspot.
      const g = ctx.createRadialGradient(h.x, h.y, 1, h.x, h.y, 26);
      g.addColorStop(0, `rgba(255,217,77,${isHover ? 0.9 : pulse})`);
      g.addColorStop(1, 'rgba(255,217,77,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.hotspot;
      ctx.beginPath();
      ctx.arc(h.x, h.y, isHover ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(36,26,46,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, isHover ? 7 : 5, 0, Math.PI * 2);
      ctx.stroke();
      if (isHover) {
        ctx.strokeStyle = `rgba(255,217,77,${0.5 + pulse * 0.4})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Labels: on hover, or forced for screenshot staging.
      if (isHover || forceLabels) {
        ctx.font = `bold 13px ${FONT}`;
        const tw = ctx.measureText(h.label).width;
        const lx = Math.max(8, Math.min(W - tw - 18, h.x - tw / 2 - 9));
        const ly = Math.max(LAYOUT.sceneTop + 8, h.y - h.r - 34);
        ctx.fillStyle = 'rgba(20,12,28,0.85)';
        rr(ctx, lx, ly, tw + 18, 24, 12);
        ctx.fill();
        text(ctx, h.label, lx + 9, ly + 17, `bold 13px ${FONT}`, PALETTE.hotspot);
      }
    }
  }

  function drawDialogue(game) {
    const top = LAYOUT.dialogueTop;
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.fillRect(0, top, W, LAYOUT.dialogueBottom - top);
    ctx.fillStyle = PALETTE.dialogueEdge;
    ctx.fillRect(0, top, W, 2);
    const line = game.dialogueLine;
    const hint = game.hint;
    if (line) {
      text(ctx, line.who, 24, top + 28, `bold 15px ${FONT_DISPLAY}`, PALETTE.gold);
      ctx.font = `16px ${FONT}`;
      const lines = wrapText(ctx, line.text, W - 120);
      lines.slice(0, 2).forEach((l, i) => text(ctx, l, 24, top + 52 + i * 22, `16px ${FONT}`, PALETTE.text));
      if (game.dialogue.length > 0) text(ctx, '▼ click to continue', W - 24, top + 30, `12px ${FONT}`, PALETTE.muted, 'right');
    } else if (hint) {
      text(ctx, 'HINT', 24, top + 28, `bold 15px ${FONT_DISPLAY}`, PALETTE.teal);
      ctx.font = `16px ${FONT}`;
      wrapText(ctx, hint, W - 120).slice(0, 2).forEach((l, i) => text(ctx, l, 24, top + 52 + i * 22, `16px ${FONT}`, PALETTE.text));
    } else {
      text(ctx, 'Rani', 24, top + 28, `bold 15px ${FONT_DISPLAY}`, PALETTE.gold);
      text(ctx, 'Click a glowing spot to look, talk, or use something. Right-click a spot to examine it.', 24, top + 52, `16px ${FONT}`, PALETTE.muted);
    }
  }

  function drawInventory(game, mouse) {
    const top = LAYOUT.inventoryTop;
    ctx.fillStyle = PALETTE.inventoryBg;
    ctx.fillRect(0, top, W, LAYOUT.inventoryBottom - top);
    ctx.fillStyle = PALETTE.slotEdge;
    ctx.fillRect(0, top, W, 2);
    text(ctx, 'INVENTORY', 24, top + 46, `bold 13px ${FONT}`, PALETTE.muted);
    const slotY = top + 8;
    const startX = 150;
    // Which slot (if any) the mouse is over, for the name tag.
    let hoveredSlot = -1;
    if (mouse && mouse.y >= slotY && mouse.y <= slotY + LAYOUT.slotSize) {
      const idx = Math.floor((mouse.x - startX) / (LAYOUT.slotSize + LAYOUT.slotGap));
      if (idx >= 0 && idx < LAYOUT.inventorySlots) hoveredSlot = idx;
    }
    for (let i = 0; i < LAYOUT.inventorySlots; i += 1) {
      const x = startX + i * (LAYOUT.slotSize + LAYOUT.slotGap);
      const itemId = game.inventory[i];
      const selected = itemId && game.selected === itemId;
      ctx.fillStyle = selected ? '#4a3423' : PALETTE.slotBg;
      rr(ctx, x, slotY, LAYOUT.slotSize, LAYOUT.slotSize, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.selected : PALETTE.slotEdge;
      ctx.lineWidth = selected ? 3 : 1.5;
      rr(ctx, x, slotY, LAYOUT.slotSize, LAYOUT.slotSize, 8);
      ctx.stroke();
      if (itemId) {
        drawItemIcon(ctx, itemId, x + LAYOUT.slotSize / 2, slotY + LAYOUT.slotSize / 2, 44);
        if (hoveredSlot === i || selected) {
          ctx.font = `12px ${FONT}`;
          const name = ITEMS[itemId].name;
          const tw = ctx.measureText(name).width;
          ctx.fillStyle = 'rgba(20,12,28,0.9)';
          rr(ctx, x + LAYOUT.slotSize / 2 - tw / 2 - 7, slotY - 22, tw + 14, 20, 10);
          ctx.fill();
          text(ctx, name, x + LAYOUT.slotSize / 2, slotY - 8, `12px ${FONT}`, PALETTE.text, 'center');
        }
      }
    }
    const used = game.inventory.length;
    text(ctx, `${used} item${used === 1 ? '' : 's'}  ·  click an item to select it, then click a spot to use it`, 620, top + 46, `13px ${FONT}`, PALETTE.muted);
    if (game.selected) {
      text(ctx, `Using: ${ITEMS[game.selected].name} — click a spot, or click the item again to put it away`, 620, top + 66, `13px ${FONT}`, PALETTE.selected);
    }
  }

  function drawCursorLabel(game, hovered, mouse) {
    if (!hovered || mouse.x < 0) return;
    const verb = game.selected ? `Use ${ITEMS[game.selected].name} on` : hovered.action.startsWith('exit') ? 'Go to' : hovered.action.startsWith('talk') || hovered.action === 'stall' || hovered.action === 'fisherman' ? 'Talk to' : 'Look at';
    const label = `${verb} ${hovered.label}`;
    ctx.font = `bold 13px ${FONT}`;
    const tw = ctx.measureText(label).width;
    const x = Math.max(8, Math.min(W - tw - 18, mouse.x + 14));
    const y = Math.max(LAYOUT.sceneTop + 8, mouse.y - 30);
    ctx.fillStyle = 'rgba(20,12,28,0.9)';
    rr(ctx, x, y, tw + 18, 24, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1;
    rr(ctx, x, y, tw + 18, 24, 12);
    ctx.stroke();
    text(ctx, label, x + 9, y + 17, `bold 13px ${FONT}`, PALETTE.text);
  }

  function drawTitle(game, t) {
    paintScene(ctx, { ...game, scene: 'market' }, t);
    ctx.fillStyle = 'rgba(20,12,40,0.55)';
    ctx.fillRect(0, LAYOUT.sceneTop, W, LAYOUT.sceneBottom - LAYOUT.sceneTop);
    text(ctx, GAME_TITLE, W / 2, 190, `bold 84px ${FONT_DISPLAY}`, PALETTE.gold, 'center');
    text(ctx, GAME_SUBTITLE, W / 2, 250, `italic bold 34px ${FONT_DISPLAY}`, PALETTE.text, 'center');
    text(ctx, 'A point-and-click mystery in three scenes — recover the stolen recipe before dawn.', W / 2, 300, `18px ${FONT}`, '#e8dcc8', 'center');
    text(ctx, GAME_TAGLINE, W / 2, 332, `bold 16px ${FONT}`, PALETTE.teal, 'center');
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.5);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.gold;
    rr(ctx, W / 2 - 130, 380, 260, 56, 28);
    ctx.fill();
    text(ctx, '▶  CLICK TO BEGIN', W / 2, 415, `bold 20px ${FONT}`, '#241a2e', 'center');
    ctx.globalAlpha = 1;
    text(ctx, 'Best score: ' + game.best, W / 2, 470, `15px ${FONT}`, PALETTE.muted, 'center');
    text(ctx, 'Mouse to play · Right-click to examine · H for a hint · M to mute', W / 2, 500, `14px ${FONT}`, PALETTE.muted, 'center');
  }

  function drawWin(game) {
    // Dawn has broken: warm sky over the harbour, the feast laid out.
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#ff9d6b');
    g.addColorStop(0.55, '#ffd9a0');
    g.addColorStop(1, '#8a5f3c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 720);
    ctx.fillStyle = '#ffedbe';
    ctx.beginPath();
    ctx.arc(640, 250, 64, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 640, 250, 200, '#ffedb0', 0.6);
    ctx.fillStyle = '#5e3a5e';
    ctx.beginPath();
    ctx.moveTo(0, 420);
    ctx.lineTo(300, 420);
    ctx.lineTo(300, 380);
    ctx.lineTo(340, 380);
    ctx.lineTo(340, 420);
    ctx.lineTo(980, 420);
    ctx.lineTo(980, 380);
    ctx.lineTo(1020, 380);
    ctx.lineTo(1020, 420);
    ctx.lineTo(1280, 420);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
    // Feast table.
    ctx.fillStyle = '#7a4a26';
    rr(ctx, 440, 446, 400, 26, 8);
    ctx.fill();
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = i % 2 ? '#e8a13c' : '#d94f30';
      ctx.beginPath();
      ctx.arc(490 + i * 70, 434, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fdf6e3';
      ctx.beginPath();
      ctx.arc(490 + i * 70, 434, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, 'THE DAWN FEAST', W / 2, 120, `bold 64px ${FONT_DISPLAY}`, '#5e2410', 'center');
    text(ctx, 'The recipe is home. The whole market smells like grandmother again.', W / 2, 168, `italic 20px ${FONT_DISPLAY}`, '#5e3418', 'center');
    const seconds = Math.max(0, Math.round((game.wonAt - game.startedAt) / 1000));
    const mins = Math.floor(seconds / 60);
    const secs = String(seconds % 60).padStart(2, '0');
    const bonus = game.flags.sideEnding ? '  ·  Pisang Goreng bonus found!' : '';
    text(ctx, `SCORE ${game.score}  ·  ${game.puzzlesSolved} puzzles  ·  ${game.clicks} clicks  ·  ${mins}:${secs}${bonus}`, W / 2, 512, `bold 20px ${FONT}`, '#3a2113', 'center');
    text(ctx, 'Click anywhere to play again — the market is always hungry.', W / 2, 542, `15px ${FONT}`, '#5e3418', 'center');
  }

  return {
    draw(game, hovered, mouse, t, forceLabels) {
      ctx.clearRect(0, 0, W, 720);
      if (game.screen === 'title') {
        drawTitle(game, t);
        drawDialogue(game);
        drawInventory(game, mouse);
        return;
      }
      if (game.screen === 'win') {
        drawWin(game);
        drawDialogue(game);
        drawInventory(game, mouse);
        return;
      }
      drawTopBar(game);
      paintScene(ctx, game, t);
      drawHotspotMarkers(game, hovered, t, forceLabels);
      drawDialogue(game);
      drawInventory(game, mouse);
      drawCursorLabel(game, hovered, mouse);
    },
  };
}
