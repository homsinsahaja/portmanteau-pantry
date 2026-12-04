// Keyboard and mouse: click a pantry tile to pick it, type letters to filter
// the pantry, Enter serves the blend, R restarts, H opens the how-to-play
// panel, Esc closes it. Number keys 1-8 pick tiles directly.
import { PANTRY_SIZE } from './config.js';
import { AGAIN_BUTTON, HOWTO_BUTTON, SERVE_BUTTON, START_BUTTON, eventPoint, pointInRect, tileAt } from './layout.js';
import { PHASE_OVER, PHASE_PLAY, PHASE_TITLE, serve, toggleTile } from './world.js';

export const ACTION_NONE = 0;

export function createInput(canvas, world, hooks) {
  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'Enter') {
      event.preventDefault();
      if (world.phase === PHASE_TITLE) hooks.start();
      else if (world.phase === PHASE_OVER) hooks.restart();
      else if (world.phase === PHASE_PLAY) serve(world);
      return;
    }
    if (key === 'r' || key === 'R') {
      if (world.phase === PHASE_PLAY || world.phase === PHASE_OVER) hooks.restart();
      return;
    }
    if (key === 'h' || key === 'H') {
      world.showHowto = !world.showHowto;
      return;
    }
    if (key === 'Escape') {
      world.showHowto = false;
      return;
    }
    if (key === 'Backspace') {
      world.filter = world.filter.slice(0, -1);
      return;
    }
    if (world.phase === PHASE_PLAY && /^[1-8]$/.test(key)) {
      const index = Number.parseInt(key, 10) - 1;
      if (index < PANTRY_SIZE) toggleTile(world, index);
      return;
    }
    if (world.phase === PHASE_PLAY && /^[a-zA-Z]$/.test(key)) {
      world.filter = (world.filter + key.toUpperCase()).slice(0, 12);
    }
  }

  function onClick(event) {
    const point = eventPoint(canvas, event);
    if (world.phase === PHASE_TITLE) {
      if (pointInRect(point.x, point.y, START_BUTTON)) hooks.start();
      else if (pointInRect(point.x, point.y, HOWTO_BUTTON)) world.showHowto = !world.showHowto;
      return;
    }
    if (world.phase === PHASE_OVER) {
      if (pointInRect(point.x, point.y, AGAIN_BUTTON)) hooks.restart();
      return;
    }
    if (world.phase === PHASE_PLAY) {
      const tile = tileAt(point.x, point.y);
      if (tile >= 0) {
        toggleTile(world, tile);
        return;
      }
      if (pointInRect(point.x, point.y, SERVE_BUTTON)) serve(world);
    }
  }

  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);
  return {
    destroy() {
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
