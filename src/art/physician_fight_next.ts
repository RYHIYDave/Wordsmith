// THE PHYSICIAN OF THE NEW FIGHT IN HIS ENTRANCE, THE NEXT BED: the scene, its beats, its poses and its line are art/physician_anew_next.ts's; in place of the thin
// cane HIS NEEDLE, as long as he is (art/physician_fight.ts `syringe`), one size and one shape in every picture. It hangs down
// his back, its ring over his right shoulder, its glass alight behind him, while he counts; he reaches over his shoulder and draws it; ITS RING goes over the lamp's chain, and he lays his whole length on it; free of the chain it is turned
// over in his hand, end for end, and it is the quill that points at the empty bed; and turned back, its ring on the boards, it stands by him as in his fight.
// Baked by tools/physician_fight_next_bake.ts; boss_cines/physician.gd while PHYSICIAN_FIGHT is on.
import type { Px } from '../engine/px';
import { paint7 } from './anew_solid';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { CANE, PA_CANVAS, clamp, solidOf, sm } from './physician_anew';
import type { PaFrame } from './physician_anew';
import { ALL, T, nextFrame } from './physician_anew_next';
import { JUICE, PF_MOVES, pfSolid, syringe } from './physician_fight';
import { onPicture } from './physician_next';
import { stage } from './skin';
import { about, add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

export { T };
const FPS = 24, N = Math.round(T.OVER * FPS) + 1, CAN = { w: 640, h: 480, ax: 320, ay: 310 };
const END = pfSolid(PF_MOVES.idle, 0), STAFF = 41;
{
  // (his last key is his fight's own stand: his hand on the needle, its ring on the boards)
  const last = ALL[ALL.length - 1], g = END.fr, w = g.x.cane, p = PF_MOVES.idle.pose(0), D = 57.29578;
  last.told = { pose: { ...p, nx: g.head.c[0] - g.s.neck[0], ny: g.head.c[1] - g.s.neck[1], nz: g.head.c[2] - g.s.neck[2], hw: 0, cp: 0, ca: Math.atan2(-w[1], -w[0]) * D, ce: Math.asin(-w[2]) * D }, l: g.s.handL, r: g.s.handR };
}
/** Turned over in his hand, end for end: when, from its ring before him to its quill, and back. */
export const OVER_1 = [T.FREE + 0.08, T.FREE + 0.5] as const, OVER_2 = [T.STAND + 0.02, T.STAND + 0.44] as const;
interface Lies { ring: V3; w: V3 }
/** Slung on his back: its ring over his right shoulder, the glass between his shoulder blades. */
const slung = (fr: PaFrame): Lies => { const [cf, cl, cu] = fr.s.chest, up = norm(add(cu, mul(cl, -0.42))); return { ring: add(add(fr.s.ribs, mul(cf, -13)), mul(up, 62)), w: mul(up, -1) }; };
{
  // (as he takes it his hand is over his shoulder, on the rod)
  const k = ALL.find((q) => q.k.t === T.TAKE)!, q = slung(nextFrame(Math.round(T.TAKE * FPS)).fr);
  k.told.r = add(add(q.ring, mul(q.w, 24)), [2, -2, 0]);
}
/** Where his needle is: its ring, and the way from there to the quill. */
export function needleOf(fr: PaFrame, t: number): Lies {
  const back = slung(fr), out = sm((t - T.TAKE - 0.06) / 0.44);
  if (out <= 0) return back;
  // (its long end beside him, on his right, never through him)
  const way = norm(add(fr.x.cane, mul(fr.s.chest[1], 0.34 * (1 - sm((t - T.GO) / 0.5)))));
  const took = sm((t - T.TAKE) / 0.5), k = sm((t - OVER_1[0]) / (OVER_1[1] - OVER_1[0])) * (1 - sm((t - OVER_2[0]) / (OVER_2[1] - OVER_2[0]))), end = sm((t - T.STAND - 0.4) / 0.2);
  const grip = 24 + 23 * took + 6 * k + (STAFF - 47) * end, ax = norm(cross(way, Math.abs(way[2]) > 0.92 ? fr.s.chest[0] : [0, 0, 1])), w = norm(about(mul(way, -1), ax, 180 * k));
  let ring = add(fr.s.handR, mul(w, -grip));
  // (never under the boards)
  const low = Math.min(ring[2], ring[2] + w[2] * 108);
  if (low < 1) ring = add(ring, [0, 0, 1 - low]);
  if (out < 1) {
    // (drawn: up over the shoulder and down before him, his hand on it all the way)
    const v = norm(add(add(mul(back.w, 1 - out), mul(w, out)), mul(fr.s.chest[1], -0.9 * Math.sin(Math.PI * out)))), g = add(fr.s.handR, mul(v, -grip));
    return { ring: lerp3(back.ring, g, sm(out * 4)), w: v };
  }
  return { ring, w };
}
const OLD = /^(cane|knob|collar|ferrule|rod|thumb|butt|wingbar|glass|drawn|band[\d.]+|nose|mouth|quill|vane.*)$/;
const OVER_TABLE = /^(hand|fore|cuff|wrist|elbow|arm)L/, OVER_R = /^(hand|fore|cuff|wrist)R/;
/** Him then. `over`: only what of him lies over the table and the dead man. */
export function paintFightNext(i: number, over = false): { px: Px; ax: number; ay: number } {
  const done = i >= N - 1, t = i / FPS, { fr, turnTo } = nextFrame(i), was = fr.x.watch;
  let b = END.b;
  if (!done) {
    fr.x = { ...fr.x, syrOn: false, caneAt: undefined } as unknown as PaFrame['x'];
    b = solidOf(fr).b;
    const nm = b.partNames(), q = needleOf(fr, t);
    b.tris.splice(0, b.tris.length, ...b.tris.filter((u) => !OLD.test(nm[u.g])));
    syringe(b, { ...q, j: 'pale', fill: 0.72 }, 0.55 + 0.45 * sm((t - T.POINT) / 0.4));
    b.fire = JUICE.pale;
  }
  const st = turnedStage(stage('front', CAN.ax, CAN.ay, CAN), done ? 0 : turnTo), dr = paint7(b, st, [], CAN.w, CAN.h, null);
  edge(dr.px, ENEMY_RIM);
  if (over) {
    const { w, h, d } = dr.px, keep = new Uint8Array(w * h), both = was === null;
    for (let k = 0; k < w * h; k++) if (dr.stuff[k] >= 0) { const n = dr.names[dr.piece[k]] ?? ''; if (OVER_TABLE.test(n) || (both && OVER_R.test(n))) keep[k] = 1; }
    for (let k = 0; k < w * h; k++) if (!keep[k]) { const by = dr.stuff[k] < 0 && d[k * 4 + 3] > 0 && (keep[k - 1] || keep[k + 1] || keep[k - w] || keep[k + w]); if (!by) d[k * 4 + 3] = 0; }
  }
  return { px: dr.px, ax: CAN.ax, ay: CAN.ay };
}
/** The far side of its ring, that goes over the chain: dots from his place on the floor. */
export function hookAt(i: number): [number, number] { const { fr, turnTo } = nextFrame(i), q = needleOf(fr, i / FPS); return onPicture(turnTo, add(q.ring, mul(q.w, 1.5))); }
/** (for the check: how far its two ends go from one picture to the next) */
export function endsAt(i: number): [V3, V3] { const { fr } = nextFrame(i), q = needleOf(fr, i / FPS); return [q.ring, add(q.ring, mul(q.w, 108))]; }
void PA_CANVAS; void clamp; void sub; void CANE;
