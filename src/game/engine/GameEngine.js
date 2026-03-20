import { applyMove } from './moveResolver.js';
import { applySpawn } from './spawnResolver.js';
import { isGameOver } from './gameOverCheck.js';

/**
 * @typedef {{ id: string, value: number }} Tile
 * @typedef {Array<Array<Tile|null>>} Board
 */

export class GameEngine {
  constructor({ N = 4 } = {}) {
    this.N = N;
    this._idCounter = 1;
  }

  newId() {
    const id = `t${this._idCounter}`;
    this._idCounter += 1;
    return id;
  }

  /** @param {{ next: () => number }} rng */
  newGame(rng) {
    const N = this.N;
    const board = Array.from({ length: N }, () => Array.from({ length: N }, () => null));
    let score = 0;
    const tileEvents = [];

    // Spawn 2 tiles into two different empty cells (AC-01).
    const empties = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) empties.push({ r, c });

    function chooseEmptyIndex() {
      const u = Math.min(0.999999, Math.max(0, rng.next()));
      return Math.floor(u * empties.length);
    }

    function spawnAt(indexInEmpties) {
      const chosen = empties.splice(indexInEmpties, 1)[0];
      const roll = rng.next();
      const value = roll < 0.9 ? 2 : 4;
      const tile = { id: this.newId(), value };
      board[chosen.r][chosen.c] = tile;
      tileEvents.push({ type: 'spawn', to: { r: chosen.r, c: chosen.c }, value });
    }

    spawnAt.call(this, chooseEmptyIndex());
    spawnAt.call(this, chooseEmptyIndex());

    return {
      moved: true,
      nextState: { N, board, score },
      tileEvents,
      overlayState: { winTriggered: false, gameOverTriggered: false },
      scoreDelta: 0,
    };
  }

  /**
   * @param {{ board: Board, score:number }} state
   * @param {{ type:'MOVE', dir:'up'|'down'|'left'|'right' }} action
   * @param {{ next: () => number }} rng
   */
  simulateTurn(state, action, rng) {
    if (!action || action.type !== 'MOVE') throw new Error('Only MOVE supported in simulateTurn');
    const dir = action.dir;

    const before = state.board;
    const moveResult = applyMove(before, dir, this.newId.bind(this));

    if (!moveResult.moved) {
      return {
        moved: false,
        nextState: { N: this.N, board: before, score: state.score },
        tileEvents: [],
        overlayState: { winTriggered: false, gameOverTriggered: false },
        scoreDelta: 0,
      };
    }

    // Spawn a tile on moved board.
    const spawnResult = applySpawn(moveResult.board, this.N, this.newId.bind(this), rng);
    const tileEvents = [...moveResult.tileEvents, ...spawnResult.tileEvents];

    const nextScore = state.score + moveResult.scoreDelta;

    const gameOverTriggered = isGameOver(spawnResult.board, this.N);
    return {
      moved: true,
      nextState: { N: this.N, board: spawnResult.board, score: nextScore },
      tileEvents,
      overlayState: {
        winTriggered: moveResult.winTriggered,
        gameOverTriggered,
      },
      scoreDelta: moveResult.scoreDelta,
    };
  }
}

