// The screenshot scenes behind ?shot=howto|play|end. Each one plays the real
// rules forward from a fresh day with a fixed seed, steered by an autopilot
// that picks the dish's true parts (and, for the end scene, sometimes picks
// wrong on purpose), so every frame is what a real shift looks like and the
// same seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER, PHASE_OVER, PHASE_PLAY, PHASE_TITLE, serve, stepWorld, toggleTile } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Serve the current customer correctly: pick both true parts, then serve. */
function serveCorrect(world) {
  const dish = world.dish;
  for (let i = 0; i < world.pantry.length; i += 1) {
    if (dish.parts.includes(world.pantry[i])) toggleTile(world, i);
  }
  serve(world);
}

/** Serve the current customer wrong on purpose: pick two pantry words that are not the pair. */
function serveWrong(world) {
  const dish = world.dish;
  const wrong = [];
  for (let i = 0; i < world.pantry.length && wrong.length < 2; i += 1) {
    if (!dish.parts.includes(world.pantry[i])) wrong.push(i);
  }
  for (const i of wrong) toggleTile(world, i);
  serve(world);
}

/** Step the world forward `seconds`, draining patience and feedback timers. */
function runSeconds(world, seconds) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (stepWorld(world, STEP) & EVENT_OVER) break;
    if (world.phase === PHASE_OVER) break;
  }
}

/**
 * Set `world` to the named scene (howto, play or end; any other name is
 * howto) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    world.showHowto = true;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.startDay();
  if (name === 'play') {
    // Two customers served well, then a third mid-order: one tile picked,
    // patience half gone, combo building — the game in full swing.
    serveCorrect(world);
    runSeconds(world, 2.2);
    serveCorrect(world);
    runSeconds(world, 2.2);
    runSeconds(world, 14);
    const dish = world.dish;
    for (let i = 0; i < world.pantry.length; i += 1) {
      if (dish.parts.includes(world.pantry[i])) {
        toggleTile(world, i);
        break;
      }
    }
    return { screen: SCREEN_PLAY, best: world.score };
  }
  // End: a full shift played through — some blends right, one wrong, one
  // customer walked out — ending on the results screen.
  serveCorrect(world);
  runSeconds(world, 2.2);
  serveWrong(world);
  runSeconds(world, 2.2);
  serveCorrect(world);
  runSeconds(world, 2.2);
  serveCorrect(world);
  runSeconds(world, 2.2);
  runSeconds(world, 30); // one customer runs out of patience and leaves
  let guard = 0;
  while (world.phase !== PHASE_OVER && guard < 40) {
    serveCorrect(world);
    runSeconds(world, 2.2);
    guard += 1;
  }
  return { screen: SCREEN_OVER, best: world.score };
}
