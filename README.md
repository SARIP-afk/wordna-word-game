# WORDNA — the word that mutates

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/SARIP-afk/wordna-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/SARIP-afk/wordna-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WORDNA is a 5-letter guessing game with a living target: the hidden word **mutates after every guess**. Guess a word, get green/yellow/grey feedback — then the target changes one letter and becomes a new valid word (PLANT → PLANK → FLANK → FLAME). Catch the live word within 6 guesses, before it slips away.

## The twist

You are not solving one word, you are hunting a moving one. A green letter can turn grey next round, because the word you just cornered mutated. The strip above the board shows the word's evolution (past generations struck through, the live one still ?????), and a banner announces every mutation: which position changed and what it became. Two once-per-game powers help: **PEEK** shows which position the next mutation will hit, and **ANTIDOTE** reveals one letter of the live word.

## Rules

- Guess a 5-letter English word (725-word dictionary, 41 hand-checked mutation chains).
- Green = right letter, right spot. Yellow = in the word, wrong spot. Grey = not in the word. Colours are judged against the target as it was when you guessed.
- After each guess (unless you won or ran out), the target walks one step along its chain — exactly one letter changes.
- Win by guessing the live word within 6 guesses. Score: (7 − guesses used) × 150, +100 if you never used ANTIDOTE. Daily mode shares one chain a day; Random deals a new chain every game. Wins and streaks are kept in localStorage.

## Controls

Physical keyboard (type, Enter to submit, Backspace to delete) or the on-screen keyboard. PEEK and ANTIDOTE buttons sit above the keyboard.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Static files only — no build step, no network requests, no install.

## Structure

- `game/index.html` — page shell, start and end panels
- `game/styles.css` — dark DNA-lab theme
- `game/src/main.js` — bootstrap, modes, stats
- `game/src/game.js` — pure rules: feedback, mutation, powers, score
- `game/src/render.js` — DOM rendering (board, chain strip, banner, keyboard)
- `game/src/input.js` — physical + on-screen keyboard
- `game/src/shots.js` — deterministic start / play / end scenes for screenshots
- `game/src/words.js` — 725-word guess dictionary
- `game/src/chains.js` — 41 mutation chains (each step changes exactly one letter)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

## Screenshots

`shots.json` lists the three scenes (`?shot=start|play|end&seed=1`); `screenshots/` holds their renders.

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
