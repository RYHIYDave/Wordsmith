// THE CLERIC'S PLAIN CHAIN, DRAWN ANEW (heroes first): one weight that never stops, and a broad woman who goes with it. Count, times, strength and reach are today's:
// three blows, each landing in picture 8 (0.27 s), the next may take over from picture 13, home at 22.
//   ONE    the head torn round her from behind, breast high, the chain dead straight; it goes past and drags her shoulders and her back foot round after it
//   TWO    her whole weight behind the shield, shoulder down, the back leg one line; the head is left behind on its taut chain, and as she stops it flies on over her
//   THREE  round over her head, both hands on the haft, she hangs against it; then over and down, and it takes her off her feet
// Every blow begins where the last one's head has got to.
import { heading, solve } from '../skeleton';
import type { Bones, Build, V3 } from '../skeleton';
import { CF_BODY as B, CF_REST as REST } from './cleric_bones';
import { bonesOf, flailAt, FR, keyed, poseOf as posed } from './cleric_flail';
import type { Body, Key, Move, P, Pose, Way } from './cleric_flail';

export const BODY: Body = { B, REST };
export { B, FR };
const D = Math.PI / 180, sind = (a: number): number => Math.sin(a * D), cosd = (a: number): number => Math.cos(a * D);
export const onToes = (deg: number): number => (deg > 0 ? (B as Build).ball * sind(deg) + (B as Build).ankle * (cosd(deg) - 1) : 0);
const L = (x: number, y: number, z = 0, toes = 0, turn = 14, knee = 12): P => ({ lfx: x, lfy: y, lfz: z + onToes(toes), lfp: toes, lft: turn, lk: knee });
const Rf = (x: number, y: number, z = 0, toes = 0, turn = -30, knee = -24): P => ({ rfx: x, rfy: y, rfz: z + onToes(toes), rfp: toes, rft: turn, rk: knee });
const rh = (x: number, y: number, z: number, re = 0): P => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, re });
const lh = (x: number, y: number, z: number, le = 0): P => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, le });

/** As she stands (HERO CLERIC, FIGURE has the last word on it): the haft forward and up from her hip, the head hanging before her knee. */
const H0: Way = [-66, 30], C0: Way = [0, -88];
const REST0: Key = { f: 0, p: {}, h: H0, c: C0 };
export const HIT = 8, NEXT = 13, END = 22;

const ONE: Key[] = [
  REST0,
  // (hips first, away from her mark; the haft goes back past her hip and the head is dragged after it, low)
  { f: 2, p: { ...L(12, 5, 2, 0, 6, 10), ...Rf(-11, -6, 0, 0, -58, -42), px: -6, pz: -6, yaw: -44, twist: -16, side: 5, faceTurn: 16, ...rh(-6, -16, -12), ...lh(19, 4, -8) }, h: [-118, -8], c: [-64, -40] },
  { f: 4, p: { ...L(15, 5, 2, 8, 4, 10), ...Rf(-15, -7, 0, 0, -70, -50), px: -13, py: -2, pz: -9, yaw: -66, twist: -36, pitch: -6, bend: -6, side: 9, faceTurn: 40, ...rh(-18, -12, 2), ...lh(22, 1, -3) }, h: [-162, 14], c: [-128, -14] },
  // TOP: the whole of her wound the other way, all her weight on the back leg, the head out behind her at its full length
  { f: 6, p: { ...L(17, 5, 1, 20, 4, 12), ...Rf(-16, -7, 0, 0, -76, -54), px: -21, py: -3, pz: -12, yaw: -76, twist: -50, pitch: -9, bend: -10, side: 10, faceTurn: 48, ...rh(-20, -6, 10), ...lh(23, -2, 0) }, h: [-176, 26], c: [-162, 16] },
  // THE STRIKE: the front foot stamps out, the hips tear round, then the chest; the fist is past her side and the head is still behind it
  { f: 7, p: { ...L(32, 7, 3, -8, 10, 12), ...Rf(-17, -6, 0, 30, -48, -32), px: 0, py: 0, pz: -11, yaw: -14, twist: -36, pitch: 6, bend: 0, side: 4, faceTurn: 18, ...rh(0, -24, 4), ...lh(14, 9, -6) }, h: [-80, 8], c: [-144, 9], heat: 2 },
  // THE HIT: fist, haft, chain, head: one line, dead ahead, the hips already past it
  { f: 8, p: { ...L(35, 8, 0, 0, 18, 14), ...Rf(-17, -5, 0, 52, -18, -12), px: 12, py: 5, pz: -14, yaw: 50, twist: 34, pitch: 15, bend: 7, side: -6, faceTurn: -20, ...rh(25, 2, -3), ...lh(8, 17, -8) }, h: [3, -4], c: [-9, -4], heat: 2 },
  // (past them: now it is the head that pulls. It drags the haft after it, her shoulders after that, and the back foot comes round on its toes; she leans out against it)
  { f: 9, p: { ...L(35, 8, 0, 0, 24, 18), ...Rf(-15, -3, 0, 56, -4, -2), px: 16, py: -2, pz: -14, yaw: 68, twist: 40, pitch: 14, bend: 8, side: 2, faceTurn: -24, ...rh(17, 21, -2), ...lh(-2, 18, -9) }, h: [34, -4], c: [50, 0] },
  { f: 10, p: { ...L(35, 8, 0, 0, 30, 24), ...Rf(-12, -1, 1, 56, 8, 8), px: 17, py: -6, pz: -13, yaw: 80, twist: 44, pitch: 7, bend: 6, side: 9, faceTurn: -20, ...rh(6, 25, 1), ...lh(-7, 12, -10) }, h: [66, 0], c: [86, 6] },
  { f: 11.5, p: { ...L(35, 8, 0, 0, 34, 28), ...Rf(-9, 0, 1, 52, 14, 12), px: 14, py: -7, pz: -12, yaw: 88, twist: 46, pitch: 2, bend: 5, side: 12, faceTurn: -14, ...rh(-3, 22, 6), ...lh(-6, 8, -10) }, h: [96, 8], c: [120, 14] },
  { f: 13, p: { ...L(35, 8, 0, 0, 36, 30), ...Rf(-8, 0, 0, 48, 16, 12), px: 11, py: -6, pz: -12, yaw: 90, twist: 44, pitch: 0, bend: 5, side: 12, faceTurn: -10, ...rh(-6, 19, 10), ...lh(-2, 8, -9) }, h: [116, 20], c: [144, 22] },
  // (nothing follows: it swings on behind her and down, and she steps up over her feet)
  { f: 16, p: { ...L(26, 7, 2, 0, 24, 20), ...Rf(-11, -4, 1, 30, -8, -6), px: 5, py: -1, pz: -8, yaw: 44, twist: 20, pitch: 2, bend: 5, side: 4, faceTurn: 0, ...rh(-2, 4, 12), ...lh(10, 6, -9) }, h: [186, 24], c: [204, 4] },
  { f: 19, p: { ...L(13, 5, 0, 0, 18, 15), ...Rf(-9, -5, 0, 6, -34, -28), px: 1, pz: -5, yaw: 2, twist: 8, bend: 4, ...rh(5, -9, -6), ...lh(16, 3, -10) }, h: [296, 26], c: [282, -46] },
  { ...REST0, f: END },
];
const TWO: Key[] = [
  { ...ONE[9], f: 0 },
  // (she sinks behind the shield, her left shoulder drawn back under it, and the haft goes over her right shoulder with the head behind)
  { f: 3, p: { ...L(33, 8, 0, 0, 30, 24), ...Rf(-13, -3, 1, 30, 0, 2), px: 0, py: -2, pz: -13, yaw: 82, twist: 26, pitch: -2, bend: 10, side: 2, faceTurn: -44, faceUp: 4, ...rh(-10, 2, 20), ...lh(9, 20, 3, 12) }, h: [150, 30], c: [170, 20], flare: 0.2 },
  { f: 6, p: { ...L(24, 7, 4, 12, 22, 20), ...Rf(-21, -4, 0, 0, 0, 0), px: -19, py: -1, pz: -14, yaw: 74, twist: 24, pitch: -10, bend: 18, side: 2, faceTurn: -52, faceUp: 8, ...rh(-14, -4, 18), ...lh(-5, 8, -8, 14) }, h: [184, 28], c: [196, 22], flare: 0.4 },
  // THE RAM: off the back leg, the front foot stamps, hips, back, shoulder; the head is jerked after her and the chain stands straight out behind
  { f: 7, p: { ...L(37, 7, 4, -8, 8, 12), ...Rf(-21, -5, 0, 36, -10, -8), px: 4, py: 0, pz: -12, yaw: 28, twist: 4, pitch: 14, bend: 14, side: 0, faceTurn: -14, faceUp: 6, ...rh(-16, -8, 12), ...lh(13, 5, -12, 6) }, h: [192, 24], c: [196, 20], flare: 0.7, grown: 0.1 },
  { f: 8, p: { ...L(37, 7, 0, 0, 4, 10), ...Rf(-19, -5, 0, 62, -14, -10), px: 32, py: -1, pz: -14, yaw: -34, twist: -30, pitch: 26, bend: 12, side: 0, faceTurn: 32, faceUp: 10, ...rh(-20, -9, 10), ...lh(27, 1, -6, 6) }, h: [194, 26], c: [196, 22], flare: 1, grown: 0.22 },
  { f: 9.5, p: { ...L(37, 7, 0, 0, 4, 10), ...Rf(-18, -5, 0, 66, -14, -10), px: 34, py: -1, pz: -15, yaw: -40, twist: -32, pitch: 28, bend: 13, side: 0, faceTurn: 34, faceUp: 12, ...rh(-18, -8, 13), ...lh(27, 0, -5, 6) }, h: [192, 32], c: [194, 28], flare: 0.85, grown: 0.2 },
  // (she has stopped dead against them; the head has not: it swings out round her right side, and the haft goes with it)
  { f: 11, p: { ...L(37, 7, 0, 0, 4, 10), ...Rf(-18, -5, 0, 58, -18, -14), px: 28, py: 1, pz: -14, yaw: -36, twist: -26, pitch: 20, bend: 8, side: 0, faceTurn: 28, faceUp: 10, ...rh(-15, -11, 15), ...lh(25, 0, -6, 6) }, h: [192, 34], c: [200, 26], flare: 0.4, grown: 0.1 },
  { f: 13, p: { ...L(37, 7, 0, 0, 4, 10), ...Rf(-19, -5, 0, 44, -28, -18), px: 19, py: 3, pz: -13, yaw: -40, twist: -22, pitch: 10, bend: 2, side: -4, faceTurn: 26, faceUp: 8, ...rh(-9, -17, 14), ...lh(22, 2, -4, 4) }, h: [226, 30], c: [240, 16], flare: 0 },
  { f: 16, p: { ...L(26, 8, 2, 0, 10, 14), ...Rf(-12, -6, 0, 16, -42, -32), px: 7, py: 0, pz: -9, yaw: -30, twist: 0, pitch: 3, bend: 2, side: -3, faceTurn: 10, ...rh(-1, -17, 2), ...lh(18, 8, -6) }, h: [266, 26], c: [282, -28] },
  { f: 19, p: { ...L(13, 10, 0, 0, 22, 24), ...Rf(-7, -6, 0, 4, -46, -38), px: 1, py: -3, pz: -6, yaw: -22, twist: 16, bend: 2, side: -4, ...rh(-1, -13, -6), ...lh(14, 11, -8) }, h: [290, 30], c: [286, -64] },
  { ...REST0, f: END },
];
const THREE: Key[] = [
  { ...TWO[7], f: 0 },
  // (on round over her head, once, wide and level, she drawing herself up under it; her left hand comes to the haft and the shield's light goes into the head)
  { f: 1.2, p: { ...L(34, 7, 1, 0, 6, 10), ...Rf(-19, -5, 0, 24, -34, -24), px: 11, py: 3, pz: -10, yaw: -34, twist: -10, pitch: 3, bend: -4, side: -6, faceTurn: 22, faceUp: 10, ...rh(3, -17, 20), ...lh(16, 0, 4) }, h: [286, 28], c: [304, 12], both: 0.15, heat: 1.3 },
  { f: 2.4, p: { ...L(29, 7, 4, -4, 6, 10), ...Rf(-17, -5, 0, 10, -44, -32), px: 2, py: -1, pz: -7, yaw: -22, twist: -2, pitch: -8, bend: -10, side: 2, faceTurn: 14, faceUp: 14, ...rh(13, -3, 22), ...lh(14, -2, 14) }, h: [4, 26], c: [18, 8], both: 0.8, heat: 1.8 },
  { f: 3.6, p: { ...L(23, 6, 8, -8, 6, 10), ...Rf(-14, -6, 0, 2, -52, -38), px: -6, py: -4, pz: -8, yaw: -28, twist: -12, pitch: -13, bend: -14, side: 9, faceTurn: 24, faceUp: 12, ...rh(4, 9, 22) }, h: [88, 22], c: [98, 6], both: 1, heat: 2.2 },
  // TOP: she hangs against it, hips forward, back bent, the front foot off the floor
  { f: 4.8, p: { ...L(20, 6, 12, -14, 6, 8), ...Rf(-13, -6, 0, 0, -56, -40), px: -13, py: -1, pz: -11, yaw: -48, twist: -30, pitch: -17, bend: -18, side: 7, faceTurn: 42, faceUp: 10, ...rh(-15, -5, 18) }, h: [170, 28], c: [168, 18], both: 1, heat: 2.6 },
  { f: 6, p: { ...L(21, 6, 13, -16, 6, 8), ...Rf(-13, -6, 0, 0, -56, -40), px: -18, py: 0, pz: -12, yaw: -54, twist: -34, pitch: -20, bend: -20, side: 6, faceTurn: 43, faceUp: 10, ...rh(-17, -11, 18) }, h: [200, 36], c: [208, 30], both: 1, heat: 3 },
  // THE STRIKE: off the back leg, up and over: the haft is through, the head is still over her
  { f: 7, p: { ...L(32, 7, 14, -10, 4, 10), ...Rf(-19, -6, 2, 58, -28, -20), px: 7, py: 0, pz: 2, yaw: -8, twist: -12, pitch: 8, bend: -8, side: 2, faceTurn: 8, faceUp: 12, ...rh(4, -9, 26) }, h: [180, 82], c: [200, 50], both: 1, heat: 3 },
  // THE HIT: it has her: both feet off the floor, everything she has in one line behind the head
  { f: 8, p: { ...L(33, 8, 9, -8, 6, 10), ...Rf(-20, -6, 14, 60, -10, -10), px: 27, py: 0, pz: 4, yaw: 34, twist: 26, pitch: 30, bend: 8, side: 0, faceTurn: -18, faceUp: 14, ...rh(26, 2, 4) }, h: [0, -4], c: [0, -10], both: 1, heat: 3 },
  // (she comes down on the front foot, deep; the head bites the floor and goes on to her left, she after it)
  { f: 9, p: { ...L(38, 8, 0, 0, 12, 12), ...Rf(-13, -5, 9, 64, -6, -6), px: 30, py: 1, pz: -12, yaw: 44, twist: 32, pitch: 30, bend: 12, faceTurn: -20, faceUp: 12, ...rh(25, 6, -4) }, h: [8, -16], c: [14, -22], both: 1, heat: 2.6 },
  { f: 11, p: { ...L(38, 8, 0, 0, 20, 18), ...Rf(-12, -4, 0, 62, -2, 0), px: 29, py: -1, pz: -17, yaw: 58, twist: 34, pitch: 22, bend: 14, side: 2, faceTurn: -18, faceUp: 10, ...rh(17, 15, -8) }, h: [36, -14], c: [46, -20], both: 1, heat: 1.8 },
  { f: 13, p: { ...L(38, 8, 0, 0, 24, 20), ...Rf(-13, -4, 0, 56, -4, -2), px: 23, py: -3, pz: -16, yaw: 60, twist: 30, pitch: 12, bend: 10, side: 6, faceTurn: -12, faceUp: 8, ...rh(10, 17, -6) }, h: [54, -2], c: [62, -20], both: 1 },
  // (she wrenches it free, up and back over her head to her right side, and the shield stands again before her palm)
  { f: 15.2, p: { ...L(33, 8, 0, 0, 20, 18), ...Rf(-12, -5, 0, 40, -16, -10), px: 13, py: -3, pz: -12, yaw: 28, twist: 12, pitch: 0, bend: -2, side: 4, faceTurn: 2, faceUp: 8, ...rh(8, 2, 14), ...lh(13, 5, -3) }, h: [40, 52], c: [54, 30], both: 0.35, heat: 1.5 },
  { f: 17.4, p: { ...L(23, 8, 2, 0, 20, 20), ...Rf(-10, -6, 0, 18, -34, -24), px: 5, py: -2, pz: -8, yaw: 0, twist: 12, pitch: -3, bend: -3, side: -2, faceTurn: 2, faceUp: 6, ...rh(-2, -11, 16), ...lh(14, 8, -5) }, h: [-50, 62], c: [-40, 62], both: 0 },
  { f: 19.6, p: { ...L(12, 11, 0, 0, 26, 28), ...Rf(-6, -6, 0, 5, -44, -36), px: 0, py: -3, pz: -6, yaw: -16, twist: 20, pitch: -1, bend: 0, side: -4, faceTurn: 3, faceUp: 5, ...rh(-1, -15, 0), ...lh(14, 12, -8) }, h: [-64, 36], c: [-74, -30] },
  { ...REST0, f: END },
];
/** (until HERO CLERIC, FIGURE's own standing is there) She breathes; the head swings a hand to each side. */
export const STAND: Move = keyed(BODY, 'stand', 'breathes, the head swinging slowly', [0, 15, 30, 45, 60].map((f, i): Key => ({ f, p: { pz: (REST as Bones).pz - (i % 2 ? 0.5 : i === 2 ? 1 : 0) }, h: H0, c: [i === 1 ? 20 : i === 3 ? -160 : 0, i % 2 ? -80 : -88] })), { loop: true });
export const MOVES: Record<string, Move> = {
  tap1: keyed(BODY, 'tap1', 'the head torn round her, breast high, and she after it', ONE, { hit: HIT }),
  tap2: keyed(BODY, 'tap2', 'her whole weight behind the shield', TWO, { hit: HIT }),
  tap3: keyed(BODY, 'tap3', 'round over her head, over and down, and it takes her off her feet', THREE, { hit: HIT }),
};
export const poseOf = (m: Move, t: number): Pose => posed(BODY, m, t);
void heading; void solve; void bonesOf; void flailAt; void (0 as unknown as V3 | Bones);
