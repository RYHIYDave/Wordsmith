// THE SHIELD WALL: five men frozen into one. Five tall shields laid over each other like scales, each its own height, edge and boss; five
// pairs of legs under them, helmets and eyes over some; ice in the joints. It leans back all together and falls forward as one, flat.
import type { Ramp } from './kit';
import { mul } from './skeleton';
import type { V3 } from './skeleton';
import { Fig, STILL, TAU, hash, mod, seg, shadeOf } from './snow_kit';
import type { Canvas } from './snow_kit';
import { BRASS, COAT, FELT, IRON, MARK, STEEL, WOOD, buildMan, iced } from './snow_army';
import type { Hat, ManLook, Shot } from './snow_army';
import { One, clearIce, drip, end, ghostsOf, glass } from './snowfolk_kit';
import type { Ghost } from './snowfolk_kit';

export const WALL_CANVAS: Canvas = { w: 560, h: 480, ax: 280, ay: 310 };
const HATS: readonly Hat[] = ['cap', 'bare', 'helm', 'hood', 'cap'];
const COATS = ['wine', 'gold', 'red', 'wine', 'gold'] as const;
const PAINT = ['red', 'gold', 'wine', 'red', 'gold'] as const;
/** (how high each shield is held, over the common line) */
const HIGH = [3, -4, 5, -1, -6] as const;
export const GAP = 17;
/** ALL OF IT in a moment: over forward `lean` and to its left `roll` (degrees, about the shields' feet), `lift` off the snow; `step` the round of
 *  its legs (0 to 1) and how far they stride; `part` 0 one block to 1 five men; each man's shout and how far his head is up. */
export interface WallPose { lean: number; roll: number; lift: number; step: number; go: number; part: number; shout: number; head: number; eyes: number; drips?: boolean }
export function shieldWall(yaw: number, P: WallPose, seed = 3, C: Canvas = WALL_CANVAS): Shot {
  const g = new Fig(yaw);
  const toe = P.lean >= 0 ? 15 : -8;
  const all = seg([toe, 0, 0], P.lean, P.roll, 0, [0, 0, P.lift]);
  const inIt: Ghost[] = [];
  let tip: V3 = [0, 0, 0], chest: V3 = [0, 0, 0];
  for (let i = 0; i < 5; i++) {
    const h = (a: number): number => hash(i, a, seed), out = 2 - i;
    const y = out * GAP * (1 + P.part * 0.35), m = new One(yaw, g.sc, 1, 'm' + i);
    const mine = seg([0, 0, 0], P.part * (h(20) - 0.4) * 22, P.part * out * 5, P.part * out * 16, [P.part * (h(21) - 0.3) * 14, y, P.part * h(22) * 3], all);
    const ph = (P.step + (i % 2) * 0.5) * TAU, st = Math.sin(ph) * P.go, up = Math.max(0, Math.cos(ph)) * P.go * 0.6, up2 = Math.max(0, -Math.cos(ph)) * P.go * 0.6;
    const base = (i % 2 ? 1 : -1) * (P.go ? 0 : 6);
    const L: ManLook = {
      kind: 'spear', hat: HATS[i], coat: COATS[i], seed: seed * 5 + i, ice: 0, plain: true, girth: 0.92, eyes: P.eyes > i * 0.18 ? 'awake' : 'shut', shout: P.shout * (0.6 + h(1) * 0.4),
      hip: [0, 0, -2 - h(2) * 2 + HIGH[i] * 0.25], hips: [6, 0, 0], chest: [8, 0, 4], head: [-P.head + h(3) * 6, (h(4) - 0.5) * 14, (h(5) - 0.5) * 24], handL: [13, 5, 36], handR: [4, -8.4, 33], arm: [0.1 + (h(6) - 0.5) * 0.16, (h(7) - 0.5) * 0.2, 1],
      shaft: [25, 40 + h(8) * 14], footR: [base + st - 1, -4.4, 2.6 + up], footL: [-base - st - 1, 4.4, 2.6 + up2], toeR: up > 1 ? 30 : 0, toeL: up2 > 1 ? 30 : 0, wind: [-0.7, 0, 0.1], drips: !!P.drips,
    };
    const b = buildMan(m, L, mine);
    if (i === 2) { tip = all.to([toe, 0, 58]); chest = b.chest; }
    inIt.push(...ghostsOf(m, b.J, COAT[COATS[i]], FELT, 8));
    // HIS SHIELD: boards bent a little round him, high shoulders, narrowing to a blunt foot, so that his legs are seen; its left edge lies
    // over his neighbour's; notches hewn in its rim
    const f = 16.5 + i * 0.5, tilt = seg([f, 0, 36], -4, (h(9) - 0.5) * 9, 13, [0, 0, HIGH[i]], mine);
    const r: Ramp = COAT[PAINT[i]], r2: Ramp = i % 2 ? COAT.wine : COAT.gold;
    const face = g.sc.mat({ ramp: r, crease: 0.3, paint: iced(r, 0, seed + i, (hit) => {
      const q = tilt.back(g.own(hit)), u = q[2] - 37, v = q[1];
      if (q[0] < f - 1.5 - 0.02 * v * v) return shadeOf(WOOD, hit.tone);
      const worn = Math.sin(u * 0.55 + i * 2) * Math.sin(v * 0.6 + u * 0.2 + i);
      // (halved, a broad bar down it, or plain: whoever painted it; its boards show, worn to the wood where blows came)
      const c = worn > 0.8 ? WOOD : i % 3 === 0 ? (Math.abs(v) < 3.6 ? r2 : r) : i % 3 === 1 ? (u * 0.8 + v > 2 ? r2 : r) : r;
      return shadeOf(c, hit.tone - (mod(v + 40, 5.6) < 0.9 ? 1 : 0));
    }, 0.85) });
    const iron = g.sc.mat({ ramp: IRON, paint: iced(IRON, 0, seed + i) }), boss = g.sc.mat({ ramp: STEEL, paint: iced(STEEL, 0, seed + i), shade: -0.15 }), nail = g.sc.mat({ ramp: BRASS, paint: iced(BRASS, 0, seed) });
    const W = 11.6 + (i % 2) * 0.8;
    const rim: [number, number][] = [[0, 14], [-W * 0.55, 21], [-W * 0.86, 32], [-W, 46], [-W * 0.92, 55], [-W * 0.55, 59], [0, 60.5], [W * 0.55, 59], [W * 0.92, 55], [W, 46], [W * 0.86, 32], [W * 0.55, 21]];
    const n = Math.floor(h(11) * 8) + 3;
    rim[n % 12] = [rim[n % 12][0] * 0.78, rim[n % 12][1]];
    const at = (v: number, u: number, d = 0): V3 => tilt.to([f - 0.028 * v * v + d, v, u]);
    const s = 'sh' + i;
    for (let k = 0; k < 12; k++) {
      const [a, ua] = rim[k], [c, uc] = rim[(k + 1) % 12];
      const ma = Math.max(18, Math.min(56, ua)), mc = Math.max(18, Math.min(56, uc));
      g.tri(face, s, at(a, ua), at(c, uc), at(0, mc, 0.4), 0.9, 0.5);
      if (ma !== mc) g.tri(face, s, at(a, ua), at(0, mc, 0.4), at(0, ma, 0.4), 0.9, 0.5);
      g.cone(iron, s + 'r', at(a, ua, 0.5), at(c, uc, 0.5), 1.35, 1.35, 0.2);
    }
    g.ell(iron, s + 'b', [f + 0.8, 0, 42], [1.6, 5.4, 5.4], 0.3, undefined, tilt);
    g.ell(boss, s + 'c', [f + 2.6, 0, 42], [2.8, 3.2, 3.2], 0.3, undefined, tilt);
    for (const [v, u] of [[-6.6, 52], [6.6, 52], [-5.2, 30], [5.2, 30]] as const) g.ell(nail, s + 'n' + v + u, [f + 0.2, v, u], [0.9, 1.1, 1.1], 0, undefined, tilt);
    if (P.drips) for (let k = 0; k < 5; k++) drip(g, clearIce(g), at((k - 2) * 4, 18 + Math.abs(k - 2) * 5), 2 + hash(i, k, seed + 5) * 7, 1.1);
  }
  // THE ICE BETWEEN THEM: behind the shields, up to their belts, broken at its top; in the joints before them, in teeth. It is gone as they part
  if (P.part < 0.12) {
    g.whole = all;
    const M = glass(g, inIt, seed, { size: 12, snow: 0.7 });
    for (let i = 0; i < 5; i++) {
      const y = (2 - i) * GAP;
      if (i < 4) {
        g.box(M, 'slab', [0, y - GAP / 2, 24 + hash(i, 1, seed) * 5], [8.5, 6.5, 9 + hash(i, 2, seed) * 5], 1.6, 0.8, undefined, seg([1, y, 26], (hash(i, 3, seed) - 0.5) * 20, (hash(i, 6, seed) - 0.5) * 22, (hash(i, 4, seed) - 0.5) * 30));
        for (let n = 0; n < 4; n++) { const u = 24 + n * 9 + hash(i, n, 9) * 4; g.box(M, 'joint' + i, [17.5 + hash(i, n, 7) * 1.5, y - GAP / 2 - 1 + (hash(i, n, 8) - 0.5) * 3, u], [2.2 + hash(i, n, 10) * 1.6, 1.6 + hash(i, n, 11) * 2, 3 + hash(i, n, 12) * 3.4], 0.5, 0.3, undefined, seg([18, y, u], hash(i, n, 13) * 50, hash(i, n, 14) * 50, hash(i, n, 15) * 60)); }
      }
    }
    for (const s of [1, -1]) for (let n = 0; n < 4; n++) g.box(M, 'end' + s, [-3 + n * 4, s * (2 * GAP + 7), 20 + hash(n, s, 13) * 12], [4.4, 2.6, 5 + hash(n, s, 14) * 5], 0.8, 0.8, undefined, seg([0, s * 40, 24], hash(n, s, 15) * 40, hash(n, s, 16) * 30, hash(n, s, 17) * 60));
    if (P.drips) { const cl = clearIce(g); for (let i = 0; i < 12; i++) drip(g, cl, [-6 + hash(i, 1, 15) * 12, 34 - i * 6.2, 17], 2 + hash(i, 2, 15) * 8, 1.3); }
  }
  g.whole = STILL;
  void mul; void MARK;
  return end(g, C, true, { tip, chest });
}
