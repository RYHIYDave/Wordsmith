// HOW THE STOKER PAINTED ANEW MOVES (art/stoker_anew.ts paints him), on today's bones, through keys as today's are (art/stoker_moves.ts): his stand, his walk, his
// death (art/stoker_anew_fall.ts), and his three moves (art/stoker_anew_fight.ts).
// HE IS HEAVY: his belly and his skirt come after him (`hangsOf`, stepped 120 times a second), and in his three moves the game lets his chimney's smoke hang where
// he was (`flue`, tableOf: stoker_anew_fx.gd `smoke`).
import { at3, clamp, mixn, sm } from './gking_anew';
import { SPADE, spadeOf } from './stoker_anew';
import type { SaFrame, Spade, StokeSay } from './stoker_anew';
import { ST_DIES, ST_KEY0, ST_STAND, diesPlan, heatAt, numbersFn, poseOfNumbers, standKey } from './stoker_moves';
import type { Plan, StKey } from './stoker_moves';
import { FIGHT, FIGHT_LISTS, SWELL_T, TILE } from './stoker_anew_fight';
import type { Fight } from './stoker_anew_fight';
import { ST_BODY, ST_REST } from './stoker';
import { add, dot, heading, len, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';

const B = ST_BODY, R = ST_REST;
type P = Partial<Bones>;
export const f = (n: number): number => n / 30;
export const ramp = (t: number, a: number, b: number): number => sm((t - a) / (b - a));
/** Stretches [from, to, of how many pictures one is painted (2)]. */
export type Slow = readonly (readonly [number, number, number?])[];
export interface SaMove { long: number; fps: number; n: number; loop?: boolean; slow?: Slow; num: (t: number) => Record<string, number>; feet?: (t: number) => P; say: (t: number, s: Skeleton) => Partial<StokeSay>; fight?: Fight }

const more = (k: StKey, b: P, m: Partial<StKey> = {}): StKey => ({ ...k, ...m, body: { ...(k.body ?? {}), ...b } });
const STEPS = 48;
const round = (long: number, key: (t: number) => StKey): Plan => ({ long, keys: Array.from({ length: STEPS + 1 }, (_, i) => [(i / STEPS) * long, key((i / STEPS) * long)] as const) });

/** HOW HE STANDS NOW: his left fist carried forward, his right elbow back, so that from the side both his arms stand clear of his bulk. */
const LEFT0: V3 = [25, 11, -33];
/** Keys that do not say where his left fist is have it there. */
export const based = (p: Plan): Plan => ({ ...p, keys: p.keys.map(([t, k]) => [t, { ...k, left: k.left ?? LEFT0, wl: k.wl ?? (k.left ? undefined : [-0.7, 0.8, -0.1]), wr: k.wr ?? (k.grip || k.az ? undefined : [-1, -0.6, -0.1]) }] as const) });
/** Today's keys whose left fist hangs, with it where he carries it now (to `until` seconds). */
const carried = (p: Plan, until = 9): Plan => ({ ...p, keys: p.keys.map(([t, k]) => [t, k.left && t < until ? { ...k, left: add(k.left, sub(LEFT0, ST_KEY0.left as V3)) } : k] as const) });
// --- STANDING AND WALKING ------------------------------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2;
/** Today's breath, his fists where he carries them now. */
export const standNow = (t: number): StKey => { const k = standKey(t), l = k.left as V3, l0 = ST_KEY0.left as V3; return { ...k, left: add(LEFT0, sub(l, l0)), wl: [-0.7, 0.8, -0.1], wr: [-1, -0.6, -0.1] }; };
/** HIS WALK: twice today's pace, every step stamped: he throws a knee up, leans out over the foot that is coming down and drops on it with all of him. */
export const SA_WALK = { frames: 16, fps: 20, pace: 2.8 } as const;
const WALK = SA_WALK.frames / SA_WALK.fps;
const walkFoot = (u0: number): [number, number, number] => {
  const u = ((u0 % 1) + 1) % 1, half = (SA_WALK.pace * TILE * WALK) / 4;
  if (u < 0.5) return [3 + half - 4 * half * u, 0, u > 0.36 ? 26 * ((u - 0.36) / 0.14) ** 2 : 0];
  const v = (u - 0.5) * 2, g = sm(clamp(v / 0.86));
  return [3 - half + 2 * half * g, 21 * Math.sin(Math.PI * v ** 0.86) ** 0.9, 30 * Math.sin(Math.PI * clamp(v * 1.7)) - 15 * Math.sin(Math.PI * clamp((v - 0.45) / 0.55))];
};
const walkMore = (t: number): StKey => {
  const u = t / WALK, a = u * TAU, c = Math.cos(a), s = Math.sin(a), drop = Math.cos(2 * a - 0.55), l = walkFoot(u), r = walkFoot(u + 0.5), dn = Math.max(0, drop) ** 2;
  return { body: { pz: R.pz - 1.5 - 5.2 * dn + 2.2 * Math.max(0, -drop), px: 2, py: 5.5 * Math.cos(a - 0.5), roll: 8 * Math.cos(a - 0.5), side: 4 * Math.cos(a - 0.5), yaw: 11 * s, twist: -14 * s, pitch: 10 + 3 * dn, bend: 6 + 3 * dn, hunch: 14 + 5 * dn, shrug: 0.35 + 0.35 * dn, faceTurn: 2 * s, faceUp: 0 - 5 * dn, faceTilt: 2 * c,
    lfx: l[0], lfy: R.lfy - 2, lfz: l[1], lfp: l[2], rfx: r[0], rfy: R.rfy + 2, rfz: r[1], rfp: r[2] },
  grip: [R.rhx + 5 + 7 * s, R.rhy - 3, R.rhz + 4 + 2 * drop], az: R.wAz - 2 + 5 * s, el: R.wEl + 2 + 2 * drop, left: add(LEFT0, [-9 * s, 1, 6 * Math.max(0, -s)]), wl: [-0.7, 0.8, -0.1], wr: [-1, -0.6, -0.1] };
};
const LONG = { idle: 2.4, walk: WALK, die: ST_DIES.long } as const;
const heatOf = (list: string, t: number): number => heatAt(list === 'idle' || list === 'walk' ? 'stand' : 'dying', t) + (list === 'die' ? -0.02 : 0.08);
const since = (t: number, t0: number, k: number): { k: number; since: number } | null => (t >= t0 && t < t0 + 0.6 ? { k, since: t - t0 } : null);
const M0 = (long: number, fps: number, plan: Plan, o: Omit<SaMove, 'long' | 'fps' | 'n' | 'num'>): SaMove => ({ long, fps, n: Math.round(long * fps) + (o.loop ? 0 : 1), num: numbersFn(based(plan)), ...o });
export const SA_MOVES: Record<string, SaMove> = {
  idle: M0(LONG.idle, ST_STAND.fps, round(LONG.idle, standNow), { loop: true, slow: [[0, 2.4]], say: (t) => ({ heat: heatOf('idle', t), smoke: 0.55 + 0.35 * Math.max(0, -Math.sin((t / LONG.idle) * TAU)) }) }),
  walk: M0(LONG.walk, SA_WALK.fps, round(LONG.walk, walkMore), { loop: true, say: (t) => ({ heat: heatOf('walk', t), smoke: 0.7, scrape: 0.35 }) }),
  die: M0(LONG.die, 20, carried(diesPlan(), 0.2), {
    slow: [[0, 0.8], [2.55, 3.0], [3.0, 4.2, 6]],
    say: (t) => { const k = ramp(t, ST_DIES.build[0], ST_DIES.strike[0]); return { heat: 0.55 + 0.4 * ramp(t, 0, 0.25) + 0.75 * k, over: 0.82 * k ** 2.6, doorL: 0.1 * k, doorR: 0.16 * k, left: 0.2, right: t > ST_DIES.drop ? 0.2 : undefined, dropped: t > ST_DIES.drop ? ramp(t, ST_DIES.drop, 0.4 + ST_DIES.drop) ** 0.7 : undefined, burst: since(t, 0.02, 0.9) ?? (t > 0.9 ? since(t, 0.9, 1.2) : null), smoke: 0.7 + 0.5 * k }; },
  }),
  ...Object.fromEntries(Object.entries(FIGHT).map(([l, m]) => [l, M0(m.long, m.fps ?? 30, m.plan, { fight: m, loop: m.loop, slow: m.slow, feet: m.feet, say: m.say })])),
};
export const SA_LISTS = ['idle', 'walk', 'die', ...FIGHT_LISTS] as const;
const wrap = (m: SaMove, t: number): number => (m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long));
/** Everything of a skeleton turned about his floor point, `deg` to his left. */
const turnedBy = <T,>(v: T, deg: number): T => {
  const c = Math.cos(deg * Math.PI / 180), n = Math.sin(deg * Math.PI / 180), go = (q: unknown): unknown => (!Array.isArray(q) ? q : q.length === 3 && typeof q[0] === 'number' ? [q[0] * c - q[1] * n, q[0] * n + q[1] * c, q[2]] : q.map(go));
  return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, q]) => [k, go(q)])) as T;
};
/** His bones as he faces, not turned. */
function squareAt(m: SaMove, t0: number): Skeleton {
  const t = wrap(m, t0), q = { ...R, ...poseOfNumbers(m.num(t)), ...(m.feet ? m.feet(t) : {}) } as Posed;
  // (his feet further apart than today's, and he a little lower between them)
  return solve(B, { ...q, lfy: q.lfy + 3.5, rfy: q.rfy - 3.5, pz: q.pz - 0.6 } as Posed);
}
export function bonesAt(m: SaMove, t0: number): Skeleton { const s = squareAt(m, t0), a = m.fight?.spin?.(wrap(m, t0)) ?? 0; return a ? turnedBy(s, a) : s; }
const rootAt = (m: SaMove, t: number): V3 => { const r = m.fight?.root?.(m.loop ? t : clamp(t, 0, m.long)); return r ? [r[0], r[1], 0] : [0, 0, 0]; };
function spadeAt(m: SaMove, t0: number, s: Skeleton): Spade {
  const t = wrap(m, t0), v = m.num(t), way = norm(heading(v.az, v.el)), face: V3 = [v.fx, v.fy, v.fz], q = spadeOf(s.handR, way, face, v.hold);
  // (never through the floor: lifted out of it, but where he drives it in)
  const low = Math.min(q.lip[2], q.heel[2]) - SPADE.half * Math.abs(q.across[2]);
  if (low > 0.4 || m.fight?.dig?.(t)) return q;
  const up = 0.5 - low, tip = at3(q.lip, [0, 0, 1], up), w2 = norm(sub(tip, s.handR)), w1 = norm(sub(q.lip, s.handR)), turnBy = add(way, sub(w2, w1));
  return spadeOf(s.handR, norm(turnBy), face, v.hold);
}
let _pl: Spade | null = null;
/** Standing in the floor where he drove it, as he begins THE BLOWOUT. */
export const planted = (): Spade => (_pl ??= spadeAt(SA_MOVES.swell, SWELL_T.off, squareAt(SA_MOVES.swell, SWELL_T.off)));
export function spadeOn(m: SaMove, t0: number, s: Skeleton): Spade | null {
  const t = wrap(m, t0), a = m.fight?.spin?.(t) ?? 0, k = m.fight?.stuck;
  if (k && t > k[0] && t < k[1]) return planted();
  return a ? turnedBy(spadeAt(m, t, turnedBy(s, -a)), a) : spadeAt(m, t, s);
}

// --- WHAT HANGS: the skirt's hem and his belly on springs behind his hips, 120 steps a second ------------------------------------------------------------------
interface Hang { drag: V3; sway: V3 }
const HANGS = new Map<SaMove, Hang[]>();
function hangsOf(m: SaMove): Hang[] {
  let out = HANGS.get(m);
  if (out) return out;
  const dt = 1 / 120, lead = m.loop ? m.long * 2 : 0.4, memo = new Map<number, V3>(), at = (t: number): V3 => {
    // (his hips at the pictures' own times, straight between: the bones are dear)
    const q = Math.max(m.loop ? -1e9 : 0, t) * 30, i = Math.floor(q), g = (n0: number): V3 => { const n = m.loop ? n0 : Math.min(n0, Math.round(m.long * 30)), key = m.loop ? ((n % Math.round(m.long * 30)) + Math.round(m.long * 30)) % Math.round(m.long * 30) : n; let v = memo.get(key); if (!v) { const s = bonesAt(m, key / 30); memo.set(key, (v = add(add(mul(s.pelvis, 0.5), mul(s.ribs, 0.5)), m.loop ? [0, 0, 0] : rootAt(m, key / 30)))); } return v; }, a = g(i), b = g(i + 1);
    return add(mul(a, 1 - (q - i)), mul(b, q - i));
  };
  let h = at(-lead), hv: V3 = [0, 0, 0], c = h, cv: V3 = [0, 0, 0];
  out = [];
  let next = 0;
  for (let i = 0, t = -lead; next < m.n; i++, t = -lead + i * dt) {
    const p = at(t);
    hv = add(hv, mul(add(mul(sub(p, h), 95), mul(hv, -7)), dt)); h = add(h, mul(hv, dt));
    cv = add(cv, mul(add(mul(sub(p, c), 420), mul(cv, -15)), dt)); c = add(c, mul(cv, dt));
    if (t >= next / m.fps - 1e-6) {
      const cap = (v: V3, k: number): V3 => (len(v) > k ? mul(v, k / len(v)) : v), d = sub(h, p), e = sub(c, p);
      const wind = m.fight?.air?.(t) ?? 0;
      out.push({ drag: cap([d[0] * 1.5 - wind * 0.036, d[1] * 1.5, 0], 13), sway: cap(mul(e, 0.9), 2.6) });
      next++;
    }
  }
  HANGS.set(m, out);
  return out;
}

/** Where a thing of him was, `back` seconds ago, from where he stands now. */
const wasAt = <T,>(m: SaMove, t: number, back: number, of: (s: Skeleton, u: number) => T, move: (v: T, by: V3) => T): T => { const u = m.loop ? t - back : Math.max(0, t - back); return move(of(bonesAt(m, u), u), sub(rootAt(m, u), rootAt(m, t))); };
/** What strikes, these last moments. */
function smearOf(m: SaMove, t: number): [V3, V3][] {
  const w = m.fight?.smear?.find(([a, b]) => t > a + 1e-6 && t <= b + 1e-6);
  if (!w) return [];
  const back = Math.min(f(w[1] - w[0] > 0.5 ? 2.8 : 2.3), t - w[0]), n = 9;
  return Array.from({ length: n + 1 }, (_, i) => wasAt(m, t, back * (1 - i / n), (s, u) => { const q = spadeOn(m, u, s)!; return [at3(q.heel, q.way, -10), at3(q.lip, q.blade, 3)] as [V3, V3]; }, (v, by) => [add(v[0], by), add(v[1], by)]));
}
/** The top of his chimney. */
const flueTop = (s: Skeleton): V3 => { const [uf, ul, uu] = s.upper; return add(add(s.neck, mul(uf, -22)), add(mul(ul, 20), mul(uu, 50))); };
const NONE: Omit<StokeSay, 'spade' | 'drag' | 'sway' | 'smear'> = { heat: 0.5, doorL: 0, doorR: 0, left: 0, load: 0, hot: 0, gold: 0, gout: 0, reach: 0, scrape: 0, burst: null, smoke: 0.6, over: 0 };
export function frameAt(list: string, t: number): SaFrame {
  const m = SA_MOVES[list], i = clamp(Math.round(t * m.fps), 0, m.n - 1), hang = hangsOf(m)[i];
  // (from his bursting on he is what he was in that moment: art/stoker_anew_fall.ts)
  const fall = list === 'die' && t >= ST_DIES.hit - 1e-6 ? t - ST_DIES.hit : undefined, tt = fall === undefined ? t : ST_DIES.hit;
  let s = bonesAt(m, tt);
  if (list === 'die' && tt > ST_DIES.stiff) { const k = ramp(tt, ST_DIES.build[0], ST_DIES.strike[0]), q = Math.round(tt * 20) % 2 ? 1 : -1, d: V3 = [0.4 * q * k, 1.1 * q * k, 0]; s = Object.fromEntries(Object.entries(s).map(([key, v]) => [key, Array.isArray(v) && typeof v[0] === 'number' && !/^(pole|point|across|ankle|heel|toe)/.test(key) ? add(v as unknown as V3, d) : v])) as unknown as Skeleton; }
  const said = m.say(tt, s), spade = said.gone || (list === 'die' && t > ST_DIES.drop) ? null : spadeOn(m, t, s);
  // (his left fist closes on the haft wherever it is on it)
  if (spade && said.left !== 2 && !m.fight?.stuck) { const q = sub(s.handL, spade.top), k = dot(q, spade.way); if (k > -4 && k < 60 && len(sub(q, mul(spade.way, k))) < 3.4) { said.left = 2; said.gripL = spade.way; } }
  return { s, t, fall, x: { ...NONE, ...said, ...(m.fight ? { smoke: 0 } : {}), spade, smear: smearOf(m, t), ...hang } };
}
/** One moment of a move that is no list of his (his arrival). */
export function moveFrame(m: SaMove, t: number): SaFrame {
  const s = bonesAt(m, t);
  return { s, t, x: { ...NONE, ...m.say(t, s), spade: spadeOn(m, t, s), smear: [], ...hangsOf(m)[clamp(Math.round(t * m.fps), 0, m.n - 1)] } };
}
/** Whose picture is shown for picture `i` (its own, or one some before it: slow stretches are painted at half pace). */
export function shownAs(m: { fps: number; n: number; slow?: Slow }, i: number): number {
  if (i === m.n - 1) return i;
  for (const [a, b, every] of m.slow ?? []) {
    const i0 = Math.ceil(a * m.fps - 1e-6), i1 = Math.floor(b * m.fps + 1e-6), k = every ?? 2;
    if (i >= i0 && i <= i1) { const j = i0 + Math.floor((i - i0) / k) * k; return j === i ? i : shownAs(m, j); }
  }
  return i;
}

/** WHAT THE GAME IS TOLD OF A MOVE, a picture at a time: how far he has gone (tiles before him, to his left), how far he is turned (degrees to his left); and of the
 * swings, where the blade is: its way from where he stood as he began it (degrees to his left, going on past the full turn), the floor under its heel and lip (tiles
 * from him), its height; and where the top of his chimney is (tiles, and his lengths up). */
export function tableOf(list: string): Record<string, unknown> {
  const m = SA_MOVES[list], T = TILE, r3 = (v: number): number => Math.round(v * 1000) / 1000, at = (i: number): number => i / m.fps;
  const root = Array.from({ length: m.n }, (_, i) => rootAt(m, at(i)).slice(0, 2).map((v) => r3(v / T))), spin = Array.from({ length: m.n }, (_, i) => r3(m.fight?.spin?.(at(i)) ?? 0)), says = Array.from({ length: m.n }, (_, i) => m.say(at(i), bonesAt(m, at(i)))), out: Record<string, unknown> = { long: m.long, root, spin, door: says.map((q) => r3(q.doorL ?? 0)), heat: says.map((q) => r3(q.heat ?? 0)) };
  if (!m.fight) { delete out.root; delete out.spin; }
  if (m.fight) out.flue = Array.from({ length: m.n }, (_, i) => flueTop(bonesAt(m, at(i))).map((v, k) => (k < 2 ? r3(v / T) : Math.round(v))));
  if (list === 'attack' || list === 'slam' || list === 'slamB') {
    let was = 0;
    out.blade = Array.from({ length: m.n }, (_, i) => { const w = spadeOn(m, at(i), bonesAt(m, at(i)))!, a = Math.atan2(w.lip[1], w.lip[0]) * 180 / Math.PI, near = a + Math.round((was - a) / 360) * 360; was = near; return [r3(near), r3(Math.hypot(w.heel[0], w.heel[1]) / T), r3(Math.hypot(w.lip[0], w.lip[1]) / T), r3(w.lip[2] / T)]; });
  }
  if (list === 'swell') { const w = planted(); out.shovel = [r3(w.socket[0] / T), r3(w.socket[1] / T)]; }
  return out;
}
