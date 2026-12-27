// THE RANGER'S SHOTS DRESSED (his moves: art/first/ranger_moves.ts; he himself, his partner's: art/first/ranger.ts): cloak, leaves and feather hung on him and
// stepped through what he does, 200 times a second, each shot out of the one before it, so that the cloth that flew in the whirl is still flying as he drops on
// his knee; the string as it flashes; his fingers flung open; the next arrow out of the quiver. Everything a picture of him is asked for is here; tools/first/
// ranger_bake.ts bakes it.
import { Plume, clothNow, hang, paintRanger, quiverOf } from './ranger';
import type { RfAround, RfFrame } from './ranger';
import { RF_BODY, bowOf } from './ranger_bones';
import type { Bowed, Posed, RfSide, Skeleton, V3 } from './ranger_bones';
import { FETCH, FR, HIT, LONG, NEXT, SHOTS, posedAt } from './ranger_moves';
import { RF_GUARD } from './ranger_stand';
import { add, at3, clamp, dot, lerp3, mul, norm, sub, tones } from './ranger_paint';
import type { Form, Stuff } from './ranger_paint';
import { solve } from '../skeleton';

const B = RF_BODY, DT = 1 / 200;
/** The wind he stands in: into his face, a little from his right. It is quieter than in his stand while he shoots: what flies then flies because he moved. */
export const breezeAt = (t: number, k = 1): V3 => [-(82 + 16 * Math.sin(t * 2.618) + 6 * Math.sin(t * 7.85 + 1)) * k, (2 + 9 * Math.sin(t * 2.618 + 2)) * k, (6 + 5 * Math.sin(t * 5.236)) * k];
export interface Shown { s: Skeleton; q: Posed; around: RfAround }
type Bit = { at: (t: number) => Posed; secs: number };

/** The bits one after another, stepped through; what he wears at every picture of the last of them. */
export function through(bits: readonly Bit[], wind = 0.7): { s: Skeleton; q: Posed; cloth: V3[][][]; plume: V3[] }[] {
  const out: { s: Skeleton; q: Posed; cloth: V3[][][]; plume: V3[] }[] = [], first = solve(B, bits[0].at(0)), h = hang(first), p = new Plume(first);
  let clock = 0;
  bits.forEach((b, n) => {
    const last = n === bits.length - 1, steps = Math.round(b.secs / DT);
    let pic = 0;
    for (let i = 0; i <= steps; i++) {
      const t = i * DT, q = b.at(t), s = solve(B, q), w = breezeAt(clock, wind);
      if (last && t >= pic * FR - 1e-6) { out.push({ s, q: b.at(pic * FR), cloth: h.map((c) => c.rows()), plume: [...p.p] }); pic++; }
      if (i === steps) break;
      const now = clothNow(s, w);
      h.forEach((c, k) => c.step(now[k], DT)); p.step(s, w, DT); clock += DT;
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

const stand: Bit = { at: () => RF_GUARD as Posed, secs: 1.6 };
const shot = (n: string, secs: number): Bit => ({ at: (t) => posedAt(SHOTS[n], t / FR), secs });
const CAME: Record<string, Bit[]> = { tap1: [stand], tap2: [stand, shot('tap1', NEXT * FR)], tap3: [stand, shot('tap1', NEXT * FR), shot('tap2', NEXT * FR)] };
const KEPT = new Map<string, Shown[]>();
let still: { cloth: V3[][][]; plume: V3[] } | null = null;
/** What he wears standing, at the first picture of his stand. */
export function atRest(): { cloth: V3[][][]; plume: V3[] } { return (still ??= through([{ ...stand, secs: 1.6 }, { ...stand, secs: 0 }])[0]); }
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
  { name: 'stand', n: 72, twos: 0 },
  ...['tap1', 'tap2', 'tap3'].map((name) => ({ name, n: LONG + 1, twos: 14, hit: HIT })),
];
/** A thing he does round and round, `secs` long: gone through till his cloth goes round with it, its end laid into its beginning. */
export function shownLoop(at: (k: number) => Posed, n: number, rounds: number, wind = 1): Shown[] {
  const secs = n * FR, one: Bit = { at: (t) => at((t / secs) % 1), secs }, many = through([{ at: one.at, secs: secs * rounds }, { ...one, secs: secs + 6 * FR }], wind), own = many.slice(0, n), next = many.slice(n);
  return own.map((p, i): Shown => {
    // (its last six pictures' cloth goes over into what stood before the first)
    const k = i < 6 && next[i] ? 1 - (i + 1) / 7 : 0, mix = (a: V3, b: V3): V3 => lerp3(a, b, k);
    return { s: p.s, q: p.q, around: { cloth: k ? p.cloth.map((sh, a) => sh.map((r, b) => r.map((v, c) => mix(v, next[i].cloth[a][b][c])))) : p.cloth, plume: k ? p.plume.map((v, a) => mix(v, next[i].plume[a])) : p.plume, arrow: p.q.draw > 0 } };
  });
}
const LOOPS: Record<string, () => Shown[]> = {
  // (STAND-IN till his partner's breathing is there)
  stand: () => shownLoop(() => RF_GUARD as Posed, 72, 1),
};
export function listShown(name: string): Shown[] {
  const had = KEPT.get(name);
  if (had) return had;
  if (LOOPS[name]) { const p = LOOPS[name](); KEPT.set(name, p); return p; }
  return shownShot(name);
}
