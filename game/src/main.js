// WORDNA bootstrap — start screen, game loop wiring, stats, screenshot scenes.
// The rules live in game.js; this file only connects them to the page.
import { CHAINS } from './chains.js';
import {
  createGame, submitGuess, usePeek, useAntidote,
  chainForSeed, dailySeed, targetOf,
} from './game.js';
import { buildShell, renderAll, toast } from './render.js';
import { wireInput, typeLetter } from './input.js';
import { stageShot } from './shots.js';

const STATS_KEY = 'wordna-stats-v1';
const freshStats = () => ({ wins: 0, streak: 0, best: 0, played: 0 });

function loadStats() {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return freshStats();
    return { ...freshStats(), ...JSON.parse(raw) };
  } catch {
    return freshStats();
  }
}

function saveStats(stats) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch { /* private mode */ }
}

function show(id, visible) {
  document.getElementById(id).classList.toggle('hidden', !visible);
}

function main() {
  buildShell(document);
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') ?? '1') || 1;

  // ---- Screenshot scenes: ?shot=start|play|end&seed=N (deterministic) ----
  if (shot === 'start' || shot === 'play' || shot === 'end') {
    const { game, screen } = stageShot(shot, seed);
    show('start-overlay', screen === 'start');
    // Representative stats for the staged end screen.
    const stats = { wins: 12, streak: 3, best: 5, played: 20 };
    renderAll(document, game, '', stats);
    document.getElementById('start-best').textContent =
      `Best streak: ${stats.best}  ·  Wins: ${stats.wins}`;
    return;
  }

  // ---- Normal play ----
  let stats = loadStats();
  let game = null;
  let current = '';
  let mode = 'random';

  const startGame = (nextMode) => {
    mode = nextMode;
    const chain = mode === 'daily'
      ? chainForSeed(dailySeed())
      : CHAINS[Math.floor(Math.random() * CHAINS.length)];
    game = createGame(chain, mode);
    current = '';
    show('start-overlay', false);
    show('end-overlay', false);
    document.getElementById('mode-label').textContent =
      mode === 'daily' ? 'DAILY WORD' : 'RANDOM WORD';
    renderAll(document, game, current, stats);
  };

  document.getElementById('btn-daily').addEventListener('click', () => startGame('daily'));
  document.getElementById('btn-random').addEventListener('click', () => startGame('random'));
  document.getElementById('btn-again').addEventListener('click', () => startGame(mode));
  document.getElementById('btn-how').addEventListener('click', () => {
    show('start-overlay', true);
    document.getElementById('btn-daily').focus();
  });
  document.getElementById('power-peek').addEventListener('click', () => {
    if (!game) return;
    const res = usePeek(game);
    toast(document, res.ok ? `PEEK: the next mutation hits position ${res.pos + 1}.` : res.error);
    renderAll(document, game, current, stats);
  });
  document.getElementById('power-antidote').addEventListener('click', () => {
    if (!game) return;
    const res = useAntidote(game);
    toast(document, res.ok
      ? `ANTIDOTE: position ${res.pos + 1} is ${res.letter.toUpperCase()}.`
      : res.error);
    renderAll(document, game, current, stats);
  });

  wireInput(document, {
    onLetter: (ch) => {
      if (!game || game.status !== 'playing') return;
      current = typeLetter(current, ch);
      renderAll(document, game, current, stats);
    },
    onBackspace: () => {
      if (!game) return;
      current = current.slice(0, -1);
      renderAll(document, game, current, stats);
    },
    onEnter: () => {
      if (!game) return;
      if (game.status !== 'playing') return;
      if (current.length < 5) {
        toast(document, 'Type a 5-letter word first.');
        return;
      }
      const res = submitGuess(game, current);
      if (!res.ok) {
        toast(document, res.error);
        return;
      }
      current = '';
      if (game.status !== 'playing') {
        stats.played += 1;
        if (game.status === 'won') {
          stats.wins += 1;
          stats.streak += 1;
          stats.best = Math.max(stats.best, stats.streak);
        } else {
          stats.streak = 0;
        }
        saveStats(stats);
      }
      renderAll(document, game, current, stats);
    },
  });

  // Behind the start overlay, show a fresh random board so the page is never blank.
  game = createGame(CHAINS[Math.floor(Math.random() * CHAINS.length)], 'random');
  renderAll(document, game, '', stats);
  document.getElementById('start-best').textContent =
    stats.played > 0 ? `Best streak: ${stats.best}  ·  Wins: ${stats.wins}` : 'First time? The twist is the fun — read the rules below.';
}

main();
