// THE PRINCE'S NEW FIGHT, DRAWN: the figures in it (tools/prince_fight_drawn.py lays them out over his hall). Nothing of this is in the game.
//   npx tsx tools/prince_fight_drawn.ts <out dir> [names]     one picture an actor, and actors.json: where its floor point is in it, and where his things are
// HE IS HIS LIVE FIGURE (art/prince_anew.ts), a fifth larger, and one thing more that is his alone: THE GREAT CLOAK (`cloak`), dark as wine while it hangs,
// a burning wheel when he turns: the air of his turning fans it, and it is the light he fights by. Its lining is black.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { FOG7, SCARLET7, VELVET7, at3, build, layFog, maskSolid } from '../src/art/prince_anew';
import type { Told } from '../src/art/prince_anew';
import { PA_BODY, PA_MOVES, REST, arms, bonesAt, frameOf, smooth } from '../src/art/prince_anew_moves';
import type { Extra, PaFrame, PaMove } from '../src/art/prince_anew_moves';
import { footOn } from '../src/art/bosses3';
import { Solid7, paint7, ramp7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { paintMobOn } from '../src/art/new_mobs3';
import { PC_CANVAS } from '../src/art/prince';
import { PRINCE } from '../src/art/prince_moves';
import { stage } from '../src/art/skin';
import { add, cross, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { Bones, Skeleton, V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const D = Math.PI / 180, B = PA_BODY;
type P = Partial<Bones>;
const blade = (az: number, el: number): P => ({ wAz: az, wEl: el, wRoll: 0 });
const knee = (l: number, r: number): P => ({ lk: l, rk: r });
type Foot = readonly [number, number, number, number, number?];   // forward, left, turn, pitch, how high it is off the floor
const feet = (l: Foot, r: Foot): P => ({ ...footOn(B, 'L', { at: [l[0], l[1]], turn: l[2], pitch: l[3], on: 'toe' }, l[4] ?? 0), ...footOn(B, 'R', { at: [r[0], r[1]], turn: r[2], pitch: r[3], on: 'toe' }, r[4] ?? 0) });
/** Out of the pose `a` into `b` in `secs`, the coat following; the last picture of it. */
const into = (name: string, a: P, b: P, secs = 0.2, x: Partial<Extra> = {}): PaFrame => {
  const A = { ...REST, ...a } as unknown as Record<string, number>, Z = { ...REST, ...b } as unknown as Record<string, number>, n = Math.round(secs * 30) + 1;
  const m: PaMove = { name: `d:${name}`, fps: 30, n, long: secs, x: () => x, pose: (t) => { const k = smooth(0, secs, t), o: Record<string, number> = {}; for (const f of Object.keys(Z)) if (typeof Z[f] === 'number') o[f] = A[f] + (Z[f] - A[f]) * k; return o as P; } };
  return frameOf(m, n - 1);
};
const fr = (mv: string, i: number) => (): PaFrame => frameOf(PA_MOVES[mv], i);

const EMBER7 = ramp7('#1e0718', '#420a20', '#760f20', '#ac1a1e', '#d8321e', '#f45c26', '#ffa648');
/** THE GREAT CLOAK. `open` 0 hanging, 1 level; `lag` how far (degrees) its hem is behind his shoulders as he turns; `wind` where the hem is blown; `wide` how far round him it goes. */
interface Cloak { open?: number; lag?: number; wind?: V3; wide?: number; tears?: number; long?: number; to?: number; hot?: number; mid?: number; up?: number }
function cloak(b: Solid7, s: Skeleton, c: Cloak): void {
  const { open = 0.12, lag = 0, wind = [-10, 0, 0], wide = 112, tears = 0, long = 98, hot = 0 } = c;
  const [cf, cl, cu] = s.chest, burn = b.stuff({ ramp: EMBER7, gain: 1.05, lift: -0.2 + 0.2 * hot, whole: 4, takes: 0.4 }), lining = b.stuff({ ramp: VELVET7, gain: 1.0, lift: -0.16, hem: 5, whole: 3 });
  // (where it is torn its edges smoulder: that is how he is known among the others)
  const glow = b.stuff({ ramp: EMBER7, gain: 0.5, lift: 0.42, takes: 0, glows: true });
  const NR = 13, NC = 36, f0 = norm([cf[0], cf[1], 0] as V3, [1, 0, 0]), l0: V3 = [-f0[1], f0[0], 0];
  const to = c.up === undefined ? (c.to ?? 0) : c.up + (c.mid ?? 0) - 180 - Math.atan2(f0[1], f0[0]) / D;
  const cols: V3[][] = [];
  for (let j = 0; j <= NC; j++) {
    const u = j / NC, a = (180 - wide + 2 * wide * u + to) * D, fold = Math.cos(u * Math.PI * 2 * 6.5), step = (long * (0.8 + 0.2 * Math.sin(Math.PI * u))) / NR;
    let p = at3(at3(s.neck, cu, -3.4 - 2.4 * Math.abs(Math.cos(a))), cf, Math.cos(a) * 8.6 - 0.5, cl, Math.sin(a) * 13.2);
    const col = [p];
    for (let i = 1; i <= NR; i++) {
      const v = i / NR, q = a + lag * D * v ** 1.2, o: V3 = add(mul(f0, Math.cos(q)), mul(l0, Math.sin(q)));
      const th = (6 + 84 * open * (0.45 + 0.55 * Math.min(1, v * 1.6)) + (1 - open) * 9 * v) * D, w = v ** 1.3 / 14;
      let d: V3 = norm([o[0] * Math.sin(th) + wind[0] * w, o[1] * Math.sin(th) + wind[1] * w, -Math.cos(th) + wind[2] * w]);
      let n: V3 = add(p, mul(d, step));
      if (n[2] < 0.9) { d = norm([d[0] + o[0] * 0.7, d[1] + o[1] * 0.7, 0], o); n = [p[0] + d[0] * step, p[1] + d[1] * step, 0.9 + 0.5 * (j % 2)]; }
      p = n; col.push(n);
    }
    // (its folds, deeper toward the hem; shallower as it flies)
    for (let i = 1; i <= NR; i++) { const v = i / NR, q = a + lag * D * v, amp = (1.2 + 5.2 * v) * fold * (0.95 - 0.45 * open); col[i] = add(col[i], [Math.cos(q) * f0[0] * amp + Math.sin(q) * l0[0] * amp, Math.cos(q) * f0[1] * amp + Math.sin(q) * l0[1] * amp, open * amp * 0.8]); if (col[i][2] < 0.8) col[i][2] = 0.8; }
    cols.push(col);
  }
  // (torn: long rents up from the hem, wedges; else a clean hem)
  const gone = (i: number, j: number): boolean => { for (let k = 0; k < tears; k++) { const at = 5 + ((k * 13 + 4) % 27), up = NR * (0.36 + 0.42 * hash(k, 3, 9)), w = (1.0 + 2.2 * hash(k, 5, 9)) * ((i - (NR - up)) / up); if (i > NR - up && Math.abs(j + 0.5 - at - (NR - i) * 0.3 * (hash(k, 7, 9) - 0.5)) < w) return true; } return tears > 0 && i === NR - 1 && hash(j, 1, 77) < 0.5; };
  for (let j = 0; j < NC; j++) for (let i = 0; i < NR; i++) {
    if (gone(i, j)) continue;
    const u = (j % 5.54) / 5.54, dk = (u < 0.5 ? 0.06 : -0.07) + (i === 0 ? -0.05 : 0), side = j < 1 || j >= NC - 1, rentA = hot > -0.3 && i < NR - 1 && i > 3 && j > 0 && gone(i, j - 1), rentB = hot > -0.3 && i < NR - 1 && i > 3 && j < NC - 1 && gone(i, j + 1);
    b.quad(side ? 'cloakedge' : 'cloak', lining, cols[j][i], cols[j + 1][i], cols[j + 1][i + 1], cols[j][i + 1], side ? dk - 0.12 : dk, burn, [j / NC, i / NR, (j + 1) / NC, (i + 1) / NR]);
    if (rentA || rentB) { const [e, o] = rentA ? [cols[j], cols[j + 1]] : [cols[j + 1], cols[j]], n = norm(cross(sub(e[i + 1], e[i]), sub(o[i], e[i]))), w = 0.2 + 0.3 * hash(i, j, 31); for (const q of [0.5, -0.5]) b.quad('rent', glow, at3(e[i], n, q), at3(e[i + 1], n, q), at3(lerp3(e[i + 1], o[i + 1], w), n, q), at3(lerp3(e[i], o[i], w * 0.8), n, q), 0, glow); }
  }
  const gold = b.stuff({ ramp: ramp7('#2a1232', '#5c2a30', '#985618', '#d08f22', '#f4c844', '#ffec96', '#fffce6'), gain: 1.4, lift: 0.15, gloss: 0.95, shine: 1, least: 2 });
  for (const j of [0, NC]) b.ball(`clasp${j}`, gold, at3(cols[j][0], cf, 1.4), mul(cf, 1.3), mul(cl, 1.7), mul(cu, 1.7), 3, 6);
}

interface Actor { f: () => PaFrame; view: keyof typeof EIGHT_VIEW; k?: number; told?: Told; c?: Cloak | null; more?: (b: Solid7, f: PaFrame, keys: Record<string, V3>) => void; only?: boolean; sweep?: readonly [string, number, number]; nofog?: boolean; keep?: RegExp }
// (1 is a hall seen as the phone shows it; he is drawn a fifth larger than his live pictures)
const K = 1.2;
const FR = 'front', SD = 'side', ARM_R = /^(foreR|cuffR|cuffrimR|handR|blade|grip|pommel|guard|shell|bow|quillon|hilt|arm)/;
/** His face gone: the grey stands where the mask was. */
const faceless = (b: Solid7, f: PaFrame): void => {
  const nm = b.partNames(), s = f.s; for (const q of b.tris) if (/^mask/.test(nm[q.g])) (q as { p: unknown }).p = [s.neck, s.neck, s.neck];
  for (let i = b.dots.length - 1; i >= 0; i--) if (/^mask/.test(nm[b.dots[i].on])) b.dots.splice(i, 1);
  const fog = b.stuff({ ramp: FOG7, gain: 1.2, lift: 0.05, soft: 0.9 }), [ff, fl, fu] = s.face; b.ball('grey', fog, at3(s.head, ff, 1.5, fu, -1), mul(ff, 4.6), mul(fl, 4.4), mul(fu, 6.2), 5, 8);
};
// --- his poses that are new (forward, left, up from each shoulder: his hands) ------------------------------------------------------------------------------
const CUT_A: P = { ...arms({ px: -8, pz: -7, yaw: 10, twist: -40, pitch: 0, bend: -8, faceUp: 4, ...knee(30, -10) }, [16, 14, 2], [-6, -25, 12], -30, 30), ...blade(-120, 16), ...feet([-14, 10, 40, 20], [14, -8, -10, 10]) };
const CUT_B: P = { ...arms({ px: 22, pz: -15, yaw: 14, twist: 46, pitch: 14, bend: 12, side: -4, faceTurn: -20, faceUp: 4, ...knee(30, -10) }, [-14, 24, 6], [20, 14, -4], -30, -20), ...blade(64, -6), ...feet([-24, 12, 50, 46], [42, -4, -6, 2]) };
const TURN_A: P = { ...arms({ px: 0, pz: 2, yaw: -170, twist: -20, bend: -8, faceUp: 4, faceTurn: -170 }, [6, 24, 8], [4, -27, 4], -30, 10), ...blade(-260, 2), ...feet([2, 5, -140, 40], [10, -14, -180, 40, 12]) };
const TURN_B: P = { ...arms({ px: 2, pz: 7, yaw: 40, twist: 26, pitch: 4, bend: -14, side: 6, faceUp: 6, faceTurn: 24, ...knee(20, -20) }, [-10, 24, 14], [6, -27, 6], -30, 10), ...blade(-46, 6), ...feet([2, 3, 60, 52], [-20, -12, 10, 60, 26]) };
const BOW: P = { ...arms({ px: -10, pz: -10, yaw: -10, pitch: 34, bend: 40, faceTurn: 2, faceUp: -18, ...knee(20, -14) }, [16, -14, -6], [-16, -24, 2], -30, 30), ...blade(-158, 4), ...feet([-34, 9, 34, 40], [20, -6, -6, 0]) };
const OFFER: P = { ...arms({ px: 2, pz: -11, yaw: -6, twist: -12, pitch: 14, bend: 22, faceTurn: 0, faceUp: 18, faceTilt: -10, ...knee(26, -12) }, [29, 2, 3], [-14, -24, 6], -10, 30), ...blade(-160, 30), ...feet([26, 8, 10, 0], [-26, -8, -40, 40]) };
const HOLD: P = { ...arms({ px: 2, pz: 1, yaw: 6, twist: 6, pitch: 2, bend: -12, faceTurn: 2, faceUp: 0, faceTilt: -10, side: 4 }, [22, 9, 0], [23, -10, 7], -40, 0), ...blade(24, 62), ...feet([14, 7, 10, 30], [-14, -7, -30, 50, 4]) };
const HOLD_BACK: P = { ...HOLD, ...arms({ px: 9, pz: -5, yaw: 4, twist: 8, pitch: 14, bend: -24, faceUp: 32, faceTilt: 10 }, [21, 10, 1], [16, -20, 16], -40, 0), ...blade(-30, 70) };
const FLING: P = { ...arms({ px: 16, pz: -10, yaw: -10, twist: -40, pitch: 16, bend: 14, faceUp: 6, ...knee(30, -20) }, [30, 0, 5], [-12, -25, 8], -10, 20), ...blade(-140, 18), ...feet([34, 8, 4, 0], [-26, -9, -40, 50]) };
// (caught by the clock on one toe: the whole of him out over it, the other leg level behind)
const TOE: P = { ...arms({ px: 22, pz: 0, yaw: 6, twist: 10, pitch: 50, bend: 2, faceUp: 44, faceTurn: 0, ...knee(20, 0) }, [-20, 22, 6], [31, -1, 2], -20, 4), ...blade(0, 2), ...feet([-52, 6, 10, 70, 46], [12, -3, -4, 58]) };
const TIP: P = { ...arms({ px: 38, pz: -15, yaw: -4, twist: -24, pitch: 54, bend: 22, side: 10, faceUp: 30, faceTilt: 16, ...knee(20, 0) }, [18, 22, -6], [12, -27, 6], -20, 20), ...blade(-70, 36), ...feet([54, 12, 16, 0, 5], [6, -4, -10, 60]) };
const HURT: P = { ...arms({ px: -20, pz: -9, pitch: -30, bend: -28, twist: -18, yaw: 6, faceUp: 30, faceTilt: 12, ...knee(20, -10) }, [2, 24, 16], [-6, -26, 12], -30, 20), ...blade(-100, 40), ...feet([18, 9, 14, -20, 9], [-22, -9, -30, 20]) };
const GIVE: P = { ...arms({ px: 2, pz: -3, yaw: -4, twist: -10, pitch: 4, bend: 2, faceUp: 2, faceTurn: 4 }, [26, 4, 12], [-6, -22, -6], -20, 20), ...blade(-120, -14), ...feet([16, 8, 14, 10], [-16, -8, -34, 36]) };
const HEAD_BARE: P = { ...FLING, ...arms({ px: 18, pz: -12, yaw: -14, twist: -46, pitch: 20, bend: 18, faceUp: 0, ...knee(30, -20) }, [30, -2, 8], [-14, -24, 8], -10, 20) };
export const A: Record<string, Actor> = {
  // HOW HE LOOKS
  stand: { f: fr('idle', 2), view: FR, k: 1.8, c: { open: 0.1, wind: [-26, 6, 0], long: 98 } },
  wheelbig: { f: fr('waltz', 21), view: FR, k: 1.8, c: { open: 0.8, lag: -44, wind: [0, 0, 2], mid: 88, wide: 84, hot: 1, long: 96 } },
  // 1
  one: { f: () => into('one', CUT_A, CUT_B, 0.16), view: 'sideL', c: { open: 0.6, lag: 46, wind: [-40, -14, 6], wide: 78, hot: 0.6, long: 88 }, sweep: ['self', 0, 0.16] },
  two: { f: () => into('two', TURN_A, TURN_B, 0.24), view: 'sideL', c: { open: 0.8, lag: -44, wind: [0, 0, 2], mid: -70, wide: 84, hot: 0.9, long: 98 }, sweep: ['self', 0.05, 0.24] },
  three: { f: fr('attack', 27), view: 'sideL', c: { open: 0.86, wind: [-60, 0, 6], wide: 58, hot: 1, long: 96 }, sweep: ['attack', 0.8, 0.8667] },
  bow: { f: () => into('bow', TURN_B, BOW, 0.4), view: 'sideL', c: { open: 0.1, wind: [-34, 0, 4], hot: 0, wide: 74, long: 92 } },
  bow2: { f: () => into('bow', TURN_B, BOW, 0.4), view: 'sideL', k: 1.8, c: { open: 0.1, wind: [-34, 0, 4], hot: 0, wide: 74, long: 92 } },
  // 2
  offer: { f: () => into('offer', {}, OFFER, 0.4), view: SD, k: 1.8, told: { palm: [0.1, 0, 1] }, c: { open: 0.12, wind: [-22, 0, 0], long: 96 } },
  hold: { f: () => into('hold', { ...HOLD, yaw: -100 }, HOLD, 0.24), view: SD, k: 1.8, c: { open: 0.8, lag: -44, wind: [0, 0, 2], mid: 92, wide: 84, hot: 0.9, long: 92 } },
  holdback: { f: () => into('holdback', HOLD, HOLD_BACK, 0.1), view: SD, k: 1.8, c: { open: 0.4, lag: -30, wind: [-26, 0, 2], wide: 74, hot: 0.4, long: 84, tears: 4 } },
  holdarm: { f: () => into('hold', { ...HOLD, yaw: -100 }, HOLD, 0.24), view: SD, k: 1.8, c: null, nofog: true, keep: ARM_R }, holdbackarm: { f: () => into('holdback', HOLD, HOLD_BACK, 0.1), view: SD, k: 1.8, c: null, nofog: true, keep: ARM_R },
  fling: { f: () => into('fling', HOLD, FLING, 0.14), view: SD, k: 1.8, c: { open: 0.5, lag: 60, wind: [-20, 0, 4], hot: 0.8, long: 84 } },
  // 3
  w1: { f: fr('waltz', 14), view: FR, c: { open: 0.8, lag: -44, wind: [0, 0, 2], mid: 88, wide: 84, hot: 0.9, long: 94 } }, w2: { f: fr('waltz', 20), view: 'toward', c: { open: 0.8, lag: -44, wind: [0, 0, 2], mid: -68, wide: 84, hot: 0.9, long: 94 } }, w3: { f: fr('waltz', 30), view: 'sideL', c: { open: 0.8, lag: -44, wind: [0, 0, 2], mid: 84, wide: 84, hot: 0.9, long: 94 } }, w4: { f: fr('waltz', 26), view: 'backL', c: { open: 0.8, lag: -44, wind: [0, 0, 2], mid: -72, wide: 84, hot: 0.9, long: 94 } },
  g1: { f: fr('idle', 2), view: FR, c: { open: 0.1, wind: [-16, 4, 0], long: 86 } }, g2: { f: fr('idle', 8), view: 'frontL', c: { open: 0.1, wind: [-16, 4, 0], long: 86 } }, g3: { f: fr('idle', 14), view: 'backL', c: { open: 0.1, wind: [-16, 4, 0], long: 86 } }, g4: { f: fr('idle', 20), view: 'back', c: { open: 0.1, wind: [-16, 4, 0], long: 86 } }, g5: { f: fr('idle', 5), view: 'toward', c: { open: 0.1, wind: [-16, 4, 0], long: 86 } },
  torn: { f: fr('idle', 20), view: 'back', c: { open: 0.24, wind: [-22, 0, 0], long: 92, tears: 7, wide: 104, hot: 0.2 } },
  torn2: { f: () => into('torn2', {}, HURT, 0.14), view: 'sideL', k: 1.8, c: { open: 0.6, wind: [20, 0, 10], wide: 74, long: 88, tears: 6, hot: 0.7 } },
  empty: { f: fr('die', 60), view: FR, k: 1.8, c: null, nofog: true }, empty2: { f: fr('die', 56), view: 'frontL', k: 1.8, c: null, nofog: true },
  stab: { f: fr('attack', 27), view: SD, c: { open: 0.8, wind: [-60, 0, 6], wide: 56, hot: 0.8, long: 84 } }, stabL: { f: fr('attack', 27), view: 'sideL', c: { open: 0.8, wind: [-60, 0, 6], wide: 56, hot: 0.8, long: 84 } }, stabF: { f: fr('attack', 27), view: 'frontL', c: { open: 0.8, wind: [-60, 0, 6], wide: 56, hot: 0.8, long: 84 } }, stabB: { f: fr('attack', 27), view: 'back', c: { open: 0.8, wind: [-60, 0, 6], wide: 56, hot: 0.8, long: 84 } },
  // 4
  leap: { f: () => into('leap', { ...CUT_A, px: 0 }, { ...TOE, pz: 14, pitch: 34, rfz: (TOE.rfz as number) + 16 }, 0.16), view: SD, c: { open: 0.86, wind: [-50, 0, 12], wide: 56, hot: 0.9, long: 92 } },
  toe: { f: () => into('toe', TOE, TOE, 0.2), view: SD, c: { open: 0.92, wind: [-40, 0, 9], wide: 52, hot: 0, long: 92 }, nofog: true },
  tip: { f: () => into('tip', TOE, TIP, 0.2), view: SD, c: { open: 0.9, wind: [-10, 0, 8], wide: 60, hot: 0, long: 88 }, nofog: true },
  hurt: { f: () => into('hurt', TIP, HURT, 0.12), view: SD, c: { open: 0.8, lag: 20, mid: 30, wide: 80, hot: 1, long: 88, tears: 5, wind: [0, 0, 8] } },
  // 5
  give: { f: () => into('give', {}, GIVE, 0.3), view: SD, k: 1.8, told: { gift: [0.86, -0.42, 0.2], giftBig: 1.05, palm: [0.3, 0, 1] }, more: faceless, c: { open: 0.12, wind: [-20, 0, 0], long: 92, tears: 5 } },
  bare: { f: () => into('bare', GIVE, HEAD_BARE, 0.14), view: SD, k: 1.8, more: faceless, c: { open: 0.4, lag: 40, wind: [-20, 0, 2], hot: 0.6, long: 84, tears: 5 } },
  trod: { f: () => into('trod', {}, HURT, 0.14), view: 'sideL', k: 1.2, more: faceless, c: { open: 0.6, wind: [20, 0, 10], wide: 74, hot: 0.8, long: 88, tears: 6 } },
  mask: { f: fr('idle', 0), view: FR, only: true, more: (b) => { const gold = b.stuff({ ramp: ramp7('#2a1232', '#5c2a30', '#985618', '#d08f22', '#f4c844', '#ffec96', '#fffce6'), gain: 1.4, lift: 0.15 }), black = b.stuff({ ramp: ramp7('#07040c', '#07040c', '#0a0510', '#0a0510', '#0c0612', '#0c0612', '#0c0612'), takes: 0 }); const f = norm([0.95, -0.2, 0.1] as V3), l = norm([0.2, 0.95, 0] as V3); maskSolid(b, 'mask', { gold, black, dull: black, inside: gold }, [0, 0, 8], f, l, cross(f, l), 1.05); } },
  // HIS END
  last: { f: fr('waltz', 21), view: 'toward', c: { open: 0.8, lag: -44, wind: [0, 0, 2], mid: 84, wide: 100, hot: 1.2, long: 98, tears: 6 } },
  crack: { f: fr('die', 14), view: FR, k: 1.8, c: { open: 0.1, wind: [-16, 0, 0], long: 92, tears: 6, hot: 0.2 } },
  goes: { f: fr('die', 26), view: FR, k: 1.8, c: { open: 0.1, wind: [-10, 0, 0], long: 88, tears: 6, hot: -0.2 } },
  lies: { f: fr('die', 72), view: FR, k: 1.8, c: null, nofog: true },
  heap: { f: fr('die', 72), view: FR, k: 1.8, only: true, more: (b, f) => { const s = { ...f.s, neck: [0, 0, 7] as V3, chest: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] } as unknown as Skeleton; cloak(b, s, { open: 0.5, wide: 168, long: 62, tears: 6, hot: -0.4 }); } },
};
const frameSk = (m: PaMove, t: number): Skeleton => bonesAt(m, t);
const J = `${out}/actors.json`, all = existsSync(J) ? JSON.parse(readFileSync(J, 'utf8')) : {};
const png = (name: string, W: number, H: number, d: Uint8ClampedArray): void => writeFileSync(`${out}/${name}.png`, encodePng(W, H, Buffer.from(d.buffer, d.byteOffset, d.length)));
for (const [name, a] of Object.entries(A)) {
  if (only && !only.includes(name)) continue;
  const f = a.f(), keys: Record<string, V3> = {}, k = a.k ?? K, view = EIGHT_VIEW[a.view];
  let b: Solid7;
  // (his coat's skirts fly less under it, or they would come through)
  // (`mid`: a cloak in the air stands behind him as we see him, so far to one side: his body and his legs stay clear before it)
  if (a.c && a.c.mid !== undefined) { const s1 = stage(view, 0, 0, { w: 8, h: 8 }); let best = 1e9; for (let d = 0; d < 360; d += 2) { const y = s1.at([Math.cos(d * D) * 50, Math.sin(d * D) * 50, 0])[1]; if (y < best) { best = y; a.c.up = d; } } }
  if (a.only) { b = new Solid7(); b.fire = SCARLET7; a.more?.(b, f, keys); }
  else {
    const q = build(f, a.told ?? {}); b = q.b; if (a.c?.mid !== undefined) { const nm = b.partNames(), o = f.s.pelvis, wh = f.s.waist[2]; for (const q0 of b.tris) if (/^skirt/.test(nm[q0.g])) (q0 as { p: unknown }).p = q0.p.map((p) => { const u = Math.max(0, Math.min(1, (wh - p[2] + 26) / 40)); return [o[0] + (p[0] - o[0]) * 0.62, o[1] + (p[1] - o[1]) * 0.62, p[2] - 9 * (1 - u * 0.4)] as V3; }); }
    if (a.c !== null) cloak(b, f.s, a.c ?? {}); a.more?.(b, f, keys);
    const s = f.s; Object.assign(keys, { handR: s.handR, handL: s.handL, head: s.head, mask: at3(s.head, s.face[0], 5), chest: lerp3(s.ribs, s.neck, 0.4), tip: q.tip, toeL: s.toeL, toeR: s.toeR, ...keys });
  }
  // (only so much of him: the near arm, to go round whoever is in it)
  if (a.keep) { const nm = b.partNames(); for (let i = b.tris.length - 1; i >= 0; i--) if (!a.keep.test(nm[b.tris[i].g])) b.tris.splice(i, 1); for (let i = b.dots.length - 1; i >= 0; i--) if (!a.keep.test(nm[b.dots[i].on])) b.dots.splice(i, 1); }
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, k));
  for (const q of b.dots) q.p = mul(q.p, k);
  for (const g of b.glows) { g.a = mul(g.a, k); g.b = mul(g.b, k); g.r *= k; }
  const st0 = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = st0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), pad = a.nofog ? 8 : 46, ax = on(Math.ceil(-x0) + pad), ay = on(Math.ceil(-y0) + pad), W = ax + Math.ceil(x1) + pad, H = ay + Math.ceil(y1) + 8, st = stage(view, ax, ay, { w: W, h: H });
  const dr = paint7(b, st, [], W, H, null), px = dr.px;
  edge(px, ENEMY_RIM);
  if (!a.nofog && !a.only) layFog(px, st, dr.z, f.fog.map((p) => ({ ...p, p: mul(p.p, k), q: mul(p.q, k), r: p.r * k })));
  png(name, W, H, px.d);
  const at = (p: V3): number[] => st.at(mul(p, k)).map((v, i) => Math.round(v - (i ? ay : ax)));
  all[name] = { ax, ay, keys: Object.fromEntries(Object.entries(keys).map(([n, p]) => [n, at(p)])) };
  // (THE SHEET HIS BLADE SWEEPS: its root and its point, picture by picture, from one moment of a live move to another)
  if (a.sweep) { const [mv, t0, t1] = a.sweep, m = PA_MOVES[mv] ?? f.m, n = 26; all[name].sweep = Array.from({ length: n + 1 }, (_, i) => { const s = frameSk(m, t0 + ((t1 - t0) * i) / n); return [at(at3(s.handR, s.point, 6)), at(at3(s.handR, s.point, 58))]; }); }
}
if (!only || only.includes('today')) {
  const p = paintMobOn(PRINCE, 'stand', 0, stage(EIGHT_VIEW.front, PC_CANVAS.ax, PC_CANVAS.ay, PC_CANVAS));
  png('today', PC_CANVAS.w, PC_CANVAS.h, p.px.d); all.today = { ax: PC_CANVAS.ax, ay: PC_CANVAS.ay, keys: {} };
}
writeFileSync(J, JSON.stringify(all));
