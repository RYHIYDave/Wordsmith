// WHAT GOES WITH THE GIANT AMALGAMATION, LOOKED AT (src/art/amalgam_small.ts):  npx tsx tools/amalgam_small_peek.ts <out.png> <heaps|flood|loose|skull|mite|beast|chips|marks|grasp> [flat]   (a sheet, one dot to a dot)
import { writeFileSync } from 'node:fs';
import * as S from '../src/art/amalgam_small';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [, , out, what, flat] = process.argv, seq = <T,>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
type Row = S.Drawn[];
const small = (f: typeof S.mitePainted, L: [string, number][]): Row[] => S.SMALL_VIEWS.map((v) => L.map(([l, t]) => f(l, t, v, !!flat)));
const rows: Row[] = what === 'heaps' ? ([0, 1] as const).flatMap((k) => [[1, 0.66].map((f) => S.heapPainted(k, f)), [0.42, 0.21, 0.06].map((f) => S.heapPainted(k, f)).concat(S.heapShade(k, 1))])
  : what === 'flood' ? seq(S.FLOODS, (k) => seq(8, (i) => S.floodPainted(k, i))).concat((['front', 'toward', 'frontL', 'side'] as const).map((v) => seq(4, (i) => S.crawlPainted(i, v)))) : what === 'loose' ? S.LOOSE.map((k) => seq(8, (i) => S.looseOne(k, i)))
  : what === 'skull' ? (['front', 'frontL'] as const).flatMap((v) => [seq(8, (i) => S.skullPainted(v, i * 45, 0, 0)), [...[0.35, 0.7, 1].map((e) => S.skullPainted(v, 0, 0, e)), ...[0.3, 0.6, 1].map((u) => S.skullPainted(v, 0, u, 1)), S.skullShade()]])
  : what === 'marks' ? [seq(S.DROPS + 1, S.dropMark), seq(S.SPLITS + 1, S.splitMark), seq(4, (i) => S.slamSlabs(i, true)), seq(4, (i) => S.slamSlabs(i + 4, i % 2 < 1))] : what === 'grasp' ? (['front', 'side', 'frontL', 'toward'] as const).map((v) => S.GRASP_AT.map((t) => S.graspArm(t, v))).concat([seq(S.RUBBLES, S.rubble)]) : what === 'chips' ? seq(S.CHIPS, (k) => seq(4, (i) => S.chipPainted(k, i)))
  : what === 'mite' ? small(S.mitePainted, [['idle', 0], ['walk', 0], ['walk', 0.1], ['attack', 0.35], ['attack', 0.467], ['form', 0.1], ['form', 0.33], ['die', 0.05], ['die', 0.2]])
  : small(S.beastPainted, [['idle', 0], ['walk', 0], ['walk', 0.2], ['attack', 0.45], ['attack', 0.62], ['emerge', 0.1], ['emerge', 0.66], ['die', 0.28], ['die', 1.3]]);
const cut = rows.map((r) => r.map(({ px, ax, ay }) => { let x0 = px.w, y0 = px.h, x1 = 0, y1 = 0; for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (!x0 || !y0 || x1 === px.w - 1 || y1 === px.h - 1) console.log('CUT'); return { px, ax, ay, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; }));
const g = 8, W = Math.max(...cut.map((r) => r.reduce((n, c) => n + c.w + g, g))), hs = cut.map((r) => Math.max(...r.map((c) => c.h)) + g), H = hs.reduce((a, b) => a + b, g), o = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) o.set(flat ? [200, 200, 205, 255] : [98, 86, 88, 255], i * 4);
let Y = g;
cut.forEach((r, n) => { let X = g; for (const c of r) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = ((y + c.y0) * c.px.w + x + c.x0) * 4; if (c.px.d[i + 3]) o.set(flat ? [30, 26, 50, 255] : c.px.d.subarray(i, i + 4), ((Y + y) * W + X + x) * 4); } X += c.w + g; } Y += hs[n]; });
writeFileSync(out, encodePng(W, H, o));
console.log(what, W, H, cut.map((r) => r.map((c) => `${c.w}x${c.h}`).join(' ')).join(' | ').slice(0, 300));
