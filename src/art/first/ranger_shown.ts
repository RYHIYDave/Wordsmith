// THE RANGER'S SHOTS DRESSED (his moves: art/first/ranger_moves.ts; he himself, his partner's: art/first/ranger.ts): cloak, leaves and feather hung on him and
// stepped through what he does, 200 times a second, each shot out of the one before it, so that the cloth that flew in the whirl is still flying as he drops on
// his knee; the string as it flashes; his fingers flung open; the next arrow out of the quiver. Everything a picture of him is asked for is here; tools/first/
// ranger_bake.ts bakes it.
import { Dress, Plume, arrow, hatOf, paintRanger, quiverOf } from './ranger';
import type { BowName, Hat, RfAround, RfFrame } from './ranger';
import { RF_BODY, bowOf } from './ranger_bones';
import type { Bowed, Posed, RfSide, Skeleton, V3 } from './ranger_bones';
import { FETCH, FR, HIT, LONG, NEXT, SHOTS, WALKED, going, posedAt, walkFrom } from './ranger_moves';
import * as M from './ranger_more';
import { RF_RUN, RF_RUN_BEAT, RF_RUN_TIME, breeze, guardAt, runAt, runWind, townAt } from './ranger_stand';
import { add, at3, clamp, dot, lerp3, mul, norm, sub, tones } from './ranger_paint';
import type { Form, Stuff } from './ranger_paint';
import { solve } from '../skeleton';

const B = RF_BODY, DT = 1 / 240;
export interface Shown { s: Skeleton; q: Posed; around: RfAround }
/** So long of something he does: how he is at `t` seconds of it, and the air about him then (`w`; the breeze he stands in if it says nothing). */
interface Bit { at: (t: number) => Posed; secs: number; w?: (t: number) => V3; /** the air his cloak has, if not that */ c?: (t: number) => V3 }
interface Worn { s: Skeleton; q: Posed; cloth: V3[][][]; plume: V3[] }

/** The bits one after another, stepped through; what he wears at every picture of the last of them. */
export function through(bits: readonly Bit[], wind = 1, beat?: number): Worn[] {
  const out: Worn[] = [], first = solve(B, bits[0].at(0)), air = (b: Bit, t: number, clock: number): V3 => b.w?.(t) ?? breeze(clock, wind), d = new Dress(first, air(bits[0], 0, 0), 0, beat);
  let clock = 0;
  bits.forEach((b, n) => {
    const last = n === bits.length - 1, steps = Math.round(b.secs / DT);
    let pic = 0;
    for (let i = 0; i <= steps; i++) {
      const t = i * DT, s = solve(B, b.at(t));
      if (last && t >= pic * FR - 1e-6) { const w = d.still(); out.push({ s: solve(B, b.at(pic * FR)), q: b.at(pic * FR), cloth: w.cloth as V3[][][], plume: w.plume }); pic++; }
      if (i === steps) break;
      d.step(s, air(b, t, clock), DT, b.c?.(t)); clock += DT;
    }
  });
  return out;
}

// --- WHAT THE LOOSE LEAVES IN THE AIR OF THAT ONE PICTURE: the string where it was, and where it is
const FLASH: Stuff = { tones: tones('#22d0e0', '#7af0f0', '#d8fffa', '#ffffff'), shade: (d) => 3.3 - 3.1 * d.v, glows: true, bold: 1.6 };
/** (off: the bare body and what it holds, for the page of poses and the force cards' look) */
export const SHOW = { effects: true };
function flash(f: Form, b: Bowed, from: number): void {
  if (!SHOW.effects) return;
  // (two torn sheets from the nocks, broad where the arrow left it, nothing where the limbs hold it)
  f.begin('flash', FLASH);
  for (const tip of [b.top, b.foot]) {
    const rest = b.nock, rows = Array.from({ length: 11 }, (_, i) => { const u = i / 10, a = lerp3(tip, rest, u), k = from * u ** 2.6; return [a, add(a, mul(b.point, -k * 0.3)), add(a, mul(b.point, -k * 0.62)), add(a, mul(b.point, -k))]; });
    f.loft(rows, { open: true });
  }
}
/** The string still ringing: one line of it to either side of where it hangs. */
function ringing(f: Form, b: Bowed, far: number): void {
  if (!SHOW.effects) return;
  f.begin('ring', FLASH);
  for (const sg of [1, -1]) f.tube(Array.from({ length: 9 }, (_, i) => { const u = i / 8, k = Math.sin(u * Math.PI) * far * sg; return add(lerp3(b.foot, b.top, u), mul(b.point, k)); }), Array.from({ length: 9 }, () => 0.32), b.side, 4, { u: [0, 1] });
}
/** The arrow out of the quiver and round to the string: its nock in his right hand all the way, its point swinging down past his shoulder and forward. */
function fetched(s: Skeleton, q: Posed, f: number, [a, b]: readonly [number, number]): RfAround['held'] {
  if (f < a - 0.2 || f >= b - 0.01) return undefined;
  const k = clamp((f - a) / (b - a)), qv = quiverOf(s), bow = bowOf(s, q), out = mul(qv.way, -1), arm = norm(add(norm(sub(s.elbowR, s.handR)), mul(s.upper[1], -0.16)));
  // (out of the quiver, then along his forearm, its point past his elbow, till the hand is before him; then round to the string)
  const way = k < 0.3 ? norm(lerp3(out, arm, k / 0.3)) : k < 0.66 ? arm : norm(lerp3(lerp3(arm, mul(s.upper[1], -1), Math.min(1, (k - 0.66) * 3)), bow.point, clamp((k - 0.66) / 0.34)));
  return { nock: s.handR, way };
}

/** He stands as his figure's own painter has him (art/first/ranger_stand.ts). */
export const idleAt = (t: number): Posed => guardAt(t) as Posed;
const stand: Bit = { at: idleAt, secs: 2.4 }, RUNS = RF_RUN_TIME;
/** THE AIR OF A SHOT: it leans on him harder as he draws; the arrow tears it away after itself, so that feather and cloak whip forward past him; then it falls back. The great one more. */
const torn = (n: string) => (t: number): V3 => {
  const f = t / FR, k = n === 'tap3' ? 1.35 : 1, b = breeze(t), draw = clamp((f - 3) / 5) * (f < HIT ? 1 : 0), go = f < HIT ? 0 : f < HIT + 1.5 ? 1 : Math.max(0, 1 - (f - HIT - 1.5) / 4.5), back = clamp((f - HIT - 5) / 3) * clamp((HIT + 13 - f) / 5);
  return [b[0] - 95 * draw + 330 * k * go - 60 * back, b[1] - 20 * draw + 210 * k * go + 40 * back, b[2] + 20 * draw + 30 * k * go];
};
/** His cloak in it: the string's going throws it back and up behind him, where it opens once; then it sinks. */
const flung = (n: string) => (t: number): V3 => {
  const f = t / FR, k = n === 'tap3' ? 1.3 : 1, b = breeze(t), draw = clamp((f - 3) / 5) * (f < HIT ? 1 : 0), go = f < HIT ? 0 : f < HIT + 2 ? 1 : Math.max(0, 1 - (f - HIT - 2) / 3.5);
  // (in the whirl it stands out from his back all the way round, and comes after him)
  const whirl = n === 'tap2' ? clamp((f - 1) / 2) * clamp((HIT + 5 - f) / 6) : 0, a = whirl ? solve(B, posedAt(SHOTS[n], f)) : null, o = a ? norm([-a.upper[0][0] - a.face[0][0] * 0.6, -a.upper[0][1] - a.face[0][1] * 0.6, 0]) : [0, 0, 0] as V3;
  return [b[0] * (1 - whirl) - 60 * draw - 190 * k * go + 430 * whirl * o[0], b[1] * (1 - whirl) + 30 * k * go + 430 * whirl * o[1], b[2] + 60 * k * go + 60 * whirl];
};
const shot = (n: string, secs: number): Bit => ({ at: (t) => posedAt(SHOTS[n], t / FR), secs, w: torn(n), c: flung(n) });
/** The air as he runs the way `way` (0 ahead, 1 to his left, 2 back, 3 to his right). */
const gone = (way: number) => (t: number): V3 => { const a = (way * Math.PI) / 2, [x, y, z] = runWind(t / RUNS, way === 0 ? 0.85 : way === 2 ? 0.2 : 0.6); return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]; };
/** His cloak as he goes sideways or back: it draws behind him first of all, and only leans the way he comes from. */
const drags = (way: number) => (t: number): V3 => { const g = gone(way)(t); return way === 0 ? g : [g[0] * 0.4 - 70, g[1] * 0.4, g[2] * 0.5]; };
const walked = (n: number, way: number, secs: number): Bit => ({ at: (t) => going(SHOTS[`tap${n}`], way, t / FR, walkFrom(n - 1)), secs, w: gone(way), c: drags(way) });
/** What went before: him going that way, his bow before him. */
const wasGoing = (way: number): Bit => ({ at: (t) => going(SHOTS.tap1, way, 0, (t - 1.5) / RUNS), secs: 1.5, w: gone(way), c: drags(way) });
const CAME: Record<string, Bit[]> = { tap1: [stand], tap2: [stand, shot('tap1', NEXT * FR)], tap3: [stand, shot('tap1', NEXT * FR), shot('tap2', NEXT * FR)] };
const KEPT = new Map<string, Shown[]>();
let still: { cloth: V3[][][]; plume: V3[] } | null = null;
/** What he wears standing, at the first picture of his stand. */
export function atRest(): { cloth: V3[][][]; plume: V3[] } { return (still ??= through([stand, stand, { ...stand, secs: 0 }])[0]); }
/** Every picture of a shot. */
export function shownShot(name: string): Shown[] {
  const had = KEPT.get(name);
  if (had) return had;
  const rest = atRest(), pics = through([...CAME[name], shot(name, LONG * FR)]).map(({ s, q, cloth, plume }, f): Shown => {
    // (home: over the last pictures all that hangs comes to lie as it lies in his stand)
    const k = clamp((f - (LONG - 7)) / 7), e = k * k * (3 - 2 * k), mix = (a: V3, b: V3): V3 => (e ? lerp3(a, b, e) : a);
    const own = name === 'tap1' ? undefined : FETCH[name as 'tap2' | 'tap3'], held = (own && f < HIT ? fetched(s, q, f, own) : undefined) ?? fetched(s, q, f, FETCH.home);
    const around: RfAround = {
      cloth: cloth.map((sh, i) => sh.map((r, j) => r.map((v, n) => mix(v, rest.cloth[i][j][n])))), plume: plume.map((v, i) => mix(v, rest.plume[i])), arrow: q.draw > 0,
      open: f >= HIT && f < LONG - 7 ? 0.45 * clamp((LONG - 7 - f) / 5) : 0, arrows: f >= HIT && f < FETCH.home[0] ? 3 : 3, ...(held ? { held } : {}),
      ...(f === HIT ? { with: (fm: Form) => flash(fm, bowOf(s, q), name === 'tap3' ? 13 : 9.5) } : f > HIT && f < HIT + 4 ? { with: (fm: Form) => ringing(fm, bowOf(s, q), 3.4 - (f - HIT)) } : {}),
    };
    return { s, q, around };
  });
  KEPT.set(name, pics);
  return pics;
}
export const paintShown = (p: Shown, side: RfSide, canvas?: { w: number; h: number; ax: number; ay: number }, bow?: BowName, now = 0): RfFrame => paintRanger(p.s, p.q, side, bow ? { ...p.around, bow, now } : p.around, undefined, canvas);
void at3; void dot; void sub;

// ---------------------------------------------------------------------------------------------
// HIS LISTS, as tools/first/bake.ts takes them in (tools/first/ranger_lists.ts): how many pictures (30 a second), from which picture on every second one is enough.
export interface List { name: string; n: number; twos?: number; hit?: number; stride?: number }
export const LISTS: List[] = [
  { name: 'stand', n: 72, twos: 0 }, { name: 'run', n: RF_RUN.n, stride: RF_RUN.stride / RF_RUN.tile }, { name: 'town_stand', n: 72, twos: 0 }, { name: 'town_run', n: RF_RUN.n, stride: RF_RUN.stride / RF_RUN.tile },
  ...['tap1', 'tap2', 'tap3'].map((name) => ({ name, n: LONG + 1, twos: 14, hit: HIT })),
  ...[1, 2, 3].flatMap((n) => [0, 1, 2, 3].map((w) => ({ name: `tap${n}_walk${w}`, n: WALKED, hit: HIT }))),
  { name: 'hold', n: M.V_LONG + 1, twos: 16, hit: M.V_HIT }, ...[0, 1, 2, 3].map((w) => ({ name: `hold_walk${w}`, n: M.V_WALK, hit: M.V_HIT })),
  { name: 'big_in', n: M.LS_IN }, { name: 'big_deep', n: M.LS_DEEP, twos: 0 }, { name: 'big_shake', n: M.LS_SHAKE }, { name: 'big_end', n: M.LET_LONG + 1, twos: 10, hit: 0 },
  { name: 'bar_in', n: M.BAR_IN }, { name: 'bar_on', n: M.BAR_ON }, { name: 'bar_end', n: M.BAR_END, twos: 4 },
  { name: 'roll', n: M.ROLL }, { name: 'struck_f', n: M.STRUCK }, { name: 'struck_b', n: M.STRUCK }, { name: 'fall', n: M.FALL, twos: 12 },
  { name: 'snare', n: M.SN_LONG + 1, twos: 14, hit: M.SN_HIT }, { name: 'rally', n: M.RA_LONG + 1, twos: 15, hit: M.RA_HIT },
];
/** A thing he does round and round, `n` pictures in `secs`: gone through till his cloth goes round with it, its end laid into its beginning. */
export function shownLoop(at: (t: number) => Posed, n: number, secs: number, rounds: number, w?: (t: number) => V3, beat?: number): Shown[] {
  const step = secs / n, one = (k: number): Bit => ({ at: (t) => at(t * (step / FR)), secs: k, w: w && ((t) => w(t * (step / FR))) });
  // (the clock of the cloth is his own; the pictures are taken `step` apart)
  const real: Bit = { at, secs: secs * rounds, w }, pics: Worn[] = [], d = { ...real };
  void one; void d;
  const many = throughAt([real, { at, secs: secs + 6 * step + 1e-3, w }], step, beat), next = many.slice(n);
  for (let i = 0; i < n; i++) pics.push(many[i]);
  return pics.map((p, i): Shown => {
    const k = i < 6 && next[i] ? 1 - (i + 1) / 7 : 0, mix = (a: V3, b: V3): V3 => lerp3(a, b, k);
    return { s: p.s, q: p.q, around: { cloth: k ? p.cloth.map((sh, a) => sh.map((r, b) => r.map((v, c) => mix(v, next[i].cloth[a][b][c])))) : p.cloth, plume: k ? p.plume.map((v, a) => mix(v, next[i].plume[a])) : p.plume, arrow: p.q.draw > 0 } };
  });
}
/** As `through`, its pictures `step` seconds apart. */
function throughAt(bits: readonly Bit[], step: number, beat?: number): Worn[] {
  const out: Worn[] = [], air = (b: Bit, t: number, c: number): V3 => b.w?.(t) ?? breeze(c), d = new Dress(solve(B, bits[0].at(0)), air(bits[0], 0, 0), 0, beat);
  let clock = 0;
  bits.forEach((b, n) => { let pic = 0; const steps = Math.round(b.secs / DT); for (let i = 0; i <= steps; i++) { const t = i * DT; if (n === bits.length - 1 && t >= pic * step - 1e-6) { const w = d.still(), q = b.at(pic * step); out.push({ s: solve(B, q), q, cloth: w.cloth as V3[][][], plume: w.plume }); pic++; } if (i === steps) break; d.step(solve(B, b.at(t)), air(b, t, clock), DT, b.c?.(t)); clock += DT; } });
  return out;
}
const LOOPS: Record<string, () => Shown[]> = {
  stand: () => shownLoop(idleAt, 72, 2.4, 2),
  town_stand: () => shownLoop((t) => townAt(t) as Posed, 72, 2.4, 2),
  run: () => shownLoop((t) => runAt(t / RUNS) as Posed, RF_RUN.n, RUNS, 4, (t) => runWind(t / RUNS), RF_RUN_BEAT),
  town_run: () => shownLoop((t) => runAt(t / RUNS, true) as Posed, RF_RUN.n, RUNS, 4, (t) => runWind(t / RUNS), RF_RUN_BEAT),
};
/** Every picture of a shot as he goes. */
function shownGoing(n: number, way: number): Shown[] {
  const own = n === 1 ? undefined : FETCH[`tap${n}` as 'tap2' | 'tap3'], before = Array.from({ length: n - 1 }, (_, i) => walked(i + 1, way, NEXT * FR));
  return through([wasGoing(way), ...before, walked(n, way, (WALKED - 1) * FR)]).map(({ s, q, cloth, plume }, f): Shown => {
    const held = own && f < HIT ? fetched(s, q, f, own) : undefined;
    return { s, q, around: { cloth, plume, arrow: q.draw > 0, open: f >= HIT ? 0.45 : 0, ...(held ? { held } : {}), ...(f === HIT ? { with: (fm: Form) => flash(fm, bowOf(s, q), n === 3 ? 13 : 9.5) } : f > HIT && f < HIT + 4 ? { with: (fm: Form) => ringing(fm, bowOf(s, q), 3.4 - (f - HIT)) } : {}) } };
  });
}

// --- EVERYTHING ELSE HE DOES (art/first/ranger_more.ts) -------------------------------------------------------------------------------------------------
/** A fan of arrows, `n` of them, `deg` from the first to the last, in the plane of `way` and `up`; the one in the middle left out if it is laid already. */
function fan(f: Form, name: string, nock: V3, way: V3, up: V3, n: number, deg: number, bare = false): void {
  const side = norm([way[1] * up[2] - way[2] * up[1], way[2] * up[0] - way[0] * up[2], way[0] * up[1] - way[1] * up[0]]), v = norm(sub(up, mul(way, dot(up, way))));
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / Math.max(1, n - 1), d = a * deg * (Math.PI / 180); if (bare && Math.abs(a) < 1e-6) continue; arrow(f, `${name}${i}`, add(nock, mul(v, a * 3)), norm(add(mul(way, Math.cos(d)), mul(v, Math.sin(d)))), side); }
}
/** THE SNARE in his hand: an iron hoop with its teeth in, as wide as his fist is long. */
const IRON: Stuff = { tones: tones('#17163a', '#3a4470', '#7488a8', '#c0d4de', '#fffdf4'), shade: (d) => 2.2 + 1.2 * Math.cos(d.v * 6.28) };
function hoop(f: Form, c: V3, way: V3, up: V3): void {
  const P = (a: number, k: number, z: number): V3 => { const side = norm([way[1] * up[2] - way[2] * up[1], way[2] * up[0] - way[0] * up[2], way[0] * up[1] - way[1] * up[0]]); return add(add(add(c, mul(way, 6 + Math.cos(a) * k)), mul(side, Math.sin(a) * k)), mul(up, z)); };
  f.begin('snare', IRON);
  f.tube(Array.from({ length: 21 }, (_, i) => P((i / 20) * Math.PI * 2, 6, 0)), Array.from({ length: 21 }, () => 1.1), up, 6);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; f.tube([P(a, 6, 0.4), P(a + 0.12, 2.6, 2)], [0.95, 0.25], up, 5); }
}
/** THE WHOLE HANDFUL: out of the quiver, round by his right, and spread over his head like a hand of cards; then down onto the string. */
function spread(s: Skeleton, q: Posed, f: number): { way: V3; up: V3; deg: number } {
  const qv = quiverOf(s), b = bowOf(s, q), cl = s.upper[1], cf = s.upper[0], ups: V3 = norm(add([0, 0, 1], mul(cl, -0.35))), at: [number, V3, number][] = [[3, mul(qv.way, -1), 4], [4.1, norm(add(mul(cl, -1), [0, 0, -0.2])), 20], [5.4, ups, 62], [6.4, norm(add(ups, mul(b.point, 0.5))), 54], [8.2, b.point, 20]];
  const flat = norm(add(cl, mul(cf, 0.9)));
  let i = 0; while (i < at.length - 2 && f >= at[i + 1][0]) i++;
  const k = clamp((f - at[i][0]) / (at[i + 1][0] - at[i][0])), way = norm(lerp3(at[i][1], at[i + 1][1], k));
  return { way, up: f < 6.4 ? flat : norm(lerp3(flat, b.across, clamp((f - 6.4) / 1.8))), deg: at[i][2] + (at[i + 1][2] - at[i][2]) * k };
}
/** One of those moves: what he does at each picture, how many, what went before it, its air; `go` the picture the string is let go in, `fetch` when he takes an arrow and when it is on the string, `full` the same for the handful, `homes` it ends in his stand. */
interface Act { m: (f: number) => Posed; n: number; before: () => Bit[]; w: (t: number) => V3; c?: (t: number) => V3; go?: number; deep?: number; fetch?: readonly [number, number]; full?: readonly [number, number, number]; homes?: boolean; open?: (f: number) => number; with?: (fm: Form, s: Skeleton, q: Posed, f: number) => void }
const of = (m: import('../skeleton').Motion, from = 0) => (f: number): Posed => posedAt(m, f + from);
const bit = (a: (f: number) => Posed, n: number, w?: (t: number) => V3): Bit => ({ at: (t) => a(t / FR), secs: n * FR, w });
/** The breeze with something laid over it, a picture at a time. */
const gusts = (k: (f: number) => V3) => (t: number): V3 => add(breeze(t), k(t / FR));
const puff = (f: number, a: number, b: number, c: number): number => (f < a ? 0 : f < b ? 1 : Math.max(0, 1 - (f - b) / (c - b)));
const SENT = gusts((f) => { const k = puff(f, M.V_HIT, M.V_HIT + 2, M.V_HIT + 8), d = clamp((f - 5) / 5) * (f < M.V_HIT ? 1 : 0); return [-60 * d - 120 * k, 170 * k, 30 * d - 60 * k]; });
// (let go: the air it tore open comes back at him, and he goes back through it)
const LET = gusts((f) => { const k = puff(f, 0, 2.5, 4.5), on = clamp((f - 3.5) / 2) * clamp((13 - f) / 4); return [-440 * k + 420 * on, 120 * k + 150 * on, 70 * k + 60 * on]; });
// (his cloak: thrown back and up behind him as he goes back, open once; then it sinks, in four pictures)
const LET_CLOAK = gusts((f) => { const k = puff(f, 0, 2.5, 5), on = clamp((f - 4) / 2) * clamp((19 - f) / 5); return [-330 * k + 66 * on, 40 * k, 120 * k - 70 * on]; });
const SENT_CLOAK = gusts((f) => { const k = puff(f, M.V_HIT, M.V_HIT + 2, M.V_HIT + 7); return [-170 * k, 50 * k, 40 * k]; });
const DRAWN = gusts((f) => { const d = clamp((f - 3) / 7); return [40 * d, 10 * d, 30 * d]; });
const ROLLED = (t: number): V3 => { const f = t / FR, k = clamp(f / 2) * clamp((14 - f) / 4); return [-60 - 210 * k, 0, 10 + 20 * k]; };
const HURT = (way: number) => gusts((f) => { const k = puff(f, 0.5, 2, 7); return [-way * 260 * k, 60 * k, 50 * k]; });
const inDraw = bit(of(M.LS_DRAW), M.LS_IN + M.LS_DEEP - 1, DRAWN), shakes = (n: number): Bit => bit((f) => M.shaking(Math.floor(f + 1e-6)), n, DRAWN);
const ACTS: Record<string, Act> = {
  hold: { m: of(M.VOLLEY), n: M.V_LONG + 1, before: () => [stand], w: SENT, c: SENT_CLOAK, go: M.V_HIT, deep: 12, fetch: M.V_FETCH, full: [M.V_HANDFUL[0], M.V_HANDFUL[1], 5], homes: true },
  big_in: { m: of(M.LS_DRAW), n: M.LS_IN, before: () => [stand], w: DRAWN },
  big_deep: { m: of(M.LS_DRAW, M.LS_IN - 1), n: M.LS_DEEP, before: () => [stand, bit(of(M.LS_DRAW), M.LS_IN - 1, DRAWN)], w: (t) => DRAWN(t + 1) },
  big_shake: { m: (f) => M.shaking(Math.floor(f + 1e-6)), n: M.LS_SHAKE, before: () => [stand, inDraw, shakes(M.LS_SHAKE * 4)], w: (t) => DRAWN(t + 1) },
  big_end: { m: of(M.LS_LET), n: M.LET_LONG + 1, before: () => [stand, inDraw, shakes(M.LS_SHAKE * 2)], w: LET, c: LET_CLOAK, go: 0, deep: 17, fetch: M.LET_FETCH, homes: true },
  bar_in: { m: of(M.BARS_IN), n: M.BAR_IN, before: () => [stand], w: gusts(() => [0, 0, 0]), full: [3, 7.8, 3] },
  bar_end: { m: of(M.BARS_END, 1), n: M.BAR_END, before: () => [stand, bit(of(M.BARS_IN), M.BAR_IN), bit((f) => posedAt(M.BARS_ON, (f % M.BAR_ON) + 1), M.BAR_ON * 2)], w: gusts(() => [0, 0, 0]), go: 0, deep: 8, fetch: M.BAR_FETCH, homes: true },
  roll: { m: M.rollAt, n: M.ROLL, before: () => [{ at: (t) => runAt(t / RUNS) as Posed, secs: RUNS * 2, w: (t) => runWind(t / RUNS) }], w: ROLLED, c: (t) => add(mul(ROLLED(t), 0.5), [0, 0, -90]) },
  struck_f: { m: of(M.STRUCK_F), n: M.STRUCK, before: () => [stand], w: HURT(1), homes: true },
  struck_b: { m: of(M.STRUCK_B), n: M.STRUCK, before: () => [stand], w: HURT(-1), homes: true },
  fall: { m: of(M.FALLS), n: M.FALL, before: () => [stand], w: gusts((f) => { const k = puff(f, 0.5, 2, 9), g = clamp((f - 18) / 8) * clamp((31 - f) / 2), z = clamp((f - 24) / 8); return [-200 * k - 60 * z, 50 * k + 30 * z, 60 * k + 120 * g + 8 * z]; }) },
  snare: { m: of(M.SNARE), n: M.SN_LONG + 1, before: () => [stand], w: gusts((f) => { const k = puff(f, 8, 12, 19); return [90 * k, 120 * k, 20 * k]; }), fetch: M.SN_FETCH, homes: true, open: (f) => (f >= M.SN_HIT && f < 18 ? 1 : 0), with: (fm, s, _q, f) => { if (f >= M.SN_TAKE && f < M.SN_HIT) hoop(fm, s.handR, norm(sub(s.handR, s.elbowR)), norm(add(s.upper[0], [0, 0, 0.6]))); } },
  rally: { m: of(M.RALLY), n: M.RA_LONG + 1, before: () => [stand], w: gusts((f) => { const k = puff(f, 9, 13, 22); return [-60 * k, 190 * k, 60 * k]; }), fetch: M.RA_FETCH, homes: true, open: (f) => (f >= 9 && f < 20 ? 0.7 : 0) },
};
/** HIS HAT, as he goes down: off his head at this picture, over once in the air, and down on its brim behind him; its feather with it, as it stands when nothing pulls at it. */
const HAT_OFF = 23, HAT_DOWN = 35;
function hatGone(f: number): { hat: Hat; plume: V3[] } {
  const from = hatOf(solve(B, posedAt(M.FALLS, HAT_OFF))), k = clamp((f - HAT_OFF) / (HAT_DOWN - HAT_OFF)), to: V3 = [-50, -25, 1.4], a = -0.9 * (1 - k), e = 1 - (1 - k) ** 2;
  // (it turns over backward and comes down flat; once more it rocks)
  const rock = k >= 1 ? 7 * Math.exp(-(f - HAT_DOWN) / 3) * Math.cos((f - HAT_DOWN) * 1.1) : 0, tip = (1 - k) * -50 - 300 * k * (1 - k) * 0.5 + 9 + rock, c = add(lerp3(from.c, to, e), [0, 0, 26 * k * (1 - k) * 2]), cz = Math.cos(2.5 + a), sz = Math.sin(2.5 + a);
  const turn = (v: V3): V3 => { const r = (tip * Math.PI) / 180, x = v[0] * Math.cos(r) + v[2] * Math.sin(r), z = v[2] * Math.cos(r) - v[0] * Math.sin(r); return [x * cz - v[1] * sz, x * sz + v[1] * cz, z]; };
  const hat: Hat = { c, f: turn([1, 0, 0]), l: turn([0, 1, 0]), u: turn([0, 0, 1]) }, rest = solve(B, guardAt(0) as Posed), h0 = hatOf(rest), own = new Plume(rest).p;
  const plume = own.map((p): V3 => { const d = sub(p, h0.c), q = add(c, add(mul(hat.f, dot(d, h0.f)), add(mul(hat.l, dot(d, h0.l)), mul(hat.u, dot(d, h0.u))))); return [q[0], q[1], Math.max(0.6, q[2])]; });
  return { hat, plume };
}
const heavy = (n: string): boolean => n === 'big_in' || n === 'big_deep' || n === 'big_shake';
function shownAct(name: string): Shown[] {
  const A = ACTS[name], rest = atRest();
  return through([...A.before(), { at: (t) => A.m(t / FR), secs: (A.n - 1) * FR, w: A.w, c: A.c }]).map(({ s, q, cloth, plume }, f): Shown => {
    const k = A.homes ? clamp((f - (A.n - 8)) / 7) : 0, e = k * k * (3 - 2 * k), mix = (a: V3, b: V3): V3 => (e ? lerp3(a, b, e) : a), b = bowOf(s, q), go = A.go ?? 99;
    const full = A.full && f >= A.full[0] - 0.2 && f < A.full[1] ? fetched(s, q, f, [A.full[0], A.full[1]]) : undefined, held = A.fetch ? fetched(s, q, f, A.fetch) : undefined, n = A.full?.[2] ?? 0;
    if (name === 'fall' && f >= HAT_OFF) return { s, q, around: { cloth, ...hatGone(f), arrow: false } };
    return { s, q, around: {
      cloth: cloth.map((sh, i) => sh.map((r, j) => r.map((v, c) => mix(v, rest.cloth[i][j][c])))), plume: plume.map((v, i) => mix(v, rest.plume[i])), arrow: q.draw > 0 && f !== go && !heavy(name), ...(held ? { held } : {}),
      open: A.open ? A.open(f) : f >= go && f < go + 9 ? 0.45 * clamp((go + 9 - f) / 4) : 0,
      with: (fm: Form) => {
        if (full && name === 'hold') { const w = spread(s, q, f); fan(fm, 'held', full.nock, w.way, w.up, n, w.deg); }
        else if (full) fan(fm, 'held', full.nock, full.way, norm(sub(b.point, mul(full.way, dot(b.point, full.way))), b.across), n, 7 * (n - 1));
        else if (A.full && f < go && f >= A.full[1] && q.draw > 0 && name === 'hold') fan(fm, 'arrow', b.nock, b.point, b.across, n, 5 * (n - 1), true);
        if (heavy(name) && q.draw > 0) arrow(fm, 'arrow', b.nock, b.point, b.side, 34 + 9 * clamp((q.draw - 0.4) / 0.5));
        if (f === go) flash(fm, b, A.deep ?? 10); else if (f > go && f < go + 4) ringing(fm, b, 3.4 - (f - go));
        A.with?.(fm, s, q, f);
      } } };
  });
}
/** BARRAGE, round and round: an arrow goes in every third picture, the rest of the handful stays in his fist. */
function shownBars(): Shown[] {
  const at = (t: number): Posed => posedAt(M.BARS_ON, ((t / FR) % M.BAR_ON) + 1);
  return shownLoop(at, M.BAR_ON, M.BAR_ON * FR, 4).map(({ s, q, around }, f): Shown => ({ s, q, around: { ...around, arrow: f % 3 === 2, with: (fm) => { const b = bowOf(s, q); if (f % 3 === 0) flash(fm, b, 8); else if (f % 3 === 1) ringing(fm, b, 1.6); if (f % 3 !== 2) fan(fm, 'held', s.handR, norm(lerp3(b.point, norm(sub(s.handR, s.elbowR)), f % 3 === 0 ? 0.7 : 0.25)), b.across, 2, 9); } } }));
}
/** VOLLEY as he goes: his shot's chest and arms over his run's legs. */
function goingVolley(way: number): Shown[] {
  const n = M.V_WALK;
  return through([wasGoing(way), { at: (t) => going(M.VOLLEY, way, t / FR, 0), secs: (n - 1) * FR, w: (t) => add(gone(way)(t), mul(sub(SENT(t), breeze(t)), 0.6)), c: (t) => add(drags(way)(t), mul(sub(SENT_CLOAK(t), breeze(t)), 0.6)) }]).map(({ s, q, cloth, plume }, f): Shown => {
    const b = bowOf(s, q), [a, z, c] = ACTS.hold.full ?? [0, 0, 0], full = f >= a - 0.2 && f < z ? fetched(s, q, f, [a, z]) : undefined;
    return { s, q, around: { cloth, plume, arrow: q.draw > 0 && f < M.V_HIT, open: f >= M.V_HIT && f < 21 ? 0.45 : 0, with: (fm) => { if (full) { const w = spread(s, q, f); fan(fm, 'held', full.nock, w.way, w.up, c, w.deg); } else if (f >= z && f < M.V_HIT && q.draw > 0) fan(fm, 'arrow', b.nock, b.point, b.across, c, 20, true); if (f === M.V_HIT) flash(fm, b, 12); else if (f > M.V_HIT && f < M.V_HIT + 4) ringing(fm, b, 3.4 - (f - M.V_HIT)); } } };
  });
}
export function listShown(name: string): Shown[] {
  const had = KEPT.get(name);
  if (had) return had;
  const g = /^tap(\d)_walk(\d)$/.exec(name), p = LOOPS[name]?.() ?? (g ? shownGoing(Number(g[1]), Number(g[2])) : null);
  const v = /^hold_walk(\d)$/.exec(name), x = p ?? (v ? goingVolley(Number(v[1])) : name === 'bar_on' ? shownBars() : ACTS[name] ? shownAct(name) : null);
  if (x) { KEPT.set(name, x); return x; }
  return shownShot(name);
}
