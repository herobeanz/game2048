const BEST_SCORE_KEY = '2048.bestScore';

function parseBestScore(value) {
  const n = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

export class BestScoreStore {
  constructor() {
    this._bestScore = 0;
    this._hasLoaded = false;
  }

  loadBestScore() {
    if (this._hasLoaded) return this._bestScore;
    this._bestScore = parseBestScore(window.localStorage?.getItem(BEST_SCORE_KEY));
    this._hasLoaded = true;
    return this._bestScore;
  }

  /**
   * Saves only if `score` is higher.
   * @param {number} score
   * @returns {number} current best score (after possible update)
   */
  saveBestScore(score) {
    const s = Math.max(0, Math.floor(Number(score ?? 0)));
    if (!Number.isFinite(s)) return this._bestScore;

    if (!this._hasLoaded) this.loadBestScore();
    if (s <= this._bestScore) return this._bestScore;

    this._bestScore = s;
    try {
      window.localStorage?.setItem(BEST_SCORE_KEY, String(s));
    } catch {
      // Ignore localStorage quota/security failures in MVP.
    }
    return this._bestScore;
  }

  get current() {
    if (!this._hasLoaded) this.loadBestScore();
    return this._bestScore;
  }
}

