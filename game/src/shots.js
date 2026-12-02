// WORDNA screenshot scenes behind ?shot=start|play|end&seed=N. Each scene plays the
// REAL rules forward from a fresh game for a fixed script, so every frame is what a
// short game really looks like — and the same seed always gives the same frame.
import { createGame, submitGuess, targetOf } from './game.js';
import { chainForSeed } from './game.js';

// Fixed opening guesses for the play/end scenes: real words, mixed feedback.
const OPENING_GUESSES = ['crane', 'plant', 'stone'];

/**
 * Stage a scene on a fresh game: returns { game, screen } where screen is
 * 'start' | 'play' | 'end'. `seed` picks the mutation chain.
 */
export function stageShot(name, seed = 1) {
  const chain = chainForSeed(seed);
  const game = createGame(chain, 'random');
  if (name === 'play') {
    for (const word of OPENING_GUESSES) {
      const res = submitGuess(game, word);
      if (!res.ok || game.status !== 'playing') break;
    }
    return { game, screen: 'play' };
  }
  if (name === 'end') {
    for (const word of OPENING_GUESSES) {
      const res = submitGuess(game, word);
      if (!res.ok || game.status !== 'playing') break;
    }
    // Fourth guess: catch the live target — a real win on guess 4.
    if (game.status === 'playing') submitGuess(game, targetOf(game));
    return { game, screen: 'end' };
  }
  return { game, screen: 'start' };
}
