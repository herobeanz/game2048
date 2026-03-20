export class InputController {
  /**
   * @param {{ boardRootEl: HTMLElement, onMoveRequested: (dir:'up'|'down'|'left'|'right')=>void }} params
   */
  constructor({ boardRootEl, onMoveRequested }) {
    this.boardRootEl = boardRootEl;
    this.onMoveRequested = onMoveRequested;

    this._touchStart = null;

    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._handleTouchStart = this._handleTouchStart.bind(this);
    this._handleTouchEnd = this._handleTouchEnd.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this._handleKeyDown);
    this.boardRootEl.addEventListener('touchstart', this._handleTouchStart, { passive: true });
    this.boardRootEl.addEventListener('touchend', this._handleTouchEnd, { passive: true });
  }

  detach() {
    window.removeEventListener('keydown', this._handleKeyDown);
    this.boardRootEl.removeEventListener('touchstart', this._handleTouchStart);
    this.boardRootEl.removeEventListener('touchend', this._handleTouchEnd);
  }

  _handleKeyDown(e) {
    // Anti-duplicate: ignore repeats
    if (e.repeat) return;

    const keyToDir = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };

    const dir = keyToDir[e.key];
    if (!dir) return;
    this.onMoveRequested(dir);
  }

  _handleTouchStart(e) {
    if (!e.changedTouches || e.changedTouches.length === 0) return;
    const t = e.changedTouches[0];
    this._touchStart = { x: t.clientX, y: t.clientY, time: performance.now() };
  }

  _handleTouchEnd(e) {
    if (!this._touchStart) return;
    if (!e.changedTouches || e.changedTouches.length === 0) return;

    const start = this._touchStart;
    this._touchStart = null;

    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const threshold = 28; // px
    if (dist < threshold) return;

    const dominanceRatio = 1.2;

    let dir = null;
    if (Math.abs(dx) >= Math.abs(dy) * dominanceRatio) {
      dir = dx > 0 ? 'right' : 'left';
    } else if (Math.abs(dy) >= Math.abs(dx) * dominanceRatio) {
      dir = dy > 0 ? 'down' : 'up';
    } else {
      // Diagonal / ambiguous swipe => ignore
      return;
    }

    this.onMoveRequested(dir);
  }
}

