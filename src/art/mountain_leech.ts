// THE BOG LEECH PAINTED AGAIN (floor 10; behind MOUNTAIN_SMALL_ANEW, off). WHAT IT IS stays (leech2_sculpt.ts, leech2_moves.ts, his yes): it
// slithers, rears off its tail's sucker, springs at 0.5 s, clamps on at 0.633 s 0.92 tiles before it and as high as his hip, drinks, swells
// red, lets go fat; its rust stripes; its saw-edged jaws in a round mouth.
// WHAT WAS WRONG: a brown cigar on brown mud, no head, no mouth, no wet. NOW: black green and WET, one long gleam broken by its folds; its
// neck always up and its MOUTH the brightest thing on it: a pale round ring, black inside, teeth all round; water running off it as it
// rears. Asleep it is only a back's gleam in the mud.
import { along } from './dead_solid';
import { Body, TILE, X, add, clamp, cross, hash, keyed, lerp, mix3, mul, norm, smooth } from './mountain_solid';
import type { Clip, Pose, V3 } from './mountain_solid';

const N = 26, SEC = 14;
const REACH = 0.92 * TILE, HIGH = 23;
/** Its line, tail to mouth, at `s` (0 to 1): on the ground for `flat` of it, then up `rear` and over, its mouth looking `look` (1 straight on, 0 up). */
const REST: Pose = { x: 0, len: 42, amp: 3, waves: 1, ph: 0, rear: 11, from: 0.5, over: 1, sway: 0, girth: 1, flush: 0, mouth: 0.5, sunk: 0, curl: 0, drip: 0, hang: 0, gulp: 0, eyes: 1, limp: 0, back: 0 };
function line(P: Pose): V3[] {
  const out: V3[] = [];
  let f = -P.len * 0.5 + P.x, l = 0, u = 0;
  const step = P.len / (N - 1);
  let head = 0;
  for (let i = 0; i < N; i++) {
    const s = i / (N - 1), r = clamp((s - P.from) / (1 - P.from));
    // (its way: up to nearly straight, then bent over forward so that its mouth looks at what is before it)
    const el = (P.rear / 11) * (r < 0.62 ? smooth(r / 0.34) : lerp(1, -0.12 - 0.3 * P.over + (1 - P.over), smooth((r - 0.62) / 0.38))) * 1.12;
    const e = clamp(el, -0.6, 1.5) + P.back * r * 0.9;
    const w = P.amp * Math.cos(Math.PI * 2 * s * P.waves - P.ph) * (1 - r * 0.8);
    head = (w * 0.16) + P.sway * 0.05 * r + P.curl * (s - 0.5) * 5;
    out.push([f, l, u]);
    f += Math.cos(e) * Math.cos(head) * step; l += Math.cos(e) * Math.sin(head) * step; u = Math.max(0, u + Math.sin(e) * step);
  }
  const mid = out.reduce((a, b) => a + b[1], 0) / N;
  let L = out.map((p): V3 => [p[0], p[1] - mid, p[2]]);
  if (P.hang > 0) {
    // (hung from its mouth on him, its tail let down behind, sagging)
    const a: V3 = [-4 + P.x, 0, 0], d: V3 = [REACH, 0, HIGH], b: V3 = [9 + P.gulp * 2, 0, -2], c: V3 = [REACH - 13, 0, HIGH - 5 - P.gulp * 2];
    const H = Array.from({ length: N }, (_, i): V3 => { const k = i / (N - 1), q = 1 - k; return add(add(add(mul(a, q ** 3), b, 3 * q * q * k), c, 3 * q * k * k), d, k ** 3); });
    L = L.map((p, i) => mix3(p, [H[i][0], H[i][1] + Math.sin(i * 0.5 + P.ph) * 0.8, Math.max(0, H[i][2])], P.hang));
  }
  return L;
}
/** How thick it is along itself: narrow at the neck, its tail's sucker broad, a leaf in between; what it has drunk sits behind its middle. */
const thick = (s: number, P: Pose): number => (2 + 6.2 * Math.sin(Math.PI * clamp(0.08 + s * 0.86) ** 0.8) ** 1.25 * (1 - 0.3 * s)) * (1 + (P.girth - 1) * Math.exp(-(((s - 0.42) / 0.3) ** 2)) * 0.95) * (1 - P.limp * 0.35);

/** Its folds, at no even distance. */
const fold = (i: number): boolean => [7, 13, 20].includes(i);
function build(P: Pose): Body {
  const o = new Body(), L = line(P), rings: V3[][] = [], fr: { t: V3; n: V3; b: V3 }[] = [];
  for (let i = 0; i < N; i++) {
    const t = norm(add(L[Math.min(N - 1, i + 1)], L[Math.max(0, i - 1)], -1)), b = norm(cross([0, 0, 1], t), [0, 1, 0]), n = cross(t, b);
    fr.push({ t, n, b });
    const s = i / (N - 1), r = thick(s, P) * (fold(i) ? 0.9 : 1) * (0.97 + 0.07 * hash(i, 3)), flat = 0.66 + 0.2 * smooth((s - P.from) * 3) + (P.girth - 1) * 0.3 - P.limp * 0.3;
    // (its belly flat: it lies on it; its back a low ridge)
    rings.push(Array.from({ length: SEC }, (_, j): V3 => { const a = (j / SEC) * Math.PI * 2 + 0.31, c = Math.cos(a), q = Math.sin(a), up = q > 0 ? q ** 0.85 : -((-q) ** 1.6) * 0.75; return add(add(add(L[i], b, c * r), n, up * r * flat), [0, 0, 1], Math.max(0, r * flat * 0.72 - P.sunk * 4.2)); }));
  }
  if (P.sunk > 0) o.floorCut = true;
  o.next();
  const red = P.flush;
  o.loft(rings, (i, j) => {
    const a = ((j + 0.5) / SEC) * 360 + 18, s = i / N, side = a > 90 ? 1 : 2;
    if (red > 0.25 && Math.abs(s - 0.42) < 0.42 * red && a > 0 && a < 190) return X.fed;
    if (a > 200 && a < 340) return X.belly;
    // (its rust, two broken stripes)
    if (((a > 22 && a < 50) || (a > 130 && a < 158)) && hash(i >> 1, side, 7) > 0.42 && !fold(i)) return X.rust;
    return X.slime;
  }, (i) => (fold(i) ? -0.12 : 0));
  // ITS TAIL'S SUCKER, spread on the mud
  if (P.sunk < 0.5) { const F = along(add(L[0], [0, 0, 1.4]), fr[0].t, [0, 0, 1]); o.next(0.03); o.shell(F, [[-2.6, 1.6, 2.6], [-1.6, 2.6, 4.2], [0.6, 2.2, 3.2]], X.rust, 0, 9); }
  // ITS MOUTH: a ring, pale and thick, black within, teeth all round leaning in
  {
    const e = N - 1, t = norm(add(fr[e].t, [0.25, 0, 0])), c = add(add(L[e], [0, 0, Math.max(0, 2.2 - P.sunk * 4.2)]), t, 0.6), F = along(c, t, [0, 0, 1]);
    const R = 3 + 2.9 * P.mouth, n = 11, P0 = (r: number, z: number, j: number): V3 => { const a = (j / n) * Math.PI * 2; return add(add(add(F.o, F.x, Math.cos(a) * r), F.y, Math.sin(a) * r), F.z, z); };
    for (const [r0, z0, r1, z1, m, k] of [[2.4, -2.6, R * 1.02, 0, X.slime, 0.1], [R * 1.02, 0, R * 1.12, 1.7, X.ring, -0.2], [R * 1.12, 1.7, R * 0.86, 2.4, X.ring, -0.24]] as const) { o.next(k); for (let j = 0; j < n; j++) o.quad(P0(r0, z0, j), P0(r0, z0, j + 1), P0(r1, z1, j + 1), P0(r1, z1, j), m); }
    o.next(); for (let j = 0; j < n; j++) { o.quad(P0(R * 0.88, 2.3, j), P0(R * 0.88, 2.3, j + 1), P0(R * 0.7, 0, j + 1), P0(R * 0.7, 0, j), X.gum); o.tri(P0(R * 0.72, 0, j), P0(R * 0.72, 0, j + 1), add(F.o, F.z, -1.6), X.void); }
    if (P.mouth > 0.15) for (let j = 0; j < 6; j++) { const a = ((j + 0.4) / 6) * n; o.next(0.2); o.tri(P0(R * 0.95, 2.4, a - 0.62), P0(R * 0.95, 2.4, a + 0.62), P0(R * 0.36, 2.6, a), X.tooth); }
    // (its eyes, a row of points over the ring: the enemy's fire)
    if (P.eyes > 0.5 && P.sunk < 0.5) for (const a of [-1.4, 0, 1.4]) { const p = add(P0(R * 1.12, -1.2, a), F.z, 0); o.mark(p, X.eye, 1, 1, 1, 2.6); }
    if (P.sunk < 0.5) o.shines.push({ p: add(F.o, F.z, 2), r: 3, color: '#ff4f8a', a: 0.22 });
  }
  // WATER running off it: beads and short threads falling from its throat, a splash where they land
  if (P.drip > 0) for (let i = 0; i < 13; i++) {
    const s = Math.floor(N * (0.5 + 0.48 * hash(i, 1, 4))), q = (P.drip * (0.8 + hash(i, 2, 4)) + hash(i, 3, 4)) % 1, p = L[s], z = p[2] * (1 - q * q) - 1;
    if (p[2] < 6) continue;
    const at: V3 = add([p[0], p[1], z], fr[s].b, (hash(i, 5, 4) - 0.5) * 5);
    if (z > 0.8) { o.mark(at, X.water, 5, 1, q > 0.4 ? 3 : 2, 99); } else o.mark([at[0], at[1], 0.4], X.water, 3, 3, 1, 99);
  }
  if (P.sunk > 0.5 || P.limp > 0.9) o.rimless = true;
  return o;
}

const idle = (f: number): Pose => { const a = (f / 16) * Math.PI * 2; return { ...REST, ph: a, amp: 2.4, rear: 11 + Math.sin(a) * 1.4, sway: Math.sin(a) * 16, over: 1 - 0.1 * Math.sin(a * 2), mouth: 0.45 + 0.35 * Math.max(0, Math.sin(a * 2)), drip: f / 16 }; };
const walk = (f: number): Pose => { const a = (f / 8) * Math.PI * 2; return { ...REST, ph: a, amp: 6.4, waves: 1.2, rear: 8, from: 0.62, over: 0.9, len: 43 + Math.sin(a) * 3, mouth: 0.5 }; };
// (THE LATCH: its whole length drawn together and up off its tail, higher than his knee, mouth wide, shaking; two pictures of flight, drawn
// out long; clamped; the swallow running down it; off, fat; down with a slap)
const latch = keyed(idle(0), [
  [0, {}], [4, { x: -3, len: 34, rear: 6, amp: 4.4, mouth: 0.3 }, 'out'], [9, { x: -7, len: 44, from: 0.2, rear: 13.6, over: 0.55, back: 0.32, amp: 1, mouth: 1, sway: 0, drip: 0.6 }, 'out'], [14, { back: 0.44, drip: 1 }, 'lin'],
  [16, { hang: 0.55, len: 52, mouth: 1.15, back: 0, x: 2, girth: 0.86 }, 'in'], [18.8, { hang: 1, x: 0, mouth: 1.1, girth: 0.86 }, 'lin'], [19.3, { mouth: 0.25, girth: 0.95 }, 'lin'], [31, { girth: 1.24, flush: 0.8 }], [34, { gulp: 1, girth: 1.34 }], [37, { gulp: 0, girth: 1.24 }],
  [38, { mouth: 0.6 }], [42, { hang: 0, rear: 1, from: 0.6, amp: 3, x: 8, len: 40, mouth: 0.7, girth: 1.36 }, 'in'], [44, { girth: 1.5, len: 36 }, 'out'], [47, { girth: 1.25, len: 42 }], [58, { ...idle(0) }],
]);
const reel = keyed(idle(0), [[0, {}], [1.4, { x: -7, rear: 13, back: 0.9, over: 0.2, mouth: 1.1, len: 36, sway: 26, drip: 0.5 }, 'snap'], [4, { x: -9, back: 0.6, sway: -14, drip: 0.9 }], [8, { back: 0, rear: 7, len: 38, x: -3 }], [12, { ...idle(0) }]]);
const die = keyed(idle(0), [[0, {}], [2, { rear: 13, back: 1, mouth: 1.2, curl: 0.2, x: -4 }, 'snap'], [5, { rear: 4, curl: -0.75, back: 0, sway: 30, mouth: 0.8 }], [8, { curl: 0.9, rear: 5, sway: -30, mouth: 1 }], [12, { curl: 0.7, rear: 0.4, sway: 0, mouth: 0.7, eyes: 0 }, 'in'], [18, { limp: 1, mouth: 0.4, girth: 0.9, amp: 1 }], [21, {}]]);
const sleep = (f: number): Pose => { const a = (f / 8) * Math.PI * 2; return { ...REST, rear: 0, sunk: 0.92 - 0.05 * Math.sin(a), amp: 4, ph: 0.6, eyes: 0, mouth: 0.05, len: 40 }; };
const wake = keyed(sleep(0), [[0, {}], [4, { sunk: 0.55, amp: 6 }], [10, { sunk: 0, rear: 13, over: 0.6, mouth: 1.1, drip: 0.3, eyes: 1, len: 46, back: 0.2 }, 'out'], [14, { drip: 0.8 }], [18, { ...idle(0), drip: 1 }]]);
// (THROWN: on its back, the pale belly up, thrashing itself round)
const down = keyed({ ...idle(0), roll: 0, hop: 0 }, [[0, {}], [2, { roll: 80, hop: 9, curl: 0.5, rear: 2, mouth: 1 }, 'out'], [6, { roll: 180, hop: 0, curl: -0.5, rear: 1 }, 'in'], [11, { curl: 0.7 }], [16, { curl: -0.6 }], [20, { curl: 0.4, roll: 200 }], [25, { roll: 360, hop: 0, curl: 0, rear: 6 }], [30, { ...idle(0), roll: 360, hop: 0 }]]);
function rolled(f: number): Body {
  const q = down(f), o = build({ ...q, drip: 0 }), a = (q.roll * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), m = 3.2;
  const R = (p: V3): V3 => [p[0], p[1] * c - (p[2] - m) * s, p[1] * s + (p[2] - m) * c + m];
  let low = 1e9;
  for (const t of o.tris) { t.p = t.p.map(R) as [V3, V3, V3]; t.n = [t.n[0], t.n[1] * c - t.n[2] * s, t.n[1] * s + t.n[2] * c]; for (const p of t.p) low = Math.min(low, p[2]); }
  const up: V3 = [0, 0, q.hop - low];
  for (const t of o.tris) t.p = t.p.map((p) => add(p, up)) as [V3, V3, V3];
  for (const e of [...o.marks, ...o.shines]) e.p = add(R(e.p), up);
  return o;
}
const of = (g: (f: number) => Pose) => (f: number): Body => build(g(f));
export const LEECH: Record<string, Clip> = {
  idle: { frames: 16, fps: 10, draw: of(idle), hold: () => 2 }, walk: { frames: 8, fps: 30, draw: of(walk) },
  attack: { frames: 58, fps: 30, draw: (f) => { const q = latch(f); return build(f > 8 && f < 15 ? { ...q, sway: Math.sin(f * 2.6) * 9 } : q); }, hold: (f) => (f < 14 || (f >= 20 && f < 38) || f > 44 ? 2 : 1) },
  die: { frames: 21, fps: 20, draw: of(die), hold: (f) => (f > 12 ? 2 : 1) }, reel: { frames: 12, fps: 30, draw: of(reel), hold: (f) => (f > 3 ? 2 : 1) },
  sleep: { frames: 8, fps: 4, draw: of(sleep), hold: () => 2 }, wake: { frames: 19, fps: 30, draw: of(wake), hold: () => 2 }, down: { frames: 31, fps: 30, draw: rolled, hold: () => 2 },
};
