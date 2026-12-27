// HER GREAT MOMENT AS A FLAT BLACK SHAPE, IN THREE VERSIONS (and the same as a jointed figure).   npx tsx tools/first/cleric_poses.ts <out.png> <times> [flat|wire] [sides]
// @ts-ignore
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from '../png.mjs';
import { heading, mul, solve } from '../../src/art/skeleton';
import type { Posed } from '../../src/art/skeleton';
import { CF_BODY as B, CF_REST as REST } from '../../src/art/first/cleric_bones';
import { shieldAt } from '../../src/art/first/cleric_bones';
import { bonesOf, flailAt } from '../../src/art/first/cleric_flail';
import type { P, Pose, Raw, Way } from '../../src/art/first/cleric_flail';
import { CV, wire } from './cleric_wire';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: { from(b: unknown): Uint8Array };
void mul; void solve;
const sind = (a: number): number => Math.sin((a * Math.PI) / 180), cosd = (a: number): number => Math.cos((a * Math.PI) / 180);
export const onToes = (deg: number): number => (deg > 0 ? B.ball * sind(deg) + B.ankle * (cosd(deg) - 1) : 0);
export const L = (x: number, y: number, z = 0, toes = 0, turn = 14, knee = 12): P => ({ lfx: x, lfy: y, lfz: z + onToes(toes), lfp: toes, lft: turn, lk: knee });
export const Rf = (x: number, y: number, z = 0, toes = 0, turn = -30, knee = -24): P => ({ rfx: x, rfy: y, rfz: z + onToes(toes), rfp: toes, rft: turn, rk: knee });
export const rh = (x: number, y: number, z: number, re = 0): P => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, re });
export const lh = (x: number, y: number, z: number, le = 0): P => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, le });
export interface One { n: string; p: P; h: Way; c: Way; both?: number; s?: number; lag?: [number, number, number]; veil?: [number, number, number]; flare?: number; slack?: number }
export function still(k: One): Pose {
  const r: Raw = { q: { ...REST, ...k.p }, h: heading(k.h[0], k.h[1]), c: heading(k.c[0], k.c[1]), slack: k.slack ?? 0, out: 1, both: k.both ?? 0, open: 1, heat: 1, s: k.s ?? 1, grown: 0, flare: k.flare ?? 0, facets: 4, gust: 0, sh: [0, 0, 0] } as Raw;
  const { s, q } = bonesOf({ B, REST }, r);
  return { s, q, ...flailAt(s, r), turn: 24, pane: { s: r.s * (1 - r.both), grown: 0, flare: r.flare, facets: 4 }, shield: shieldAt(s, 0), open: 1, heat: 1, both: r.both, gust: 0, lag: k.lag ?? [0, 0, 0], spun: 0, fling: 1, veil: k.veil ?? [0, 0, 0] };
}
const LIST: One[] = [
  // A: THE PULL. The head is behind and over her at its whole length and she hangs against it like a hammer thrower: hips forward, back bent, front foot off the floor
  { n: 'A the pull', p: { ...L(17, 5, 9, -14, 8, 8), ...Rf(-8, -5, 0, 0, -50, -34), px: -8, py: 1, pz: -9, yaw: -46, twist: -30, pitch: -16, bend: -16, side: 6, faceTurn: 40, faceUp: 8, ...rh(-15, -10, 18) }, h: [196, 34], c: [186, 26], both: 1, lag: [6, 0, 1], veil: [8, 0, 0] },
  // B: THE LINE. One line from the back heel over her shoulder to the head
  { n: 'B the line', p: { ...L(37, 7, 0, 0, 10, 12), ...Rf(-19, -5, 0, 62, -10, -6), px: 24, py: 1, pz: -14, yaw: 42, twist: 30, pitch: 30, bend: 14, side: 0, faceTurn: -22, faceUp: 8, ...rh(26, 3, 3), ...lh(-10, 16, -6, 10) }, h: [0, -10], c: [0, -12], s: 0.0, lag: [-10, 0, 3], veil: [-16, 0, 8] },
  // C: OFF HER FEET. The weight has her: both feet leave the floor and she flies after it, long as a thrown spear, both hands on the haft
  { n: 'C off her feet', p: { ...L(26, 6, 9, -10, 6, 10), ...Rf(-26, -5, 14, 58, -8, -10), px: 18, py: 0, pz: 5, yaw: 34, twist: 26, pitch: 34, bend: 10, side: 0, faceTurn: -16, faceUp: 14, ...rh(24, 2, 8) }, h: [0, 4], c: [0, -8], both: 1, lag: [-12, 0, 2], veil: [-18, 0, 6] },
];
export function sheet(out: string, K: number, cells: readonly (readonly Uint8Array[])[], W: number, H: number): void {
  const cols = Math.max(...cells.map((c) => c.length)), OW = cols * W * K, OH = cells.length * H * K, o = new Uint8Array(OW * OH * 4).fill(255);
  cells.forEach((row, r) => row.forEach((d, c) => { for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 3, j = ((r * H * K + y) * OW + c * W * K + x) * 4; for (let e = 0; e < 3; e++) o[j + e] = x === 0 || y === 0 ? 90 : d[i + e]; } }));
  writeFileSync(out, encodePng(OW, OH, Buffer.from(o.buffer)));
  console.log(out, OW, OH);
}
export function cell(px: { d: Uint8ClampedArray | Uint8Array }, W: number, H: number, DX: number, DY: number, BG: readonly number[]): Uint8Array {
  const d = new Uint8Array(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x - DX + CV.ax, Y = y - (H - DY) + CV.ay, j = (Y * CV.w + X) * 4, on = X >= 0 && Y >= 0 && X < CV.w && Y < CV.h && px.d[j + 3] > 0; d.set(on ? [px.d[j], px.d[j + 1], px.d[j + 2]] : y === H - DY && x % 8 < 2 ? BG.map((v) => v * 0.8) : BG, (y * W + x) * 3); }
  return d;
}
if (process.argv[1].endsWith('cleric_poses.ts')) {
  const [out, k, kind, sides] = process.argv.slice(2), W = 260, H = 190;
  sheet(out, Number(k), LIST.flatMap((one) => (kind === 'both' ? ['flat', 'wire'] : [kind ?? 'flat']).map((kd) => (sides ?? 'side,front,frontL').split(',').map((sd) => cell(wire(still(one), B, sd as 'side', kd === 'flat'), W, H, 130, 62, kd === 'flat' ? [206, 202, 194] : [44, 42, 66])))), W, H);
}
