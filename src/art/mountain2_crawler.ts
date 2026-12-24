// THE CLIFF CRAWLER PAINTED AGAIN (floor 7; behind MOUNTAIN_TWO_ANEW, off). WHAT IT IS stays (centipede.ts, his pick of 9 Dec 2026: “A long, low body of
// armoured purple segments with dozens of legs rippling along the rock”; act1/crawler.gd): its fangs shut at 0.38 s, it skitters back 1.5 tiles from
// 0.56 to 1.08 s; its leap lands at 0.72 s, it hauls back 1.6 tiles from 0.82 to 1.26 s; it climbs up over the lip.
// NOW: ITS FRONT STANDS UP. A third of it is reared like a snake's, a broad flat head on it with two hooked fangs as long as the head; behind, plates
// like slates on a roof, each lying over the next, widest in the middle, dusky plum with a pale hind edge; one great bent leg a side to each plate,
// old rust, sharp; two long trailing legs for a tail. (Before: a tube of even rings on a comb of small legs.)
import { Body, settled, steps, X, sized, add, bent, clamp, dir, hash, keyed, lerp, mix3, mul, norm, plate, puff, cross, smooth, sub, tipped } from './mountain2_solid';
import type { Clip, Fr, Pose, V3 } from './mountain2_solid';

/** How large it stands: as long as the one before. */
export const SIZE = 1.14;
const N = 9, LONG = 10.6;
const REST: Pose = { x: 0, up: 0, rear: 1, bow: 0, turn: 0, gape: 0.35, wave: 0, amp: 1, run: 0, ph: 0, curl: 0, coil: 0, low: 0, eyes: 1, nod: 0, back: 0, dust: -1, air: 0, limp: 0, spark: -1 };
/** Half its width, plate by plate from the head back. */
const WIDE = [8.6, 10, 11.4, 12.6, 13.4, 13, 11.6, 9.4, 7];
export interface Seg { o: V3; f: V3; l: V3; u: V3 }
/** Its line: from the middle of its fourth plate both ways. The front plates rear up by `rear`, the rest lies and winds. */
export function spine(P: Pose): Seg[] {
  const out: Seg[] = [], K = 4;
  const lie = (d: number): V3 => {
    // (`d` along it behind its fourth plate; its winding a wave that stays where the rock is as it goes)
    const c = P.curl, a = P.amp * 6.4 * Math.sin((d / 62 + P.wave) * 6.283) * smooth(d / 26);
    if (c < 0.02) return [-8 - d, a, 0];
    const R = lerp(400, 17 + d * 0.06, c), q = d / R;
    return [-8 - Math.sin(q) * R, a * (1 - c) + (1 - Math.cos(q)) * R, 0];
  };
  const base = 8 - P.low * 2.6;
  const pts: V3[] = [];
  for (let i = K; i < N + 1; i++) pts[i] = up(lie((i - K) * LONG), base + P.up * (1 - (i - K) * 0.05));
  // (reared: each plate forward turned up a little more, then the neck bent over forward)
  let p = pts[K], yaw = Math.atan2(pts[K][1] - pts[K + 1][1], pts[K][0] - pts[K + 1][0]), pit = 0;
  const T = (P.turn * Math.PI) / 180;
  for (let i = K - 1; i >= -1; i--) {
    const k = K - 1 - i;
    yaw += T / 5 - (k < 3 ? yaw * 0.33 : 0);
    pit += [0.72, 0.56, 0.02, -0.72, -0.62][k] * P.rear + P.bow * [0.12, 0, -0.3, -0.3, -0.12][k] + (k > 2 ? (-P.nod * Math.PI) / 360 : 0);
    p = add(p, [Math.cos(yaw) * Math.cos(pit) * LONG, Math.sin(yaw) * Math.cos(pit) * LONG, Math.sin(pit) * LONG]);
    pts[i] = p;
  }
  for (let i = -1; i < N; i++) {
    const a = pts[(i - 1) as number] ?? add(pts[i], sub(pts[i], pts[i + 1])), b = pts[i + 1] ?? pts[i], f = dir(b, a), l0 = norm(cross([0, 0, 1], f), [0, 1, 0]);
    out.push({ o: add(pts[i], [P.x, 0, 0]), f, l: l0, u: norm(cross(f, l0)) });
  }
  return out; // (0 its head, 1 to N its plates)
}
const up = (p: V3, k: number): V3 => [p[0], p[1], p[2] + k];
const fr = (s: Seg, a: number, b: number, c: number): V3 => add(add(add(s.o, s.f, a), s.l, b), s.u, c);
const frame = (s: Seg, o: V3): Fr => ({ o, x: s.f, y: s.l, z: s.u });
/** The ends of its fangs. */
export function fangs(P: Pose): [V3, V3] { const h = spine(P)[0], g = P.gape; return [1, -1].map((s) => fr(h, (21 - 3 * g) * 1.32, s * (1.2 + 9 * g) * 1.32, -8.4)) as [V3, V3]; }

function build(P: Pose): Body {
  const o = new Body(), S = spine(P);
  // ITS LEGS, a pair to a plate: up from under the plate's edge, a high knee, a spike to the rock
  // (two pairs to a plate, long, thin and dark)
  for (let n = 0; n < 2 * N - 2; n++) {
    const i = 1 + Math.floor(n / 2), half = n % 2, A = S[i], B = S[i + 1], s: Seg = half ? { o: mix3(A.o, B.o, 0.5), f: norm(add(A.f, B.f)), l: norm(add(A.l, B.l)), u: norm(add(A.u, B.u)) } : A, w = half ? (WIDE[i - 1] + WIDE[Math.min(N - 1, i)]) / 2 : WIDE[i - 1], reared = clamp((s.o[2] - 11) / 9);
    for (const e of [1, -1]) {
      const hip = fr(s, 0, e * w * 0.74, -2), flat = norm([s.f[0], s.f[1], 0], [1, 0, 0]), side = norm([s.l[0], s.l[1], 0], [0, 1, 0]);
      const q = (((P.ph - n * 0.1 + (e > 0 ? 0 : 0.5)) % 1) + 1) % 1, st = (13.7 / SIZE) * P.run, m = q < 0.5 ? lerp(0.5, -0.5, q * 2) : lerp(-0.5, 0.5, smooth(q * 2 - 1));
      const lean = lerp(5, -6, n / (2 * N)), stand: V3 = add(add([s.o[0], s.o[1], 0], side, e * (w + 11)), flat, lean + m * st);
      let ft: V3 = up(stand, q < 0.5 || P.run === 0 ? 0 : 5 * Math.sin((q * 2 - 1) * Math.PI) * P.run);
      const air = add(add(add(hip, s.l, e * 13), s.u, -8), s.f, 7 + 1.5 * Math.sin(i * 1.9 + P.ph * 6.28 + e)), k = clamp(reared + P.air);
      if (P.limp > 0) ft = mix3(ft, fr(s, 2, e * (w * 0.6 + 2 * hash(n, e)), -11), P.limp);
      ft = mix3(ft, air, k * (1 - P.limp));
      if (ft[2] < 0) ft = [ft[0], ft[1], 0];
      const { j, e: end } = bent(hip, ft, 11, 15, add(mul([0, 0, 1], 1), side, e * 0.5));
      o.next(e > 0 ? 0.04 : -0.06); o.rod([hip, j], [2.1, 1.8], X.leg, 4); o.next(0.04); o.rod([j, end], [1.8, 0.3], X.leg, 4);
    }
  }
  // ITS TRAILING LEGS
  { const s = S[N], b = 1 - P.curl; for (const e of [1, -1]) { const a = fr(s, -3, e * 3, 0), q = add(add(a, s.f, -9), s.l, e * (5 + 2 * Math.sin(P.ph * 6.28))), z = add(add(q, s.f, -11), s.l, e * 2 * b); o.next(0.02); o.rod([a, up(q, 5), [z[0], z[1], 1]], [2, 1.6, 0.3], X.leg, 4); } }
  // ITS PLATES, from the tail forward, each over the one behind it
  for (let i = N; i >= 1; i--) {
    const s = S[i], w = WIDE[i - 1], n = LONG * 0.74, k = i % 2 ? 0 : -0.04;
    o.next(-0.08); o.ball(frame(s, s.o), [0, 0, -1.4], [n * 0.9, w * 0.72, 3.6], X.leg, 6, 4);
    // (a slate: a ridge along its middle, its sides sloping, its hind edge lifted and pale)
    const P3 = (a: number, b: number, c: number): V3 => fr(s, a, b * w, c * 1.25), A = [P3(n, -0.5, 1.6), P3(n, 0, 3.4), P3(n, 0.5, 1.6)], B = [P3(-n * 0.7, -0.72, 2.8), P3(-n * 0.7, 0, 6.2), P3(-n * 0.7, 0.72, 2.8)], C = [P3(-n * 0.72, -1, -1.4), P3(-n * 0.72, 1, -1.4)], D0 = [P3(n * 0.8, -0.86, -1.6), P3(n * 0.8, 0.86, -1.6)];
    o.next(k); o.quad(A[0], A[1], B[1], B[0], X.shell); o.quad(A[1], A[2], B[2], B[1], X.shell); o.quad(D0[0], A[0], B[0], C[0], X.shell); o.quad(A[2], D0[1], C[1], B[2], X.shell);
    const E = [P3(-n * 1.0, -0.76, 2.4), P3(-n * 1.05, 0, 5.8), P3(-n * 1.0, 0.76, 2.4)], G = [P3(-n * 1.12, -1.14, -2), P3(-n * 1.12, 1.14, -2)];
    o.next(k + 0.04); o.quad(B[0], B[1], E[1], E[0], X.lip); o.quad(B[1], B[2], E[2], E[1], X.lip); o.quad(C[0], B[0], E[0], G[0], X.lip); o.quad(B[2], C[1], G[1], E[2], X.lip);
  }
  // ITS HEAD: a broad flat wedge, a brow of two plates; the fangs hung from its cheeks, long, hooked, crossing before it
  const h0 = S[0], G = 1.32, h: Seg = { o: h0.o, f: mul(h0.f, G), l: mul(h0.l, G), u: mul(h0.u, G) }, H = frame(h, h.o);
  o.next(0.02); plate(o, { ...H, o: fr(h, 0, 0, -3) }, [[-5, -5.4], [1, -8.2], [8, -6.4], [12, -2.6], [12, 2.6], [8, 6.4], [1, 8.2], [-5, 5.4]], 5, X.mask, 2.2, X.mask);
  o.next(0.08); plate(o, { ...H, o: fr(h, 0, 0, 1.6) }, [[-6, -4], [-1, -6.4], [6, -4.6], [8, 0], [6, 4.6], [-1, 6.4], [-6, 4]], 1.4, X.mask, 1.6);
  o.next(-0.2); plate(o, { ...H, o: fr(h, 6, 0, -4.4) }, [[0, -4], [6, -2.4], [6, 2.4], [0, 4]], 1.6, X.void);
  for (const e of [1, -1]) {
    const g = P.gape, a = fr(h, 3, e * 7, -2.6), b = fr(h, 10 + 1 * (1 - g), e * (8.6 + 6 * g), -4.4), c = fr(h, 17.5 - 1.6 * g, e * (6.2 + 8 * g), -5.6), d = fr(h, 21 - 3 * g, e * (1.2 + 9 * g), -6.4);
    o.next(0.02); o.rod([a, b], [4.4, 3.8], X.mask, 5); o.next(0.1); o.rod([b, c, d], [3.8, 2.8, 0.3], X.horn, 5);
    // (its feelers, bent back like whips)
    const r = fr(h, 9, e * 3.4, 2.4), q = fr(h, 17, e * 11, 9 + 1.6 * Math.sin(P.ph * 6.28 + e)), z = fr(h, 10, e * 19, 15 + 2 * Math.sin(P.ph * 6.28 + e * 2));
    o.next(0); o.rod([r, q, z], [1.3, 0.95, 0.35], X.mask, 4);
    if (P.eyes > 0.2) { const p = fr(h, 9, e * 4.8, 1.6); o.mark(p, X.eye, P.eyes > 1.2 ? 5 : 3, 2, 2, 2.4); o.shines.push({ p, r: 2.8, color: '#ff4f8a', a: 0.42 * Math.min(1, P.eyes) }); }
  }
  if (P.dust >= 0) puff(o, [P.x + 30, 0, 0], 24, P.dust, 11, 3);
  return o;
}
const idle = (f: number): Pose => { const a = (f / 16) * 6.283; return { ...REST, rear: 1 + 0.05 * Math.sin(a), nod: 5 * Math.sin(a), turn: 9 * Math.sin(a), gape: 0.35 + 0.15 * Math.sin(a * 2), ph: f / 16, wave: 0 }; };
// (ITS RUN: it goes 1.4 tiles a second, half a second a round of its legs; its winding runs down it once a round)
const walk = (f0: number, f = f0 % 8): Pose => ({ ...REST, rear: 0.5, bow: 0.1, run: 1, ph: f / 8, wave: -f / 8, amp: 0.8, gape: 0.4 + 0.1 * Math.sin((f / 8) * 6.283), turn: 5 * Math.sin((f / 8) * 6.283), up: 0.6 });
const R0 = idle(0);
/** (how much of the way back it has gone: act1/crawler.gd retreat_share) */
const share = (u0: number, r = 0.25): number => { const u = clamp(u0); return u < r ? (u * u) / (2 * r * (1 - r)) : u > 1 - r ? 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)) : (u - r / 2) / (1 - r); };
// THE BITE: down and back like a spring, its front thrown high and its fangs wide; the whole third of it comes down over, shut on the 11.4th picture
const STRIKE = [[0, {}], [3, { x: -5, rear: 1.25, bow: -0.5, gape: 0.8, turn: 0 }, 'out'], [8, { x: -13, rear: 1.6, bow: -1.05, nod: 18, gape: 1.25, eyes: 1.5, air: 0 }, 'out'], [9, { x: -14, rear: 1.62, bow: -1.1 }, 'lin'], [10, { x: 2, rear: 1.1, bow: 0.5, nod: 16, gape: 0.7 }, 'in'], [11, { x: 14, rear: 0.62, bow: 0.5, nod: 8, gape: -0.08, low: 0.3 }, 'lin'], [16, { x: 12, gape: 0, bow: 0.45, eyes: 1 }]] as const;
const bite = keyed(R0, [...STRIKE, [20, { rear: 0.7, bow: 0.3, nod: 0, gape: 0.4, low: 0, x: 8 }], [31, { x: 0, rear: 0.9, bow: 0 }], [36, { ...R0 }]]);
const attack = (f: number): Pose => { const t = f / 30, u = share((t - 0.56) / 0.52); return { ...bite(f), run: t > 0.5 && t < 1.1 ? 1.2 : 0, ph: -u * 3 }; };
const attackStay = keyed(R0, [...STRIKE, [22, { rear: 0.8, bow: 0, nod: 0, low: 0, x: 4, gape: 0.7 }], [36, { ...R0 }]]);
// THE LEAP: gathered to a heap, flung over with every leg out, down on him
const SPRING = [[0, {}], [6, { x: -12, rear: 0.7, bow: 0.4, low: 1, amp: 1.9, gape: 0.6 }], [11, { x: -16, rear: 1.4, bow: -0.9, amp: 2.1, gape: 1.2, eyes: 1.5 }, 'out'], [13, { x: -10, up: 6, rear: 1.4 }, 'in'], [16, { x: 6, up: 26, rear: 0.9, bow: -0.5, amp: 0.5, air: 1, gape: 1.3, nod: 0 }, 'lin'], [19, { x: 8, up: 30, rear: 1.2, bow: -0.5, nod: 6, gape: 1.3 }, 'lin'], [20, { x: 11, up: 22, rear: 1.05, bow: -0.1 }, 'lin'], [21, { x: 18, up: 0, rear: 0.62, bow: 0.5, nod: 8, low: 0.4, air: 0, gape: -0.05, dust: 0.05 }, 'lin'], [24, { dust: 0.4 }, 'lin']] as const;
const leap0 = keyed(R0, [...SPRING, [30, { dust: 1, low: 0.4, x: 12, amp: 1.2, gape: 0 }, 'lin'], [36, { x: 8, rear: 0.65, bow: 0.4, dust: -1, low: 0, amp: 1 }], [39, { ...R0, x: 2 }]]);
const leap = (f: number): Pose => { const t = f / 30, u = share((t - 0.82) / 0.44); return { ...leap0(f), run: t > 0.8 && t < 1.27 ? 1.2 : 0, ph: -u * 3 }; };
const climb = keyed(R0, [...SPRING.slice(0, 6), [21, { x: 4, up: 0, rear: 0.5, bow: 0.4, low: 0.9, air: 0, gape: 0.5, dust: 0.05 }, 'lin'], [30, { dust: 1, low: 0, rear: 1.2, nod: 0, x: 2, bow: 0 }, 'out'], [31, { dust: -1 }], [39, { ...R0 }]]);
const reel = keyed(R0, [[0, {}], [1.4, { x: -10, rear: 1.5, bow: -1.4, turn: 46, gape: 1.3, amp: 1.7, eyes: 1.5, nod: 0 }, 'snap'], [5, { x: -11, rear: 1.2, turn: 20, bow: -0.7 }], [12, { ...R0 }]]);
// (it dies as they do: reared, twisted over on its back, wound up tight, its legs folded in)
const die = keyed({ ...R0, over: 0, hop: 0 }, [[0, {}], [3, { x: -10, rear: 1.7, bow: -1.3, turn: 34, gape: 1.4, eyes: 1.6 }, 'snap'], [9, { over: 120, hop: 5, rear: 0.9, bow: 0.4, curl: 0.4, limp: 0.3, eyes: 0.6 }, 'in'], [13, { over: 182, hop: 0, rear: 0.35, bow: 1, curl: 0.85, limp: 0.7, eyes: 0 }, 'in'], [22, { curl: 1, limp: 1, rear: 0.2, turn: 60, gape: 0.1 }], [30, {}]]);
const fly = keyed({ ...R0, over: 0, hop: 0 }, [[0, {}], [2, { x: -8, rear: 1, bow: -1.6, over: 40, hop: 12, amp: 2.2, air: 1, eyes: 1.5, gape: 1.4 }, 'snap'], [7, { over: 178, hop: 14, amp: 2.4, x: -14 }, 'lin'], [10, { hop: 0, over: 186, air: 0.4, rear: 0.1, eyes: 0 }, 'in'], [18, { limp: 1, air: 0, amp: 1.5, curl: 0.25, gape: 0.2 }]]);
const over = (g: (f: number) => Pose) => (f: number): Body => { const q = g(f); return sized(tipped(build(q), q.x, 8, q.over, q.hop), SIZE); };
// (asleep: wound round itself, its head on its back plates; it comes up out of that)
const SLEEP: Pose = { ...REST, curl: 1, rear: 0.2, bow: 0.1, turn: -30, low: 0.4, gape: 0.05, eyes: 0, amp: 0 };
const wake = keyed(SLEEP, [[0, {}], [4, { eyes: 1.4, rear: 0.7, curl: 0.8 }], [9, { curl: 0.2, rear: 1.5, bow: -0.5, gape: 1.1, turn: 14, low: 0 }, 'out'], [12, { ...R0 }]]);
const of = (g: (f: number) => Pose) => (f: number): Body => sized(build(g(f)), SIZE);
export const CRAWLER_POSES = { idle, attack, leap };
export const CRAWLER: Record<string, Clip> = {
  idle: { frames: 16, fps: 10, draw: of(idle), hold: steps([0, 4]) }, walk: { frames: 16, fps: 16, draw: of(walk) },
  attack: { frames: 37, fps: 30, draw: of(attack), hold: steps([0, 4], [8, 1], [12, 4]) }, die: { frames: 31, fps: 30, draw: over(die), hold: steps([0, 3], [14, 8]) },
  reel: { frames: 13, fps: 30, draw: of(reel), hold: steps([0, 1], [2, 3]) }, leap: { frames: 40, fps: 30, draw: of(leap), hold: steps([0, 4], [12, 2], [20, 1], [22, 4]) },
  climb: { frames: 40, fps: 30, draw: of(climb), hold: steps([0, 4], [12, 2], [20, 1], [22, 8]) }, attackStay: { frames: 37, fps: 30, draw: of(attackStay), hold: steps([0, 4], [8, 1], [12, 8]) },
  doze: { frames: 1, fps: 1, draw: () => sized(build(SLEEP), SIZE) }, wake: { frames: 13, fps: 30, draw: of(wake), hold: steps([0, 4]) }, fly: { frames: 22, fps: 30, draw: over(fly), hold: settled(14, 21, [0, 3], [10, 4]) },
};
