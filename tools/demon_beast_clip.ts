// NOTHING GOES THROUGH ANYTHING: the beast's every picture measured in his own solids (the skins art/demon_anew.ts lays, caught as it paints), not by eye.
//   npx tsx tools/demon_beast_clip.ts <part> <parts> [move,move]
// A point of one part that lies inside another part's skin is told with how deep it is, in his own measure (100 tall). What lies inside by his build (an arm's root in its shoulder, a neck in
// his trunk) is told apart by where he stands: his own stance before this work (SHADOW_STANCE, the owner's yes) is measured the same way, and only what is deeper than there counts.
// Told too: how far each shoulder is from its place on his ribs, and how far behind his back an arm is drawn.
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { DEMON_BEAST } from '../src/art/demon_beast';
import { Heap } from '../src/art/solid_anew';
import { add, cross, dot, norm, solve, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { WOLF_B } from '../src/dev/demon_new';
import { RIG_CANVAS } from '../src/dev/sculpt_demon_rig';
import { drawShadowAt, shadowMoves, shadowPose } from '../src/dev/shadow_moves';
import type { ShadowMove } from '../src/dev/shadow_moves';
paintWithoutCanvas(); gameSwitches(); DEMON_ANEW.on = true;
let caught: Heap | undefined;
const begin = Heap.prototype.begin;
Heap.prototype.begin = function (this: Heap, s: number, n: string): number { caught = this; return begin.call(this, s, n); };
/** His skins at a moment, seen from a side (only his wings are turned by it). */
export function skins(m: ShadowMove, t: number, turn: number): Map<string, number[]> {
  const was = { ...RIG_CANVAS };
  Object.assign(RIG_CANVAS, { w: 4, h: 4, ax: -900, ay: -900 });
  try { drawShadowAt('front', m, t, turn); } finally { Object.assign(RIG_CANVAS, was); }
  const h = caught as Heap, out = new Map<string, number[]>();
  for (let i = 0; i < h.part.length; i++) { if (h.shadeOnly[i]) continue; const n = h.parts[h.part[i]].name, a = out.get(n) ?? []; if (!a.length) out.set(n, a); for (let j = 0; j < 9; j++) a.push(h.P[i * 9 + j]); }
  return out;
}
/** How much of the way round `p` a skin goes: one half and over, it is inside. */
function around(p: V3, T: readonly number[]): number {
  let w = 0;
  for (let i = 0; i < T.length; i += 9) {
    const ax = T[i] - p[0], ay = T[i + 1] - p[1], az = T[i + 2] - p[2], bx = T[i + 3] - p[0], by = T[i + 4] - p[1], bz = T[i + 5] - p[2], cx = T[i + 6] - p[0], cy = T[i + 7] - p[1], cz = T[i + 8] - p[2];
    const a = Math.hypot(ax, ay, az), b = Math.hypot(bx, by, bz), c = Math.hypot(cx, cy, cz);
    w += Math.atan2(ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx), a * b * c + (ax * bx + ay * by + az * bz) * c + (bx * cx + by * cy + bz * cz) * a + (cx * ax + cy * ay + cz * az) * b);
  }
  return Math.abs(w) / (2 * Math.PI);
}
/** How far from a skin, near enough: to the nearest of its pieces' planes' own points. */
function depth(p: V3, T: readonly number[]): number {
  let best = 1e9;
  for (let i = 0; i < T.length; i += 9) {
    const a: V3 = [T[i], T[i + 1], T[i + 2]], ab = sub([T[i + 3], T[i + 4], T[i + 5]], a), ac = sub([T[i + 6], T[i + 7], T[i + 8]], a), n0 = cross(ab, ac);
    if (Math.hypot(...n0) < 1e-6) continue;
    const ap = sub(p, a), d00 = dot(ab, ab), d01 = dot(ab, ac), d11 = dot(ac, ac), d20 = dot(ap, ab), d21 = dot(ap, ac), q = d00 * d11 - d01 * d01;
    let v = (d11 * d20 - d01 * d21) / q, w = (d00 * d21 - d01 * d20) / q;
    v = Math.max(0, Math.min(1, v)); w = Math.max(0, Math.min(1 - v, w));
    best = Math.min(best, Math.hypot(ap[0] - ab[0] * v - ac[0] * w, ap[1] - ab[1] * v - ac[1] * w, ap[2] - ab[2] * v - ac[2] * w));
  }
  return best;
}
const box = (T: readonly number[]): number[] => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < T.length; i++) { const c = i % 3; b[c] = Math.min(b[c], T[i]); b[c + 3] = Math.max(b[c + 3], T[i]); } return b; };
const SIDE = { '1': 'L', '-1': 'R' } as const;
/** What a part belongs to: his left's arm, his head ... */
function group(n: string): string {
  const s = n.match(/(-?1)(:\d)?$/)?.[1] as '1' | '-1' | undefined, L = s ? SIDE[s] : n.endsWith('L') ? 'L' : n.endsWith('R') ? 'R' : '';
  if (/^arm/.test(n)) return `upper arm ${L}`;
  if (/^delt/.test(n)) return `shoulder ${L}`;
  if (/^(fore|spur|wrist|guard)/.test(n)) return `forearm ${L}`;
  if (/^(palm|cap|talon|knuck|finger|hand|plate)/.test(n)) return `claw ${L}`;
  if (/^leg|^shin|^foot|^toe/.test(n)) return `leg ${L}`;
  if (/^(wingarm|thumb|wfinger)/.test(n)) return `wing bone ${L}`;
  if (/^sheet/.test(n)) return `wing ${L}`;
  if (/^(trunk|neck|tail|horn)/.test(n)) return n.match(/^[a-z]+/)?.[0] as string;
  if (/^(ridge|barb)/.test(n)) return 'tail';
  if (/^(spines|ember|eye)/.test(n)) return 'spine';
  return 'head';
}
/** The skins that hold a body, and what may be in which (the two that grow out of each other are not asked). */
const SOLID = /^(trunk|skull|jaw|arm[LR]|delt|fore-?1|palm|leg[LR]|shin)/;
const grown = (a: string, b: string): boolean => {
  const [x, y] = [a, b].sort(), s = (q: string): string => q.slice(-1), j = `${x.replace(/ [LR]$/, '')}|${y.replace(/ [LR]$/, '')}`;
  if (a === b) return true;
  if (/^(claw\|forearm|forearm\|upper arm|shoulder\|upper arm|wing\|wing bone)$/.test(j)) return s(a) === s(b);
  return /^(neck\|trunk|head\|neck|head\|horn|spine\|trunk|tail\|trunk|shoulder\|trunk|neck\|shoulder|horn\|neck)$/.test(j);
};
export interface Through { what: string; deep: number; at: V3 }
export function through(T: Map<string, number[]>, joints: { sh: [V3, V3]; hip: [V3, V3]; neck: V3; spine: V3 }): Through[] {
  const best = new Map<string, Through>();
  for (const [S, tri] of T) {
    if (!SOLID.test(S)) continue;
    const gs = group(S), b = box(tri);
    for (const [P, pts] of T) {
      const gp = group(P);
      if (grown(gs, gp) || P === S) continue;
      const seen = new Set<string>();
      for (let i = 0; i < pts.length; i += 3) {
        const p: V3 = [pts[i], pts[i + 1], pts[i + 2]];
        if (p[0] < b[0] || p[1] < b[1] || p[2] < b[2] || p[0] > b[3] || p[1] > b[4] || p[2] > b[5]) continue;
        // (the roots: an arm in its own shoulder, a leg in his hips, a wing in his back)
        const far = (q: V3): number => Math.hypot(...sub(p, q)), g = gp.replace(/ [LR]$/, ''), h = gs.replace(/ [LR]$/, '');
        if ((g === 'upper arm' || h === 'upper arm') && (g === 'trunk' || h === 'trunk') && Math.min(far(joints.sh[0]), far(joints.sh[1])) < 19) continue;
        if ((g === 'leg' || h === 'leg') && (g === 'trunk' || h === 'trunk' || h === g) && Math.min(far(joints.hip[0]), far(joints.hip[1])) < 15) continue;
        if (g.startsWith('wing') && (h === 'trunk' || h === 'shoulder' || h === 'upper arm') && far(joints.spine) < 24) continue;
        const key = p.map((v) => v.toFixed(1)).join();
        if (seen.has(key)) continue;
        seen.add(key);
        if (around(p, tri) < 0.5) continue;
        const d = depth(p, tri), what = `${gp} in ${gs}`, had = best.get(what);
        if (!had || had.deep < d) best.set(what, { what, deep: d, at: p });
      }
    }
  }
  return [...best.values()];
}
export const jointsAt = (m: ShadowMove, t: number): { s: ReturnType<typeof solve>; j: Parameters<typeof through>[1] } => { const s = solve(WOLF_B, shadowPose(m, t)); return { s, j: { sh: [s.shoulderL, s.shoulderR], hip: [s.hipL, s.hipR], neck: s.neck, spine: add(s.neck, [-6, 0, -4]) } }; };
/** The sides from which his wings stand differently (the painter turns a wing out where it would stand on its edge: art/demon_anew.ts turnOut), each way of it once. */
const old = shadowMoves()[0], ways = new Set<string>();
const TURNS = (Object.keys(MORE_TURN) as MoreSide[]).filter((side) => { const T = skins(old, 0, MORE_TURN[side]), k = [...T].filter(([n]) => n.startsWith('wingarm')).map(([, a]) => a.slice(-9).map((v) => v.toFixed(0)).join()).join(); if (ways.has(k)) return false; ways.add(k); return true; });
/** What his old stance has inside what. */
const allowed = new Map<string, number>();
for (let f = 0; f < 96; f += 12) for (const x of through(skins(old, f / 30, 0), jointsAt(old, f / 30).j)) { const k = x.what.replace(/ [LR]\b/g, ''); allowed.set(k, Math.max(allowed.get(k) ?? 0, x.deep)); }
const [part, parts, only] = process.argv.slice(2), jobs: [string, number][] = [];
for (const [id, m] of Object.entries(DEMON_BEAST)) if (!only || only.split(',').includes(id)) for (let f = 0; f < m.n; f += id === 'stand' ? 6 : 1) jobs.push([id, f]);
if (part === '0') console.log(`ALLOWED (his old stance): ${[...allowed].map(([k, v]) => `${k} ${v.toFixed(1)}`).join('; ') || 'nothing'}`);
/** Where a shoulder sits on his ribs as he stands: along them, across, up. */
const PLACE = [13, 24, 15], FREE = 1.6;
for (let q = Number(part); q < jobs.length; q += Number(parts)) {
  const [id, f] = jobs[q], m = DEMON_BEAST[id], t = f / m.fps, { s, j } = jointsAt(m, t), sunk = m.sunk(t), worst = new Map<string, { deep: number; side: string }>();
  // (his wings are turned a little for each side they are seen from: all eight; the rest is the same from everywhere)
  TURNS.forEach((side, i) => {
    let T = skins(m, t, MORE_TURN[side]);
    if (i) T = new Map([...T].filter(([n]) => SOLID.test(n) || /^(wing|thumb|wfinger|sheet)/.test(n)));
    for (const x of through(T, j)) {
      // (what is under the floor is not seen)
      if (x.at[2] < sunk - 1 || (i && !x.what.startsWith('wing'))) continue;
      const over = x.deep - (allowed.get(x.what.replace(/ [LR]\b/g, '')) ?? 0), had = worst.get(x.what);
      if (over > FREE && (!had || had.deep < x.deep)) worst.set(x.what, { deep: x.deep, side });
    }
  });
  const ch = s.upper ?? s.chest, behind = ([['L', s.shoulderL, s.elbowL, 1], ['R', s.shoulderR, s.elbowR, -1]] as const).map(([c, a, e, k]) => { const v = norm(sub(e, a)), fwd = dot(v, ch[0]), out = dot(v, ch[1]) * k; return [c, (Math.atan2(-fwd, Math.max(0.001, Math.hypot(out, dot(v, ch[2])))) * 180) / Math.PI, (Math.atan2(-out, Math.abs(fwd) + 0.001) * 180) / Math.PI] as const; });
  const arms = behind.filter(([, b, x]) => b > 50 || x > 62).map(([c, b, x]) => (b > 50 ? `arm ${c} ${b.toFixed(0)} behind his back` : `arm ${c} ${x.toFixed(0)} across`));
  // (each shoulder's place on his ribs, along, across and up them)
  const off = ([s.shoulderL, s.shoulderR] as const).map((p) => { const d = sub(p, s.ribs); return [dot(d, s.chest[0]), dot(d, s.chest[1]), dot(d, s.chest[2])]; });
  const where = off.map((o) => Math.hypot(o[0] - PLACE[0], Math.abs(o[1]) - PLACE[1], o[2] - PLACE[2])), loose = Math.max(...where) > 5 ? `shoulder ${Math.max(...where).toFixed(0)} off its place` : '';
  console.log(`${id} ${f}|${[...worst].map(([k, v]) => `${k} ${v.deep.toFixed(1)}`).concat(arms, loose ? [loose] : []).join('|')}`);
}
