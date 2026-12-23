// THE DUST DEVIL PAINTED AGAIN (floor 8; behind MOUNTAIN_SMALL_ANEW, off). WHAT IT IS stays (devil2_art.ts, devil2_moves.ts; his brief of
// 15 Oct): a waist-high whirl of red sand with a cult bell at its heart, burning pink; no face; struck, it stutters; the wind dies, the bell
// drops, rings once and goes out. Its twister (list `attack`): spun up, burst in two pictures at 26 thirtieths taller than the knight,
// throwing lightning at the game's own places and moments (TW_BOLTS, as in devil.gd), falling back from 4.4 s.
// WHAT WAS WRONG: a red smudge of streaks; the bell could not be seen. NOW: SHEETS of sand, broad, torn at their edges, wound round a dark
// hollow; wherever the bell hangs the sheet before it is torn open. PAINTED A SECOND TIME (23 Dec): the first, red and all streamers, was scribbles
// in a crowd; a bare funnel was a goblet: so its top is a spiral with a small dark eye; sand, not red; the bell the only gold; no pink within it.
// A wind is the same from every side: only its weave, which leans, is painted from eight (`one`: the rest from one).
import { TW_BOLTS } from './action_f6_canyon';
import { Body, TILE, X, add, clamp, cross, hash, keyed, lerp, mul, norm, ofFloor, smooth } from './mountain_solid';
import type { Clip, M, Pose, V3 } from './mountain_solid';

const TAU = Math.PI * 2, H = Math.SQRT1_2;
const REST: Pose = { high: 43, foot: 2, top: 15.5, n: 4, turns: 1.5, band: 0.2, spin: 0, lean: 0, sway: 4, wob: 0, bell: 25.5, tilt: 0, tiltd: 0, glow: 0.8, torn: 0.02, fall: 0, flat: 0, bx: 0, skirt: 1, heap: 0, ring: 0, grains: 26, lit: 1 };
function build(P: Pose, v: number, f: number, t = -1): Body {
  const o = new Body(), W = (a: number, b: number, u: number): V3 => ofFloor(a, b, u, v);
  // (its line: swaying, and leant back as it travels)
  const mid = (u: number): readonly [number, number] => { const k = clamp(u / P.high); return [Math.sin(P.wob + k * 3) * P.sway * k + P.flat * 16 * k * k, Math.cos(P.wob * 1 + k * 3) * P.sway * 0.6 * k]; };
  const lean = (p: V3, u: number): V3 => add(p, [-P.lean * (u / P.high) ** 1.5, 0, 0]);
  const rad = (u: number): number => { const k = clamp(u / P.high, 0, 1.2); return lerp(P.foot, P.top, P.high > 60 ? k ** 1.2 : k ** 1.35) * (1 + 0.05 * Math.sin(k * 9 + P.spin * TAU)); };
  const n = Math.round(P.n), NT = P.high > 60 ? 48 : 34, NB = 4, B = P.bell;
  if (P.fall < 0.97) for (let s = 0; s < n; s++) {
    const pt = (i: number, j: number): V3 & { a?: number } => {
      const k = i / NT, u0 = k * P.high * (1 - P.band * 0.5) + P.band * P.high * (j / NB) * Math.sin(Math.PI * clamp(k * 0.94 + 0.05)) ** 0.6, u = u0 * (1 - P.fall * 0.9), a = (s / n + P.spin + k * P.turns) * TAU + 0.12 * j;
      // (each sheet its own way out, its upper edge thrown wider)
      const r = rad(u0) * (0.86 + 0.13 * s / n + 0.09 * j) * (1 + P.fall * 0.9 * (1 - k)), [mx, my] = mid(u0);
      return lean(W(mx + Math.cos(a) * r, my + Math.sin(a) * r, Math.max(0.3, u)), u0);
    };
    for (let i = 0; i < NT; i++) for (let j = 0; j < NB; j++) {
      const k = i / NT, a = (s / n + P.spin + k * P.turns) * TAU + 0.12 * j, near = Math.sin(a) > -0.05, u = k * P.high * (1 - P.band * 0.5) + (P.band * P.high * (j + 0.5)) / NB;
      // (torn at its edges, and where it is struck or dying; open before the bell)
      const edge = j === 0 || j === NB - 1 ? 0.12 : 0.01;
      if (hash(i, j + s * 7, 31) < edge + P.torn + P.fall * 0.5) continue;
      const da = Math.cos(a) * rad(u), du = u - B;
      if (near && P.fall < 0.2 && Math.abs(da) < 7.8 && du > -8 && du < 7.4 + 1.6 * hash(i, j, 5) && Math.sin(a) > 0.2) continue;
      o.s = 1 + s * 50 + (near ? 0 : 25); o.k = (near ? (j === 1 ? 0.06 : 0.24) : j === 1 ? -0.14 : 0) + (j === NB - 1 ? 0.12 : 0);
      o.quad(pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j), near ? X.sand : X.sandin);
    }
  }
  // THE DARK of its hollow: the far wall of the wind, its top torn
  if (P.fall < 0.3 && P.torn < 0.6) for (let i = 0; i < (P.high > 60 ? 7 : 7); i++) for (let j = 0; j < 20; j++) {
    const q = (i1: number, j1: number): V3 => { const u = P.high > 60 ? P.high * (0.08 + 0.115 * i1) : B - 11 + ((P.high - B + 11) / 8) * i1, a = clamp(Math.PI * (1.02 + (0.96 * j1) / 20) + 0.075 * i1 * (P.high > 60 ? 1 : 0.6), 0, Math.PI * 1.99), [mx, my] = mid(u), r1 = rad(Math.max(0, u)) * 0.8; return lean(W(mx + Math.cos(a) * r1, my + Math.sin(a) * r1, u), u); };
    if (i > 6 && hash(Math.floor(j / 3 + P.spin * 9), i > 7 ? 1 : 0, 61) < (i - 5) * 0.24) continue;
    o.s = 900; o.k = -0.24 + 0.02 * i + (((j / 20 + i * 0.19 + P.spin * 2) % 1) < 0.42 ? 0.24 : -0.08); o.quad(q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), (P.high > 60 ? i > 1 && i < 4 : i > 0 && i < 4) && j > 5 && j < 14 ? X.void : X.sandin);
  }
  // ITS TOP, seen from above: a spiral of sand running in to a small dark eye, no bowl one could look into
  if (P.fall < 0.4) for (let i = 0; i < 7; i++) for (let j = 0; j < 28; j++) {
    const q = (i1: number, j1: number): V3 => { const f1 = i1 / 7, a = (j1 / 28) * TAU + P.spin * TAU, r = rad(P.high) * (0.13 + 0.95 * f1), [mx, my] = mid(P.high), wave = 1 + 0.1 * Math.sin(a * 3 + 1) * f1; return lean(W(mx + Math.cos(a) * r * wave, my + Math.sin(a) * r * wave, P.high * (0.98 - 0.17 * (1 - f1) ** 1.4) + 1.2 * Math.sin(a * 2)), P.high); };
    const arm = (((j / 28) * 3 - (i / 7) * 1.5) % 1 + 1) % 1;
    if (i === 6 && (arm > 0.42 || hash(j, 3, 81) < P.torn)) continue;
    o.s = 600; o.k = (arm < 0.36 ? 0 : arm < 0.7 ? -0.12 : -0.3) - 0.1 * (1 - i / 6); o.quad(q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), arm < 0.36 ? X.sand : X.sandin);
    if (i === 0) { o.k = 0; const [mx, my] = mid(P.high); o.tri(q(0, j), q(0, j + 1), lean(W(mx, my, P.high * 0.76), P.high), X.void); }
  }
  // (it is dust, not a vessel: its rim crumbles into the air, its foot into the floor)
  if (P.fall < 0.4) o.melt = (p, m) => (m === X.sand || m === X.sandin || m === X.stream ? clamp((p[2] / P.high - 0.93) * 2, 0, 0.3) + clamp((0.16 - p[2] / P.high) * 2.4, 0, 0.3) : 0);
  // STREAMERS: tongues of sand flung off it, along the way it turns, the longest at its top; no rim is whole
  if (P.fall < 0.4) for (let i = 0; i < 3; i++) {
    const k = 0.92 + 0.04 * i, u = k * P.high, a = (i / 3 + 0.12 * hash(i, 52) + P.spin * 1.0) * TAU, r = rad(u), [mx, my] = mid(u), big = P.high > 60 ? 2 : 1, l = (7 + 8 * hash(i, 53)) * k * big, near = Math.sin(a) > 0;
    const q = (d: number, r1: number, z: number): V3 => lean(W(mx + Math.cos(a + d) * r1, my + Math.sin(a + d) * r1, u + z), u), w = 2.4 * big, d1 = l / r;
    o.s = 700 + i; o.k = near ? 0.14 : 0; const m = X.stream;
    o.quad(q(0, r, -w), q(0, r, w), q(d1 * 0.5, r * 1.1 + l * 0.1, w * 1.1 + l * 0.02), q(d1 * 0.5, r * 1.1 + l * 0.1, -w * 0.7 + l * 0.02), m); o.tri(q(d1 * 0.5, r * 1.1 + l * 0.1, -w * 0.7 + l * 0.02), q(d1 * 0.5, r * 1.1 + l * 0.1, w * 1.1 + l * 0.02), q(d1, r * 1.25 + l * 0.38, l * 0.06), m);
  }
  // THE BELL: a cast bell with a crown, a waist and a wide lip, its clapper; hung from nothing, swinging
  {
    const [mx, my] = mid(B), c = lean(W(mx + P.bx, my + 1, B), B), T = (P.tilt * Math.PI) / 180, up = norm(W(Math.sin(T), Math.sin((P.tiltd * Math.PI) / 180) * 0.8 - 0.05, Math.cos(T))), x = norm(cross(W(0, 1, 0), up)), y = cross(up, x), F = { o: c, x, y, z: up };
    o.s = 1000; o.k = 0;
    o.shell(F, [[-6, 6.6, 6.6], [-5, 6, 6], [-3, 4.7, 4.7], [0.6, 3.9, 3.9], [3, 3.3, 3.3], [4.4, 1.8, 1.8], [4.8, 0.1, 0.1]], X.bronze, 0, 12);
    o.next(-0.2); o.shell(F, [[-4.4, 5.72, 5.72], [-3.4, 5.1, 5.1]], X.bronze, 0, 12);
    o.next(0.05); o.rod([add(c, up, 4.6), add(add(c, up, 6.4), x, 1.4), add(add(c, up, 7.6), x, 0), add(add(c, up, 6.4), x, -1.4), add(c, up, 4.6)], [0.9, 0.8, 0.8, 0.8, 0.9], X.bronze, 5);
    if (P.lit > 0) { o.next(); o.shell(F, [[-5.9, 5.8, 5.8], [-3.4, 0.1, 0.1]], X.void, 0, 9); }
    const cl = add(add(c, up, -6.8), x, Math.sin(P.wob * 2) * 2.4); o.next(-0.1); o.ball({ ...F, o: cl }, [0, 0, 0], [1.7, 1.7, 1.8], X.iron, 6, 4);
    if (P.glow > 0.05) { o.shines.push({ p: add(c, up, -5), r: 6 + 3 * P.glow, color: '#ff4f8a', a: clamp(0.12 * P.glow), always: true }); }
    // (it rings: broken arcs of dust thrown off along the floor)
    if (P.ring > 0 && P.ring < 1) for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, r = 6 + 22 * P.ring; if (hash(i, 77) < 0.25 + P.ring * 0.6) continue; const q = W(mx + P.bx + Math.cos(a) * r, my + Math.sin(a) * r, 0.5); o.mark(q, X.grain, 5 - Math.floor(P.ring * 3), 2, 1, 99); }
  }
  // ITS SKIRT: sand dragged in along the floor, a few long low curls that wind in to its foot, no two alike
  if (P.skirt > 0) for (let i = 0; i < 4; i++) {
    const a0 = (i / 4 + 0.09 * hash(i, 2) + P.spin * 0.8) * TAU, long = 1 + 1.3 * hash(i, 6), R0 = (P.foot + 7 + 9 * hash(i, 3)) * (P.high > 60 ? 1.6 : 1) * P.skirt, tall = 1.6 + 2.6 * hash(i, 5);
    const q = (k: number, up: number): V3 => { const a = a0 + k * long, r = lerp(R0, P.foot + 2, k ** 1.4), z = Math.sin(Math.PI * k) ** 0.7; return W(Math.cos(a) * (r - up * 1.8 * z), Math.sin(a) * (r - up * 1.8 * z), 0.2 + up * tall * z); };
    for (let j = 0; j < 7; j++) { if (hash(i, j, 21) < 0.16) continue; o.s = 1100 + i; o.k = -0.2 + 0.14 * hash(i, j, 4); o.quad(q(j / 7, 0), q((j + 1) / 7, 0), q((j + 1) / 7, 1), q(j / 7, 1), X.sand); }
  }
  // THE HEAP it leaves
  if (P.heap > 0) { const rr = (z: number, r: number): V3[] => Array.from({ length: 13 }, (_, j) => { const a = (j / 13) * TAU, q = r * (0.86 + 0.26 * hash(j, 8)); return W(Math.cos(a) * q * 1.1, Math.sin(a) * q, z * (0.7 + 0.6 * hash(j, Math.round(r), 3))); }); o.s = 1200; o.k = -0.05; o.loft([rr(0, 13 * P.heap + 1), rr(1.8 * P.heap, 9 * P.heap + 1), rr(4.2 * P.heap, 4.4 * P.heap), rr(5.2 * P.heap, 1)], () => X.sand); }
  // GRAINS and pebbles flung out of it
  for (let i = 0; i < P.grains; i++) {
    const big = P.high > 60, k = (hash(i, 41) + P.spin * 0.7) % 1, u = 2 + k * P.high * 1.06, a = (hash(i, 42) + P.spin * 1.15) * TAU, r = rad(u) * (1.12 + 0.5 * hash(i, 43)), [mx, my] = mid(u), q = lean(W(mx + Math.cos(a) * r, my + Math.sin(a) * r, u * (1 - P.fall)), u);
    o.mark(q, X.grain, i % 4 === 0 ? 5 : i % 4 === 1 ? 1 : 3, big && i % 5 === 0 ? 2 : 1, 1, 99);
  }
  // THE LIGHTNING, where and when the game has it: a crackle on the floor first, then the bolt out of its side
  if (t >= 0) TW_BOLTS.forEach((b, i) => {
    const dt = t - b.t, X0 = Math.cos(b.a) * b.d, Y0 = Math.sin(b.a) * b.d, ax = (X0 - Y0) * H * TILE, ay = (X0 + Y0) * H * TILE;
    if (dt > -0.3 && dt < 0) for (let j = 0; j < 9; j++) { const a = hash(j, Math.floor(t * 15), 9) * TAU, r = (12 - 26 * dt) * hash(j, Math.floor(t * 15), 8) * 0.8; o.mark(W(ax + Math.cos(a) * r, ay + Math.sin(a) * r, 0.5 + 4 * hash(j, 3, i)), X.bolt, 2 + (j % 3), j % 3 ? 1 : 2, 1, 99); }
    if (dt >= -0.001 && dt < 0.15) {
      const u0 = P.high * (0.5 + 0.2 * hash(i, 5)), al = Math.atan2(ay, ax), r0 = rad(u0) * 0.9, N = 9, seed = Math.floor(dt * 15 + 0.01) + i * 9, th = dt < 0.07 ? 1.7 : 0.9;
      const pts = Array.from({ length: N + 1 }, (_, j): V3 => { const k = j / N, w = j === 0 || j === N ? 0 : 9; return W(lerp(Math.cos(al) * r0, ax, k ** 1.3) + (hash(j, seed, 1) - 0.5) * w * 1.6, lerp(Math.sin(al) * r0, ay, k ** 1.3) + (hash(j, seed, 2) - 0.5) * w, lerp(u0, 0.4, k) + (hash(j, seed, 3) - 0.5) * w); });
      o.s = 1300 + i; for (let j = 0; j < N; j++) { o.k = 0.1 - 0.1 * (j % 2); o.rod([pts[j], pts[j + 1]], [th, th * 0.9], X.bolt, 4); }
      for (const j of [3, 6]) { o.k = -0.25; o.rod([pts[j], add(add(pts[j], W((hash(j, seed, 6) - 0.5) * 26, (hash(j, seed, 7) - 0.5) * 16, -9)), [0, 0, 0])], [0.8, 0.3], X.bolt, 4); }
      for (let j = 0; j < 14; j++) { const a = hash(j, i, 11) * TAU, r = 3 + 13 * hash(j, i, 12) * (dt < 0.07 ? 0.6 : 1); o.mark(W(ax + Math.cos(a) * r, ay + Math.sin(a) * r, 0.5 + 7 * hash(j, i, 13) * (dt < 0.07 ? 1 : 0.5)), X.bolt, 3 + (j % 3), 1, 1, 99); }
      o.shines.push({ p: W(ax, ay, 4), r: 22, color: '#c060ff', a: 0.4, always: true });
    }
  });
  if (P.lit <= 0) o.rimless = true;
  return o;
}
const M0: M = X.sand; void M0;
const idle = (f: number): Pose => { const k = f / 24; return { ...REST, spin: 2 * k, wob: TAU * k, tilt: 26 * Math.sin(TAU * 2 * k), tiltd: 14 * Math.cos(TAU * 2 * k), glow: 0.8 + 0.25 * Math.cos(TAU * 2 * k) }; };
const weave = (f: number): Pose => { const k = f / 16; return { ...REST, high: 44, spin: 2 * k, wob: TAU * k, lean: 9 + 2 * Math.sin(TAU * k), tilt: 34 * Math.sin(TAU * 2 * k), tiltd: 10, glow: 0.95, skirt: 1.12, grains: 20 }; };
/** (how far it has turned by picture `f` of its twister, its turning now fast, now faster) */
const spun = (f: number): number => { let s = 0; for (let i = 0; i < f; i++) { const t = i / 30; s += (t < 0.8 ? 1.3 + 2.4 * smooth(t / 0.8) : t < 4.4 ? 2 : lerp(2, 1.33, (t - 4.4) / 0.6)) / 30; } return s; };
const grow = keyed(REST, [
  [0, {}], [10, { high: 36, top: 17, foot: 4, glow: 1.4, bell: 20, skirt: 1.5 }, 'out'], [23, { high: 58, top: 9, foot: 2.5, glow: 2, torn: 0.02, bell: 30, skirt: 1.8, sway: 0.8 }], [24, {}],
  [26, { high: 108, foot: 7, top: 35, n: 5, turns: 1.3, band: 0.17, bell: 40, sway: 5, glow: 1.6, torn: 0.08, skirt: 1.5, grains: 46 }, 'lin'], [29, { high: 100, top: 38 }, 'out'], [40, { high: 104, top: 34 }], [131, { sway: 7 }], [142, { high: 59, top: 24, bell: 30, torn: 0.25, glow: 1, skirt: 2 }, 'in'], [150, { ...REST, spin: 0, wob: 0 }], [157, {}],
]);
const twister = (f: number): Body => { const t = f / 30, q = grow(f); return build({ ...q, spin: spun(f), wob: t * 3.2 * (f > 26 && f < 150 ? 1 : 0.6), tilt: 40 * Math.sin(t * 9), tiltd: 25 * Math.cos(t * 7) }, 0, f, t); };
const reel = (f: number): Pose => { const k = 1 - smooth(f / 15), st = f % 4 < 2; return { ...REST, spin: f < 4 ? 0 : (f - 4) * 0.045, torn: 0.1 + 0.5 * k, top: 14 + 9 * k, high: 43 - 7 * k, tilt: 85 * k * (st ? 1 : -0.6), bx: 4 * k * (st ? 1 : -1), glow: st && f < 9 ? 0.15 : 1.1, sway: 4.2 + 4 * k, wob: f * 0.5, grains: 34 }; };
const fell = keyed({ ...REST, spin: 0, wob: 0 }, [[0, {}], [2, { torn: 0.3, top: 18, high: 46, glow: 1.6, tilt: 50, spin: 0.18 }, 'out'], [6, { torn: 0.12, spin: 0.4, high: 42, top: 12, tilt: 10, glow: 1 }], [15, { fall: 0.75, spin: 0.75, torn: 0.35, bell: 8.5, tilt: 62, heap: 0.75, skirt: 1.5 }, 'in'], [17, { fall: 1, bell: 9.5, tilt: 78, heap: 1, glow: 1.9, ring: 0.02, skirt: 0.5 }], [18.5, { bell: 12, tilt: 96, bx: 3 }, 'out'], [21, { bell: 7.6, tilt: 104, bx: 5, ring: 0.45, skirt: 0 }, 'in'], [28, { ring: 1.01, glow: 0.7 }], [33, { glow: 0, lit: 0, grains: 0 }], [43, {}]]);
const asleep = (f: number): Pose => { const k = f / 8; return { ...REST, fall: 1, heap: 0.85, bell: 6.6, tilt: 66, bx: 2, glow: 0.35 + 0.15 * Math.sin(TAU * k), spin: k, skirt: 1.3, grains: 5, ring: 0 }; };
const wake = keyed({ ...asleep(0), spin: 0 }, [[0, {}], [5, { spin: 0.4, bell: 9, tilt: 20, skirt: 2, glow: 1.2, fall: 0.9 }], [12, { spin: 1.2, fall: 0.05, bell: 25, tilt: -30, heap: 0, high: 47, top: 16, skirt: 1.6, grains: 30, torn: 0.2, bx: 0 }, 'in'], [18, { ...REST, spin: 2, wob: 0 }]]);
const down = keyed({ ...REST, spin: 0, wob: 0 }, [[0, {}], [3, { flat: 1, high: 26, torn: 0.4, tilt: 80, bell: 13, spin: 0.2, top: 19 }, 'out'], [8, { fall: 0.85, flat: 0.6, bell: 7.4, tilt: 100, bx: 5, heap: 0.5, spin: 0.5, glow: 0.3 }, 'in'], [16, { spin: 0.9, skirt: 1.8 }], [24, { fall: 0, flat: 0, high: 46, bell: 24, tilt: -30, bx: 0, heap: 0, torn: 0.2, spin: 2, glow: 1.2, top: 16 }], [30, { ...REST, spin: 3, wob: 0 }]]);
const one = (g: (f: number) => Pose) => (f: number): Body => build(g(f), 0, f);
export const DEVIL: Record<string, Clip> = {
  idle: { frames: 24, fps: 16, draw: one(idle), one: true }, walk: { frames: 16, fps: 16, draw: (f, v) => build(weave(f), v, f) },
  attack: { frames: 157, fps: 30, draw: twister, one: true, hold: (f) => (f >= 24 && f < 27 ? 1 : 2) }, die: { frames: 43, fps: 30, draw: one(fell), one: true, hold: (f) => (f < 32 ? 1 : 2) }, reel: { frames: 15, fps: 30, draw: one(reel), one: true },
  sleep: { frames: 8, fps: 8, draw: one(asleep), one: true }, wake: { frames: 19, fps: 30, draw: one(wake), one: true }, down: { frames: 31, fps: 30, draw: one(down), one: true },
};
