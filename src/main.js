import { AppController } from './app/AppController.js';

const boardRootEl = document.getElementById('board-root');
if (!boardRootEl) throw new Error('Missing #board-root');

const scoreEl = document.getElementById('score-el');
if (!scoreEl) throw new Error('Missing #score-el');

const bestScoreEl = document.getElementById('best-score-el');
if (!bestScoreEl) throw new Error('Missing #best-score-el');

const app = new AppController({ boardRootEl, scoreEl, bestScoreEl });
app.start();

