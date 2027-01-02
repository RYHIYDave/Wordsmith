// THE CLERIC'S CHAIN WORKED OUT, NOT KEYED (2 January 2027). The owner, of her film: "The mace chain gets pretty stiff after the swings." So from the hit on nobody says where the iron is: five heavy links and an iron
// head hang from the cap of her haft and go their own way: weight, the speed the blow left them, the fist's pull, the floor, her body and her shield, which they may not go through.
//   THE BLOW IS AS IT WAS KEYED: in the hit, and for the last pictures before it, the iron is where its keys say and the chain is taut (`held`). Out of what went before it is DRAWN there (`into`): first the fist goes,
//   the slack runs out link by link, the head is torn along last. And it ends where the next thing begins (`ends`): the run, or `SETTLE`, in which it swings out as she stands.
// There is no chance in it: the same move gives the same chain. Cleric_blows.ts and cleric_stand.ts say what goes in; cleric.ts paints the links it gives.
import { CF_FLAIL, CF_SHIELD } from './cleric_bones';
import type { ShieldAt } from './cleric_bones';
import { add, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { Cloth } from './cleric_habit';
import type { Skeleton, V3 } from '../skeleton';

/** What the chain is told of a moment (her room): `iron` where the keys have it; `gone` how far the game has carried her; `on` how fast it carries her, lengths a second (a run). */
export interface Moment { s: Skeleton; tip: V3; iron: V3; out: number; shield: ShieldAt | null; grown: number; gone: number; on: number }
/** The chain from the cap to the ring, then the head's middle; and how fast each goes. Her room. */
export interface Hung { p: V3[]; v: V3[] }
/** So many links, always; what she lets out besides is so much longer a chain with more of them (`cleric.ts` lays them along it). */
export const LINKS: number = CF_FLAIL.links;
const SUB = 20, HZ = 30 * SUB, DT = 1 / HZ, ROUNDS = 12;
/** lengths a second each second: heavier than the world's, for a blow's rest is under a second long and the iron has to fall, swing back and be caught in it */
const G = 1050;
/** As near as the iron's middle comes to her, and to the floor: its spikes are not in her, and it rests on them. */
const SPIKED = CF_FLAIL.spikes + 0.9, RESTS = 13.4;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v), soft = (v: number): number => { const u = clamp(v); return u * u * (3 - 2 * u); };

/** Straight from the cap to the head, as the keys have it. */
export function taut(tip: V3, iron: V3, n = LINKS): V3[] {
  const d = sub(iron, tip), l = len(d) || 1e-3, ring = add(iron, mul(d, -Math.min(CF_FLAIL.neck, l * 0.6) / l));
  return [...Array.from({ length: n + 1 }, (_, i) => lerp3(tip, ring, i / n)), iron];
}
export interface Told {
  frames: number; at: (f: number) => Moment;
  /** How it hangs as the move begins (null: straight down). */
  from?: Hung | null;
  /** From picture to picture it is where the keys have it. */
  held?: readonly (readonly [number, number])[];
  /** From this picture on it is drawn to where it is held next. */
  into?: number;
  /** In the last so many pictures it comes to hang so (from the cap of the haft). */
  ends?: { over: number; as: Hung };
  /** How much of the chain is out (without it: as the keys say). */
  out?: (f: number) => number;
  /** What pushes it: lengths a second each second, on the links, and on the head. */
  wind?: (f: number) => readonly [V3, V3];
  /** The head lies fast till this picture (driven into the floor). */
  stuck?: readonly [number, number];
  /** Another gravity, another drag. */
  g?: number; drag?: number;
  /** The iron goes where the keys have it, the links between it and the haft hang as they will (she rolls over it). */
  led?: boolean;
  /** Of how many links it is worked out (five; more where she has let out more). */
  n?: number;
  loop?: boolean;
  /** Her cloth in each picture (cleric_habit.ts): the iron lies on it and goes round it, never through. */
  cloth?: readonly Cloth[];
}
/** As many links as wanted along the same way (the last of them the head's middle, as it is). */
export function relaid(p: readonly V3[], n: number): V3[] {
  const c = p.slice(0, -1), at = [0]; for (let i = 1; i < c.length; i++) at.push(at[i - 1] + len(sub(c[i], c[i - 1])));
  if (c.length === n + 1) return p.slice();
  return [...Array.from({ length: n + 1 }, (_, k) => { const d = (at[at.length - 1] * k) / n; let i = 0; while (i < at.length - 2 && at[i + 1] < d) i++; return lerp3(c[i], c[i + 1], clamp((d - at[i]) / (at[i + 1] - at[i] || 1))); }), p[p.length - 1]];
}
/** The whole way of it, twenty places a picture. */
export interface Way { frames: number; loop: boolean; p: V3[][]; v: V3[][] }

interface Cap { a: V3; b: V3; ra: number; rb: number; links: boolean; /** the links go round it by so much more */ off?: number }
/** WHAT IT MAY NOT GO THROUGH: her trunk, her head with the linen round it, shoulders, arms, legs and all between them, the wool behind her, the haft. Radii as they are; the iron's own comes on top. */
function solids(m: Moment): Cap[] {
  const s = m.s, c = (a: V3, b: V3, ra: number, rb: number, links = false): Cap => ({ a, b, ra, rb, links }), feet = lerp3(s.ankleL, s.ankleR, 0.5), back = add(s.pelvis, mul(s.hips[0], -3));
  return [
    c(s.pelvis, s.ribs, 7.4, 8, true), c(s.ribs, s.neck, 8, 7, true), c(add(s.head, [0, 0, -2]), add(s.head, [0, 0, 2]), 8.6, 8.2, true),
    { ...c(s.shoulderL, s.shoulderL, 8.8, 8.8, true), off: 2.4 }, { ...c(s.shoulderR, s.shoulderR, 8.8, 8.8, true), off: 2.4 },
    c(s.shoulderL, s.elbowL, 3.6, 3.2), c(s.elbowL, s.handL, 3.2, 3.2), c(s.shoulderR, s.elbowR, 4.6, 4.4, true), c(s.elbowR, lerp3(s.elbowR, s.handR, 0.9), 4.6, 4.2, true),
    c(s.hipL, s.kneeL, 5.6, 5.2, true), c(s.kneeL, s.ankleL, 5.2, 4, true), c(s.hipR, s.kneeR, 5.6, 5.2, true), c(s.kneeR, s.ankleR, 5.2, 4, true),
    // (between her knees: never; and the habit falls round all of it)
    c(s.pelvis, feet, 8, 7, true), c(lerp3(s.hipL, s.kneeL, 0.7), lerp3(s.hipR, s.kneeR, 0.7), 4.5, 4.5), c(s.ankleL, s.ankleR, 3.5, 3.5), c(back, add(feet, [back[0] - s.pelvis[0], back[1] - s.pelvis[1], 6]), 8, 9, true),
    c(s.handR, lerp3(s.handR, m.tip, 0.7), 1.6, 1.6),
  ];
}
/** Out of it, and how deep it was in. */
function out(p: V3, c: Cap, r: number): V3 | null {
  const ax = c.b[0] - c.a[0], ay = c.b[1] - c.a[1], az = c.b[2] - c.a[2], px = p[0] - c.a[0], py = p[1] - c.a[1], pz = p[2] - c.a[2], q = ax * ax + ay * ay + az * az, t = q ? clamp((px * ax + py * ay + pz * az) / q) : 0, x = px - ax * t, y = py - ay * t, z = pz - az * t, d = x * x + y * y + z * z, R = c.ra + (c.rb - c.ra) * t + r;
  if (d >= R * R || R <= 0) return null;
  const l = Math.sqrt(d); return l > 1e-3 ? add(p, mul([x, y, z], (R - l) / l)) : add(p, [0, -R, 0]);
}
/** Out of the shield: a pane, so broad and so high, gone round by whichever way is nearest. */
function offPane(p: V3, sh: ShieldAt, k: number, r: number): V3 | null {
  const d = sub(p, sh.c), x = dot(d, sh.l), y = dot(d, sh.u), z = dot(d, sh.n), hx = CF_SHIELD.half * k, up = CF_SHIELD.up * k, dn = CF_SHIELD.down * k, cx = clamp(x, -hx, hx), cy = clamp(y, -dn, up), o: V3 = [x - cx, y - cy, z], l = len(o), R = r + 1;
  if (l >= R) return null;
  const w: V3 = l > 1e-3 ? mul(o, (R - l) / l) : [0, 0, R];
  return add(p, add(add(mul(sh.l, w[0]), mul(sh.u, w[1])), mul(sh.n, w[2])));
}

export function hang(t: Told): Way {
  const n = t.n ?? LINKS, N = t.frames, loop = !!t.loop, D0 = t.drag ?? 1;
  // her bones at every eighth of a picture (between them straight on)
  const E = 8, M: Moment[] = [], at = (k: number): Moment => (M[k] ??= t.at(k / E)), held = (f: number): boolean => (t.held ?? []).some(([a, b]) => f >= a && f <= b), nextHeld = (f: number): number => Math.min(1e9, ...(t.held ?? []).filter(([a]) => a > f).map(([a]) => a));
  const last = loop ? N * E : (N - 1) * E, mixM = (f: number): { a: Moment; b: Moment; u: number } => { const x = loop ? (f % N) * E : Math.min(last, f * E), k = Math.min(last, Math.floor(x)); return { a: at(loop ? k % (N * E) : k), b: at(loop ? (k + 1) % (N * E) : Math.min(last, k + 1)), u: x - k }; };
  const l3 = (f: number, g: (m: Moment) => V3): V3 => { const { a, b, u } = mixM(f); return lerp3(g(a), g(b), u); };
  const l1 = (f: number, g: (m: Moment) => number): number => { const { a, b, u } = mixM(f); return g(a) + (g(b) - g(a)) * u; };
  const first = at(0), outAt = (f: number): number => (t.out ? t.out(f) : l1(f, (m) => m.out));
  // --- world: her room and how far she has been carried
  const g0 = (f: number): V3 => [l1(f, (m) => m.gone), 0, 0], tipAt = (f: number): V3 => add(l3(f, (m) => m.tip), g0(f));
  let p: V3[], v: V3[];
  const full = (o: number): number => CF_FLAIL.chain * o;
  if (t.from) { const off = sub(first.tip, t.from.p[0]), same = t.from.p.length === n + 2; p = relaid(t.from.p, n).map((q) => add(add(q, off), g0(0))); v = p.map((_, j): V3 => t.from!.v[same ? j : Math.round((j * (t.from!.v.length - 1)) / (n + 1))]); }
  else if (held(0)) { p = taut(first.tip, first.iron, n).map((q) => add(q, g0(0))); v = p.map((): V3 => [0, 0, 0]); }
  else { p = taut(first.tip, add(first.tip, [0, 0, -full(first.out) - CF_FLAIL.neck]), n).map((q) => add(q, g0(0))); v = p.map((): V3 => [0, 0, 0]); }
  const P: V3[][] = [], V: V3[][] = [], W = [0, ...Array.from({ length: n }, () => 1 / 0.16), 1], rounds = loop ? 1 + Math.ceil(90 / N) : 1, total = loop ? N * SUB : (N - 1) * SUB;
  // (how near it is to her as it begins, or as it is let go: it is eased out of that, never thrown)
  let drawn: V3[] | null = null, freed = 0, sunk = 0, woolly = 0, room: number[] = [];
  const solidsAt = new Map<number, Cap[]>(), caps = (f: number): { c: Cap[]; off: V3 } => { const x = loop ? (f % N) * E : Math.min(last, f * E), k = Math.floor(x + 0.5), q = loop ? k % (N * E) : Math.min(last, k); let c = solidsAt.get(q); if (!c) solidsAt.set(q, (c = solids(at(q)))); return { c, off: g0(f) }; };
  const near = (f: number, h: V3): number[] => { const { c, off } = caps(f), q = sub(h, off); return c.map((k) => { const d = sub(k.b, k.a), dd = dot(d, d), w = dd ? clamp(dot(sub(q, k.a), d) / dd) : 0; return Math.min(0, len(sub(q, lerp3(k.a, k.b, w))) - (k.ra + (k.rb - k.ra) * w) - SPIKED); }); };
  // (her wool, as it lies in the picture nearest: how far off the nearest place of it is, and out of it)
  const FOLD = 2.6, flatWool = new Map<number, readonly V3[]>(), laid = (k0: number): readonly V3[] => { const k = loop ? k0 % N : Math.min(N - 1, k0); let w = flatWool.get(k); if (!w) flatWool.set(k, (w = (t.cloth?.[k] ?? []).flatMap((a) => a.flatMap((r) => r.slice())))); return w; };
  let woolF = -1, woolNow: readonly V3[] = []; const wool = (f: number): readonly V3[] => { if (f !== woolF) { const k = Math.floor(f), u = f - k, a = laid(k), b = laid(k + 1); woolF = f; woolNow = u < 1e-6 || a.length !== b.length ? a : a.map((q, i) => lerp3(q, b[i], u)); } return woolNow; };
  const nearest = (f: number, q: V3): [number, V3 | null] => { let m = 1e9, at: V3 | null = null; for (const w of wool(f)) { const x = q[0] - w[0], y = q[1] - w[1], z = q[2] - w[2], d = x * x + y * y + z * z; if (d < m) { m = d; at = w; } } return [Math.sqrt(m), at]; }, toWool = (f: number, q: V3): number => nearest(f, q)[0];
  const offWool = (f: number, q: V3, r: number): V3 => { for (let k = 0; k < 4; k++) { const [d, w] = nearest(f, q); if (d >= r || !w) break; q = add(q, mul(sub(q, w), (r - d) / (d || 1))); } return q; };
  for (let r = 0; r < rounds; r++) {
    const keep = r === rounds - 1;
    for (let i = 0; i <= total; i++) {
      const f = i / SUB;
      if (keep) { const o = g0(f); P.push((drawn ?? p).map((q) => sub(q, o))); V.push(v.slice()); }
      if (i === total) break;
      const h = (i + 1) / SUB, tip = tipAt(h), o = g0(h), m = mixM(h), key = (): V3[] => taut(l3(h, (q) => q.tip), l3(h, (q) => q.iron), n).map((q) => add(q, o));
      const was = p;
      if (held(h)) { p = key(); drawn = null; v = p.map((q, j) => mul(sub(q, was[j]), HZ)); freed = h; room = near(h, p[n + 1]); sunk = Math.min(0, p[n + 1][2] - RESTS); woolly = Math.min(0, toWool(h, sub(p[n + 1], o)) - SPIKED - FOLD); continue; }
      if (!room.length) { room = near(h, p[n + 1]); sunk = Math.min(0, p[n + 1][2] - RESTS); woolly = Math.min(0, toWool(h, sub(p[n + 1], o)) - SPIKED - FOLD); }
      // the speed: weight; what the air takes (the iron little, but the faster it goes the more; the links much: they trail after it in a bow)
      const [pushL, pushH] = t.wind ? t.wind(h) : [[0, 0, 0] as V3, [0, 0, 0] as V3], g = t.g ?? G;
      p = was.map((q, j) => {
        if (j === 0) return tip;
        const iron = j > n, s = len(v[j]), k = iron ? (0.35 + 0.0125 * s) * D0 : (11 + 0.03 * s) * D0, a = add(add(mul(v[j], Math.exp(-k * DT)), [0, 0, -g * DT]), mul(iron ? pushH : pushL, DT));
        return add(q, mul(a, DT));
      });
      const link = full(outAt(h)) / n, { c: C } = caps(h), pane = m.a.shield, ease = clamp((h - freed) / 5), carried = (l1(h, (q) => q.on) * DT);
      const stuck = t.stuck && h >= t.stuck[0] && h <= t.stuck[1] ? was[n + 1] : t.led ? add(l3(h, (q) => q.iron), o) : null;
      for (let it = 0; it < ROUNDS; it++) {
        // (from the head up: it is the heaviest)
        for (let j = n + 1; j > 0; j--) {
          const long = j > n ? CF_FLAIL.neck : link, d = sub(p[j], p[j - 1]), l = len(d) || 1e-6, wa = W[j - 1], wb = stuck && j > n ? 0 : W[j], k = (l - long) / l / (wa + wb || 1);
          if (wa) p[j - 1] = add(p[j - 1], mul(d, k * wa));
          if (wb) p[j] = sub(p[j], mul(d, k * wb));
        }
        // (two links do not fold flat on one another, nor the last of them into the iron)
        for (let j = 2; j <= n + 1; j++) { const min = j > n ? CF_FLAIL.iron + 2.2 : link * 1.05, d = sub(p[j], p[j - 2]), l = len(d) || 1e-6; if (l < min) { const wa = W[j - 2], wb = stuck && j > n ? 0 : W[j], k = (l - min) / l / (wa + wb || 1); p[j - 2] = add(p[j - 2], mul(d, k * wa)); p[j] = sub(p[j], mul(d, k * wb)); } }
        if (it % 4 !== 3) continue;
        for (let j = 1; j <= n + 1; j++) {
          const iron = j > n; if (iron && stuck) { p[j] = stuck; continue; }
          let q = sub(p[j], o);
          for (let e = 0; e < C.length; e++) { if (!iron && !C[e].links) continue; const z = out(q, C[e], iron ? SPIKED + room[e] * (1 - ease) : 1.8 + (C[e].off ?? 0)); if (z) q = z; }
          if (pane) { const z = offPane(q, pane, 1 + m.a.grown, iron ? SPIKED - 2 : 1.2); if (z) q = iron ? z : q; }
          if (it === ROUNDS - 1 && t.cloth) q = offWool(h, q, iron ? SPIKED + FOLD + woolly * (1 - ease) : 4);
          const low = iron ? RESTS + sunk * (1 - ease) : 1.4; if (q[2] < low) { const b = sub(was[j], o), grip = iron ? 0.05 : 0.07; q = [q[0] + (b[0] - carried - q[0]) * grip, q[1] + (b[1] - q[1]) * grip, low]; }
          p[j] = add(q, o);
        }
      }
      v = p.map((q, j) => mul(sub(q, was[j]), HZ));
      if (!keep) continue;
      // DRAWN to where it is held next, or to how it ends: it goes on by its own weight, and from picture to picture less of that is seen and more of the other; the links as long as ever
      const to = nextHeld(h), e = t.ends, u = t.into !== undefined && to < 1e9 ? soft((h - t.into) / (to - t.into)) : e ? soft((h - (N - 1 - e.over)) / e.over) : 0;
      if (u > 0) {
        let K: V3[]; if (to < 1e9) K = key(); else { const back = (N - 1 - h) / 30, as = relaid(e!.as.p, n); K = as.map((q, j) => { const w = e!.as.v[Math.round((j * (e!.as.v.length - 1)) / (n + 1))]; return add(add(tip, sub(q, as[0])), mul(sub(w, e!.as.v[0]), -back)); }); }
        drawn = p.map((q, j) => lerp3(q, K[j], u));
        for (const k of C) { const z = out(sub(drawn[n + 1], o), k, SPIKED * (1 - u * u * u)); if (z && u < 0.97) drawn[n + 1] = add(z, o); }
        if (t.cloth && u < 0.97) drawn[n + 1] = add(offWool(h, sub(drawn[n + 1], o), (SPIKED + FOLD) * (1 - u * u * u)), o);
        for (let it = 0; it < 40; it++) for (let j = it % 2 ? 1 : n + 1, c = 0; c <= n; c++, j += it % 2 ? 1 : -1) { const long = j > n ? CF_FLAIL.neck : link, d = sub(drawn[j], drawn[j - 1]), l = len(d) || 1e-6, wa = j === 1 ? 0 : 1, wb = j > n ? 0 : 1, k = (l - long) / l / (wa + wb || 1); if (wa) drawn[j - 1] = add(drawn[j - 1], mul(d, k)); if (wb) drawn[j] = sub(drawn[j], mul(d, k)); }
      } else drawn = null;
    }
  }
  if (loop) { // (what is left of a gap as it closes is spread over the whole round)
    const a = P[0], z = P[total]; for (let i = 0; i <= total; i++) P[i] = P[i].map((q, j) => (j ? add(q, mul(sub(a[j], z[j]), i / total)) : q));
  }
  return { frames: N, loop, p: P, v: V };
}
/** Where it is at a moment (between pictures too). */
export function hungAt(w: Way, f0: number): Hung {
  const f = w.loop ? ((f0 % w.frames) + w.frames) % w.frames : clamp(f0, 0, w.frames - 1), x = f * SUB, k = Math.min(w.p.length - 1, Math.floor(x)), u = x - k, b = Math.min(w.p.length - 1, k + 1);
  return { p: w.p[k].map((q, j) => lerp3(q, w.p[b][j], u)), v: w.v[Math.min(w.v.length - 1, k)] };
}
/** HOW FAR IT IS FROM A ROD: how far its middle lies off the straight line from the cap to the iron, lengths. */
export function off(tip: V3, chain: readonly V3[], iron: V3): number {
  const d = norm(sub(iron, tip)); return Math.max(...chain.slice(1, -1).map((q) => { const o = sub(q, tip); return len(sub(o, mul(d, dot(o, d)))); }));
}
/** IN A ROUND OVER HER HEAD the iron flies where it is keyed and the chain trails behind it in a bow, `k` of its length deep. */
export function bowed(tip: V3, iron: V3, going: V3, k: number, n = LINKS): V3[] {
  const p = taut(tip, iron, n), d = sub(iron, tip), L = len(d), a = mul(d, 1 / (L || 1)), w = sub(going, mul(a, dot(going, a))), l = len(w); if (l < 1e-3) return p;
  return p.map((q, j) => (j > n ? q : add(q, add(mul(w, (-k * L * Math.sin((Math.PI * j) / n) * (1 - 0.35 * (j / n))) / l), [0, 0, -0.35 * k * L * Math.sin((Math.PI * j) / n)]))));
}
