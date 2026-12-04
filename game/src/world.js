// Portmanteau Pantry — the day shift: customers, pantry, patience, scoring.
// Pure logic, no drawing: render.js paints whatever this holds.
import {
  CUSTOMERS_PER_DAY, HEARTS_START, PANTRY_SIZE, PATIENCE_SECONDS,
  POINTS_COMBO, POINTS_PATIENCE_MAX, POINTS_SERVE,
} from './config.js';
import { DISHES, buildPantry, isCorrectBlend } from './words.js';
import { pickN } from './rng.js';

export const EVENT_SERVED = 1;
export const EVENT_WRONG = 2;
export const EVENT_LEFT = 4;
export const EVENT_OVER = 8;

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_OVER = 'over';

const FEEDBACK_SECONDS = 1.8;

/** A fresh day: 8 dishes in shuffled order, first customer seated. */
export function createWorld(random) {
  const world = {
    random,
    phase: PHASE_TITLE,
    showHowto: false,
    dayDishes: [],
    customerIndex: 0,
    dish: null,
    pantry: [],
    selected: [],
    filter: '',
    patience: PATIENCE_SECONDS,
    hearts: HEARTS_START,
    score: 0,
    coins: 0,
    combo: 0,
    bestCombo: 0,
    served: 0,
    left: 0,
    wrong: 0,
    feedback: null, // { kind: 'good' | 'bad' | 'left', text, t }
    lastBlend: null, // the dish just served, shown in the feedback banner
    dayDone: false,
  };

  world.startDay = function startDay() {
    world.dayDishes = pickN(DISHES, CUSTOMERS_PER_DAY, world.random);
    world.customerIndex = 0;
    world.hearts = HEARTS_START;
    world.score = 0;
    world.coins = 0;
    world.combo = 0;
    world.bestCombo = 0;
    world.served = 0;
    world.left = 0;
    world.wrong = 0;
    world.feedback = null;
    world.lastBlend = null;
    world.dayDone = false;
    world.phase = PHASE_PLAY;
    seatCustomer(world);
  };

  world.reset = function reset() {
    world.phase = PHASE_TITLE;
    world.showHowto = false;
    world.dayDishes = [];
    world.customerIndex = 0;
    world.dish = null;
    world.pantry = [];
    world.selected = [];
    world.filter = '';
    world.patience = PATIENCE_SECONDS;
    world.hearts = HEARTS_START;
    world.score = 0;
    world.coins = 0;
    world.combo = 0;
    world.bestCombo = 0;
    world.served = 0;
    world.left = 0;
    world.wrong = 0;
    world.feedback = null;
    world.lastBlend = null;
    world.dayDone = false;
  };

  return world;
}

/** Seat the next customer: fresh pantry, full patience, no selection. */
export function seatCustomer(world) {
  world.dish = world.dayDishes[world.customerIndex];
  world.pantry = buildPantry(world.dish, world.random, PANTRY_SIZE);
  world.selected = [];
  world.filter = '';
  world.patience = PATIENCE_SECONDS;
}

/** Tiles the current filter lets through (empty filter shows all). */
export function visibleTiles(world) {
  if (!world.filter) return world.pantry.map((_, i) => i);
  const needle = world.filter.toUpperCase();
  return world.pantry
    .map((word, i) => (word.startsWith(needle) ? i : -1))
    .filter((i) => i >= 0);
}

export function toggleTile(world, index) {
  if (world.phase !== PHASE_PLAY || world.feedback) return false;
  if (!visibleTiles(world).includes(index)) return false;
  const at = world.selected.indexOf(index);
  if (at >= 0) world.selected.splice(at, 1);
  else if (world.selected.length < 2) world.selected.push(index);
  else world.selected = [world.selected[1], index];
  return true;
}

/** Serve the two selected tiles. Returns an event mask. */
export function serve(world) {
  if (world.phase !== PHASE_PLAY || world.feedback) return 0;
  if (world.selected.length !== 2) return 0;
  const picked = world.selected.map((i) => world.pantry[i]);
  if (isCorrectBlend(world.dish, picked)) {
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    const patienceBonus = Math.round((world.patience / PATIENCE_SECONDS) * POINTS_PATIENCE_MAX);
    const earned = POINTS_SERVE + POINTS_COMBO * (world.combo - 1) + patienceBonus;
    world.score += earned;
    world.coins += earned;
    world.served += 1;
    world.lastBlend = world.dish;
    world.feedback = { kind: 'good', text: `+${earned} — ${world.dish.serve}`, t: FEEDBACK_SECONDS };
    return EVENT_SERVED;
  }
  world.wrong += 1;
  world.combo = 0;
  world.hearts -= 1;
  world.selected = [];
  world.feedback = {
    kind: 'bad',
    text: `${picked.join(' + ')} is not a real dish — the customer frowns. −1 heart`,
    t: FEEDBACK_SECONDS,
  };
  if (world.hearts <= 0) return EVENT_WRONG; // the day ends when the feedback fades
  return EVENT_WRONG;
}

/** Advance patience and feedback timers. Returns an event mask. */
export function stepWorld(world, dt) {
  if (world.phase !== PHASE_PLAY) return 0;
  let events = 0;
  if (world.feedback) {
    world.feedback.t -= dt;
    if (world.feedback.t <= 0) {
      const wasGood = world.feedback.kind === 'good';
      const wasLeft = world.feedback.kind === 'left';
      const wasBad = world.feedback.kind === 'bad';
      world.feedback = null;
      world.lastBlend = null;
      if (wasGood || wasLeft) {
        if (world.hearts <= 0) {
          endDay(world);
          events |= EVENT_OVER;
        } else events |= advanceCustomer(world);
      } else if (wasBad && world.hearts <= 0) {
        endDay(world);
        events |= EVENT_OVER;
      }
    }
    return events;
  }
  world.patience -= dt;
  if (world.patience <= 0) {
    world.patience = 0;
    world.left += 1;
    world.combo = 0;
    world.hearts -= 1;
    world.feedback = {
      kind: 'left',
      text: `Out of patience — the customer storms off hungry. −1 heart`,
      t: FEEDBACK_SECONDS,
    };
    if (world.hearts <= 0) return EVENT_LEFT; // the day ends when the feedback fades
    return EVENT_LEFT;
  }
  return events;
}

/** Move to the next customer, or end the day when the shift is done. */
export function advanceCustomer(world) {
  world.customerIndex += 1;
  if (world.customerIndex >= world.dayDishes.length) {
    world.phase = PHASE_OVER;
    world.dayDone = true;
    return EVENT_OVER;
  }
  seatCustomer(world);
  return 0;
}

export function endDay(world) {
  world.phase = PHASE_OVER;
  world.dayDone = true;
}
