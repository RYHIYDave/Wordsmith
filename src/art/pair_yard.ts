// WHAT THE LOBSTER AND THE CRANE BREAK IN THEIR YARD (floor 13; godot/scripts/act2/pair/yard.gd): a wicker basket heaped with linen, and what is left of one. Painted as the two are
// (art/anew_solid.ts), one side, the light from the upper left. The bake: tools/pair_yard_bake.ts.
import type { Px } from '../engine/px';
import { hash } from './kit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { stage } from './skin';
import { add } from './skeleton';
import type { V3 } from './skeleton';
import { at3 } from './pair_kit';

/** Willow, peeled: the yard's own wood (src/art/millrace_anew.ts RAMPS), a tone warmer. */
export const WICKER = ramp7('#2a1f3e', '#4a3448', '#6c4c4e', '#8c6450', '#b28662', '#d8ae7c', '#f4e0b4');
const LINEN = ramp7('#684c7a', '#8a6486', '#b27c86', '#d69880', '#fcd89c', '#ffecc2', '#fffae6');
const C = { w: 160, h: 140, ax: 80, ay: 90 } as const;
const Z: V3 = [0, 0, 1];

const woven = (b: Solid7): number => b.stuff({ ramp: WICKER, gain: 1.5, lift: 0.02, whole: 1, paint: (u, v, t) => { const r = Math.floor(u * 6), c = Math.floor(v * 22 + (r & 1) * 0.5); return (u * 6) % 1 < 0.2 ? -2 : (v * 22 + (r & 1) * 0.5) % 1 < 0.24 ? -1 : hash(c, r, 3) > 0.8 ? 1 : 0; } });
function basket(b: Solid7): void {
  const w = woven(b), rim = b.stuff({ ramp: WICKER, gain: 1.4, lift: 0.1, paint: (u) => ((u * 26) % 1 < 0.3 ? -1 : 0) }), l = b.stuff({ ramp: LINEN, gain: 1.4, lift: 0.08, whole: 4, paint: (u, v) => (Math.abs(((v * 5 + u) % 1) - 0.5) < 0.1 ? -1 : 0) });
  const R = (z: number, r: number): V3[] => ring([0, 0, z], [r, 0, 0], [0, r, 0], 16);
  b.loft('wall', w, [R(0, 15), R(8, 17.5), R(16, 19), R(23, 19.5)], { cap: [true, false] });
  const lip = Array.from({ length: 27 }, (_, i): V3 => { const a = (i / 26) * Math.PI * 2; return [Math.cos(a) * 19.8, Math.sin(a) * 19.8, 23]; });
  b.loft('rim', rim, along(lip.map((p) => ({ p, x: 2, y: 2 })), Z, 5), {});
  for (const s of [1, -1]) { const h = Array.from({ length: 9 }, (_, i): V3 => { const a = (i / 8) * Math.PI; return [Math.cos(a) * 6, s * 20.5, 22 + Math.sin(a) * 8]; }); b.loft(`ear${s}`, rim, along(h.map((p) => ({ p, x: 1.4, y: 1.4 })), [0, 1, 0], 4), { cap: [true, true] }); }
  // (the linen in it: three folded heaps, one corner hanging over)
  const heap = (n: string, c: V3, x: number, y: number, z: number, turn: number): void => { const a = turn; b.loft(n, l, [0, 0.35, 0.7, 1].map((k, i) => ring(add(c, [0, 0, k * z]), [Math.cos(a) * x * [0.96, 1, 0.8, 0.3][i], Math.sin(a) * x * [0.96, 1, 0.8, 0.3][i], 0], [-Math.sin(a) * y * [0.96, 1, 0.8, 0.3][i], Math.cos(a) * y * [0.96, 1, 0.8, 0.3][i], 0], 9, (_d, j) => 0.86 + 0.24 * hash(j, i, n.length))), { cap: [false, true], dk: (_i, j) => (j % 2 ? 0.07 : -0.08) }); };
  heap('h1', [-5, 3, 21], 13, 11, 11, 0.3); heap('h2', [6, -5, 21], 12, 10, 9, 1.2); heap('h33', [1, 6, 25], 10, 8, 10, 2.1);
  b.loft('over', l, [[0, 23, 12], [0.4, 21, 14.5], [1, 9, 17]].map(([, z, y], i) => [-6, -2, 3, 7].map((x, j): V3 => [x + 10 + i, -y - 6 - (j % 2) * 1.6, z - (j % 2) * 2])), { open: true, back: l, dk: (_i, j) => (j % 2 ? 0.08 : -0.1) });
}
/** A piece torn out of one: `n` which. */
function bit(b: Solid7, n: number): void {
  const w = woven(b), stick = b.stuff({ ramp: WICKER, gain: 1.4, lift: 0.12, bold: 1.4 }), l = b.stuff({ ramp: LINEN, gain: 1.4, lift: 0.06, whole: 3 });
  if (n < 2) {
    // (a third of its wall, its edges broken off uneven)
    const a0 = n ? 0.4 : 0, rows = [0, 7, 14, 20].map((z, i) => Array.from({ length: 7 }, (_, j): V3 => { const a = a0 + (j / 6 - 0.5) * (n ? 1.5 : 2.1) * (0.9 + 0.2 * hash(i, j, n + 2)), r = 16 + z * 0.18; return [Math.cos(a) * r - 15, Math.sin(a) * r, z - 9 + 2.6 * (hash(i, j, n + 5) - 0.5)]; }));
    b.loft('piece', w, rows, { open: true, back: w });
  } else if (n === 2) for (const [a, L] of [[0.2, 17], [-0.5, 13], [0.9, 11]] as const) b.loft(`s${a}`, stick, along([{ p: [-Math.cos(a) * L, -Math.sin(a) * L * 0.6, 1], x: 1.3, y: 1.3 }, { p: [Math.cos(a) * L, Math.sin(a) * L * 0.6, 3], x: 0.9, y: 0.9 }], Z, 4), { cap: [true, true] });
  else { const p = [0, 1, 2, 3].map((i) => [-9, -3, 4, 10].map((x, j): V3 => [x + 2 * (hash(i, j, n) - 0.5), (i - 1.5) * 6 + 2 * (hash(j, i, n) - 0.5), 2 + 3 * Math.sin(i * 1.4 + j * 1.9 + n)])); b.loft('rag', l, p, { open: true, back: l }); }
  void at3;
}
export const YARD = ['basket', 'bit0', 'bit1', 'bit2', 'bit3', 'bit4'] as const;
export function paintYard(name: (typeof YARD)[number]): { px: Px; ax: number; ay: number } {
  const b = new Solid7();
  if (name === 'basket') basket(b); else bit(b, Number(name.slice(3)));
  return { px: paint7(b, stage('front', C.ax, C.ay, C), [], C.w, C.h, null).px, ax: C.ax, ay: C.ay };
}
