export const GAME_CONFIG = {
  N: 4,
  tileGapPx: 8,
  slideMsDefault: 150,
  popMsDefault: 100,
  spawnMsDefault: 80,
  transitionTiming: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
};

// Classic 2048-ish colors; adjust freely later.
const TILE_THEME = {
  2: { bg: '#eee4da', fg: '#776e65' },
  4: { bg: '#ede0c8', fg: '#776e65' },
  8: { bg: '#f2b179', fg: '#f9f6f2' },
  16: { bg: '#f59563', fg: '#f9f6f2' },
  32: { bg: '#f67c5f', fg: '#f9f6f2' },
  64: { bg: '#f65e3b', fg: '#f9f6f2' },
  128: { bg: '#edcf72', fg: '#f9f6f2' },
  256: { bg: '#edcc61', fg: '#f9f6f2' },
  512: { bg: '#edc850', fg: '#f9f6f2' },
  1024: { bg: '#edc53f', fg: '#f9f6f2' },
  2048: { bg: '#edc22e', fg: '#f9f6f2' },
};

export function getTileTheme(value) {
  if (!Number.isFinite(value)) return { bg: '#cdc1b4', fg: '#776e65' };
  return TILE_THEME[value] ?? { bg: '#cdc1b4', fg: '#776e65' };
}

