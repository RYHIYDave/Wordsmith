// THE WARRIOR'S ROLL, HIS BIG MOVES AND HIS NEW BLOWS WITH AXE AND HAMMER: how a move of them is written, posed and painted. The moves themselves are in
// art/warrior_moves_anew_big.ts; tools/warrior_moves_big_bake.ts bakes them. Nothing of the game reads these files. His stance, his runs, his lengths and
// WHEN a blow lands are today's (art/warrior_up_moves.ts, warrior_up_axe_moves.ts, warrior_up_hammer_moves.ts).
//   A key says where his right hand holds the weapon on the figure's own floor, the way the weapon points, and (axe, hammer) the way its edge or face
//   looks; the left hand goes where the haft is, both elbows where the forearms cross it. All goes from key to key on one smooth curve, as his sword's blows.
import { TUNE } from '../game/defs';
import { GREAT_BLADE, KNIGHT_BODY, UNITS_PER_TILE } from './moves3';
import { onBack } from './carried';
import { lightsOut } from './kit';
import { bonesAt, add, cross, dot, heading, len, mul, norm, solve, sub, trunkOf } from './skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from './skeleton';
import { CANVAS3 } from './skin';
import { calmed, paintWarriorAnew, stillPose } from './warrior_anew';
import { WU_SPIN } from './warrior_up';
import type { SwordSkin, WuAround, WuFrame, WuSide } from './warrior_up';
import { WU_REST, WU_TOWN_SHOD_REST, onToes, smoothKeys } from './warrior_up_moves';
import { AXE, heavyKit, heavyRest } from './warrior_up_axe_moves';
import { MAUL } from './warrior_up_hammer_moves';
import { paintArmed, placedAlong, takePlace } from './warrior_up_weapons';
import type { Placed, WeaponTake } from './warrior_up_weapons';

export const FR = 1 / 30;
const D = Math.PI / 180, B = KNIGHT_BODY;
export const HIP = B.ankle + B.shank + B.thigh;
export type P = Partial<Bones>;
export type Arm = 'sword' | 'axe' | 'hammer';

/** A key: his body, and what he holds. `grip`: where on the haft his right hand is (0 as in his guard; `SLID`: down at his left); `edge`: the way its edge or face looks (absent: the way its head goes). */
export interface BigKey { f: number; pose: P; grip?: number; edge?: V3 }
export interface BigMove {
  name: string; arm: Arm; keys: readonly BigKey[]; rest: Bones;
  /** its last picture; a round one's last is its first */
  n: number; round?: boolean;
  /** the picture in which the blow lands */
  hit?: number;
  /** the pictures swept (from, to) */
  swept?: readonly [number, number][];
  /** his hands are empty from picture .. to */
  empty?: readonly [number, number];
  /** how far the game has carried him by a picture (his own lengths): his cloth streams, his feet may slide */
  carried?: (f: number) => number;
  /** how high he is off the floor in the pictures themselves (his own lengths) */
  lift?: (f: number) => number;
  /** a pose laid on the floor: his lowest point touches it, from .. to */
  ground?: readonly [number, number];
  sabatons?: boolean;
  /** the weapon stands where it was left, from this picture on */
  stuck?: { from: number; grip: V3; point: V3; edge: V3 };
  /** a wind of his own (0..1): his skirt and scarf are blown back */
  gale?: (f: number) => number;
  /** THE RULES' STEP of a tap (TUNE.swingStep, at its first moment) is given back in the first four pictures; `stands`: the foot that does not leave the floor in them */
  step?: 'lfx' | 'rfx' | 'none';
  /** the weapon's way goes round freely from key to key, by the short way, through any pole (keys less than half a turn apart) */
  free?: boolean;
  /** he turns on the ball of his left foot, which stays here: from, to, forward, to his left */
  pivot?: readonly (readonly [number, number, number, number])[];
}
export const STEP = TUNE.swingStep * UNITS_PER_TILE;
export const stepLeft = (f: number): number => STEP * Math.max(0, 1 - f / 4);
export const take = (arm: Arm): WeaponTake => (arm === 'hammer' ? MAUL : AXE);
const KIT = { axe: heavyKit(AXE, heavyRest(AXE), true), hammer: heavyKit(MAUL, heavyRest(MAUL), false) };
export const BUTT = KIT.axe.BUTT, SLID = KIT.axe.SLID;
export const restOf = (arm: Arm): Bones => (arm === 'sword' ? WU_REST : heavyRest(take(arm)));
export const TOWN_REST: Bones = WU_TOWN_SHOD_REST;

// --- the words a key is written in
/** His right hand holds it here (forward, to his left, up from the floor), it points round (to his left) and up; past upright `el` goes on over 90. */
export const at = (x: number, y: number, z: number, az: number, el: number): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el });
/** His left hand lets go: from its shoulder, as he faces. */
export const left = (x: number, y: number, z: number, le = 0): P => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, le });
/** His feet: forward, to his left, up; on its toes; turned; its knee. */
export const L = (x: number, y: number, z = 0, toes = 0, turn = 6, knee = 5): P => ({ lfx: x, lfy: y, lfz: z + (toes > 0 ? onToes(toes) : 0), lfp: toes, lft: turn, lk: knee });
export const Rf = (x: number, y: number, z = 0, toes = 0, turn = -40, knee = -28): P => ({ rfx: x, rfy: y, rfz: z + (toes > 0 ? onToes(toes) : 0), rfp: toes, rft: turn, rk: knee });
export const k = (f: number, ...p: P[]): BigKey => ({ f, pose: Object.assign({}, ...p) as P });
export const held = (key: BigKey, grip?: number, edge?: V3): BigKey => ({ ...key, ...(grip !== undefined ? { grip } : {}), ...(edge ? { edge } : {}) });
/** All of a pose turned round where he stands (degrees to his left): feet, hips, hands, weapon, eyes. */
export function turned(p: P, deg: number): P {
  const c = Math.cos(deg * D), s = Math.sin(deg * D), q = { ...p } as Record<string, number>;
  const go = (x: string, y: string, sy = 0): void => { if (q[x] === undefined) return; const X = q[x], Y = q[y] + sy; q[x] = X * c - Y * s; q[y] = X * s + Y * c - sy; };
  go('px', 'py'); go('lfx', 'lfy', B.stance); go('rfx', 'rfy', -B.stance); if (p.rhIn === 2) go('rhx', 'rhy');
  if (p.lhIn === 1 || p.lhIn === 2) go('lhx', 'lhy');
  for (const f of ['yaw', 'faceTurn', 'lft', 'rft', 'lk', 'rk', 'wAz']) q[f] = (q[f] ?? 0) + deg;
  return q as P;
}

// ---------------------------------------------------------------------------------------------
// FROM KEYS TO POSES: his hand and the weapon's way at each key are smoothed with his bones; how the weapon is rolled about itself is made from the way its edge is wanted.
interface Made { keys: Key3[]; edge: (t: number) => V3 | null }
const made = new Map<BigMove, Made>();
const FULL = (m: BigMove, key: BigKey): Bones => {
  const g = key.grip ?? 0, two = key.pose.lhIn === undefined || key.pose.lhIn === 3;
  return { ...m.rest, ...key.pose, ...(m.arm !== 'sword' && two && !key.pose.stow && !m.rest.stow ? { lhIn: 3, lhx: BUTT - g, lhy: 0, lhz: 0 } : {}), pt: g } as Bones;
};
const headOf = (q: Bones, g: number): V3 => add(solve(B, q as Posed).handR, mul(heading(q.wAz, q.wEl), 24 - g));
function make(m: BigMove): Made {
  let was = made.get(m);
  if (was) return was;
  const heavy = m.arm !== 'sword' && !m.rest.stow, kit = m.arm === 'hammer' ? KIT.hammer : KIT.axe;
  const full = m.keys.map((x) => FULL(m, x)), heads = m.keys.map((x, i) => headOf(full[i], x.grip ?? 0));
  const keys3: Key3[] = m.keys.map((x, i) => {
    let p: P = full[i];
    if (heavy) {
      // (the elbows are sought with the edge as it will be: it does not change where they are)
      p = kit.elbowed({ ...p, wRoll: 0 });
      if (x.pose.re !== undefined) p.re = x.pose.re;
    }
    return { at: x.f * FR, pose: p };
  });
  const keys = smoothKeys(keys3, m.rest);
  // (A LEFT HAND THAT LEAVES THE WEAPON OR COMES TO IT goes the straight way from the one place to the other, each taken where he and the weapon are then)
  const inOf = keys3.map((x) => x.pose.lhIn as number);
  for (const x of keys) {
    let i = 0;
    while (i < keys3.length - 2 && x.at > keys3[i + 1].at + 1e-9) i++;
    if (inOf[i] === inOf[i + 1]) continue;
    const u0 = Math.max(0, Math.min(1, (x.at - keys3[i].at) / (keys3[i + 1].at - keys3[i].at))), u = u0 * u0 * (3 - 2 * u0), q = x.pose as Bones;
    const place = (y: Key3): V3 => solve(B, { ...m.rest, ...q, lhIn: y.pose.lhIn, lhx: y.pose.lhx, lhy: y.pose.lhy, lhz: y.pose.lhz } as Posed).handL;
    const a = place(keys3[i]), z = place(keys3[i + 1]);
    Object.assign(q, { lhIn: 2, lhx: a[0] + (z[0] - a[0]) * u, lhy: a[1] + (z[1] - a[1]) * u, lhz: a[2] + (z[2] - a[2]) * u });
  }
  // (the way the edge looks at each key; between two it goes over by the straight way)
  const N = m.keys.length;
  const edges = m.keys.map((x, i): V3 => x.edge ?? norm(sub(heads[Math.min(N - 1, i + 1)], heads[Math.max(0, i - 1)]), [0, 0, -1]));
  const edge = (t: number): V3 | null => {
    if (!heavy) return null;
    const f = t / FR; let i = 0;
    while (i < N - 2 && f > m.keys[i + 1].f) i++;
    const u = Math.max(0, Math.min(1, (f - m.keys[i].f) / Math.max(1e-6, m.keys[i + 1].f - m.keys[i].f)));
    return norm(add(mul(edges[i], 1 - u), mul(edges[i + 1], u)), edges[i]);
  };
  if (m.free) {
    const V = m.keys.map((x, i) => heading(full[i].wAz, full[i].wEl)), F = m.keys.map((x) => x.f);
    let az = full[0].wAz;
    for (const x of keys) {
      const f = x.at / FR; let i = 0;
      while (i < V.length - 2 && f > F[i + 1]) i++;
      const h = F[i + 1] - F[i], u = Math.max(0, Math.min(1, (f - F[i]) / h)), th = Math.acos(Math.max(-1, Math.min(1, dot(V[i], V[i + 1])))), sl = (w: number): V3 => (th < 1e-3 ? V[i] : add(mul(V[i], Math.sin((1 - w) * th) / Math.sin(th)), mul(V[i + 1], Math.sin(w * th) / Math.sin(th))));
      // (as fast through a key as the two stretches beside it, still at both ends)
      const ang = (j: number): number => (j < 0 || j >= V.length - 1 ? 0 : Math.acos(Math.max(-1, Math.min(1, dot(V[j], V[j + 1])))) / (F[j + 1] - F[j])), here = ang(i) || 1e-6;
      const m0 = Math.min(3, i === 0 ? 0 : Math.min(ang(i - 1), here * 3) / here), m1 = Math.min(3, i === V.length - 2 ? 0 : Math.min(ang(i + 1), here * 3) / here);
      const a0 = (m0 + (i ? 1 : 0)) / 2, a1 = (m1 + (i < V.length - 2 ? 1 : 0)) / 2, w = (u ** 3 - 2 * u ** 2 + u) * a0 + (-2 * u ** 3 + 3 * u ** 2) + (u ** 3 - u ** 2) * a1, d = sl(w), q = x.pose as Bones;
      let a = Math.hypot(d[0], d[1]) < 1e-3 ? az : Math.atan2(d[1], d[0]) / D;
      while (a - az > 180) a -= 360; while (a - az < -180) a += 360;
      az = a; q.wAz = a; q.wEl = Math.asin(Math.max(-1, Math.min(1, d[2]))) / D;
    }
  }
  if (heavy) {
    let near = m.rest.wRoll;
    for (const x of keys) {
      const q = x.pose as Bones, flip = Math.cos(q.wEl * D) < 0 ? 180 : 0;
      const a = kit.aim(q.wAz, q.wEl, edge(x.at) as V3, near + flip);
      // (never more than so fast about its haft: a head that spins on its haft in one picture is seen to flip)
      const want = a.wRoll - flip, step = Math.max(-28, Math.min(28, want - near));
      near += x.at === 0 || m.free ? want - near : step;
      q.wRoll = near + flip;
    }
  }
  if (m.ground) for (const x of keys) {
    const f = x.at / FR, q = x.pose as Bones, [a, z] = m.ground;
    if (f < a - 1e-6 || f > z + 1e-6) continue;
    for (let i = 0; i < 3; i++) q.pz -= lowest(solve(B, q as Posed), q, m.arm, !!m.rest.stow) - Math.max(0, m.lift?.(f) ?? 0);
  }
  made.set(m, (was = { keys, edge }));
  return was;
}
/** How low he comes: his lowest skin over the floor. */
export function lowest(s: Skeleton, q: Bones, arm: Arm, away: boolean): number {
  let z = Infinity;
  const on = (p: V3, r: number): void => { z = Math.min(z, p[2] - r); };
  for (const o of trunkOf(B, s)) z = Math.min(z, o.c[2] - Math.hypot(o.r[0][2] * o.h[0], o.r[1][2] * o.h[1], o.r[2][2] * o.h[2]) - 1);
  on(s.head, 5.4); on(s.shoulderL, 3.8); on(s.shoulderR, 3.8); on(s.kneeL, 3.2); on(s.kneeR, 3.2); on(s.hipL, 3.4); on(s.hipR, 3.4); on(s.elbowL, 2.4); on(s.elbowR, 2.4);
  on(s.heelL, 0.4); on(s.heelR, 0.4); on(s.toeL, 0.4); on(s.toeR, 0.4);
  if (away) { const b = onBack(B, s, arm === 'sword' ? 'sword' : 'sword'); on(add(b.grip, mul(b.point, 32)), 0.5); on(add(b.grip, mul(b.point, -9)), 0.5); }
  return z;
}

export interface BigPosed { q: Posed; s: Skeleton; rightOn: number; placed: Placed | null }
export const endOf = (m: BigMove): number => m.n;
export function posed(m: BigMove, f: number, bare = false): BigPosed {
  const g = m.round ? ((f % m.n) + m.n) % m.n : Math.max(0, Math.min(m.n, f)), q = bonesAt(make(m).keys, m.rest, g * FR);
  for (const [a, z, x, y] of m.pivot ?? []) if (g >= a && g <= z) {
    const b = B.ball * Math.cos(q.lfp * D);
    delete q.from; delete q.to;
    q.lfx = x - Math.cos(q.lft * D) * b; q.lfy = y - Math.sin(q.lft * D) * b - B.stance; q.lfz = onToes(Math.max(0, q.lfp));
  }
  if (m.step && !bare && g < 4) {
    const by = stepLeft(g);
    delete q.from; delete q.to;
    q.px -= by; q.lfx -= by; q.rfx -= by;
    if (q.lhIn === 2) q.lhx -= by;
    if (m.step !== 'none') q[m.step] = (m.keys[0].pose[m.step] as number) - STEP;
  }
  const s = solve(B, q);
  const on = q.pt;
  if (m.arm === 'sword') return { q, s, rightOn: 0, placed: null };
  if (m.stuck && g >= m.stuck.from) return { q, s, rightOn: on, placed: placedAlong(m.stuck.grip, m.stuck.point, m.stuck.edge) };
  return { q, s, rightOn: on, placed: takePlace(take(m.arm), B, s, q, on) };
}
export const swept = (m: BigMove, f: number): boolean => (m.swept ?? []).some(([a, z]) => f >= a - 1e-6 && f <= z + 1e-6);
export const isEmpty = (m: BigMove, f: number): boolean => !!m.empty && f >= m.empty[0] && f <= m.empty[1];

// ---------------------------------------------------------------------------------------------
// WHAT COMES AFTER HIM: his skirt on a spring from his hips, stepped 120 times a second (as in art/warrior_moves_anew.ts), and blown back by a wind that is only his.
type Sway = NonNullable<WuAround['sway']>;
const sways = new Map<BigMove, Sway[]>();
function swayAt(m: BigMove, f: number): Sway {
  let out = sways.get(m);
  const H = 1 / 120, turns = m.round ? 3 : 1, N = Math.round((m.n * FR * turns) / H);
  if (!out) {
    const cap = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
    const hips = (i: number): { p: V3; yaw: number } => {
      const F = (i * H) / FR, q = bonesAt(make(m).keys, m.rest, (m.round ? F % m.n : Math.min(m.n, F)) * FR), far = m.carried ? m.carried(F) : 0;
      return { p: [q.px + cap(far, -1e4, 1e4), q.py, q.pz + (m.lift?.(F) ?? 0)], yaw: q.yaw };
    };
    const h0 = hips(0), p = [...h0.p], v = [0, 0, 0];
    let yaw = h0.yaw, w = 0;
    out = [];
    for (let i = 0; i <= N; i++) {
      const h = hips(i), g = m.gale?.((i * H) / FR) ?? 0;
      for (let j = 0; j < 3; j++) { v[j] += ((h.p[j] - p[j]) * 420 - v[j] * 30) * H; p[j] += v[j] * H; }
      let dy = h.yaw - yaw; if (m.round) dy -= Math.round(dy / 360) * 360;
      w += (dy * 420 - w * 30) * H; yaw += w * H;
      const flap = g * 1.4 * Math.sin(i * H * 21);
      out.push({ off: [cap((p[0] - h.p[0]) * 0.8, -8, 8) - g * 7, cap((p[1] - h.p[1]) * 0.8, -8, 8) + flap, cap((p[2] - h.p[2]) * 1.2, -2, 11) + g * 2.5 + flap * 0.6], turn: cap((yaw - h.yaw - (m.round ? Math.round((yaw - h.yaw) / 360) * 360 : 0)) * 0.6, -32, 32), out: cap(Math.abs(w) * 0.008 + Math.max(0, p[2] - h.p[2]) * 0.5, 0, 7) });
    }
    sways.set(m, out);
  }
  return out[Math.max(0, Math.min(N, Math.round((f * FR) / H) + (m.round ? Math.round((2 * m.n * FR) / H) : 0)))];
}

// ---------------------------------------------------------------------------------------------
// PAINTED
export type Skin = SwordSkin | WeaponTake;
const STILL = new Map<object, { q: Posed; s: Skeleton }[]>();
const shifted = (s: Skeleton, by: number): Skeleton => {
  const out = { ...s } as Record<string, unknown>;
  for (const [n, v] of Object.entries(s)) if (!['point', 'across', 'poleL', 'poleR'].includes(n) && Array.isArray(v) && v.length === 3 && typeof v[0] === 'number') out[n] = [v[0] + by, v[1], v[2]];
  return out as unknown as Skeleton;
};
export function paintBig(m: BigMove, f: number, side: WuSide, skin?: Skin, smear = true, calm = true): WuFrame {
  const out = posed(m, f).q.out, p = painted(m, f, side, skin, smear, calm);
  return out > 0.01 ? { ...p, ...lightsOut(p, out) } : p;
}
function painted(m: BigMove, f: number, side: WuSide, skin: Skin | undefined, smear: boolean, calm: boolean): WuFrame {
  return calm && m.round && !m.carried ? calmed(m, `${side}|${skin?.id ?? ''}|${smear}`, f * FR, m.n * FR, 0, (u) => posed(m, u / FR).s, (u) => frame(m, u / FR, side, skin, smear)) : frame(m, f, side, skin, smear);
}
function frame(m: BigMove, f: number, side: WuSide, skin: Skin | undefined, smear: boolean): WuFrame {
  const p = posed(m, f), before = (b: number): Skeleton => { const g = m.round ? f - b : Math.max(0, f - b), s = posed(m, g).s, gone = m.carried ? Math.min(30, m.carried(f) - m.carried(g)) : 0; return gone ? shifted(s, -gone) : s; };
  const steady = m.carried || !m.round ? undefined : stillPose(STILL, m, Math.round(f), m.n, (i) => posed(m, i));
  const wind = m.round ? (f % m.n) / m.n : ((f * FR) / 1.2) % 1;
  const around: WuAround = { prev: before(1), past: before(3), wind, sway: swayAt(m, f), ...(steady ? { steady } : {}), ...(m.sabatons ? { sabatons: true } : {}) };
  const sw = smear && swept(m, f), empty = isEmpty(m, f);
  const ten = Array.from({ length: 11 }, (_, i) => (m.round ? f - i / 5 : Math.max(0, f - i / 5)));
  if (m.arm === 'sword') {
    const blade = (g: number): readonly [V3, V3] => { const s = posed(m, g).s; return [add(s.handR, mul(s.point, 1.3)), add(s.handR, mul(s.point, 1.3 + GREAT_BLADE))]; };
    return paintWarriorAnew(p.s, p.q, side, B, { ...around, ...(sw ? { trail: ten.map(blade), smear: 1 } : {}), ...(skin ? { sword: skin as SwordSkin } : {}), ...(m.stuck && f >= m.stuck.from ? { stuck: { grip: m.stuck.grip, point: m.stuck.point } } : {}) });
  }
  const t = (skin as WeaponTake | undefined) ?? take(m.arm);
  const trail = sw && !empty ? ten.filter((g) => !isEmpty(m, g)).map((g) => posed(m, g).placed as Placed) : undefined;
  if (m.stuck && f >= m.stuck.from) return paintArmed(t, p.s, p.q, side, B, around, undefined, { rightOn: p.rightOn, empty: true, second: p.placed });
  return paintArmed(t, p.s, p.q, side, B, around, undefined, { rightOn: p.rightOn, empty, trail });
}
/** (these moves go further than his old canvas: the tools that paint them widen it first) */
export function wider(): void {
  if (CANVAS3.w === 256) return;
  for (const v of Object.values(WU_SPIN) as { ax: number }[]) v.ax += 40;
  Object.assign(CANVAS3, { w: 256, h: 240, ax: 124, ay: 172 });
}
export { B as BODY, add, mul, cross, dot, len, norm, sub, heading, GREAT_BLADE };
