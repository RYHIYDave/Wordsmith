// THE LOBSTER AND THE CRANE BEHIND THE WASHING (floor 13, godot/scripts/millrace_anew.gd `_shadows`): their outlines, out of their own painters; a quarter smaller
// than they are, that all of her is seen on the cloth and not only her legs.
//   npx tsx tools/pair_shadows.ts            -> godot/assets/millrace_anew/shadows_simple.solid, laid out as tools/millrace_shadows.py lays out those of today's two
//   npx tsx tools/pair_shadows.ts look=<png> a page of them, dark on cloth, to look at
// `on`: they go down the picture along a line; `back`: up it. `great`: the moment on the great row: he lifts his long claw and opens it, slowly; she bends down to it, and her
// beak opens and shuts once.
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { LB_Z, paintLb } from '../src/art/lobster';
import type { LbPose, Painted7 } from '../src/art/lobster';
import { CUT0, lbStand, lbWalk, WALK } from '../src/art/lobster_moves';
import { paintCr } from '../src/art/crane';
import type { CrPose } from '../src/art/crane';
import { crStand, crWalk, CWALK } from '../src/art/crane_moves';
import { KV, mixn, ownOf, ownWay, sm, worldOf } from '../src/art/pair_kit';
import { norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const SMALL = 0.74;
interface Cut { name: string; w: number; h: number; ox: number; oy: number; d: Uint8Array }
function cut(name: string, p: Painted7): Cut {
  const { w: W, h: H, d } = p.px;
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 127) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = d[((y0 + y) * W + x0 + x) * 4 + 3] > 127 ? 255 : 0;
  return { name, w, h, ox: x0 - p.ax, oy: y0 - p.ay, d: o };
}
/** He lifts the long cutter (`k`) high before him, its flat side to us, and opens it (`open`). */
function lifts(k: number, open: number): LbPose {
  const S = lbStand(0), q = sm(k), P: LbPose = { ...S, arms: [S.arms[0], { ...S.arms[1] }] };
  P.pitch = -11 * q; P.z = LB_Z + 6 * q; P.x = -4 * q;
  P.arms[0] = { hand: KV(q, [[0, CUT0.hand], [0.5, [92, 34, 34], 'lin'], [1, ownOf(P, [90, 26, 82]), 'lin']]), fwd: KV(q, [[0, CUT0.fwd], [1, ownWay(P, norm([0.95, 0, 0.3])), 'lin']]), up: KV(q, [[0, CUT0.up], [1, ownWay(P, [0, -1, 0]), 'lin']]), open: mixn(0.12, open, q), elbow: [-0.4, 1, 0.1] };
  // (his tail straight out behind him, its fan spread: seen from beside it is only so that a tail is seen, and not the end of a log)
  P.tail = S.tail.map((d, i) => mixn(d, [14, 12, 6, -4, -14, -20][i], q)); P.fan = mixn(S.fan, 1.3, q);
  P.ants = S.ants.map((l) => l.map(([r, e], i): [number, number] => [r, e + 16 * q * (1 - i / 4)])) as LbPose['ants'];
  return P;
}
/** She bends her neck down to it (`k`); her beak parts (`gape`). */
function bends(k: number, gape: number): CrPose {
  const P = crStand(0), q = sm(k), H = worldOf(P, P.head);
  P.pitch = 16 * q;
  P.head = ownOf(P, [mixn(H[0], 70, q), 0, mixn(H[2], 74, q)] as V3); P.beak = ownWay(P, norm([1, 0, mixn(-0.32, -0.22, q)])); P.gape = gape;
  return P;
}
const front = EIGHT_VIEW.front, backL = EIGHT_VIEW.backL, side = EIGHT_VIEW.side;
const figures: Record<string, Record<string, Cut[]>> = { scraper: {}, quill: {} };
const eight = [...Array(8).keys()], few = [0, 1, 2, 3];
for (const [way, view] of [['on', front], ['back', backL]] as const) {
  figures.scraper[`${way}_walk`] = eight.map((i) => cut(`scraper_${way}_walk_${i}`, paintLb(lbWalk((i / 8) * WALK.period), view)));
  figures.scraper[`${way}_idle`] = few.map((i) => cut(`scraper_${way}_idle_${i}`, paintLb(lbStand(i * 0.6), view)));
  figures.quill[`${way}_walk`] = [...eight, 8, 9].map((i) => cut(`quill_${way}_walk_${i}`, paintCr(crWalk((i / 10) * CWALK.period), view)));
  figures.quill[`${way}_idle`] = [...few, 4].map((i) => cut(`quill_${way}_idle_${i}`, paintCr(crStand(i * 0.6), view)));
}
figures.scraper.great = [0, 0.2, 0.4, 0.6, 0.8, 1].map((k, i) => cut(`scraper_great_${i}`, paintLb(lifts(k, 0.1), side))).concat([0.4, 0.68, 0.95, 1.2].map((o, i) => cut(`scraper_great_${6 + i}`, paintLb(lifts(1, o), side))));
figures.quill.great = [0, 0.4, 0.75, 1].map((k, i) => cut(`quill_great_${i}`, paintCr(bends(k, 0), side))).concat([0.4, 0.8, 1.2].map((g, i) => cut(`quill_great_${4 + i}`, paintCr(bends(1, g), side))));
const all = Object.values(figures).flatMap((F) => Object.values(F).flat());
// (one sheet, the tall ones first)
const W = 1024, at = new Map<Cut, [number, number]>();
let x = 0, y = 0, row = 0;
for (const c of [...all].sort((a, b) => b.h - a.h)) { if (x + c.w > W) { x = 0; y += row + 1; row = 0; } at.set(c, [x, y]); x += c.w + 1; row = Math.max(row, c.h); }
const H = y + row, s = new Uint8Array(W * H);
for (const c of all) { const [X, Y] = at.get(c)!; for (let j = 0; j < c.h; j++) s.set(c.d.subarray(j * c.w, (j + 1) * c.w), (Y + j) * W + X); }
const look = process.argv.find((a) => a.startsWith('look='))?.slice(5);
if (look) { const d = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) { const v = s[i] ? [120, 84, 112] : [250, 222, 176]; d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255; } writeFileSync(look, encodePng(W, H, d)); }
else {
  const L: Record<string, Record<string, number[][]>> = {};
  for (const [k, F] of Object.entries(figures)) { L[k] = {}; for (const [l, C] of Object.entries(F)) L[k][l] = C.map((c) => [...at.get(c)!, c.w, c.h, c.ox, c.oy, SMALL]); }
  const t = mkdtempSync(path.join(tmpdir(), 'shades-')), png = path.join(t, 's.png'), webp = path.join(t, 's.webp');
  writeFileSync(png, encodeGrey(W, H, Buffer.from(s)));
  execFileSync('python3', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], "WEBP", lossless=True, quality=100, method=6)', png, webp]);
  const b = readFileSync(webp), j = Buffer.from(JSON.stringify({ at: [0, b.length], figures: L })), z = gzipSync(j, { level: 9 }), head = Buffer.alloc(12);
  head.write('SOLD', 'ascii'); head.writeUInt32LE(z.length, 4); head.writeUInt32LE(j.length, 8);
  writeFileSync('godot/assets/millrace_anew/shadows_simple.solid', Buffer.concat([head, z, b]));
  console.log(all.length, 'pictures', W, H, head.length + z.length + b.length, 'bytes');
}
