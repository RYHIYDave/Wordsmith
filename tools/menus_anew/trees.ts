// The talent trees' things as raw pictures: node --import tsx tools/menus_anew/trees.ts <out dir> [class ...]; then trees.py packs them.
import { mkdirSync, writeFileSync } from 'node:fs';
import { TREES, paintTree } from '../../src/art/menu_trees';
const [dir, ...only] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const c in TREES) if (!only.length || only.includes(c)) TREES[c].forEach((t, i) => {
  const px = paintTree(t);
  writeFileSync(`${dir}/${c}~${i}~${t.path}.rgba`, Buffer.concat([Buffer.from(Uint32Array.of(px.w, px.h).buffer), Buffer.from((px.d as Uint8ClampedArray).buffer ?? px.d)]));
});
