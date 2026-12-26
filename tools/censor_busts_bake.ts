// THE CENSOR'S BUSTS, BAKED FOR GODOT (src/art/censor_busts.ts paints them; godot/scripts/act2/censor_busts.gd plays them):
//   npx tsx tools/censor_busts_bake.ts            all of it; `only=stand,heads,row` one part of it painted anew, the rest taken from the last time (kept in `keep=<dir>`)
// Makes godot/assets/fx/censor_busts.png (what stands, and lies: red its tone's number, green when the ink comes to a dot, blue how near an eye it is), censor_heads.png (heads that fly,
// heads on black shoulders, what they break into: a number a dot), censor_row.png (the row of his entrance, as large as the picture comes near), censor_busts_tones.png (the numbers' colours:
// a row by day, one in his dark, one with the colour gone) and censor_busts.json (where each picture is; WHERE EACH BUST STANDS in his hall).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import * as B from '../src/art/censor_busts';
import type { M3, Part, Shot } from '../src/art/censor_busts';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const KEEP = arg('keep') ?? '/tmp/censor_busts', OUT = 'godot/assets/fx';
/** A head's height in tiles: theirs, a great one's. */
const K = 0.66, GK = 0.84;
/** HOW MUCH LARGER than on its column a head is painted that he has swept at the hero, while it rolls: half as big again; and what a head breaks into, and a crown that has come off. */
export const ROLL = 1.5, BIT = 1.3, CROWN = 1.2;

// --- WHERE THEY STAND (tiles; the round floor's middle is 33, 31.5) ---------------------------------------------------------------------------------------------------------
/** who (WHO), where, which way it looks (degrees: -45 at us, 0 to our left, -90 to our right), how high its column is. */
export type Place = { g: number; who: number; x: number; y: number; turn: number; h: number; great?: boolean };
const MID = [33, 31.5], round = (deg: number, r: number): [number, number] => [MID[0] + r * Math.cos((deg * Math.PI) / 180), MID[1] + r * Math.sin((deg * Math.PI) / 180)];
/** (dots to the right, dots down, as we see them, about a group's middle) */
const at = (m: readonly number[], dx: number, dy: number): [number, number] => [m[0] + (dx / 32 + dy / 16) / 2, m[1] + (dy / 16 - dx / 32) / 2];
export const PLACES: Place[] = [];
// group 0: THE ROW, along the far edge of the round floor; the sixth place in it is his own (HIS)
const ROW_R = 8.7, STEP = 8.7, rowAt = (n: number): [number, number] => round(225 + (n - 4) * STEP, ROW_R);
export const HIS = rowAt(5);
[10, 0, 7, 1, 5, -1, 3, 9, 13].forEach((who, n) => { if (who >= 0) { const [x, y] = rowAt(n); PLACES.push({ g: 0, who, x, y, turn: -45 + (4 - n) * 5, h: 0.42 }); } });
// groups 1 to 4: on the left, on the right, before us on the left and on the right
const G: [number[], [number, number, number, number, number][]][] = [
  [round(135, 8.1), [[-25, -15, 6, -84, 0.56], [25, -13, 3, -66, 0.36], [-48, 9, 4, -100, 0.3], [0, 13, 12, -72, 0.44], [47, 11, 8, -80, 0.24]]],
  [round(-45, 8.1), [[-25, -14, 11, -10, 0.34], [25, -16, 2, -22, 0.56], [-47, 11, 13, 2, 0.24], [0, 13, 7, -14, 0.36], [48, 9, 0, 8, 0.44]]],
  [round(82, 8.4), [[-23, -13, 9, -70, 0.4], [24, -11, 0, -88, 0.3], [0, 12, 2, -76, 0.3], [47, 10, 6, -60, 0.38]]],
  [round(8, 8.4), [[24, -13, 1, -16, 0.42], [-24, -11, 5, 4, 0.3], [0, 12, 10, -8, 0.32], [-47, 10, 4, -28, 0.36]]],
];
G.forEach(([m, L], i) => L.forEach(([dx, dy, who, turn, h]) => { const [x, y] = at(m, dx, dy); PLACES.push({ g: i + 1, who, x, y, turn, h }); }));
// groups 5 to 8: THE GREAT ONES, at the hall's edge, on square blocks
([[21.95, 30.9, 14, -84], [37.5, 20.6, 15, -8], [44.05, 32.1, 16, 6], [32.7, 42.5, 17, -92]] as const).forEach(([x, y, who, turn], i) => PLACES.push({ g: 5 + i, who, x, y, turn, h: 0.62, great: true }));

// --- WHAT IS PAINTED ---------------------------------------------------------------------------------------------------------------------------------------------------------
type Pic = { key: string; w: number; h: number; ax: number; ay: number; n: string; run?: string; eye?: string };
const C0 = [0, -0.05, 0.12] as const, HEAD = [0, -0.04, 0.45] as const;
const b64 = (a: Uint8Array): string => Buffer.from(a).toString('base64');
const picOf = (key: string, s: Shot, all: boolean): Pic => {
  // (cut to what is there)
  let x0 = s.w, x1 = -1, y0 = s.h, y1 = -1;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.n[y * s.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, take = (a: Uint8Array): Uint8Array => { const o = new Uint8Array(w * h); for (let y = 0; y < h; y++) o.set(a.subarray((y0 + y) * s.w + x0, (y0 + y) * s.w + x1 + 1), y * w); return o; };
  return { key, w, h, ax: s.ax - x0, ay: s.ay - y0, n: b64(take(s.n)), ...(all ? { run: b64(take(s.run)), eye: b64(take(s.eye)) } : {}) };
};
/** One as it stands: its bust on its column, or on its block. */
function standing(p: Place, headless: boolean, dens: number): Shot {
  const k = p.great ? GK : K, h = p.h / k, b = B.sculpt(p.who, true, headless), pc = [0, 0, -h / 2] as const, post = p.great ? B.block(0.54, h, p.who) : B.post((p.who + p.g) % 3, h, p.who * 3 + p.g);
  return B.paint([
    { f: B.quick(b.f, C0, 1.34, 48), tell: b.tell, R: B.turnZ(p.turn), k, at: [0, 0, -B.FOOT * k + p.h], r: headless ? 0.95 : 1.32, c: headless ? [0, -0.05, -0.38] : [...C0], row: 0, run: [0.95, B.FOOT, 0.02, 0.62], seed: p.who },
    { f: B.quick(post, pc, h * 0.5 + 0.62, 40), R: B.turnZ(0), k, at: [0, 0, p.h], r: h * 0.5 + (p.great ? 0.75 : 0.44), c: [...pc], row: 2, run: [0, -h, 0.6, 1], seed: p.who + 50 },
  ], dens);
}
/** How far below its own middle the lowest of a thing lies, turned so (tiles). */
function lowest(f: B.F3, R: M3, k: number, c: readonly number[], r: number): number {
  let low = 0;
  const n = 34;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let d = 0; d < n; d++) {
    const x = ((a + 0.5) / n * 2 - 1) * r, y = ((b + 0.5) / n * 2 - 1) * r, z = ((d + 0.5) / n * 2 - 1) * r, w = (R[2] * x + R[5] * y + R[8] * z) * k;
    if (w < low && f(c[0] + x, c[1] + y, c[2] + z) < 0) low = w;
  }
  return low;
}
/** A solid turned about its own middle, that middle at the picture's own 0. */
const spun = (f: B.F3, tell: Part['tell'], R: M3, k: number, c: readonly number[], r: number, row: number, seed: number): Part => ({ f, tell, R, k, c: [...c] as [number, number, number], r, row, seed, run: [0.95, -0.2, 0.02, 0.9], at: [0, 1, 2].map((i) => -k * (R[i] * c[0] + R[3 + i] * c[1] + R[6 + i] * c[2])) as [number, number, number] });
/** Tumbled by `deg` the way it flies, `way` degrees round on the floor. */
const tumbled = (R: M3, way: number, deg: number): M3 => { const a = (way * Math.PI) / 180; return B.mul3(R, B.about(-Math.sin(a), Math.cos(a), 0, -deg)); };
export const WAYS = 8, TURNS = 12;
/** Jobs: each a process's own work. */
const JOBS: Record<string, () => Pic[]> = {};
PLACES.forEach((p, i) => { JOBS[`stand${i}`] = () => [picOf(`stand${i}`, standing(p, false, 1), true), ...(p.great ? [] : [picOf(`less${i}`, standing(p, true, 1), true)])]; });
for (let n = 0; n < 14; n++) {
  JOBS[`heads${n}`] = () => {
    const out: Pic[] = [], b = B.sculpt(n, false), f = B.quick(b.f, HEAD, 0.92, 56), crowned = B.CROWNS.includes(n), c = crowned ? B.sculpt(n, false, false, -1, true) : b, g = crowned ? B.quick(c.f, HEAD, 0.92, 56) : f;
    // it flies: eight ways, each once round; half under ink; a crown has come off it
    for (let w = 0; w < WAYS; w++) for (let t = 0; t < TURNS; t++) {
      const R = tumbled(B.turnZ(-45), w * (360 / WAYS), t * (360 / TURNS));
      out.push(picOf(`fly${n}_${w}_${t}`, B.paint([spun(g, c.tell, R, K, HEAD, 0.86, 0, n)], 1, { sub: 3, inked: 0.36 }), false));
      out.push(picOf(`roll${n}_${w}_${t}`, B.paint([spun(g, c.tell, R, K * ROLL, HEAD, 0.86, 0, n)], 1, { sub: 3, inked: 0.36 }), false));
    }
    // on black shoulders: eight ways it may look, clean
    for (let w = 0; w < 8; w++) { const R = B.turnZ(w * 45 - 90); out.push(picOf(`up${n}_${w}`, B.paint([{ f, tell: b.tell, R, k: K, at: [0, 0, 0], r: 1.0, c: [0, -0.05, 0.38], row: 0 }], 1), false)); }
    return out;
  };
  JOBS[`parts${n}`] = () => {
    const out: Pic[] = [];
    for (let q = 0; q < 2; q++) {
      const b = B.sculpt(n, false, false, q, B.CROWNS.includes(n)), c = [[0, 0.24, 0.42], [0, -0.17, 0.46]][q] as [number, number, number], f = B.quick(b.f, HEAD, 0.92, 48);
      // (two ways it may come to lie: the face on its broken back, looking up at us, or on its cheek; the skull behind it on its side, its hair and its neck to us: its broken side was a white lump; and five it turns through before)
      for (let w = 0; w < 2; w++) {
        const T = (roll: number, back: number, turn: number): M3 => B.mul3(B.mul3(B.about(0, 1, 0, roll), B.about(1, 0, 0, back)), B.turnZ(turn));
        const R = q === 0 ? (w ? T(-20, -46, -24) : T(16, -50, -62)) : T(w ? 84 : -76, w ? 20 : -14, w ? 160 : 190);
        const p = spun(f, b.tell, R, K * BIT, c, 0.72, 0, n), low = lowest(f, R, K * BIT, c, 0.72);
        p.at[2] -= low;
        out.push(picOf(`lie${n}_${q}_${w}`, B.paint([p], 1, { inked: 0.25 }), false));
        if (!w) for (let t = 1; t < 6; t++) out.push(picOf(`bit${n}_${q}_${t}`, B.paint([spun(f, b.tell, tumbled(R, 20 + q * 100, -t * 60), K * BIT, c, 0.72, 0, n)], 1, { sub: 3, inked: 0.25 }), false));
      }
    }
    return out;
  };
}
// A CROWN THAT HAS COME OFF: it spins over the floor like a coin, and lies on its ring
JOBS.crowns = () => B.CROWNS.flatMap((n) => {
  const { f: g, tell } = B.crownOf(n), c = [0, -0.06, 0.92] as const, f = B.quick(g, c, 0.62, 48), out: Pic[] = [];
  for (let t = 1; t < 6; t++) out.push(picOf(`crown${n}_${t}`, B.paint([{ ...spun(f, tell, B.mul3(B.about(Math.SQRT1_2, -Math.SQRT1_2, 0, 62), B.turnZ(t * 72)), K * CROWN, c, 0.6, 0, n), run: undefined }], 1, { sub: 3 }), false));
  const R = B.mul3(B.about(1, 0, 0, 6), B.turnZ(-30)), p = { ...spun(f, tell, R, K * CROWN, c, 0.6, 0, n), run: undefined };
  p.at[2] -= lowest(f, R, K * CROWN, c, 0.6);
  out.push(picOf(`crownlie${n}`, B.paint([p], 1), false));
  return out;
});
JOBS.stumps = () => {
  const out: Pic[] = [];
  for (let n = 0; n < 6; n++) {
    const h = 0.42 / K, f = B.post(n % 3, h, n * 5 + 2, 0.27 + 0.07 * (n >> 1)), c = [0, 0, -h / 2] as const;
    out.push(picOf(`stump${n}`, B.paint([{ f: B.quick(f, c, 0.75, 40), R: B.turnZ(0), k: K, at: [0, 0, 0.42], r: 0.62, c: [...c], row: 2, tell: (x, y, z) => { if (z > -h + 0.2 && Math.hypot(x, y) < 0.245) B.OUT.m = B.ROUGH; } }], 1), false));
    // (the rest of the shaft, where it fell)
    const L = 0.66, up: B.F3 = (x, y, z) => Math.max(B.post(n % 3, 1.2, n * 5 + 2)(x, y, z), -0.62 - z + 0.12 * Math.sin(x * 9 + n) * 0.4), cu = [0, 0, -L / 2] as const, R = B.mul3(B.mul3(B.about(1, 0, 0, 90), B.turnZ(0)), B.turnZ([20, 75, 130, 165, -20, -70][n])), fu = B.quick(up, cu, 0.7, 40);
    const p: Part = { ...spun(fu, (x, y, z) => { if (z < -0.5) B.OUT.m = B.ROUGH; void x; void y; }, R, K, cu, 0.55, 2, n), run: undefined };
    p.at[2] -= lowest(fu, R, K, cu, 0.55);
    out.push(picOf(`drum${n}`, B.paint([p], 1), false));
  }
  // (and breasts without a head, on their sides)
  [0, 2, 3, 5, 8, 4].forEach((who, n) => {
    const b = B.sculpt(who, true, true), c = [0, -0.05, -0.45] as const, f = B.quick(b.f, c, 0.78, 44), R = B.mul3(B.mul3(B.about(0, 1, 0, n & 1 ? 84 : -80), B.about(1, 0, 0, 24)), B.turnZ(-45 + [10, -30, 50, 150, -80, 100][n])), p = spun(f, b.tell, R, K, c, 0.74, 0, who);
    p.at[2] -= lowest(f, R, K, c, 0.74);
    out.push(picOf(`breast${n}`, B.paint([p], 1, { inked: 0.5 }), false));
  });
  return out;
};
export const ROW_DENS = 4;
PLACES.forEach((p, i) => { if (p.g === 0) for (const half of ['big', 'bigless']) JOBS[`row${i}${half}`] = () => [picOf(`${half}${i}`, standing(p, half === 'bigless', half === 'big' ? ROW_DENS : 2), true)]; });
/** THE KING'S HEAD, that rolls to the hero's feet as he comes in, three times as large, clean: it turns the way it rolls (KING_WAY, degrees over the floor) a twenty-fourth of a turn a
 *  picture, and in the last it lies on the back of its head, its face to us, and quiet. (godot/scripts/boss_cines/censor_anew.gd) */
export const KING = 3, KING_WAY = 58.7, KING_TURNS = 24;
for (let h = 0; h < 4; h++) JOBS[`king${h}big`] = () => {
  const b = B.sculpt(KING, false), f = B.quick(b.f, HEAD, 0.92, 64), end = B.mul3(B.mul3(B.about(0, 1, 0, 17), B.about(1, 0, 0, -39)), B.turnZ(-52)), out: Pic[] = [];
  for (let t = h; t < KING_TURNS; t += 4) out.push(picOf(`king${t}`, B.paint([{ ...spun(f, b.tell, tumbled(end, KING_WAY, ((t + 1) * 360) / KING_TURNS), K, HEAD, 0.86, 0, KING), run: undefined }], 3), true));
  return out;
};

if (arg('job')) {
  B.finely((arg('job') as string).includes('big') ? 1 : 0.35);
  for (const j of (arg('job') as string).split(',')) writeFileSync(path.join(KEEP, `${j}.json`), JSON.stringify(JOBS[j]()));
  process.exit(0);
}
if (process.argv[1]?.endsWith('censor_busts_bake.ts')) {
  mkdirSync(KEEP, { recursive: true });
  const t0 = performance.now(), only = arg('only')?.split(',');
  const todo = Object.keys(JOBS).filter((j) => (only ? only.some((o) => j.startsWith(o)) : true) || !existsSync(path.join(KEEP, `${j}.json`)));
  // (the longest first)
  todo.sort((a, b) => (/heads|big$/.test(b) ? 1 : 0) - (/heads|big$/.test(a) ? 1 : 0));
  const say = arg('of') ? (arg('of') as string).split('/').map(Number) : null, mine = say ? todo.filter((_, i) => i % say[1] === say[0]) : todo;
  let next = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (next < mine.length) { const j = mine[next++]; await new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `job=${j}`, `keep=${KEEP}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(j)) : ok())); }); } }));
  console.log(`painted ${mine.length}, ${Math.round((performance.now() - t0) / 1000)} s`);
  if (Object.keys(JOBS).some((j) => !existsSync(path.join(KEEP, `${j}.json`)))) process.exit(0);
  // --- laid on sheets, rows of like heights
  const pics = Object.keys(JOBS).flatMap((j) => JSON.parse(readFileSync(path.join(KEEP, `${j}.json`), 'utf8')) as Pic[]);
  const where: Record<string, number[]> = {};
  const sheet = (list: Pic[], W: number, rgb: boolean, file: string): string => {
    let x = 0, y = 0, row = 0;
    const pos = [...list].sort((a, b) => b.h - a.h || a.key.localeCompare(b.key)).map((p) => { if (x + p.w > W) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += p.w + 1; row = Math.max(row, p.h); return { p, q }; }), H = y + row;
    const d = new Uint8Array(W * H * (rgb ? 4 : 1));
    for (const { p, q } of pos) {
      const [n, r, e] = [p.n, p.run, p.eye].map((s) => (s ? Buffer.from(s, 'base64') : null));
      for (let v = 0; v < p.h; v++) for (let u = 0; u < p.w; u++) { const i = v * p.w + u, o = (q[1] + v) * W + q[0] + u; if (rgb) { d[o * 4] = n![i]; d[o * 4 + 1] = r ? r[i] : 0; d[o * 4 + 2] = e ? e[i] : 0; d[o * 4 + 3] = 255; } else d[o] = n![i]; }
      where[p.key] = [q[0], q[1], p.w, p.h, p.ax, p.ay];
    }
    writeFileSync(path.join(OUT, file), rgb ? Buffer.from(encodePng(W, H, d)) : encodeGrey(W, H, d));
    return `${file} ${W}x${H} (${((W * H * (rgb ? 4 : 1)) / 1e6).toFixed(1)} MB in memory)`;
  };
  const told = [
    sheet(pics.filter((p) => /^(stand|less)/.test(p.key)), 1024, true, 'censor_busts.png'),
    sheet(pics.filter((p) => /^(fly|roll|up|lie|bit|crown|stump|drum|breast)/.test(p.key)), 2048, false, 'censor_heads.png'),
    sheet(pics.filter((p) => /^(big|king)/.test(p.key)), 1024, true, 'censor_row.png'),
  ];
  // --- the numbers' colours: marble, the gold leaf, the red stone, ink; by day, in his dark, and with the colour gone
  type RGB = number[];
  const DAY: RGB[][] = [
    [[25, 25, 43], [47, 49, 71], [77, 82, 104], [111, 117, 136], [147, 152, 164], [186, 188, 191], [217, 216, 212], [239, 236, 227], [255, 252, 244]],
    [[30, 18, 34], [56, 33, 42], [84, 51, 44], [120, 78, 46], [156, 107, 52], [194, 145, 66], [228, 186, 98], [249, 224, 152], [255, 248, 218]],
    [[24, 16, 30], [38, 25, 39], [54, 35, 47], [73, 47, 57], [94, 62, 68], [118, 80, 80], [146, 104, 98], [180, 136, 122], [218, 180, 160]],
    [[10, 10, 19], [18, 17, 32], [27, 27, 47], [40, 42, 69], [64, 69, 101], [108, 118, 147], [152, 166, 188], [186, 200, 216], [234, 242, 248]],
  ];
  const NIGHT: RGB[][] = [
    [[13, 15, 33], [25, 30, 56], [41, 50, 84], [59, 73, 112], [81, 98, 140], [108, 127, 167], [137, 157, 192], [170, 189, 216], [206, 221, 238]],
    [[18, 15, 34], [32, 26, 48], [52, 41, 58], [76, 62, 70], [102, 86, 82], [132, 114, 98], [164, 146, 120], [198, 182, 150], [226, 214, 186]],
    [[13, 12, 30], [23, 20, 42], [36, 31, 58], [51, 45, 75], [69, 63, 95], [91, 84, 118], [115, 109, 142], [144, 140, 170], [178, 178, 202]],
    [[6, 7, 17], [11, 13, 28], [18, 22, 43], [29, 37, 66], [48, 61, 98], [84, 104, 144], [124, 147, 184], [160, 182, 212], [210, 226, 244]],
  ];
  const lut = new Uint8Array(64 * 3 * 4), put = (r: number, i: number, c: RGB): void => { const o = (r * 64 + i) * 4; lut[o] = c[0]; lut[o + 1] = c[1]; lut[o + 2] = c[2]; lut[o + 3] = 255; };
  DAY.forEach((R, m) => R.forEach((c, t) => { const i = 1 + m * 9 + t, g = 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2]; put(0, i, c); put(1, i, NIGHT[m][t]); put(2, i, [g * 0.84, g * 0.84, g * 0.85].map(Math.round)); }));
  writeFileSync(path.join(OUT, 'censor_busts_tones.png'), Buffer.from(encodePng(64, 3, lut)));
  const r3 = (v: number): number => Math.round(v * 1000) / 1000;
  // (where its eyes are as it lies there, the picture's dots from its middle)
  const last = pics.find((p) => p.key === `king${KING_TURNS - 1}`)!, E = Buffer.from(last.eye!, 'base64');
  let ex = 0, ey = 0, en = 0;
  for (let y = 0; y < last.h; y++) for (let x = 0; x < last.w; x++) if (E[y * last.w + x] === 255) { ex += x; ey += y; en++; }
  writeFileSync(path.join(OUT, 'censor_busts.json'), JSON.stringify({ his: HIS.map(r3), row_dens: ROW_DENS, ways: WAYS, turns: TURNS, head: K, great: GK, roll: ROLL, king: { turns: KING_TURNS, dens: 3, way: KING_WAY, eyes: [Math.round(ex / Math.max(1, en) - last.ax), Math.round(ey / Math.max(1, en) - last.ay)] }, places: PLACES.map((p) => ({ ...p, x: r3(p.x), y: r3(p.y) })), pics: where }));
  console.log(told.join('\n'), `\n${pics.length} pictures, ${Math.round((performance.now() - t0) / 1000)} s`);
}
