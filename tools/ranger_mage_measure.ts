// THE RANGER AND THE MAGE IN THE PAINT OF THE OTHER TEN, HELD TO TODAY'S PICTURES, picture by picture (src/art/ranger_calm.ts, src/art/mage_calm.ts against ranger_anew.ts, mage_anew.ts and mage_moves_anew_paint.ts).
//   node --import tsx tools/ranger_mage_measure.ts <ranger|mage> <side 0-7> [list ...]        one line a list; ALL=1 names every picture that is out
//     far    how far a dot of his body, his bow or her staff lies from today's outline at the most, and how many lie further than two dots (in, out: today's that are missing, new ones that are too many)
//     foot   how far his soles are from where they are today (dots, the lowest row of his boots and their middle)
//     tone   the mean light (of 255) of his face (of the dots seen in both pictures), each sleeve, his skirt and the rest, lines left out: the largest step from one picture to the next while that part hangs still (he turns by less
//            than 4 degrees, its joints go less than 1.2 dots against one another), how many such steps are over 6, and how many over 6 fall where it swings
//     moved  how much light moves from one picture to the next over the whole list (every dot both have, by how much lighter or darker it is, in hundreds): today's -> the new; and the picture in which the new moves most more than today's
// Nothing of the game imports it.
// @ts-ignore - node typings are not part of this project
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { RANGER_CALM } from '../src/art/ranger_calm';
import { paintRuMove, ruPosed } from '../src/art/ranger_up_art';
import { RU_MOVES } from '../src/art/ranger_up_moves';
import { RM_MOVES, longOf, paintRm } from '../src/art/ranger_moves_anew';
import { MAGE_ANEW } from '../src/art/mage_anew';
import { MAGE_CALM } from '../src/art/mage_calm';
import { muPosed, paintMuMove } from '../src/art/mage_up_art';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { MM_MOVES, mageAt } from '../src/art/mage_moves_anew';
import { mmFrame } from '../src/art/mage_moves_anew_art';
import { dot } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { MM_CANVAS } from '../src/art/mage_moves_anew_paint';
import { CANVAS3, stage } from '../src/art/skin';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';

declare const process: { argv: string[]; env: Record<string, string | undefined> };
paintWithoutCanvas();
const [who, nth, ...only] = process.argv.slice(2), SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, side = SIDES[Number(nth)];
interface Pic { px: { d: Uint8ClampedArray | Uint8Array; w: number; h: number }; stuff: Int32Array; piece?: Int32Array; names?: readonly string[]; seam?: Uint8Array; ax: number; ay: number; s: Skeleton }
const lists: { name: string; n: number; at: (i: number) => Pic }[] = [];
RANGER_ANEW.on = MAGE_ANEW.on = true;
if (who === 'ranger') {
  for (const [name, m] of Object.entries(RU_MOVES)) { const fps = m.stride !== undefined ? 60 : 30, n = Math.round(m.motion.keys[m.motion.keys.length - 1].at * fps) + (m.motion.loop !== undefined ? 0 : 1); lists.push({ name, n, at: (i) => { const f = paintRuMove(m, i / fps, side), d = f.drawn as unknown as Pic; return { px: f.px, stuff: d.stuff, piece: d.piece, names: d.names, seam: d.seam, ax: f.ax, ay: f.ay, s: ruPosed(m, i / fps).s }; } }); }
  for (const name of Object.keys(RM_MOVES)) lists.push({ name, n: longOf(name), at: (i) => { const f = paintRm(name, i / 30, side), d = f.drawn as unknown as Pic; return { px: f.px, stuff: d.stuff, piece: d.piece, names: d.names, seam: d.seam, ax: f.ax, ay: f.ay, s: f.s }; } });
} else {
  for (const [name, m] of Object.entries(MU_MOVES)) { const fps = m.stride !== undefined ? 60 : 30, n = Math.round(m.motion.keys[m.motion.keys.length - 1].at * fps) + (m.motion.loop !== undefined ? 0 : 1); lists.push({ name, n, at: (i) => { const f = paintMuMove(m, i / fps, side), d = f.drawn as unknown as Pic; return { px: f.px, stuff: d.stuff, piece: d.piece, names: d.names, seam: d.seam, ax: f.ax, ay: f.ay, s: muPosed(m, i / fps).s }; } }); }
  for (const [name, m] of Object.entries(MM_MOVES)) lists.push({ name, n: Math.round(m.long * m.fps) + (m.round ? 0 : 1), at: (i) => { const f = mmFrame(m, i / m.fps, side) as unknown as { px: Pic['px']; stuff: Int32Array; piece?: Int32Array; names?: readonly string[]; seam?: Uint8Array; ax: number; ay: number }; return { px: f.px, stuff: f.stuff, piece: f.piece, names: f.names, seam: f.seam, ax: f.ax, ay: f.ay, s: mageAt(m, i / m.fps).s }; } });
}
const W = 256, H = 224, AX = 128, AY = 152, calm = (on: boolean): void => { RANGER_CALM.on = MAGE_CALM.on = on; };
/** Which dots are of the figure itself (1) or only light, string or arrow (2), on one canvas for both. */
function mask(p: Pic): Uint8Array {
  const o = new Uint8Array(W * H);
  for (let y = 0; y < p.px.h; y++) for (let x = 0; x < p.px.w; x++) { const k = y * p.px.w + x, X = x - p.ax + AX, Y = y - p.ay + AY; if (p.px.d[k * 4 + 3] === 255 && p.stuff[k] >= 0 && X >= 0 && Y >= 0 && X < W && Y < H) o[Y * W + X] = p.stuff[k] < 1000 ? 1 : 2; }
  return o;
}
/** How far (in steps to a neighbour, corners too) every dot is from the nearest that is there. */
function away(m: Uint8Array): Uint8Array {
  const d = new Uint8Array(W * H).fill(99);
  let ring: number[] = [];
  m.forEach((v, k) => { if (v) { d[k] = 0; ring.push(k); } });
  for (let n = 1; ring.length && n < 30; n++) { const next: number[] = []; for (const k of ring) { const x = k % W, y = (k - x) / W; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (d[q] === 99) { d[q] = n; next.push(q); } } } ring = next; }
  return d;
}
/** How light each dot is, on one canvas for both (-1: none). */
function lights(p: Pic): Float32Array {
  const o = new Float32Array(W * H).fill(-1), d = p.px.d;
  for (let y = 0; y < p.px.h; y++) for (let x = 0; x < p.px.w; x++) { const k = y * p.px.w + x, X = x - p.ax + AX, Y = y - p.ay + AY; if (d[k * 4 + 3] === 255 && p.stuff[k] >= 0 && X >= 0 && Y >= 0 && X < W && Y < H) o[Y * W + X] = 0.3 * d[k * 4] + 0.59 * d[k * 4 + 1] + 0.11 * d[k * 4 + 2]; }
  return o;
}
const moved = (a: Float32Array, b: Float32Array): number => { let s = 0; for (let k = 0; k < W * H; k++) if (a[k] >= 0 && b[k] >= 0) s += Math.abs(a[k] - b[k]); return s / 100; };
const boots = (p: Pic, m: Uint8Array): [number, number] => { let low = 0; for (let k = 0; k < W * H; k++) if (m[k] === 1 && Math.abs((k % W) - AX) < 60) low = Math.max(low, Math.floor(k / W)); let n = 0, sx = 0; for (let y = low - 3; y <= low; y++) for (let x = 0; x < W; x++) if (m[y * W + x] === 1) { n++; sx += x; } return [low, sx / Math.max(1, n)]; };
const PARTS: Record<string, RegExp> = { sleeveL: /^(arm|fore)L$/, sleeveR: /^(arm|fore)R$/, skirt: who === 'ranger' ? /^leaf/ : /^skirt$/, body: /^(trunk|cap[LR])$/, cloak: /^(cloak|hood|hoodpoint|cape|roll)$/, legs: /^leg[LR]$/, boots: /^(boot|foot|cuff)[LR]$/, hat: /^(hat|brim|cap)$/ };
/** The dark of a line (a seam in the stuff's own deep tone is one too: `seam`). */
const INKED = (d: ArrayLike<number>, i: number): boolean => d[i] === 18 && d[i + 1] === 15 && d[i + 2] === 44;
/** How much the light of the face's dots that are seen in both pictures changed, the head laid on the head (of 255). */
function faceStep(a: Pic, b: Pic): number | null {
  if (!a.piece || !b.piece || !a.names || !b.names) return null;
  const of = (p: Pic): Map<number, number> => { const m = new Map<number, number>(), n = p.names!.indexOf('face'), [hx, hy] = turnedStage(stage(WU_SPIN[side].camera, p.ax, p.ay, p.px.w > 176 ? MM_CANVAS : CANVAS3), WU_SPIN[side].spin).at(p.s.head), x0 = Math.floor(hx) - 40, y1 = Math.floor(hy); for (let k = 0; k < p.piece!.length; k++) if ((p.piece![k] === n || p.piece![k] === -3) && !INKED(p.px.d, k * 4) && !p.seam?.[k]) m.set((Math.floor(k / p.px.w) - y1 + 200) * 1000 + (k % p.px.w) - x0, 0.3 * p.px.d[k * 4] + 0.59 * p.px.d[k * 4 + 1] + 0.11 * p.px.d[k * 4 + 2]); return m; };
  const A = of(a), B = of(b); let best: number | null = null, least = 1e9;
  // (a drawn face goes from dot to dot: the one is laid on the other where it lies best, one dot to any side)
  for (const o of [0, -1, 1, -1000, 1000, -1001, -999, 999, 1001]) { let sa = 0, sb = 0, n = 0, off = 0; for (const [k, v] of A) { const w = B.get(k + o); if (w !== undefined) { sa += v; sb += w; off += Math.abs(v - w); n++; } } if (n >= 24 && off / n < least) { least = off / n; best = Math.abs(sa - sb) / n; } }
  return best;
}
/** The joints a part hangs on: it turns (or swings) when these move against one another by more than SWING dots from one picture to the next, or when he turns by more than TURN degrees. */
const HANGS: Record<string, readonly (keyof Skeleton)[]> = { sleeveL: ['shoulderL', 'elbowL', 'handL'], sleeveR: ['shoulderR', 'elbowR', 'handR'], skirt: ['waist', 'hipL', 'hipR', 'kneeL', 'kneeR'], body: ['neck', 'shoulderL', 'shoulderR', 'pelvis', 'elbowL', 'elbowR'], cloak: ['neck', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'pelvis'], legs: ['hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'], boots: ['kneeL', 'kneeR', 'ankleL', 'ankleR', 'toeL', 'toeR'], hat: ['head', 'neck'], face: ['head', 'neck'] };
const TURN = 4, SWING = 1.2;
function swings(name: string, a: Skeleton, b: Skeleton): boolean {
  const d = HANGS[name].map((j) => { const v = a[j] as V3, w = b[j] as V3; return [w[0] - v[0], w[1] - v[1], w[2] - v[2]] as const; });
  return d.some((v) => d.some((w) => Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]) > SWING));
}
let worst = 0;
for (const l of lists) {
  if (only.length && !only.includes(l.name)) continue;
  let far = 0, inn = 0, out = 0, outN = 0, foot = 0, shift = 0; const named: string[] = [], tones: Record<string, (number | null)[]> = Object.fromEntries(Object.keys(PARTS).map((n) => [n, []])), look: V3[] = [], bones: Skeleton[] = [], faces: (number | null)[] = [null]; let last: Pic | null = null;
  // (today's first, all of them, then the new ones: each painter keeps the pictures it needs again)
  calm(false);
  const was = Array.from({ length: l.n }, (_, i) => { const a = l.at(i), ma = mask(a); return { ma, foot: boots(a, ma), light: lights(a) }; });
  const nowLight: Float32Array[] = [];
  // (OLD=1: the tones of today's paint, by the same names)
  calm(!process.env.OLD);
  for (let i = 0; i < l.n; i++) {
    const { ma } = was[i], b = l.at(i), mb = mask(b);
    nowLight.push(lights(b));
    const da = away(ma), db = away(mb); let f = 0, m1 = 0, m2 = 0;
    for (let k = 0; k < W * H; k++) { if (mb[k] === 1 && da[k] > 0) { f = Math.max(f, da[k]); if (da[k] > 2) m2++; } if (ma[k] === 1 && db[k] > 0) { f = Math.max(f, db[k]); if (db[k] > 2) m1++; } }
    far = Math.max(far, f); inn = Math.max(inn, m1); out = Math.max(out, m2); if (m1 + m2 > 0) { outN++; named.push(`${i}(${f}:${m1}/${m2})`); }
    const [la, xa] = was[i].foot, [lb, xb] = boots(b, mb); foot = Math.max(foot, Math.abs(la - lb)); shift = Math.max(shift, Math.abs(xa - xb));
    for (const [n, re] of Object.entries(PARTS)) { let sum = 0, c = 0; if (b.piece && b.names) for (let k = 0; k < b.piece.length; k++) if (b.piece[k] >= 0 && b.piece[k] < 100000 && re.test(b.names[b.piece[k]]) && !INKED(b.px.d, k * 4) && !b.seam?.[k]) { const d = b.px.d; sum += 0.3 * d[k * 4] + 0.59 * d[k * 4 + 1] + 0.11 * d[k * 4 + 2]; c++; } tones[n].push(c >= 20 ? sum / c : null); }
    if (last) faces.push(faceStep(last, b));
    last = { ...b, px: { ...b.px, d: b.px.d.slice() } as Pic['px'], piece: b.piece?.slice(), seam: b.seam?.slice() };
    look.push(b.s.chest[0]);
    bones.push(b.s);
  }
  // (he turns: his chest looks another way than in the picture before, by more than TURN degrees)
  const turns = look.map((v, i) => i > 0 && Math.acos(Math.max(-1, Math.min(1, dot(v, look[i - 1])))) * (180 / Math.PI) > TURN);
  const step = (d: (i: number) => number | null, n: number, name = 'face'): string => { let best = 0, at = -1, over = 0, turned = 0; for (let i = 1; i < n; i++) { const v = d(i), moved = turns[i] || swings(name, bones[i - 1], bones[i]); if (v === null) continue; if (v > 6) { if (moved) turned++; else over++; } if (!moved && v > best) { best = v; at = i; } } return `${best.toFixed(1)}@${at}${over ? ` (${over} over 6)` : ''}${turned ? ` (${turned} as it swings)` : ''}`; };
  if (process.env.SHOW) for (const [n, t] of Object.entries(tones)) if (new RegExp(process.env.SHOW).test(n)) console.log(`${l.name} ${n}: ${t.map((v, i) => (v === null ? '-' : v.toFixed(0)) + (turns[i] ? 't' : '')).join(' ')}`);
  const byPart = Object.entries(tones).map(([n, t]) => `${n} ${step((i) => (t[i - 1] === null || t[i] === null ? null : Math.abs(t[i - 1]! - t[i]!)), t.length, n)}`).join('  ');
  worst = Math.max(worst, inn + out);
  const m0 = was.map((v, i) => (i ? moved(was[i - 1].light, v.light) : 0)), m1 = nowLight.map((v, i) => (i ? moved(nowLight[i - 1], v) : 0)), up = m1.map((v, i) => v - m0[i]), top = up.indexOf(Math.max(...up)), all = (v: number[]): string => v.reduce((p, q) => p + q, 0).toFixed(0);
  console.log(`${who} ${side.padEnd(6)} ${l.name.padEnd(12)} ${String(l.n).padStart(3)} pictures  far ${String(far).padStart(2)}  over two dots: in ${outN} pictures, at most ${inn} missing ${out} too many   foot ${foot} row ${shift.toFixed(1)} across   \n      moved ${all(m0)} -> ${all(m1)}, most over today ${up[top].toFixed(0)}@${top}\n      tone  face ${step((i) => faces[i], faces.length)}  ${byPart}${process.env.ALL ? '  ' + named.join(' ') : ''}`);
}
