// THE BRAWLER'S NEW LOOK (24 Dec 2026): the same Veteran, his bones, height, stance and face untouched, told by ONE THING: HIS RIGHT ARM, thick as another
// man's thigh: a round shoulder, an elbow, a forearm that swells and narrows to its wrist, a bare fist as big as his head; two strips of worn sailcloth wound crosswise round it, old scars
// between them, their two loose ends flying behind every blow. And a back like a door over a narrow waist. Beside it nothing: his back and his left arm bare (one strip round that hand), dark trousers all of one stuff, a rope for a belt, bare feet.
//   `paintBrawlerNew`: from art/brawler_anew.ts paintBrawlerAnew (the sculpting, the light), changed where the look is; and a whole turn head over heels (`tip`),
//   which that one has not. Moves: art/brawler_moves_anew.ts. Baked by tools/brawler_moves_bake.ts.
import type { GameView, PaintView } from './skin';
import { stage } from './skin';
import { CYAN } from './kit';
import { marched, seven } from './anew_marched';
import { Solid7, paint7, ramp7, ring, steady } from './anew_solid';
import type { Drawn7, SkinDot } from './anew_solid';
import { about, add, cross, dot, len, lerp3, mul, norm, solve, standing, sub, trunkOf } from './skeleton';
import type { Posed, Skeleton, V3 } from './skeleton';
import { Sculpt, graft, onBall, onCone } from '../dev/sculpt';
import type { Box, Cone, Ell, Hit, Prim } from '../dev/sculpt';
import { gone, heldPose } from './anew_still';
import { VET_STAND, carryAt, spinAt, vetAt } from '../dev/veteran_moves';
import type { VetMotion } from '../dev/veteran_moves';
import { tipped, untipped } from './brawler_moves_anew_tip';
import type { Tip } from './brawler_moves_anew_tip';
import type { NewMotion } from './brawler_moves_anew';
import { Px as Px2 } from '../engine/px';
import type { Px } from '../engine/px';
import { PLAIN_WRAPS, VET_BUILD, VET_FIST, sculptVeteran } from '../dev/sculpt_veteran';
import type { VetPose, WrapAt, WrapSkin } from '../dev/sculpt_veteran';


// --- HIS COLOURS: today's own families, seven tones each, pale and warm in the light, wine, violet and indigo in the dark
const SKIN = ramp7('#34122f', '#6e2c3c', '#a24e42', '#c9724c', '#e59a64', '#f7c48c', '#fff0cf');
/** THE GREAT FIST: weathered, a tone redder and darker than the shoulder and the chest it is held before, so that it is told from them at once. */
const FIST = ramp7('#26091f', '#4e1a2c', '#7c2f34', '#a2483a', '#c26448', '#da8860', '#f6cfa0');
/** His face: the same skin, but it stays a tanned man's in the deepest shade (never a dark face with white eyes). */
const FACE = ramp7('#3a1430', '#7a3438', '#a85440', '#cb7a50', '#e69c68', '#f7c48c', '#fff0cf');
const HAIR = ramp7('#1a1632', '#322e50', '#54526e', '#807e8e', '#aeacb0', '#d8d5cc', '#fbf6e6');
const BAND = ramp7('#2a0726', '#5a0f30', '#941d2e', '#c6332a', '#e6563a', '#fb8856', '#ffbc8c');
const VEST = ramp7('#130a20', '#281430', '#442432', '#643b34', '#8a5a40', '#b58454', '#e2ba86');
const STRAP = ramp7('#0f0818', '#1c0e22', '#301826', '#46262a', '#5c362c', '#784a34', '#a87850');
const LINEN = ramp7('#1e182c', '#3a3142', '#544c4c', '#746a5e', '#918570', '#ab9e84', '#c8bb9e');
/** The rope round his middle. */
const ROPE = ramp7('#1c1024', '#3a2230', '#62402e', '#8e6638', '#b88e50', '#d8b474', '#f4e0ac');
const CLOTH = ramp7('#120e2a', '#1e1c44', '#2c2f60', '#3c4478', '#505d8e', '#6b7aa4', '#a4b0c8');
const DUST = ramp7('#1c1430', '#36284a', '#5a4a5e', '#84746e', '#ae9c84', '#d2c2a0', '#efe4c4');
const IRON = ramp7('#120f28', '#26243e', '#44445e', '#6c6e84', '#9ca0ae', '#d6d8dc', '#ffffff');
const EYES = ramp7('#0c0616', '#2a1428', '#6e6c80', '#a6a8b8', '#d2d4dc', '#eceef0', '#ffffff');

/** One part for the light's edges: what lies flat on what (a strap on a hand, a strip on a shin) throws no edge on it, or the edge would come and go as he breathes. */
const partOf = (piece: string): string => (/^(wrap|fist|strap|thumb|end)[LR]$/.test(piece) ? `hand${piece.slice(-1)}` : /^(shin|foot|ankle)[LR]$/.test(piece) ? `low${piece.slice(-1)}` : piece === 'bind' || piece === 'loose' ? 'lowR' : /^bracer[LR]$/.test(piece) ? `fore${piece.slice(-1)}` : piece);

/** (his tones held against the pictures beside: art/anew_solid.ts steady) */
export const CALM = true;
/** His canvas and the floor point on it: larger than today's, for he falls his whole length toward us, and leaps with the great arm up. */
export const CANVAS = { w: 260, h: 240, ax: 130, ay: 160 };
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
const unit = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
type Cut = { n: V3; o: number };
const below = (n: V3, through: V3): Cut => ({ n, o: dot(n, through) });
const FLOOR: Cut = { n: [0, 0, -1], o: 0 };
/** One of the kit's own colours, as a stuff's seven tones. */
const rampOf = new Map<string, number>();

/** How a stuff of his is painted at a point: the dot, where the sculptor met it (in his own space, not turned), its tone's change. */
type Look = (h: Hit, d: Dot) => void;
/** (`tilt`: the way it faces, leaned by a fold; `own`: a colour of its own, as a unique's wraps have) */
type Dot = SkinDot & { tilt?: V3; own?: string };
/** (`hands`: from which solid on it is his bracers, his hands and what they wear; `refs`: for a rod of a hand, the way that turns with the hand, by the solid's number) */
interface Built { sc: Sculpt; looks: Look[]; s: Skeleton; refs: Map<number, V3>; hands: number }
/** Points on a line drawn between two fingers: a tone darker than the finger, whatever light is on it. */
const LINED = new WeakSet<object>();
type Stuffs = Record<'skin' | 'chest' | 'hand' | 'fist' | 'face' | 'hair' | 'band' | 'bandIn' | 'vest' | 'strap' | 'linen' | 'cloth' | 'rope' | 'dust' | 'iron' | 'eye', number>;

/** His pose, and where the cloth of each leg hangs behind it (`lag`: canvas swings a picture late). */
export type Hung = VetPose & { lag?: { L: V3; R: V3 }; s?: Skeleton; tip?: Tip; wind?: { wrist: V3; arm: V3 } };
/** HIM, sculpted in a pose, not yet turned. `m`: the stuffs' numbers in the solid that paints him. */
function sculptNew(p: Hung, wrap: WrapSkin, m: Stuffs): Built {
  const B = VET_BUILD;
  const q: Posed = { ...standing(B), ...p.bones } as Posed;
  // (his joints as they are given, his fists off his face: `freeAt`; else as his pose has them)
  const s = p.s ?? solve(B, q);
  const sc = new Sculpt();
  const looks: Look[] = [];
  const mat = (look: Look): number => { looks.push(look); return sc.mat({ ramp: ['#000000', '#000001', '#000002', '#000003', '#000004'] }); };
  const [f, l, u] = s.upper;
  const [ribs, belly, pel] = trunkOf(B, s);
  const [rf, rl, ru] = ribs.r;
  const [hf, hl, hu] = s.face;
  const R = B.headR;
  const at = (fw: number, lf: number, up: number): V3 => add(s.head, add(mul(hf, R[0] * fw), add(mul(hl, R[1] * lf), mul(hu, R[2] * up))));
  const onHead = (pt: V3): V3 => { const v = sub(pt, s.head); return [dot(v, hf) / R[0], dot(v, hl) / R[1], dot(v, hu) / R[2]]; };
  const onChest = (pt: V3): V3 => { const v = sub(pt, ribs.c); return [dot(v, rl), dot(v, ru), dot(v, rf)]; };
  const bendOf = (a: V3, b: V3, c: V3): number => Math.acos(clamp(dot(norm(sub(b, a)), norm(sub(c, b))), -1, 1));

  // ---- SKIN: every muscle a solid of its own, melted only a little into the next, so that the cut between two is a real cut ----
  const skin = mat((h, d) => {
    const tg = h.prim.tag ?? '', own = h.prim.piece;
    d.m = m.skin;
    if (own === 'torso') {
      // (his chest is bare skin, in the shade too: never a dark shirt)
      d.m = m.chest;
      const [a, b, c] = onChest(h.p);
      if (c > ribs.h[0] * 0.2) {
        // (the groove between his breast muscles, the belly's blocks: the light does the rest)
        if (Math.abs(a) < 0.42 && b > -8 && b < ribs.h[2] * 0.62) d.lift = -1;
        // the old scars: one from his left breast over the ribs that were once broken, one low on his belly; paler than the skin, a dark lip under each
        const s1 = b - (0.62 * a + 1.0), s2 = b - (-0.9 * a - 7.2);
        if (a > -5.8 && a < -0.6 && Math.abs(s1) < 0.62) { d.lift = 3; return; }
        if (a > -5.8 && a < -0.6 && s1 > -1.3 && s1 <= -0.5) { d.lift = -1; return; }
        if (a > 0.8 && a < 4.4 && Math.abs(s2) < 0.6) { d.lift = 3; return; }
      }
      if (tg === 'abs') {
        const ab = onBall(h.prim as Ell, h.p);
        if (ab[0] > 0.2 && Math.abs(ab[1]) < 0.8 && (Math.abs(ab[2] - 0.34) < 0.08 || Math.abs(ab[2] + 0.12) < 0.08 || Math.abs(ab[2] + 0.56) < 0.08)) d.lift = -1;
      }
    }
    // a vein down each forearm: one line that wanders, only where the light is
    if (tg === 'fore') {
      const { t, around } = onCone(h.prim as Cone, h.p, u);
      if (t > 0.05 && t < 0.6 && Math.abs(around - (0.4 + 0.4 * Math.sin(t * 8))) < 0.13) d.lift = -1;
    }
    // his left shin, bare: three old scars across it
    if (own === 'shinL') {
      const t = dot(sub(h.p, s.kneeL), norm(sub(s.ankleL, s.kneeL))) / Math.max(1, len(sub(s.ankleL, s.kneeL)));
      if (Math.abs(t - 0.42) < 0.05 || Math.abs(t - 0.64) < 0.05) d.lift = 2;
    }
    if (tg === 'toes') {
      // (the toes: a dark line between each two)
      const b = onBall(h.prim as Ell, h.p);
      if (b[0] > -0.1 && b[2] > -0.5 && [-0.45, 0, 0.42].some((k) => Math.abs(b[1] - k) < 0.11)) d.lift = -2;
    }
  });
  const trunk: Prim[] = [];
  const T0 = sc.prims.length;
  sc.ell(skin, 'torso', ribs.c, [mul(rf, ribs.h[0] * 0.95), mul(rl, ribs.h[1] * 0.98), mul(ru, ribs.h[2])], 1.8, { tag: 'ribs' });
  sc.ell(skin, 'torso', add(ribs.c, mul(ru, ribs.h[2] * 0.42)), [mul(rf, ribs.h[0] * 0.86), mul(rl, ribs.h[1] * 1.1), mul(ru, ribs.h[2] * 0.55)], 1.8, { tag: 'ribs' });
  // (the round of an old man's back as he curls: it grows from nothing, so that it never comes in one frame)
  const hump = clamp(((p.bones.hunch ?? 0) - 3) / 6);
  sc.ell(skin, 'torso', add(s.back, add(mul(u, B.chest * 0.26), mul(f, -ribs.h[0] * (0.3 - 0.35 * (1 - hump))))), [mul(f, ribs.h[0] * 0.7), mul(l, ribs.h[1] * 0.85), mul(u, B.chest * 0.36)], 1.8, { tag: 'hump' });
  sc.ell(skin, 'torso', add(belly.c, mul(belly.r[0], 0.2)), [mul(belly.r[0], belly.h[0] * 0.95), mul(belly.r[1], belly.h[1] * 0.95), mul(belly.r[2], belly.h[2] * 1.05)], 1.8, { tag: 'belly' });
  sc.ell(skin, 'torso', add(belly.c, add(mul(belly.r[0], belly.h[0] * 0.58), mul(belly.r[2], 0.9))), [mul(belly.r[0], 1.8), mul(belly.r[1], belly.h[1] * 0.62), mul(belly.r[2], belly.h[2] * 1.1)], 0.6, { tag: 'abs' });
  sc.ell(skin, 'torso', add(s.neck, add(mul(u, -2.5), mul(f, -0.8))), [mul(f, ribs.h[0] * 0.7), mul(l, B.shoulderHalf * 0.86 + 2.2), mul(u, 3.0)], 1.8, { tag: 'yoke' });
  for (const side of [1, -1]) {
    const shd = side > 0 ? s.shoulderL : s.shoulderR, el = side > 0 ? s.elbowL : s.elbowR, knee = side > 0 ? s.kneeL : s.kneeR, hip = side > 0 ? s.hipL : s.hipR;
    // THE FLANK BUNCHES as the knee comes up to it
    const up = clamp(0.5 + 0.6 * dot(norm(sub(knee, hip)), belly.r[0]) - 0.3 * dot(norm(sub(knee, hip)), mul(belly.r[2], -1)), 0, 1);
    sc.ell(skin, 'torso', add(belly.c, add(mul(belly.r[1], side * belly.h[1] * 0.8), mul(belly.r[2], -0.6))), [mul(belly.r[0], 2.2), mul(belly.r[1], 1.4 + 0.5 * up), mul(belly.r[2], 3.0 - 0.7 * up)], 0.9, { tag: 'oblique' });
    sc.cone(skin, 'torso', add(s.neck, add(mul(u, 0.4), mul(f, -1.0))), add(shd, add(mul(u, 0.9), mul(f, -0.6))), 2.5, 1.8, 1.2, { tag: 'trap' });
    // THE BREAST: pulled flat and wide as the arm goes back, bunched as it comes across
    const ud = norm(sub(el, shd)), over = clamp(dot(ud, rf) * 0.7 - side * dot(ud, rl) * 0.5, -0.5, 1);
    sc.ell(skin, 'torso', sum(ribs.c, mul(rf, ribs.h[0] * 0.62 + 0.35 * over), mul(rl, side * ribs.h[1] * (0.45 - 0.05 * over)), mul(ru, ribs.h[2] * 0.4)), [mul(rf, 2.8 + 0.3 * over), mul(rl, 4.1 - 0.35 * over), mul(ru, 3.0)], 0.55, { tag: 'pec' });
    // THE BACK OPENS: the shoulder's blade goes round with the arm, the great muscle under it is drawn out after it
    const fwd = clamp(dot(ud, rf), -1, 1);
    sc.ell(skin, 'torso', sum(ribs.c, mul(rf, -ribs.h[0] * (0.2 - 0.12 * fwd)), mul(rl, side * ribs.h[1] * (1.0 + 0.05 * fwd)), mul(ru, -ribs.h[2] * 0.12)), [mul(rf, 3.2 + 0.4 * fwd), mul(rl, 2.8), mul(ru, 5.4)], 1.1, { tag: 'lat' });
    const bl = sum(ribs.c, mul(rf, -ribs.h[0] * 0.74), mul(rl, side * (ribs.h[1] * 0.42 + 1.3 * Math.max(0, fwd))), mul(ru, ribs.h[2] * 0.28));
    sc.ell(skin, 'torso', bl, [mul(rf, 1.7), mul(rl, 2.5), mul(ru, 3.5)], 0.9, { tag: 'blade' });
  }
  trunk.push(...sc.prims.slice(T0));

  for (const side of ['L', 'R'] as const) {
    const shd = side === 'L' ? s.shoulderL : s.shoulderR, el = side === 'L' ? s.elbowL : s.elbowR, ha = side === 'L' ? s.handL : s.handR;
    const up = `arm${side}`, low = `fore${side}`, out = mul(l, side === 'L' ? 1 : -1);
    const ud = norm(sub(el, shd)), uo = norm(sub(out, mul(ud, dot(out, ud))), f);
    const ufr0 = norm(sub(f, mul(ud, dot(f, ud))), u), ufr = norm(sub(ufr0, mul(uo, dot(ufr0, uo))), norm(cross(ud, uo)));
    const dOut = norm(sub(uo, mul(f, dot(uo, f))), out), dUp0 = norm(cross(f, dOut), u), dUp = dot(dUp0, u) < 0 ? mul(dUp0, -1) : dUp0;
    // (how far the arm is bent: its biceps stands up, its triceps lies out as it straightens)
    const bent = clamp(bendOf(shd, el, ha) / 2.2);
    sc.ell(skin, up, add(shd, add(mul(u, -0.2), mul(uo, 1.2))), [mul(f, 3.6), mul(dOut, 3.3), mul(dUp, 3.4)], 0.8, { tag: 'delt' });
    sc.cone(skin, up, shd, el, 3.0, 2.2, 1.2, { tag: 'upper' });
    sc.ell(skin, up, add(lerp3(shd, el, 0.56 - 0.06 * bent), mul(ufr, 1.1 + 0.55 * bent)), [mul(ud, 3.7 - 0.6 * bent), mul(uo, 2.4), mul(ufr, 2.2 + 0.4 * bent)], 0.5, { tag: 'bicep' });
    sc.ell(skin, up, add(lerp3(shd, el, 0.42), mul(ufr, -1.0 - 0.3 * (1 - bent))), [mul(ud, 3.8), mul(uo, 2.45), mul(ufr, 2.2 + 0.25 * (1 - bent))], 0.5, { tag: 'tricep' });
    sc.cone(skin, low, el, lerp3(el, ha, 0.8), 2.7, 1.9, 1.0, { tag: 'fore' });
    const fd = norm(sub(ha, el)), fo = norm(sub(out, mul(fd, dot(out, fd))), f);
    sc.ell(skin, low, add(lerp3(el, ha, 0.25), mul(fo, 0.7)), [mul(fd, 3.3), mul(fo, 2.5), mul(norm(cross(fd, fo)), 2.3)], 0.6, { tag: 'foreBulge' });
    sc.ell(skin, low, add(lerp3(el, ha, 0.2), mul(fo, -0.7)), [mul(fd, 3.0), mul(fo, 2.0), mul(norm(cross(fd, fo)), 2.2)], 0.6, { tag: 'foreBulge' });
  }

  // THE SHINS (what the trousers hide is not made)
  for (const side of ['L', 'R'] as const) {
    const knee = side === 'L' ? s.kneeL : s.kneeR, ankle = side === 'L' ? s.ankleL : s.ankleR, piece = `shin${side}`;
    const [, lK, lA] = B.legR, sd = norm(sub(ankle, knee)), so = sq(f, sd);
    const cuts = [below(mul(sd, -1), lerp3(knee, ankle, 0.08))];
    sc.cone(skin, piece, knee, ankle, lK * 0.95, lA * 0.95, 1.0, { tag: 'shin', cuts });
    sc.ell(skin, piece, add(lerp3(knee, ankle, 0.32), mul(so, -1.25)), [mul(sd, 3.7), mul(so, 2.4), mul(norm(cross(sd, so)), 2.35)], 0.7, { tag: 'calf', cuts });
    sc.cone(skin, piece, lerp3(knee, ankle, 0.2), lerp3(knee, ankle, 0.85), 0.9, 0.6, 0.8, { tag: 'bone', cuts });
  }
  // THE FEET: heel, arch and toes that grip; set on the floor as today's are
  const feet: { side: 'L' | 'R'; c: V3; fd: V3; fs: V3; up: V3; half: number }[] = [];
  for (const side of ['L', 'R'] as const) {
    const heel = side === 'L' ? s.heelL : s.heelR, ball = side === 'L' ? s.toeL : s.toeR, ankle = side === 'L' ? s.ankleL : s.ankleR;
    const fd = norm(sub(ball, heel)), fs = norm(cross([0, 0, 1], fd), [0, 1, 0]);
    let up = norm(cross(fd, fs));
    if (up[2] < 0) up = mul(up, -1);
    const half = len(sub(ball, heel)) * 0.5, fh = norm([fd[0], fd[1], 0], fd);
    let c = add(lerp3(heel, ball, 0.5), mul(up, 0.9));
    const toeDir = p.air ? fd : fh;
    let tc = add(ball, add(mul(toeDir, 1.1), [0, 0, p.air ? 0.5 : 0.8]));
    const low = Math.min(c[2] - Math.abs(fd[2]) * (half + 0.3) - Math.abs(fs[2]) * 1.7 - Math.abs(up[2]) * 1.05, tc[2] - 0.8);
    if (low < 0 && !p.tip) { c = add(c, [0, 0, -low]); tc = add(tc, [0, 0, -low]); }
    const piece = `foot${side}`, cuts = p.tip ? [] : [FLOOR];
    sc.ell(skin, piece, add(c, mul(fd, -half * 0.75)), [mul(fd, 1.75), mul(fs, 1.55), mul(up, 1.45)], 0.8, { tag: 'heel', cuts });
    sc.cone(skin, piece, add(c, add(mul(fd, -half * 0.7), mul(up, 0.35))), add(c, add(mul(fd, half * 0.75), mul(up, -0.1))), 1.15, 1.2, 1.0, { tag: 'foot', cuts });
    sc.ell(skin, piece, add(c, add(mul(fd, half * 0.75), mul(up, -0.05))), [mul(fd, 1.6), mul(fs, 2.05), mul(up, 1.1)], 0.8, { tag: 'foot', cuts });
    sc.cone(skin, piece, ankle, add(c, add(mul(fd, half * 0.25), mul(up, 0.2))), B.legR[2] * 0.95, 1.15, 0.9, { tag: 'instep', cuts });
    sc.ell(skin, piece, add(tc, mul(toeDir, 0.25)), [mul(toeDir, 1.65), mul(fs, 2.1), p.air || p.tip ? mul(up, 0.95) : [0, 0, 0.95]], 0.5, { tag: 'toes', cuts });
    feet.push({ side, c, fd, fs, up, half });
  }

  // ---- THE HEAD: a big square skull, a jaw like a block, a brow that juts, cheekbones, a nose set crooked twice, one thick ear ----
  const face = mat((h, d) => {
    d.m = m.face;
    const tg = h.prim.tag ?? '', [fw, lf, up] = onHead(h.p);
    if (tg === 'neck') { d.m = m.skin; return; }
    if (tg === 'ear') { if (len(sub(h.p, at(-0.05, Math.sign(lf) * 1.05, -0.06))) < 0.85) d.lift = -2; return; }
    if (tg === 'nose') { d.lift = up > -0.1 && Math.abs(lf + 0.06) < 0.1 ? 1 : 0; return; }
    if (fw > 0.3) {
      // the deep set of his eyes; the hollow under each cheekbone; the stubble's shade on the jaw
      if (up < 0.2 && up > -0.06 && Math.abs(Math.abs(lf) - 0.36) < 0.26) d.tone = 1;
      else if (up < -0.3 && up > -0.62 && Math.abs(lf) > 0.5) d.lift = -1;
      // the scar down through the blind eye, from brow to cheek
      if (Math.abs(lf - (0.4 - 0.1 * (0.3 - up))) < 0.07 && up < 0.5 && up > -0.42) d.lift = 2;
    }
  });
  sc.cone(face, 'neck', add(s.neck, mul(u, -1.6)), s.skull, 3.0, 2.6, 1.2, { tag: 'neck' });
  const headAt = sc.prims.length;
  sc.ell(face, 'face', at(-0.14, 0, 0.06), [mul(hf, R[0] * 0.86), mul(hl, R[1] * 0.92), mul(hu, R[2] * 0.8)], 0.9, { tag: 'skull' });
  sc.box(face, 'face', at(0.24, 0, -0.46), [mul(hf, R[0] * 0.62), mul(hl, R[1] * 0.74), mul(hu, R[2] * 0.42)], 1.2, 0.9, { tag: 'jaw' });
  sc.ell(face, 'face', at(0.7, 0, 0.25), [mul(hf, R[0] * 0.34), mul(hl, R[1] * 0.82), mul(hu, R[2] * 0.17)], 0.6, { tag: 'brow' });
  for (const side of [1, -1]) sc.ell(face, 'face', at(0.6, side * 0.54, -0.16), [mul(hf, 1.25), mul(hl, 1.15), mul(hu, 0.75)], 0.5, { tag: 'cheek' });
  sc.cone(face, 'nose', at(0.86, 0.04, 0.16), at(1.1, -0.14, -0.02), 0.62, 0.8, 0.4, { tag: 'nose' });
  sc.cone(face, 'nose', at(1.1, -0.14, -0.02), at(1.14, 0.02, -0.22), 0.8, 0.95, 0.4, { tag: 'nose' });
  sc.ell(face, 'ear', at(-0.12, 0.94, -0.04), [mul(hf, 0.95), mul(hl, 0.5), mul(hu, 1.3)], 0.3, { tag: 'ear' });
  sc.ell(face, 'ear', at(-0.12, -0.98, -0.02), [mul(hf, 1.15), mul(hl, 0.75), mul(hu, 1.4)], 0.3, { tag: 'ear' });
  void headAt;

  // ---- IRON GREY: the crop, the brows, the walrus moustache and the short beard ----
  const hair = mat((h, d) => {
    d.m = m.hair;
    const tg = h.prim.tag ?? '', [, lf, up] = onHead(h.p);
    if (tg === 'brow' && lf > 0.32 && lf < 0.46) { d.m = m.face; d.tone = 5; return; }
    // (the crop is stubble at the sides: his skull's skin through it)
    if (tg === 'crop' && up < 0.42) d.lift = -1;
    // (the moustache stands light before the darker beard)
    if (tg === 'tash') d.lift = 1;
  });
  const skullC = at(-0.14, 0, 0.06);
  {
    const k = norm(sub(hu, mul(hf, 0.55)));
    const cuts = [{ n: mul(k, -1), o: -dot(k, s.head) + 0.02 * R[2] }];
    sc.ell(hair, 'hair', skullC, [mul(hf, R[0] * 0.86 + 0.4), mul(hl, R[1] * 0.92 + 0.4), mul(hu, R[2] * 0.8 + 0.45)], 0.4, { cuts, tag: 'crop' });
    // short tufts combed back over the crown, each with a lit side and a dark one
    for (const [a, b, c, n] of [[0.42, 0.34, 0.78, 1], [0.46, -0.06, 0.82, 1.1], [0.38, -0.46, 0.76, 1], [0.0, 0.5, 0.86, 1], [0.02, 0.12, 0.96, 1.15], [0.0, -0.3, 0.92, 1.1], [-0.42, 0.34, 0.78, 1], [-0.44, -0.1, 0.84, 1.1]]) {
      sc.cone(hair, 'hair', at(a, b, c - 0.07), at(a - 0.42, b * 1.08, c + 0.02 - 0.12 * (0.5 - a)), 0.85 * n, 0.45, 0.25, { tag: 'tuft' });
    }
  }
  for (const side of [1, -1]) sc.cone(hair, 'brow', at(0.98, side * 0.12, 0.2), at(0.84, side * 0.7, 0.27), 0.62, 0.45, 0.2, { tag: 'brow' });
  sc.ell(hair, 'tash', at(1.04, -0.02, -0.42), [mul(hf, 0.7), mul(hl, R[1] * 0.36), mul(hu, 0.75)], 0.3, { tag: 'tash' });
  for (const side of [1, -1]) sc.cone(hair, 'tash', at(1.02, side * 0.24, -0.46), at(0.92, side * 0.52, -0.96), 0.85, 0.5, 0.25, { tag: 'tash' });
  sc.ell(hair, 'beard', at(0.5, 0, -0.95), [mul(hf, R[0] * 0.46), mul(hl, R[1] * 0.58), mul(hu, R[2] * 0.26)], 0.6, { tag: 'beard' });
  for (const side of [1, -1]) sc.cone(hair, 'beard', at(0.0, side * 0.82, -0.5), at(0.42, side * 0.58, -0.9), 0.4, 0.75, 0.5, { tag: 'jowl' });

  // ---- THE HEADBAND: red cloth wound round his brow, its knot at the back (its two ends: `ends`) ----
  const band = mat((h, d) => {
    d.m = m.band;
    if (h.prim.tag !== 'band') return;
    // (wound twice: a dark line that climbs round his head)
    const [fw, lf, up] = onHead(h.p);
    const mid = 0.44 + 0.16 * fw + 0.05 * Math.sin(Math.atan2(lf, fw) * 2);
    if (Math.abs(up - mid) < 0.05) d.lift = -1;
  });
  {
    const k = norm(sub(hu, mul(hf, 0.16)));
    sc.ell(band, 'band', skullC, [mul(hf, R[0] * 0.86 + 0.95), mul(hl, R[1] * 0.92 + 0.95), mul(hu, R[2] * 0.8 + 0.95)], 0.3, {
      cuts: [{ n: mul(k, -1), o: -dot(k, s.head) - 0.27 * R[2] }, { n: k, o: dot(k, s.head) + 0.6 * R[2] }], tag: 'band' });
    const knot = at(-1.06, -0.12, 0.36);
    sc.ell(band, 'knot', knot, [mul(hf, 1.0), mul(hl, 1.1), mul(hu, 1.0)], 0.2, { tag: 'knot' });
    for (const k2 of [1, -1]) sc.ell(band, 'loop', add(knot, add(mul(hl, 1.3 * k2), mul(hu, 0.45 * k2))), [mul(hf, 0.7), mul(norm(add(hl, mul(hu, 0.4))), 1.2), mul(norm(sub(hu, mul(hl, 0.4))), 0.75)], 0.2, { tag: 'knot' });
  }

  // ---- THE TROUSERS: heavy grey canvas, full to the knee, hacked off below it; three or four great folds a leg ----
  const legOf = (side: 'L' | 'R') => {
    const hip = side === 'L' ? s.hipL : s.hipR, knee = side === 'L' ? s.kneeL : s.kneeR, ankle = side === 'L' ? s.ankleL : s.ankleR;
    const td = norm(sub(knee, hip)), d = norm(sub(ankle, knee)), to = sq(f, td), ts = norm(cross(td, to), l), so = sq(f, d), ss = norm(cross(d, so), l), lag = p.lag?.[side] ?? ([0, 0, 0] as V3);
    const crook = sub(d, td);
    return { hip, knee, ankle, td, d, to, ts, so, ss, lag, hem: lerp3(knee, ankle, 0.14), crook: len(crook) > 0.2 ? norm(crook) : null, bend: Math.acos(clamp(dot(td, d), -1, 1)) };
  };
  const legs = { L: legOf('L'), R: legOf('R') };
  const [lH, lK, lA] = B.legR;
  const cloth = mat((h, d) => {
    d.m = m.cloth;
    const lg = h.prim.piece === 'legL' ? legs.L : h.prim.piece === 'legR' ? legs.R : null;
        if (!lg) return;
    const low = dot(sub(h.p, lg.hem), lg.d), v = sub(h.p, lg.knee), sg = h.prim.piece === 'legL' ? 1 : -1;
    {
      // THE FOLDS: each two flat planes that meet in a hard edge, running down the leg and slanting round it
      const t = dot(sub(h.p, lg.hip), lg.td) / Math.max(1, len(sub(lg.knee, lg.hip))), under = t > 1 || h.prim.tag === 'shank' || h.prim.tag === 'pleat';
      const x = under ? lg.so : lg.to, y = under ? lg.ss : lg.ts, o = under ? v : sub(h.p, lg.hip), ax = under ? lg.d : lg.td, r = sub(o, mul(ax, dot(o, ax))), rr = len(r);
      const run = under ? 1 + dot(v, lg.d) / 9 : t, a = Math.atan2(dot(r, y), dot(r, x)) / D * sg, round = norm(add(mul(x, -Math.sin(a * sg * D)), mul(y, Math.cos(a * sg * D))));
      for (const [a0, a1, from, to, w] of FOLDS) {
        if (run < from || run > to) continue;
        const ends = Math.min(1, (run - from) / 0.12, (to - run) / 0.12), off = (((a - (a0 + (a1 - a0) * run + dot(lg.lag, y) * sg * 9)) % 360) + 540) % 360 - 180, u1 = off * D * rr;
        if (Math.abs(u1) > w * ends) continue;
        d.tilt = mul(round, (u1 > 0 ? 1 : -1) * sg * 0.95);
        break;
      }
    }
  });
  const waistC = add(belly.c, mul(belly.r[2], -belly.h[2] * 0.55));
  sc.ell(cloth, 'seat', pel.c, [mul(pel.r[0], pel.h[0] + 0.9), mul(pel.r[1], pel.h[1] + 0.8), mul(pel.r[2], pel.h[2] + 0.5)], 1.2, { tag: 'seat' });
  sc.ell(cloth, 'seat', waistC, [mul(belly.r[0], belly.h[0] * 0.95 + 0.6), mul(belly.r[1], belly.h[1] * 0.95 + 0.6), mul(belly.r[2], belly.h[2] * 0.5)], 1.2, { tag: 'seat' });
  for (const side of ['L', 'R'] as const) {
    const lg = legs[side], { hip, knee, ankle, td, d, to, ts, so, ss, hem, lag } = lg, piece = `leg${side}`, sg = side === 'L' ? 1 : -1;
    const slack = 1.0, atKnee = below(td, knee), kneeR = lK * 1.06 + 1.25, hemC = below(d, hem), r0 = lH * 1.08 + slack, r1 = lK * 1.02 + slack + 0.1;
    sc.cone(cloth, piece, add(hip, mul(s.hips[2], 1.0)), knee, lH * 1.08 + 0.85, r1, 1.2, { tag: 'leg', cuts: [atKnee] });
    sc.cone(cloth, piece, hip, knee, r0, r1, 1.2, { tag: 'leg', cuts: [atKnee] });
    sc.ell(cloth, piece, add(lerp3(hip, knee, 0.42), mul(to, 1.2)), [mul(td, 4.8 + slack), mul(to, 2.8 + slack), mul(ts, 3.0 + slack)], 1.4, { tag: 'leg', cuts: [atKnee] });
    const k2 = norm(sub(d, mul(td, dot(d, td))), to), k3 = norm(cross(td, k2), l);
    sc.ell(cloth, piece, knee, [mul(td, kneeR), mul(k2, kneeR), mul(k3, kneeR * 0.96)], 1.0, { tag: 'bag', cuts: [hemC] });
    sc.cone(cloth, piece, knee, add(hem, add(mul(d, 2), lag)), lK * 1.06 + 1.1, lK * 1.06 + 1.1, 1.2, { tag: 'shank', cuts: [hemC] });
    sc.ell(cloth, piece, add(lerp3(knee, ankle, 0.3), mul(so, -1.2)), [mul(d, 3.6 + slack), mul(so, 2.4 + slack), mul(ss, 2.3 + slack)], 1.0, { tag: 'shank', cuts: [hemC] });
    // THE FOLDS: ropes of cloth lying in its surface. Down the thigh from the hip, slanting round it; round the crook of a bent knee; pleats at the hem
    if (lg.crook) for (const a of [-52, 0, 52]) {
      const r = kneeR + 0.05 - 0.4 * (1 - clamp(lg.bend)), w = norm(add(mul(lg.crook, Math.cos(a * D)), mul(norm(sub(d, mul(lg.crook, dot(d, lg.crook)))), Math.sin(a * D))));
      sc.cone(cloth, piece, add(knee, add(mul(w, r * 0.86), mul(k3, 2.4))), add(knee, add(mul(w, r * 0.86), mul(k3, -2.4))), 0.75, 0.75, 0.4, { tag: 'fold', cuts: [hemC] });
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 360 + (side === 'L' ? 15 : 40), dir = add(mul(so, Math.cos(a * D)), mul(ss, Math.sin(a * D))), rr = lK * 1.06 + 0.75;
      sc.cone(cloth, piece, add(lerp3(knee, hem, 0.35), mul(dir, rr - 0.2)), add(add(hem, lag), add(mul(dir, rr + 0.25), mul(d, 1))), 0.55, 0.8, 0.4, { tag: 'pleat', cuts: [hemC] });
    }
  }
  // ---- A ROPE FOR A BELT: three turns of it, its knot at his left side, two short ends ----
  const rope = mat((h, d) => {
    d.m = m.rope;
    const v = sub(h.p, waistC), a = Math.atan2(dot(v, belly.r[1]), dot(v, belly.r[0])), z = dot(v, belly.r[2]);
    if (h.prim.tag === 'belt' && Math.sin(a * 13 + z * 2.6) > 0.55) d.lift = -1;
  });
  for (const z of [-1.5, 0.35, 2.1]) {
    const c = add(waistC, mul(belly.r[2], z)), N = 14, rx = belly.h[0] * 0.95 + 1.0, ry = belly.h[1] * 0.95 + 1.0;
    const pt = (i: number): V3 => sum(c, mul(belly.r[0], Math.cos((i / N) * 2 * Math.PI) * rx), mul(belly.r[1], Math.sin((i / N) * 2 * Math.PI) * ry), mul(belly.r[2], 0.35 * Math.sin((i / N) * 2 * Math.PI + z)));
    for (let i = 0; i < N; i++) sc.cone(rope, 'belt', pt(i), pt(i + 1), 1.0, 1.0, 0.25, { tag: 'belt' });
  }
  {
    const k = sum(waistC, mul(belly.r[0], belly.h[0] * 0.62), mul(belly.r[1], belly.h[1] * 0.8 + 1.6)), hang = norm(add([0, 0, -1], mul(belly.r[1], 0.35)));
    sc.ell(rope, 'belt', k, [mul(belly.r[0], 1.5), mul(belly.r[1], 1.2), mul(belly.r[2], 1.7)], 0.3, { tag: 'knot' });
    sc.cone(rope, 'belt', k, sum(k, mul(hang, 5.2), mul(belly.r[0], -0.6)), 0.75, 0.85, 0.2, { tag: 'end' });
    sc.cone(rope, 'belt', k, sum(k, mul(hang, 3.9), mul(belly.r[0], 1.5)), 0.75, 0.85, 0.2, { tag: 'end' });
  }

  // ---- LINEN: strips wound round his right shin and both ankles; round his fists (his own wraps) ----
  /** Wound strips: a dark line where one lies over the next, climbing round a rod from `a` to `b`; `n` turns. */
  const wound = (h: Hit, a: V3, b: V3, ref: V3, n: number, w = 0.22): boolean => {
    const ab = sub(b, a), t = dot(sub(h.p, a), ab) / dot(ab, ab), ax = norm(ab), v = sub(h.p, add(a, mul(ab, t))), X = sq(ref, ax), Y = cross(ax, X);
    const k = t * n + Math.atan2(dot(v, Y), dot(v, X)) / (2 * Math.PI) * 1 + 10 + 0.12 * Math.sin(t * 9);
    return k - Math.floor(k) < w;
  };
  const linen = mat((h, d) => {
    d.m = m.linen;
    if (h.prim.piece === 'bind') { if (wound(h, s.kneeR, s.ankleR, f, 3.6, 0.3)) d.lift = -2; return; }
    if (h.prim.piece.startsWith('ankle')) { if (wound(h, h.prim.piece === 'ankleL' ? s.kneeL : s.kneeR, h.prim.piece === 'ankleL' ? s.ankleL : s.ankleR, f, 4, 0.3)) d.lift = -2; return; }
    const w = at2[h.prim.piece.endsWith('L') ? 0 : 1];
    if (wound(h, sub(w.ha, mul(w.d, 2)), add(w.ha, mul(w.d, 3.4 * w.F)), w.top, 2.6, 0.26)) d.lift = -2;
  });
  for (const ft of feet) {
    const ankle = ft.side === 'L' ? s.ankleL : s.ankleR, piece = `ankle${ft.side}`;
    // (one strip round the ankle and under the arch: heel, arch and toes are bare)
    sc.cone(linen, piece, add(ankle, mul(ft.up, 1.1)), add(ankle, mul(ft.up, -0.1)), lA + 0.45, lA + 0.45, 0.3, { tag: 'anklewrap', cuts: p.tip ? [] : [FLOOR] });
  }

  // ---- HIS FISTS: BIG. The hand bound in linen, brown leather over the knuckles, fingers and thumb bare; a bracer on each forearm ----
  const BIG: Record<'L' | 'R', number> = { L: VET_FIST.k, R: VET_FIST.k * 1.55 };
  const at2: WrapAt[] = (['L', 'R'] as const).map((side) => {
    const el = side === 'L' ? s.elbowL : s.elbowR, ha = side === 'L' ? s.handL : s.handR, d = norm(sub(ha, el));
    const inw0 = (side === 'L' ? p.palmL : p.palmR) ?? mul(l, side === 'L' ? -1 : 1), inw = norm(sub(inw0, mul(d, dot(inw0, d))), u);
    return { side, piece: `fist${side}`, ha, el, d, inw, top: side === 'R' ? norm(cross(d, inw)) : norm(cross(inw, d)), F: BIG[side], far: false, eye: [0, 0, 1] as V3 };
  });
  const plain = wrap === PLAIN_WRAPS;
  const hand = mat((h, d) => {
    d.m = m.hand;
    const w = at2[h.prim.piece.endsWith('L') ? 0 : 1], v = sub(h.p, w.ha), F = w.F, k = dot(v, w.top) / F;
    const far = dot(v, w.d) / F, big = w.side === 'R', at = h.prim.tag;
    if (big) {
      // HIS GREAT FIST TELLS WHAT IT IS FROM EVERY SIDE: sailcloth on the wrist with a dark edge; a leather strap round the knuckles, one across the back of the hand, one round the
      // thumb's root (where a unique's straps lie, which cover them); four fingers parted by dark lines on every side; veins and an old scar on the back of the hand
      d.m = m.fist;
      const out = -dot(v, w.inw) / F;
      if (at === 'thumb') { if (far < 1.75) { d.m = m.strap; if (far > 1.5) d.lift = -2; } else d.lift = 1; return; }
      if (far < 0.42) { d.m = m.linen; if (far > 0.12) d.lift = -3; return; }
      if (far > 1.5 && far < 2.4) { d.m = m.strap; if (far > 2.2) d.lift = -2; else if (far < 1.75) d.lift = 1; return; }
      const slant = k - (-1.6 + (far / 2.2) * 3.1);
      if (far <= 1.5 && out > 0.5 && Math.abs(slant) < 0.42) { d.m = m.strap; return; }
      if (far >= 2.4 && [1.25, -0.05, -1.35].some((c) => Math.abs(k - c) < 0.23)) { LINED.add(d.p); return; }
      if (far < 1.5 && out > 0.8 && (Math.abs(k + 1.35 - far * 0.25) < 0.14 || Math.abs(k - 1.5 + far * 0.3) < 0.14)) d.lift = -1;
      return;
    }
    // (a dark line between each two fingers)
    if (at !== 'thumb' && far > 2.3 && [1.25, -0.05, -1.35].some((c) => Math.abs(k - c) < 0.33)) LINED.add(d.p);
  });
  /** HIS GREAT ARM, skin and sailcloth: two strips wound round it crosswise, each the other way, over muscle they follow; skin between them, old scars on it; the elbow bare. */
  const fr0 = (x: number): number => x - Math.floor(x);
  const great = mat((h, d) => {
    d.m = m.skin;
    const up = h.prim.piece === 'armR', a = up ? s.shoulderR : s.elbowR, b2 = up ? s.elbowR : s.handR, L = len(sub(b2, a)) || 1, ab = norm(sub(b2, a)), v = sub(h.p, a), t = dot(v, ab) / L;
    const X = sq(f, ab), Y = cross(ab, X), g = Math.atan2(dot(v, Y), dot(v, X)) / (2 * Math.PI);
    // (the shoulder is bare; he is bound from above the elbow to the wrist, the elbow's point free)
    if (up ? t < 0.52 || t > 0.93 : t < 0.07 || (h.prim.tag === 'knob' && t < 0.12)) { if (up && t > 0.12 && t < 0.3 && Math.abs(fr0(g * 2.2 + t * 1.5) - 0.5) < 0.045) d.lift = 2; return; }
    // (toward the wrist he is bound whole, turn on turn: no skin between the forearm and the fist)
    if (!up && t > 0.76) { const c = fr0(t * 7 + g + 10.1); d.m = m.linen; d.lift = c < 0.22 ? -2 : c > 0.75 ? 1 : 0; return; }
    const turns = up ? 1.9 : 2.3, fr = (x: number): number => x - Math.floor(x), A = fr(t * turns + g + 10.1), C = fr(t * turns - g + 10.55);
    const on = A < 0.4 ? A / 0.4 : C < 0.36 ? C / 0.36 : -1;
    if (on >= 0) { d.m = m.linen; if (on < 0.2) d.lift = -2; else if (on > 0.72) d.lift = 1; d.tilt = mul(ab, on < 0.5 ? -0.3 : 0.25); return; }
    const e = Math.min(A - 0.4, C - 0.36);
    if (e < 0.05) { d.lift = -2; return; }
    if (Math.abs(fr(t * 3.1 + g * 0.6 + (up ? 0.2 : 0.7)) - 0.5) < 0.05) d.lift = 2;
  });
  const strap = mat((h, d) => {
    d.m = m.strap;
    const w = at2[h.prim.piece.endsWith('L') ? 0 : 1];
    if (!wrap.strapPaint) return;
    const own = wrap.strapPaint(h, w);
    if (own) d.own = own;
  });
  const refs = new Map<number, V3>(), hands = sc.prims.length;
  for (const w of at2) {
    const first = sc.prims.length;
    const { ha, el, d, top, inw, piece, F } = w;
    if (w.side === 'R') {
      // THE ARM ITSELF: a round heavy shoulder, biceps and triceps, an elbow, a forearm that swells and narrows to its wrist
      const sh = s.shoulderR, ud = norm(sub(el, sh)), out2 = mul(l, -1), uo = sq(out2, ud, f), uf = norm(cross(ud, uo)), front = dot(uf, f) < 0 ? mul(uf, -1) : uf, bent = clamp(bendOf(sh, el, ha) / 2.2), up2 = norm(cross(uo, ud));
      sc.ell(great, 'armR', add(sh, add(mul(uo, 1.0), mul(ud, 0.4))), [mul(ud, 5.0), mul(uo, 4.4), mul(up2, 4.7)], 0.8, { tag: 'cap' });
      sc.cone(great, 'armR', sh, el, 3.7, 2.9, 1.0, { tag: 'upper' });
      sc.ell(great, 'armR', add(lerp3(sh, el, 0.56 - 0.05 * bent), mul(front, 1.3 + 0.7 * bent)), [mul(ud, 4.6 - 0.7 * bent), mul(uo, 3.3), mul(front, 2.9 + 0.5 * bent)], 0.5, { tag: 'bicep' });
      sc.ell(great, 'armR', add(lerp3(sh, el, 0.46), mul(front, -1.3)), [mul(ud, 4.8), mul(uo, 3.3), mul(front, 2.8)], 0.5, { tag: 'tricep' });
      sc.ell(great, 'foreR', el, [mul(d, 3.0), mul(sq(uo, d), 3.0), mul(cross(d, sq(uo, d)), 3.0)], 0.6, { tag: 'knob' });
      const fo = sq(uo, d, f), fu = cross(d, fo);
      sc.cone(great, 'foreR', el, lerp3(el, ha, 0.92), 3.3, 2.7, 1.0, { tag: 'fore' });
      sc.ell(great, 'foreR', add(lerp3(el, ha, 0.34), mul(fo, 1.0)), [mul(d, 5.0), mul(fo, 3.7), mul(fu, 3.8)], 0.7, { tag: 'foreBulge' });
      sc.ell(great, 'foreR', add(lerp3(el, ha, 0.3), mul(fo, -1.0)), [mul(d, 4.5), mul(fo, 3.2), mul(fu, 3.5)], 0.7, { tag: 'foreBulge' });
    }
    // (the fists are the same under every unique's wraps, so that what those change can be laid over him)
    const bare = w.side === 'R', bound = bare ? hand : linen, lin = `wrap${w.side}`, g = bare ? 0 : 0.2;
    sc.cone(bound, lin, lerp3(el, ha, bare ? 0.9 : 0.8), add(ha, mul(d, (bare ? 0.35 : 0.6) * F)), bare ? 2.7 : 1.95 + g, bare ? 1.45 * F : 2.2 * F, 0.8, { tag: 'wrist' });
    sc.box(bound, lin, add(ha, mul(d, (bare ? 1.35 : 1.45) * F)), [mul(d, (bare ? 1.7 : 1.95) * F), mul(top, (bare ? 2.45 : 2.65) * F + g), mul(inw, (bare ? 1.8 : 2.05) * F + g)], (bare ? 0.75 : 1.2) * F, bare ? 0.5 : 0.8, { tag: 'fist' });
    const A = sum(ha, mul(d, 2.7 * F), mul(inw, 0.75 * F), mul(top, 1.9 * F)), C = sum(ha, mul(d, 2.7 * F), mul(inw, 0.75 * F), mul(top, -2.0 * F));
    sc.cone(hand, piece, A, C, 1.25 * F, 1.15 * F, 0.4, { tag: 'fingers' });
    for (let i = 0; i < 4; i++) sc.ell(hand, piece, sum(ha, mul(d, 3.3 * F), mul(inw, -0.55 * F), mul(top, (1.9 - i * 1.3) * F)), [mul(d, (bare ? 0.95 : 0.7) * F), mul(top, (bare ? 0.68 : 0.72) * F), mul(inw, (bare ? 1.3 : 0.85) * F)], bare ? 0.15 : 0.3, { tag: 'knuckle' });
    sc.cone(hand, `thumb${w.side}`, sum(ha, mul(d, 0.9 * F), mul(top, 2.4 * F), mul(inw, 0.6 * F)), sum(ha, mul(d, 2.9 * F), mul(top, 1.5 * F), mul(inw, 1.75 * F)), 0.95 * F, 0.85 * F, 0.3, { tag: 'thumb' });
    // (his great fist is bare: knuckles, fingers and the thumb over them)
    if (!bare || !plain) {
    // the straps, exactly where they always were: round the knuckles, across the back of the hand, round the wrist
    const sn = `strap${w.side}`;
    sc.box(strap, sn, sum(ha, mul(d, 1.95 * F), mul(inw, -0.1 * F)), [mul(d, 0.42 * F), mul(top, 2.78 * F + g), mul(inw, 2.22 * F + g)], 0.4 * F, 0.15, { tag: 'strap' });
    const kb = [below(d, add(ha, mul(d, 2.37 * F))), below(mul(d, -1), add(ha, mul(d, 1.53 * F)))];
    sc.cone(strap, sn, A, C, 1.25 * F + 0.3, 1.15 * F + 0.3, 0.15, { tag: 'strap', cuts: kb });
    sc.box(strap, sn, add(ha, mul(d, 1.5 * F)), [mul(d, 2.0 * F + 0.3), mul(top, 2.65 * F + 0.3 + g), mul(inw, 2.05 * F + 0.3 + g)], 1.25 * F, 0.15, { tag: 'strap', cuts: kb });
    }
    if (!plain) {
      const sn = `strap${w.side}`;
      sc.cone(strap, sn, sum(ha, mul(inw, -2.0 * F), mul(top, -1.6 * F)), sum(ha, mul(d, 2.2 * F), mul(inw, -2.15 * F), mul(top, 1.5 * F)), 0.5, 0.5, 0.15, { tag: 'strap' });
      sc.cone(strap, sn, add(ha, mul(d, -0.3 * F)), add(ha, mul(d, 0.5 * F)), 2.3 * F, 2.35 * F, 0.15, { tag: 'strap' });
      sc.box(strap, sn, add(ha, mul(d, 1.5 * F)), [mul(d, 2.0 * F + 0.3), mul(top, 2.65 * F + 0.3), mul(inw, 2.05 * F + 0.3)], 1.25 * F, 0.15, { tag: 'strap', cuts: [below(d, add(ha, mul(d, 0.5 * F))), below(mul(d, -1), add(ha, mul(d, -0.3 * F)))] });
    }
    sc.prims.slice(first).forEach((q, i) => { if (q.k === 'cone') refs.set(first + i, Math.abs(dot(norm(sub(q.b, q.a)), inw)) < 0.8 ? inw : top); });
  }
  if (wrap.extras) for (const w of at2) wrap.extras(sc, w, p.phase);
  return { sc, looks, s, refs, hands };
}

/** The folds of a trouser leg, by the leg's own measure: the angle round it at the hip and at the knee (0 the front, 90 outside), from where to where down it
 * (0 the hip, 1 the knee), how wide on each side of the crest. */
const FOLDS: readonly (readonly [number, number, number, number, number])[] = [[-40, 40, 0.02, 0.92, 2.1], [40, 110, 0.12, 1.3, 2.1], [110, 185, 0.0, 0.95, 2.1], [185, 250, 0.1, 1.3, 2.1], [262, 318, 0.2, 1.3, 1.9]];

/** Where a point of a solid lies on the same solid of another pose, and how it faces there: his light is taken from that pose. */
function carried(a: Prim, b: Prim, p: V3, n: V3, refA: V3, refB: V3): readonly [V3, V3] {
  const frame = (q: Prim, ref: V3): readonly [V3, V3, V3, V3] => {
    if (q.k === 'cone') { const t = norm(sub(q.b, q.a)), x = sq(ref, t, norm(cross(t, [0.3, 0.9, 0.2]))); return [q.a, t, x, cross(t, x)]; }
    if (q.k === 'tri') return [q.a, [1, 0, 0], [0, 1, 0], [0, 0, 1]];
    return [q.c, unit(q.axes[0]), unit(q.axes[1]), unit(q.axes[2])];
  };
  const A = frame(a, refA), C = frame(b, refB), v = sub(p, A[0]);
  const kx = a.k === 'cone' && b.k === 'cone' ? len(sub(b.b, b.a)) / (len(sub(a.b, a.a)) || 1) : 1;
  const go = (w: V3, k: number): V3 => add(mul(C[1], dot(w, A[1]) * k), add(mul(C[2], dot(w, A[2])), mul(C[3], dot(w, A[3]))));
  return [add(C[0], go(v, kx)), norm(go(n, 1), n)];
}

/** His solids for the light alone, a little within themselves: the shadows he throws on himself. */
function shades(b: Solid7, sc: Sculpt): void {
  const quad = (p: V3, q: V3, r: V3, s: V3): void => { b.ghosts.push([p, q, r], [p, r, s]); };
  const loft = (rs: V3[][]): void => { for (let i = 0; i + 1 < rs.length; i++) for (let j = 0; j < rs[i].length; j++) { const k = (j + 1) % rs[i].length; quad(rs[i][j], rs[i + 1][j], rs[i + 1][k], rs[i][k]); } };
  for (const p of sc.prims) {
    if (p.tag === 'fold' || p.tag === 'pleat' || p.tag === 'vest' || p.tag === 'tatter' || p.tag === 'loose' || p.tag === 'strap' || p.tag === 'band' || p.tag === 'fire') continue;
    if (p.k === 'cone') {
      const t = norm(sub(p.b, p.a)), x = norm(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), y = cross(t, x), e = 0.86;
      loft([ring(sub(p.a, mul(t, p.ra * 0.5)), mul(x, p.ra * 0.55), mul(y, p.ra * 0.55), 8), ring(p.a, mul(x, p.ra * e), mul(y, p.ra * e), 8), ring(p.b, mul(x, p.rb * e), mul(y, p.rb * e), 8), ring(add(p.b, mul(t, p.rb * 0.5)), mul(x, p.rb * 0.55), mul(y, p.rb * 0.55), 8)]);
    } else if (p.k === 'tri') b.ghosts.push([p.a, p.b, p.c]);
    else {
      const [x, y, z] = p.axes, e = p.k === 'box' ? 0.92 : 0.86;
      loft([-80, -48, -16, 16, 48, 80].map((a) => ring(add(p.c, mul(z, Math.sin(a * D) * e)), mul(x, Math.cos(a * D) * e), mul(y, Math.cos(a * D) * e), 9)));
    }
  }
}

/** (`sc`: his solids, not yet turned, as his old painter hands them back: his copy in floor 18's glass is cracked by them) */
export interface BrawlerNew extends Drawn7 { s: Skeleton; sc: Sculpt }
/** His eyes' own colours (his copy's turn the Hush's: art/reflections_up.ts). */
export const ANEW_EYES: readonly string[] = [EYES[0], EYES[5], EYES[4]].map((c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`);
/** His body's dots and his band's ends, kept a while by `key` (his pose and his side): the same whatever his fists wear, so that seven sets of him are not
 * marched seven times (tools/brawler_anew_bake.ts paints them one after another). */
const BODY = new Map<string, { dots: SkinDot[]; tails: V3[][] }>();
/** HIM, at a pose, truly turned: what dev/sculpt_veteran.ts paintVeteran gives, painted anew. `lit`: the pose his light is taken from, if not this one. */
export function paintBrawlerNew(p: Hung, turn = 0, wrap: WrapSkin = PLAIN_WRAPS, lit: Hung | null = null, view: GameView = 'front', rim: string | null = CYAN[2], key = '', only: RegExp | null = null): BrawlerNew {
  const b = new Solid7();
  b.sun = 0.47;
  // (the palest tone is sweat's shine and nothing else's; held to its tones a stuff takes no half shade, which would tip a plane from one to the next as he breathes)
  const HELD = [0, 1, 2, 3, 4, 5, 5];
  const m: Stuffs = {
    skin: b.stuff({ ramp: SKIN, steps: HELD, gain: 1.12, lift: 0.05, least: 1, gloss: 0.978, shine: 1, whole: 4, seam: 2.4 }),
    // (never darker than its third tone, but for the hard line where an arm or a fist stands before it)
    chest: b.stuff({ ramp: SKIN, steps: [2, 2, 2, 3, 4, 5, 5], gain: 1.12, lift: 0.05, gloss: 0.978, shine: 1, whole: 4, seam: 1.2 }),
    hand: b.stuff({ ramp: SKIN, steps: HELD, gain: 1.12, lift: 0.05, gloss: 0.985, shine: 1, whole: 4, seam: 2.4, paint: (_u, _v, t, q) => (LINED.has(q) ? [m.hand, Math.max(1, t - (t > 4 ? 2 : 1))] : 0) }),
    fist: b.stuff({ ramp: FIST, steps: HELD, gain: 1.12, lift: 0.03, gloss: 0.99, shine: 1, whole: 4, seam: 2.4, paint: (_u, _v, t, q) => (LINED.has(q) ? [m.fist, Math.max(0, t - 3)] : 0) }),
    face: b.stuff({ ramp: FACE, steps: HELD, gain: 0.9, lift: 0.1, least: 2, seam: 1.6 }),
    hair: b.stuff({ ramp: HAIR, steps: HELD, gain: 1.2, lift: -0.06, whole: 2, seam: 2 }),
    band: b.stuff({ ramp: BAND, steps: HELD, gain: 1.05, lift: -0.03, least: 1, whole: 3, seam: 3 }),
    bandIn: b.stuff({ ramp: BAND, gain: 0.9, lift: -0.16, whole: 3 }),
    vest: b.stuff({ ramp: VEST, steps: HELD, gain: 1.15, lift: -0.05, gloss: 0.965, shine: 1, whole: 3, seam: 2.4 }),
    strap: b.stuff({ ramp: wrap === PLAIN_WRAPS ? STRAP : seven(wrap.strap), gain: 1.05, lift: 0.0, whole: 3, seam: 3 }),
    linen: b.stuff({ ramp: LINEN, steps: [1, 1, 2, 3, 4, 4, 5], gain: 1.05, lift: 0.02, least: 1, whole: 2, seam: 3 }),
    cloth: b.stuff({ ramp: CLOTH, steps: HELD, gain: 1.2, lift: -0.045, whole: 5, seam: 2.4 }),
    rope: b.stuff({ ramp: ROPE, steps: HELD, gain: 1.0, lift: 0.05, least: 2, whole: 2, seam: 2 }),
    dust: b.stuff({ ramp: DUST, steps: HELD, gain: 1.15, lift: -0.05, whole: 3, seam: 2.4 }),
    iron: b.stuff({ ramp: IRON, gain: 1.3, gloss: 0.9, shine: 1 }),
    eye: b.stuff({ ramp: EYES }),
  };
  void rampOf;
  const A = ((turn % 360) * Math.PI) / 180, C = Math.cos(A), S = Math.sin(A);
  const spun = (v: V3): V3 => [v[0] * C - v[1] * S, v[0] * S + v[1] * C, v[2]], back = (v: V3): V3 => [v[0] * C + v[1] * S, -v[0] * S + v[1] * C, v[2]];
  /** The way something faces, turned as he is; where something is, turned and moved as he is; and back again. */
  const go = (v: V3): V3 => spun(tipped(p.tip, v, true)), home = (v: V3): V3 => untipped(p.tip, back(v), true);
  const BY: V3 = p.tip ? spun(tipped(p.tip, [0, 0, 0])) : [0, 0, 0], put = (v: V3): V3 => add(go(v), BY), homeAt = (v: V3): V3 => home(sub(v, BY));
  const now = sculptNew(p, wrap, m), was = lit ? sculptNew(lit, wrap, m) : now;
  const turned = new Sculpt(), light = new Sculpt();
  graft(turned, now.sc, go, BY);
  graft(light, was.sc, go, BY);
  const number = new Map<Prim, number>();
  turned.prims.forEach((q, i) => number.set(q, i));
  const same = lit !== null && was.sc.prims.length === now.sc.prims.length;
  shades(b, same ? light : turned);
  // (every part's number the same in every picture: `steady` holds one against another by them)
  for (const q of now.sc.prims) b.named(partOf(q.piece));
  for (const n of ['tailB', 'tailA', 'endR1', 'endR2']) b.named(n);
  const st = stage(view as PaintView, CANVAS.ax, CANVAS.ay, CANVAS);
  const owns = new Map<string, number>();
  const each = (d: SkinDot, hit: Hit, mat: number, own: string | null): void => {
    const i = number.get(hit.prim) ?? 0;
    d.name = partOf(hit.prim.piece);
    const look = now.looks[mat], colour = (c: string): number => { let k = owns.get(c); if (k === undefined) owns.set(c, (k = b.stuff({ ramp: seven([c, c, c, c, c]).map((_, n, r) => r[3]), takes: 0, glows: true }))); return k; };
    if (look) {
      look({ ...hit, p: homeAt(hit.p), n: home(hit.n), prim: now.sc.prims[i] }, d);
      const e = d as Dot, mine = e.own;
      if (mine) { d.m = colour(mine); d.tone = 3; }
      if (e.tilt) d.ln = norm(add(hit.n, go(e.tilt)));
    } else {
      // (what a unique's wraps add to a fist, as it is painted there)
      const c = own ?? turned.mats[mat].ramp[hit.tone];
      d.m = colour(c);
      d.tone = 3;
      d.name = `own${mat}`;
    }
    if (same) {
      const q = light.prims[i];
      [d.lp, d.ln] = carried(hit.prim, q, hit.p, d.ln ?? hit.n, go(now.refs.get(i) ?? now.s.upper[0]), go(was.refs.get(i) ?? was.s.upper[0]));
      // (the sweat's shine is of that pose too)
      d.n = d.ln as V3;
    }
  };
  // (his hands touch no stuff of his body's, so the two are marched one after the other, and the nearer dot wins)
  const some = (from: number, to: number): SkinDot[] => {
    const part = new Sculpt(), was0 = b.skins.length;
    part.mats.push(...turned.mats.map((q) => ({ ...q })));
    part.prims.push(...turned.prims.slice(from, to).filter((q) => !only || only.test(q.piece)));
    marched(b, part, view as PaintView, st, CANVAS.ax, CANVAS.ay, CANVAS, '', each);
    return b.skins.slice(was0);
  };
  let body = key && !only ? BODY.get(key) : undefined;
  if (body) b.skins.push(...body.dots);
  else {
    body = { dots: some(0, now.hands), tails: only ? [] : sculptVeteran(p, turn).tails };
    if (key && !only) BODY.set(key, body);
    if (BODY.size > 16) BODY.delete(BODY.keys().next().value as string);
  }
  some(now.hands, turned.prims.length);
  ends(b, m, p, turn, put, go, body.tails);
  if (wrap === PLAIN_WRAPS && (!only || only.test('fistR'))) knuckles(b, m, p, now.s, put);
  if (!only) { loose(b, m, p, now.s, put); eyes(b, m, now.s, put); }
  return { ...paint7(b, st, [], CANVAS.w, CANVAS.h, rim), s: now.s, sc: Object.assign(now.sc, { spin: turn }) };
}

/** THE HEADBAND'S TWO ENDS: strips of cloth with a fold along them, their lines today's own; torn at the end in two tongues. */
function ends(b: Solid7, m: Stuffs, p: VetPose, turn: number, put: (v: V3) => V3, go: (v: V3) => V3, lines: V3[][]): void {
  const hl = p.bones ? solve(VET_BUILD, { ...standing(VET_BUILD), ...p.bones } as Posed).face[1] : [0, 1, 0] as V3;
  const a = (-turn * Math.PI) / 180, e: V3 = norm([0.612, -0.612, 0.5]), eye: V3 = [e[0] * Math.cos(a) - e[1] * Math.sin(a), e[0] * Math.sin(a) + e[1] * Math.cos(a), e[2]];
  void go;
  lines.forEach((pts, i) => {
    const which = i === 0 ? 1 : 0, phase = p.phase + which * 1.7, N = pts.length - 1, name = which ? 'tailB' : 'tailA';
    const rows = pts.map((c, k) => {
      const dd = norm(sub(pts[Math.min(N, k + 1)], pts[Math.max(0, k - 1)])), across = about(norm(cross(dd, eye), hl), dd, 38 * Math.sin(phase * 0.8 + k * 0.55)), nn = cross(dd, across);
      const w = (1.75 - (k / N) * 0.35) * (k === 0 ? 0.6 : 1), bow = 0.55 * Math.sin(phase + k * 0.9);
      return [add(c, mul(across, w)), add(c, mul(nn, bow)), add(c, mul(across, -w))].map(put);
    });
    const slope = (k: number): number => 0.1 * Math.sin(phase + k * 1.15);
    b.loft(name, m.band, rows.slice(0, N), { open: true, back: m.bandIn, dk: (k, j) => slope(k) + (j ? -0.1 : 0.05) });
    const [x, y, z] = rows[N - 1], end = rows[N], far = sub(end[1], y);
    b.tri(name, m.band, x, y, add(add(x, mul(far, 1.25)), mul(sub(y, x), 0.25)), 0, m.bandIn);
    b.tri(name, m.band, y, z, add(add(z, mul(far, 0.8)), mul(sub(y, z), 0.3)), -0.1, m.bandIn);
  });
}

/** One light dot on each knuckle of the great fist, so that it is told from whatever is behind it; and three iron studs on the leather behind them, on the back of the hand. */
function knuckles(b: Solid7, m: Stuffs, p: Hung, s: Skeleton, put: (v: V3) => V3): void {
  const d = norm(sub(s.handR, s.elbowR)), i0 = p.palmR ?? s.upper[1], inw = norm(sub(i0, mul(d, dot(i0, d))), s.upper[2]), top = norm(cross(d, inw)), F = VET_FIST.k * 1.55;
  for (let i = 0; i < 4; i++) {
    const at = put(sum(s.handR, mul(d, 3.95 * F), mul(inw, -0.95 * F), mul(top, (1.9 - i * 1.3) * F)));
    b.dot(at, m.fist, 2, 'handR', 1, 0, 6);
    b.dot(at, m.fist, 6, 'handR', 0, 0, 6);
  }
  for (const k of [1.55, -0.05, -1.65]) {
    const at = put(sum(s.handR, mul(d, 1.95 * F), mul(inw, -1.95 * F), mul(top, k * F)));
    b.dot(at, m.iron, 1, 'handR', 1, 1, 2.5);
    b.dot(at, m.iron, 4, 'handR', 0, 0, 2.5);
  }
}

/** THE TWO LOOSE ENDS OF THE GREAT ARM'S STRIPS, one above the wrist, one above the elbow: they fly behind it as it goes, and hang when it rests; clear of his trunk, and of the floor. */
function loose(b: Solid7, m: Stuffs, p: Hung, s: Skeleton, put: (v: V3) => V3): void {
  const down = untipped(p.tip, [0, 0, -1], true), trunk = trunkOf(VET_BUILD, s), out = mul(s.upper[1], -1);
  for (const [name, a, z, t, wind, long, w0] of [['endR1', s.elbowR, s.handR, 0.72, p.wind?.wrist, 10, 1.25], ['endR2', s.shoulderR, s.elbowR, 0.72, p.wind?.arm, 8, 1.15]] as const) {
    const along = norm(sub(z, a)), side = sq(add(out, mul(down, 0.35)), along, s.upper[0]), v = wind ?? [0, 0, 0] as V3, fast = Math.min(1, len(v) / 9), root = add(lerp3(a, z, t), mul(side, 2.9)), N = 5, len1 = long * (1 + 0.55 * fast), ph = p.phase * 1.3 + (name === 'endR1' ? 0 : 2);
    const dir = norm(sum(mul(norm(v, down), -1.5 * fast), mul(down, 0.95 - 0.75 * fast), mul(side, 0.3), mul(p.trail ?? down, 0.35)), down), sway = sq(cross(dir, along), dir, side);
    const pts: V3[] = [root];
    for (let i = 1; i <= N; i++) {
      let q = add(add(pts[i - 1], mul(norm(add(mul(dir, i === 1 ? 0.8 : 1), mul(side, i === 1 ? 0.6 : 0))), len1 / N)), mul(sway, (0.5 + 0.35 * fast) * Math.sin(ph + i * 1.25)));
      for (const o of trunk) { const u = sub(q, o.c), e = Math.hypot(dot(u, o.r[0]) / (o.h[0] + 1.6), dot(u, o.r[1]) / (o.h[1] + 1.6), dot(u, o.r[2]) / (o.h[2] + 1.6)); if (e < 1 && e > 0.05) q = add(o.c, mul(u, 1 / e)); }
      if (!p.tip && q[2] < 0.8) q = [q[0], q[1], 0.8];
      pts.push(q);
    }
    const rows = pts.map((c, i) => { const d = norm(sub(pts[Math.min(N, i + 1)], pts[Math.max(0, i - 1)])), x = about(sq(add(along, mul(side, 0.3)), d, sway), d, 30 * Math.sin(ph + i * 0.7)), w = w0 * (1 - 0.25 * (i / N)); return [add(c, mul(x, w)), add(c, mul(x, -w))].map(put); });
    b.loft(name, m.linen, rows.slice(0, N), { open: true, back: m.linen, dk: (i) => 0.12 * Math.sin(ph + i * 1.2) });
    const [x, y] = rows[N - 1], [x1, y1] = rows[N];
    b.tri(name, m.linen, x, y, lerp3(x1, y1, 0.2), 0, m.linen);
    b.tri(name, m.linen, lerp3(x, y, 0.45), y, lerp3(y, y1, 0.65), -0.1, m.linen);
  }
}

/** HIS EYES: the right one dark and awake under its brow, with one dot of light beside it; the left milk white, blind, the scar through it. */
function eyes(b: Solid7, m: Stuffs, s: Skeleton, go: (v: V3) => V3): void {
  const [hf, hl, hu] = s.face, R = VET_BUILD.headR;
  const at = (fw: number, lf: number, up: number): V3 => go(add(s.head, add(mul(hf, R[0] * fw), add(mul(hl, R[1] * lf), mul(hu, R[2] * up)))));
  // (whichever part of the face lies there: the cheek, the brow over it, the side of the nose)
  for (const on of ['face', 'brow', 'nose']) {
    for (const [dx, dy, tone] of [[0, 0, 0], [1, 0, 0]] as const) b.dot(at(0.86, -0.36, 0.06), m.eye, tone, on, dx, dy, 2.4);
    // (blind: milk white, a dark lid over it; the scar, a pale line from the brow over it and down the cheek)
    for (const [dx, dy, tone] of [[-1, 0, 5], [0, 0, 6], [0, 1, 4]] as const) b.dot(at(0.86, 0.38, 0.06), m.eye, tone, on, dx, dy, 2.4);
  }
  for (const on of ['face', 'brow', 'nose', 'band', 'tash']) for (const [up, lf] of [[0.44, 0.47], [0.32, 0.45], [-0.14, 0.4], [-0.27, 0.38], [-0.4, 0.35], [-0.52, 0.33]] as const) {
    if (on === 'band' && up < 0.4) continue;
    b.dot(at(up > 0.2 ? 0.9 : 0.8, lf, up), m.face, up > 0.2 ? 6 : 5, on, 0, 0, 2.4);
  }
}
export type { Box };

/**
 * HIS FACE FREE IN HIS GUARD: each guarding fist a little lower and further out than his moves have it, under his chin (along his chest: forward, left, up),
 * so that eye, nose and moustache are seen from in front. The one change to his poses made here. It is whole where a fist is held at its guard and fades out as
 * the fist leaves it (gone at `FREE` lengths from there), in every move: so nothing jumps where a blow begins or ends, and a blow lands where it always did.
 */
const LOWER: { L: V3; R: V3 } = { L: [0.8, 3.4, -3.4], R: [8.5, -8.6, -7.6] };
const FREE = 10;
/** Where the great fist is held, ready to go: at his ribs, the elbow out behind him (from his neck, along his chest). */
const RIBS: V3 = [7.0, -15.6, -5.2];
/** How much further out his shoulders are than his bones have them. */
const BROAD = 2.6;
/** Where each fist is held in his guard, from his neck, along his chest. */
const GUARDS = ((): { L: V3; R: V3 } => {
  const s = vetAt(VET_STAND, 0).s;
  return { L: inChest(s, s.handL), R: inChest(s, s.handR) };
})();
function inChest(s: Skeleton, p: V3): V3 {
  const v = sub(p, s.neck), [f, l, u] = s.chest;
  return [dot(v, f), dot(v, l), dot(v, u)];
}
const FREED = new Map<string, VetPose & { s: Skeleton }>();
/** His pose at a frame of a move (dev/veteran_moves.ts vetAt), his guarding fists off his face. */
export function freeAt(m: VetMotion, k: number): VetPose & { s: Skeleton } {
  const key = `${m.id}|${m.long}|${k}`, had = FREED.get(key);
  if (had) return had;
  const was = vetAt(m, k), s: Skeleton = { ...was.s }, [f, l, u] = s.chest;
  for (const side of ['L', 'R'] as const) {
    const [hand, elbow, shoulder] = side === 'L' ? (['handL', 'elbowL', 'shoulderL'] as const) : (['handR', 'elbowR', 'shoulderR'] as const);
    // (A BACK LIKE A DOOR: each shoulder a hand's breadth further out than his bones have it)
    s[shoulder] = add(s[shoulder], mul(l, side === 'L' ? BROAD : -BROAD));
    const S = s[shoulder], E = was.s[elbow], H = was.s[hand], t = clamp(1 - len(sub(inChest(s, H), GUARDS[side])) / FREE), w = t * t * (3 - 2 * t);
    const by = LOWER[side], a = len(sub(E, was.s[shoulder])) + 0.6, b = len(sub(H, E)) + 0.4, H0 = add(add(H, mul(l, (side === 'L' ? 1 : -1) * BROAD * 0.5)), mul(sum(mul(f, by[0]), mul(l, by[1]), mul(u, by[2])), side === 'L' ? w : 0)), H1 = side === 'L' ? H0 : lerp3(H0, sum(s.neck, mul(f, RIBS[0]), mul(l, RIBS[1]), mul(u, RIBS[2])), w);
    // (the elbow keeps to the side of the arm it was on, his bones their lengths)
    const old = sub(sub(E, S), mul(norm(sub(H, S)), dot(sub(E, S), norm(sub(H, S))))), pole = side === 'R' ? add(mul(old, 1 - w), mul(sum(mul(f, -1), mul(l, -0.42), mul(u, -0.5)), 6 * w)) : old, way = norm(sub(H1, S)), full = len(sub(H, was.s[shoulder])) / (len(sub(E, was.s[shoulder])) + len(sub(H, E))), d = Math.min(Math.max(len(sub(H1, S)), full > 0.94 ? (a + b) * full : 0), a + b - 0.05), x = clamp((a * a - b * b + d * d) / (2 * d), -a, a);
    s[elbow] = add(S, add(mul(way, x), mul(sq(pole, way), Math.sqrt(Math.max(0, a * a - x * x)))));
    s[hand] = add(S, mul(way, d));
  }
  const now = { ...was, s };
  FREED.set(key, now);
  if (FREED.size > 4000) FREED.delete(FREED.keys().next().value as string);
  return now;
}

/** His pose at a frame, the canvas of his trousers behind it: where his knees were a picture before, against his hips. */
function hung(m: VetMotion, k: number, round: number): Hung {
  const now = freeAt(m, k), was = freeAt(m, round ? (k - 1 + round) % round : Math.max(0, k - 1));
  const lag = (a: 'kneeL' | 'kneeR'): V3 => {
    const v = mul(sub(sub(was.s[a], was.s.pelvis), sub(now.s[a], now.s.pelvis)), 0.4), n = len(v);
    return n > 0.9 ? mul(v, 0.9 / n) : v;
  };
  const tip = (m as NewMotion).tip?.(k);
  // (how the great arm has gone through the hall since the picture before, told in his own measure: its two loose ends fly behind it)
  const k0 = round ? k - 1 : Math.max(0, k - 1), kw = round ? ((k0 % round) + round) % round : k0, tip0 = (m as NewMotion).tip?.(kw), c1 = carryAt(m, k), c0 = round ? [c1[0] - (carryAt(m, 1)[0] - carryAt(m, 0)[0]), c1[1]] : carryAt(m, k0);
  const flat = (v: V3, deg: number): V3 => about(v, [0, 0, 1], deg), hall = (sk: Skeleton, t: Tip | undefined, at: number, c: readonly number[], j: 'handR' | 'elbowR'): V3 => add(flat(tipped(t, sk[j]), spinAt(m, at)), [c[0], c[1], 0]);
  const gust = (j: 'handR' | 'elbowR'): V3 => untipped(tip, flat(sub(hall(now.s, tip, k, c1, j), hall(was.s, tip0, kw, c0, j)), -spinAt(m, k)), true);
  return { ...now, wind: { wrist: gust('handR'), arm: gust('elbowR') }, ...(tip ? { tip, air: true, trail: untipped(tip, now.trail, true) } : {}), lag: { L: lag('kneeL'), R: lag('kneeR') } };
}

const LIT_AT = new Map<object, (VetPose & { s: Skeleton })[]>(), RAW = new Map<string, BrawlerNew>(), NUMBER = new WeakMap<object, number>();
let numbers = 0;
/**
 * HIM AT A FRAME OF A MOVE, AS THE GAME SHOWS HIM (art/veteran_art.ts vetFrame): his light taken from a held pose (art/anew_still.ts heldPose), and his tones
 * held against the pictures beside this one (art/anew_solid.ts steady): up to four to each side while he has hardly left the pose, one while he moves, none
 * where he is flung or turns. `side`: how far he is turned for the side he is seen from.
 */
export const brawlerFrame = (m: VetMotion, f: number, side: number, wrap: WrapSkin): Px => brawlerDrawn(m, f, side, wrap).px;
export function brawlerDrawn(m: VetMotion, f: number, side: number, wrap: WrapSkin): BrawlerNew {
  let id = NUMBER.get(m);
  if (id === undefined) NUMBER.set(m, (id = numbers++));
  const round = m.loops ? m.long : 0, at = (k: number): number => (round ? ((k % round) + round) % round : clamp(k, 0, m.long - 1));
  const raw = (k: number): BrawlerNew => {
    const key = `${id}|${side}|${wrap.id}|${k}`;
    let d = RAW.get(key);
    if (!d) {
      const i = Math.floor(k + 1e-6), lit = CALM ? heldPose(LIT_AT, m, i, round, (n) => freeAt(m, n)) : undefined;
      // (while he turns round the light goes over him as it does)
      const turns = Math.abs(spinAt(m, k) - spinAt(m, Math.max(0, i - 1))) > 0.5;
      RAW.set(key, (d = paintBrawlerNew(hung(m, k, round), side + spinAt(m, k), wrap, lit && !turns ? lit : null, 'front', CYAN[2], `${id}|${side}|${k}`)));
      if (RAW.size > 160) RAW.delete(RAW.keys().next().value as string);
    }
    return d;
  };
  const own = raw(at(f));
  if (!CALM) return own;
  const pose = (k: number): Skeleton => freeAt(m, at(k)).s, spun = (k: number): number => Math.abs(spinAt(m, at(k)) - spinAt(m, at(f)));
  const far = (k: number): number => (spun(f - k) + spun(f + k) > 1 ? 99 : Math.max(gone(own.s, pose(f - k)), gone(own.s, pose(f + k))));
  let wide = far(1) < 9 ? 1 : 0;
  while (wide && wide < 4 && far(wide + 1) < 4) wide++;
  if (!wide) return own;
  return { ...own, px: steady(Array.from({ length: 2 * wide + 1 }, (_, j) => raw(at(f + j - wide))), wide, wide) };
}

/** What of him is a limb, by its pieces. */
const LIMB = { armL: /^(arm|fore|fist|wrap|strap|thumb|end)L$/, armR: /^(arm|fore|fist|wrap|strap|thumb|end)R$/, legR: /^(leg|shin|foot|ankle)R$/ } as const;
const GHOSTS = new Map<string, BrawlerNew>();
/** The light a fist leaves in the air: his own cyan, in three tones and out. */
const WAKE: readonly (readonly [number, number, number])[] = [[214, 252, 250], [120, 232, 236], [46, 176, 202], [28, 112, 156]];
const hash = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/**
 * HIM AT A FRAME, whole: `brawlerDrawn`, and where a limb of his is gone so fast that it is seen in several places at once (`NewMotion.blur`), that limb as it was there:
 * the last one nearly whole, each older one torn away further from the shoulder out along its own way, till only the fist's edge is left; behind his body where it is behind it.
 */
export function brawlerWhole(m: NewMotion, f: number, side: number, wrap: WrapSkin): Px {
  const own = brawlerDrawn(m, f, side, wrap), out = new Px2(CANVAS.w, CANVAS.h), W = CANVAS.w, H = CANVAS.h;
  out.d.set(own.px.d);
  const list = m.blur?.(f) ?? [], near = new Float32Array(W * H).fill(-1e9);
  for (let i = 0; i < W * H; i++) if (own.px.d[i * 4 + 3] > 200) near[i] = 1e9;
  for (const { at, limb, age } of [...list].reverse()) {
    const key = `${m.id}|${side}|${wrap.id}|${limb}|${at}`;
    let g = GHOSTS.get(key);
    if (!g) { GHOSTS.set(key, (g = paintBrawlerNew(hung(m, at, m.loops ? m.long : 0), side + spinAt(m, at), wrap, null, 'front', null, '', LIMB[limb]))); if (GHOSTS.size > 64) GHOSTS.delete(GHOSTS.keys().next().value as string); }
    const j = jointsAt(m, at, side), [ax, ay] = limb === 'legR' ? j.pelvis : j.neck, [bx, by] = limb === 'armL' ? j.handL : limb === 'armR' ? j.handR : j.ankleR, n = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / n, uy = (by - ay) / n;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, d = g.px.d;
      if (d[i * 4 + 3] < 200 || near[i] > 1e8) continue;
      const along = ((x - ax) * ux + (y - ay) * uy) / n, off = Math.floor(((x - ax) * -uy + (y - ay) * ux) / 1.6);
      if (along < 0.02 + age * 0.13 + 0.34 * hash(off, age + at)) continue;
      const lum = (d[i * 4] * 0.4 + d[i * 4 + 1] * 0.45 + d[i * 4 + 2] * 0.15) / 255, t = Math.min(3, (lum > 0.62 ? 0 : lum > 0.36 ? 1 : 2) + (age > 3 ? 1 : 0) + (along < 0.66 ? 1 : 0)), c = WAKE[t], k = age < 3 ? 0 : 1;
      for (let q = 0; q < 3; q++) out.d[i * 4 + q] = k ? c[q] : d[i * 4 + q];
      out.d[i * 4 + 3] = 255;
    }
  }
  // (the light goes out of him, in two steps: colder and darker, never black)
  const dim = m.dim?.(f) ?? 0, k = dim > 0.7 ? 0.5 : dim > 0.25 ? 0.28 : 0;
  if (k) for (let i = 0; i < W * H * 4; i += 4) if (out.d[i + 3]) for (const [q, c] of [[0, 34], [1, 30], [2, 62]] as const) out.d[i + q] = Math.round(out.d[i + q] * (1 - k) + c * k);
  return out;
}
/** His canvas and the floor point on it; his joints on it at a frame, seen from a side (dots). */
export function jointsAt(m: NewMotion, k: number, turn: number, from?: readonly [number, number]): Record<string, [number, number]> {
  const s = freeAt(m, k).s, tip = m.tip?.(k), st = stage('front', CANVAS.ax, CANVAS.ay, CANVAS), out: Record<string, [number, number]> = {}, [cx, cy] = carryAt(m, k), [dx, dy] = from ? [cx - from[0], cy - from[1]] : [0, 0];
  const round = (v: V3, deg: number): V3 => { const a = (deg * Math.PI) / 180; return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]]; };
  for (const j of ['handL', 'handR', 'ankleL', 'ankleR', 'heelR', 'toeL', 'toeR', 'elbowL', 'elbowR', 'shoulderL', 'shoulderR', 'kneeL', 'kneeR', 'hipL', 'hipR', 'pelvis', 'neck', 'head'] as const) {
    // (`from`: told from where he stands at another picture, so that a limb's way through the hall is one line)
    const v = round(tipped(tip, s[j]), spinAt(m, k)), p = st.at(round([v[0] + dx, v[1] + dy, v[2]], turn));
    out[j] = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
  }
  return out;
}
