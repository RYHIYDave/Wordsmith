// A BARE FILM OF HIM AS THE CROWD ARMS HIM: no trail, no flash, no hold, no kick; posts of wood stand where the foes would. On the left sword and shield, on the right two swords, at the game's own speed: a blow a
// second with the shield, two a second with two swords.   npx tsx tools/first/gladiator_crowd_film.ts <folder> <part> <of>     writes <n>.png (dot for dot); tools/first/gladiator_crowd_film.sh joins them, twice as large
import fs from 'node:fs';
import { GfLoose, paintGladiator } from '../../src/art/first/gladiator';
import type { Loose } from '../../src/art/first/gladiator';
import { CROWD, TILE, netFlies } from '../../src/art/first/gladiator_crowd';
import { Form, clamp, ring, step, tones } from '../../src/art/first/gladiator_paint';
import type { Cam, Look, Stuff, V3 } from '../../src/art/first/gladiator_paint';
import type { GfPosed, GfSide } from '../../src/art/first/gladiator_bones';
import { poseAt } from '../../src/art/first/gladiator_keys';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const W = 633, H = 292, SIDE: GfSide = 'frontL';
type Post = readonly [x: number, y: number];
interface Part { move: string; posts: readonly Post[]; /** pictures of it in one of the film */ pace?: number; pulls?: readonly [number, number] }
const T = TILE, ONE: readonly Post[] = [[T * 2.15, 0]], GROUP: readonly Post[] = [[T * 3.1, T * 0.2], [T * 2.5, -T * 0.95], [T * 3.7, -T * 0.8], [T * 3.6, T * 1.15], [T * 2.4, T * 1.25]], ROW: readonly Post[] = [[T * 2.6, 0], [T * 4.1, T * 0.1], [T * 5.6, -T * 0.1]], ARC: readonly Post[] = [[T * 2.7, -T * 2.2], [T * 4.0, -T * 0.5], [T * 3.4, T * 1.5], [T * 1.6, T * 3.0]];
const armsOf = (two: string, k: string, posts: readonly Post[], more: Partial<Part> = {}): Part[] => [{ move: `${two}catch_${k}`, posts }, { move: `${two}hold_${k}`, posts, ...more }];
const PULL = { pulls: [22, 31] as const };
const ACTS: readonly { at: readonly [number, number]; parts: readonly Part[] }[] = [
  { at: [246, 186], parts: [{ move: 'chain', posts: ONE }, ...armsOf('', 'net', GROUP), ...armsOf('', 'chain', ARC, PULL)] },
  { at: [548, 186], parts: [{ move: 'two_chain', posts: ONE, pace: 16 / 15 }, ...armsOf('two_', 'trident', ROW), ...armsOf('two_', 'chain', ARC, PULL), ...armsOf('two_', 'net', GROUP)] },
];
const LEAD = 6;
/** What is played in picture `f` of the film: [part, its picture]; before and after: he stands. */
const played = (parts: readonly Part[], f: number): [Part, number] => { let g = f - LEAD; for (const p of parts) { const n = Math.floor(CROWD[p.move].n / (p.pace ?? 1)); if (g < n) return [p, Math.max(0, Math.floor(g * (p.pace ?? 1)))]; g -= n; } const last = parts[parts.length - 1]; return [last, CROWD[last.move].n]; };
const long = Math.max(...ACTS.map((a) => LEAD + a.parts.reduce((n, p) => n + Math.floor(CROWD[p.move].n / (p.pace ?? 1)), 0))) + 8;

// --- a post: oak, bound with straw, a bar for its arms; muted, so that he is what one sees
const dull = (c: ReturnType<typeof tones>, lo: number): Stuff => ({ tones: c, shade: (d: Look) => lo + 2.3 * d.nl * step(0.3, 0.7, d.sun) + 0.4 * clamp(d.ny) - 0.5 * d.occ, rim: 0.3, under: 0.6, whole: 4 });
const OAK = dull(tones('#2b2738', '#3d3747', '#544c58', '#6e646c'), 0.5), STRAW = dull(tones('#3a3444', '#554c56', '#776c6c', '#968a80'), 0.6);
function post(f: Form, c: V3, up: number): void {
  const at = (x: number, y: number, z: number): V3 => [c[0] + x, c[1] + y, Math.max(0, z - 74 * (1 - up))], X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], rod = (n: string, s: Stuff, rows: readonly (readonly [number, number])[]): void => { f.begin(n, s); f.loft(rows.map(([z, r]) => ring(at(0, 0, z), X, r, Y, r, 12)), { cap: [true, true] }); };
  if (up < 0.05) return;
  rod('post', OAK, [[0, 4.4], [66, 3.8], [68, 2.6]]); rod('straw', STRAW, [[28, 6], [30, 8], [44, 9.4], [52, 8.6], [54, 6]]); rod('head', STRAW, [[56, 4], [58, 6.2], [64, 6.6], [69, 4.6], [71, 1.5]]);
  f.begin('arm', OAK); f.tube([at(0, -17, 49), at(0, 17, 49)], [2.6, 2.6], [0, 0, 1], 8);
}
/** Everything of `f` down on the floor, a little aside from the light. */
function shade(d: Uint8Array, f: Form, cam: Cam): void {
  const m = new Uint8Array(W * H), P = f.P, n = f.part.length;
  for (let t = 0; t < n; t++) {
    const q = [0, 1, 2].map((i) => cam.at([P[t * 9 + i * 3] + 0.25 * P[t * 9 + i * 3 + 2], P[t * 9 + i * 3 + 1] - 0.1 * P[t * 9 + i * 3 + 2], 0])), [a, b, c] = q, den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 0.05) { const x = Math.round(a[0]), y = Math.round(a[1]); if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = 1; continue; }
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y <= Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x <= Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))); x++) { const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / den, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / den; if (u >= -0.05 && v >= -0.05 && u + v <= 1.05) m[y * W + x] = 1; }
  }
  for (let i = 0; i < W * H; i++) if (m[i]) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(d[i * 4 + k] * 0.68);
}
const floorOf = (): Uint8Array => { const d = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x / 2 + y) / 45.2, v = (y - x / 2) / 45.2, e = Math.min(u - Math.floor(u), v - Math.floor(v)), h = Math.sin(Math.floor(u) * 12.9 + Math.floor(v) * 78.2) * 43758.5, t = 3 * ((h - Math.floor(h)) - 0.5), k = e < 0.024 ? -9 : e < 0.05 ? 4 : 0, i = (y * W + x) * 4; d[i] = 92 + t + k; d[i + 1] = 89 + t + k; d[i + 2] = 100 + t + k; d[i + 3] = 255; } return d; };

const [dir, part, of] = process.argv.slice(2), only = process.env.ONLY?.split(',').map(Number); fs.mkdirSync(dir, { recursive: true });
const poses: { p: GfPosed; loose: Loose; q: Part; i: number }[][] = ACTS.map((a) => { let l: GfLoose | null = null; return Array.from({ length: long }, (_, f) => { const [q, i] = played(a.parts, f), p = poseAt(CROWD[q.move], i); if (!l) l = new GfLoose(p, true); else l.to(p, 1 / 30); return { p, loose: l.now(), q, i }; }); });
const base = floorOf();
for (let f = Number(part); f < long; f += Number(of)) {
  if (only && !only.includes(f)) continue;
  const d = new Uint8Array(base), made = ACTS.map((a, n) => {
    const { p, loose, q, i } = poses[n][f], k0 = poses[n].findIndex((x) => x.q.posts === q.posts), up = k0 ? step(0, 9, f - k0) : 1;
    const pull = q.pulls ? step(q.pulls[0], q.pulls[1], i) : 0, posts = q.posts.map(([x, y], j): Post => { const to = T * (1.45 + 0.1 * (j % 2)), g = Math.atan2(y, x) * 0.95; return [x + (Math.cos(g) * to - x) * pull, y + (Math.sin(g) * to - y) * pull]; });
    // (the net lies over the heads of those it fell on)
    const arena = p.arena?.map((t) => (t.what === 'net' && q.move.endsWith('hold_net') && i > 19 ? netFlies(poseAt(CROWD[q.move], 19).s.handR, i - 19, 9, posts.map(([x, y]) => [x, y, 70])) : t));
    return paintGladiator({ ...p, arena }, SIDE, { loose, canvas: { w: W, h: H, ax: a.at[0], ay: a.at[1] }, with: (fm) => posts.forEach((c) => post(fm, [c[0], c[1], 0], up)) });
  });
  for (const m of made) shade(d, m.form, m.cam);
  for (const m of made) { const s = m.drawn.px.d; for (let i = 0; i < W * H; i++) { const a = s[i * 4 + 3] / 255; if (a) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(d[i * 4 + k] * (1 - a) + s[i * 4 + k] * a); } }
  fs.writeFileSync(`${dir}/${String(f).padStart(4, '0')}.png`, encodePng(W, H, Buffer.from(d.buffer)));
}
if (part === '0') console.log(`${long} pictures, ${(long / 30).toFixed(1)} s`);
