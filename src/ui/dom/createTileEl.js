import { getTileTheme } from '../../config/constants.js';

/**
 * Creates a tile element pair:
 * - outer: position + translate (slide animation target)
 * - inner: visuals + spawn/merge animations (scale animation target)
 */
export function createTileEl({ tileId, value }) {
  const outerEl = document.createElement('div');
  outerEl.className = 'tile';
  outerEl.dataset.tileId = tileId;

  const innerEl = document.createElement('div');
  innerEl.className = 'tile-inner';
  innerEl.textContent = String(value);

  const theme = getTileTheme(value);
  innerEl.style.background = theme.bg;
  innerEl.style.color = theme.fg;

  // Slightly smaller font for large values.
  const digits = String(value).length;
  innerEl.style.fontSize = digits >= 4 ? '22px' : digits === 3 ? '26px' : '32px';

  outerEl.appendChild(innerEl);

  // Ensure animation classes can be re-triggered.
  innerEl.addEventListener(
    'animationend',
    () => {
      innerEl.classList.remove('tile--spawn-in', 'tile--merge-pop');
    },
    { passive: true }
  );

  return { outerEl, innerEl };
}

