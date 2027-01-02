// WHAT THE CROWD THROWS HIM AND WHAT HE THROWS, painted alone, for the game to send on its way: the three as they come tumbling out of the stands; the trident on its way and standing in whom it pinned; the net as
// it opens, falls and lies; the net over one it caught, as he tears at it; and the painted stroke that follows a thing through the air.
import { Px } from '../../engine/px';
import { WIND, brush } from './gladiator_air';
import { things } from './gladiator_arena';
import type { Thing } from './gladiator_arena';
import { GF_SIDES } from './gladiator_bones';
import type { GfSide } from './gladiator_bones';
import { CROWD, HOLDS, gathered, netFlies } from './gladiator_crowd';
import { Form, at3, camera, clamp, paint, sq, tones } from './gladiator_paint';
import type { Painted, Stuff } from './gladiator_paint';
import { groupOf } from './gladiator';
import { poseAt } from './gladiator_keys';
import { about, norm } from '../skeleton';
import type { V3 } from '../skeleton';

export interface Loosened { px: Px; ax: number; ay: number }
/** So many ways a thing may fly that has no sides of its own. */
export const WAYS = 32;
const RIM = '#28dcf0';
const alone = (all: readonly Thing[], spin: number, C: { w: number; h: number; ax: number; ay: number }, mid: V3 = [0, 0, 0], more?: (f: Form) => void): { drawn: Painted; ax: number; ay: number } => {
  const cam = camera(spin, C.ax, C.ay, C.w, C.h), f = new Form();
  more?.(f);
  things(f, all, cam.eye);
  const at = cam.at(mid);
  return { drawn: paint(f, cam, { rim: RIM, group: groupOf }), ax: Math.round(at[0]), ay: Math.round(at[1]) };
};
/** How high his hand is as it lets the trident, the net go. */
export const HIGH = { trident: poseAt(CROWD.hold_trident, HOLDS.trident.hit).s.handR[2], net: poseAt(CROWD.hold_net, HOLDS.net.hit).s.handR[2] };

/** THEY COME TUMBLING: so many pictures are once round; the last of them (0) is how his hand finds it. */
export const TOSS = { trident: 7, net: 9, chain: 8 } as const;
const AXIS = norm([0.72, -0.5, 0.1]), Z = 100;
export function toss(what: keyof typeof TOSS, i: number, side: GfSide): Loosened {
  const g = (i * 360) / TOSS[what], c: V3 = [0, 0, Z], spin = GF_SIDES[side], C = { w: 260, h: 260, ax: 130, ay: 220 };
  if (what === 'trident') { const way = about(norm([-0.28, 0.3, -0.9]), AXIS, g); const o = alone([{ what: 'trident', at: c, way, flat: sq([-0.7, 0.7, 0.2], way), lit: true }], spin, C, c); return { px: o.drawn.px, ax: o.ax, ay: o.ay }; }
  if (what === 'net') { const way = about(norm([-0.5, 0.75, 0.3]), AXIS, g); const o = alone([gathered(at3(c, way, -10), way, 30, 11, (i * Math.PI * 2) / TOSS.net)], spin, C, c); return { px: o.drawn.px, ax: o.ax, ay: o.ay }; }
  const line = Array.from({ length: 30 }, (_, j): V3 => { const u = j / 29 - 0.35, a = ((g + 150 * u) * Math.PI) / 180, r = 78 * u; return [c[0] + Math.cos(a) * r * 0.75, c[1] - Math.cos(a) * r * 0.6, c[2] + Math.sin(a) * r * 0.9]; });
  const o = alone([{ what: 'chain', line, lit: true }], spin, C, c); return { px: o.drawn.px, ax: o.ax, ay: o.ay };
}

/** THE TRIDENT ON ITS WAY, flat, at the height it left his hand in: `w` of WAYS ways; its floor point is under the middle of its grip. */
export function flying(w: number): Loosened { const o = alone([{ what: 'trident', at: [0, 0, HIGH.trident], way: [1, 0, 0], flat: [0, 1, 0], lit: true }], (w * 360) / WAYS, { w: 260, h: 220, ax: 130, ay: 160 }); return { px: o.drawn.px, ax: o.ax, ay: o.ay }; }
/** IT STANDS IN WHOM IT PINNED, aslant through him into the floor behind him; it shivers (`k`: 0 to 2), his floor point is its own. */
export function stuck(w: number, k: number): Loosened {
  const tilt = 54 + [0, 4, -3][k], way: V3 = [Math.cos((tilt * Math.PI) / 180), 0, -Math.sin((tilt * Math.PI) / 180)], tip: V3 = [18, 0, -3];
  const o = alone([{ what: 'trident', at: at3(tip, way, -53), way, flat: [0, 1, 0], lit: true }], (w * 360) / WAYS, { w: 240, h: 220, ax: 120, ay: 150 });
  return { px: o.drawn.px, ax: o.ax, ay: o.ay };
}

/** THE NET ON ITS WAY: opens over `all` pictures, then settles for three; its floor point is under its middle. */
export const FALLS = { all: HOLDS.net.lands - HOLDS.net.hit, n: HOLDS.net.lands - HOLDS.net.hit + 4 };
export function falls(i: number, side: GfSide): Loosened { const o = alone([netFlies([-24, 0, HIGH.net], i, FALLS.all, [], 0)], GF_SIDES[side], { w: 300, h: 260, ax: 150, ay: 180 }); return { px: o.drawn.px, ax: o.ax, ay: o.ay }; }

/** THE NET OVER ONE IT CAUGHT: [how broad he is, how tall], and he tears at it, TUGS pictures round and round. Only what is before him: what lies behind him he hides. */
export const CAUGHT: readonly (readonly [r: number, h: number])[] = [[13, 34], [17, 52], [24, 74], [34, 104]];
export const TUGS = 6;
const hid: Stuff = { tones: tones('#ff00ff'), shade: () => 0 };
export function over(size: number, i: number): Loosened {
  const [r, h] = CAUGHT[size], ph = (i / TUGS) * Math.PI * 2;
  const P: readonly (readonly [number, number, number])[] = [[0, 0.02, 1.03], [0.2, 0.55, 1.0], [0.36, 0.92, 0.88], [0.55, 1.1, 0.62], [0.78, 1.36, 0.26], [0.9, 1.75, 0.05], [1, 2.15, 0]];
  const prof = (q: number): readonly [number, number] => { let j = 0; while (j < P.length - 2 && q > P[j + 1][0]) j++; const u = clamp((q - P[j][0]) / (P[j + 1][0] - P[j][0])), m = u * u * (3 - 2 * u) * 0.5 + u * 0.5; return [P[j][1] + (P[j + 1][1] - P[j][1]) * m, P[j][2] + (P[j + 1][2] - P[j][2]) * m]; };
  const gap = (a: number, b: number): number => Math.abs(((((a - b) * 180) / Math.PI + 540) % 360) - 180) / 34;
  const of = (q: number, a: number): V3 => {
    const [pr, pz] = prof(q);
    // (two fists, one and the other, high and low, and his head butting up between them)
    const fists = [[0.55 + 0.25 * Math.sin(ph), 0.48, Math.max(0, Math.sin(ph))], [-0.9 + 0.2 * Math.cos(ph), 0.56, Math.max(0, -Math.sin(ph))], [2.6, 0.5, Math.max(0, Math.cos(ph)) * 0.6]].reduce((s, [b, at, k]) => { const d = gap(a, b) ** 2 + ((q - at) / 0.17) ** 2; return s + k * 0.55 * Math.exp(-d); }, 0);
    const R = r * (pr + fists) * (1 + 0.07 * q * Math.sin(a * 5 + 1) + 0.05 * q * Math.sin(a * 3 + 2)), z = h * (pz + 0.035 * Math.cos(ph * 2) * (1 - q)) * 1 + 0.9;
    return [Math.cos(a) * R + r * 0.12 * Math.sin(ph) * (1 - q), Math.sin(a) * R + r * 0.1 * Math.cos(ph) * (1 - q), Math.max(0.9, z)];
  };
  const C = { w: 220, h: 220, ax: 110, ay: 170 };
  const o = alone([{ what: 'net', cords: [7, 9, 11, 13][size], thick: 0.62, of }], 0, C, [0, 0, 0], (f) => { f.begin('hid', hid); f.loft(Array.from({ length: 12 }, (_, j) => { const q = 0.02 + (j / 11) * 0.84; return Array.from({ length: 20 }, (__, b) => { const p = of(q, (b / 20) * Math.PI * 2); return [p[0] * 0.93, p[1] * 0.93, p[2] * 0.97 - 0.6] as V3; }); })); });
  const d = o.drawn, n = d.names.indexOf('hid');
  for (let k = 0; k < C.w * C.h; k++) if (d.part[k] === n || (d.px.d[k * 4] === 255 && d.px.d[k * 4 + 1] === 0 && d.px.d[k * 4 + 2] === 255)) for (let c = 0; c < 4; c++) d.px.d[k * 4 + c] = 0;
  return { px: d.px, ax: o.ax, ay: o.ay };
}

/** THE STROKE BEHIND A THING IN THE AIR, straight, `w` of WAYS ways on the screen (0 to the right, then round downward): short as it sets out, long, and then dying where it was. Its end is the anchor. */
export const WAKES = [[44, 0, 0], [120, 0, 0], [120, 0.42, 0.45], [120, 0.74, 0.85]] as const;
export function wake(w: number, stage: number): Loosened {
  const S = 270, a = (w / WAYS) * Math.PI * 2, [long, gone, late] = WAKES[stage], px = new Px(S, S), n = Math.round(long / 2);
  // (a breath of a bow in it: nothing that flies is a ruler)
  const pts = Array.from({ length: n + 1 }, (_, i): [number, number, number] => { const u = i / n, l = -(1 - u) * long, s = 5 * Math.sin(u * Math.PI) * (long / 120); return [S / 2 + Math.cos(a) * l - Math.sin(a) * s, S / 2 + Math.sin(a) * l + Math.cos(a) * s, 0]; });
  brush(px, pts, { wide: 17 * (1 - 0.35 * late) * (long < 60 ? 0.8 : 1), mid: 0.5, gone, late, sign: 1, own: 4, seed: 1, before: null });
  return { px, ax: S / 2, ay: S / 2 };
}
void WIND;
