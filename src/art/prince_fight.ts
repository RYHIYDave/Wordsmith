// THE PRINCE'S NEW FIGHT (floor 17; behind PRINCE_FIGHT, off): the figure that fights it. He is art/prince_anew.ts, a fifth larger, in THE GREAT CLOAK: dark as wine
// while it hangs, burning while he turns. His moves here: One, two, three and the bow; the hand held out, the pair at arm’s length, the parry, run through, the
// fling; the ring of six; the leap the clock catches, one toe, the fall; the mask given; his end. The bake: tools/prince_fight_bake.ts. In the game: act3/prince_fight.gd.
//   WHAT THE GAME TURNS ON BY ITSELF, each a kind of its own in his list of colours (`classOf`): how hot the cloak is; how many rents are in it (six places for them,
//   whole till he is struck); his face gone to grey while another wears it.
import { FOG7, SCARLET7, VELVET7, at3, build, layFog } from './prince_anew';
import type { Told } from './prince_anew';
import { DIES, GARDE, BOW as COIL, HIPS, L0, PA_BODY, PA_MOVES, R0, REST, arms, blade, bonesAt, clamp, feetOf, frameOf, knee, mixP, plant, shake, smooth, through } from './prince_anew_moves';
import type { Extra, PaFrame, PaMove } from './prince_anew_moves';
import { footOn } from './bosses3';
import { Solid7, paint7, ramp7 } from './anew_solid';
import { EIGHT_VIEW } from './facings_turn';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import type { Px } from '../engine/px';
import { stage } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { Bones, Skeleton, V3 } from './skeleton';

export const PF_K = 1.2;
const D = Math.PI / 180, B = PA_BODY;
type P = Partial<Bones>;
type View = keyof typeof EIGHT_VIEW;
export const EMBER7 = ramp7('#1e0718', '#420a20', '#760f20', '#ac1a1e', '#d8321e', '#f45c26', '#ffa648');
/** The rents: how many places there are for them. */
export const RENTS = 6;

/** THE CLOAK at a moment. `open` 0 hanging, 1 level; `lag` how far (degrees) its hem is behind his shoulders as he turns; `wind` where its hem is blown (his forward, left, up);
 * `wide` how far round him it goes; `long`; `aside` how far it stands behind him as the eye sees him, not as he is turned (his body and his legs stay clear before it); `lie`: come down. */
export interface Cloak { open: number; lag: number; wind: V3; wide: number; long: number; aside: number; lie: number }
/** (standing: spread behind him on the side the eye sees it, broad: it is the light he is found by) */
const HANG: Cloak = { open: 0.36, lag: 0, wind: [-22, 3, 0], wide: 92, long: 97, aside: 0.55, lie: 0 };
type Key = readonly [number, Partial<Cloak>];
const mixC = (a: Cloak, b: Cloak, k: number): Cloak => ({ open: a.open + (b.open - a.open) * k, lag: a.lag + (b.lag - a.lag) * k, wind: lerp3(a.wind, b.wind, k), wide: a.wide + (b.wide - a.wide) * k, long: a.long + (b.long - a.long) * k, aside: a.aside + (b.aside - a.aside) * k, lie: a.lie + (b.lie - a.lie) * k });
const cloakKeys = (keys: readonly Key[]) => (t: number): Cloak => {
  if (t <= keys[0][0]) return { ...HANG, ...keys[0][1] };
  for (let i = 0; i + 1 < keys.length; i++) if (t < keys[i + 1][0]) return mixC({ ...HANG, ...keys[i][1] }, { ...HANG, ...keys[i + 1][1] }, smooth(keys[i][0], keys[i + 1][0], t));
  return { ...HANG, ...keys[keys.length - 1][1] };
};
const FLY: Partial<Cloak> = { open: 0.8, lag: -44, wind: [0, 0, 2], wide: 84, long: 94, aside: 1 };
const BACK: Partial<Cloak> = { open: 0.86, wind: [-60, 0, 6], wide: 58, long: 96 };

const upOf = (view: View): number => { const s = stage(EIGHT_VIEW[view], 0, 0, { w: 8, h: 8 }); let best = 1e9, up = 0; for (let d = 0; d < 360; d += 2) { const y = s.at([Math.cos(d * D) * 50, Math.sin(d * D) * 50, 0])[1]; if (y < best) { best = y; up = d; } } return up; };
const ab = Math.abs;
/** (from before him the cloak would be behind him and unseen: it is blown out further to the one side) */
const SHOWN: Partial<Record<View, number>> = { toward: 0.95, front: 0.8, frontL: 0.75 };
const turned = (a: number): number => ((a % 360) + 540) % 360 - 180;

function stuffs(b: Solid7): { burn: number; lining: number; glow: number } {
  return {
    burn: b.stuff({ ramp: EMBER7, gain: 0.86, lift: 0.07, whole: 4, takes: 0 }), lining: b.stuff({ ramp: VELVET7, gain: 1.0, lift: -0.16, hem: 5, whole: 3 }),
    glow: b.stuff({ ramp: EMBER7, gain: 0.4, lift: 0.3, takes: 0, glows: true }),
  };
}
/** Which rent a place on it belongs to, 1 to 6 (0: none), and whether it is that rent's smouldering edge. */
const FINE = 2, NR = 13 * FINE, NC = 36 * FINE, FOLDS = 13;
function rentAt(i0: number, j0: number, lie = 0): [number, boolean] {
  // (down on the floor the cloth has fallen together: none of them gapes)
  if (lie > 0.1) return [0, false];
  // (as told on a net of 13 by 36, whatever the cloth's own is)
  const i = i0 / FINE, j = j0 / FINE, NR = 13;
  for (let k = 0; k < RENTS; k++) {
    const at = 5 + ((k * 13 + 4) % 27), up = NR * (0.4 + 0.4 * hash(k, 3, 9)), w = (1.2 + 2.0 * hash(k, 5, 9)) * ((i + 1 - (NR - up)) / up), jag = 0.7 * (hash(i0, k, 41) - 0.5), off = jag + Math.abs(j + 0.5 / FINE - at - (NR - i) * 0.3 * (hash(k, 7, 9) - 0.5));
    if (i > NR - up && off < w) return [k + 1, off > w - 0.42 || i < NR - up + 0.8];
  }
  return [0, false];
}
export function cloak(b: Solid7, s: Skeleton, c: Cloak, view: View): void {
  const [cf0, , cu0] = s.chest, st = stuffs(b), lie = c.lie, cu = norm(lerp3(cu0, [0, 0, 1], lie)), f0 = norm([cf0[0], cf0[1], 0] as V3, [1, 0, 0]), l0: V3 = [-f0[1], f0[0], 0], cf = norm(lerp3(cf0, f0, lie)), cl = cross(cu, cf);
  const neck: V3 = [s.neck[0], s.neck[1], s.neck[2] + (7 - s.neck[2]) * lie];
  // (which way its middle points: behind him; or behind him as he is seen, on the side his back is on)
  const yaw = Math.atan2(f0[1], f0[0]) / D, up = upOf(view), side = turned((ab(turned(yaw)) < 60 ? 0 : yaw) + 180 - up) > 2 ? 1 : -1, seen = turned(up + side * 78 - (yaw + 180)), aside = c.aside > 0.2 && c.aside < 1 ? Math.max(c.aside, SHOWN[view] ?? 0) : c.aside, to = seen * aside, lag = c.lag * (c.aside > 0 ? side * -1 : 1);
  const cols: V3[][] = [];
  // (lying, as on his drawn page: a dozen folds of uneven width run out from the middle, each a lit flank and a dark one, each to a length of its own: the hem is all steps and points)
  const bent = (u: number): number => u + lie * Math.sin(Math.PI * u) * (0.035 * Math.sin(u * 9.0 + 1.0) + 0.018 * Math.sin(u * 23 + 0.5));
  const plait = (u: number): [number, number] => { const q = Math.min(FOLDS - 1e-4, u * FOLDS + 0.32 * Math.sin(u * 19 + 0.7) * Math.sin(Math.PI * u)); return [Math.floor(q), q - Math.floor(q)]; };
  const ridge = (u: number): number => { const [k, x] = plait(u), at = 0.34 + 0.34 * hash(k, 7, 5); return x < at ? x / at : (1 - x) / (1 - at); };
  const heap = (u: number): number => { const [k, x] = plait(u); return 1 + lie * (0.40 * (hash(k, 3, 5) - 0.5) + 0.13 * Math.sin(u * 5.1 + 2.9) + 0.12 * (hash(k, 9, 5) - 0.4) * (x - 0.5) * 2 + 0.15 * (hash(Math.floor(u * 47), 2, 5) - 0.5)); };
  for (let j = 0; j <= NC; j++) {
    const u = j / NC, a = (180 - c.wide + 2 * c.wide * bent(u) + to) * D, fold = Math.cos(u * Math.PI * 13 + lie * 2.4 * Math.sin(u * 7.3)), step = (c.long * heap(u) * (0.8 + 0.2 * Math.sin(Math.PI * u))) / NR;
    let p = at3(at3(neck, cu, -3.4 - 2.4 * Math.abs(Math.cos(a))), cf, Math.cos(a) * 8.6 - 0.5, cl, Math.sin(a) * 13.2);
    const col = [p];
    for (let i = 1; i <= NR; i++) {
      const v = i / NR, q = a + lag * D * v ** 1.2, o: V3 = add(mul(f0, Math.cos(q)), mul(l0, Math.sin(q))), w = v ** 1.3 / 14;
      const th = (6 + 84 * c.open * (0.45 + 0.55 * Math.min(1, v * 1.6)) + (1 - c.open) * 9 * v) * D;
      let d: V3 = norm(add([o[0] * Math.sin(th), o[1] * Math.sin(th), -Math.cos(th) + c.wind[2] * w], add(mul(f0, c.wind[0] * w), mul(l0, c.wind[1] * w)))), n: V3 = add(p, mul(d, step));
      if (n[2] < 0.9) { d = norm([d[0] + o[0] * 0.7, d[1] + o[1] * 0.7, 0], o); n = [p[0] + d[0] * step, p[1] + d[1] * step, 0.9 + 0.5 * ((j >> 1) % 2)]; }
      p = n; col.push(n);
    }
    for (let i = 1; i <= NR; i++) { const v = i / NR, q = a + lag * D * v, amp = (1.2 + 5.2 * v) * fold * (0.95 - 0.45 * c.open); col[i] = add(col[i], [(Math.cos(q) * f0[0] + Math.sin(q) * l0[0]) * amp, (Math.cos(q) * f0[1] + Math.sin(q) * l0[1]) * amp, c.open * amp * 0.8]); if (col[i][2] < 0.8) col[i] = [col[i][0], col[i][1], 0.8];
      if (lie > 0) { const rise = lie * Math.min(1, v * 3.2) * (1 - 0.35 * v) * (4 + 5 * hash(plait(u)[0], 4, 5)) * ridge(u); col[i] = [col[i][0], col[i][1], col[i][2] * (1 - lie) + 0.8 * lie + rise]; } }
    cols.push(col);
  }
  for (let j = 0; j < NC; j++) for (let i = 0; i < NR; i++) {
    // (down on the floor the light no longer tells the folds: each has its lit flank, its dark one, and here and there a streak along it)
    const uu = (j + 0.5) / NC, [k, x] = plait(uu), at = 0.34 + 0.34 * hash(k, 7, 5), told = x < at ? 0.02 + 0.2 * hash(k, 11, 5) : -0.34 - 0.12 * hash(k, 13, 5), streak = hash(j, 17, 5) > 0.72 && i > NR * (0.2 + 0.5 * hash(j, 19, 5)) ? (x < at ? -0.24 : 0.2) : 0;
    const u = ((j / FINE) % 5.54) / 5.54, dk = ((u < 0.5 ? 0.06 : -0.07) + (i === 0 ? -0.05 : 0)) * (1 - lie) + lie * (told + streak), rim = j < FINE || j >= NC - FINE, [r, e] = rentAt(i, j, lie), name = r ? `${e ? 'edge' : 'rent'}${r}` : 'cloak';
    b.quad(name, st.lining, cols[j][i], cols[j + 1][i], cols[j + 1][i + 1], cols[j][i + 1], rim ? dk - 0.12 : dk, st.burn, [j / NC, i / NR, (j + 1) / NC, (i + 1) / NR]);
  }
  void st.glow;
  const gold = b.stuff({ ramp: ramp7('#2a1232', '#5c2a30', '#985618', '#d08f22', '#f4c844', '#ffec96', '#fffce6'), gain: 1.4, lift: 0.15, gloss: 0.95, shine: 1, least: 2 });
  for (const j of [0, NC]) b.ball(`clasp${j}`, gold, at3(cols[j][0], cf, 1.4), mul(cf, 1.3), mul(cl, 1.7), mul(cu, 1.7), 3, 6);
}
/** His face gone: the grey stands where the mask was. */
function faceless(b: Solid7, s: Skeleton): void {
  const nm = b.partNames();
  for (const q of b.tris) if (/^mask/.test(nm[q.g])) (q as { p: unknown }).p = [s.neck, s.neck, s.neck];
  for (let i = b.dots.length - 1; i >= 0; i--) if (/^mask/.test(nm[b.dots[i].on])) b.dots.splice(i, 1);
  const fog = b.stuff({ ramp: FOG7, gain: 1.2, lift: 0.05, soft: 0.9 }), [ff, fl, fu] = s.face;
  b.ball('grey', fog, at3(s.head, ff, 1.5, fu, -1), mul(ff, 4.6), mul(fl, 4.4), mul(fu, 6.2), 5, 8);
}

// --- his poses (forward, left, up from each shoulder: his hands) --------------------------------------------------------------------------------------------
type Foot = readonly [number, number, number, number, number?];
const feet = (l: Foot, r: Foot): P => ({ ...footOn(B, 'L', { at: [l[0], l[1]], turn: l[2], pitch: l[3], on: 'toe' }, l[4] ?? 0), ...footOn(B, 'R', { at: [r[0], r[1]], turn: r[2], pitch: r[3], on: 'toe' }, r[4] ?? 0) });
const CUT_A: P = { ...arms({ px: -8, pz: -7, yaw: 10, twist: -40, pitch: 0, bend: -8, faceUp: 4, ...knee(30, -10) }, [16, 14, 2], [-6, -25, 12], -30, 30), ...blade(-120, 16), ...feet([-14, 10, 40, 20], [14, -8, -10, 10]) };
/** Its blow: the blade goes by before him, the whole back behind it; and it goes on round. */
const CUT_M: P = { ...arms({ px: 10, pz: -13, yaw: 6, twist: 22, pitch: 14, bend: 10, side: -4, faceTurn: -14, faceUp: 4, ...knee(30, -10) }, [-10, 25, 6], [27, 0, -2], -30, -6), ...blade(20, -4), ...feet([-28, 12, 50, 44], [36, -4, -6, 2]) };
const CUT_B: P = { ...arms({ px: 14, pz: -14, yaw: 14, twist: 46, pitch: 14, bend: 12, side: -4, faceTurn: -20, faceUp: 4, ...knee(30, -10) }, [-14, 24, 6], [20, 14, -4], -30, -20), ...blade(112, -6), ...feet([-30, 12, 50, 46], [34, -4, -6, 2]) };
/** Turning, at `yaw`: both arms out, the blade level round him, one toe down. */
const spun = (yaw: number, lift: number, foot: number): P => { const w = (x: number, y: number): [number, number] => { const a = (yaw - 40) * D; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }, L = w(2, 3), Rr = w(-16 - 4 * foot, -12), A = yaw * D, v = (x: number, y: number, z: number): V3 => [x * Math.cos(A) - y * Math.sin(A), x * Math.sin(A) + y * Math.cos(A), z]; return { ...arms({ px: 2, pz: lift, yaw, twist: 20, pitch: 3, bend: -12, side: 5, faceUp: 5, faceTurn: yaw - 16, ...knee(20, -20) }, v(-10, 24, 13), v(6, -27, 6), -30, 10), ...blade(yaw - 86, 6), ...feet([L[0], L[1], yaw + 20, 52], [Rr[0], Rr[1], yaw - 30, 60, 22]) }; };
const LINE_B: P = { px: 22, py: -1, pz: -20, yaw: 14, twist: 8, pitch: 34, bend: 7, side: -2, faceTurn: -4, faceUp: 3, faceTilt: 0, ...knee(64, 2) };
const LINE: P = { ...arms(LINE_B, [-24, 10, -3], [31.4, 1, -1.5], -10, 4), ...blade(0, -3), ...feet([-30, 5, 70, 40], [55, -3, -4, 0]) };
const LINE2: P = { ...arms({ ...LINE_B, px: 27, pz: -23, pitch: 37 }, [-25, 10, 1], [31.4, 1, -2], -10, 4), ...blade(0, -4), ...feet([-30, 5, 70, 40], [55, -3, -4, 0]) };
const BOWED: P = { ...arms({ px: -10, pz: -10, yaw: -10, pitch: 34, bend: 40, faceTurn: 2, faceUp: -18, ...knee(20, -14) }, [16, -14, -6], [-16, -24, 2], -30, 30), ...blade(-158, 4), ...feet([-34, 9, 34, 40], [20, -6, -6, 0]) };
const OFFER: P = { ...arms({ px: 2, pz: -11, yaw: -6, twist: -12, pitch: 14, bend: 22, faceTurn: 0, faceUp: 18, faceTilt: -10, ...knee(26, -12) }, [29, 2, 3], [-14, -24, 6], -10, 30), ...blade(-160, 30), ...feet([26, 8, 10, 0], [-26, -8, -40, 40]) };
const HOLD: P = { ...arms({ px: 0, pz: 1, yaw: 6, twist: 6, pitch: 2, bend: -10, faceTurn: 2, faceUp: -10, faceTilt: -10, side: 4 }, [22, 9, 0], [16, -20, 14], -40, 0), ...blade(-24, 66), ...feet([10, 7, 10, 30], [-12, -7, -30, 50, 4]) };
const STUCK: P = { ...arms({ px: 9, pz: -5, yaw: 4, twist: 8, pitch: 12, bend: -26, faceUp: 34, faceTilt: 10 }, [18, 18, 14], [10, -22, 18], -40, 0), ...blade(-60, 60), ...feet([14, 9, 14, 20], [-14, -8, -30, 50]) };
const FLING: P = { ...arms({ px: 16, pz: -10, yaw: -10, twist: -40, pitch: 16, bend: 14, faceUp: 6, ...knee(30, -20) }, [30, 0, 5], [-12, -25, 8], -10, 20), ...blade(-140, 18), ...feet([34, 8, 4, 0], [-26, -9, -40, 50]) };
const TOE: P = { ...arms({ px: 22, pz: 0, yaw: 6, twist: 10, pitch: 50, bend: 2, faceUp: 44, faceTurn: 0, ...knee(20, 0) }, [-20, 22, 6], [31, -1, 2], -20, 4), ...blade(0, 2), ...feet([-52, 6, 10, 70, 46], [12, -3, -4, 58]) };
const LEAP: P = { ...TOE, pz: 14, pitch: 34, rfz: (TOE.rfz as number) + 16 };
const TIP: P = { ...arms({ px: 38, pz: -15, yaw: -4, twist: -24, pitch: 54, bend: 22, side: 10, faceUp: 30, faceTilt: 16, ...knee(20, 0) }, [18, 22, -6], [12, -27, 6], -20, 20), ...blade(-70, 36), ...feet([54, 12, 16, 0, 5], [6, -4, -10, 60]) };
const HURT: P = { ...arms({ px: -20, pz: -9, pitch: -30, bend: -28, twist: -18, yaw: 6, faceUp: 30, faceTilt: 12, ...knee(20, -10) }, [2, 24, 16], [-6, -26, 12], -30, 20), ...blade(-100, 40), ...feet([18, 9, 14, -20, 9], [-22, -9, -30, 20]) };
// (down on one knee, his weight on the rapier's hilt, his head hanging)
const KNEEL: P = { ...arms({ px: -8, pz: -34, yaw: -6, twist: 6, pitch: 24, bend: 26, faceUp: -26, faceTilt: 8, ...knee(20, -10) }, [16, 14, -16], [22, -10, -4], -30, 20), ...blade(-10, -58), ...feet([16, 9, 14, 0], [-34, -8, -20, 78]) };
const TOFACE: P = { ...arms({ px: 0, pz: -2, yaw: -6, twist: -4, pitch: 2, bend: 6, faceUp: -8, faceTurn: 4 }, [14, -9, 15], [-6, -22, -8], -50, 20), ...blade(-120, -14), ...feet([12, 8, 14, 14], [-12, -8, -30, 34]) };
const GIVE: P = { ...arms({ px: 2, pz: -3, yaw: -4, twist: -10, pitch: 4, bend: 2, faceUp: 2, faceTurn: 4 }, [26, 4, 12], [-6, -22, -6], -20, 20), ...blade(-120, -14), ...feet([16, 8, 14, 10], [-16, -8, -34, 36]) };
const WOUND: P = { ...arms({ px: -10, pz: -8, yaw: 40, twist: 34, pitch: -8, bend: -14, faceUp: 6, faceTurn: 0, ...knee(40, -10) }, [-6, 24, 18], [14, -20, 2], -30, 20), ...blade(-40, 10), ...feet([-14, 11, 50, 20], [16, -8, -6, 10]) };

/** A move of this fight: his bones and his coat as art/prince_anew_moves.ts has them, and his cloak. `mask`: off his face from this second on, in his hand till `flies`. */
export interface PfMove extends PaMove { cloak: (t: number) => Cloak; mask?: readonly [number, number]; blade?: boolean }
const T1 = TILE3;
const move = (name: string, fps: number, long: number, keys: readonly (readonly [number, P])[], cl: readonly Key[], more: Partial<PfMove> = {}, strike?: readonly [number, number]): PfMove => ({ name, fps, n: Math.round(long * fps), long, pose: through(keys, strike), cloak: cloakKeys(cl), strike, ...more });
const TWO = 0.967, LAND = 1.6, OFF = 1.5;
export const TIMES = { one: 0.4, two: TWO, off: OFF, land: LAND };
const walk0 = PA_MOVES.walk, idle0 = PA_MOVES.idle, dart0 = PA_MOVES.dart, die0 = PA_MOVES.die;
const PAIR: P = { ...arms({ px: 3, pz: -12, yaw: 14, twist: 22, pitch: 22, bend: 12, faceTurn: 0, faceUp: -16, faceTilt: -8, side: 5 }, [28.5, 2, -12], [-16, -22, 14], -10, 10), ...blade(-150, 40), ...feet([14, 7, 10, 20], [-20, -7, -34, 50, 4]) };
const pairPose = (t: number): P => { const a = (t / 0.8) * 2 * Math.PI; return { ...PAIR, pz: -12 + 2 * Math.sin(2 * a), roll: 3 * Math.sin(a), ...feet([14 + 8 * Math.sin(a), 7, 10, 24, Math.max(0, 7 * Math.cos(a))], [-20 - 8 * Math.sin(a), -7, -34, 46, 4 + Math.max(0, -7 * Math.cos(a))]) }; };
const PARRY: P = { ...arms({ px: -11, pz: -9, yaw: 26, twist: 26, pitch: -4, bend: -9, faceTurn: 0, faceUp: 2, ...knee(50, 4) }, [-16, 18, 12], [23, 4, 10], -40, 10), ...blade(78, 38), ...feet([-20, 9, 60, 30], [20, -5, -6, 4]) };
const PARRY0: P = { ...PARRY, px: -5, wAz: 10, wEl: 20 };
const TURN = 0.7;
export const PF_MOVES: Record<string, PfMove> = {
  idle: { ...idle0, name: 'pf_idle', fps: 5, n: 12, cloak: (t) => ({ ...HANG, wind: [-22 + 4 * Math.sin((t / 2.4) * 2 * Math.PI), 4 * Math.cos((t / 2.4) * 2 * Math.PI), 0] }) },
  // (his walk is calm: his coat and his cloak are carried, two things move)
  walk: { ...walk0, name: 'pf_walk', cloak: (t) => ({ ...HANG, open: 0.4, wind: [-46, 5 * Math.sin((t / 0.4) * 2 * Math.PI), 0], wide: 80 }) },
  dart: { ...dart0, name: 'pf_dart', fps: 15, n: 12, cloak: cloakKeys([[0, {}], [0.2, { ...FLY, open: 0.6 }], [0.45, FLY], [0.66, { ...FLY, open: 0.5, aside: 0.5 }], [0.8, {}]]) },
  three: move('pf_three', 20, 1.9, [
    [0, GARDE], [0.15, { ...CUT_A, bend: -4 }], [0.333, { ...CUT_A, bend: -16, twist: -52, px: -12, wAz: -138 }], [TIMES.one, CUT_M], [0.52, CUT_B], [0.6, { ...CUT_B, px: 16, pz: -16, wAz: 122 }],
    [0.833, { ...spun(196, 3, 0.6), wAz: 96 }], [TWO, spun(388, 7, 1)], [1.06, spun(398, 2, 0.5)],
    [1.22, { ...COIL, yaw: 66 + 360, faceTurn: 354, wAz: 360, pz: -14 }], [1.42, { ...shake({ ...COIL, bend: -22, px: -25 }, 1), yaw: 66 + 360, faceTurn: 354, wAz: 360 }], [OFF, { ...HIPS, yaw: 390, faceTurn: 354, wAz: 360 }],
    [LAND, { ...LINE, yaw: 374, faceTurn: 356, wAz: 360 }], [LAND + 0.08, { ...LINE2, yaw: 374, faceTurn: 356, wAz: 360 }], [1.9, { ...LINE2, px: 25, yaw: 374, faceTurn: 356, wAz: 360 }],
  ], [[0, {}], [0.3, { open: 0.3, wind: [-30, 0, 0] }], [0.44, { open: 0.6, lag: 40, wind: [-40, -14, 6], wide: 78 }], [0.7, { ...FLY, open: 0.7, aside: 0.7 }], [0.9, FLY], [1.08, { ...FLY, open: 0.66 }], [1.3, { open: 0.2, wind: [-26, 0, 0], wide: 90 }], [OFF, { open: 0.2, wind: [-30, 0, 0], wide: 80 }], [LAND, BACK], [1.74, { ...BACK, open: 0.7 }], [1.9, { ...BACK, open: 0.4, wind: [-44, 0, 2] }]],
  { blade: true, go: (t) => T1 * (t > 0.2 && t < 0.42 ? 3.6 : t > 0.6 && t < 0.98 ? 2.4 : t > OFF && t < LAND ? 28 : t > LAND && t < 1.82 ? 5 : 0) }, [OFF, LAND]),
  bow: move('pf_bow', 15, 1.0, [[0, { ...LINE2, px: 25 }], [0.2, { ...mixP(LINE2, BOWED, 0.5), pz: -8 }], [0.34, BOWED], [0.55, { ...BOWED, bend: 43, pz: -11 }], [0.76, BOWED], [1.0, {}]], [[0, { ...BACK, open: 0.4, wind: [-44, 0, 2] }], [0.34, { open: 0.1, wind: [-34, 0, 4], wide: 78 }], [0.76, { open: 0.08, wind: [-30, 0, 2], wide: 80 }], [1.0, {}]]),
  offer: move('pf_offer', 15, 0.8, [[0, {}], [0.18, { ...arms({ pz: -4, bend: -6, faceUp: 8, yaw: -6 }, [12, 20, 14], [-4, -24, 8], -20, 20), ...blade(-130, 40) }], [0.42, OFFER], [0.8, { ...OFFER, bend: 24, pz: -12 }]], [[0, {}], [0.2, { open: 0.3, wind: [-20, 20, 0] }], [0.45, { open: 0.13, wind: [-24, 4, 0] }], [0.8, { open: 0.11, wind: [-22, 0, 0] }]]),
  // (the dance: the hero at his hand's end, he bent toward them, his cloak flung out behind him as they turn)
  pair: { name: 'pf_pair', fps: 10, n: 8, long: 0.8, loop: true, pose: pairPose, cloak: (t) => ({ ...HANG, open: 0.62, wind: [-58, 12 * Math.sin((t / 0.8) * 2 * Math.PI), 9 + 3 * Math.cos((t / 0.8) * 2 * Math.PI)], wide: 60 }) } as PfMove,
  // (a blow from before him met: the blade thrown across, the weight on the hind foot)
  parry: move('pf_parry', 20, 0.4, [[0, PARRY0], [0.06, PARRY], [0.16, shake(PARRY, 1, 0.8)], [0.4, {}]], [[0, {}], [0.08, { open: 0.3, lag: 30, wind: [14, 12, 0] }], [0.4, {}]]),
  stuck: move('pf_stuck', 15, 0.8, [[0, HOLD], [0.08, STUCK], [0.2, shake({ ...STUCK, bend: -30 }, 1, 0.8)], [0.32, shake(STUCK, 2, 0.8)], [0.55, { ...HURT, px: -6, pitch: 6, bend: 16, faceUp: -10 }], [0.8, {}]], [[0, { open: 0.5, wide: 100 }], [0.1, { open: 0.6, wind: [24, 0, 4], wide: 80 }], [0.35, { open: 0.24, wind: [6, 0, 0] }], [0.8, {}]]),
  fling: move('pf_fling', 15, 0.6, [[0, HOLD], [0.1, { ...HOLD, twist: 40, bend: -16, px: -4 }], [0.2, FLING], [0.36, { ...FLING, twist: -46, bend: 18 }], [0.6, {}]], [[0, { open: 0.6, wide: 100, lag: 20 }], [0.2, { open: 0.56, lag: 60, wind: [-20, 0, 4], wide: 90 }], [0.6, {}]]),
  whirl: { name: 'pf_whirl', fps: 15, n: 10, long: TURN - 0.7 / 21, loop: true, pose: (t) => ({ ...spun((t / (10 / 15)) * 360, 5 + 2 * Math.sin((t / (10 / 15)) * 4 * Math.PI), 1) }), cloak: () => ({ ...HANG, ...FLY }) } as PfMove,
  leap: move('pf_leap', 20, 0.3, [[0, { ...COIL, bend: -12 }], [0.08, HIPS], [0.2, LEAP], [0.3, { ...LEAP, pz: 9 }]], [[0, { open: 0.2, wind: [-30, 0, 0] }], [0.2, { open: 0.86, wind: [-50, 0, 12], wide: 56 }], [0.3, { open: 0.92, wind: [-40, 0, 9], wide: 52 }]], { blade: true }),
  toe: { name: 'pf_toe', fps: 12, n: 8, long: 8 / 12, loop: true, pose: (t) => { const a = (t / (8 / 12)) * 2 * Math.PI; return { ...TOE, roll: 5 * Math.sin(a), side: 4 * Math.sin(a), wEl: 2 + 5 * Math.sin(a + 1), pitch: 50 + 2 * Math.sin(2 * a), lfz: (TOE.lfz as number) + 3 * Math.sin(a) }; }, cloak: () => ({ ...HANG, open: 0.92, wind: [-40, 0, 9], wide: 52 }) } as PfMove,
  tip: move('pf_tip', 20, 0.3, [[0, TOE], [0.12, { ...TOE, pz: -4, pitch: 58, side: 9 }], [0.3, TIP]], [[0, { open: 0.92, wind: [-40, 0, 9], wide: 52 }], [0.3, { open: 0.8, wind: [-14, 0, 8], wide: 62 }]]),
  cut: move('pf_cut', 12, 1.7, [[0, TIP], [0.1, HURT], [0.3, { ...HURT, px: -26, pz: -13 }], [0.55, KNEEL], [0.8, { ...KNEEL, bend: 30 }], [1.05, { ...KNEEL, bend: 24, faceTurn: 16 }], [1.2, { ...KNEEL, bend: 28, faceTurn: -14 }], [1.7, {}]], [[0, { open: 0.8, wind: [-14, 0, 8], wide: 62 }], [0.1, { ...FLY, open: 0.8, lag: 20 }], [0.4, { open: 0.3, wind: [10, 0, 0] }], [0.7, { open: 0.08, wind: [-10, 0, 0], long: 90 }], [1.7, {}]]),
  give: move('pf_give', 15, 1.2, [[0, {}], [0.24, TOFACE], [0.36, TOFACE], [0.56, GIVE], [0.8, { ...GIVE, bend: 0, pz: -2 }], [0.94, WOUND], [1.02, FLING], [1.2, { ...FLING, twist: -46 }]], [[0, {}], [0.6, { wind: [-24, 0, 0] }], [0.94, { open: 0.3, lag: -30, wind: [-20, 0, 0] }], [1.04, { open: 0.5, lag: 50, wind: [-20, 0, 3], wide: 90 }], [1.2, { open: 0.36, lag: 30, wind: [-20, 0, 0] }]], { mask: [0.34, 1.0] }),
  // (his end: his own (art/prince_anew_moves.ts), and the cloak comes down with the coat)
  die: { ...die0, name: 'pf_die', fps: 10, n: 37, cloak: cloakKeys([[0, {}], [0.1, { open: 0.5, wind: [14, 0, 4], wide: 90 }], [0.4, { open: 0.1, wind: [-16, 0, 0] }], [1.3, { open: 0.08, wind: [-10, 0, 0], long: 88 }], [1.6, { open: 0.16, wind: [-10, 0, 0], long: 84 }], [2.1, { open: 0.5, lag: -50, wide: 130, long: 78 }], [2.55, { open: 0.3, wide: 150, long: 78, lie: 0.3 }], [3.1, { open: 0.5, wide: 166, long: 76, lie: 1, wind: [-10, 4, 0] }], [3.7, { open: 0.5, wide: 166, long: 76, lie: 1, wind: [-10, 4, 0] }]]) },
};
export const PF_LISTS = Object.keys(PF_MOVES);
void L0; void R0; void feetOf; void plant; void clamp;

/** Each dot's kind (0 as it is painted): 1 the cloak's outer side; 2 to 7 a rent in it; 8 to 13 that rent's edge; 14 the mask on his face. And which of seven tones it is. */
export interface PaintedPf { px: Px; ax: number; ay: number; kind: Uint8Array; tone: Int8Array; mask: [number, number] | null; head: [number, number]; top: number }
export function paintPf(mv: string, i: number, view: View): PaintedPf {
  const m = PF_MOVES[mv], base: PaFrame = frameOf(m, i), t = base.t, x: Extra = { ...base.x, warn: 0 }, c = m.cloak(t), off = m.mask !== undefined && t >= m.mask[0] - 1e-6, told: Told = {};
  if (off && t < (m.mask as readonly number[])[1]) { told.gift = [0.86, -0.42, 0.2]; told.giftBig = 1.05; told.palm = [0.3, 0, 1]; }
  const fr: PaFrame = { ...base, m: { ...m, name: mv === 'die' ? 'die' : m.name } as PaMove, x }, { b } = build(fr, told), s = fr.s, st0 = stage(EIGHT_VIEW[view], 0, 0, { w: 8, h: 8 });
  if (off) faceless(b, s);
  // (the coat's skirts fly less under the cloak, or they would come through it)
  if (c.aside > 0) { const nm = b.partNames(), o = s.pelvis, wh = s.waist[2], q = 1 - 0.38 * c.aside, dn = 9 * c.aside; for (const q0 of b.tris) if (/^skirt/.test(nm[q0.g])) (q0 as { p: unknown }).p = q0.p.map((p) => { const u = Math.max(0, Math.min(1, (wh - p[2] + 26) / 40)); return [o[0] + (p[0] - o[0]) * q, o[1] + (p[1] - o[1]) * q, Math.max(1, p[2] - dn * (1 - u * 0.4))] as V3; }); }
  // (his things lie on the cloth, not in it)
  if (c.lie > 0) { const nm = b.partNames(), up = b.tris.map((q) => (/^(blade|grip|pommel|hilt|quillon|shell)/.test(nm[q.g]) ? 11.5 : 9.5) * c.lie); b.tris.forEach((q0, i) => { (q0 as { p: unknown }).p = q0.p.map((p) => [p[0], p[1], p[2] + up[i]] as V3); }); for (const q of b.dots) q.p = [q.p[0], q.p[1], q.p[2] + 9.5 * c.lie]; }
  cloak(b, s, c, view);
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, PF_K));
  for (const q of b.dots) q.p = mul(q.p, PF_K);
  for (const g of b.glows) { g.a = mul(g.a, PF_K); g.b = mul(g.b, PF_K); g.r *= PF_K; }
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [X, Y] = st0.at(p); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  // (as he dies the grey goes up in one tall column of its own: godot/scripts/prince_fog.gd)
  const fog = (mv === 'three' && t > OFF) || (mv === 'die' && t > 1.35) ? [] : fr.fog.map((p) => ({ ...p, p: mul(p.p, PF_K), q: mul(p.q, PF_K), r: p.r * PF_K }));
  for (const p of fog) { const [X, Y] = st0.at(p.p); x0 = Math.min(x0, X - p.r); x1 = Math.max(x1, X + p.r); y0 = Math.min(y0, Y - p.r); y1 = Math.max(y1, Y + p.r); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 6), ay = on(Math.ceil(-y0) + 6), W = ax + Math.ceil(x1) + 6, H = ay + Math.ceil(y1) + 6, st = stage(EIGHT_VIEW[view], ax, ay, { w: W, h: H });
  const dr = paint7(b, st, [], W, H, null), kind = new Uint8Array(W * H), was = dr.px.d.slice();
  layFog(dr.px, st, dr.z, fog);
  const ember = new Map(EMBER7.map((c7, k) => [(c7[0] << 16) | (c7[1] << 8) | c7[2], k])), tone = new Int8Array(W * H);
  for (let k = 0; k < W * H; k++) {
    const p = dr.piece[k];
    if (p < 0 || !dr.px.d[k * 4 + 3]) continue;
    if (was[k * 4] !== dr.px.d[k * 4] || was[k * 4 + 1] !== dr.px.d[k * 4 + 1] || was[k * 4 + 2] !== dr.px.d[k * 4 + 2]) continue;
    const n = dr.names[p], col = (was[k * 4] << 16) | (was[k * 4 + 1] << 8) | was[k * 4 + 2], e = ember.get(col);
    if (/^(cloak|rent|edge)/.test(n)) { const r = n === 'cloak' ? 0 : Number(n.slice(4)); if (e !== undefined) { kind[k] = r === 0 ? 1 : n[0] === 'r' ? 1 + r : 7 + r; tone[k] = e; } else if (r) { kind[k] = n[0] === 'r' ? 1 + r : 7 + r; tone[k] = 0; } }
    else if (/^mask/.test(n)) { kind[k] = 14; const l = 0.3 * was[k * 4] + 0.59 * was[k * 4 + 1] + 0.11 * was[k * 4 + 2]; tone[k] = Math.max(0, Math.min(6, Math.floor(l / 37))); }
  }
  // (the dark line round him goes with the cloth it goes round)
  for (let k = W + 1; k < W * H - W - 1; k++) if (dr.piece[k] < 0 && was[k * 4 + 3]) { let of = 0, other = false; for (const q of [k - 1, k + 1, k - W, k + W, k - W - 1, k - W + 1, k + W - 1, k + W + 1]) if (dr.piece[q] >= 0) { if (kind[q] >= 2 && kind[q] <= 7) of = kind[q]; else if (kind[q] < 8 || kind[q] > 13) other = true; } if (of && !other) { kind[k] = of; tone[k] = 0; } }
  let top = H;
  for (let k = 0; k < W * H && top === H; k++) if (dr.px.d[k * 4 + 3]) top = Math.floor(k / W);
  const hd = st.at(mul(s.head, PF_K)) as [number, number];
  return { px: dr.px, ax, ay, kind, tone, mask: x.off === null && !off ? (st.at(mul(at3(s.head, s.face[0], 6), PF_K)) as [number, number]) : null, head: hd, top };
}
/** THE SHEET HIS BLADE SWEEPS: its root and its point, sixty times a second, from the floor point he stands on, as `view` sees it. */
export function bladePath(mv: string, view: View): number[][] {
  const m = PF_MOVES[mv], st = stage(EIGHT_VIEW[view], 0, 0, { w: 8, h: 8 }), out: number[][] = [];
  for (let t = 0; t <= m.long + 1e-6; t += 1 / 60) { const s = bonesAt(m, t), a = st.at(mul(at3(s.handR, s.point, 6), PF_K)), z = st.at(mul(at3(s.handR, s.point, 58), PF_K)); out.push([a[0], a[1], z[0], z[1]].map((v) => Math.round(v))); }
  return out;
}
void DIES; void norm; void SCARLET7;
