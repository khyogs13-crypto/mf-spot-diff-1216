// SECOND CABINET entry hand-in (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html plus its ES modules, no library, no
// network request at run time). This program copies game/ and screenshots/ to
// /output and writes /output/dossier.json with the kit's vendored
// buildDossier, exactly the shape the kit starter uses.
//
// The curator swore both cabinets match; the dossier is how the judge checks
// whether the accusation holds. Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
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

// The scorer's own caps: dossier text 160 KiB, at most 4 screenshots of at
// most 256 KiB each, game/ at most 993 entries and 48 MiB, paths <= 1000 bytes.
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
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((f) => !f.startsWith('.')).sort()
    : [];
  console.log(`second-cabinet: dossier.json written (${dossier.length} bytes), cover=${shots[0] ?? 'none'}, screenshots=${shots.length}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`second-cabinet: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
