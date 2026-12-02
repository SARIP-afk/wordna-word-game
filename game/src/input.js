// WORDNA input — physical keyboard plus the on-screen keyboard, one callback each.
import { WORD_LEN } from './game.js';

/**
 * Wire keyboard input. `hooks` is { onLetter(ch), onBackspace(), onEnter() }.
 * Returns a detach function.
 */
export function wireInput(doc, hooks) {
  const onKeyDown = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^[a-zA-Z]$/.test(event.key)) {
      hooks.onLetter(event.key.toLowerCase());
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      hooks.onBackspace();
    } else if (event.key === 'Enter') {
      hooks.onEnter();
    }
  };
  doc.addEventListener('keydown', onKeyDown);
  const onClick = (event) => {
    const key = event.target.closest('.key');
    if (!key) return;
    const k = key.dataset.key;
    if (k === 'Enter') hooks.onEnter();
    else if (k === 'Backspace') hooks.onBackspace();
    else hooks.onLetter(k);
  };
  const kb = doc.getElementById('keyboard');
  kb.addEventListener('click', onClick);
  return () => {
    doc.removeEventListener('keydown', onKeyDown);
    kb.removeEventListener('click', onClick);
  };
}

/** Keep the typed buffer to at most one word; returns the trimmed buffer. */
export function typeLetter(current, ch) {
  if (current.length >= WORD_LEN) return current;
  return current + ch;
}
