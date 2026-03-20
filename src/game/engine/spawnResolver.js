/**
 * Choose empty cell and spawn a new tile.
 *
 * @param {Array<Array<{id:string,value:number}|null>>} board
 * @param {number} N
 * @param {() => string} newId
 * @param {{ next: () => number }} rng
 * @returns {{ board: Array<Array<{id:string,value:number}|null>>, tileEvents: Array<{type:'spawn', to:{r:number,c:number}, value:number}>}}
 */
export function applySpawn(board, N, newId, rng) {
  /** @type {Array<{r:number,c:number}>} */
  const empties = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (!board[r][c]) empties.push({ r, c });
    }
  }
  if (empties.length === 0) {
    return { board, tileEvents: [] };
  }

  const idx = Math.floor(Math.min(0.999999, Math.max(0, rng.next()))) * empties.length;
  const chosen = empties[Math.min(empties.length - 1, idx)];

  const roll = rng.next(); // [0,1)
  const value = roll < 0.9 ? 2 : 4;
  const tile = { id: newId(), value };
  board[chosen.r][chosen.c] = tile;

  return {
    board,
    tileEvents: [{ type: 'spawn', to: { r: chosen.r, c: chosen.c }, value }],
  };
}

