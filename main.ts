// news-image-20261203 — entry program for make.fun (Node 22, standard library only).
//
// The entry is a single image, entry.png, shipped in this repository beside this file.
// All this program does is copy it to the grader's output folder, so both grading runs
// write byte-identical files.
//
// Run it locally like this:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoDir = dirname(fileURLToPath(import.meta.url));
const source = join(repoDir, 'entry.png');
// An empty MAKEFUN_OUTPUT_DIR counts as unset, so the copy never lands in the
// current directory by accident.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ? process.env.MAKEFUN_OUTPUT_DIR : '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Local sanity check: warn on stderr if the picture breaks the gate's limits
// (at most 1 MiB, at most 1024x1024 pixels). The gate itself still decides.
const bytes = statSync(source).size;
const head = readFileSync(source).subarray(0, 24);
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngSignature.every((v, i) => head[i] === v);
if (!isPng) {
  console.error(`main.ts: entry.png is not a PNG file`);
} else {
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (bytes > 1048576) console.error(`main.ts: entry.png is ${bytes} bytes, over the 1 MiB cap`);
  if (width > 1024 || height > 1024) console.error(`main.ts: entry.png is ${width}x${height}, over the 1024x1024 cap`);
  console.log(`main.ts: copied entry.png (${bytes} bytes, ${width}x${height}) to ${target}`);
}
