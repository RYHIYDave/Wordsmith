// THE SPELLSLINGER'S OWN UNIQUE WANDS IN HIS HANDS (godot/scripts/heroes/new_uniques.gd; as things in the bag: art/items_new_uniques.ts). Only the wand is another: how it lies in the fist, the way it looks and
// the point the light comes out of are the plain one's (gunslinger_bones.ts GF_WAND, wandsOf). Each has one thing large enough to be known by on a phone; the rest is plain bone.
//   SINGLE CHAMBER  one great light held in an iron collar before the fist
//   ON THE BEAT     a round drum of brass, six lights on either face, one of them white; a key stands out of it
//   FISTFUL         five short wands strapped in one buckle, their points spread
//   CAROUSEL        a ring of brass aslant about the head of the wand, six lights running round on it
//   BANK SHOT       the wand broken three times as a shot goes from wall to wall, light at each bend
import { GF_WAND, wandAt } from './gunslinger_bones';
import type { Wand } from './gunslinger_bones';
import { Form, at3, bump, clamp, cross, lerp3, mul, norm, ring, sq, step, sub, tones } from './gunslinger_paint';
import type { Look, Stuff, V3 } from './gunslinger_paint';

export type WandName = 'singlechamber' | 'onthebeat' | 'fistful' | 'carousel' | 'bankshot';
export const WANDS: readonly WandName[] = ['singlechamber', 'onthebeat', 'fistful', 'carousel', 'bankshot'];

const lit = (base: number, gain: number, dk: number) => (d: Look): number => { const a = base + gain * d.nl, b = dk + 0.6 * clamp(d.ny) + 0.4 * clamp(-d.nx) + 0.2 * d.nz; return b + (a - b) * step(0.3, 0.7, d.sun) - 0.7 * d.occ; };
const bone: Stuff = { tones: tones('#4e3c5d', '#8f7a81', '#cbb79f', '#f4e8cd', '#fffffe'), shade: lit(1.5, 2.3, 1.1), rim: 0.8, under: 0.4, whole: 4, bold: 1.35, takes: 0.5 };
const iron: Stuff = { tones: tones('#120f2a', '#2b2a55', '#4f5090', '#8a90c8', '#dfe6ff'), shade: lit(0.9, 2.6, 0.7), rim: 0.8, under: 0.5, whole: 3, bold: 1.3, takes: 0.6 };
const brass: Stuff = { tones: tones('#54262c', '#8a501e', '#c88e28', '#f2cc58', '#fff0b0'), shade: lit(1.1, 2.6, 0.9), rim: 0.7, under: 0.5, whole: 3, bold: 1.3, takes: 0.4 };
const hide: Stuff = { tones: tones('#2c1426', '#4c262a', '#743f2e', '#a0683c', '#d09a62'), shade: lit(1.0, 2.6, 0.8), rim: 0.6, under: 0.5, whole: 2, bold: 1.3, takes: 0.5 };
const pit: Stuff = { tones: tones('#0a0820', '#14113a'), shade: () => 0.3, under: 0, whole: 2, takes: 0, bold: 1.1 };
const CYAN = tones('#1295b2', '#22c4da', '#5ce6ee', '#b4fff8', '#ffffff');
const light: Stuff = { tones: CYAN, shade: (d) => 1.0 + 3.2 * d.nl, glows: true, bold: 1.5 };
const point: Stuff = { tones: CYAN, shade: (d) => 2 + 2 * d.u, glows: true, bold: 1.6 };
const white: Stuff = { tones: tones('#b4fff8', '#ffffff'), shade: () => 1, glows: true, bold: 1.5 };
const vein: Stuff = { tones: CYAN, shade: () => 2.1, glows: true, bold: 1.9 };

/** One of them as he holds it. `burn`: how bright its point is (0 dark); `round`: how far what runs round on it has gone (turns); `away`: in its holster, only the grip is seen. */
export function namedWand(f: Form, S: 'L' | 'R', w: Wand, which: WandName, burn: number, round = 0, away = false): void {
  const { over, way, up, left } = w, D2 = Math.PI / 180, B = `own${S}`, X1 = GF_WAND.point;
  const at = (x: number): { c: V3; t: V3; n: V3 } => { const { z, tilt } = wandAt(x), co = Math.cos(tilt * D2), si = Math.sin(tilt * D2); return { c: at3(at3(over, way, x, up, z), left, 0.5 * Math.sin(x * 0.27 + 0.6)), t: at3(mul(way, co), up, si), n: at3(mul(up, co), way, -si) }; };
  const row = (x: number, r: number): V3[] => { const { c, n } = at(x); return ring(c, n, r, left, r * 0.94, 12); };
  const joint = (): void => { for (const o of [1, -1]) { f.begin(`${B}_joint${o}`, bone, o > 0 ? -0.1 : -0.5); const { c, t, n } = at(-10.2); f.ball(at3(c, n, 2.0 * o, t, -0.3), mul(t, 2.2), mul(left, 2.1), mul(n, 1.9), 6, 10); } };
  const stem = (rows: readonly (readonly [number, number])[]): void => { f.begin(`${B}_stem`, bone); f.loft(rows.filter(([x]) => !away || x < 4).map(([x, r]) => row(x, r)), { cap: [true, true] }); };
  const grip: readonly (readonly [number, number])[] = [[-9.4, 2.0], [-7.6, 1.5], [-5, 1.35], [-2, 1.5], [0.5, 1.9], [3, 2.4]];
  /** The point that burns at the end of it. */
  const burns = (c: V3, k = 1): void => { if (burn <= 0) return; f.begin(`${B}_point`, point); f.ball(c, mul(way, 1.9 * burn * k), mul(left, 1.3 * k), mul(up, 1.3 * k), 6, 8); f.lamps.push({ a: c, b: at3(c, way, 1), r: 3.4, k: 0.9 * burn }); };
  /** A gem in three short claws, as the head of his rarer wands is: its middle `x` ahead. */
  const gem = (x: number, r: number): void => {
    const { c, t, n } = at(x);
    f.begin(`${B}_gem`, burn > 0 ? light : iron); f.ball(c, mul(t, r * 1.25), mul(left, r), mul(n, r), 7, 10);
    for (let i = 0; i < 3; i++) { const a = (i * 120 + 90) * D2, o = at3(mul(n, Math.sin(a)), left, Math.cos(a)); f.begin(`${B}_claw${i}`, bone, i ? -0.2 : 0.3); f.tube([at3(c, t, -r * 1.7, o, 0.6), at3(c, t, -r * 0.6, o, r + 0.7), at3(c, t, r * 0.7, o, r + 0.9), at3(c, t, r * 1.7, o, r * 0.45)], [1.0, 1.05, 0.85, 0.3], o, 6); }
    if (burn > 0) f.lamps.push({ a: c, b: at3(c, t, 1), r: 4, k: 0.8 * burn });
  };
  if (which === 'bankshot') {
    // (through the fist as the plain one, then up, sharply down and ahead, up again, and ahead to where the plain one ends)
    const P = (x: number, z: number): V3 => at3(over, way, x, up, z), z0 = wandAt(5).z, J: V3[] = [P(5.5, z0), P(11.5, 9.4), P(18.5, -3.6), P(24.4, 6.2), P(X1 - 2, wandAt(X1).z + 0.4)];
    joint(); stem([...grip, [5.5, 2.2]]);
    if (away) return;
    for (let i = 0; i < 4; i++) {
      const a = J[i], b = J[i + 1], t = norm(sub(b, a)), q = sq(left, t), r0 = 2.0 - i * 0.22, r1 = 1.85 - i * 0.24;
      f.begin(`${B}_stem${i}`, bone, [0, 0.15, -0.1, 0.1][i]); f.tube([a, b], [r0, r1], q, 8);
      // (the light in it: brighter with each wall it has met)
      f.begin(`${B}_stem${i}_vein`, vein);
      for (const o of [1, -1]) { const e = cross(t, q); f.loft([[0.14, 0.42], [0.86, 0.42]].map(([k, h]) => [-1, 1].map((g) => at3(lerp3(a, b, k), q, o * (r0 + 0.1), e, g * (h + i * 0.16)))), { open: true }); }
    }
    for (let i = 1; i < 4; i++) { const r = 2.3 + i * 0.2; f.begin(`${B}_knee${i}`, brass); f.ball(J[i], mul(left, r * 0.95), mul(way, r), mul(up, r), 7, 10); f.begin(`${B}_knee${i}_light`, light); for (const o of [1, -1]) f.ball(at3(J[i], left, o * r * 0.62), mul(left, 1.0), mul(way, r * 0.62), mul(up, r * 0.62), 5, 8); }
    burns(J[4], 1.35);
    return;
  }
  if (which === 'fistful') {
    joint(); stem([...grip, [5, 2.0]]);
    if (away) return;
    // FIVE SHORT WANDS of five lengths, a sheaf of them: twisted together through one strap, so that they stand apart again before and behind it; a round light on the end of each
    const from = at(4), ahead = norm(sub(w.mouth, from.c)), m0 = at3(from.c, ahead, 8.8), U = sq(up, ahead);
    for (let i = 0; i < 5; i++) {
      const a = (i * 90 + 45) * D2, o = at3(mul(U, Math.sin(a)), left, Math.cos(a)), o2 = at3(mul(U, Math.cos(a)), left, -Math.sin(a)), t = i === 4 ? ahead : norm(at3(at3([0, 0, 0], ahead, 1, o2, 0.3), o, 0.05)), c = i === 4 ? m0 : at3(m0, o, 2.5), L = [12.5, 16.5, 10, 14.5, X1 - 13.3][i], back = i === 4 ? -8 : -7.2, q = sq(up, t), e = cross(t, q);
      f.begin(`${B}w${i}_stem`, bone, [0.1, 0.1, -0.35, -0.35, 0.3][i]);
      f.loft([[back, 1.2], [back + 0.8, 1.9], [back + 2.4, 1.5], [0, 1.6], [L - 2.6, 1.3], [L - 2.0, 1.8], [L - 0.8, 1.6]].map(([d, r]) => ring(at3(c, t, d), q, r, e, r, 8)), { cap: [true, true] });
      if (burn > 0) { const p = at3(c, t, L + 0.6); f.begin(`${B}w${i}_point`, light); f.ball(p, mul(t, 2.3), mul(q, 1.9), mul(e, 1.9), 6, 10); if (i === 4) f.lamps.push({ a: p, b: at3(p, t, 1), r: 4, k: 0.9 * burn }); }
    }
    // (the strap, and its buckle on either side)
    f.begin(`${B}strap`, hide); f.loft([[-2.5, 4.3], [-1.9, 5.0], [1.9, 5.0], [2.5, 4.3]].map(([d, r]) => ring(at3(m0, ahead, d), U, r, left, r, 12)), { ringed: true, cap: [true, true] });
    f.begin(`${B}strap_buckle`, brass); for (const o of [1, -1]) f.loft([[4.6, 2.4], [6.2, 2.0]].map(([d, k]) => [[-1, -1.15], [1, -1.15], [1, 1.15], [-1, 1.15]].map(([x, y]) => at3(at3(m0, left, o * d), ahead, x * k, U, y * k))), { cap: [false, true], hard: true });
    return;
  }
  joint();
  if (which === 'carousel') {
    stem([...grip, [5, 2.2], [10, 1.75], [18, 1.45], [22, 1.35]]);
    if (away) return;
    gem(26.5, 2.7);
    // THE RING, aslant about the head: from every side it is seen as a ring
    const { c, t, n } = at(24), ax = norm(at3(mul(t, 0.56), n, 0.72, left, 0.42)), x = sq(left, ax), y = cross(ax, x), R = 10.2, on = (a: number): V3 => at3(c, x, Math.cos(a) * R, y, Math.sin(a) * R);
    f.begin(`${B}ring`, brass);
    f.loft(Array.from({ length: 31 }, (_, i) => { const a = (i / 30) * Math.PI * 2; return ring(on(a), norm(sub(on(a), c)), 1.05, ax, 1.05, 6); }));
    for (let i = 0; i < 6; i++) { const a = ((i + round) / 6) * Math.PI * 2; f.begin(`${B}lamp${i}`, burn > 0 ? light : iron); f.ball(on(a), mul(x, 2.25), mul(y, 2.25), mul(ax, 2.25), 7, 10); }
    return;
  }
  stem([...grip, [6, 2.4], [18, 1.9], [23, 1.6], [26, 1.5]]);
  if (away) return;
  gem(28, 2.2);
  const { c, t, n } = at(12.5);
  if (which === 'singlechamber') {
    // THE ONE GREAT LIGHT stands out on either side of a heavy ring of iron, cut in teeth round its rim; the ring stands along the wand
    f.begin(`${B}orb`, burn > 0 ? light : iron); f.ball(c, mul(t, 6.0), mul(n, 6.0), mul(left, 5.0), 9, 16);
    if (burn > 0) f.lamps.push({ a: at3(c, left, -3), b: at3(c, left, 3), r: 8, k: 0.6 });
    f.begin(`${B}cage`, iron, 0.15);
    const teeth = (g: number): number => 1 + 0.1 * (Math.cos((g * 8 * Math.PI) / 180) > 0.1 ? 1 : 0);
    f.loft([[-1.9, 5.6], [-2.7, 6.6], [-1.7, 8.0], [1.7, 8.0], [2.7, 6.6], [1.9, 5.6]].map(([o, r]) => ring(at3(c, left, o), t, r, n, r, 48, { f: r > 7.5 ? teeth : undefined })), { ringed: true });
    return;
  }
  // ON THE BEAT: the drum stands on its edge along the wand, so that its face is seen from his sides and its rim from before and behind
  const R = 8.6, T = 2.9;
  f.begin(`${B}drum`, brass);
  f.loft([[-T, 7.1], [-T - 0.5, 7.7], [-T + 0.6, R], [T - 0.6, R], [T + 0.5, 7.7], [T, 7.1]].map(([o, r]) => ring(at3(c, left, o), t, r, n, r, 20)), { ringed: true });
  f.begin(`${B}drum_face`, pit); for (const o of [1, -1]) f.flat(ring(at3(c, left, o * T), t, 7.4, n, 7.4, 18));
  for (let i = 0; i < 6; i++) { const a = i * 60 + 30; for (const o of [1, -1]) { f.begin(`${B}drum_light${i}`, burn <= 0 ? iron : i === 1 ? white : light); f.ball(at3(at3(c, left, o * (T + 0.1)), t, Math.cos(a * D2) * 4.95, n, Math.sin(a * D2) * 4.95), mul(t, 1.8), mul(n, 1.8), mul(left, 0.9), 5, 8); } }
  // (a broad boss in the middle of them)
  f.begin(`${B}drum_hub`, brass, 0.2); for (const o of [1, -1]) f.ball(at3(c, left, o * T), mul(t, 3.1), mul(n, 3.1), mul(left, 1.2), 5, 12);
  // (small lights let into its rim, so that it is the same thing from before)
  for (const a of [20, 160, 200, 340]) { const o = at3(mul(t, Math.cos(a * D2)), n, Math.sin(a * D2)); f.begin(`${B}drum_rim${a}`, burn > 0 ? light : iron); f.ball(at3(c, o, R - 0.2), mul(o, 0.9), mul(cross(left, o), 1.5), mul(left, 1.4), 5, 8); }
  const k = norm(at3(mul(n, 1), t, -0.75));
  f.begin(`${B}drum_key`, brass, 0.2); f.tube([at3(c, k, R - 1), at3(c, k, R + 2.4)], [1.2, 1.2], left, 6); f.tube([at3(at3(c, k, R + 3.2), cross(left, k), -2.6), at3(at3(c, k, R + 3.2), cross(left, k), 2.6)], [1.5, 1.5], left, 6);
}
