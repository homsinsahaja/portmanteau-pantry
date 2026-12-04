// Portmanteau Pantry — everything the player sees, painted on one canvas.
// Title screen, how-to-play panel, the cafe counter with its customer and
// pantry tiles, feedback banners and the end-of-day results.
import { CUSTOMERS_PER_DAY, PALETTE, PATIENCE_SECONDS, VIEW, rankFor } from './config.js';
import { AGAIN_BUTTON, HOWTO_BUTTON, PANTRY, SERVE_BUTTON, START_BUTTON, tileRect } from './layout.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const CUSTOMER_LOOKS = [
  { skin: '#f2c89b', hair: '#5b3a1e', shirt: '#e4572e' },
  { skin: '#8d5524', hair: '#1c1c1c', shirt: '#2e6f8e' },
  { skin: '#ffdbac', hair: '#c0392b', shirt: '#57a773' },
  { skin: '#d9a066', hair: '#2c2c2c', shirt: '#7d5ba6' },
  { skin: '#f2c89b', hair: '#e8e8e8', shirt: '#c97b2d' },
  { skin: '#a0663a', hair: '#3b2a1a', shirt: '#b03a5b' },
  { skin: '#ffdbac', hair: '#f2a541', shirt: '#3d8b6d' },
  { skin: '#d9a066', hair: '#5b3a1e', shirt: '#46689e' },
];

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEW.width * dpr;
    canvas.height = VIEW.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function text(str, x, y, size, weight, color, align = 'left') {
    ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function wrapLines(str, maxWidth, size, weight) {
    ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    const words = str.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = trial;
    }
    if (line) lines.push(line);
    return lines;
  }

  function roundRect(x, y, w, h, r, fill, stroke, strokeWidth = 2) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth;
      ctx.stroke();
    }
  }

  function heart(x, y, size, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 20, size / 20);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
    ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
    ctx.closePath();
    ctx.fillStyle = filled ? PALETTE.heart : PALETTE.heartEmpty;
    ctx.fill();
    ctx.restore();
  }

  function drawBackground() {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Wooden floor strip and counter.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(0, 640, VIEW.width, 80);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, 640, VIEW.width, 6);
    ctx.fillStyle = PALETTE.wallDark;
    for (let x = 0; x < VIEW.width; x += 160) ctx.fillRect(x, 648, 2, 72);
    // Hanging sign.
    roundRect(430, 14, 420, 44, 22, PALETTE.board, PALETTE.boardEdge, 3);
    text('PORTMANTEAU PANTRY', 640, 37, 26, '800', PALETTE.cream, 'center');
  }

  function drawHud(world) {
    text(`DAY SHIFT  •  CUSTOMER ${Math.min(world.customerIndex + 1, 8)} / 8`, 90, 92, 22, '700', PALETTE.inkSoft);
    for (let i = 0; i < 3; i += 1) heart(880 + i * 34, 92, 26, i < world.hearts);
    text(`SCORE ${world.score}`, 1180, 92, 24, '800', PALETTE.ink, 'right');
    if (world.combo >= 2) {
      roundRect(90, 112, 210, 34, 17, PALETTE.gold, null);
      text(`COMBO x${world.combo}`, 195, 130, 20, '800', '#5b3a1e', 'center');
    }
    text(`COINS ${world.coins}`, 640, 92, 22, '700', PALETTE.inkSoft, 'center');
  }

  function drawCustomer(world) {
    const look = CUSTOMER_LOOKS[world.customerIndex % CUSTOMER_LOOKS.length];
    const cx = 210;
    const cy = 250;
    // Body and head.
    roundRect(cx - 62, cy + 52, 124, 96, 20, look.shirt, null);
    ctx.beginPath();
    ctx.arc(cx, cy, 58, 0, Math.PI * 2);
    ctx.fillStyle = look.skin;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - 18, 58, Math.PI, Math.PI * 2);
    ctx.fillStyle = look.hair;
    ctx.fill();
    // Eyes and mouth (frown while the feedback is bad or the customer left).
    const unhappy = world.feedback && world.feedback.kind !== 'good';
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(cx - 20, cy - 4, 6, 0, Math.PI * 2);
    ctx.arc(cx + 20, cy - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (unhappy) ctx.arc(cx, cy + 44, 18, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(cx, cy + 16, 18, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    // Speech bubble with the craving clue.
    roundRect(330, 150, 840, 170, 24, PALETTE.cream, PALETTE.tileEdge, 3);
    ctx.beginPath();
    ctx.moveTo(330, 230);
    ctx.lineTo(296, 252);
    ctx.lineTo(330, 268);
    ctx.closePath();
    ctx.fillStyle = PALETTE.cream;
    ctx.fill();
    text('“I’m craving...”', 366, 186, 22, '700', PALETTE.inkSoft);
    const lines = wrapLines(world.dish.clue, 780, 30, '600');
    lines.forEach((line, i) => text(line, 366, 226 + i * 38, 30, '600', PALETTE.ink));
    // Patience bar under the bubble.
    const frac = Math.max(0, world.patience / PATIENCE_SECONDS);
    roundRect(330, 336, 840, 26, 13, '#e3d3b3', null);
    roundRect(330, 336, 840 * frac, 26, 13, frac > 0.35 ? PALETTE.timer : PALETTE.timerLow, null);
    text(`patience ${Math.ceil(world.patience)}s`, 1180, 349, 20, '700', PALETTE.inkSoft, 'right');
  }

  function drawPantry(world) {
    text('YOUR PANTRY — pick the TWO words that blend', 90, 408, 22, '800', PALETTE.ink);
    if (world.filter) text(`filter: “${world.filter}”  (Backspace clears)`, 1180, 408, 20, '600', PALETTE.inkSoft, 'right');
    else text('type to filter  •  keys 1–8 pick', 1180, 408, 20, '600', PALETTE.inkSoft, 'right');
    const visible = new Set(world.pantry.map((_, i) => i));
    if (world.filter) {
      const needle = world.filter.toUpperCase();
      world.pantry.forEach((word, i) => {
        if (!word.startsWith(needle)) visible.delete(i);
      });
    }
    world.pantry.forEach((word, i) => {
      const rect = tileRect(i);
      const isSelected = world.selected.includes(i);
      const dimmed = !visible.has(i);
      const isRight = world.feedback && world.feedback.kind === 'good' && world.lastBlend && world.lastBlend.parts.includes(word) && world.selected.includes(i);
      let fill = PALETTE.tile;
      let edge = PALETTE.tileEdge;
      if (isRight) {
        fill = PALETTE.tileRight;
        edge = PALETTE.tileRight;
      } else if (isSelected) {
        fill = PALETTE.tileSelected;
        edge = PALETTE.tileSelectedEdge;
      }
      ctx.globalAlpha = dimmed ? 0.35 : 1;
      roundRect(rect.x, rect.y, rect.w, rect.h, 14, fill, edge, isSelected ? 4 : 2);
      const size = word.length > 9 ? 26 : 30;
      text(word, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, size, '800', isRight ? '#ffffff' : PALETTE.ink, 'center');
      if (isSelected) text(`${world.selected.indexOf(i) + 1}`, rect.x + 16, rect.y + 16, 18, '800', PALETTE.inkSoft);
      ctx.globalAlpha = 1;
    });
    // Serve button.
    const ready = world.selected.length === 2 && !world.feedback;
    roundRect(SERVE_BUTTON.x, SERVE_BUTTON.y, SERVE_BUTTON.w, SERVE_BUTTON.h, 16,
      ready ? PALETTE.button : '#cbb693', ready ? PALETTE.button : '#cbb693', 2);
    text(ready ? 'SERVE THE DISH  (Enter)' : 'PICK TWO WORDS', SERVE_BUTTON.x + SERVE_BUTTON.w / 2,
      SERVE_BUTTON.y + SERVE_BUTTON.h / 2 + 1, 24, '800', ready ? PALETTE.buttonText : '#8a7a5c', 'center');
  }

  function drawFeedback(world) {
    if (!world.feedback) return;
    const good = world.feedback.kind === 'good';
    const y = 372;
    roundRect(240, y, 800, 76, 18, good ? PALETTE.tileRight : PALETTE.tileWrong, null);
    if (good && world.lastBlend) {
      text(`${world.lastBlend.parts[0]} + ${world.lastBlend.parts[1]} = ${world.lastBlend.blend}`,
        640, y + 26, 30, '800', '#ffffff', 'center');
      text(world.feedback.text, 640, y + 56, 20, '600', '#eaf7ee', 'center');
    } else {
      const lines = wrapLines(world.feedback.text, 740, 22, '700');
      lines.forEach((line, i) => text(line, 640, y + 26 + i * 26, 22, '700', '#ffffff', 'center'));
    }
  }

  function drawHowto() {
    ctx.fillStyle = 'rgba(59, 42, 26, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    roundRect(190, 96, 900, 528, 24, PALETTE.cream, PALETTE.boardEdge, 4);
    text('HOW TO PLAY', 640, 140, 36, '800', PALETTE.ink, 'center');
    text('Portmanteau Pantry — a word-blending cafe', 640, 178, 22, '600', PALETTE.inkSoft, 'center');
    const rows = [
      ['THE TWIST', 'Every dish is a PORTMANTEAU: two words blended into one.'],
      ['', 'BREAKFAST + LUNCH = BRUNCH. Find the two pantry words'],
      ['', 'that blend into the dish your customer craves.'],
      ['PLAY', 'Read the craving, pick TWO pantry tiles, press SERVE.'],
      ['', 'A right blend serves the dish: coins + combo streak.'],
      ['', 'A wrong blend costs 1 heart. An empty patience bar'],
      ['', 'sends the customer away hungry — also 1 heart.'],
      ['A SHIFT', 'Serve 8 customers. 3 hearts for the whole day.'],
      ['CONTROLS', 'Click tiles or press 1–8  •  Type letters to filter'],
      ['', 'Enter serves  •  R restarts  •  H shows this panel'],
    ];
    rows.forEach(([label, line], i) => {
      const y = 218 + i * 34;
      if (label) text(label, 250, y, 22, '800', PALETTE.accent);
      text(line, 430, y, 22, '600', PALETTE.ink);
    });
    text('Press H or click anywhere to close  •  Enter to start the shift', 640, 596, 20, '600', PALETTE.inkSoft, 'center');
  }

  function drawTitle(world, best) {
    drawBackground();
    // Chalkboard menu of sample blends, as cafe decor.
    roundRect(90, 100, 420, 260, 18, PALETTE.board, PALETTE.boardEdge, 3);
    text('TODAY’S BLENDS', 300, 140, 24, '800', PALETTE.boardEdge, 'center');
    const samples = [
      'BREAKFAST + LUNCH = BRUNCH',
      'CROISSANT + DONUT = CRONUT',
      'SPOON + FORK = SPORK',
      'MOCK + COCKTAIL = MOCKTAIL',
    ];
    samples.forEach((line, i) => text(line, 300, 190 + i * 44, 24, '700', PALETTE.cream, 'center'));
    text('PORTMANTEAU PANTRY', 850, 190, 52, '800', PALETTE.ink, 'center');
    text('A cozy cafe word game.', 850, 240, 26, '600', PALETTE.inkSoft, 'center');
    text('Customers crave a dish. Your pantry holds', 850, 292, 24, '600', PALETTE.ink);
    text('the words — blend the right two and serve it.', 850, 324, 24, '600', PALETTE.ink);
    roundRect(START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 16, PALETTE.button, PALETTE.button, 2);
    text('START THE SHIFT  (Enter)', START_BUTTON.x + START_BUTTON.w / 2, START_BUTTON.y + 29, 24, '800', PALETTE.buttonText, 'center');
    roundRect(HOWTO_BUTTON.x, HOWTO_BUTTON.y, HOWTO_BUTTON.w, HOWTO_BUTTON.h, 16, PALETTE.cream, PALETTE.tileEdge, 2);
    text('HOW TO PLAY  (H)', HOWTO_BUTTON.x + HOWTO_BUTTON.w / 2, HOWTO_BUTTON.y + 27, 22, '800', PALETTE.ink, 'center');
    if (best > 0) text(`Best score: ${best}`, 850, 660, 22, '700', PALETTE.inkSoft, 'center');
    text('8 customers  •  3 hearts  •  no network, no installs', 850, 690, 18, '600', PALETTE.inkSoft, 'center');
    if (world.showHowto) drawHowto();
  }

  function drawOver(world, best) {
    drawBackground();
    const rank = rankFor(world.score);
    roundRect(290, 90, 700, 470, 24, PALETTE.cream, PALETTE.boardEdge, 4);
    text('END OF THE DAY', 640, 140, 36, '800', PALETTE.ink, 'center');
    text(`RANK: ${rank.title}`, 640, 196, 40, '800', PALETTE.accent, 'center');
    text(rank.blurb, 640, 232, 22, '600', PALETTE.inkSoft, 'center');
    const rows = [
      [`Score`, `${world.score}`],
      [`Dishes served`, `${world.served} / ${CUSTOMERS_PER_DAY}`],
      [`Customers walked out`, `${world.left}`],
      [`Wrong blends`, `${world.wrong}`],
      [`Best combo`, `x${world.bestCombo}`],
      [`Best score ever`, `${Math.max(best, world.score)}`],
    ];
    rows.forEach(([label, value], i) => {
      const y = 286 + i * 40;
      text(label, 380, y, 24, '600', PALETTE.inkSoft);
      text(value, 900, y, 24, '800', PALETTE.ink, 'right');
    });
    roundRect(AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h, 16, PALETTE.button, PALETTE.button, 2);
    text('ANOTHER SHIFT  (Enter)', AGAIN_BUTTON.x + AGAIN_BUTTON.w / 2, AGAIN_BUTTON.y + 29, 22, '800', PALETTE.buttonText, 'center');
    text('R restarts too', 640, 630, 20, '600', PALETTE.inkSoft, 'center');
  }

  function draw(world, screen, best) {
    if (screen === SCREEN_TITLE) drawTitle(world, best);
    else if (screen === SCREEN_OVER) drawOver(world, best);
    else {
      drawBackground();
      drawHud(world);
      drawCustomer(world);
      drawPantry(world);
      drawFeedback(world);
      if (world.showHowto) drawHowto();
    }
  }

  return { draw, fit };
}
