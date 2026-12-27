// THE TINKERER'S BLOWS, PAINTED: her partner's painter (art/first/tinkerer.ts) led through a move, her mane stepped along, her flywheel answering, and beside her
// THE SWEEP: the sheet of air the wrench's jaws have just torn through, in the wrench's own bright iron: broad and nearly white where the jaws are, combed into
// threads of cold steel where they began. It is the way the jaws really went, no ready-made crescent, and it is behind her or before her as they were.
import { Px } from '../../engine/px';
import type { Skeleton, V3 } from '../skeleton';
import { add, mul } from '../skeleton';
import { TF_CANVAS as C, paintTinkerer, tfCam } from './tinkerer';
import type { TfAround, TfFrame, TfSide } from './tinkerer';
import { Mane } from './tinkerer_mane';
import type { Lock } from './tinkerer_mane';
import { rgb } from './tinkerer_paint';
import { FR, stateAt } from './tinkerer_moves';
import type { Blow } from './tinkerer_moves';

const STEPS = 240;
/** What of her is not told by her bones, picture by picture: her mane, her flywheel (turns), her mouth and eyes. */
export function alongWith(b: Blow, last = b.n): { mane: Lock[]; wheel: number }[] {
  const out: { mane: Lock[]; wheel: number }[] = [], lead = 0.5, s0 = stateAt(b, 0).s, m = new Mane(s0); let w = 0;
  // (her hair comes out of what she did before)
  const prev = b.from, back = (t: number): Skeleton => (prev && t < 0 ? stateAt(prev, prev.next + t / FR).s : stateAt(b, Math.max(0, t / FR)).s);
  for (let j = -Math.round(lead * STEPS); j <= (last - 1) * FR * STEPS + 1e-6; j++) {
    const t = j / STEPS, f = t / FR;
    m.step(back(t), 1 / STEPS, [-14, 0, 3]);
    // (it idles; it runs up as she winds, and races on after the hit)
    const rate = f < 0 ? 1 : f < b.hit ? 1 + 7 * (f / b.hit) : 1 + 7 * Math.max(0, 1 - (f - b.hit) / 14);
    w += rate / STEPS;
    if (j >= 0 && Math.abs(f - Math.round(f)) < 0.5 * FR && Math.round(f) === out.length) out.push({ mane: m.locks(), wheel: w });
  }
  while (out.length < last) out.push(out[out.length - 1]);
  return out;
}
export const faceAt = (b: Blow, f: number): Pick<TfAround, 'eyes' | 'mouth'> => ({ eyes: f > b.hit - 0.5 && f < b.hit + 0.5 ? 0.8 : 1, mouth: f < 2 ? 1 : f < b.hit ? 1 : f < b.hit + 5 ? 2 : 1 });

const SWEEP = ['#2c2f6e', '#5a6cb0', '#9fb6dc', '#e2ecfa', '#ffffff'].map(rgb);
const noise = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** The sweep at a picture, over her and behind her. `she`: what is painted of her (how near each dot is). */
export function sweepAt(b: Blow, f: number, side: TfSide, she: TfFrame): { over: Px; under: Px; any: boolean } {
  const over = new Px(C.w, C.h), under = new Px(C.w, C.h), cam = tfCam(side), z = she.drawn.z, part = she.drawn.part;
  // how far back it reaches (pictures), and how much of it is left
  // (THE STRIKE is a sheet; the picture before it and those after it only what the points of the jaws draw: a sheet there is a flag on a pole)
  const d0 = Math.round(f - b.hit), sheet = d0 === 0, long = sheet ? 1.3 : d0 === -1 ? 0.95 : d0 === 1 ? 0.9 : d0 === 2 ? 1.0 : d0 === 3 ? 0.8 : 0;
  if (!long) return { over, under, any: false };
  const R0 = 24, R1 = 45, NR = 21, NT = 90, tones = new Int8Array(C.w * C.h).fill(-1), near = new Float32Array(C.w * C.h).fill(-1e9);
  const at = (r: number, t: number): V3 => { const s = stateAt(b, t).s; return add(s.handR, mul(s.point, r)); };
  const grid: { x: number; y: number; n: number }[][] = [];
  for (let i = 0; i <= NT; i++) { const t = f - (long * i) / NT, p0 = at(R0, t), p1 = at(R1, t); grid.push(Array.from({ length: NR + 1 }, (_, j) => { const p = add(mul(p0, 1 - j / NR), mul(p1, j / NR)), [x, y] = cam.at(p); return { x, y, n: cam.near(p) }; })); }
  for (let j = 0; j < NR; j++) {
    // (each thread as long as it is: those in the middle of the jaws longest, one in four short)
    const u = (j + 0.5) / NR, lone = j >= NR - 3 ? 1 : j >= NR - 9 && j <= NR - 7 ? 0.65 : j >= NR - 14 && j <= NR - 13 && d0 < 2 ? 0.4 : 0;
    const own = sheet ? (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.06 + u * 1.02))) * (0.6 + 0.4 * noise(Math.floor(j / 2), 3)) * (noise(Math.floor(j / 3), 7) < 0.22 ? 0.5 : 1) : lone;
    if (!own) continue;
    for (let i = 0; i < NT; i++) {
      const v = i / NT; if (v > own) break;
      const k = v / own, tone = sheet ? (k < 0.2 ? 4 : k < 0.42 ? 3 : k < 0.66 ? 2 : k < 0.86 ? 1 : 0) : Math.max(0, (d0 > 1 ? 2 : 3) - Math.floor(k * (d0 > 1 ? 3 : 4))), a = grid[i][j], c = grid[i + 1][j], d = grid[i][j + 1], e = grid[i + 1][j + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.hypot(a.x - e.x, a.y - e.y), Math.hypot(c.x - d.x, c.y - d.y)) * 1.5));
      for (let p = 0; p <= n; p++) for (let q = 0; q <= n; q++) {
        const pu = p / n, qu = q / n, x = Math.floor((a.x * (1 - pu) + c.x * pu) * (1 - qu) + (d.x * (1 - pu) + e.x * pu) * qu), y = Math.floor((a.y * (1 - pu) + c.y * pu) * (1 - qu) + (d.y * (1 - pu) + e.y * pu) * qu);
        if (x < 0 || y < 0 || x >= C.w || y >= C.h) continue;
        const m = y * C.w + x; if (tone > tones[m]) { tones[m] = tone; near[m] = a.n; }
      }
    }
  }
  // (never over the wrench itself, nor the hands on it: they are what one is to see)
  const hers = she.drawn.names.map((n) => /^(jaws|shaft|groove|collar|grip|ring|fist|hand|fore|glove)/.test(n));
  let any = false;
  for (let i = 0; i < C.w * C.h; i++) if (tones[i] >= 0) { any = true; const o = part[i] >= 0 && (hers[part[i]] || z[i] > near[i] + 1) ? under : over, c = SWEEP[tones[i]]; o.d.set([c[0], c[1], c[2], 255], i * 4); }
  return { over, under, any };
}
/** She at a picture of a blow. */
export function herAt(b: Blow, f: number, side: TfSide, along: ReturnType<typeof alongWith>): TfFrame {
  const a = along[Math.max(0, Math.min(along.length - 1, Math.round(f)))];
  return paintTinkerer(stateAt(b, f).s, side, { mane: a.mane, wheel: a.wheel, left: 0, ...faceAt(b, f) });
}
