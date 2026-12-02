// WORDNA core rules — pure logic, no DOM. A 5-letter guessing game whose hidden
// word MUTATES: after every guess the target walks one step along its mutation
// chain (each step changes exactly one letter). The player chases a moving word.
import { WORD_SET } from './words.js';
import { CHAINS } from './chains.js';

export const WORD_LEN = 5;
export const MAX_GUESSES = 6;

/** Standard green / yellow / grey feedback, duplicates handled Wordle-style. */
export function feedback(guess, target) {
  const colors = Array(WORD_LEN).fill('grey');
  const remaining = {};
  for (let i = 0; i < WORD_LEN; i++) {
    if (guess[i] === target[i]) colors[i] = 'green';
    else remaining[target[i]] = (remaining[target[i]] ?? 0) + 1;
  }
  for (let i = 0; i < WORD_LEN; i++) {
    if (colors[i] === 'green') continue;
    const letter = guess[i];
    if (remaining[letter] > 0) {
      colors[i] = 'yellow';
      remaining[letter] -= 1;
    }
  }
  return colors;
}

/** The one position where two chain neighbours differ (the mutation site). */
export function mutationSite(from, to) {
  for (let i = 0; i < WORD_LEN; i++) if (from[i] !== to[i]) return i;
  return -1;
}

/** A fresh game on one mutation chain. `mode` is 'daily' or 'random'. */
export function createGame(chain, mode = 'random') {
  return {
    mode,
    chain: [...chain],
    gen: 0, // generation: index of the current target inside the chain
    guesses: [], // { word, colors, gen } — gen is the target generation it was judged against
    status: 'playing', // 'playing' | 'won' | 'lost'
    lastMutation: null, // { from, to, pos, oldLetter, newLetter } after a mutation
    peekLeft: 1,
    peekedPos: null, // position the next mutation will hit (once PEEK is used)
    antidoteLeft: 1,
    revealed: {}, // pos -> letter, from ANTIDOTE
    message: '',
  };
}

export function targetOf(game) {
  return game.chain[game.gen];
}

export function nextTargetOf(game) {
  return game.chain[Math.min(game.gen + 1, game.chain.length - 1)];
}

/**
 * Submit a guess. Returns { ok, error? }. On success the guess is scored against
 * the CURRENT target, then — unless the game ended — the target mutates one step.
 */
export function submitGuess(game, rawWord) {
  if (game.status !== 'playing') return { ok: false, error: 'Game is over — start a new round.' };
  const word = rawWord.toLowerCase();
  if (word.length !== WORD_LEN) return { ok: false, error: `Type a ${WORD_LEN}-letter word.` };
  if (!WORD_SET.has(word)) return { ok: false, error: `"${word.toUpperCase()}" is not in the word list.` };
  const target = targetOf(game);
  const colors = feedback(word, target);
  game.guesses.push({ word, colors, gen: game.gen });
  game.peekedPos = null;
  if (word === target) {
    game.status = 'won';
    game.message = 'Caught it before it could mutate away!';
    return { ok: true, won: true };
  }
  if (game.guesses.length >= MAX_GUESSES) {
    game.status = 'lost';
    game.message = `Out of guesses — the word escaped as ${targetOf(game).toUpperCase()}.`;
    return { ok: true, lost: true };
  }
  // The twist: the word mutates — one letter changes, new valid word.
  const from = target;
  game.gen += 1;
  const to = targetOf(game);
  const pos = mutationSite(from, to);
  game.lastMutation = { from, to, pos, oldLetter: from[pos], newLetter: to[pos] };
  game.message = '';
  return { ok: true, mutated: true };
}

/** PEEK: once per game, reveal which position the NEXT mutation will change. */
export function usePeek(game) {
  if (game.status !== 'playing') return { ok: false, error: 'Game is over.' };
  if (game.peekLeft <= 0) return { ok: false, error: 'PEEK already used.' };
  if (game.gen + 1 >= game.chain.length) return { ok: false, error: 'The word cannot mutate further.' };
  game.peekLeft -= 1;
  game.peekedPos = mutationSite(targetOf(game), nextTargetOf(game));
  return { ok: true, pos: game.peekedPos };
}

/** ANTIDOTE: once per game, reveal one letter of the CURRENT target. */
export function useAntidote(game) {
  if (game.status !== 'playing') return { ok: false, error: 'Game is over.' };
  if (game.antidoteLeft <= 0) return { ok: false, error: 'ANTIDOTE already used.' };
  const target = targetOf(game);
  const known = new Set(Object.keys(game.revealed).map(Number));
  for (const g of game.guesses) {
    g.colors.forEach((c, i) => { if (c === 'green') known.add(i); });
  }
  for (let i = 0; i < WORD_LEN; i++) {
    if (!known.has(i)) {
      game.antidoteLeft -= 1;
      game.revealed[i] = target[i];
      return { ok: true, pos: i, letter: target[i] };
    }
  }
  return { ok: false, error: 'Every letter is already known.' };
}

/** End-of-game score: fewer guesses is better; a saved ANTIDOTE is worth +100. */
export function scoreOf(game) {
  if (game.status !== 'won') return 0;
  const used = game.guesses.length;
  return (MAX_GUESSES + 1 - used) * 150 + (game.antidoteLeft > 0 ? 100 : 0);
}

/** Letter -> best colour seen so far, for the on-screen keyboard. */
export function keyboardColors(game) {
  const best = {};
  const rank = { grey: 0, yellow: 1, green: 2 };
  for (const g of game.guesses) {
    g.word.split('').forEach((letter, i) => {
      const c = g.colors[i];
      if (!best[letter] || rank[c] > rank[best[letter]]) best[letter] = c;
    });
  }
  return best;
}

/** Pick a chain deterministically from an integer seed. */
export function chainForSeed(seed) {
  const i = ((seed % CHAINS.length) + CHAINS.length) % CHAINS.length;
  return CHAINS[i];
}

/** Daily seed: YYYYMMDD as an integer, so everyone shares one chain a day. */
export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}
