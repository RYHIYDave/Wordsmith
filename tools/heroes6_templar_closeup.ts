// THE TEMPLAR'S HANDS AND CENSER, CLOSE (heroes6, 18 Dec 2026): her right fist with the chain through it, her open left hand
// behind the ward, and the censer, each drawn alone (only that piece of her, and the chain) five times bigger, so its
// fingers can be counted and its shape seen; one PNG each, cropped.
//   npx tsx tools/heroes6_templar_closeup.ts <out dir> <move> <frame> [turn]
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { matronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';
import { Sculpt, draw } from '../src/dev/sculpt';
import type { Prim } from '../src/dev/sculpt';
import { FRIEND_RIM } from '../src/art/hero3_knight';

const [out, mv, fr, tn] = process.argv.slice(2);
const m = (mv ?? 'idle') as MMove;
const f = Number(fr ?? 0);
const turn = Number(tn ?? 0);
const fig = matronAt(m, f, turn);
const K = 5;
const HAND = new Set(['wrist', 'wrap', 'fist', 'fingers', 'knuckle', 'thumb', 'palm', 'finger']);
const parts: [string, (p: Prim) => boolean, string][] = [
  ['fist', (p) => (p.piece.startsWith('armR') && HAND.has(p.tag ?? '')) || p.piece === 'chain', 'fist'],
  ['open_hand', (p) => p.piece === 'armL' && HAND.has(p.tag ?? ''), 'palm'],
  ['censer', (p) => p.piece === 'censer' || p.piece === 'chain', 'body'],
];
fs.mkdirSync(out, { recursive: true });
for (const [name, keep, at] of parts) {
  const mid = (fig.sc.prims.find((p) => keep(p) && p.tag === at) as unknown as { c: number[] }).c;
  const sp = (p: readonly number[]): [number, number, number] => [(p[0] - mid[0]) * K, (p[1] - mid[1]) * K, (p[2] - mid[2]) * K + 40];
  const sc = new Sculpt();
  (sc as unknown as { mats: unknown[] }).mats.push(...fig.sc.mats);
  for (const p of fig.sc.prims) {
    if (!keep(p)) continue;
    // (only near the piece: the chain's far end left out of the hands' pictures)
    const c0 = p.k === 'cone' ? p.a : p.k === 'tri' ? p.a : p.c;
    if (Math.hypot(c0[0] - mid[0], c0[1] - mid[1], c0[2] - mid[2]) > 9) continue;
    const q = { ...p, blend: p.blend * K, cuts: undefined } as unknown as Record<string, unknown>;
    if (p.k === 'cone') Object.assign(q, { a: sp(p.a), b: sp(p.b), ra: p.ra * K, rb: p.rb * K });
    else if (p.k === 'ell' || p.k === 'box') Object.assign(q, { c: sp(p.c), axes: p.axes.map((a) => a.map((v) => v * K)), ...(p.k === 'box' ? { round: p.round * K } : {}) });
    else continue;
    (sc.prims as unknown as Record<string, unknown>[]).push(q);
  }
  sc.spin = fig.sc.spin;
  const d = draw(sc, 'front', 160, 260, { w: 320, h: 330 }, undefined, FRIEND_RIM);
  fs.writeFileSync(path.join(out, `${m}_${f}_${turn ? 'behind' : 'front'}_${name}.png`), encodePng(d.px.w, d.px.h, d.px.d));
}
