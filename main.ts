// WORDNA hand-in (Node 22, standard library only).
//
// The game itself is plain static files under game/ (game/index.html and its ES
// modules, no library, no network request). This program hands it in: it copies
// game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored make.fun
// library (vendor/makefun-game.ts, copied unchanged from the kit's starter).
//
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import * as fs from 'node:fs';
import path from 'node:path';

import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const root = decodeURIComponent(new URL('.', import.meta.url).pathname);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the gate scorer (reference/gate.json). text_max_bytes is the only
// one that trims the dossier text; the rest reject the entry outright — more
// than 4 screenshots, any screenshot over 256 KiB, game/ over 993 entries or
// 48 MiB in total, or any path under game/ longer than 1000 bytes. game/,
// screenshots/ and dossier.json share /output's own 1000-entry cap, so the
// game files must leave room for the rest.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

fs.mkdirSync(outDir, { recursive: true });
fs.cpSync(path.join(root, 'game'), path.join(outDir, 'game'), { recursive: true });
fs.mkdirSync(path.join(outDir, 'screenshots'), { recursive: true });
const shotsDir = path.join(root, 'screenshots');
if (fs.existsSync(shotsDir)) {
  fs.cpSync(shotsDir, path.join(outDir, 'screenshots'), { recursive: true });
}

try {
  fs.writeFileSync(
    path.join(outDir, 'dossier.json'),
    buildDossier(outDir, dossierCaps),
  );
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier stops at its first refusal; its message names the file and
    // the cap it is over. The grader keeps a run's output from you, so a
    // local run (above) is where you read this before you submit.
    console.error('main.ts: could not write dossier.json: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
