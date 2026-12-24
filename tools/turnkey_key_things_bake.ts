// WHAT LEAVES THE TURNKEY, FOR GODOT, of the same iron, at the same size and in the same light as on him:  npx tsx tools/turnkey_key_things_bake.ts
//   godot/assets/cellrow/irons_anew_cuff.png     one of his shackles flying: a half turn of it, SPIN pictures side by side
//   godot/assets/cellrow/irons_anew_ankles.png   the pair shut on a man's ankles, their chain slack between
//   godot/assets/cellrow/irons_anew.json         the canvases of both
//   godot/assets/cellrow/vaultkey_anew.png       the vault's key as it lies: his great key's shape, small; then the same as the light runs over it, GLINT pictures
//   godot/assets/hud/vaultkey_anew.png           the same key as the hero holds it, shown at the top left of the screen (minimap.gd)
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { edge } from '../src/art/kit';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { GREAT, LITTIP, greatKey, shrunk } from '../src/art/turnkey_key';
import { chain, shackle } from '../src/art/turnkey_anew';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { stage } from '../src/art/skin';
import { mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const DARK = '#0a0818', SPIN = 8, GLINT = 4;
interface Can { w: number; h: number; ax: number; ay: number }
function paint(C: Can, make: (b: Solid7) => void, rim = DARK, k = 1): Px {
  const b = new Solid7();
  make(b);
  const p = paint7(b, smaller(shrunk(stage(EIGHT_VIEW.front, C.ax, C.ay, C)), k), [], C.w, C.h, null).px;
  edge(p, rim);
  return p;
}
function save(file: string, ps: Px[]): void {
  const { w, h } = ps[0], W = w * ps.length, d = Buffer.alloc(W * h * 4);
  ps.forEach((p, i) => { for (let y = 0; y < h; y++) Buffer.from(p.d.buffer, p.d.byteOffset + y * w * 4, w * 4).copy(d, (y * W + i * w) * 4); });
  writeFileSync(`godot/assets/${file}.png`, encodePng(W, h, d));
  console.log(file, W, h);
}
const smaller = (w: ReturnType<typeof stage>, k: number): ReturnType<typeof stage> => Object.assign(Object.create(w) as typeof w, { at: (p: V3) => w.at(mul(p, k)), near: (p: V3) => w.near(mul(p, k)) });
const CUFF = { w: 32, h: 32, ax: 16, ay: 16 }, ANKLES = { w: 64, h: 48, ax: 32, ay: 30 }, KEY = { w: 48, h: 36, ax: 24, ay: 20 }, HAND = { w: 38, h: 18, ax: 19, ay: 9 };
save('cellrow/irons_anew_cuff', Array.from({ length: SPIN }, (_, i) => paint(CUFF, (b) => {
  const a = (i / SPIN) * Math.PI;
  shackle(b, 'iron', b.stuff(GREAT), [0, 0, 0], norm([Math.sin(a) * 0.6, Math.cos(a) * 0.5, 0.7]), [Math.cos(a), -Math.sin(a), 0], 6.4);
})));
save('cellrow/irons_anew_ankles', [paint(ANKLES, (b) => {
  const m = b.stuff(GREAT), p: V3 = [8, 8, 5], q: V3 = [-8, -8, 5];
  chain(b, 'link', m, Array.from({ length: 11 }, (_, j): V3 => { const f = j / 10, h = Math.sin(Math.PI * f); return [p[0] + (q[0] - p[0]) * f + 9 * h, p[1] + (q[1] - p[1]) * f + 5 * h, Math.max(1, 5 - 5 * h)]; }), [0, 0, 1], 5.2, 1.9);
  shackle(b, 'a', m, p, [0, 0, 1], norm([0.9, 0.2, 0]), 6.4);
  shackle(b, 'b', m, q, [0, 0, 1], norm([0.9, 0.5, 0]), 6.4);
})]);
// (his great key's own shape at under half its size, all of it as bright as the tips of his mantle: a key at a glance, and found on a dark floor)
const SMALL = 0.5;
const lies = (b: Solid7, way: V3, bit: V3): void => greatKey(b, b.stuff(LITTIP), { g: [0, 0, 5], way: norm(way), bit: norm(bit) });
const lit = (p: Px, k: number): Px => {
  // (a light that runs along it from its bow to its bit: its brightest dots white for a moment)
  if (k < 0) return p;
  let x0 = p.w, x1 = 0;
  for (let i = 0; i < p.w * p.h; i++) if (p.d[i * 4 + 3]) { x0 = Math.min(x0, i % p.w); x1 = Math.max(x1, i % p.w); }
  const at = x0 + ((x1 - x0) * (k + 0.5)) / GLINT;
  for (let i = 0; i < p.w * p.h; i++) { const o = i * 4, v = p.d[o] + p.d[o + 1] + p.d[o + 2]; if (p.d[o + 3] && v > 90 && Math.abs((i % p.w) - at) < 4) { const u = v > 260 ? 0.9 : 0.45; for (let c = 0; c < 3; c++) p.d[o + c] += (([226, 246, 250][c]) - p.d[o + c]) * u; } }
  return p;
};
const lain = (): Px => paint(KEY, (b) => lies(b, [1, 1, 0], [1, -1, 0]), DARK, SMALL);
save('cellrow/vaultkey_anew', [lain(), ...Array.from({ length: GLINT }, (_, k) => lit(lain(), k))]);
save('hud/vaultkey_anew', [paint(HAND, (b) => lies(b, [1, 1, 0], [0, 0, -1]), DARK, 0.4)]);
writeFileSync('godot/assets/cellrow/irons_anew.json', `${JSON.stringify({ cuff: { ...CUFF, n: SPIN }, ankles: ANKLES, key: { ...KEY, n: 1 + GLINT } })}\n`);
