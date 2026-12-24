// THE QUARRY GOLEM PAINTED AGAIN (floor 6; behind MOUNTAIN_TWO_ANEW, off). WHAT IT IS stays (qgolem2_sculpt.ts, qgolem2_moves.ts; act1/qgolem.gd): rock
// that walks, its rune burning in its breast, two attacks: both fists down before it at 29 thirtieths; a boulder torn out of the ground at 0.42 s,
// held over its head, bowled at 1.6 s.
// NOW: WHAT THE MASONS LEFT, STOOD UP. Its outline is a gate of cut stones: one long lintel for its shoulders, with three of the wedge holes it was split
// along, a second block lying crooked on it; two arms that hang from the lintel's ends and grow downward into square blocks for fists; a small head
// thrust out under the lintel; short thick legs. Black joints between, the rune's fire in them.
import { Body, chiselled, settled, steps, TILE, WORLD, X, add, along, at, bent, chips, hash, hewn, keyed, lerp, limb, mix3, plate, puff, sized, smooth, sub, tipped, turned } from './mountain2_solid';
import type { Clip, Fr, M, Pose, V3 } from './mountain2_solid';

const REST: Pose = { x: 0, h: 30, lean: 12, roll: 0, twist: 0, nod: 0, look: 0, lf: 31, ll: 29, lu: 40, rf: 26, rl: -30, ru: 35, elb: 1, af: 4, al: 12, au: 0, bf: -3, bl: -12, bu: 0, glow: 0.55, eyes: 1, bo: 0, bx: 0, by: 0, bz: 0, br: 0, dust: -1, blow: -1, fall: -1, fold: 0 };
/** How large it stands: as tall as the golem of before. */
export const SIZE = 0.85;
const THIGH = 15, SHIN = 15, UP = 21, FORE = 23;
export const BOULDER = 19;

/** The boulder: a rough lump of many flats, `r` its half across. */
export function boulder(o: Body, F: Fr, r = BOULDER): void {
  const n = 7, R = (z: number, k: number, s: number): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + (s % 2) * 0.5) / n) * Math.PI * 2, q = r * k * (0.86 + 0.24 * hash(j, s)); return at(F, [Math.cos(a) * q, Math.sin(a) * q, z * r]); });
  o.next(0); o.loft([R(-0.92, 0.5, 1), R(-0.5, 0.92, 2), R(0.1, 1.04, 3), R(0.62, 0.8, 4), R(0.95, 0.36, 5)], (i, j) => (hash(i, j, 3) > 0.8 ? X.slate : i === 2 && j < 3 ? X.ochre : X.stone), (i, j) => (hash(i, j, 7) - 0.5) * 0.16);
}
/** Its fist's block, its knuckles cut in it. */
function fist(o: Body, F: Fr, k: number): void {
  o.next(k); hewn(o, F, [0, 0, 7], [9.5, 10, 9], X.mass, 1.8, 0.94, 3); chiselled(o, F, [0, 0, 7], [9.5, 10, 9], X.mass, k, 3, 0.94);
  for (const y of [-5.2, 0, 5.2]) { o.next(k + 0.05); hewn(o, F, [3, y, 16.4], [6.4, 2.1, 1.6], X.mass, 0.6); }
}
/** (the chisel's marks on a limb's block, from `a` to `b`, `w` half across) */
const cuts = (o: Body, a: V3, b: V3, w: number, x: V3, k: number, seed: number): void => { const l = Math.hypot(...sub(b, a)) / 2; chiselled(o, along(mix3(a, b, 0.5), sub(b, a), x), [0, 0, 0], [w * 1.02, w * 1.02, l], X.mass, k, seed); };
/** A block of it when it is no longer held: it drops from where it was, tumbles, lies. */
const drops = (F: Fr, r: V3, t: number, i: number): Fr => {
  const wait = 0.04 * i * 0.6, u = Math.max(0, t - wait), low = Math.min(...r) * 0.92, z = Math.max(low, F.o[2] - 330 * u * u), land = Math.sqrt(Math.max(0, F.o[2] - low) / 330), k = Math.min(1, u / Math.max(0.05, land)), out = 11 + 12 * hash(i, 3, 12), a = hash(i, 5, 12) * 6.28, g = Math.min(u, land + 0.12);
  const flat = r[2] <= r[0] && r[2] <= r[1] ? 0 : 90, q = turned(WORLD, [0, 0, 0], lerp(0, flat + 14 * (hash(i, 7) - 0.5), k * k), lerp(0, 12 * (hash(i, 9) - 0.5), k), lerp(0, 60 * (hash(i, 8) - 0.5), k));
  const v = (p: V3, w: V3): V3 => { const m = mix3(p, w, k); const l = Math.hypot(...m) || 1; return [m[0] / l, m[1] / l, m[2] / l]; };
  return { o: [F.o[0] + Math.cos(a) * out * g * 2.2, F.o[1] + Math.sin(a) * out * g * 2.2, z], x: v(F.x, q.x), y: v(F.y, q.y), z: v(F.z, q.z) };
};

export function golemJoints(P: Pose): { T: Fr; head: V3; fistL: V3; fistR: V3; mid: V3 } {
  const T = turned(WORLD, [P.x, 0, P.h], P.lean, P.roll, P.twist);
  return { T, head: at(T, [15, 0, 45]), fistL: [P.lf + P.x, P.ll, P.lu], fistR: [P.rf + P.x, P.rl, P.ru], mid: at(T, [2, 0, 30]) };
}
function build(P: Pose): Body {
  const o = new Body(), burst = P.fall >= 0, t = P.fall;
  let nth = 0;
  const T = turned(WORLD, [P.x, 0, P.h], P.lean, P.roll, P.twist);
  // (a block of its body, in its place or fallen from it)
  const put = (F: Fr, c: V3, r: V3, m: M, bev: number, top = 1, k = 0, seed = 0): Fr => { const G: Fr = { ...F, o: at(F, c) }, H = burst ? drops(G, r, t, nth) : G; nth++; o.next(k); hewn(o, H, [0, 0, 0], r, m, bev, top, seed); if (seed) chiselled(o, H, [0, 0, 0], r, m, k, seed, top); return H; };
  // ITS LEGS
  for (const s of [1, -1]) {
    const hip = at(T, [0, s * 9.5, 0]), foot: V3 = s > 0 ? [P.af + P.x * 0.0, P.al, P.au] : [P.bf, P.bl, P.bu], ank: V3 = add(foot, [-1, 0, 7]);
    const { j, e } = bent(hip, ank, THIGH, SHIN, [1, s * 0.25, 0]);
    if (burst) { put({ ...WORLD, o: j }, [0, 0, 0], [7, 7, 8], X.mass, 1.4); put({ ...WORLD, o: foot }, [1, 0, 5], [11, 8, 4.6], X.mass, 1.4); continue; }
    o.next(-0.05); limb(o, hip, j, [7, 7.6], X.mass, [1, 0, 0]);
    o.next(0); limb(o, up2(j, 2), e, [8, 9.4], X.mass, [1, 0, 0]); cuts(o, up2(j, 2), e, 8.7, [1, 0, 0], 0, 21 + s);
    o.next(0.03); hewn(o, { ...WORLD, o: add(e, [1, 0, -7]) }, [2, 0, 4], [12.5, 8.6, 4], X.mass, 1.4, 0.88, 5);
  }
  // THE BLACK IN ITS JOINTS, and its fire there
  if (!burst) { o.next(); o.ball(T, [0, 0, 24], [9, 14, 24], X.void, 8, 5); o.ball(T, [2, 0, 45], [10, 24, 6], X.void, 8, 4); }
  // ITS TRUNK: hip block, belly, the great breast block with the rune in it
  put(T, [0, 0, 2], [10.5, 14, 6], X.mass, 1.6, 1, -0.05, 2);
  put(T, [0.5, 1, 13.4], [9, 12, 4.2], X.mass, 1.2, 1, -0.08, 7);
  const B = put(turned(T, [2, 0, 30], 0, 0, 0), [0, 0, 0], [13, 19.5, 12], X.mass, 2.2, 1.04, 0.03, 4);
  if (P.glow > 0.03) {
    // (the rune: five cuts in the block's face, the fire at their bottom)
    const g = P.glow, f = (y: number, z: number): V3 => at(B, [13.3, y, z]);
    const cut = (a: V3, b: V3): void => { o.next(0.2 * g - 0.1); const n = 6; for (let i = 0; i <= n; i++) o.mark(mix3(a, b, i / n), X.ember, Math.min(6, Math.round(1.4 + g * 3.4)), 1, 2, 2.4); };
    cut(f(0, 8.5), f(0, -8.5)); cut(f(0, 7.6), f(6.4, 1.6)); cut(f(0, 7.6), f(-6.4, 1.6)); cut(f(0, 0.4), f(5, -4.6)); cut(f(-5, -4.6), f(0, 0.4));
    const p = at(B, [17, 0, 0]);
    o.shines.push({ p, r: 4 + 5 * g, color: '#ff5a6a', a: 0.16 + 0.26 * g }); o.fires.push({ p: at(B, [19, 0, 4]), r: 13 + 8 * g, k: 0.26 * g, mute: true });
  }
  // THE LINTEL, the wedge holes along its edge, what lies crooked on it
  const L = put(turned(T, [-1, 0, 51], -P.lean * 0.25, 0, 0), [0, 0, 0], [14, 33, 8.4], X.stone, 2, 1, 0.04, 9);
  const holes = (H: Fr): void => { o.next(-0.3); for (let i = 0; i < 3; i++) { const y = -25 + i * 8.5, a = (x: number, w: number, z: number): V3 => at(H, [x, y + w, z]); o.quad(a(14.15, -1.6, 7), a(14.15, 1.6, 7), a(14.15, 1.6, -0.6), a(14.15, -1.6, -0.6), X.void); o.quad(a(14.1, -1.6, 8.6), a(14.1, 1.6, 8.6), a(10.6, 1.6, 8.6), a(10.6, -1.6, 8.6), X.void); } };
  holes(L);
  put(turned(T, [-4, 12, 64], -P.lean * 0.3, 7, 18), [0, 0, 0], [10, 14, 5.6], X.ochre, 1.6, 0.94, 0.02, 11);
  // (the masons' wedges, still in it)
  if (!burst) for (const [y, b] of [[-14, 0.3], [-22, -0.2]] as const) { const G = turned(L, [2, y, 8], b * 40, 10 * b, 0); o.next(0.05); hewn(o, G, [0, 0, 4.4], [1.5, 2.4, 4.4], X.iron, 0.5, 1.25); }
  // ITS HEAD: a small block thrust out under the lintel, a slot in it, two fires in the slot
  {
    const H0 = turned(T, [15.5, 0, 45], P.nod - P.lean * 0.55, 0, P.look), H = put(H0, [2, 0, 2], [8, 8.4, 8.6], X.mass, 1.8, 0.86, 0.1, 13);
    o.next(-0.2); o.quad(at(H, [8.2, -6.4, 2.6]), at(H, [8.2, 6.4, 2.6]), at(H, [8.3, 6.4, -1.4]), at(H, [8.3, -6.4, -1.4]), X.void);
    o.next(0.02); hewn(o, H, [7, 0, 4.4], [3.6, 8.8, 1.6], X.mass, 0.6);
    o.next(-0.02); hewn(o, H, [4.4, 0, -6.6], [6.6, 6.6, 3], X.mass, 1);
    if (P.eyes > 0.15) for (const y of [-3.6, 3.6]) { const p = at(H, [9, y, 0.7]); o.mark(p, X.eye, P.eyes > 1.2 ? 5 : 3, 3, 2, 3); o.shines.push({ p, r: 2.6, color: '#ff4f8a', a: 0.4 * Math.min(1, P.eyes) }); }
  }
  // ITS ARMS: from the lintel's ends, each block larger than the one before
  for (const s of [1, -1]) {
    const sh = at(T, [0, s * 27, 46]), hand: V3 = s > 0 ? [P.lf + P.x, P.ll, P.lu] : [P.rf + P.x, P.rl, P.ru];
    const { j, e } = bent(sh, hand, UP, FORE, [-0.7, s * (0.5 + 0.7 * P.elb), -0.25 * P.elb]);
    if (burst) { put({ ...T, o: mix3(sh, j, 0.5) }, [0, 0, 0], [7, 7, 9], X.mass, 1.4); put({ ...T, o: mix3(j, e, 0.5) }, [0, 0, 0], [8.4, 8.4, 11], X.mass, 1.6, 1, 0, 3); put({ ...T, o: e }, [0, 0, 0], [10, 10, 9.5], X.mass, 1.8, 1, 0.02, 3); continue; }
    o.next(-0.04); limb(o, sh, j, [6.6, 7.4], X.mass, [1, 0, 0]);
    const u = sub(e, j); o.next(0.02); limb(o, add(j, u, -0.12), e, [7.6, 9.2, 8.8], X.mass, T.x); cuts(o, add(j, u, -0.12), e, 8.6, T.x, 0.02, 31 + s);
    o.next(-0.07); limb(o, mix3(j, e, 0.6), mix3(j, e, 0.7), [9.8, 9.8], X.mass, T.x);
    fist(o, along2(e, u, T.x), 0.03);
  }
  // THE BOULDER in its hands
  if (P.bo > 0.5) { boulder(o, turned(WORLD, [P.bx + P.x, P.by, P.bz], P.br, 12, 20), BOULDER / SIZE); }
  if (P.dust >= 0) { puff(o, [P.bx + 4, 0, 0], 30, P.dust, 11, 5); chips(o, [P.bx + 4, 0, 2], P.dust * 0.5, 9, 31, [X.stone, X.ochre, X.slate], 80, 2.6); }
  // WHERE ITS FISTS LAND: the paving starts up in slabs, chips and dust
  if (P.blow >= 0 && P.blow < 1) {
    const c: V3 = [56, 0, 0], k = Math.sin(Math.PI * Math.min(1, 0.25 + P.blow * 0.9));
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + 0.3, r = 19 + 5 * hash(i, 2), F = turned(WORLD, [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 0], 0, 0, (a * 180) / Math.PI); o.next(0.02 * (i % 3)); plate(o, turned(F, [0, 0, 1], -50 * k, 0, 0), [[-1, -6], [9 + 3 * hash(i, 4), -4.4], [11, 3.4], [-1, 6]], 2.4 * k + 0.2, i % 3 ? X.stone : X.slate, 0, X.ochre); }
    chips(o, [c[0], 0, 4], P.blow * 0.42, 16, 51, [X.stone, X.ochre, X.slate], 150, 2.8); puff(o, c, 30, 0.12 + P.blow * 0.86, 15, 9, X.dust, 0.3);
  }
  if (burst) { puff(o, [P.x, 0, 0], 44, (t - 0.18) / 0.7, 16, 14, X.dust, 0.45); if (t > 0.6) o.rimless = true; }
  return o;
}
const up2 = (p: V3, k: number): V3 => [p[0], p[1], p[2] + k];

const along2 = (o: V3, z: V3, x: V3): Fr => along(o, z, x);

const idle = (f: number): Pose => { const a = (f / 16) * 6.283; return { ...REST, h: 30 + 0.8 * Math.sin(a), lean: 12 + 1.6 * Math.sin(a), lu: 40 + 1.4 * Math.sin(a), ru: 35 + 1.4 * Math.sin(a + 0.4), nod: 2 * Math.sin(a + 1), glow: 0.5 + 0.16 * Math.sin(a) }; };
// (ITS PLOD: a tile and a half a round; the foot that stands stays where it stands; the lintel rolls over it, the far fist comes forward)
const STEP = (1.5 * TILE) / 4 / SIZE;
const walk = (f: number): Pose => {
  const p = f / 12, a = p * 6.283, foot = (q: number): [number, number] => { const u = ((q % 1) + 1) % 1; return u < 0.5 ? [lerp(STEP, -STEP, u * 2), 0] : [lerp(-STEP, STEP, smooth(u * 2 - 1)), 8 * Math.sin((u * 2 - 1) * Math.PI)]; };
  const [af, au] = foot(p), [bf, bu] = foot(p + 0.5), s = Math.cos(a);
  return { ...REST, h: 29 + 1.6 * Math.abs(Math.sin(a)), lean: 15, roll: -5 * Math.sin(a), twist: -8 * s, af, au, bf, bu, lf: 27 - 10 * s, lu: 37 - 3 * s, rf: 27 + 10 * s, ru: 37 + 3 * s, nod: 3 };
};
const R0 = idle(0);
// THE HAMMER: down into its knees; both fists swung up and over till its back bends the other way, held shaking; the whole gate falls on them
const HIT = { lf: 47, ll: 11, lu: 21, rf: 47, rl: -11, ru: 21 };
const slam = keyed(R0, [
  [0, {}], [4, { h: 23, lean: 34, lf: 26, ll: 20, lu: 19, rf: 24, rl: -20, ru: 18, nod: 10 }, 'io'],
  [12, { h: 32, lean: -17, x: -7, lf: -2, ll: 13, lu: 112, rf: -4, rl: -13, ru: 112, elb: 1, nod: -8, af: 10, bf: -12, glow: 0.9, eyes: 1.4 }, 'out'], [27, { lean: -23, x: -9, lf: -9, lu: 113, rf: -11, ru: 113, h: 33, glow: 1.15 }, 'lin'],
  [28, { lean: 30, x: 8, h: 29, lf: 36, lu: 76, rf: 36, ru: 76, elb: 0.4, af: 26, au: 6 }, 'lin'], [29, { lean: 64, x: 12, h: 21, ...HIT, elb: 0.2, au: 0, af: 26, bf: -20, nod: -26, glow: 1.4, blow: 0.02 }, 'lin'],
  [31, { lean: 67, h: 19.5, lu: 19, ru: 19, blow: 0.25 }, 'out'], [40, { lean: 63, h: 20.5, blow: 1, glow: 0.7, eyes: 1 }, 'lin'], [41, { blow: -1 }, 'lin'], [50, { lean: 30, h: 27, x: 4, lf: 28, ll: 24, lu: 28, rf: 24, rl: -24, ru: 24, af: 10, bf: -8, nod: 0, elb: 1 }], [60, { ...R0 }],
]);
// THE BOULDER: both arms into the ground, torn up with its back, over its head, one step, bowled along the floor
const roll = keyed({ ...R0, bz: -16, bx: 34, bo: 0 }, [
  [0, {}], [7, { h: 21, lean: 56, x: 0, lf: 36, ll: 19, lu: 15, rf: 34, rl: -19, ru: 15, nod: -14, elb: 0.6 }], [11, { h: 19.5, lean: 60, lu: 9, ru: 9, bo: 0 }, 'lin'], [12, { bo: 1, bz: -12, bx: 36 }, 'lin'],
  [13, { h: 22, lean: 50, lu: 14, ru: 14, bz: 6, dust: 0.05 }, 'lin'], [20, { h: 29, lean: 14, x: -3, lf: 24, ll: 21, lu: 50, rf: 22, rl: -21, ru: 50, bx: 28, bz: 56, br: 60, dust: 0.7, glow: 0.9 }], [26, { h: 32, lean: -14, x: -6, lf: 0, ll: 20, lu: 103, rf: -2, rl: -20, ru: 103, bx: 0, bz: 113, br: 110, dust: 1, nod: -4, af: 9, bf: -11, eyes: 1.4 }, 'out'], [27, { dust: -1 }, 'lin'],
  [38, { lean: -16, h: 32.5, bz: 114, lu: 104, ru: 104 }, 'lin'], [44, { lean: -26, x: -10, lf: -12, lu: 98, rf: -14, ru: 98, bx: -14, bz: 106, br: 100, h: 31, glow: 1.2 }],
  [46, { lean: -28, x: -11, lf: -14, rf: -16 }, 'lin'], [47, { lean: 12, x: 1, h: 28, lf: 21, ll: 19, lu: 88, rf: 21, rl: -19, ru: 88, bx: 24, bz: 80, au: 5, af: 22, br: 160 }, 'lin'], [48, { lean: 50, x: 11, h: 22, bo: 0, lf: 48, ll: 17, lu: 36, rf: 48, rl: -17, ru: 36, nod: -28, af: 26, au: 0, bf: -20 }, 'lin'], [50, { lean: 68, x: 13, h: 19, lf: 26, lu: 12, rf: 26, ru: 12 }, 'out'],
  [52, { lean: 66, h: 19, lf: 26, lu: 13, rf: 26, ru: 13, blow: -1 }, 'out'], [62, { ...slam(41) }], [72, { ...slam(50) }], [81, { ...R0 }],
]);
const reel = keyed(R0, [[0, {}], [1.5, { x: -8, lean: -16, h: 30, roll: 8, twist: -20, lf: 14, ll: 38, lu: 60, rf: 8, rl: -40, ru: 50, nod: -18, bf: -14, glow: 1.2, eyes: 1.4 }, 'snap'], [5, { x: -9, lean: -8, h: 27.5, lu: 48, ru: 40 }], [9, { ...R0 }]]);
const buckle = keyed(R0, [[0, {}], [2, { x: -6, lean: -14, lf: 12, ll: 40, lu: 66, rf: 8, rl: -42, ru: 60, glow: 1.5, eyes: 1.6, nod: -16, twist: 14 }, 'snap'], [5, { lean: 10, h: 26, twist: 6, glow: 0.8, lu: 40, ru: 36 }, 'in']]);
const die = (f: number): Pose => (f < 5 ? buckle(f) : { ...buckle(5), fall: (f - 5) / 20 + 0.02, glow: 0, eyes: 0 });
// (knocked down by a great blow: over on its back in one piece, and only there do its blocks come apart)
const thrown = (f: number): Pose => ({ ...buckle(Math.min(f, 2)), ...(f > 2 ? { lf: lerp(12, -8, Math.min(1, (f - 2) / 5)), ll: lerp(40, 34, Math.min(1, (f - 2) / 5)), lu: lerp(66, 98, Math.min(1, (f - 2) / 5)), rf: lerp(8, -8, Math.min(1, (f - 2) / 5)), ru: lerp(60, 34, Math.min(1, (f - 2) / 5)) } : {}), glow: Math.max(0, 1.4 - f * 0.12), eyes: f > 8 ? 0 : 1.3, elb: 0.3 });
// ASLEEP: folded on its hunkers, its fists before it, its head down: a stack of cut stones like the others in the quarry, no fire in it
const HEAP: Pose = { ...R0, h: 15, lean: 26, lf: 22, ll: 24, lu: 18, rf: 21, rl: -24, ru: 17, af: 12, al: 13, bf: 10, bl: -13, nod: 30, glow: 0.06, eyes: 0, elb: 1.4 };
const wake = keyed(HEAP, [[0, {}], [3, { glow: 0.9, eyes: 0.6 }], [8, { h: 24, lean: 34, nod: -10, lu: 12, ru: 12, eyes: 1.4, glow: 1.1, af: 6, bf: -2 }], [12, { ...R0, h: 32, lean: 2, lu: 40, ru: 38, ll: 33, rl: -34, glow: 0.9 }, 'out']]);
const setOff = keyed(R0, [[0, {}], [7, { lean: 18, roll: 5, af: STEP * 0.4, au: 7, bf: -4, twist: -4 }], [18, { ...walk(0) }]]);
const halt = keyed(walk(0), [[0, {}], [8, { lean: 9, bf: -6, bu: 6, af: 8, twist: 0, h: 30 }], [18, { ...R0 }]]);
const of = (g: (f: number) => Pose) => (f: number): Body => sized(build(g(f)), SIZE);
/** (what its blows are measured by: tools/mountain2_force.ts) */
export const GOLEM_POSES = { idle, slam, roll };
export const GOLEM: Record<string, Clip> = {
  idle: { frames: 16, fps: 8, draw: of(idle), hold: steps([0, 6]) }, walk: { frames: 12, fps: 8, draw: of(walk), hold: steps([0, 2]) },
  attack: { frames: 61, fps: 30, draw: of(slam), hold: steps([0, 4], [12, 15], [27, 1], [30, 5], [40, 10]) },
  die: { frames: 27, fps: 20, draw: of(die), hold: settled(18, 26, [0, 6], [6, 4]) }, reel: { frames: 10, fps: 30, draw: of(reel), hold: steps([0, 2], [2, 7]) },
  setOff: { frames: 19, fps: 30, draw: of(setOff), hold: steps([0, 10]) }, halt: { frames: 19, fps: 30, draw: of(halt), hold: steps([0, 10]) },
  throw: { frames: 82, fps: 30, draw: of(roll), hold: steps([0, 6], [12, 1], [14, 6], [26, 19], [45, 1], [49, 1], [50, 12], [62, 10]) },
  rolling: { frames: 12, fps: 26.197812521451517, draw: (f) => { const o = new Body(); boulder(o, turned(WORLD, [0, 0, BOULDER], f * 30, 12, 20)); return o; }, hold: steps([0, 3]) },
  doze: { frames: 1, fps: 1, draw: () => sized(build(HEAP), SIZE) }, wake: { frames: 13, fps: 30, draw: of(wake), hold: steps([0, 6]) },
  fly: { frames: 24, fps: 20, draw: (f) => { const q = thrown(f), k = Math.min(1, f / 7); return sized(tipped(build(q), 0, 34, 0, f < 7 ? 16 * Math.sin(Math.PI * k) : 0, -84 * k), SIZE); }, hold: settled(8, 23, [0, 3]) },
};
