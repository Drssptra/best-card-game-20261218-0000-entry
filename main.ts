// Lanternfall: Duel of the Nine Bells — make.fun entry program (Node 22+, stdlib only).
//
// The game itself is the static page in game/index.html (one file, no network, no
// external assets): a lantern-lit card battler against the Bellkeeper AI. This
// program hands the entry in: it copies game/ and screenshots/ from beside this
// file into the output directory ($MAKEFUN_OUTPUT_DIR, default /output) and
// writes dossier.json there with the vendored make.fun library, under the same
// caps the scorer uses.
//
// Play locally:  node serve.ts        then open http://localhost:8080
// Test dossier:  MAKEFUN_OUTPUT_DIR=/tmp/card-out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the kit starter / scorer gate: dossier text budget, at most four
// screenshots of 256 KiB each, and the game/ tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Lanternfall dossier written to ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
