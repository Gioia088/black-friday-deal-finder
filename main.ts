// Black Friday Deal Finder 2026 (Node 22, standard library only): a static site of 33 real Black Friday and
// Cyber Monday deals, each checked by hand on Nov 27, 2026 against its store's own page (or a reputable deal roundup),
// with store link, sale price, usual price and check time; search, category/store/discount filters and four sort
// orders; a phone layout. The site is this directory's app/ folder, plain static files a browser opens at
// app/index.html — nothing it runs, styles or shows loads over the network, and each deal links out to its store.
// The program hands it in: it copies app/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads (screenshots, the first load's files and bytes, and the source),
// with the vendored make.fun library. Leave vendor/makefun-frontend.ts as it is: the scorer requires dossier.json
// to be byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer refuses an entry with more than 4 screenshots or any one over 256 KiB, so check the
// screenshots up front and fail fast with a readable error instead of handing in a refused entry.
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f))
  : [];
if (shots.length === 0) throw new Error('no screenshots in screenshots/ (need 1-4 PNG or JPEG shots of the site running)');
if (shots.length > 4) throw new Error(`too many screenshots: ${shots.length} (max 4)`);
for (const shot of shots) {
  const bytes = statSync(join(shotsDir, shot)).size;
  if (bytes > 262144) throw new Error(`screenshot ${shot} is ${bytes} bytes (max 262144); recompress it before handing in`);
}

// Same fail-fast check for app/: at most 993 files and directories, at most 16 MiB.
const appDir = join(here, 'app');
let appEntries = 0;
let appBytes = 0;
const walk = (dir: string): void => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    appEntries += 1;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else appBytes += statSync(p).size;
  }
};
walk(appDir);
if (appEntries > 993) throw new Error(`app/ has ${appEntries} files and directories (max 993)`);
if (appBytes > 16777216) throw new Error(`app/ is ${appBytes} bytes (max 16777216)`);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
