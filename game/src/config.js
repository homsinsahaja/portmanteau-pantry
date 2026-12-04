// Portmanteau Pantry — canvas, layout and tuning in one place.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const BEST_KEY = 'portmanteau-pantry-best';
export const CUSTOMERS_PER_DAY = 8;
export const HEARTS_START = 3;
export const PATIENCE_SECONDS = 28;
export const PANTRY_SIZE = 8;
export const POINTS_SERVE = 100;
export const POINTS_COMBO = 25;
export const POINTS_PATIENCE_MAX = 50;

/** Warm cafe palette: cream walls, wood, chalkboard, tomato-red accents. */
export const PALETTE = {
  wall: '#f7ead2',
  wallDark: '#e9d5ae',
  wood: '#8a5a33',
  woodDark: '#6b4423',
  board: '#2e4a3d',
  boardEdge: '#d9b36c',
  cream: '#fff8e7',
  ink: '#3b2a1a',
  inkSoft: '#6d543a',
  tile: '#fffdf6',
  tileEdge: '#c9a86a',
  tileSelected: '#ffd166',
  tileSelectedEdge: '#e09f3e',
  tileWrong: '#e4572e',
  tileRight: '#57a773',
  accent: '#e4572e',
  gold: '#f2a541',
  heart: '#e4572e',
  heartEmpty: '#d8c9ae',
  timer: '#57a773',
  timerLow: '#e4572e',
  button: '#e4572e',
  buttonText: '#fff8e7',
};

/** Ranks shown on the end-of-day screen, best first. */
export const RANKS = [
  { min: 1500, title: 'HEAD CHEF', blurb: 'The pantry bows to you.' },
  { min: 1100, title: 'SOUS CHEF', blurb: 'One blend away from the top.' },
  { min: 700, title: 'LINE COOK', blurb: 'Solid service, sharper blends next time.' },
  { min: 350, title: 'PREP COOK', blurb: 'Keep tasting — the words will click.' },
  { min: 0, title: 'DISHWASHER', blurb: 'Every chef starts at the sink.' },
];

export function rankFor(score) {
  for (const rank of RANKS) if (score >= rank.min) return rank;
  return RANKS[RANKS.length - 1];
}
