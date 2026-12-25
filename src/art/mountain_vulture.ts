// THE VULTURE PAINTED AGAIN (floor 7; behind MOUNTAIN_SMALL_ANEW, off). WHAT IT IS stays (ledge_vultures.ts, his brief of 14 Oct): about the
// hero's height, a bald head and a hooked beak, the cult's broken chain on its left leg, circling, then a sudden dive (its warning held from
// 0.25 s, the stoop from 0.5 s, its talons at 0.7 s 0.77 tiles before it); knocked from the air it lands on its back. Never cute, never proud.
// WHAT WAS WRONG: a black lump on a man's bones. NOW A BIRD: a heavy body slung forward between high shoulders, the bare raw neck sunk in a
// pale ragged ruff, the beak as long as the skull; its wings are a TORN COAT: long separate feathers, some broken, some gone, thrown open.
import { WORLD, along, turned } from './dead_solid';
import { Body, TILE, X, add, clamp, cross, hash, keyed, lerp, mix3, mul, norm, sub } from './mountain_solid';
import type { Clip, Fr, M, Pose, V3 } from './mountain_solid';

/** open 0 folded, 1 spread; lift its wings' angle up; sweep back (its tips drawn behind); bend its elbow's fold; fan its tail. */
const REST: Pose = { x: 0, z: 27, pitch: 38, roll: 0, yaw: 0, open: 0, lift: 8, sweep: 0, bend: 0, twistw: 0, neck: 0, nlen: 1, head: 0, turn: 0, gape: 0, tuck: 0, reach: 0, fan: 0.2, tail: 0, chain: 0, eyes: 1, ruff: 0, spreadL: 1 };
function build(P: Pose, f = 0): Body {
  const o = new Body(), B = turned(WORLD, [P.x, 0, P.z], P.pitch, P.roll, P.yaw), at = (p: V3): V3 => add(add(add(B.o, B.x, p[0]), B.y, p[1]), B.z, p[2]);
  // (its own ways: x along the body to the breast, when upright leaning; so `pitch` 0 lies level)
  const L = { ...B, x: norm(add(mul(B.x, 0.78), B.z, 0.62)), z: norm(add(mul(B.z, 0.78), B.x, -0.62)) } as Fr, la = (p: V3): V3 => add(add(add(B.o, L.x, p[0]), L.y, p[1]), L.z, p[2]);
  void at;
  const ring = (x: number, z: number, w: number, h: number, n = 10): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2; return la([x, Math.cos(a) * w, z + Math.sin(a) * h]); });
  // ITS BODY: deep breast, narrow behind
  o.next(-0.02);
  o.loft([ring(-15, 0.5, 2.2, 2), ring(-9, 0, 6, 5.4), ring(-1, -0.6, 8.6, 8), ring(6, -0.4, 8.2, 7.8), ring(11.5, 1, 5, 5)], (_, j) => (j > 4 ? X.quill : X.plume));
  // (feathers laid over breast and back, in rows, each its own edge)
  for (let r = 0; r < 4; r++) for (let j = 0; j < 9; j++) {
    const a = ((j + (r % 2) * 0.5) / 9) * Math.PI * 2, x = 8 - r * 5.4, w = [8, 9, 8, 5.6][r], h = [7.6, 8.4, 7, 4.6][r], d: V3 = add(mul(L.y, Math.cos(a)), L.z, Math.sin(a)), c = add(la([x, 0, -0.4]), add(mul(L.y, Math.cos(a) * w), L.z, Math.sin(a) * h));
    o.next((hash(r, j, 2) - 0.5) * 0.16); o.blade(c, add(add(c, L.x, -6.6 - 2 * hash(r, j, 3)), d, 0.7), add(mul(L.y, -Math.sin(a)), L.z, Math.cos(a)), 6, Math.sin(a) < -0.2 ? X.quill : X.plume, hash(r, j, 4) > 0.8);
  }
  // ITS TAIL, a wedge of blades
  for (let i = 0; i < 7; i++) { const a = ((i - 3) * (5 + 13 * P.fan) * Math.PI) / 180, d = norm(add(add(mul(L.x, -Math.cos(a)), L.y, Math.sin(a)), L.z, -0.12 - P.tail)); if (i === 4) continue; const r = la([-12.5, (i - 3) * 0.8, 0.6]); o.next(-0.05 + 0.05 * (i % 2)); o.blade(r, add(r, d, 14 + 2 * (3 - Math.abs(i - 3)) - 5 * +(i === 1)), norm(cross(d, L.z)), 4.6, X.quill, i === 1); }
  // ITS WINGS
  for (const y of [1, -1]) {
    const op = clamp(P.open * (y > 0 ? 1 : P.spreadL)), up = (P.lift * Math.PI) / 180, sw = (P.sweep * Math.PI) / 180, fold = 1 - op;
    // (out along the arm; folded: elbow back and up, wrist forward, hand back along its flank)
    const dir = (o1: number, u1: number, b1: number): V3 => norm(add(add(mul(L.y, y * o1), L.z, u1), L.x, b1));
    const S0 = la([6.6, y * 6.8, 4]);
    const e0 = dir(0.42, 0.42, -0.95), e1 = dir(Math.cos(up) * 0.95, Math.sin(up), -0.22 - Math.sin(sw) * 0.8), El = add(S0, norm(mix3(e0, e1, op)), lerp(9, 11.5, op));
    const w0 = dir(0.5, -0.12, 0.92), w1 = dir(Math.cos(up * 0.9 - P.bend * 0.012), Math.sin(up * 0.9 - P.bend * 0.012), 0.34 - Math.sin(sw) * 1.1), Wr = add(El, norm(mix3(w0, w1, op)), lerp(9, 12.5, op));
    const h0 = dir(0.12, -0.75, -0.72), h1 = dir(Math.cos(up * 0.75 - P.bend * 0.02), Math.sin(up * 0.75 - P.bend * 0.02), -0.12 - Math.sin(sw) * 1.5), Ha = add(Wr, norm(mix3(h0, h1, op)), lerp(8, 9, op));
    const back = norm(add(mul(L.x, -1), L.z, -0.18 * op)), hand = norm(sub(Ha, Wr)), flat = norm(cross(hand, back), L.z);
    // (the hand's long feathers, fingers with gaps between; one broken, one gone)
    for (let i = 0; i < 7; i++) {
      if (i === (y > 0 ? 4 : 2)) continue;
      const k = i / 6, r = mix3(Ha, Wr, k * 0.95), d = norm(add(mul(hand, lerp(1, 0.08, k ** 0.8)), back, lerp(0.16, 1, k) + fold * 0.6)), l = lerp(20, 18, k) - 4 * +(i === 0) - 7 * +(i === (y > 0 ? 1 : 5)) + 2 * hash(i, y);
      const m: M = y < 0 && i === 3 ? X.feather : X.quill, tip = add(add(r, d, l * lerp(0.84, 1, op)), flat, -1.6 * op * k + 1.2 * op * (1 - k));
      o.next(-0.03 + 0.09 * (i % 2)); o.blade(r, tip, norm(cross(d, flat)), lerp(3.4, 4.6, k), m, i === (y > 0 ? 1 : 5));
    }
    // (the arm's)
    for (let i = 0; i < 7; i++) {
      const k = i / 6, r = mix3(Wr, k < 0.6 ? El : S0, k < 0.6 ? k / 0.6 : (k - 0.6) / 0.6), q = k < 0.6 ? r : mix3(El, S0, (k - 0.6) / 0.5), d = norm(add(mul(back, 1), hand, 0.12 * (1 - k)));
      o.next(-0.02 + 0.08 * (i % 2)); o.blade(q, add(add(q, d, 15.5 - 3 * k + 3 * (hash(i, y, 5) - 0.5)), L.z, -1.2 * k), norm(cross(d, flat)), 5.8, X.quill, hash(i, y, 6) > 0.7);
    }
    // (over them two rows of short ones, dusty brown, light on their edges)
    for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
      const k = i / 8, q = k < 0.36 ? mix3(Ha, Wr, k / 0.36) : k < 0.72 ? mix3(Wr, El, (k - 0.36) / 0.36) : mix3(El, S0, (k - 0.72) / 0.28), d = norm(add(mul(back, 1), hand, 0.3 * (1 - k)));
      const s = add(add(q, flat, 0.9 + 0.7 * row), d, row ? -1 : 1.4); o.next(0.02 + 0.12 * (hash(i, row, 7 + y) - 0.4)); o.blade(s, add(s, d, row ? 6 : 9.4), norm(cross(d, flat)), 5.4, X.plume, hash(i, row, 8) > 0.82);
      if (op > 0.4) { const u = add(add(q, flat, -0.9), d, 0.6); o.next(-0.05); o.blade(u, add(u, d, 8), norm(cross(d, flat)), 5, X.quill); }
    }
    o.next(0.04); o.rod([S0, El, Wr, Ha], [3.8, 2.7, 2.2, 1], X.plume, 6);
  }
  // ITS LEGS: feathered trousers, bare scaled shanks, great feet
  for (const y of [1, -1]) {
    const hip = la([-4.6, y * 4.6, -4.6]), tk = P.tuck, rc = P.reach;
    const fo: V3 = [lerp(P.x + 2.4 * y + 1, 0, 0), y * 5.6, 0];
    const F0: V3 = tk > 0 || rc > 0 ? mix3(fo, add(add(add(hip, L.x, lerp(-9, 13, rc)), L.z, lerp(-4.6, -13, rc)), L.y, -y * 0.6), clamp(tk + rc)) : fo;
    const kn = add(add(mix3(hip, F0, 0.44), [1, 0, 0], 2.6 * (1 - tk) + 1), L.y, y * 0.8);
    o.next(-0.02); o.rod([add(hip, L.z, 3), mix3(hip, kn, 0.6), kn], [5, 4.4, 2.4], X.plume, 7);
    for (let i = 0; i < 4; i++) { const a = i * 1.6, r = add(mix3(hip, kn, 0.55), add(mul(L.y, Math.cos(a) * 3.6), [1, 0, 0], Math.sin(a) * 3.4)); o.next(0.06 * (i % 2)); o.blade(r, add(r, norm(sub(kn, hip)), 8), add(mul(L.y, -Math.sin(a)), [1, 0, 0], Math.cos(a)), 4.4, X.plume); }
    o.next(); o.rod([kn, add(F0, [0, 0, 1.4])], [1.5, 1.35], X.claw, 5);
    const air = clamp(tk + rc), fw: V3 = air > 0.3 ? norm(add(mul(L.x, lerp(-0.5, 0.9, rc)), L.z, lerp(-0.9, -0.55, rc))) : [1, 0, 0], sd: V3 = [0, 1, 0], dn = norm(cross(fw, sd), [0, 0, 1]), grip = air * (1 - rc);
    for (const [a, l] of [[-0.55, 5.6], [0, 6.6], [0.55, 5.6], [Math.PI, 3.8]] as const) {
      const d = norm(add(mul(fw, Math.cos(a)), sd, Math.sin(a))), p0 = add(F0, [0, 0, 1.4]), p1 = add(add(p0, d, l * 0.6), dn, air > 0.3 ? 0.8 : 0), p2 = add(add(p0, d, l), dn, air > 0.3 ? -l * 0.4 * grip : -1.1);
      o.next(0.03); o.rod([p0, p1, p2], [1.25, 1.15, 0.8], X.claw, 4); o.next(); o.rod([p2, add(add(p2, d, 2.6), dn, air > 0.3 ? -2.4 : -0.3)], [0.8, 0.15], X.iron, 4);
    }
    // (the cult's broken chain on its left leg, dragging or streaming)
    if (y > 0) {
      const sh = add(F0, [0, 0, 4.4]); o.next(); o.shell(along(sh, sub(kn, F0), [1, 0, 0]), [[-1.4, 2.3, 2.3], [0, 2.7, 2.7], [1.4, 2.3, 2.3]], X.iron, 0, 7);
      let p = add(sh, [0, 0, -0.6]), v: V3 = air > 0.3 ? norm([-0.75, 0.1, -0.7 + 0.35 * Math.sin(P.chain)]) : [-0.6, 0.55, -1];
      for (let i = 0; i < 5; i++) { const n = add(p, v, 3); const q: V3 = [n[0], n[1], Math.max(0.7, n[2])]; o.next(i % 2 ? 0.1 : -0.06); o.rod([p, q], [i % 2 ? 1.35 : 0.75, i % 2 ? 1.35 : 0.75], X.iron, 4); p = q; v = air > 0.3 ? norm(add(v, [-0.25, 0.1 * Math.cos(P.chain + i), 0.14 * Math.sin(P.chain + i * 1.4)])) : [-0.9, 0.35, -0.5]; }
    }
  }
  // ITS RUFF: pale, ragged, standing round the root of its neck
  const nb = la([10.6, 0, 3.4]);
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2, d = add(mul(L.y, Math.cos(a)), norm(add(L.z, L.x, -0.2)), Math.sin(a)), r = add(nb, d, 3.6); o.next(Math.sin(a) > 0 ? 0.08 : -0.06); o.blade(r, add(add(r, d, 4.4 + 1.8 * hash(i, 3) + P.ruff * 2), L.x, -1.4 + 2.6 * +(i % 2) + P.ruff), add(mul(L.y, -Math.sin(a)), L.z, Math.cos(a)), 4.2, X.ruff); }
  // ITS NECK, bare, crooked: up out of the ruff, over, and the head hung from it
  {
    const na = (P.neck * Math.PI) / 180, l = P.nlen, up: V3 = [0, 0, 1], fw = norm([B.x[0], B.x[1], 0]), wy = (u: number, f0: number): V3 => norm(add(mul(fw, f0), up, u));
    const flying = clamp(P.tuck + P.reach), p0 = nb, a0 = mix3(wy(0.8, 0.55), norm(add(L.x, up, 0.1)), flying), p1 = add(p0, norm(a0), 5.4 * l), a1 = mix3(wy(0.75, 0.85), norm(add(L.x, up, 0.25)), flying), p2 = add(p1, norm(add(a1, up, Math.sin(na))), 5.6 * l), p3 = add(p2, norm(add(mix3(wy(-0.05, 1), L.x, flying), up, Math.sin(na) * 0.8)), 3.4 * l);
    o.next(-0.04); o.rod([p0, p1, p2, p3], [3.7, 2.9, 2.5, 2.7], X.bald, 7);
    o.next(-0.16); for (const q of [0.35, 0.75]) o.rod([add(mix3(p0, p1, q), up, -2.6), add(mix3(p0, p1, q), up, 2.4)], [1.1, 1.3], X.bald, 5);
    const H = turned({ o: p3, x: fw, y: [-fw[1], fw[0], 0], z: up }, [0, 0, 0], P.head + 14, 0, P.turn), h = (p: V3): V3 => add(add(add(H.o, H.x, p[0]), H.y, p[1]), H.z, p[2]);
    o.next(0.1); o.ball(H, [1.6, 0, 1], [4.2, 3.3, 3.2], X.bald, 9, 6);
    // (a brow like a shelf, the beak long, heavy, hooked)
    o.next(0.08); for (const y of [-1, 1]) o.box(turned(H, [3.6, y * 1.9, 2.6], 14, y * 14, 0), [0, 0, 0], [2.4, 1.5, 0.8], X.bald, 0.8);
    o.next(0.05); o.rod([h([4.4, 0, 0.8]), h([8, 0, 1]), h([11, 0, -0.3]), h([11.8, 0, -4])], [2.5, 2.1, 1.5, 0.2], X.horn, 6);
    o.next(-0.12); const J = turned(H, [3.6, 0, -1], P.gape * 40, 0, 0), j = (p: V3): V3 => add(add(add(J.o, J.x, p[0]), J.y, p[1]), J.z, p[2]); o.rod([j([0, 0, -0.4]), j([6.6, 0, -0.5])], [1.6, 0.5], X.horn, 5);
    if (P.gape > 0.2) { o.next(); o.rod([j([0.6, 0, 0.6]), j([4.8, 0, 0.5])], [1.2, 0.3], X.gum, 4); }
    if (P.eyes > 0.1) for (const y of [-1, 1]) { const p = h([4.4, y * 3, 1.2]); o.mark(p, X.eye, P.eyes > 1.1 ? 4 : 1, 2, 1, 3.2); o.shines.push({ p, r: 2.4 + P.eyes, color: '#ff4f8a', a: clamp(0.4 * P.eyes) }); }
  }
  void f;
  return o;
}

const idle = (f: number): Pose => {
  const a = (f / 24) * Math.PI * 2, l = f >= 6 && f < 12 ? 1 : f >= 15 && f < 20 ? -1 : 0, sh = f >= 20 && f < 23 ? 1 : 0;
  return { ...REST, z: 27 + Math.sin(a) * 0.7, neck: 4 * Math.sin(a) - 8 * Math.abs(l), turn: 48 * l, head: 10 * Math.abs(l), open: 0.02 + 0.12 * sh, ruff: 0.3 + sh, eyes: 1 };
};
// (ITS FLIGHT: eight pictures down, eight up; the hand trails the wrist, the body heaves against the stroke; its look on what is under it)
const walk = (f: number): Pose => { const a = (f / 16) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return { ...REST, z: 39 - 3.4 * c, x: 0, pitch: 6 + 5 * s, roll: 9 + 4 * s, open: 1, lift: 14 + 50 * c, bend: 34 * s, sweep: 6 - 10 * s, tuck: 1, fan: 0.7, tail: 0.1 * s, neck: -22, head: 22, chain: a, ruff: 0.3 }; };
const START = walk(0);
// (THE DIVE: beaten up high, everything flung open, screaming; folded to a bolt; TALONS THROWN PAST ITS OWN HEAD, wings clapped open behind to
// brake; the pull out, two great strokes)
const dive = keyed(START, [
  [0, {}], [7, { z: 58, x: -7, pitch: -26, roll: 0, lift: 62, bend: -10, sweep: -6, gape: 1, head: -8, neck: 0, fan: 1.2, eyes: 1.4, ruff: 1.4 }, 'out'], [14.5, { z: 60, pitch: -30, lift: 68 }, 'lin'],
  [17, { z: 44, x: 6, pitch: 42, open: 0.55, lift: 10, sweep: 74, gape: 0.5, fan: 0, head: -16, neck: 0, tuck: 0.8, reach: 0 }, 'in'], [20, { z: 26, x: 14, pitch: 6, open: 0.8, lift: 44, sweep: 40, tuck: 0.2, reach: 0.7 }, 'lin'],
  [21, { z: 22, x: 19, pitch: -34, open: 1, lift: 58, sweep: 4, tuck: 0, reach: 1, gape: 1, fan: 1.3, head: 6, neck: -6 }, 'lin'], [24, { x: 20, z: 21 }], [27, { z: 34, x: 14, pitch: -10, lift: -34, bend: 30, reach: 0.2, tuck: 0.8, gape: 0.2, eyes: 1 }, 'in'], [31, { z: 42, x: 6, lift: 46, bend: -20, pitch: 6, reach: 0, tuck: 1 }], [37, { ...START }],
]);
const reel = keyed(START, [[0, {}], [1.5, { x: -13, z: 45, pitch: -34, roll: 34, lift: 66, sweep: -20, neck: 50, head: -30, turn: 40, gape: 1, ruff: 1.6, tuck: 0.5, fan: 1.3 }, 'snap'], [5, { x: -11, z: 40, roll: 24, lift: 10, spreadL: 0.6 }], [9, { x: -3, z: 36, roll: 4, spreadL: 1, lift: -30, neck: 0, head: 10, turn: 0, pitch: 10 }], [13, { ...START }]]);
// (ITS DEATH: hit, one wing folds, it goes over backwards and comes down on its back, wings slapped flat, one more beat of them, still)
const fall = keyed({ ...START, over: 0, hop: 0 }, [[0, {}], [3, { x: -12, z: 47, pitch: -40, lift: 70, neck: 60, head: -40, gape: 1, spreadL: 0.75, eyes: 1.5, ruff: 1.5 }, 'snap'], [9, { x: -20, over: 90, hop: 22, spreadL: 0.5, lift: 40, tuck: 0.6 }, 'lin'], [18.5, { x: -27, over: 176, hop: 0, lift: 6, spreadL: 1, sweep: 14, pitch: 0, z: 30, neck: -30, eyes: 0, tuck: 0.1, reach: 0.55, fan: 0.9 }, 'in'], [20, { hop: 3.4, lift: 24 }, 'out'], [22, { hop: 0, lift: 2 }, 'in'], [31, { gape: 0.6 }]]);
/** The whole of it turned over backwards about its own middle and set on the floor (its feet in the air). */
function over(q: Pose, f: number, on: boolean): Body {
  const o = build(q, f), a = (q.over * Math.PI) / 180;
  if (q.over < 1) return o;
  const c = Math.cos(a), s = Math.sin(a), R = (p: V3): V3 => { const x = p[0] - q.x, z = p[2] - q.z; return [q.x + x * c - z * s, p[1], q.z + x * s + z * c]; };
  let low = 1e9;
  for (const t of o.tris) { t.p = t.p.map(R) as [V3, V3, V3]; t.n = [t.n[0] * c - t.n[2] * s, t.n[1], t.n[0] * s + t.n[2] * c]; for (const p of t.p) low = Math.min(low, p[2]); }
  const k = clamp(q.over / 90), up: V3 = [0, 0, lerp(0, q.hop - low, k)];
  for (const t of o.tris) t.p = t.p.map((p) => add(p, up)) as [V3, V3, V3];
  for (const e of [...o.marks, ...o.shines]) e.p = add(R(e.p), up);
  if (on) o.rimless = true;
  return o;
}
// (THROWN: on its back, beating; rolled up onto its wrists, up)
const down = keyed({ ...START, over: 0, hop: 0 }, [[0, {}], [4, { x: -14, over: 80, hop: 14, lift: 60, neck: 40, gape: 1 }, 'out'], [9, { over: 172, hop: 0, lift: 4, z: 30, pitch: 0, tuck: 0.3, reach: 0.4, x: -10 }, 'in'], [13, { lift: 48, turn: 40 }], [16, { lift: -4, turn: -30 }], [20, { lift: 44, x: -6 }], [24, { over: 60, hop: 10, lift: 10, turn: 0, neck: 0 }], [28, { over: 0, hop: 0, z: 36, x: 0, lift: -40, tuck: 1, reach: 0, gape: 0.4 }], [34, { ...START, over: 0, hop: 0 }]]);
const of = (g: (f: number) => Pose) => (f: number): Body => build(g(f), f);
void TILE;
export const VULTURE: Record<string, Clip> = {
  idle: { frames: 24, fps: 10, draw: of(idle), hold: () => 3 }, walk: { frames: 16, fps: 16, draw: of(walk) },
  attack: { frames: 37, fps: 30, draw: of(dive), hold: (f) => (f < 14 ? 3 : f > 14 && f < 24 ? 1 : 3) }, die: { frames: 31, fps: 30, draw: (f) => over(fall(f), f, f > 22), hold: (f) => (f < 4 ? 1 : 3) },
  reel: { frames: 13, fps: 30, draw: of(reel), hold: (f) => (f < 2 ? 1 : 3) }, down: { frames: 35, fps: 30, draw: (f) => over(down(f), f, false), hold: () => 3 },
};
