// THE RANGER AND THE MAGE IN THE PAINT OF THE OTHER TEN, HELD TO TODAY'S PICTURES, picture by picture (src/art/ranger_calm.ts, src/art/mage_calm.ts against ranger_anew.ts, mage_anew.ts and mage_moves_anew_paint.ts).
//   node --import tsx tools/ranger_mage_measure.ts <ranger|mage> <side 0-7> [list ...]        one line a list; ALL=1 names every picture that is out
//     far    how far a dot of his body, his bow or her staff lies from today's outline at the most, and how many lie further than two dots (in, out: today's that are missing, new ones that are too many)
//     foot   how far his soles are from where they are today (dots, the lowest row of his boots and their middle)
//     tone   the mean light (of 255) of his face, his sleeves, his skirt: the largest step from one picture to the next while he does not turn
//     ends   how many dots of the first and the last picture are not the standing picture's (for the moves that begin and end in the stand)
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
import type { Skeleton } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';

declare const process: { argv: string[]; env: Record<string, string | undefined> };
paintWithoutCanvas();
const [who, nth, ...only] = process.argv.slice(2), SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, side = SIDES[Number(nth)];
interface Pic { px: { d: Uint8ClampedArray | Uint8Array; w: number; h: number }; stuff: Int32Array; piece?: Int32Array; names?: readonly string[]; ax: number; ay: number; s: Skeleton }
const lists: { name: string; n: number; at: (i: number) => Pic }[] = [];
RANGER_ANEW.on = MAGE_ANEW.on = true;
if (who === 'ranger') {
  for (const [name, m] of Object.entries(RU_MOVES)) { const fps = m.stride !== undefined ? 60 : 30, n = Math.round(m.motion.keys[m.motion.keys.length - 1].at * fps) + (m.motion.loop !== undefined ? 0 : 1); lists.push({ name, n, at: (i) => { const f = paintRuMove(m, i / fps, side), d = f.drawn as unknown as Pic; return { px: f.px, stuff: d.stuff, piece: d.piece, names: d.names, ax: f.ax, ay: f.ay, s: ruPosed(m, i / fps).s }; } }); }
  for (const name of Object.keys(RM_MOVES)) lists.push({ name, n: longOf(name), at: (i) => { const f = paintRm(name, i / 30, side), d = f.drawn as unknown as Pic; return { px: f.px, stuff: d.stuff, piece: d.piece, names: d.names, ax: f.ax, ay: f.ay, s: f.s }; } });
} else {
  for (const [name, m] of Object.entries(MU_MOVES)) { const fps = m.stride !== undefined ? 60 : 30, n = Math.round(m.motion.keys[m.motion.keys.length - 1].at * fps) + (m.motion.loop !== undefined ? 0 : 1); lists.push({ name, n, at: (i) => { const f = paintMuMove(m, i / fps, side), d = f.drawn as unknown as Pic; return { px: f.px, stuff: d.stuff, piece: d.piece, names: d.names, ax: f.ax, ay: f.ay, s: muPosed(m, i / fps).s }; } }); }
  for (const [name, m] of Object.entries(MM_MOVES)) lists.push({ name, n: Math.round(m.long * m.fps) + (m.round ? 0 : 1), at: (i) => { const f = mmFrame(m, i / m.fps, side) as unknown as { px: Pic['px']; stuff: Int32Array; piece?: Int32Array; names?: readonly string[]; ax: number; ay: number }; return { px: f.px, stuff: f.stuff, piece: f.piece, names: f.names, ax: f.ax, ay: f.ay, s: mageAt(m, i / m.fps).s }; } });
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
const boots = (p: Pic, m: Uint8Array): [number, number] => { let low = 0; for (let k = 0; k < W * H; k++) if (m[k] === 1 && Math.abs((k % W) - AX) < 60) low = Math.max(low, Math.floor(k / W)); let n = 0, sx = 0; for (let y = low - 3; y <= low; y++) for (let x = 0; x < W; x++) if (m[y * W + x] === 1) { n++; sx += x; } return [low, sx / Math.max(1, n)]; };
const PARTS: Record<string, RegExp> = who === 'ranger' ? { face: /^face$/, sleeve: /^(arm|fore)[LR]$/, skirt: /^leaf/ } : { face: /^face$/, sleeve: /^(arm|fore)[LR]$/, skirt: /^skirt$/ };
let worst = 0;
for (const l of lists) {
  if (only.length && !only.includes(l.name)) continue;
  let far = 0, inn = 0, out = 0, outN = 0, foot = 0, shift = 0; const named: string[] = [], tones: Record<string, (number | null)[]> = { face: [], sleeve: [], skirt: [] }, look: number[] = [];
  for (let i = 0; i < l.n; i++) {
    calm(false); const a = l.at(i), ma = mask(a); calm(true); const b = l.at(i), mb = mask(b);
    const da = away(ma), db = away(mb); let f = 0, m1 = 0, m2 = 0;
    for (let k = 0; k < W * H; k++) { if (mb[k] === 1 && da[k] > 0) { f = Math.max(f, da[k]); if (da[k] > 2) m2++; } if (ma[k] === 1 && db[k] > 0) { f = Math.max(f, db[k]); if (db[k] > 2) m1++; } }
    far = Math.max(far, f); inn = Math.max(inn, m1); out = Math.max(out, m2); if (m1 + m2 > 0) { outN++; named.push(`${i}(${f}:${m1}/${m2})`); }
    const [la, xa] = boots(a, ma), [lb, xb] = boots(b, mb); foot = Math.max(foot, Math.abs(la - lb)); shift = Math.max(shift, Math.abs(xa - xb));
    for (const [n, re] of Object.entries(PARTS)) { let sum = 0, c = 0; if (b.piece && b.names) for (let k = 0; k < b.piece.length; k++) if (b.piece[k] >= 0 && b.piece[k] < 100000 && re.test(b.names[b.piece[k]])) { const d = b.px.d; sum += 0.3 * d[k * 4] + 0.59 * d[k * 4 + 1] + 0.11 * d[k * 4 + 2]; c++; } tones[n].push(c > 24 ? sum / c : null); }
    look.push(Math.atan2(b.s.face[0][1], b.s.face[0][0]));
  }
  const step = (t: (number | null)[]): string => { let best = 0, at = -1; for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i]; if (a === null || b === null) continue; if (Math.abs(a - b) > best) { best = Math.abs(a - b); at = i; } } return `${best.toFixed(1)}@${at}`; };
  worst = Math.max(worst, inn + out);
  console.log(`${who} ${side.padEnd(6)} ${l.name.padEnd(12)} ${String(l.n).padStart(3)} pictures  far ${String(far).padStart(2)}  over two dots: in ${outN} pictures, at most ${inn} missing ${out} too many   foot ${foot} row ${shift.toFixed(1)} across   tone face ${step(tones.face)} sleeve ${step(tones.sleeve)} skirt ${step(tones.skirt)}${process.env.ALL ? '  ' + named.join(' ') : ''}`);
}
void dot;
