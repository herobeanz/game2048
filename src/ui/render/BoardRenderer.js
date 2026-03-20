import { GAME_CONFIG, getTileTheme } from '../../config/constants.js';
import { createTileEl } from '../dom/createTileEl.js';

/**
 * DOM board renderer that follows the rendering contract:
 * - Board container is positioned `relative`.
 * - Each tile is a `div`:
 *   - outer tile: `position:absolute` + `transform: translate(x,y)` (slide)
 *   - inner tile: animated scale for spawn/merge pop
 * - Maintains `tileId -> element` mapping so tiles can be updated without re-creating.
 */
export class BoardRenderer {
  /**
   * @param {{ boardRootEl: HTMLElement, N?: number, tileGapPx?: number }} params
   */
  constructor({ boardRootEl, N = GAME_CONFIG.N, tileGapPx = GAME_CONFIG.tileGapPx }) {
    this.boardRootEl = boardRootEl;
    this.N = N;
    this.tileGapPx = tileGapPx;

    this.tileElsById = new Map(); // Map<string, { outerEl, innerEl }>

    this.boardEl = document.createElement('div');
    this.boardEl.className = 'board';

    // Root already has size from CSS; we just create a child positioned layer.
    this.boardRootEl.classList.add('board-root');
    this.boardRootEl.innerHTML = '';
    this.boardRootEl.appendChild(this.boardEl);

    // Make the boardEl fill boardRootEl.
    this.boardEl.style.position = 'relative';
    this.boardEl.style.width = '100%';
    this.boardEl.style.height = '100%';

    this.tileSizePx = 0;
    this._updateTileMetrics = this._updateTileMetrics.bind(this);

    this.resizeObserver = new ResizeObserver(this._updateTileMetrics);
    this.resizeObserver.observe(this.boardRootEl);
    this._updateTileMetrics();
  }

  /**
   * @param {{ N:number, board: Array<Array<{id:string,value:number}|null>> }} state
   * @param {Array<{ type:'move'|'merge'|'spawn', to?: {r:number,c:number}, from?: {r:number,c:number}, newValue?: number }>} tileEvents
   * @param {{ reducedMotion:boolean, slideMs:number, popMs:number, spawnMs:number }} animationOptions
   */
  render(state, tileEvents, animationOptions) {
    const reducedMotion = Boolean(animationOptions?.reducedMotion);
    const slideMs = Number.isFinite(animationOptions?.slideMs)
      ? animationOptions.slideMs
      : GAME_CONFIG.slideMsDefault;
    const popMs = Number.isFinite(animationOptions?.popMs)
      ? animationOptions.popMs
      : GAME_CONFIG.popMsDefault;
    const spawnMs = Number.isFinite(animationOptions?.spawnMs)
      ? animationOptions.spawnMs
      : GAME_CONFIG.spawnMsDefault;

    // Update CSS custom properties for animation durations.
    // Outer elements don't use these, but inner animations do.
    this.boardRootEl.style.setProperty('--pop-ms', `${popMs}ms`);
    this.boardRootEl.style.setProperty('--spawn-ms', `${spawnMs}ms`);

    // Compute animation target ids from tileEvents + next state tiles at `to`.
    const mergePopIds = new Set();
    const spawnInIds = new Set();
    for (const evt of tileEvents || []) {
      if (evt?.type === 'merge' && evt.to) {
        const t = state.board?.[evt.to.r]?.[evt.to.c];
        if (t?.id) mergePopIds.add(t.id);
      } else if (evt?.type === 'spawn' && evt.to) {
        const t = state.board?.[evt.to.r]?.[evt.to.c];
        if (t?.id) spawnInIds.add(t.id);
      }
    }

    // Build desired set of tiles from state.
    /** @type {Map<string, {r:number,c:number,value:number}>} */
    const desiredTiles = new Map();
    for (let r = 0; r < this.N; r++) {
      for (let c = 0; c < this.N; c++) {
        const tile = state.board?.[r]?.[c];
        if (!tile) continue;
        desiredTiles.set(tile.id, { r, c, value: tile.value });
      }
    }

    // Remove tiles no longer in state.
    /** @type {Set<string>} */
    const createdTileIds = new Set();

    for (const [tileId, els] of this.tileElsById.entries()) {
      if (!desiredTiles.has(tileId)) {
        els.outerEl.remove();
        this.tileElsById.delete(tileId);
      }
    }

    // Create missing tiles.
    for (const [tileId, info] of desiredTiles.entries()) {
      if (this.tileElsById.has(tileId)) continue;
      const { outerEl, innerEl } = createTileEl({ tileId, value: info.value });
      this.boardEl.appendChild(outerEl);
      this.tileElsById.set(tileId, { outerEl, innerEl });
      createdTileIds.add(tileId);
    }

    // Update positions + visuals.
    for (const [tileId, info] of desiredTiles.entries()) {
      const els = this.tileElsById.get(tileId);
      if (!els) continue;

      // Slide position via translate on the outer tile.
      const x = info.c * (this.tileSizePx + this.tileGapPx);
      const y = info.r * (this.tileSizePx + this.tileGapPx);

      els.outerEl.style.width = `${this.tileSizePx}px`;
      els.outerEl.style.height = `${this.tileSizePx}px`;

      const shouldSlide = !reducedMotion && !createdTileIds.has(tileId);
      els.outerEl.style.transitionProperty = reducedMotion ? 'none' : 'transform';
      els.outerEl.style.transitionDuration = reducedMotion ? '0ms' : `${shouldSlide ? slideMs : 0}ms`;
      els.outerEl.style.transitionTimingFunction = GAME_CONFIG.transitionTiming;
      els.outerEl.style.transform = `translate(${x}px, ${y}px)`;

      // Update inner value + theme (in case value changed by merge).
      const valueStr = String(info.value);
      if (els.innerEl.textContent !== valueStr) els.innerEl.textContent = valueStr;
      const theme = getTileTheme(info.value);
      els.innerEl.style.background = theme.bg;
      els.innerEl.style.color = theme.fg;

      const digits = valueStr.length;
      els.innerEl.style.fontSize = digits >= 4 ? '22px' : digits === 3 ? '26px' : '32px';

      // Trigger spawn/pop animations on the inner element.
      if (!reducedMotion && spawnInIds.has(tileId)) {
        els.innerEl.classList.remove('tile--spawn-in');
        // Force reflow so CSS animation restarts.
        void els.innerEl.offsetWidth;
        els.innerEl.classList.add('tile--spawn-in');
      }
      if (!reducedMotion && mergePopIds.has(tileId)) {
        els.innerEl.classList.remove('tile--merge-pop');
        void els.innerEl.offsetWidth;
        els.innerEl.classList.add('tile--merge-pop');
      }
    }
  }

  _updateTileMetrics() {
    const size = this.boardRootEl.clientWidth;
    // Ensure tile size never goes negative (small screens).
    const tileSize = (size - (this.N - 1) * this.tileGapPx) / this.N;
    this.tileSizePx = Math.max(0, tileSize);
  }
}

