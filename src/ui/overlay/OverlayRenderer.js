export class OverlayRenderer {
  /**
   * @param {{ boardRootEl: HTMLElement, onKeepGoing: ()=>void, onTryAgain: ()=>void, onNewGame: ()=>void }} params
   */
  constructor({ boardRootEl, onKeepGoing, onTryAgain, onNewGame }) {
    this.boardRootEl = boardRootEl;
    this.onKeepGoing = onKeepGoing;
    this.onTryAgain = onTryAgain;
    this.onNewGame = onNewGame;

    this.winOverlayEl = this._createOverlay();
    this.gameOverOverlayEl = this._createOverlay();

    this.boardRootEl.appendChild(this.winOverlayEl);
    this.boardRootEl.appendChild(this.gameOverOverlayEl);

    this._buildWinOverlay();
    this._buildGameOverOverlay();

    this._setVisibility(false, false);
  }

  _createOverlay() {
    const el = document.createElement('div');
    el.className = 'overlay';
    return el;
  }

  _buildWinOverlay() {
    this.winOverlayEl.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'overlay-card';

    const title = document.createElement('div');
    title.className = 'overlay-title';
    title.textContent = 'You reached 2048!';

    const subtitle = document.createElement('div');
    subtitle.className = 'overlay-subtitle';
    subtitle.textContent = 'Keep going or start a new game.';

    const actions = document.createElement('div');
    actions.className = 'overlay-actions';

    const keepBtn = document.createElement('button');
    keepBtn.className = 'btn';
    keepBtn.type = 'button';
    keepBtn.textContent = 'Keep playing';
    keepBtn.addEventListener('click', () => this.onKeepGoing());

    const newBtn = document.createElement('button');
    newBtn.className = 'btn';
    newBtn.type = 'button';
    newBtn.textContent = 'New game';
    newBtn.addEventListener('click', () => this.onNewGame());

    actions.appendChild(keepBtn);
    actions.appendChild(newBtn);

    card.appendChild(title);
    card.appendChild(subtitle);
    card.appendChild(actions);
    this.winOverlayEl.appendChild(card);
    this.winKeepBtnEl = keepBtn;
  }

  _buildGameOverOverlay() {
    this.gameOverOverlayEl.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'overlay-card';

    const title = document.createElement('div');
    title.className = 'overlay-title';
    title.textContent = 'Game Over';

    const subtitle = document.createElement('div');
    subtitle.className = 'overlay-subtitle';
    subtitle.innerHTML = 'Score: <span id="go-score">0</span> · Best: <span id="go-best">0</span>';

    const actions = document.createElement('div');
    actions.className = 'overlay-actions';

    const tryAgainBtn = document.createElement('button');
    tryAgainBtn.className = 'btn';
    tryAgainBtn.type = 'button';
    tryAgainBtn.textContent = 'Try again';
    tryAgainBtn.addEventListener('click', () => this.onTryAgain());

    const newBtn = document.createElement('button');
    newBtn.className = 'btn';
    newBtn.type = 'button';
    newBtn.textContent = 'New game';
    newBtn.addEventListener('click', () => this.onNewGame());

    actions.appendChild(tryAgainBtn);
    actions.appendChild(newBtn);

    card.appendChild(title);
    card.appendChild(subtitle);
    card.appendChild(actions);
    this.gameOverOverlayEl.appendChild(card);

    this.goScoreEl = subtitle.querySelector('#go-score');
    this.goBestEl = subtitle.querySelector('#go-best');
    this.gameOverTryAgainBtnEl = tryAgainBtn;
  }

  /**
   * @param {{ winVisible:boolean, gameOverVisible:boolean, score:number, bestScore:number }} state
   */
  render({ winVisible, gameOverVisible, score, bestScore }) {
    this.goScoreEl.textContent = String(score ?? 0);
    this.goBestEl.textContent = String(bestScore ?? 0);
    this._setVisibility(winVisible, gameOverVisible);
  }

  _setVisibility(winVisible, gameOverVisible) {
    this.winOverlayEl.classList.toggle('overlay--visible', Boolean(winVisible));
    this.gameOverOverlayEl.classList.toggle('overlay--visible', Boolean(gameOverVisible));

    if (winVisible && this.winKeepBtnEl) this.winKeepBtnEl.focus({ preventScroll: true });
    if (gameOverVisible && this.gameOverTryAgainBtnEl) {
      this.gameOverTryAgainBtnEl.focus({ preventScroll: true });
    }
  }
}

