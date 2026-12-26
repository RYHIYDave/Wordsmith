// WHAT THE LOBSTER AND THE CRANE BREAK IN THEIR YARD (floor 13; godot/scripts/act2/pair/yard.gd): a wicker basket heaped with linen, and what is left of one. Painted as the two are
// (art/anew_solid.ts), one side, the light from the upper left. The bake: tools/pair_yard_bake.ts.
import type { Px } from '../engine/px';
import { hash } from './kit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { stage } from './skin';
import { add } from './skeleton';
import type { V3 } from './skeleton';
import { at3 } from './pair_kit';
import { IRON, WOOD } from './pair_entrance';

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
/** WHAT IS LEFT OF THE GREAT TUB (their entrance): its staves, two kinds, each in eight places of a turn (in the air) and in four ways it lies; its hoops, sprung, in pieces; the board. */
function stave(b: Solid7, kind: number, d: V3, w: V3, L: number): void {
  const n: V3 = [d[1] * w[2] - d[2] * w[1], d[2] * w[0] - d[0] * w[2], d[0] * w[1] - d[1] * w[0]], c: V3 = [0, 0, Math.max(3, Math.abs(d[2]) * L * 0.5)];
  const m = b.stuff({ ramp: WOOD, gain: 1.45, lift: 0.06, whole: 2, paint: (u, v) => { if (u < 0.12 || u > 0.7 && u < 0.8) return -2; const g = Math.floor(v * 16); return hash(g, kind, 7) > 0.62 && hash(Math.floor(u * 8), g, 3) > 0.4 ? -1 : 0; } });
  const rows = [-0.5, -0.2, 0.2, 0.46, 0.5].map((q, i) => { const h = i === 4 ? 4.2 : 7.4, bow = 3 * (1 - 4 * q * q), e = i === 4 ? 0 : 2 * (hash(i, kind, 2) - 0.5); return [[h, 2], [-h, 2], [-h, -2], [h, -2]].map(([x, y]): V3 => at3(at3(c, d, q * L + (i > 2 ? 3 * (x > 0 ? hash(kind, 4, 4) : -hash(kind, 5, 5)) : 0)), w, x + e, n, y + bow)); });
  b.loft('stave', m, rows, { cap: [true, true] });
}
const turnOf = (k: number, n: number): { d: V3; w: V3 } => { const a = (k / n) * Math.PI; return { d: [Math.cos(a) * 0.62, Math.cos(a) * 0.62, Math.sin(a) * 0.88], w: [0.6, -0.7, 0.3] }; };
function wreck(b: Solid7, name: string): void {
  const [what, kind, k] = [name.replace(/\d.*/, ''), Number(name.match(/\d/)?.[0] ?? 0), Number(name.split('_')[1] ?? 0)];
  if (what === 'stave') { const { d, w } = turnOf(k, 8), l = Math.hypot(...d), e: V3 = [d[0] / l, d[1] / l, d[2] / l], q = w[0] * e[0] + w[1] * e[1] + w[2] * e[2], s: V3 = [w[0] - e[0] * q, w[1] - e[1] * q, w[2] - e[2] * q], sl = Math.hypot(...s); stave(b, kind, e, [s[0] / sl, s[1] / sl, s[2] / sl], kind ? 46 : 50); }
  else if (what === 'lies') { const a = (k / 4) * Math.PI + 0.25; stave(b, kind, [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], kind ? 46 : 50); }
  else if (what === 'hoop') {
    const m = b.stuff({ ramp: IRON, gain: 1.5, lift: 0.1, gloss: 0.95, shine: 1, bold: 1.4 }), a0 = [0.2, 2.5, 4.4][kind], L = [1.7, 1.2, 1.5][kind];
    const ps = Array.from({ length: 12 }, (_, i): V3 => { const a = a0 + (i / 11) * L; return [Math.cos(a) * 46 - Math.cos(a0 + L / 2) * 38, Math.sin(a) * 46 - Math.sin(a0 + L / 2) * 38, 2 + (i > 8 ? (i - 8) * 3 : 0)]; });
    b.loft('hoop', m, along(ps.map((p) => ({ p, x: 2.8, y: 1.1 })), Z, 4), { cap: [true, true] });
  } else {
    const w = b.stuff({ ramp: WOOD, gain: 1.45, lift: 0.1, whole: 2 }), tin = b.stuff({ ramp: IRON, gain: 1.3, lift: 0.2, paint: (u) => ((u * 9) % 1 < 0.4 ? -2 : 0) }), a = 0.5, x: V3 = [Math.cos(a), Math.sin(a), 0], y: V3 = [-Math.sin(a), Math.cos(a), 0];
    b.loft('board', tin, [-14, 14].map((q) => [at3([0, 0, 3], x, q, y, -10), at3([0, 0, 3], x, q, y, 10)]), { open: true, back: tin });
    for (const q of [-12, 12]) b.loft(`rail${q}`, w, along([{ p: at3([0, 0, 3], x, -20, y, q), x: 2.2, y: 2.2 }, { p: at3([0, 0, 3], x, 18, y, q), x: 2.2, y: 2.2 }], Z, 4, 45), { cap: [true, true] });
    b.loft('top', w, along([{ p: at3([0, 0, 3], x, 16, y, -14), x: 2.6, y: 2.6 }, { p: at3([0, 0, 3], x, 16, y, 14), x: 2.6, y: 2.6 }], Z, 4, 45), { cap: [true, true] });
  }
}
export const BITS = 5;
export const YARD: readonly string[] = ['basket', 'bit0', 'bit1', 'bit2', 'bit3', 'bit4', ...[0, 1].flatMap((n) => Array.from({ length: 8 }, (_, k) => `stave${n}_${k}`)), ...[0, 1].flatMap((n) => Array.from({ length: 4 }, (_, k) => `lies${n}_${k}`)), 'hoop0', 'hoop1', 'hoop2', 'board'];
export function paintYard(name: string): { px: Px; ax: number; ay: number } {
  const b = new Solid7();
  if (name === 'basket') basket(b); else if (name.startsWith('bit')) bit(b, Number(name.slice(3))); else wreck(b, name);
  return { px: paint7(b, stage('front', C.ax, C.ay, C), [], C.w, C.h, null).px, ax: C.ax, ay: C.ay };
}
