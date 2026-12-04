// The menu: every dish is a real portmanteau — two ingredient words blended
// into one. The customer gives only the clue (a short definition); the player
// finds the two pantry words that blend into it. All words are original picks
// of common English blends, none copied from another game.
export const DISHES = [
  {
    id: 'brunch', blend: 'BRUNCH', parts: ['BREAKFAST', 'LUNCH'],
    clue: 'a late-morning meal, too late for breakfast, too early for lunch',
    serve: 'Eggs meet midday — brunch is served!',
  },
  {
    id: 'cronut', blend: 'CRONUT', parts: ['CROISSANT', 'DONUT'],
    clue: 'a flaky pastry ring, fried like a donut, layered like a croissant',
    serve: 'Buttery layers, sugary ring — cronut!',
  },
  {
    id: 'mocktail', blend: 'MOCKTAIL', parts: ['MOCK', 'COCKTAIL'],
    clue: 'a fancy mixed drink with all the garnish and none of the alcohol',
    serve: 'Shaken, not stirred — and zero proof!',
  },
  {
    id: 'spork', blend: 'SPORK', parts: ['SPOON', 'FORK'],
    clue: 'one utensil that scoops like a spoon and stabs like a fork',
    serve: 'Scoop and stab in a single bite!',
  },
  {
    id: 'smog', blend: 'SMOG', parts: ['SMOKE', 'FOG'],
    clue: 'hazy air hanging over a city, half smoke and half fog',
    serve: 'Thick as pea soup — smog, bottled fresh!',
  },
  {
    id: 'motel', blend: 'MOTEL', parts: ['MOTOR', 'HOTEL'],
    clue: 'a roadside place to sleep, built for drivers passing through',
    serve: 'Park, sleep, drive on — motel!',
  },
  {
    id: 'glamping', blend: 'GLAMPING', parts: ['GLAMOROUS', 'CAMPING'],
    clue: 'sleeping outdoors with a real bed, fairy lights and room service',
    serve: 'Tents with thread counts — glamping!',
  },
  {
    id: 'brinner', blend: 'BRINNER', parts: ['BREAKFAST', 'DINNER'],
    clue: 'pancakes and eggs served as the evening meal',
    serve: 'Syrup at sunset — brinner!',
  },
  {
    id: 'dunch', blend: 'DUNCH', parts: ['DINNER', 'LUNCH'],
    clue: 'a big meal squeezed between lunch and dinner',
    serve: 'Neither lunch nor dinner — dunch!',
  },
  {
    id: 'staycation', blend: 'STAYCATION', parts: ['STAY', 'VACATION'],
    clue: 'a holiday spent at home, no suitcase required',
    serve: 'No passport, all the rest — staycation!',
  },
  {
    id: 'frenemy', blend: 'FRENEMY', parts: ['FRIEND', 'ENEMY'],
    clue: 'someone who smiles at you and competes with you at the same time',
    serve: 'Sweet smile, sharp elbows — frenemy!',
  },
  {
    id: 'chillax', blend: 'CHILLAX', parts: ['CHILL', 'RELAX'],
    clue: 'to unwind completely, feet up, not a care in the world',
    serve: 'Feet up, worries down — chillax!',
  },
  {
    id: 'guesstimate', blend: 'GUESSTIMATE', parts: ['GUESS', 'ESTIMATE'],
    clue: 'a rough number, half guess and half careful estimate',
    serve: 'Close enough to count — guesstimate!',
  },
  {
    id: 'sitcom', blend: 'SITCOM', parts: ['SITUATION', 'COMEDY'],
    clue: 'a funny show about everyday life, same couch every week',
    serve: 'Laugh track included — sitcom!',
  },
  {
    id: 'romcom', blend: 'ROMCOM', parts: ['ROMANTIC', 'COMEDY'],
    clue: 'a love story that keeps making you laugh',
    serve: 'Kisses and punchlines — romcom!',
  },
  {
    id: 'podcast', blend: 'PODCAST', parts: ['IPOD', 'BROADCAST'],
    clue: 'a radio show you download and listen to anywhere',
    serve: 'On air, in your pocket — podcast!',
  },
  {
    id: 'webcam', blend: 'WEBCAM', parts: ['WEB', 'CAMERA'],
    clue: 'a little camera that puts your face on the internet',
    serve: 'Smile, you are streaming — webcam!',
  },
  {
    id: 'emoticon', blend: 'EMOTICON', parts: ['EMOTION', 'ICON'],
    clue: 'a tiny face made of punctuation that shows how you feel',
    serve: 'Feelings in two keystrokes — emoticon!',
  },
  {
    id: 'workaholic', blend: 'WORKAHOLIC', parts: ['WORK', 'ALCOHOLIC'],
    clue: 'someone hooked on the job, answering emails at midnight',
    serve: 'One more spreadsheet — workaholic!',
  },
  {
    id: 'netizen', blend: 'NETIZEN', parts: ['INTERNET', 'CITIZEN'],
    clue: 'a citizen of the internet, at home in every forum',
    serve: 'Logged in for life — netizen!',
  },
];

/** Every ingredient word in the pantry pool, for drawing distractors. */
export const ALL_PARTS = DISHES.flatMap((dish) => dish.parts);

/**
 * Build one customer's pantry: the dish's two true parts plus distractors
 * drawn from other dishes' parts, shuffled. Distractors never include either
 * true part, so exactly one pair blends into the dish.
 */
export function buildPantry(dish, random, size = 8) {
  const pool = ALL_PARTS.filter((word) => !dish.parts.includes(word));
  const distractors = [];
  const seen = new Set(dish.parts);
  const shuffledPool = pool.slice();
  for (let i = shuffledPool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [shuffledPool[i], shuffledPool[j]] = [shuffledPool[j], shuffledPool[i]];
  }
  for (const word of shuffledPool) {
    if (distractors.length >= size - 2) break;
    if (seen.has(word)) continue;
    seen.add(word);
    distractors.push(word);
  }
  const tiles = dish.parts.concat(distractors);
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return tiles;
}

/** True when the two picked tiles are exactly the dish's two parts. */
export function isCorrectBlend(dish, picked) {
  if (picked.length !== 2) return false;
  const wanted = dish.parts.slice().sort().join('|');
  return picked.slice().sort().join('|') === wanted;
}
