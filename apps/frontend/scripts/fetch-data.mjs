// Puts the LiGre Knowledge Base (.rete) in public/data/, where the interface reads it.
//
//   pnpm run data                      the build in a ligre_lemmabank checkout next to this repository
//                                      (python scripts/build_rete.py), or else the latest release
//   pnpm run data <path or URL>        that file, e.g. a release:
//   https://github.com/ligre-lod/ligre_lemmabank/releases/download/vX.Y.Z/ligre.rete
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, '../public/data/ligre.rete');
const sibling = resolve(here, '../../../../ligre_lemmabank/rete/ligre.rete');
const latest = 'https://github.com/ligre-lod/ligre_lemmabank/releases/latest/download/ligre.rete';

const exists = (path) => stat(path).then(() => true, () => false);
const source = process.argv[2] ?? process.env.LIGRE_RETE ?? ((await exists(sibling)) ? sibling : latest);

await mkdir(dirname(target), { recursive: true });
if (/^https?:\/\//.test(source)) {
  console.log(`downloading ${source}...`);
  const response = await fetch(source);
  if (!response.ok) throw new Error(`${source}: HTTP ${response.status}`);
  await writeFile(target, Buffer.from(await response.arrayBuffer()));
} else {
  await copyFile(resolve(source), target);
}
console.log(`wrote ${target} (${((await stat(target)).size / 1e6).toFixed(1)} MB) from ${source}`);
