// THE SHIELD WALL: five men frozen into one. Five tall shields, five pairs of legs, five spears, one block of ice; it leans back all
// together and falls forward as one, flat.
import type { Ramp } from './kit';
import type { V3 } from './skeleton';
import { Fig, STILL, hash, mod, seg, shadeOf } from './snow_kit';
import type { Canvas } from './snow_kit';
import { BRASS, COAT, FELT, STEEL, WOOD, buildMan, iced } from './snow_army';
import type { Hat, ManLook, Shot } from './snow_army';
import { One, clearIce, drip, end, ghostsOf, glass, iceOf } from './snowfolk_kit';
import type { Ghost, State } from './snowfolk_kit';

export const WALL_CANVAS: Canvas = { w: 520, h: 440, ax: 260, ay: 300 };
const HATS: readonly Hat[] = ['helm', 'cap', 'cap', 'hood', 'cap'];
const COATS = ['wine', 'gold', 'red', 'gold', 'wine'] as const;
export const GAP = 18.5;
/** `lean`: how far all of it is over (degrees, forward), about the shields' feet. */
export function shieldWall(yaw: number, st: State, lean = st === 'blow' ? 27 : st === 'awake' ? -7 : 0, seed = 3, C: Canvas = WALL_CANVAS): Shot {
  const g = new Fig(yaw);
  const ice = iceOf(st);
  const toe = lean >= 0 ? 17 : -8;
  const all = seg([toe, 0, 0], lean, 0, 0);
  const inIt: Ghost[] = [];
  let tip: V3 = [0, 0, 0];
  for (let i = 0; i < 5; i++) {
    const y = (2 - i) * GAP, h = (a: number): number => hash(i, a, seed);
    const m = new One(yaw, g.sc, 1, 'm' + i);
    const step = st === 'ice' ? (i % 2 ? 1 : -1) : i % 2 ? 1 : -1;
    const P: ManLook = {
      kind: 'spear', hat: HATS[i], coat: COATS[i], seed: seed * 5 + i, ice, girth: 0.92, eyes: st === 'ice' ? 'shut' : 'awake', shout: st === 'blow' ? 1 : 0.5 + h(1) * 0.5,
      hip: [0, 0, -3 - h(2) * 2], hips: [6, 0, 0], chest: [8, 0, 4], head: [(st === 'blow' ? -34 : -8) + h(3) * 6, (h(4) - 0.5) * 14, (h(5) - 0.5) * 24], handL: [13, 5, 36], handR: [4, -8.4, 33], arm: [0.1 + (h(6) - 0.5) * 0.12, (h(7) - 0.5) * 0.1, 1],
      shaft: [27, 48 + h(8) * 9], footR: [step * 7 - 1, -4, 2.6], footL: [-step * 7 - 1, 4, 2.6], toeR: step < 0 ? 26 : 0, toeL: step > 0 ? 26 : 0, wind: [-0.7, 0, 0.1],
    };
    const b = buildMan(m, P, seg([0, 0, 0], 0, 0, 0, [0, y, 0], all));
    if (i === 2) tip = [b.tip[0], b.tip[1], b.tip[2]];
    inIt.push(...ghostsOf(m, b.J, COAT[COATS[i]], FELT, 8));
    { const a = b.J.arm.L; inIt.push({ a: m.W(a.elbow), b: m.W(a.fist), r: 3.4, ramp: COAT[COATS[i]] }); }
    // HIS SHIELD: tall boards under painted hide, an iron rim, a boss of iron: the paint worn off where blows came
    const f = 17.5 + (i % 2) * 2.4, tilt = seg([f, y, 30], -3, (h(9) - 0.5) * 7, 0, [0, 0, (h(10) - 0.5) * 5], all);
    const r: Ramp = COAT[i % 2 ? 'gold' : 'red'], r2: Ramp = i % 2 ? COAT.wine : COAT.gold;
    const face = g.sc.mat({ ramp: r, paint: iced(r, ice, seed + i, (hit) => {
      const q = tilt.back(g.own(hit)), u = q[2] - 34, v = q[1] - y;
      if (q[0] < f - 1.2) return shadeOf(WOOD, hit.tone);
      const worn = Math.sin(u * 0.9 + i * 2) * Math.sin(v * 0.7 + u * 0.23 + i);
      if (worn > 0.86) return shadeOf(WOOD, hit.tone);
      // (bars across and lozenges: his coat's own quilting, writ large)
      const k = Math.abs(v) * 1.25 + Math.abs(u);
      return Math.abs(k - 19) < 1.7 ? shadeOf(r2, hit.tone) : Math.abs(u - 4) > 19 ? shadeOf(r2, hit.tone - (mod(v, 5) < 1 ? 1 : 0)) : mod(v + 40, 6.4) < 0.7 ? shadeOf(r, hit.tone - 1) : null;
    }, 0.85) });
    const iron = g.sc.mat({ ramp: STEEL, paint: iced(STEEL, ice, seed + i, undefined, 0.9) });
    const boss = g.sc.mat({ ramp: BRASS, paint: iced(BRASS, ice, seed + i, undefined, 0.7) });
    const s = 'sh' + i;
    // (bent a little round him: three boards)
    for (const k of [-1, 0, 1]) { const z = 37 + (k === 0 ? 1 : 0), hi = k === 0 ? 22.5 : 20.5; g.box(face, s, [f - Math.abs(k) * 1.1, y + k * 6.1, z], [1.3, 3.5, hi], 0.8, 0.8, undefined, tilt); }
    for (const k of [-1, 1]) g.rod(iron, s + 'r', [[f - 0.8, y + k * 9.4, 16], [f - 0.8, y + k * 9.6, 33], [f - 0.6, y + k * 9.2, 56], [f + 0.2, y, 60]].map((p) => tilt.to(p as unknown as V3)), [1.3, 1.3, 1.3, 1.3], 0.2);
    g.rod(iron, s + 'r', [[f - 0.8, y - 9.4, 16], [f + 0.2, y, 14], [f - 0.8, y + 9.4, 16]].map((p) => tilt.to(p as unknown as V3)), [1.3, 1.3, 1.3], 0.2);
    g.ell(iron, s + 'b', [f + 1.6, y, 34], [2.4, 5.2, 5.2], 0.4, undefined, tilt);
    g.ell(boss, s + 'c', [f + 3.6, y, 34], [2.2, 2.6, 2.6], 0.4, undefined, tilt);
    if (ice > 0.3 || st === 'awake') for (let n = 0; n < 4; n++) drip(g, clearIce(g), tilt.to([f + 0.6, y - 7 + n * 4.6, 16]), 1.5 + hash(i, n, seed + 5) * 6, 1.1);
  }
  // THE ICE BETWEEN THEM: it has run together from man to man, up to their belts, and out through the joints of the shields
  g.whole = all;
  const M = glass(g, inIt, seed, { size: 13, snow: st === 'blow' ? 0.5 : 1 });
  for (let i = 0; i < 5; i++) {
    const y = (2 - i) * GAP;
    g.box(M, 'slab', [1.5, y, 26 + hash(i, 1, seed) * 3], [12.5, 10.2, 11 + hash(i, 2, seed) * 3], 2.6, 1.4, undefined, seg([1.5, y, 26], (hash(i, 3, seed) - 0.5) * 14, 0, (hash(i, 4, seed) - 0.5) * 24));
    if (i < 4) for (let n = 0; n < 5; n++) g.ell(M, 'joint' + i, [18.6 + hash(i, n, 7) * 1.6, y - GAP / 2 + (hash(i, n, 8) - 0.5) * 3, 20 + n * 8.4 + hash(i, n, 9) * 4], [2.6 + hash(i, n, 10) * 1.6, 2.2 + hash(i, n, 11) * 2.4, 4 + hash(i, n, 12) * 4], 1.6);
  }
  for (const s of [1, -1]) for (let n = 0; n < 5; n++) g.ell(M, 'end' + s, [-4 + n * 5, s * (2 * GAP + 9), 24 + hash(n, s, 13) * 14], [6, 3.6, 7 + hash(n, s, 14) * 5], 2);
  if (st !== 'blow') { const cl = clearIce(g); for (let i = 0; i < 16; i++) drip(g, cl, [-8 + hash(i, 1, 15) * 18, 44 - i * 5.9, 15.5], 2 + hash(i, 2, 15) * 9, 1.4); }
  // (the shields' paint asks where it is: from here on the floor's own places again)
  g.whole = STILL;
  return end(g, C, st !== 'ice', { tip });
}
