/**
 * Move/merge without spawn.
 * Returns a new board, scoreDelta, merge events, and winTriggered.
 *
 * Tile identity is preserved for moved tiles; merge creates new tile id.
 */

/**
 * @typedef {{ id: string, value: number }} Tile
 * @typedef {Array<Array<Tile|null>>} Board
 * @typedef {{ type:'merge', to:{r:number,c:number}, from:{r:number,c:number}, newValue:number }} MergeTileEvent
 */

const DIRS = new Set(['up', 'down', 'left', 'right']);

/**
 * @param {Board} board
 * @param {'up'|'down'|'left'|'right'} dir
 * @param {() => string} newId
 */
export function applyMove(board, dir, newId) {
  if (!DIRS.has(dir)) throw new Error(`Invalid dir: ${dir}`);
  const N = board.length;

  /** @type {Board} */
  const newBoard = Array.from({ length: N }, () => Array.from({ length: N }, () => null));
  /** @type {MergeTileEvent[]} */
  const tileEvents = [];
  let scoreDelta = 0;
  let winTriggered = false;

  /**
   * Returns line coordinate list in movement order: index 0 is the "front" (destination side).
   * @param {number} fixed
   * @returns {Array<{r:number,c:number}>}
   */
  function getLineCoords(fixed) {
    if (dir === 'left') {
      // row fixed, col 0..N-1
      return Array.from({ length: N }, (_, i) => ({ r: fixed, c: i }));
    }
    if (dir === 'right') {
      // row fixed, col N-1..0
      return Array.from({ length: N }, (_, i) => ({ r: fixed, c: N - 1 - i }));
    }
    if (dir === 'up') {
      // col fixed, row 0..N-1
      return Array.from({ length: N }, (_, i) => ({ r: i, c: fixed }));
    }
    // dir === 'down'
    return Array.from({ length: N }, (_, i) => ({ r: N - 1 - i, c: fixed }));
  }

  // Process each line (row for left/right, col for up/down)
  for (let fixed = 0; fixed < N; fixed++) {
    const coords = getLineCoords(fixed);
    /** @type {Array<{tile:Tile, from:{r:number,c:number}}>} */
    const nonEmpty = [];

    for (let i = 0; i < N; i++) {
      const { r, c } = coords[i];
      const tile = board[r][c];
      if (!tile) continue;
      nonEmpty.push({ tile, from: { r, c } });
    }

    /** @type {Tile[]} */
    const outputTiles = [];
    /** @type {Array<{tile:Tile, from:{r:number,c:number}}>} */
    const outputEntries = [];

    // Merge scan: each tile merges at most once per move.
    for (let i = 0; i < nonEmpty.length; i++) {
      const cur = nonEmpty[i];
      const next = nonEmpty[i + 1];

      if (next && cur.tile.value === next.tile.value) {
        const mergedTile = { id: newId(), value: cur.tile.value * 2 };
        scoreDelta += mergedTile.value;
        if (mergedTile.value >= 2048) winTriggered = true;

        const toIndex = outputTiles.length;
        const toCoord = coords[toIndex];

        tileEvents.push({
          type: 'merge',
          from: { r: cur.from.r, c: cur.from.c },
          to: { r: toCoord.r, c: toCoord.c },
          newValue: mergedTile.value,
        });

        outputTiles.push(mergedTile);
        outputEntries.push({ tile: mergedTile, from: { r: toCoord.r, c: toCoord.c } });
        i++; // skip next (ensures max 1 merge per tile per move)
      } else {
        outputTiles.push(cur.tile);
        outputEntries.push({ tile: cur.tile, from: cur.from });
      }
    }

    // Write back outputTiles into the board at coords order.
    for (let i = 0; i < N; i++) {
      const { r, c } = coords[i];
      newBoard[r][c] = outputTiles[i] ?? null;
    }
  }

  // Determine moved by comparing old/new boards by tile presence+id+value.
  let moved = false;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const a = board[r][c];
      const b = newBoard[r][c];
      if (!a && !b) continue;
      if (!a || !b) {
        moved = true;
        break;
      }
      if (a.id !== b.id || a.value !== b.value) {
        moved = true;
        break;
      }
    }
    if (moved) break;
  }

  return { board: newBoard, moved, scoreDelta, tileEvents, winTriggered };
}

