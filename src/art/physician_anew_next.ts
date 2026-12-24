// THE PHYSICIAN PAINTED ANEW IN HIS ENTRANCE, THE NEXT BED: the same scene, beats, times and line (art/physician_next.ts KEYS, T); only the figure is
// new (art/physician_anew.ts), a quarter taller, with his own long cane, his cape and his coat hung on him as in his fight. One figure through the
// whole of it: its last picture is his fight's first. Baked by tools/physician_anew_next_bake.ts.
import { Px } from '../engine/px';
import { CANE, PA_CANVAS, caneOf, clamp, mixn, paintPa, sm } from './physician_anew';
import type { PaFrame } from './physician_anew';
import { PA_MOVES, REST, frameOf, hangsOf, standAs, stoodAt } from './physician_anew_moves';
import type { Pose, Stood } from './physician_anew_moves';
import { KEYS, LEANS, T, fromTable, onPicture } from './physician_next';
import type { Key } from './physician_next';
import { PH_REST } from './physician';
import { turnedStage } from './warrior_up';
import { add, lerp3, mul, norm, sub } from './skeleton';
import type { Bones, V3 } from './skeleton';

export { T };
const FPS = 24, BIG = 1.16;
const FROM_REST = ['px', 'py', 'yaw', 'pitch', 'bend', 'twist', 'side', 'roll', 'faceUp', 'faceTurn', 'faceTilt', 'lfx', 'lfy', 'lfz', 'rfx', 'rfy', 'rfz', 'lft', 'rft', 'lk', 'rk'] as const;
const LONG = new Set(['px', 'py', 'lfx', 'lfy', 'rfx', 'rfy']);
/** His cane against the head of the dead man's table: its foot where it was, as long as it is in his hand. */
export const LEAN = (() => { const w = norm(sub(LEANS.foot, LEANS.knob)); return { knob: add(LEANS.foot, mul(w, -(CANE.long + CANE.knob))) as V3, foot: LEANS.foot }; })();
const SL = -135;
const leanKnob = fromTable(SL, LEAN.knob), leanWay = norm(sub(fromTable(SL, LEAN.foot), leanKnob));
const GRIPPED = add(leanKnob, mul(leanWay, 13));

/** One of the scene's keys on his new body. */
interface Told { pose: Pose; l: V3; r: V3 }
const heads: readonly (readonly [number, V3])[] = [[0, [16, 0, 6]], [T.DROP, [15, 0, 8]], [T.COVER, [16, 0, 4]], [T.TAKE, [15, 0, 6]], [T.TALL, [7, 0, 18]], [T.HOOK, [10, 0, 15]], [T.GO, [12, 0, 10]], [T.MID, [13, 0, 12]], [T.POINT, [8, 0, 17]], [T.STAND, [8, 0, 17]], [T.OVER, [REST.nx, 0, REST.nz]]];
const headAt = (t: number): V3 => { let i = 0; while (i < heads.length - 2 && t >= heads[i + 1][0]) i++; const [a, p] = heads[i], [b, q] = heads[i + 1]; return lerp3(p, q, sm((t - a) / (b - a))); };
function toldAt(k: Key): Told {
  const g = (n: string): number => ((k.p as Record<string, number>)[n] ?? (PH_REST as unknown as Record<string, number>)[n] ?? 0);
  const o: Record<string, number> = {};
  for (const n of FROM_REST) o[n] = g(n) * (LONG.has(n) ? BIG : 1);
  const [nx, ny, nz] = headAt(k.t), up = k.t >= T.TALL;
  const w = { az: k.az ?? -14, el: k.el ?? -72 };
  const pose: Pose = {
    ...REST, px: o.px, py: o.py, pz: (g('pz') - PH_REST.pz) * BIG - 1, yaw: o.yaw, pitch: o.pitch, bend: o.bend, twist: o.twist, side: o.side, roll: o.roll, fu: o.faceUp, ft: o.faceTurn, fr: o.faceTilt * 1.8,
    lfx: o.lfx, lfy: o.lfy, lfz: o.lfz, rfx: o.rfx, rfy: o.rfy, rfz: o.rfz, lft: o.lft, rft: o.rft, lk: o.lk, rk: o.rk, nx, ny, nz, ca: w.az, ce: w.el, cp: 0,
    ...(k.wl ? { lb: -k.wl[0], lo: k.wl[1], lu: k.wl[2] } : { lb: 0, lo: 0.75, lu: -0.65 }), ...(k.wr ? { rb: -k.wr[0], ro: -k.wr[1], ru: k.wr[2] } : { rb: 0.2, ro: 0.6, ru: -0.8 }),
  };
  const z = (v: V3): V3 => (up ? [v[0] * BIG, v[1] * BIG, v[2] * BIG] : v);
  // (the watch under his eyes, against his dark coat, so that he looks down into it)
  return { pose, l: z(k.l), r: k.t === T.TAKE ? GRIPPED : k.t <= T.LID + 0.13 ? [33, -14, 40] : z(k.r) };
}
const END = stoodAt(PA_MOVES.idle, 0);
export const ALL: { k: Key; told: Told }[] = KEYS.map((k) => ({ k, told: toldAt(k) }));
{
  // (the last is his fight's own stand)
  const p = PA_MOVES.idle.pose(0), last = ALL[ALL.length - 1], at = Math.atan2(END.x.cane[1], END.x.cane[0]) * 57.29578, el = Math.asin(END.x.cane[2]) * 57.29578;
  last.told = { pose: { ...p, nx: END.head.c[0] - END.s.neck[0], ny: END.head.c[1] - END.s.neck[1], nz: END.head.c[2] - END.s.neck[2], hw: 0, cp: 0, ca: at, ce: el }, l: END.s.handL, r: END.s.handR };
}
export interface Here extends Stood { turnTo: number }
/** Him at a moment of the scene, on his own axes, and which way he is turned in it. */
export function hereAt(t: number): Here {
  let i = 0;
  while (i < ALL.length - 2 && t >= ALL[i + 1].k.t) i++;
  const a = ALL[i], b = ALL[i + 1], u = clamp((t - a.k.t) / (b.k.t - a.k.t));
  const e = b.k.ease, k = e === 'lin' ? u : e === 'in' ? u ** 1.7 : e === 'out' ? 1 - (1 - u) ** 2 : sm(u);
  const p = {} as Record<string, number>;
  for (const n of Object.keys(a.told.pose) as (keyof Pose)[]) p[n] = mixn(a.told.pose[n], b.told.pose[n], k);
  const l = lerp3(a.told.l, b.told.l, k), r = lerp3(a.told.r, b.told.r, k);
  // (his head goes down with each count; then no more)
  const n = t / T.NOD;
  if (n < T.NODS) { const d = Math.max(0, Math.sin(n * Math.PI * 2 - 0.6)) ** 1.5; p.fu -= 9 * d; p.nz -= 1.4 * d; p.pz -= 0.6 * d; }
  if (t > T.HOOK + 0.1 && t < T.GO) p.px += Math.sin(t * 95) * 0.5;
  // (his wings: opened by the haul, thrown wide as the lamp comes over his head; shut again as he stands)
  const haul = sm((t - T.HOOK) / 0.4) * (1 - sm((t - T.FREE - 0.1) / 0.6)), wide = sm((t - T.GO) / 0.2) * (1 - sm((t - T.MID) / 0.5));
  p.wL = Math.max(p.wL, 0.35 * haul + 0.45 * wide); p.wR = Math.max(p.wR, 0.45 * haul + 0.45 * wide);
  const bones = { lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2] } as Partial<Bones>;
  const g = standAs(p as unknown as Pose, bones, () => ({
    watch: t < T.DROP + 0.16 ? 1 - clamp((t - T.LID) / 0.07) : null, syrOn: t >= T.STAND + 0.32, eyes: 1 + 0.7 * sm((t - T.POINT - 0.2) / 0.3) * (1 - sm((t - T.STAND) / 0.4)),
    ...(t < T.TAKE ? { caneAt: leanKnob, cane: leanWay } : {}),
  }));
  return { ...g, spin: mixn(a.k.spin, b.k.spin, k), turnTo: mixn(a.k.spin, b.k.spin, k) };
}
const N = Math.round(T.OVER * FPS) + 1;
const SCENE = { long: T.OVER, fps: FPS, n: N, pose: PA_MOVES.idle.pose };
/** Picture `i` of the scene (24 a second). */
export function nextFrame(i: number): { fr: PaFrame; turnTo: number } {
  if (i >= N - 1) return { fr: frameOf(PA_MOVES.idle, 0), turnTo: 0 };
  const g = hereAt(i / FPS), h = hangsOf(SCENE, hereAt)[i], e = hangsOf(PA_MOVES.idle)[0], k = sm((i / FPS - T.STAND - 0.1) / 0.5);
  const own = h.turn.map((a) => a - g.turnTo);
  return {
    fr: { s: g.s, x: g.x, head: g.head, t: i / FPS, hang: { c: h.c.map((p, j) => lerp3(p, e.c[j], k)), turn: own.map((a, j) => mixn(a, e.turn[j], k)), flare: h.flare.map((a, j) => mixn(a, e.flare[j], k)), wing: [mixn(h.wing[0], e.wing[0], k), mixn(h.wing[1], e.wing[1], k)], drag: lerp3(h.drag, e.drag, k) } },
    turnTo: g.turnTo,
  };
}
const OVER_TABLE = /^(hand|fore|cuff|wrist|elbow|arm)L|^(cane|knob|collar$|ferrule)/, OVER_R = /^(hand|fore|cuff|wrist)R/;
/** Him then. `over`: only what of him lies over the table and the dead man. */
export function paintAnewNext(i: number, over = false): { px: Px; ax: number; ay: number } {
  const { fr, turnTo } = nextFrame(i);
  const p = paintPa(fr, 'front', (st) => turnedStage(st, turnTo));
  if (over) {
    const { w, h, d } = p.px, keep = new Uint8Array(w * h), both = fr.x.watch === null;
    for (let k = 0; k < w * h; k++) if (p.stuff[k] >= 0) { const n = p.names[p.piece[k]] ?? ''; if (OVER_TABLE.test(n) || (both && OVER_R.test(n))) keep[k] = 1; }
    for (let k = 0; k < w * h; k++) if (!keep[k]) {
      // (its own dark edge goes with it)
      const by = p.stuff[k] < 0 && d[k * 4 + 3] > 0 && (keep[k - 1] === 1 || keep[k + 1] === 1 || keep[k - w] === 1 || keep[k + w] === 1);
      if (!by) d[k * 4 + 3] = 0;
    }
  }
  return p;
}
/** The end of his cane, dots from his place on the floor, for the chain. */
export function caneEndAt(i: number): [number, number] { const { fr, turnTo } = nextFrame(i); return onPicture(turnTo, caneOf(fr).tip); }
void PA_CANVAS;
