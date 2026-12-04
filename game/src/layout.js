// Shared screen geometry: the pantry grid and the serve button, so the
// renderer and the mouse input agree on exactly where every tile sits.
import { PANTRY_SIZE, VIEW } from './config.js';

export const PANTRY = {
  cols: 4,
  rows: 2,
  x: 90,
  y: 430,
  gapX: 18,
  gapY: 16,
  tileW: 272,
  tileH: 76,
};

export const SERVE_BUTTON = { x: 490, y: 620, w: 300, h: 56 };
export const HOWTO_BUTTON = { x: 490, y: 560, w: 300, h: 52 };
export const START_BUTTON = { x: 490, y: 492, w: 300, h: 56 };
export const AGAIN_BUTTON = { x: 490, y: 560, w: 300, h: 56 };

/** Pixel rect of pantry tile `index` (row-major, 4 across). */
export function tileRect(index) {
  const col = index % PANTRY.cols;
  const row = Math.floor(index / PANTRY.cols);
  return {
    x: PANTRY.x + col * (PANTRY.tileW + PANTRY.gapX),
    y: PANTRY.y + row * (PANTRY.tileH + PANTRY.gapY),
    w: PANTRY.tileW,
    h: PANTRY.tileH,
  };
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

/** Which pantry tile, if any, sits under canvas point (px, py). */
export function tileAt(px, py) {
  for (let i = 0; i < PANTRY_SIZE; i += 1) {
    if (pointInRect(px, py, tileRect(i))) return i;
  }
  return -1;
}

/** Convert a mouse event on the canvas to view coordinates (1280x720). */
export function eventPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}
