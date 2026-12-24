// THE PRINCESS'S ENTRANCE, THE SHIRT, WITH THE FIGURE PAINTED ANEW: the same scene, the same poses at the same times, the same shirt, needles and thread
// (art/princess_scene.ts), in the new figure's hands; her gown, her hair and her sleeves stepped through all of it. Its last picture is her fight's first.
// Baked by tools/princess_anew_entrance_bake.ts; played by godot/scripts/boss_cines/princess.gd while PRINCESS_ANEW is on.
import type { Px } from '../engine/px';
import { paintBits } from './new_mobs3';
import type { Bit, Shape } from './new_mobs3';
import type { Sheet, Stage } from './skin';
import { paintPw } from './princess_anew';
import { HOVER, PW_BODY, PW_MOVES, bonesAt, frameOf, smooth } from './princess_anew_moves';
import type { P, PwMove } from './princess_anew_moves';
import * as S from './princess_scene';
import { PRINCESS_BODY, PRINCESS_REST } from './princess';
import { add, lerp3, mul, solve, standing, sub } from './skeleton';
import type { Posed, Skeleton, V3 } from './skeleton';
import { turnedStage } from './warrior_up';

/** How much greater she and what she sits on are than what the scene was drawn on. */
export const BIG = 1.08;
const B = PW_BODY, O = PRINCESS_BODY, hipsOf = (b: typeof B): number => solve(b, { ...standing(b) } as never).pelvis[2], H0 = hipsOf(B), HO = hipsOf(O);
const LONG = ['px', 'py', 'lfx', 'lfy', 'lfz', 'rfx', 'rfy', 'rfz'] as const;
const IDLE = PW_MOVES.idle.pose(0), IDLE_S = bonesAt(PW_MOVES.idle, 0);
/** How far she is up in the air as her fight has it (0: as the scene was drawn, near the ground). */
const aloft = (t: number): number => smooth(S.RISE + 0.1, S.SHAKE + 0.1, t);
const mid = (s: Skeleton): V3 => lerp3(s.shoulderL, s.shoulderR, 0.5);
const old = (t: number): { at: S.HerAt; s: Skeleton } => { const at = S.herAt(t); return { at, s: solve(O, { ...PRINCESS_REST, ...at.pose } as unknown as Posed) }; };
/** Her body then; `D`: how far what is in her hands has come with them from where the scene drew it. */
function hereAt(t0: number): { pose: P; D: V3 } {
  const t = Math.max(0, Math.min(S.LONG, t0)), { at, s: so } = old(t), q = { ...PRINCESS_REST, ...at.pose } as unknown as Record<string, number>, p = { ...q } as Record<string, number>;
  for (const k of LONG) p[k] = q[k] * BIG;
  const up = aloft(t) * (HOVER - 3);
  p.pz = (HO + q.pz) * BIG - H0 + up; p.lfz += up; p.rfz += up; p.hunch = q.hunch ?? 0;
  // (in the air her feet hang pointed, as in her fight)
  const k = aloft(t), R = IDLE as unknown as Record<string, number>;
  for (const f of ['lfp', 'rfp', 'lft', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'lfx', 'rfx', 'lfy', 'rfy']) p[f] = p[f] + ((R[f] ?? 0) - p[f]) * k;
  p.lfz += (R.lfz - HOVER) * k; p.rfz += (R.rfz - HOVER) * k;
  const free = { ...p, lhIn: 1, rhIn: 1, lhx: 8, lhy: 4, lhz: -14, rhx: 8, rhy: -4, rhz: -14 }, sn = solve(B, free as unknown as Posed), D = sub(mid(sn), mid(so));
  let l = add(so.handL, D), r = add(so.handR, D);
  // (her finger on her own lips)
  const w = smooth(S.HUSH + 0.12, S.HUSH + 0.4, t) * (1 - smooth(S.FALL - 0.04, S.FALL + 0.08, t));
  if (w > 0) { const [f, le, u] = sn.face, h = B.headR; r = lerp3(r, add(add(sn.head, mul(u, -0.5 * h[2] - 3.0)), add(mul(f, h[0] * 0.95 + 1.6), mul(le, 1.2))), w); }
  // (and into her fight's own stand)
  const e = smooth(S.COVER + 0.35, S.LONG - 0.12, t);
  if (e > 0) {
    for (const f of Object.keys(p)) if (typeof R[f] === 'number') p[f] += (R[f] - p[f]) * e;
    l = lerp3(l, IDLE_S.handL, e); r = lerp3(r, IDLE_S.handR, e);
  }
  return { pose: { ...(p as unknown as P), lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2] } as P, D };
}
const storm = (t: number): number => S.stormAt(t);
const drum = (t: number): number => 1 - smooth(S.RISE + 0.2, S.RISE + 0.5, t);
/** (as she sits: her gown lies over the drum, and round it) */
const SEAT: readonly [V3, V3, number][] = [[[-2, 0, 2], [-2, 0, 17.6 * BIG - 7], 9.6 * BIG]];
const N30 = Math.round(S.LONG * 30) + 1;
export const E_ALL: PwMove = {
  name: 'eshirt', fps: 30, n: N30, long: S.LONG, before: (t) => hereAt(((t % S.STITCH) + S.STITCH) % S.STITCH).pose, pose: (t) => hereAt(t).pose, xBefore: () => ({ round: SEAT }),
  x: (t) => ({ round: drum(t) > 0.5 ? SEAT : undefined, flare: 0.5 * storm(t) * (0.5 + 0.5 * Math.sin(t * 19)), finger: t > S.HUSH + 0.27 && t < S.FALL + 0.03 ? 1 : 0 }),
};
/** (her knitting: a loop of its own) */
export const E_KNIT: PwMove = { name: 'eknit', fps: 30, n: Math.round(S.STITCH * 30), long: S.STITCH, loop: true, pose: (t) => hereAt(t).pose, x: () => ({ round: SEAT }) };

const shifted = (b: Bit, f: (p: V3) => V3): Bit => {
  const s = b.shape;
  let o: Shape = s;
  if (s.k === 'rod' || s.k === 'thread') o = { ...s, a: f(s.a), b: f(s.b) } as Shape;
  else if (s.k === 'ball' || s.k === 'panel') o = { ...s, c: f(s.c) } as Shape;
  else if (s.k === 'cloth') o = { ...s, rings: s.rings.map((r) => ({ ...r, c: f(r.c), ...(r.pts ? { pts: r.pts.map(f) } : {}) })) };
  else if (s.k === 'band') o = { ...s, ring: { ...s.ring, c: f(s.ring.c) } };
  else if (s.k === 'dot' || s.k === 'mote' || s.k === 'glow') o = { ...s, p: f(s.p) } as Shape;
  return { ...b, shape: o };
};
/** What she holds then, as the scene paints it, come with her hands. */
function heldBits(t: number, st: Stage): Bit[] {
  if (t >= S.COVER - 1e-6) return [];
  const { at, s } = old(t), out: Bit[] = [], put = (part: string, piece: string, shape: Shape): void => { out.push({ part, piece, shape }); };
  if (at.shirt) S.shirtBits(typeof at.shirt === 'function' ? at.shirt(s) : at.shirt, put);
  at.more?.(s, put);
  void st;
  const { D } = hereAt(Math.min(t, S.FALL)), fallen = t > S.FALL;
  // (the thread runs down to its ball on the ground, and what falls falls to it)
  const f = (low: boolean) => (p: V3): V3 => add(p, mul(D, low ? Math.max(0, Math.min(1, (p[2] - 3) / 34)) : 1));
  return out.filter((b) => b.part !== 'thumbs').map((b) => shifted(b, f(fallen || b.part === 'yarn' || b.part === 'lap')));
}
/** Her then, `K` dots to a length, turned as the scene turns her; on a canvas of its own. */
export function herAnew(t: number, K: number, can: S.Can): Px {
  const knit = t < S.STITCH - 1e-6, fr = frameOf(knit ? E_KNIT : E_ALL, Math.min(N30 - 1, Math.round((knit ? t : t) * 30))), deg = S.degAt(t), off = mul(S.offAt(t), BIG);
  const lay = (st: Stage): Sheet[] => {
    const got: Sheet[] = [], bits = heldBits(t, turnedStage(st, deg)).map((b) => S.placed(b, K, deg));
    if (bits.length) paintBits({ ...st, part: (w) => { const q = st.part(w as never); got.push(q); return q; } }, bits, [0, 0, 40 * K]);
    return got;
  };
  return paintPw(fr, 'front', { near: K > 1.5, bare: t < S.COVER, grip: t < S.FALL + 0.04, smile: S.herAt(t).smile ?? 0, old: lay }, can, undefined, K, deg, off).px;
}
export const seatK = BIG;
