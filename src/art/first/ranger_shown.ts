// THE RANGER'S SHOTS DRESSED (his moves: art/first/ranger_moves.ts; he himself, his partner's: art/first/ranger.ts): cloak, leaves and feather hung on him and
// stepped through what he does, 200 times a second, each shot out of the one before it, so that the cloth that flew in the whirl is still flying as he drops on
// his knee; the string as it flashes; his fingers flung open; the next arrow out of the quiver. Everything a picture of him is asked for is here; tools/first/
// ranger_bake.ts bakes it.
import { Dress, paintRanger, quiverOf } from './ranger';
import type { RfAround, RfFrame } from './ranger';
import { RF_BODY, bowOf, nocked } from './ranger_bones';
import type { Bowed, Posed, RfSide, Skeleton, V3 } from './ranger_bones';
import { FETCH, FR, HIT, LONG, NEXT, SHOTS, WALKED, going, posedAt, walkFrom } from './ranger_moves';
import { RF_GUARD, RF_LOW, RF_RUN, RF_TOWN, breeze, runAt, runWind } from './ranger_stand';
import { add, at3, clamp, dot, lerp3, mul, norm, sub, tones } from './ranger_paint';
import type { Form, Stuff } from './ranger_paint';
import { solve } from '../skeleton';

const B = RF_BODY, DT = 1 / 240;
export interface Shown { s: Skeleton; q: Posed; around: RfAround }
/** So long of something he does: how he is at `t` seconds of it, and the air about him then (`w`; the breeze he stands in if it says nothing). */
interface Bit { at: (t: number) => Posed; secs: number; w?: (t: number) => V3 }
interface Worn { s: Skeleton; q: Posed; cloth: V3[][][]; plume: V3[] }

/** The bits one after another, stepped through; what he wears at every picture of the last of them. */
export function through(bits: readonly Bit[], wind = 1): Worn[] {
  const out: Worn[] = [], first = solve(B, bits[0].at(0)), air = (b: Bit, t: number, clock: number): V3 => b.w?.(t) ?? breeze(clock, wind), d = new Dress(first, air(bits[0], 0, 0));
  let clock = 0;
  bits.forEach((b, n) => {
    const last = n === bits.length - 1, steps = Math.round(b.secs / DT);
    let pic = 0;
    for (let i = 0; i <= steps; i++) {
      const t = i * DT, s = solve(B, b.at(t));
      if (last && t >= pic * FR - 1e-6) { const w = d.still(); out.push({ s: solve(B, b.at(pic * FR)), q: b.at(pic * FR), cloth: w.cloth as V3[][][], plume: w.plume }); pic++; }
      if (i === steps) break;
      d.step(s, air(b, t, clock), DT); clock += DT;
    }
  });
  return out;
}

// --- WHAT THE LOOSE LEAVES IN THE AIR OF THAT ONE PICTURE: the string where it was, and where it is
const FLASH: Stuff = { tones: tones('#22d0e0', '#7af0f0', '#d8fffa', '#ffffff'), shade: (d) => 3.3 - 3.1 * d.v, glows: true, bold: 1.6 };
function flash(f: Form, b: Bowed, from: number): void {
  // (two torn sheets from the nocks, broad where the arrow left it, nothing where the limbs hold it)
  f.begin('flash', FLASH);
  for (const tip of [b.top, b.foot]) {
    const rest = b.nock, rows = Array.from({ length: 11 }, (_, i) => { const u = i / 10, a = lerp3(tip, rest, u), k = from * u ** 2.6; return [a, add(a, mul(b.point, -k * 0.3)), add(a, mul(b.point, -k * 0.62)), add(a, mul(b.point, -k))]; });
    f.loft(rows, { open: true });
  }
}
/** The string still ringing: one line of it to either side of where it hangs. */
function ringing(f: Form, b: Bowed, far: number): void {
  f.begin('ring', FLASH);
  for (const sg of [1, -1]) f.tube(Array.from({ length: 9 }, (_, i) => { const u = i / 8, k = Math.sin(u * Math.PI) * far * sg; return add(lerp3(b.foot, b.top, u), mul(b.point, k)); }), Array.from({ length: 9 }, () => 0.32), b.side, 4, { u: [0, 1] });
}
/** The arrow out of the quiver and round to the string: its nock in his right hand all the way, its point swinging down past his shoulder and forward. */
function fetched(s: Skeleton, q: Posed, f: number, [a, b]: readonly [number, number]): RfAround['held'] {
  if (f < a - 0.2 || f >= b - 0.01) return undefined;
  const k = clamp((f - a) / (b - a)), qv = quiverOf(s), bow = bowOf(s, q), out = add(mul(qv.way, -1), [0, 0, 0]), side = norm(add(mul(s.upper[1], -1), [0, 0, -0.4]));
  const way = k < 0.5 ? norm(lerp3(out, side, k * 2)) : norm(lerp3(side, bow.point, k * 2 - 1));
  return { nock: s.handR, way };
}

/** HE BREATHES: twice in 2.4 seconds, his weight over onto the front foot and back, and once a round his eyes go along the way he is not facing. The bow goes with his breath. */
export function idleAt(t: number): Posed {
  const w = (Math.PI * 2 * t) / 2.4, br = Math.sin(2 * w), over = (1 - Math.cos(w)) / 2, u = ((t / 2.4) % 1 + 1) % 1, look = clamp((u - 0.42) / 0.1) * clamp((0.78 - u) / 0.12);
  const low = { ...RF_LOW, px: RF_LOW.px + 1.4 * over, py: RF_LOW.py + 0.9 * over, pz: RF_LOW.pz - 0.7 * br, bend: RF_LOW.bend + 2.4 * br, side: RF_LOW.side + 1.2 * over, roll: -1.4 * over, faceTurn: 24 * look * look * (3 - 2 * look), faceUp: 2 * look };
  return nocked(low, { nock: [3, -9 + 0.3 * br, -11 - 0.7 * br], pull: 0.66 + 0.03 * br, az: 3, el: -14 + 1.6 * br, cant: 3 + 1.5 * over, elbow: [-0.7, -0.7, -0.35] }) as Posed;
}
const townAt = (t: number): Posed => { const w = (Math.PI * 2 * t) / 2.4, br = Math.sin(2 * w), over = Math.sin(w); return { ...RF_TOWN, pz: RF_TOWN.pz - 0.35 * br, bend: RF_TOWN.bend + 1.2 * br, py: RF_TOWN.py + 0.4 * over, side: RF_TOWN.side + 0.8 * over, faceTurn: RF_TOWN.faceTurn + 9 * over } as Posed; };
const stand: Bit = { at: idleAt, secs: 2.4 }, RUNS = 0.511;
/** THE AIR OF A SHOT: it leans on him harder as he draws; the arrow tears it away after itself, so that feather and cloak whip forward past him; then it falls back. The great one more. */
const torn = (n: string) => (t: number): V3 => {
  const f = t / FR, k = n === 'tap3' ? 1.35 : 1, b = breeze(t), draw = clamp((f - 3) / 5) * (f < HIT ? 1 : 0), go = f < HIT ? 0 : f < HIT + 1.5 ? 1 : Math.max(0, 1 - (f - HIT - 1.5) / 4.5), back = clamp((f - HIT - 5) / 3) * clamp((HIT + 13 - f) / 5);
  return [b[0] - 95 * draw + 330 * k * go - 60 * back, b[1] - 20 * draw + 210 * k * go + 40 * back, b[2] + 20 * draw + 30 * k * go];
};
const shot = (n: string, secs: number): Bit => ({ at: (t) => posedAt(SHOTS[n], t / FR), secs, w: torn(n) });
/** The air as he runs the way `way` (0 ahead, 1 to his left, 2 back, 3 to his right). */
const gone = (way: number) => (t: number): V3 => { const a = (way * Math.PI) / 2, [x, y, z] = runWind(t / RUNS, way === 0 ? 0.85 : way === 2 ? 0.45 : 0.6); return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]; };
const walked = (n: number, way: number, secs: number): Bit => ({ at: (t) => going(SHOTS[`tap${n}`], way, t / FR, walkFrom(n - 1)), secs, w: gone(way) });
/** What went before: him going that way, his bow before him. */
const wasGoing = (way: number): Bit => ({ at: (t) => going(SHOTS.tap1, way, 0, (t - 1.5) / RUNS), secs: 1.5, w: gone(way) });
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
      open: f >= HIT && f < LONG - 7 ? clamp((LONG - 7 - f) / 5) : 0, arrows: f >= HIT && f < FETCH.home[0] ? 3 : 3, ...(held ? { held } : {}),
      ...(f === HIT ? { with: (fm: Form) => flash(fm, bowOf(s, q), name === 'tap3' ? 24 : 19) } : f > HIT && f < HIT + 4 ? { with: (fm: Form) => ringing(fm, bowOf(s, q), 3.4 - (f - HIT)) } : {}),
    };
    return { s, q, around };
  });
  KEPT.set(name, pics);
  return pics;
}
export const paintShown = (p: Shown, side: RfSide, canvas?: { w: number; h: number; ax: number; ay: number }): RfFrame => paintRanger(p.s, p.q, side, p.around, undefined, canvas);
void at3; void dot; void sub;

// ---------------------------------------------------------------------------------------------
// HIS LISTS, as tools/first/bake.ts takes them in (tools/first/ranger_lists.ts): how many pictures (30 a second), from which picture on every second one is enough.
export interface List { name: string; n: number; twos?: number; hit?: number; stride?: number }
export const LISTS: List[] = [
  { name: 'stand', n: 72, twos: 0 }, { name: 'run', n: RF_RUN.n, stride: RF_RUN.stride / RF_RUN.tile }, { name: 'town_stand', n: 72, twos: 0 }, { name: 'town_run', n: RF_RUN.n, stride: RF_RUN.stride / RF_RUN.tile },
  ...['tap1', 'tap2', 'tap3'].map((name) => ({ name, n: LONG + 1, twos: 14, hit: HIT })),
  ...[1, 2, 3].flatMap((n) => [0, 1, 2, 3].map((w) => ({ name: `tap${n}_walk${w}`, n: WALKED, hit: HIT }))),
];
/** A thing he does round and round, `n` pictures in `secs`: gone through till his cloth goes round with it, its end laid into its beginning. */
export function shownLoop(at: (t: number) => Posed, n: number, secs: number, rounds: number, w?: (t: number) => V3): Shown[] {
  const step = secs / n, one = (k: number): Bit => ({ at: (t) => at(t * (step / FR)), secs: k, w: w && ((t) => w(t * (step / FR))) });
  // (the clock of the cloth is his own; the pictures are taken `step` apart)
  const real: Bit = { at, secs: secs * rounds, w }, pics: Worn[] = [], d = { ...real };
  void one; void d;
  const many = throughAt([real, { at, secs: secs + 6 * step + 1e-3, w }], step), next = many.slice(n);
  for (let i = 0; i < n; i++) pics.push(many[i]);
  return pics.map((p, i): Shown => {
    const k = i < 6 && next[i] ? 1 - (i + 1) / 7 : 0, mix = (a: V3, b: V3): V3 => lerp3(a, b, k);
    return { s: p.s, q: p.q, around: { cloth: k ? p.cloth.map((sh, a) => sh.map((r, b) => r.map((v, c) => mix(v, next[i].cloth[a][b][c])))) : p.cloth, plume: k ? p.plume.map((v, a) => mix(v, next[i].plume[a])) : p.plume, arrow: p.q.draw > 0 } };
  });
}
/** As `through`, its pictures `step` seconds apart. */
function throughAt(bits: readonly Bit[], step: number): Worn[] {
  const out: Worn[] = [], air = (b: Bit, t: number, c: number): V3 => b.w?.(t) ?? breeze(c), d = new Dress(solve(B, bits[0].at(0)), air(bits[0], 0, 0));
  let clock = 0;
  bits.forEach((b, n) => { let pic = 0; const steps = Math.round(b.secs / DT); for (let i = 0; i <= steps; i++) { const t = i * DT; if (n === bits.length - 1 && t >= pic * step - 1e-6) { const w = d.still(), q = b.at(pic * step); out.push({ s: solve(B, q), q, cloth: w.cloth as V3[][][], plume: w.plume }); pic++; } if (i === steps) break; d.step(solve(B, b.at(t)), air(b, t, clock), DT); clock += DT; } });
  return out;
}
const LOOPS: Record<string, () => Shown[]> = {
  stand: () => shownLoop(idleAt, 72, 2.4, 2),
  town_stand: () => shownLoop(townAt, 72, 2.4, 2),
  run: () => shownLoop((t) => runAt(t / RUNS) as Posed, RF_RUN.n, RUNS, 4, (t) => runWind(t / RUNS)),
  town_run: () => shownLoop((t) => runAt(t / RUNS, true) as Posed, RF_RUN.n, RUNS, 4, (t) => runWind(t / RUNS)),
};
/** Every picture of a shot as he goes. */
function shownGoing(n: number, way: number): Shown[] {
  const own = n === 1 ? undefined : FETCH[`tap${n}` as 'tap2' | 'tap3'], before = Array.from({ length: n - 1 }, (_, i) => walked(i + 1, way, NEXT * FR));
  return through([wasGoing(way), ...before, walked(n, way, (WALKED - 1) * FR)]).map(({ s, q, cloth, plume }, f): Shown => {
    const held = own && f < HIT ? fetched(s, q, f, own) : undefined;
    return { s, q, around: { cloth, plume, arrow: q.draw > 0, open: f >= HIT ? 1 : 0, ...(held ? { held } : {}), ...(f === HIT ? { with: (fm: Form) => flash(fm, bowOf(s, q), n === 3 ? 24 : 19) } : f > HIT && f < HIT + 4 ? { with: (fm: Form) => ringing(fm, bowOf(s, q), 3.4 - (f - HIT)) } : {}) } };
  });
}
export function listShown(name: string): Shown[] {
  const had = KEPT.get(name);
  if (had) return had;
  const g = /^tap(\d)_walk(\d)$/.exec(name), p = LOOPS[name]?.() ?? (g ? shownGoing(Number(g[1]), Number(g[2])) : null);
  if (p) { KEPT.set(name, p); return p; }
  return shownShot(name);
}
