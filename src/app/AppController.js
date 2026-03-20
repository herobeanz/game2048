import { GAME_CONFIG } from '../config/constants.js';
import { BoardRenderer } from '../ui/render/BoardRenderer.js';
import { InputController } from '../input/InputController.js';
import { OverlayRenderer } from '../ui/overlay/OverlayRenderer.js';
import { GameEngine } from '../game/engine/GameEngine.js';
import { BestScoreStore } from '../persistence/bestScoreStore.js';
import { createRuntimeRng } from './createRng.js';

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
}

export class AppController {
  /**
   * @param {{ boardRootEl: HTMLElement, scoreEl: HTMLElement, bestScoreEl: HTMLElement }} params
   */
  constructor({ boardRootEl, scoreEl, bestScoreEl }) {
    this.boardRootEl = boardRootEl;
    this.scoreEl = scoreEl;
    this.bestScoreEl = bestScoreEl;

    this.engine = new GameEngine({ N: GAME_CONFIG.N });
    this.bestScoreStore = new BestScoreStore();
    this.runtimeRng = createRuntimeRng();

    this.animationOptions = {
      reducedMotion: prefersReducedMotion(),
      slideMs: GAME_CONFIG.slideMsDefault,
      popMs: GAME_CONFIG.popMsDefault,
      spawnMs: GAME_CONFIG.spawnMsDefault,
    };

    this.renderer = new BoardRenderer({ boardRootEl: this.boardRootEl, N: GAME_CONFIG.N });

    this.overlay = new OverlayRenderer({
      boardRootEl: this.boardRootEl,
      onKeepGoing: () => this._handleKeepGoing(),
      onTryAgain: () => this._handleNewGame(),
      onNewGame: () => this._handleNewGame(),
    });

    this.input = new InputController({
      boardRootEl: this.boardRootEl,
      onMoveRequested: (dir) => this._handleMoveRequested(dir),
    });
    this.input.attach();

    this.unlockTimer = null;
    this.pendingResumeLockMs = 0;

    const bestScore = this.bestScoreStore.loadBestScore();

    /** @type {import('../game/engine/GameEngine.js').Board} */
    const emptyBoard = Array.from({ length: GAME_CONFIG.N }, () => Array.from({ length: GAME_CONFIG.N }, () => null));

    this.state = {
      N: GAME_CONFIG.N,
      board: emptyBoard,
      score: 0,
      bestScore,
      phase: 'playing',
      overlays: { winVisible: false, gameOverVisible: false },
      hasWonThisGame: false,
    };
  }

  start() {
    this._renderHud();
    this._handleNewGame();
  }

  _renderHud() {
    this.scoreEl.textContent = String(this.state.score ?? 0);
    this.bestScoreEl.textContent = String(this.state.bestScore ?? 0);
  }

  _renderFrame({ tileEvents }) {
    this.renderer.render(
      this.state,
      tileEvents ?? [],
      this.animationOptions
    );
    this.overlay.render({
      winVisible: this.state.overlays.winVisible,
      gameOverVisible: this.state.overlays.gameOverVisible,
      score: this.state.score,
      bestScore: this.state.bestScore,
    });
    this._renderHud();
  }

  _clearUnlockTimer() {
    if (this.unlockTimer) {
      clearTimeout(this.unlockTimer);
      this.unlockTimer = null;
    }
  }

  _handleNewGame() {
    this._clearUnlockTimer();
    this.pendingResumeLockMs = 0;

    // Reset state machine for new ván.
    this.state.phase = 'updating';
    this.state.overlays.winVisible = false;
    this.state.overlays.gameOverVisible = false;
    this.state.score = 0;
    this.state.hasWonThisGame = false;
    this.state.bestScore = this.bestScoreStore.current;

    const result = this.engine.newGame(this.runtimeRng);
    this.state.board = result.nextState.board;
    this.state.score = result.nextState.score;

    this._renderFrame({ tileEvents: result.tileEvents });

    if (this.animationOptions.reducedMotion) {
      this.state.phase = 'playing';
      return;
    }

    // Input lock only as long as initial spawns are visible.
    const lockMs = Math.max(this.animationOptions.spawnMs, 0);
    this.unlockTimer = window.setTimeout(() => {
      if (this.state.phase === 'updating') this.state.phase = 'playing';
    }, lockMs);
  }

  _handleKeepGoing() {
    if (this.state.phase !== 'win-overlay') return;
    this._clearUnlockTimer();
    this.state.overlays.winVisible = false;
    if (this.animationOptions.reducedMotion) {
      this.state.phase = 'playing';
    } else {
      // Keep input locked until the previous move animations likely finish.
      this.state.phase = 'updating';
      const lockMs = Math.max(0, this.pendingResumeLockMs || 0);
      this.unlockTimer = window.setTimeout(() => {
        if (this.state.phase === 'updating') this.state.phase = 'playing';
      }, lockMs);
      this.pendingResumeLockMs = 0;
    }
    // Board remains as-is; just hide overlay.
    this.overlay.render({
      winVisible: false,
      gameOverVisible: this.state.overlays.gameOverVisible,
      score: this.state.score,
      bestScore: this.state.bestScore,
    });
  }

  _handleMoveRequested(dir) {
    if (this.state.phase !== 'playing') return;

    this.state.phase = 'updating';
    this._clearUnlockTimer();

    const result = this.engine.simulateTurn(
      this.state,
      { type: 'MOVE', dir },
      this.runtimeRng
    );

    if (!result.moved) {
      // Move invalid => board/score unchanged, no spawn.
      this.state.phase = 'playing';
      return;
    }

    // Update core state.
    this.state.board = result.nextState.board;
    this.state.score = result.nextState.score;

    // Best score update after merges (MVP behavior).
    if (this.state.score > this.state.bestScore) {
      this.state.bestScore = this.bestScoreStore.saveBestScore(this.state.score);
    }

    const { winTriggered, gameOverTriggered } = result.overlayState;

    // Overlay precedence: first win overlay, then game over.
    if (winTriggered && !this.state.hasWonThisGame) {
      this.state.hasWonThisGame = true;
      this.state.overlays.winVisible = true;
      this.state.overlays.gameOverVisible = false;
      this.state.phase = 'win-overlay';

      this.pendingResumeLockMs = Math.max(
        this.animationOptions.slideMs,
        this.animationOptions.popMs,
        this.animationOptions.spawnMs
      );

      this._renderFrame({ tileEvents: result.tileEvents });
      return;
    }

    if (gameOverTriggered) {
      this.state.overlays.gameOverVisible = true;
      this.state.overlays.winVisible = false;
      this.state.phase = 'game-over';

      this._renderFrame({ tileEvents: result.tileEvents });
      return;
    }

    // Normal move.
    this.state.overlays.winVisible = false;
    this.state.overlays.gameOverVisible = false;

    this._renderFrame({ tileEvents: result.tileEvents });

    if (this.animationOptions.reducedMotion) {
      this.state.phase = 'playing';
      return;
    }

    const lockMs = Math.max(
      this.animationOptions.slideMs,
      this.animationOptions.popMs,
      this.animationOptions.spawnMs
    );

    this.unlockTimer = window.setTimeout(() => {
      if (this.state.phase === 'updating') this.state.phase = 'playing';
    }, lockMs);
  }
}

