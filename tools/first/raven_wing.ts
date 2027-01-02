// HER OPEN WINGS FROM ALL EIGHT SIDES, in numbers: npx tsx tools/first/raven_wing.ts [<move> ...]. For every picture with an open wing and every side: whether what stands up of it beside or over her head is a cone (its quills seen narrower than NARROW dots, their top a head over her brow), how far it stands over the
// highest tip of her crown, and how much of her face, her hands and her scythe lies under quills. ALL=1: every bad picture by its name.
import { VIEW } from '../../src/art/first/raven';
import { crestAt } from '../../src/art/first/raven';
import { MOVES, shotOf } from '../../src/art/first/raven_moves';
import { solve } from '../../src/art/first/raven_bones';
import type { Move } from '../../src/art/first/raven_moves';
import type { Plume } from '../../src/art/first/raven_hang';
import type { V3 } from '../../src/art/heroes6/queen_solid';
import { dot, len, sub } from '../../src/art/heroes6/queen_solid';
import { viewOf } from '../../src/art/skin';
export const SIDES = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'] as const;
export const NARROW = 26;
type P = readonly [number, number];
/** The least breadth of a heap of points, seen from anywhere round it. */
export const least = (p: readonly P[]): number => { let b = 1e9; for (let a = 0; a < 180; a += 6) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); let lo = 1e9, hi = -1e9; for (const [x, y] of p) { const d = x * c + y * s; if (d < lo) lo = d; if (d > hi) hi = d; } b = Math.min(b, hi - lo); } return b; };
const R = Object.fromEntries(SIDES.map((s) => [s, viewOf(VIEW[s]).rows as readonly V3[]]));
export interface Seen { side: string; wing: 'L' | 'R'; broad: number; cone: boolean; over: number; face: number; hands: number; steel: number; out: number }
/** One picture: each open wing from each side. */
export function wingsSeen(q: Parameters<typeof solve>[0], plumes: readonly Plume[], bare = false): Seen[] {
  const s = solve(q), out: Seen[] = [], crown = crestAt(s).flat();
  const face: V3[] = [s.head, ...[-3, 3].flatMap((l) => [-4, 3].map((u): V3 => [0, 1, 2].map((i) => s.head[i] + s.face[0][i] * 3 + s.face[1][i] * l + s.face[2][i] * u) as never))], hands = [s.L.w, s.R.w], sc = s.s;
  const steel: V3[] = bare || q.ron < 0.5 ? [] : [...Array.from({ length: 12 }, (_, i): V3 => [0, 1, 2].map((k) => sc.butt[k] + ((sc.joint[k] - sc.butt[k]) * i) / 11) as never), ...sc.blade];
  for (const wing of ['L', 'R'] as const) {
    const pl = plumes.filter((p) => p.wing && p.open && p.name.startsWith(`wing${wing}`)), long = pl.filter((p) => p.name.startsWith(`wing${wing}2`)); if (long.length < 4) continue;
    const flat = pl.filter((p) => { const d = sub(p.line[3], p.line[0]); return d[2] > -0.8 * len(d); }); if (flat.length < 4) continue;
    for (const side of SIDES) {
      const [X, Y, Z] = R[side], at = (p: V3): P => [dot(p, X), dot(p, Y)], body: V3[] = [0, 0.25, 0.5, 0.75, 1, 1.25].map((u) => [0, 1, 2].map((i) => (u > 1 ? s.head[i] : s.hip[i] + (s.neck[i] - s.hip[i]) * u)) as never),
        behind = (t: V3, r = 7.5): boolean => { const [x, y] = at(t), z = dot(t, Z); return body.some((c) => { const [cx, cy] = at(c); return Math.hypot(cx - x, cy - y) < r && dot(c, Z) > z + 2; }); };
      // (only what one sees of it: not what is behind her)
      const tips = long.flatMap((p) => [0, 1, 2].flatMap((i) => [0, 0.5, 1].map((u) => [0, 1, 2].map((k) => p.line[i][k] + (p.line[i + 1][k] - p.line[i][k]) * u) as never as V3))).filter((t) => !behind(t, 11)).map(at); if (tips.length < 6) continue;
      // (covered: a quill over it, nearer to the eye)
      const under = (t: V3): boolean => { const [x, y] = at(t), z = dot(t, Z); return pl.some((p) => { for (let i = 0; i < 3; i++) for (let k = 0; k <= 4; k++) { const a = p.line[i], b = p.line[i + 1], u = k / 4, c: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], [cx, cy] = at(c); if (Math.hypot(cx - x, cy - y) < p.wide * 0.8 && dot(c, Z) > z + 2) return true; } return false; }); },  k = (l0: readonly V3[]): number => { const l = l0.filter((t) => !behind(t)); return l.length ? l.filter(under).length / l0.length : 0; };
      // (a face turned from the eye, and hands and scythe before a breast turned from it, are behind her own body whatever her wings do)
      const turnedTo = dot(s.face[0], Z) > -0.1, before = dot(s.trunk[0], Z) > -0.1;
      const broad = least(tips), top = Math.min(...tips.map((p) => p[1]));
      out.push({ side, wing, broad, cone: broad < NARROW && at(s.head)[1] - top > 12, over: Math.min(...crown.map((p) => at(p)[1])) - Math.min(...tips.map((p) => p[1])), face: turnedTo ? k(face) : 0, hands: before ? k(hands) : 0, steel: before ? k(steel) : 0, out: flat.length });
    }
  }
  return out;
}
export const WITH = ['tap1', 'tap2', 'tap3', 'in1', 'in3', 'raise1', 'raise3', 'hold', 'raise', 'big_in', 'big_1', 'big_3', 'big_go', 'big_wait', 'big_end', 'glide', 'struck_f', 'struck_b'];
if (process.argv[1]?.endsWith('raven_wing.ts')) for (const m of process.argv.slice(2).length ? process.argv.slice(2) : WITH) {
  const M: Move = MOVES[m], all: (Seen & { i: number })[] = [];
  for (let i = 0; i < M.frames; i++) { const { q, around } = shotOf(m, i); all.push(...wingsSeen(q, around.hang.plumes, around.bare).map((w) => ({ ...w, i }))); }
  if (!all.length) { console.log(`${m.padEnd(9)} no open wing`); continue; }
  const bad = (f: (w: Seen) => boolean): number => all.filter(f).length, worst = all.reduce((a, b) => (+b.cone - +a.cone || a.broad - b.broad) > 0 ? b : a), top = all.reduce((a, b) => (b.over > a.over ? b : a));
  console.log(`${m.padEnd(9)} seen ${String(all.length).padStart(4)}  cone ${String(bad((w) => w.cone)).padStart(4)}${worst.cone ? ` (least ${worst.broad.toFixed(0)} at ${worst.i} ${worst.side} ${worst.wing})` : ''}  over the crown ${String(bad((w) => w.over > 1)).padStart(3)} (most ${top.over.toFixed(0)} at ${top.i} ${top.side} ${top.wing})  face ${bad((w) => w.face > 0.19)}  hands ${bad((w) => w.hands > 0)}  scythe ${bad((w) => w.steel > 0.25)}`);
  if (process.env.ALL) { const line: Record<string, string[]> = {}; for (const w of all) { const t = [w.cone ? `c${w.broad.toFixed(0)}` : '', w.over > 1 ? `o${w.over.toFixed(0)}` : '', w.face > 0.19 ? 'F' : '', w.hands > 0 ? 'H' : '', w.steel > 0.25 ? 'S' : ''].join(''); if (t) (line[`${w.side} ${w.wing}`] ??= []).push(`${w.i}:${t}`); } for (const [k, v] of Object.entries(line)) console.log('   ', k.padEnd(9), v.join(' ')); }
}
