/**
 * @param {Array<Array<{id:string,value:number}|null>>} board
 * @param {number} N
 */
export function isGameOver(board, N) {
  // If any empty cell exists => not game over
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (!board[r][c]) return false;
    }
  }

  // Check adjacent equal values (horizontal + vertical)
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const cur = board[r][c];
      if (!cur) continue;

      if (c + 1 < N) {
        const right = board[r][c + 1];
        if (right && right.value === cur.value) return false;
      }

      if (r + 1 < N) {
        const down = board[r + 1][c];
        if (down && down.value === cur.value) return false;
      }
    }
  }

  return true;
}

