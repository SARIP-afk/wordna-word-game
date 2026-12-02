// WORDNA rendering — turns game state into DOM. No rules live here, only display.
import { MAX_GUESSES, WORD_LEN, keyboardColors, scoreOf, targetOf } from './game.js';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Build the static skeleton once: board tiles, keyboard keys, overlays. */
export function buildShell(doc) {
  const board = doc.getElementById('board');
  for (let r = 0; r < MAX_GUESSES; r++) {
    const row = doc.createElement('div');
    row.className = 'row';
    row.id = `row-${r}`;
    for (let c = 0; c < WORD_LEN; c++) {
      const tile = doc.createElement('div');
      tile.className = 'tile';
      tile.id = `tile-${r}-${c}`;
      row.appendChild(tile);
    }
    board.appendChild(row);
  }
  const kb = doc.getElementById('keyboard');
  KEY_ROWS.forEach((letters, ri) => {
    const krow = doc.createElement('div');
    krow.className = 'key-row';
    if (ri === 2) {
      const enter = doc.createElement('button');
      enter.className = 'key wide';
      enter.textContent = 'ENTER';
      enter.dataset.key = 'Enter';
      krow.appendChild(enter);
    }
    for (const ch of letters) {
      const key = doc.createElement('button');
      key.className = 'key';
      key.textContent = ch.toUpperCase();
      key.dataset.key = ch;
      krow.appendChild(key);
    }
    if (ri === 2) {
      const back = doc.createElement('button');
      back.className = 'key wide';
      back.textContent = '⌫';
      back.dataset.key = 'Backspace';
      krow.appendChild(back);
    }
    kb.appendChild(krow);
  });
}

/** The evolution strip: every past target word, then ????? for the live one. */
function renderChain(doc, game) {
  const strip = doc.getElementById('chain-strip');
  strip.innerHTML = '';
  for (let g = 0; g <= game.gen; g++) {
    if (g > 0) {
      const arrow = doc.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      strip.appendChild(arrow);
    }
    const chip = doc.createElement('span');
    chip.className = 'chain-chip' + (g === game.gen ? ' current' : ' past');
    chip.textContent = g === game.gen ? '?????' : game.chain[g].toUpperCase();
    chip.title = g === game.gen ? 'Current word — still hidden' : `Generation ${g + 1}`;
    strip.appendChild(chip);
  }
  doc.getElementById('gen-badge').textContent = `GEN ${game.gen + 1}`;
  doc.getElementById('gen-badge').title = `The word is on generation ${game.gen + 1} of its chain`;
}

/** The mutation banner: what just changed, or the standing hint. */
function renderBanner(doc, game) {
  const banner = doc.getElementById('banner');
  if (game.status === 'won') {
    banner.className = 'banner win';
    banner.textContent = `WORD CAUGHT! ${game.message} Score: ${scoreOf(game)}`;
    return;
  }
  if (game.status === 'lost') {
    banner.className = 'banner lose';
    banner.textContent = game.message;
    return;
  }
  const m = game.lastMutation;
  if (m) {
    banner.className = 'banner mutated';
    banner.textContent =
      `MUTATION! Position ${m.pos + 1}: ${m.oldLetter.toUpperCase()} → ${m.newLetter.toUpperCase()} — ` +
      `${m.from.toUpperCase()} became ${m.to.toUpperCase()}. The word shifted!`;
  } else {
    banner.className = 'banner calm';
    banner.textContent = 'Guess the 5-letter word — but beware: it mutates after every guess.';
  }
}

/** Board tiles: submitted guesses keep their colours; the live row shows typing. */
function renderBoard(doc, game, current) {
  for (let r = 0; r < MAX_GUESSES; r++) {
    const guess = game.guesses[r];
    for (let c = 0; c < WORD_LEN; c++) {
      const tile = doc.getElementById(`tile-${r}-${c}`);
      tile.className = 'tile';
      tile.textContent = '';
      if (guess) {
        tile.textContent = guess.word[c].toUpperCase();
        tile.classList.add(guess.colors[c]);
        tile.title = `Judged vs generation ${guess.gen + 1}`;
      } else if (r === game.guesses.length && game.status === 'playing') {
        tile.textContent = (current[c] ?? '').toUpperCase();
        if (current[c]) tile.classList.add('typing');
        if (game.peekedPos === c) tile.classList.add('peeked');
        if (game.revealed[c]) {
          tile.textContent = game.revealed[c].toUpperCase();
          tile.classList.add('revealed');
        }
      }
    }
    const row = doc.getElementById(`row-${r}`);
    row.classList.toggle('active', r === game.guesses.length && game.status === 'playing');
  }
}

/** On-screen keyboard colours follow the best feedback each letter has earned. */
function renderKeyboard(doc, game) {
  const best = keyboardColors(game);
  for (const key of doc.querySelectorAll('#keyboard .key')) {
    const ch = key.dataset.key;
    key.classList.remove('green', 'yellow', 'grey');
    if (ch.length === 1 && best[ch]) key.classList.add(best[ch]);
  }
}

function renderPowers(doc, game) {
  const peek = doc.getElementById('power-peek');
  const antidote = doc.getElementById('power-antidote');
  peek.disabled = game.status !== 'playing' || game.peekLeft <= 0;
  antidote.disabled = game.status !== 'playing' || game.antidoteLeft <= 0;
  peek.textContent = game.peekLeft > 0 ? 'PEEK (1)' : 'PEEK (used)';
  antidote.textContent = game.antidoteLeft > 0 ? 'ANTIDOTE (1)' : 'ANTIDOTE (used)';
  const hint = doc.getElementById('power-hint');
  if (game.peekedPos !== null) {
    hint.textContent = `PEEK: the next mutation hits position ${game.peekedPos + 1}.`;
  } else if (Object.keys(game.revealed).length > 0) {
    const shown = Object.entries(game.revealed)
      .map(([p, l]) => `position ${Number(p) + 1} is ${l.toUpperCase()}`)
      .join(', ');
    hint.textContent = `ANTIDOTE: ${shown}.`;
  } else {
    hint.textContent = 'PEEK shows where the word will mutate next. ANTIDOTE reveals one letter.';
  }
}

/** End overlay: result, score breakdown, the full mutation chain, stats. */
function renderEnd(doc, game, stats) {
  const overlay = doc.getElementById('end-overlay');
  if (game.status === 'playing') {
    overlay.classList.add('hidden');
    return;
  }
  overlay.classList.remove('hidden');
  doc.getElementById('end-title').textContent = game.status === 'won'
    ? 'WORD CAUGHT!'
    : 'THE WORD ESCAPED';
  doc.getElementById('end-sub').textContent = game.status === 'won'
    ? `You caught ${targetOf(game).toUpperCase()} in ${game.guesses.length} ${game.guesses.length === 1 ? 'guess' : 'guesses'} — before it could mutate away.`
    : `The final word was ${targetOf(game).toUpperCase()}. It mutated ${game.gen} ${game.gen === 1 ? 'time' : 'times'} while you chased it.`;
  const score = scoreOf(game);
  doc.getElementById('end-score').textContent = game.status === 'won'
    ? `Score: ${score}  ·  (${MAX_GUESSES + 1 - game.guesses.length} × 150 for speed${game.antidoteLeft > 0 ? ' + 100 antidote saved' : ''})`
    : 'Score: 0 — the word got away this time.';
  doc.getElementById('end-chain').textContent = game.chain.slice(0, game.gen + 1).join('  →  ');
  doc.getElementById('end-stats').textContent =
    `Wins: ${stats.wins}  ·  Streak: ${stats.streak}  ·  Best streak: ${stats.best}  ·  Played: ${stats.played}`;
}

/** One call repaints everything from state. `current` is the in-progress typed word. */
export function renderAll(doc, game, current, stats) {
  renderChain(doc, game);
  renderBanner(doc, game);
  renderBoard(doc, game, current);
  renderKeyboard(doc, game);
  renderPowers(doc, game);
  renderEnd(doc, game, stats);
}

/** A short-lived message line under the board (invalid word, power used, ...). */
export function toast(doc, text) {
  const el = doc.getElementById('toast');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2600);
}
