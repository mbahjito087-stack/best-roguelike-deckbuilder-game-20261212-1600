// Hand-in program for LANTERN BELOW (make.fun roguelike deckbuilder bounty).
//
//   node main.ts                          -> writes /output (grader)
//   MAKEFUN_OUTPUT_DIR=out node main.ts   -> writes ./out (local check)
//
// It copies this repo's game/ and screenshots/ into the output directory,
// then asks the kit's buildDossier to describe them in dossier.json. The
// caps below mirror the scorer's gate: at most 4 screenshots of 256 KiB,
// a dossier text of at most 160 KiB, and the platform's file/size limits.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`LANTERN BELOW handed in: dossier.json is ${dossier.length} bytes in ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused (${err.code ?? 'dossier'}): ${err.message}`);
    process.exit(1);
  }
  throw err;
}
