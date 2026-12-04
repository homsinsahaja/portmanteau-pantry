// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between three screens: title, play and end of day, with a how-to-play panel over either.
// A shift ends when 8 customers are served or walk out, or the 3 hearts run out.
//
// ?seed=N fixes the day's dishes and pantries. ?shot=howto|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './rng.js';
import { createWorld, endDay, serve, stepWorld, EVENT_OVER } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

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

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world, {
    start() {
      world.showHowto = false;
      world.startDay();
      screen = SCREEN_PLAY;
      announce('Shift started. First customer is waiting.');
    },
    restart() {
      world.showHowto = false;
      world.startDay();
      screen = SCREEN_PLAY;
      announce('New shift started.');
    },
  });
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (screen === SCREEN_PLAY) {
        const events = stepWorld(world, STEP);
        if (events & EVENT_OVER) {
          endDay(world);
          screen = SCREEN_OVER;
          if (world.score > best) {
            best = world.score;
            saveBest(best);
          }
          announce(`End of the day. Score ${world.score}.`);
        } else if (world.feedback && world.feedback.kind === 'good') {
          announce(world.feedback.text);
        } else if (world.feedback && world.feedback.kind !== 'good') {
          announce(world.feedback.text);
        }
      }
    }
    renderer.draw(world, screen, best);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Handle for the play-test driver and the console: live screen and state.
  window.__game = {
    get screen() { return screen; },
    get state() { return world; },
    get best() { return best; },
    world,
    serve: (w) => serve(w),
    start() { world.startDay(); screen = SCREEN_PLAY; },
    restart() { world.startDay(); screen = SCREEN_PLAY; },
  };
}

if (shot) runShot(shot);
else runGame();
