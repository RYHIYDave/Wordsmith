// HER COURT: five of her dead, each a somebody, and her old champion. What dies by her gets up as one of these: a guard, a lady-in-waiting, a cook, a jester, a
// gravedigger; never two alike beside each other. Bones of old ivory, brown in the joints, earth and a root still in them; soul light in the hollow of the ribs and
// in the eyes; hands with fingers round something; what is left of their livery, raven and garnet. Three quarters of her height, bowed, none stands as another does.
// One hand with her: the same stuffs and the same light (raven_queen.ts). Every piece is named by the part of the body it goes with (`head.`, `trunk.`, `faR.` ...), so
// that a figure can come apart and put itself together again.
import { Solid7, along, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7 } from '../anew_solid';
import type { Px } from '../../engine/px';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { stage } from '../skin';
import type { Stage } from '../skin';
import { WU_RIM, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import { SPIN, framed, rnd } from './necromancer';
import type { Canvas, Frame } from './necromancer';
import { ravenStuffs, toned } from './raven_queen';
import type { RStuffs } from './raven_queen';

const D = Math.PI / 180;
const cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (k: number): number => { const c = clamp(k); return c * c * (3 - 2 * c); };
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => { const p = y ? sum(c, mul(x, a), mul(y, b)) : add(c, mul(x, a)); return z ? add(p, mul(z, e)) : p; };
const sq = (v: V3, w: V3, f: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), f);

export type Courtier = 'guard' | 'lady' | 'cook' | 'jester' | 'digger';
export const COURT: readonly Courtier[] = ['guard', 'lady', 'cook', 'jester', 'digger'];

/** ONE OF THEM AT A MOMENT. Angles in degrees; places from the floor point, forward, left, up. */
export interface CPose {
  px: number; py: number; pz: number; yaw: number; twist: number; pitch: number; bend: number; side: number; hy: number; hp: number;
  lfx: number; lfy: number; lfz: number; rfx: number; rfy: number; rfz: number;
  /** Both hands; the way what each of them holds points: round, up, and turned about itself. */
  lx: number; ly: number; lz: number; rx: number; ry: number; rz: number; laz: number; lel: number; lro: number; raz: number; rel: number; rro: number;
  /** His jaw: how far it hangs (dots), and how far to one side. */
  jaw: number; ajar: number;
  /** Cloth left behind. */
  cx: number; cy: number;
  /** How far he lies in pieces on the floor (1: a heap), and how far those are flung. */
  heap: number; fling: number;
  /** The earth he digs: on his spade (to 0.5: more and more of it), then in the air, over his shoulder. */
  dig: number;
}
export const CREST: CPose = { px: 0, py: 0, pz: 0, yaw: 0, twist: 0, pitch: 8, bend: 14, side: 0, hy: 0, hp: 2, lfx: 2.5, lfy: 4, lfz: 0, rfx: -3, rfy: -4, rfz: 0, lx: 9, ly: 7, lz: 24, rx: 9, ry: -7, rz: 24, laz: 0, lel: 60, lro: 0, raz: 0, rel: 60, rro: 0, jaw: 0, ajar: 0, cx: 0, cy: 0, heap: 0, fling: 0, dig: 0 };
/** What is each one's own: how wide in the shoulder and the hip, how thick his bones, how he holds himself. */
export const SELF: Record<Courtier, { wide: number; hip: number; thick: number; pose: Partial<CPose> }> = {
  // (at attention as far as his back lets him, the broken halberd upright before his shoulder)
  guard: { wide: 7.4, hip: 3.4, thick: 1.12, pose: { pitch: 4, bend: 10, lfx: 3, lfy: 5, rfx: -2, rfy: -5, rx: 10, ry: -7.8, rz: 19.5, raz: 0, rel: 46, lx: 4.5, ly: 9.4, lz: 17, laz: 0, lel: -70 } },
  // (her weight on one hip, the fan before her ribs, the shin bone low and forward)
  lady: { wide: 5.6, hip: 3.4, thick: 0.92, pose: { pitch: 2, bend: 9, side: 4, hy: 6, lfx: 1, lfy: 3.4, rfx: -1, rfy: -3.4, lx: 9.5, ly: 6.4, lz: 25.5, laz: 24, lel: 56, rx: 9.5, ry: -7.4, rz: 20, raz: 0, rel: 32 } },
  // (feet wide, back like a bow, the cleaver ready, the ladle up like a sceptre)
  cook: { wide: 7.0, hip: 4.2, thick: 1.1, pose: { pitch: 12, bend: 14, lfx: 3.4, lfy: 6, rfx: -2.4, rfy: -6, rx: 11, ry: -8, rz: 20.5, raz: 0, rel: 44, lx: 10, ly: 9.8, lz: 20.5, laz: 6, lel: 24 } },
  // (one knee bent, his head cocked; his left hand puts his jaw back)
  jester: { wide: 5.8, hip: 3.0, thick: 0.92, pose: { pitch: 9, bend: 16, side: -6, hy: -6, lfx: 6, lfy: 3, rfx: -4, rfy: -4.6, lx: 9.0, ly: 4.6, lz: 26.4, laz: -20, lel: 66, rx: 10, ry: -8.4, rz: 19.5, raz: 0, rel: 44, jaw: 0, ajar: 1 } },
  // (both hands on the spade before him, its blade on the floor)
  digger: { wide: 6.6, hip: 3.6, thick: 1.0, pose: { pitch: 14, bend: 18, lfx: 1.5, lfy: 5, rfx: -3.6, rfy: -4.6, rx: 11.8, ry: -5.6, rz: 18, raz: 0, rel: -86, lx: 11.4, ly: -3.0, lz: 25.4, laz: 0, lel: -86 } },
};
export const courtRest = (who: Courtier): CPose => ({ ...CREST, ...SELF[who].pose });
export const CCANVAS: Canvas = { w: 170, h: 150, ax: 85, ay: 104 };

// --- WHAT THEY ARE MADE OF besides hers: joints gone brown, earth, a root, black iron, rust, linen that was white, felt
const JOINT = ramp7('#22141f', '#40282c', '#664434', '#8e6644', '#b28c5c', '#d2b484', '#eedcb0'), EARTH = ramp7('#180e1a', '#2a1a22', '#40292a', '#5a3c32', '#76543e', '#96744e', '#bea070'), ROOT = ramp7('#1a1420', '#2e2628', '#484030', '#665e3c', '#88824e', '#aca86a', '#d2d094');
/** Hair with old powder in it, slate blue; a hat's dark crown; grass off a grave. */
const WIG = ramp7('#12142a', '#242a48', '#3a4668', '#546488', '#7488a8', '#9cb0c6', '#cad6e0'), FELT_D = ramp7('#0c0a16', '#181422', '#262032', '#363044', '#4a4458', '#686274', '#9a94a2'), GRASS = ramp7('#141a1a', '#243026', '#38482e', '#526636', '#728644', '#98a85c', '#c4ce88');
const SLAB = ramp7('#1c1a2c', '#34344a', '#50526a', '#707488', '#9296a2', '#b6b8ba', '#dcdcd4');
const POT = ramp7('#0c0a18', '#16142a', '#24243e', '#383a56', '#525874', '#7e8a9e', '#c2d2da'), RUST = ramp7('#1a0e1a', '#321c22', '#4e2c28', '#6e402e', '#8a5436', '#a46c46', '#cc9c70'), PLATE = ramp7('#100e20', '#1c1c32', '#2e3248', '#474e62', '#646c7c', '#8a929c', '#c2c8c8'), LINEN = ramp7('#2a2038', '#4a3e54', '#746872', '#a09484', '#c8bca0', '#e6dcc0', '#fcf6e2'), FELT = ramp7('#100c1a', '#1e1828', '#302838', '#463c4c', '#605464', '#827684', '#b0a6ac');
export interface CStuffs extends RStuffs { wig: number; crownfelt: number; grass: number; joint: number; earth: number; root: number; pot: number; rust: number; linen: number; felt: number; pit: number; soulk: number; slab: number }
export function courtStuffs(b: Solid7): CStuffs {
  const m = ravenStuffs(b), cloth = [1, 1, 2, 3, 4, 5, 5];
  // (their bones a shade darker than her crown: they have lain in the ground)
  b.stuffs[m.bone] = { ...b.stuffs[m.bone], lift: 0.0, steps: [1, 2, 3, 3, 4, 5, 5], bold: 1.35, seam: 0.7 };
  // (old iron: rust where the wet stood in it, by patches)
  const red = b.stuff({ ramp: RUST, gain: 1.4, takes: 0.2 }), eaten = (u: number, v: number, t: number, q: V3): number | readonly [number, number] => { const n = Math.sin(u * 4.1 + v * 7.9 + 1.3) + Math.sin(u * 5.7 - v * 4.9 + 0.6) * 0.9 + Math.sin(q[2] * 0.42 + q[1] * 0.31) * 0.5; return n > 0.62 ? [red, Math.max(1, t)] : 0; };
  return { ...m,
    joint: b.stuff({ ramp: JOINT, gain: 1.3, lift: 0.0, steps: [1, 1, 2, 3, 4, 4, 5], bold: 1.25, seam: 0.8, takes: 0.25 }), earth: b.stuff({ ramp: EARTH, gain: 1.2, lift: 0, steps: cloth, takes: 0 }), root: b.stuff({ ramp: ROOT, gain: 1.2, lift: 0.06, steps: cloth, takes: 0, bold: 1.5 }),
    pot: b.stuff({ ramp: POT, gain: 1.6, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 6], whole: 3, seam: 0.6, takes: 0.2 }), rust: b.stuff({ ramp: PLATE, gain: 1.5, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 5], whole: 3, seam: 0.6, takes: 0.25, paint: eaten }), linen: b.stuff({ ramp: LINEN, gain: 1.3, lift: 0.0, steps: cloth, whole: 3, seam: 0.6, takes: 0.4 }),
    slab: b.stuff({ ramp: SLAB, gain: 1.35, lift: 0.02, steps: cloth, whole: 3, takes: 0.3 }),
    wig: b.stuff({ ramp: WIG, gain: 1.45, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], whole: 3, seam: 0.55, takes: 0.25 }), crownfelt: b.stuff({ ramp: FELT_D, gain: 1.4, lift: 0.02, steps: cloth, whole: 3, seam: 0.6, takes: 0.15 }), grass: b.stuff({ ramp: GRASS, gain: 1.2, lift: 0.08, steps: cloth, takes: 0, bold: 1.5 }),
    felt: b.stuff({ ramp: FELT, gain: 1.4, lift: 0.0, steps: cloth, whole: 3, seam: 0.6, takes: 0.2 }), pit: b.stuff({ ramp: ramp7('#0c0a16', '#0c0a16', '#120e1e', '#120e1e', '#1a1428', '#1a1428', '#1a1428'), takes: 0.9, gain: 1, lift: 0 }),
    soulk: b.stuff({ ramp: ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff'), takes: 0, glows: true, bold: 1.2, paint: (u, _v, t) => Math.round(u) - t }) };
}

/** THE SKULL THEY SHARE, DRAWN BY HAND from eight sides in the light from the upper left: a round high dome, a brow that throws a shade, wide black sockets with a small ember low in
 * them, cheekbones, one row of teeth of uneven length, with gaps, in a dark mouth; and the jaw, narrower than the dome, that hangs from it, apart. A to F bone from the light into the shade,
 * K a hollow, E the ember, T a tooth. Column 6 is its middle, row 7 its eyes. */
const SKULL: Record<WuSide, readonly string[]> = {
  front: ['....BBBBBC...', '..BAAAABBBC..', '.BAAAAABBBBC.', '.AAAAABBBBBC.', '.BAAABBBBBBC.', '.BABDDDDBBCD.', '.BABDKKKDBKK.', '.BABKKKKCBKK.', '.BABDKEKCBEK.', '.BBBBDDBKKBC.', '..DDBBBBKBC..', '...DCBTTTKT..', '.....KTKKKT..'],
  back: ['....BBBBC....', '..BAAABBBCC..', '.BAAABBBBBCC.', '.AAABBBBBBCD.', '.BBBBBBBCCCD.', '.BBBBBBCCCDD.', '.CBBBBCCCDDK.', '.CCBBCCCDDKK.', '.DCCCCDDDDK..', '..DDCDDDDF...', '...DFFFFF....', '.............', '.............'],
  toward: ['....BBBBC....', '..BAAAABBCC..', '.BAAAABBBBCC.', '.AAAABBBBBCD.', '.BAABBBBBBCD.', '.CDDDBBBDDDD.', '.BKKDBBBDKKD.', '.CKKKDBDKKKD.', '.CKEKCBCKEKD.', '.BBKBBKBBKBD.', '..BBBKKKBBD..', '...TTKTTTK...', '...TKKTKTK...'],
  frontL: ['...CBBBBB....', '..CBBAAAABC..', '.CBBBAAAAABC.', '.BBBBBAAAABD.', '.BBBBBBAABCD.', '.DCBBDDDDBCD.', '.KKBDKKKDBCD.', '.KKBCKKKKBCD.', '.KEBCKEKDBCD.', '.CBKKBDDBBCD.', '..CBKBBBBDD..', '..TKTTTBCD...', '..TKKKTK.....'],
  sideL: ['....CBBBB....', '..CBBAAAABB..', '.CBBAAAAAABC.', '.BBBAAAAAABC.', '.BBBBAAAABBD.', '.CDDDBBBBBCD.', '.BKKKDBBBCCD.', '.BKKKDBBCCDD.', '.CKEKCBCCDD..', '.KBBBBBBCDK..', '.KKBCDDDDDK..', '..TTKTKD.....', '..TKKKK......'],
  backL: ['....CBBBB....', '..CCBBAAAB...', '.CCBBBBAAABB.', '.DCBBBBBAAAB.', '.DCCBBBBBBBC.', '.DDCCBBBBBBC.', '.KDDCCBBBBCC.', '.KKDDCCBBCCD.', '..KDDDDCCCD..', '...FDDDDCD...', '....FFFFFD...', '.............', '.............'],
  away: ['....BBBBC....', '..BAAABBBCC..', '.BAAABBBBBCD.', '.AAABBBBBCCD.', '.BBBBBBBBCCD.', '.BBBBBBBCCDD.', '.CBBBBBCCCDD.', '.CCBBBCCCDDF.', '..CCCCCCDDF..', '...DDCCDDF...', '....DFFFF....', '.............', '.............'],
  side: ['....BBBBC....', '..BAAAABBBC..', '.BAAAAAABBBC.', '.BAAAAAABBBB.', '.BBAAAABBBBB.', '.CBBBBBBDDDC.', '.CCBBBBDKKKB.', '.DCCBBBDKKKB.', '..DCCCBCKEKC.', '..KDCBBBBBBK.', '..KDDDDDCBKK.', '.....DKTKTT..', '......KKKKT..'],
};
const JAW: Record<WuSide, readonly string[]> = {
  front: ['....DCBBBBC..', '.....DCCCC...'],
  back: ['.............', '......DDFD...'],
  toward: ['...DBBBBCD...', '....CCCCD....'],
  frontL: ['..CBBBBCD....', '...CCCCD.....'],
  sideL: ['..CBBBBBCD...', '...CCCCD.....'],
  backL: ['.............', '...DFDD......'],
  away: ['.............', '....DFFFD....'],
  side: ['...DCBBBBBC..', '.....DCCCC...'],
};
/** THE SAME SKULL TWO THIRDS AS LARGE, for the small ones she has more of: drawn by hand again, not made smaller. Column 4 is its middle, row 5 its eyes. */
const SKULL_S: Record<WuSide, readonly string[]> = {
  front: ['..BBBBC..', '.BAABBBC.', '.AAABBBC.', '.BABDDBD.', '.BBKKCKK.', '.BBKEBKE.', '.DBBBKBC.', '..DCTTTK.', '...KTKTK.'],
  toward: ['..BBBBC..', '.BAAABBC.', '.AAABBBC.', '.BDDBDDC.', '.BKKBKKC.', '.CEKBEKC.', '.DBBKBBD.', '..TTKTT..', '..KTKTK..'],
  frontL: ['..CBBBB..', '.CBBAAAB.', '.CBBBAAB.', '.DBDDBAC.', '.KKCKKBC.', '.EKBEKBC.', '.CBKBBBD.', '.KTTTCD..', '.KTKTK...'],
  sideL: ['..CBBBB..', '.CBBAAAB.', '.BBAAAAB.', '.DDDBAAC.', '.KKKBBBC.', '.KEKBBCD.', '.CBBBCCD.', '.KTTKDD..', '.KTKT....'],
  backL: ['..CBBBB..', '.CCBBAAB.', '.DCBBAAB.', '.DCCBBBB.', '.KDCCBBC.', '.KDDCBCC.', '..KDDCD..', '...DDDD..', '.........'],
  away: ['..BBBBC..', '.BAABBCC.', '.AABBBCD.', '.BBBBBCD.', '.BBBBCCD.', '.CBBCCDD.', '..CCCDD..', '...DDFF..', '.........'],
  back: ['..BBBBC..', '.BAABBCC.', '.AAABBCD.', '.BBBBCCD.', '.BBBCCDK.', '.CBCCDDK.', '..CCDDK..', '..DDDD...', '.........'],
  side: ['..BBBBC..', '.BAAABBC.', '.BAAAABB.', '.BAAABDD.', '.CBBBKKK.', '.CCBBKEK.', '.DCCBBBK.', '..DDKTTK.', '....TKTK.'],
};
const JAW_S: Record<WuSide, readonly string[]> = { front: ['...DBBBC.', '....CCC..'], toward: ['..DBBBC..', '...CCC...'], frontL: ['.CBBBD...', '..CCC....'], sideL: ['.CBBBD...', '..CCC....'], backL: ['...DFD...', '.........'], away: ['...DFD...', '.........'], back: ['...DFD...', '.........'], side: ['...DBBBC.', '....CCC..'] };
/** HER TOWER OF HAIR, DRAWN BY HAND in the same light: roll upon roll, the strands wound slantwise round each, dark where one lies on the next. 1 to 6 hair from the shade into the light,
 * K the dark between two. The same from every side: what turns with her is its lean, the bow, the curls. [how high over her skull's middle, its rows] */
const TOWER: readonly (readonly [number, readonly string[]])[] = [
  [3.4, ['..445543332..', '.44554443322.', '4455444333221', '4544433322211', '.K33K222K11K.']],
  [7.4, ['...45443322..', '.45554433332.', '4555443333222', '4444333322211', '.K43K332K21K.']],
  [11.2, ['...4544332...', '.44554433322.', '.44544333221.', '.K443K322K1..']],
  [14.6, ['...455433....', '..455443322..', '..4544333221.', '...K33K22K1..']],
  [17.8, ['....4554.....', '...4554332...', '...4443322...', '....K32K1....']],
];
/** EACH HIS OWN: his teeth as they are left; a face broader or narrower by a column of the drawing (which one, from each side); how far his jaw hangs when he does nothing. */
const MINE: Record<Courtier, { teeth: readonly [string, string]; wide: number; hangs: number }> = { guard: { teeth: ['TTKTTT', 'TKKTKT'], wide: 0, hangs: 0 }, lady: { teeth: ['TTTTKT', 'KTKTKK'], wide: -1, hangs: 0 }, cook: { teeth: ['TKTTTK', 'TKTKTK'], wide: 1, hangs: 0 }, jester: { teeth: ['TTKTTK', 'KTKKTK'], wide: 0, hangs: 2 }, digger: { teeth: ['TKKTTK', 'TKKKKT'], wide: 0, hangs: 0 } };
const SEAM: Record<WuSide, number> = { front: 4, back: 5, toward: 6, frontL: 8, sideL: 6, backL: 7, away: 6, side: 5 };
const own = (rows: readonly string[], who: Courtier, side: WuSide): string[] => { const { teeth, wide } = MINE[who], c = SEAM[side]; return rows.map((r, i) => { let n = 0; const q = i > 10 ? [...r].map((k) => (k === 'T' || k === 'K' ? teeth[i - 11][n++ % 6] : k)).join('') : r; return wide > 0 ? q.slice(0, c) + q[c] + q.slice(c) : wide < 0 ? q.slice(0, c) + q.slice(c + 1) : q; }); };

export interface CBones { hips: Frame; chest: Frame; face: Frame; pelvis: V3; waist: V3; ribs: V3; neck: V3; head: V3; shL: V3; shR: V3; elL: V3; elR: V3; haL: V3; haR: V3; hpL: V3; hpR: V3; knL: V3; knR: V3; anL: V3; anR: V3; wayL: V3; wayR: V3; short: number; lame: number }
const HIPS = 20.2, THIGH = 9.9, SHIN = 9.7, ARM = 9.2, FOREARM = 9.0;
export function courtBones(p: CPose, who: { wide: number; hip: number }, k = 1): CBones {
  const hips = framed(p.yaw, p.pitch, p.side), chest = framed(p.yaw + p.twist, p.pitch + p.bend, p.side), belly = framed(p.yaw + p.twist * 0.5, p.pitch + p.bend * 0.5, p.side);
  const pelvis: V3 = [p.px, p.py, HIPS * k + p.pz], waist = add(pelvis, mul(hips[2], 3.6 * k)), ribs = add(waist, mul(belly[2], 5.3 * k)), neck = add(ribs, mul(chest[2], 4.6 * k)), face = framed(p.yaw + p.twist * 0.3 + p.hy, p.hp, p.side * 0.5);
  const head = sum(neck, mul(chest[2], 1.6 * k), mul(face[2], 3.4 * k), mul(face[0], 2.2 * k));
  const shL = at3(neck, chest[1], who.wide, chest[2], -1.6), shR = at3(neck, chest[1], -who.wide, chest[2], -1.6);
  let short = 0, lame = 0;
  const bend = (a: V3, z: V3, l1: number, l2: number, pole: V3): readonly [V3, V3, number] => { const d = sub(z, a), n = len(d), r = Math.min(n, l1 + l2 - 0.05), x = norm(d), q = sq(pole, x), c = (l1 * l1 - l2 * l2 + r * r) / (2 * r); return [sum(a, mul(x, c), mul(q, Math.sqrt(Math.max(0, l1 * l1 - c * c)))), add(a, mul(x, r)), n - r]; };
  const arm = (s: V3, h: V3, l: number): readonly [V3, V3] => { const [e, z, m] = bend(s, h, ARM * k, FOREARM * k, sum(mul(chest[1], 0.35 * l), mul(chest[2], -0.9), mul(chest[0], -0.45))); short = Math.max(short, m); return [e, z]; };
  const leg = (l: number, f: V3): readonly [V3, V3, V3] => { const h = at3(pelvis, hips[1], who.hip * l, hips[2], -0.8), [k1, z, m] = bend(h, add(f, [1.2, 0, 1.7 * k]), THIGH * k, SHIN * k, sum(mul(hips[0], 1), mul(hips[1], 0.3 * l))); lame = Math.max(lame, m); return [h, k1, z]; };
  const [elL, haL] = arm(shL, [p.lx + p.px, p.ly + p.py, p.lz + p.pz], 1), [elR, haR] = arm(shR, [p.rx + p.px, p.ry + p.py, p.rz + p.pz], -1), [hpL, knL, anL] = leg(1, [p.lfx, p.lfy, p.lfz]), [hpR, knR, anR] = leg(-1, [p.rfx, p.rfy, p.rfz]);
  const way = (az: number, el: number): V3 => [cos(el) * cos(az), cos(el) * sin(az), sin(el)];
  return { hips, chest, face, pelvis, waist, ribs, neck, head, shL, shR, elL, elR, haL, haR, hpL, hpR, knL, knR, anL, anR, wayL: way(p.laz, p.lel), wayR: way(p.raz, p.rel), short, lame };
}

/** A drawing of dots that is laid when its part of the body lies where it lies (`near`: how far it bulges toward us). */
interface Laid { group: string; p: V3; rows: readonly string[]; mid: number; row: number; bulge: number; name: string }
class Body { stamps: Laid[] = []; constructor(readonly b: Solid7, readonly m: CStuffs, readonly h: CBones, readonly p: CPose, readonly thick: number, /** Two thirds as large. */ readonly small = false) {} }
/** How large the small ones are beside the others. */
export const SMALL = 0.66;
/** A drawing of hair two thirds as large: every third row and column left out, the dark line under it kept. */
const less = (rows: readonly string[]): string[] => { const n = rows[0].length, w = Math.round(n * SMALL), keep = rows.length > 4 ? [0, 2, rows.length - 1] : [1, rows.length - 1]; return keep.map((r) => Array.from({ length: w }, (_, i) => rows[r][Math.min(n - 1, Math.floor((i + 0.5) / SMALL))]).join('')); };

/** A bone from joint to joint: a shaft of old ivory, thick at both ends, the ends brown. */
function bone(B: Body, name: string, a: V3, c: V3, r: number, ref: V3 = [0.3, 0.2, 1]): void {
  const { b, m } = B, q = r * B.thick;
  b.loft(name, m.bone, along(([[0.06, 1.35], [0.24, 0.95], [0.7, 0.9], [0.94, 1.3]] as const).map(([t, x]) => ({ p: lerp3(a, c, t), x: q * x, y: q * x })), ref, 6), { cap: [true, true] });
  for (const t of [0.02, 0.98]) b.ball(`${name}k`, m.joint, lerp3(a, c, t), [q * 1.5, 0, 0], [0, q * 1.5, 0], [0, 0, q * 1.45], 3, 6);
}
/** A hand of bones closed round a shaft that goes `g`: the back of it and four fingers, dark between them, the thumb across. */
function fist(B: Body, N: 'L' | 'R', g: V3): void {
  const { b, m, h } = B, hand = N === 'L' ? h.haL : h.haR, el = N === 'L' ? h.elL : h.elR, fd = norm(sub(hand, el)), reach = sq(fd, g, h.chest[1]), over = cross(g, reach), n = `fa${N}.hand`;
  const E = [[-2.4, 0.8], [-0.2, 2.1], [1.7, 1.8], [2.4, -0.4], [1.0, -2.0], [-1.2, -1.6]] as const, e = (i: number, k: number): V3 => at3(hand, reach, E[i][0], over, E[i][1], g, k);
  for (let f = 0; f < 4; f++) { const k0 = -2.5 + f * 1.3, k1 = k0 + 1.0; for (let i = 0; i < 6; i++) b.quad(`${n}${f % 2}`, m.bone, e(i, k0), e((i + 1) % 6, k0), e((i + 1) % 6, k1), e(i, k1), f % 2 ? -0.06 : 0.05); }
  b.block(`${n}t`, m.bone, at3(hand, reach, 0.8, over, -2.2, g, 1.2), mul(reach, 1.5), mul(g, 0.75), mul(over, 0.6), 0.05);
  b.loft(`${n}w`, m.joint, along([{ p: add(hand, mul(fd, -3.4)), x: 1.3, y: 1.3 }, { p: add(hand, mul(fd, -2.0)), x: 1.7, y: 1.5 }], over, 6), { cap: [true, true] });
}
/** An open hand of bones, its fingers toward `way`. */
function spread(B: Body, N: 'L' | 'R', way: V3, palm: V3): void {
  const { b, m, h } = B, hand = N === 'L' ? h.haL : h.haR, up = sq(palm, way), ac = cross(up, way), n = `fa${N}.hand`;
  b.loft(`${n}p`, m.joint, along([{ p: add(hand, mul(way, -1.4)), x: 0.9, y: 1.4 }, { p: add(hand, mul(way, 1.4)), x: 0.8, y: 2.0 }], up, 6), { cap: [true, true] });
  [-1, -0.34, 0.34, 1].forEach((k, i) => { const d = norm(add(way, mul(ac, k * 0.45))), a = at3(hand, way, 1.2, ac, k * 1.5); b.loft(`${n}${i}`, m.bone, along([{ p: a, x: 0.65, y: 0.65 }, { p: sum(a, mul(d, 2.2)), x: 0.75, y: 0.75 }, { p: sum(a, mul(d, 4.2), mul(up, 0.9)), x: 0.4, y: 0.4 }], up, 5), { cap: [true, true] }); });
}
/** THE BONES all five have: legs with long toes, a pelvis, the back, a cage of ribs with a soul in it, arms; and the skull. */
function bones(B: Body, o: { bootL?: boolean; hide?: RegExp } = {}): void {
  const { b, m, h } = B, [cf, cl, cu] = h.chest, [hf, hl, hu] = h.hips, soulAt = add(h.ribs, mul(cf, 0.6));
  for (const [N, l, hp, kn, an] of [['L', 1, h.hpL, h.knL, h.anL], ['R', -1, h.hpR, h.knR, h.anR]] as const) {
    bone(B, `th${N}.bone`, hp, kn, 1.15, hf); bone(B, `sh${N}.bone`, kn, an, 1.0, hf);
    const f = norm([hf[0] + hl[0] * 0.24 * l, hf[1] + hl[1] * 0.24 * l, 0]), s: V3 = [-f[1], f[0], 0], heel = add(an, [0, 0, -0.9]);
    if (N === 'L' && o.bootL) {
      // (the one boot he was buried in)
      const row = (x: number, r: number, hi: number): V3[] => [[-1, 0], [-0.9, 0.62], [0, 1], [0.9, 0.62], [1, 0]].map(([k, z]) => { const q = sum([an[0], an[1], 0], mul(f, x), mul(s, k * r), [0, 0, z * hi]); return [q[0], q[1], Math.max(0.04, q[2] + an[2] - 1.7)] as V3; });
      b.loft('shL.boot', m.leather, [row(-2.4, 2.0, 3.2), row(0.4, 2.4, 4.4), row(3.6, 2.6, 3.0), row(6.4, 2.0, 2.2), row(7.4, 0.8, 1.2)], { cap: [true, true], dk: () => 0.14 }); b.loft('shL.boot2', m.leather, along([{ p: an, x: 2.4, y: 2.3 }, { p: lerp3(an, kn, 0.42), x: 2.6, y: 2.5 }, { p: lerp3(an, kn, 0.5), x: 3.2, y: 3.0 }], f, 7), { cap: [true, true], dk: (i) => (i ? 0.2 : 0.1) });
      continue;
    }
    b.ball(`sh${N}.heel`, m.joint, heel, mul(f, 1.6), mul(s, 1.3), [0, 0, 1.2], 3, 6);
    for (const k of [-1, 0, 1]) b.loft(`sh${N}.toe${k}`, m.bone, along([{ p: sum(heel, mul(s, k * 0.7)), x: 0.9, y: 0.9 }, { p: sum(heel, mul(f, 2.8), mul(s, k * 1.2), [0, 0, 0.1]), x: 0.8, y: 0.8 }, { p: sum(heel, mul(f, 5.2 - Math.abs(k) * 0.8), mul(s, k * 1.5), [0, 0, -0.4]), x: 0.5, y: 0.6 }], [0, 0, 1], 5), { cap: [true, true] });
  }
  // the pelvis: two wings of bone open before; the back, knob upon knob
  for (const s of [1, -1]) b.loft('hip.wing', m.bone, along([{ p: at3(h.pelvis, hu, -0.6, hf, -1.2), x: 1.5, y: 1.2 }, { p: at3(h.pelvis, hl, s * 2.8, hu, 1.6), x: 2.3, y: 1.0 }, { p: at3(h.pelvis, hl, s * 4.4, hf, 1.4), x: 1.8, y: 0.9 }, { p: at3(h.pelvis, hl, s * 2.0, hf, 2.6, hu, -1.8), x: 1.0, y: 0.8 }], hu, 6), { cap: [true, true] });
  for (let i = 0; i < 4; i++) { const c = add(lerp3(h.pelvis, h.ribs, 0.12 + i * 0.2), mul(cf, -0.8)); b.ball(i < 2 ? 'hip.back' : 'trunk.back', i % 2 ? m.joint : m.bone, c, mul(cf, 1.5), mul(cl, 1.5), mul(cu, 0.95), 3, 6, i % 2 ? -0.06 : 0.02); }
  // the cage: the light of a soul in it, dim at the back of the hollow and bright before, so that one sees from every side whose they are; four ribs a side from the back to the breastbone
  const at = (z: number, d: number, o2 = 0): V3 => { const w = [3.6, 4.8, 5.2, 4.6][Math.max(0, Math.min(3, Math.round((4.2 - z) / 2.4)))] * (0.86 + 0.02 * 1); return sum(h.ribs, mul(cu, z), mul(cf, 0.2 + (w * 0.86 + o2) * cos(d)), mul(cl, (w + o2) * sin(d))); };
  { const f = b.tris.length; b.ball('trunk.hollow', m.soulk, add(h.ribs, mul(cu, 0.6)), mul(cf, 3.0), mul(cl, 3.7), mul(cu, 4.6), 4, 8); toned(b, f, m.soulk, 1); }
  { const f = b.tris.length; b.ball('trunk.soul', m.soulk, sum(soulAt, mul(cu, 0.6), mul(cf, 0.5)), mul(cf, 3.5), mul(cl, 3.2), mul(cu, 3.8), 4, 8); toned(b, f, m.soulk, 3); const g = b.tris.length; b.ball('trunk.soul', m.soulk, sum(soulAt, mul(cu, 0.8), mul(cf, 1.0)), mul(cf, 3.4), mul(cl, 1.7), mul(cu, 2.6), 3, 6); toned(b, g, m.soulk, 5); b.glows.push({ a: soulAt, b: add(soulAt, mul(cu, 1.5)), r: 3.2, k: 0.55 }); }
  for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const z = 4.2 - i * 2.35, P = [180, 140, 100, 62, 34, 14].slice(0, i === 3 ? 5 : 6); for (let k = 0; k < P.length - 1; k++) { const q = (d: number, e: number): V3 => at(z - 1.4 * (1 - Math.abs(cos(d / 2)) ** 2) * 1 + e * 0.6, s * d, 0.5); b.quad(`trunk.rib${i}`, m.rib, q(P[k], 1), q(P[k + 1], 1), q(P[k + 1], -1), q(P[k], -1), -0.04 * i); } }
  // (the knobs of his back stand out between them, brown)
  for (let i = 0; i < 5; i++) b.ball('trunk.spine', i % 2 ? m.joint : m.bone, at(5.0 - i * 2.3, 180, 0.9), mul(cf, 1.2), mul(cl, 1.45), mul(cu, 1.05), 3, 6, i % 2 ? -0.16 : -0.1);
  b.quad('trunk.sternum', m.rib, at(4.8, -12, 0.8), at(4.8, 12, 0.8), at(-1.2, 9, 0.8), at(-1.2, -9, 0.8), 0.04);
  b.loft('trunk.collar', m.bone, along([{ p: h.shR, x: 1.2, y: 1.2 }, { p: add(h.neck, mul(cf, 1.0)), x: 0.9, y: 0.9 }, { p: h.shL, x: 1.2, y: 1.2 }], cu, 6), { cap: [true, true] });
  b.loft('trunk.neck', m.joint, along([{ p: add(h.neck, mul(cu, -1)), x: 1.4, y: 1.4 }, { p: lerp3(h.neck, h.head, 0.7), x: 1.2, y: 1.2 }], cf, 6), { cap: [true, true] });
  bone(B, 'uaL.bone', h.shL, h.elL, 1.05); bone(B, 'uaR.bone', h.shR, h.elR, 1.05); bone(B, 'faL.bone', h.elL, h.haL, 0.92); bone(B, 'faR.bone', h.elR, h.haR, 0.92);
}
/** The skull, one of eight, and the jaw under it. */
function skull(B: Body, st: Stage, who: Courtier): void {
  const { h, p } = B, [f, l] = h.face, seen = ((Math.atan2(dot(st.eye, l), dot(st.eye, f)) / D) % 360 + 360) % 360, of = (['toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side', 'front'] as const)[Math.round(seen / 45) % 8];
  const sm = B.small, gap = Math.round(p.jaw * (sm ? SMALL : 1)) + (sm ? Math.sign(MINE[who].hangs) : MINE[who].hangs), rows = sm ? [...SKULL_S[of]] : own(SKULL[of], who, of), jaw = sm ? [...JAW_S[of]] : own(JAW[of], who, of), mid = sm ? 4 : 6, ajar = sm ? 0 : Math.round(p.ajar), eyes = sm ? 5 : 7, chin = sm ? -4 : -6;
  // (between the teeth and a jaw that hangs it is dark)
  if (gap > 0) B.stamps.push({ group: 'head', p: h.head, rows: Array.from({ length: gap }, () => jaw[0].replace(/[A-F]/g, (_, i: number) => (/[A-F]/.test(jaw[0][i - 1] ?? '.') && /[A-F]/.test(jaw[0][i + 1] ?? '.') ? 'K' : '.'))), mid: mid - ajar, row: chin, bulge: 4.4, name: 'head.mouth' });
  B.stamps.push({ group: 'head', p: h.head, rows, mid, row: eyes, bulge: 5.6, name: 'head.skull' }, { group: 'head', p: h.head, rows: jaw, mid: mid - ajar, row: chin - gap, bulge: 4.6, name: 'head.jaw' });
}
/** Earth that came up with him, and a root grown through him. */
function ground(B: Body, clods: readonly (readonly [string, V3, number])[], root: readonly V3[], on: string): void {
  const { b, m } = B;
  clods.forEach(([g, c, r], i) => b.ball(`${g}.clod${i}`, m.earth, c, [r * 1.2, 0, 0], [0, r * 1.1, 0], [0, 0, r * 0.75], 3, 6, i % 2 ? 0.05 : 0));
  b.loft(`${on}.root`, m.root, along(root.map((q, i) => ({ p: q, x: mix(0.75, 0.35, i / (root.length - 1)), y: mix(0.75, 0.35, i / (root.length - 1)) })), [0.3, 0.4, 1], 4), { cap: [true, true] });
}
/** A torn strip of cloth from `a`-`c` down `drop`, left behind a little, its end in points. */
function rag(B: Body, name: string, stuff: number, a: V3, c: V3, drop: number, out: V3, seed: number, dk = 0): void {
  const { b, m, p } = B, lag: V3 = [p.cx, p.cy, 0], n = 4, q = (k: number, t: number): V3 => sum(lerp3(a, c, k), [0, 0, -drop * t], mul(out, 1.1 * Math.sin(t * 2.2) + (k * n % 2 ? 0.5 : -0.3) * t), mul(lag, t * t));
  for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + 1) / n, e = 0.72 + 0.28 * rnd(seed, i), d = i % 2 ? -0.07 : 0.05; b.quad(name, stuff, q(k0, 0), q(k1, 0), q(k1, 0.6), q(k0, 0.6), dk + d, m.wine); b.quad(name, stuff, q(k0, 0.6), q(k1, 0.6), q(k1, i % 2 ? 0.74 : e), q(k0, i % 2 ? e : 0.74), dk + d, m.wine); }
}
/** Rings round a head: each [up, forward half, sideways half, set forward], turned by its own tilt; `f`: each point's own share. */
const about = (c: V3, F: Frame, rows: readonly (readonly [number, number, number, number])[], n: number, f?: (i: number, d: number) => number): V3[][] => rows.map(([z, x, y, o], i) => Array.from({ length: n }, (_, j) => { const d = (j * 360) / n, k = f ? f(i, d) : 1; return sum(c, mul(F[2], z), mul(F[0], o + x * k * cos(d)), mul(F[1], y * k * sin(d))); }));
const tilted = (F: Frame, fore: number, left: number): Frame => { const a: V3 = norm(add(mul(F[0], cos(fore)), mul(F[2], -sin(fore)))), u: V3 = norm(cross(a, F[1])), l2 = norm(add(mul(F[1], cos(left)), mul(u, -sin(left)))); return [a, l2, norm(cross(a, l2))]; };

// ====================================================================================================================
// THE GUARD: a dented kettle helmet, half a breastplate, a halberd broken off short
function guard(B: Body): void {
  const { b, m, h } = B, [cf, cl, cu] = h.chest, F = tilted(h.face, -10, -5), c = add(h.head, mul(h.face[2], 5.6));
  b.loft('head.brim', m.rust, about(c, F, [[1.0, 5.4, 5.4, -0.4], [0.6, 7.6, 8.2, -0.4], [1.6, 7.5, 8.0, -0.4], [2.4, 5.6, 5.6, -0.4]], 12, (i, d) => (i === 1 || i === 2 ? (d > 200 && d < 260 ? 0.86 : 1) : 1)), { dk: (i, j) => (i === 2 ? 0.06 : -0.05) + (j === 7 ? -0.16 : 0) });
  b.loft('head.dome', m.rust, about(c, F, [[2.2, 5.7, 5.7, -0.4], [4.6, 5.2, 5.2, -0.4], [6.4, 3.4, 3.4, -0.6], [7.2, 1.0, 1.0, -0.6]], 10, (i, d) => (i === 1 && d > 60 && d < 130 ? 0.7 : 1)), { cap: [false, true], dk: (_, j) => (j === 3 ? -0.2 : 0) });
  b.loft('head.ridge', m.rust, along([[-5.8, 3.0], [-3.8, 6.6], [-0.6, 8.0], [3.0, 6.4], [5.1, 3.0]].map(([x, z]) => ({ p: sum(c, mul(F[0], x), mul(F[2], z)), x: 0.7, y: 0.8 })), F[1], 4), { cap: [true, true], dk: () => 0.14 });
  // (half a breastplate, over his heart, on the one strap that is left; a plate on that shoulder)
  const at = (z: number, d: number, o: number): V3 => sum(h.ribs, mul(cu, z), mul(cf, 0.6 + (4.2 + o) * cos(d)), mul(cl, (5.4 + o) * sin(d)));
  b.loft('trunk.plate', m.rust, [[5.2, 0.4], [3.0, 1.1], [0, 1.5], [-3.2, 1.0], [-4.6, 1.6]].map(([z, o], i) => [4, 26, 52, 80, 104].map((d, j) => at(z - (j === 0 ? [0, 0.6, -0.4, 0.8, 0.2][i] : 0), d + (j === 0 ? [6, -3, 4, -5, 2][i] : 0), o))), { open: true, back: m.pit, dk: (i, j) => (i === 3 ? 0.12 : 0) + (j === 0 ? 0.08 : 0) });
  b.loft('trunk.strap', m.leather, along([{ p: at(5.4, 20, 1.2), x: 0.6, y: 1.0 }, { p: sum(h.neck, mul(cl, 3.4), mul(cu, 1.0)), x: 0.6, y: 1.0 }, { p: at(4.4, 150, 1.2), x: 0.6, y: 1.0 }], cu, 4), { cap: [true, true], dk: () => 0.16 });
  { const o = norm(add(mul(cl, 0.8), mul(cu, 0.7))), d = norm(add(mul(cl, 0.7), mul(cu, -0.75))), e = cross(o, d), L = (x: number, r: number, k: number): V3[] => Array.from({ length: 7 }, (_, j) => sum(h.shL, mul(o, k * cos(-90 + j * 30)), mul(e, r * sin(-90 + j * 30)), mul(d, x))); b.loft('uaL.pauldron', m.rust, [L(-2.6, 1.6, 2.0), L(-0.6, 3.6, 3.4), L(2.6, 4.0, 3.6), L(3.4, 3.2, 2.2)], { open: true, back: m.pit, dk: (i) => (i === 2 ? 0.14 : 0) }); }
  // (what is left of the garnet surcoat, from the belt)
  b.loft('hip.belt', m.leather, about(h.waist, h.hips, [[-1.4, 3.4, 4.6, 0], [0.4, 3.4, 4.6, 0]], 10), { cap: [true, true], dk: () => 0.1 });
  rag(B, 'hip.coat', m.garnet, at3(h.waist, h.hips[0], 3.6, h.hips[1], 3.6), at3(h.waist, h.hips[0], 3.6, h.hips[1], -2.6), 15, h.hips[0], 3); rag(B, 'hip.coatb', m.garnet, at3(h.waist, h.hips[0], -3.6, h.hips[1], -3.8), at3(h.waist, h.hips[0], -3.6, h.hips[1], 3.4), 16, mul(h.hips[0], -1), 5);
  rag(B, 'hip.coatc', m.garnet, at3(h.waist, h.hips[0], 2.6, h.hips[1], 4.4), at3(h.waist, h.hips[0], -2.6, h.hips[1], 4.4), 11, h.hips[1], 8);
  halberd(B, h.haR, h.wayR, B.p.rro);
  fist(B, 'R', h.wayR); spread(B, 'L', norm(sub(h.haL, h.elL)), mul(cl, -1));
  ground(B, [['uaR', add(h.shR, mul(cu, 1.6)), 1.9], ['thR', lerp3(h.hpR, h.knR, 0.3), 1.2]], [at3(h.ribs, cl, -4.6, cu, 3), at3(h.ribs, cl, -4.4, cf, 3, cu, 0.4), at3(h.ribs, cl, -2.4, cf, 4.6, cu, -1.8), at3(h.waist, cl, -2.4, cf, 3.4, cu, -1), at3(h.waist, cl, -3.8, cf, 2.2, cu, -4)], 'trunk');
}
function halberd(B: Body, hand: V3, g: V3, roll: number): void {
  const { b, m } = B, u = sq([cos(roll) * 1, sin(roll) * 1, 0], g, [0, 0, 1]), n = cross(g, u), on = (x: number, a = 0, o = 0): V3 => sum(hand, mul(g, x), mul(u, a), mul(n, o));
  b.loft('faR.haft', m.ash, along([-9.5, -4, 4, 13].map((x) => ({ p: on(x), x: 1.0, y: 1.0 })), u, 6), { cap: [true, true] });
  for (const [a, o, l] of [[0.5, 0.3, 2.8], [-0.5, -0.3, 1.8]] as const) b.loft('faR.split', m.ash, along([{ p: on(-9, a, o), x: 0.5, y: 0.5 }, { p: on(-9 - l, a * 1.3, o), x: 0.15, y: 0.15 }], u, 4), { cap: [true, true], dk: () => 0.14 });
  b.loft('faR.sock', m.rust, along([{ p: on(11), x: 1.5, y: 1.5 }, { p: on(18), x: 1.3, y: 1.3 }], u, 6), { cap: [true, true] });
  // (axe before, hook behind, a spike on top)
  for (const s of [1, -1]) { const e = s * 0.7; b.quad('faR.axe', m.steel, on(12.4, 0.8, e), on(17.6, 0.8, e), on(19.6, 6.4, 0), on(10.0, 6.8, 0), 0.12); b.quad('faR.edge', m.ground, on(19.6, 6.4, 0), on(20.6, 7.8, 0), on(14.8, 10.0, 0), on(14.8, 7.6, 0)); b.quad('faR.edge', m.ground, on(14.8, 7.6, 0), on(14.8, 10.0, 0), on(9.0, 8.2, 0), on(10.0, 6.8, 0)); b.tri('faR.spike', m.steel, on(18, 1.2, 0), on(18, -1.2, 0), on(26.5, 0, 0), 0.1 * s); b.tri('faR.spike', m.steel, on(18, 0, 1.2 * s), on(18, 1.2 * s, 0), on(26.5, 0, 0), 0.05); b.tri('faR.hook', m.steel, on(16.8, -1, e), on(13.4, -1, e), on(11.6, -6.6, 0), -0.05); }
}

// ====================================================================================================================
// THE LADY-IN-WAITING: the hoops of a skirt with rags on them, a fan of finger bones, a shin bone for a club
function lady(B: Body): void {
  const { b, m, h, p } = B, [hf, hl] = h.hips, [cf, cl, cu] = h.chest, lag: V3 = [p.cx, p.cy, 0], top = add(h.waist, mul(h.hips[2], -1)), far = 19.5;
  const at = (k: number, d: number, o = 0): V3 => { const r = mix(4.2, 12.4, Math.pow(k, 0.7)), c = add(top, sum([0, 0, -far * k], mul(lag, k * k))); return sum(c, mul(norm([hf[0], hf[1], 0]), (r * 0.94 + o) * cos(d)), mul(norm([hl[0], hl[1], 0]), (r + o) * sin(d))); };
  // (four hoops, one of them broken; six tapes that hold them)
  [0.22, 0.48, 0.74, 1].forEach((k, i) => { const D0 = i === 2 ? [70, 400] : [0, 360], n = 16, pts = Array.from({ length: n + 1 }, (_, j) => { const d = mix(D0[0], D0[1], j / n); return { p: at(k, d, i === 2 && j === 0 ? 1.6 : 0), x: 0.62, y: 0.62 }; }); b.loft(`hip.hoop${i}`, m.rib, along(pts, [0, 0, 1], 4), { cap: [true, true] }); });
  for (let j = 0; j < 6; j++) b.loft(`hip.tape${j}`, m.felt, along([0, 0.3, 0.65, 1].map((k) => ({ p: at(k, 30 + j * 60, 0.1), x: 0.4, y: 0.7 })), at(0.5, 30 + j * 60, 9), 4), { cap: [true, true], dk: () => 0.14 });
  // (what is left of the silk: raven blue, in rags between the hoops, most of it behind and on her left; a garnet sash)
  const silk = (d0: number, d1: number, k1: number, stuff: number, s: number): void => { const n = Math.max(2, Math.round((d1 - d0) / 16)); for (let i = 0; i < n; i++) { const a = mix(d0, d1, i / n), c = mix(d0, d1, (i + 1) / n), e0 = k1 - 0.2 * rnd(s, i), e1 = k1 - 0.2 * rnd(s, i + 1), f = i % 2 ? 0.9 : 0.2, f1 = i % 2 ? 0.2 : 0.9; for (const [u, v] of [[0, 0.34], [0.34, 0.68], [0.68, 1]]) b.quad(`hip.silk${s}`, stuff, at(e0 * u, a, 0.7 + f * u), at(e1 * u, c, 0.7 + f1 * u), at(e1 * v, c, 0.7 + f1 * v), at(e0 * v, a, 0.7 + f * v), i % 2 ? -0.06 : 0.06, m.lining); } };
  silk(100, 262, 1.08, m.raven, 1); silk(30, 84, 0.74, m.violet, 2); silk(286, 334, 0.5, m.raven, 3);
  b.loft('hip.sash', m.garnet, about(h.waist, h.hips, [[-1.8, 4.2, 4.7, 0], [-0.4, 4.4, 4.9, 0], [1.6, 3.4, 3.9, 0]], 10), { cap: [true, true] }); rag(B, 'hip.sashend', m.garnet, at3(h.waist, hf, 3.4, hl, -3.2), at3(h.waist, hf, 2.6, hl, -5), 12, hf, 4);
  // WHAT IS LEFT OF A GREAT COURT HAIRDO: a tower of hair once more as high as her skull, roll upon roll, dusty blue with powder, that leans; a garnet bow half undone at its side, one curl by
  // her jaw. (A ribbon round the neck.)
  { const F = h.face, c = h.head, up = (z: number): V3 => sum(c, mul(F[2], z), mul(F[1], 0.019 * z * z), mul(F[0], -1.0 - 0.005 * z * z), mul(lag, 0.0006 * z * z));
    // (what is behind the drawing: a cone of the same hair, so that the bow and the curls lie on something)
    b.loft('head.tower', m.wig, [[1.6, 4.4], [6, 4.4], [12, 3.4], [17.6, 2.0], [18.2, 1.0]].map(([z, r]) => Array.from({ length: 12 }, (_, j) => sum(up(z), mul(F[0], r * cos(j * 30)), mul(F[1], r * sin(j * 30))))), { cap: [false, true], dk: () => -0.1 });
    TOWER.forEach(([z, rows], i) => B.stamps.push({ group: 'head', p: up(z), rows: B.small ? less(rows) : rows, mid: B.small ? 4 : 6, row: B.small ? 1 : 2, bulge: 5.4 - i * 0.5, name: `head.roll${i}` }));
    // (wisps that have come out of it and hang)
    for (const [z, d, q] of [[12.4, 262, 5.4], [8.4, 158, 4.6]] as const) { const o = add(mul(F[0], cos(d)), mul(F[1], sin(d))), r = sum(up(z), mul(o, 4.6)); b.loft('head.wisp', m.wig, along([{ p: r, x: 0.9, y: 0.6 }, { p: sum(r, mul(o, 1.9), mul(F[2], -q * 0.3)), x: 0.7, y: 0.5 }, { p: sum(r, mul(o, 1.7), mul(F[2], -q), mul(lag, 0.3)), x: 0.3, y: 0.3 }], F[2], 4), { cap: [true, true], dk: () => 0.02 }); }
    // (the bow: two loops, one of them fallen open, and its ends)
    { const k = sum(up(10.8), mul(F[1], 5.6), mul(F[0], 2.6)), X = norm(sum(mul(F[0], 0.86), mul(F[1], -0.3))), loop = (n: string, x: number, z: number, r: number, dk: number): void => b.loft(`head.bow${n}`, m.garnet, along([{ p: k, x: 0.9, y: 0.8 }, { p: sum(k, mul(X, x * 0.6), mul(F[2], z * 0.8), mul(F[1], 0.9)), x: r, y: 1.1 }, { p: sum(k, mul(X, x), mul(F[2], z), mul(F[1], 0.7)), x: r * 0.8, y: 0.8 }], F[1], 6), { cap: [true, true], dk: () => dk }); loop('a', 5.4, 2.6, 2.4, 0.06); loop('b', -5.0, -0.6, 2.2, -0.06); b.ball('head.bowk', m.garnet, add(k, mul(F[1], 0.8)), mul(F[0], 1.5), mul(F[1], 1.3), mul(F[2], 1.6), 3, 6, 0.14); rag(B, 'head.bowc', m.garnet, sum(k, mul(X, 1.6), mul(F[1], 0.8)), sum(k, mul(X, -1.4), mul(F[1], 0.8)), 11, F[1], 5, 0.02); }
    // (the curl by her jaw)
    { const k = sum(c, mul(F[0], 3.4), mul(F[1], 5.8), mul(F[2], 3.0)); b.loft('head.curl', m.wig, along(Array.from({ length: 9 }, (_, i) => ({ p: sum(k, mul(F[2], -i * 1.6), mul(F[0], 1.3 * Math.sin(i * 1.75)), mul(F[1], 0.5 * Math.cos(i * 1.75)), mul(lag, 0.004 * i * i)), x: [1.0, 1.4, 1.3, 1.5, 1.3, 1.4, 1.2, 1.0, 0.4][i], y: 1.1 })), F[0], 5), { cap: [true, true], dk: (i) => (i % 2 ? 0.12 : -0.1) }); }
  }
  b.loft('trunk.ribbon', m.garnet, along([{ p: lerp3(h.neck, h.head, 0.1), x: 2.0, y: 2.0 }, { p: lerp3(h.neck, h.head, 0.34), x: 2.0, y: 2.0 }], cf, 7), { cap: [true, true] });
  // THE FAN: five long finger bones spread from her fist, black lace torn between them
  { const g = h.wayL, n = norm(add(mul(h.chest[0], 1), [0, 0, 0.1])), u = sq(cross(n, g), g), R = (d: number, r: number): V3 => sum(h.haL, mul(g, r * cos(d)), mul(u, r * sin(d))), A = [-62, -31, 0, 31, 62]; A.forEach((d, i) => { b.loft(`faL.fan${i}`, m.rib, along(([[1, 0.6], [6, 0.85], [6.8, 1.05], [11, 0.75], [12, 1.0], [14.4, 0.4]] as const).map(([r, x]) => ({ p: R(d, r), x, y: x })), n, 5), { cap: [true, true] }); if (i < 4) { const e = A[i + 1], t = i === 1 ? 9.4 : 12.8; b.quad('faL.lace', m.raven2, R(d + 2, 3), R(e - 2, 3), R(e - 2, t - i % 2), R(d + 2, t), i % 2 ? 0.12 : 0.02); } }); }
  fist(B, 'L', h.wayL);
  // (the shin bone: a great knob at its end)
  { const g = h.wayR, r = (x: number): V3 => add(h.haR, mul(g, x)); b.loft('faR.club', m.bone, along(([[-5, 1.7], [-3.4, 1.3], [2, 1.05], [10, 1.25], [14, 2.0], [16.6, 2.5], [18.2, 1.6]] as const).map(([x, q]) => ({ p: r(x), x: q, y: q * 0.9 })), cu, 7), { cap: [true, true] }); b.ball('faR.clubk', m.joint, add(r(17), mul(sq(cl, g), 1.3)), mul(g, 1.7), mul(sq(cl, g), 1.6), mul(cross(g, sq(cl, g)), 1.6), 3, 6); }
  fist(B, 'R', h.wayR);
  ground(B, [['trunk', at3(h.shL, cu, 1.4), 1.5]], [at3(h.elL, cu, 1), at3(lerp3(h.elL, h.haL, 0.3), cu, -1.6), at3(lerp3(h.elL, h.haL, 0.6), cu, 1.5), at3(lerp3(h.elL, h.haL, 0.8), cu, -3)], 'faL');
}

// ====================================================================================================================
// THE COOK: an iron pot on his skull, ladle and cleaver, half an apron
function cook(B: Body): void {
  const { b, m, h, p } = B, F = tilted(h.face, -9, 9), c = add(h.head, mul(h.face[2], 5.0)), [cf, cl, cu] = h.chest, [hf, hl] = h.hips;
  b.loft('head.pot', m.pot, about(c, F, [[1.0, 6.2, 6.2, -0.6], [2.2, 5.6, 5.7, -0.6], [5.2, 5.8, 5.9, -0.6], [7.2, 4.8, 4.8, -0.6], [8.0, 2.6, 2.6, -0.6]], 11), { cap: [false, true] });
  b.loft('head.lip', m.pot, about(c, F, [[0.4, 5.9, 5.9, -0.6], [0.6, 6.7, 6.9, -0.6], [1.7, 6.7, 6.9, -0.6], [2.0, 5.8, 5.8, -0.6]], 11), { dk: () => 0.14 });
  for (const s of [1, -1]) b.loft('head.ear', m.pot, along([0, 45, 90, 135, 180].map((d) => ({ p: sum(c, mul(F[1], s * (6.1 + 2.6 * sin(d))), mul(F[2], 4.4 + 1.7 * cos(d)), mul(F[0], -0.6)), x: 0.75, y: 0.75 })), F[0], 5), { cap: [true, true], dk: () => 0.1 });
  // (half an apron: from the strap over his right shoulder down to the left knee; what the other half was is torn off; a garnet cloth at his neck)
  { const a = (z: number, d: number): V3 => sum(h.ribs, mul(cu, z), mul(cf, 0.6 + 5.2 * cos(d)), mul(cl, 5.6 * sin(d))), W = (k: number, d: number, o = 0): V3 => sum(h.waist, mul(norm([hf[0], hf[1], 0]), (5.0 + 2.6 * k + o) * cos(d)), mul(norm([hl[0], hl[1], 0]), (5.6 + 2.6 * k + o) * sin(d)), [0, 0, -1 - 17.5 * k], mul([p.cx, p.cy, 0] as V3, k * k));
    const T = [[a(3.6, 34), a(3.4, 8), a(3.0, -18)], [a(-1.6, 52), a(-1.8, 12), a(-2.2, -22)], [W(0, 74), W(0, 20), W(0, -30)]]; b.loft('trunk.bib', m.linen, T, { open: true, back: m.linen, dk: (_, j) => (j ? -0.05 : 0.06) });
    const G = [84, 66, 48, 30, 12, -6, -26], L = [1.0, 0.94, 1.04, 0.9, 0.98, 0.62, 0.4]; for (let j = 0; j < 6; j++) for (const [u, v] of [[0, 0.34], [0.34, 0.7], [0.7, 1]]) b.quad('hip.apron', m.linen, W(L[j] * u, G[j], j % 2 ? 0.9 * u : 0), W(L[j + 1] * u, G[j + 1], j % 2 ? 0 : 0.9 * u), W(L[j + 1] * v, G[j + 1], j % 2 ? 0 : 0.9 * v), W(L[j] * v, G[j], j % 2 ? 0.9 * v : 0), j % 2 ? -0.08 : 0.06, m.felt);
    b.quad('hip.stain', m.wine, W(0.42, 52, 1.0), W(0.4, 26, 1.0), W(0.62, 30, 1.2), W(0.66, 50, 1.2), 0.2); b.loft('hip.tie', m.linen, about(h.waist, h.hips, [[-1.7, 4.4, 5.0, 0], [-0.5, 4.6, 5.2, 0], [0.4, 4.2, 4.8, 0]], 10), { dk: () => 0.05 });
    b.loft('trunk.scarf', m.garnet, about(h.neck, h.chest, [[-1.6, 4.4, 5.0, 0.6], [0.4, 3.0, 3.4, 0.4], [1.4, 1.9, 2.1, 0.2]], 9, (i, d) => (i === 0 && (d < 40 || d > 320) ? 1.3 : 1)), { dk: (_, j) => (j % 2 ? -0.05 : 0.05) }); }
  // THE CLEAVER, edge forward and down; THE LADLE, its bowl up
  { const g = h.wayR, u = sq([1, 0, -0.4], g), n = cross(g, u), on = (x: number, a: number, o = 0): V3 => sum(h.haR, mul(g, x), mul(u, a), mul(n, o)); b.loft('faR.grip', m.ash, along([-4, 0, 4.6].map((x) => ({ p: on(x, 0), x: 1.1, y: 1.0 })), u, 6), { cap: [true, true] });
    for (const s of [1, -1]) { b.quad('faR.cleaver', m.steel, on(4.4, -1.6, s * 0.7), on(15.4, -2.0, s * 0.7), on(15.8, 3.6, s * 0.45), on(4.8, 3.4, s * 0.45), s * 0.04); b.quad('faR.cedge', m.ground, on(4.8, 3.4, s * 0.45), on(15.8, 3.6, s * 0.45), on(15.4, 5.2, 0), on(5.4, 4.8, 0)); } const f = b.tris.length; for (const s of [1, -1]) b.block('faR.eye', m.ink, on(13.2, -0.2, s * 0.62), mul(g, 0.8), mul(u, 0.8), mul(n, 0.2)); toned(b, f, m.ink, 0); }
  { const g = h.wayL, u = sq([1, 0, 0.2], g), on = (x: number, a = 0): V3 => sum(h.haL, mul(g, x), mul(u, a)); b.loft('faL.ladle', m.pot, along([{ p: on(-6), x: 1.0, y: 0.6 }, { p: on(4), x: 0.75, y: 0.75 }, { p: on(12), x: 0.75, y: 0.75 }, { p: on(14.4, 0.8), x: 0.8, y: 0.8 }], u, 5), { cap: [true, true], dk: () => 0.2 }); b.ball('faL.bowl', m.pot, on(16, 2.8), mul(u, 3.0), mul(cross(g, u), 2.8), mul(g, 2.5), 4, 8, 0.16); const f = b.tris.length; b.ball('faL.bowlin', m.ink, on(17.8, 3.0), mul(u, 2.0), mul(cross(g, u), 1.9), mul(g, 0.8), 3, 7); toned(b, f, m.ink, 0); }
  fist(B, 'R', h.wayR); fist(B, 'L', h.wayL);
  ground(B, [['hip', at3(h.pelvis, h.hips[1], -4.4, h.hips[2], 2.4), 1.6], ['uaL', add(h.shL, mul(cu, 1.3)), 1.4]], [at3(h.hpR, hf, 1.4), at3(lerp3(h.hpR, h.knR, 0.35), hl, -1.7), at3(lerp3(h.hpR, h.knR, 0.7), hf, 1.8), at3(h.knR, hl, 1.6), at3(lerp3(h.knR, h.anR, 0.4), hf, 1.6)], 'thR');
}

// ====================================================================================================================
// THE JESTER: one bell on a torn cap, a marotte; he always has to put his jaw back
function jester(B: Body): void {
  const { b, m, h, p } = B, F = h.face, c = add(h.head, mul(F[2], 2.6)), [cf, cl, cu] = h.chest, lag: V3 = [p.cx, p.cy, 0];
  // (a hood in two colours, open round the face; from it two horns: one whole, drooping under its bell, the other torn off short)
  const R = about(c, F, [[-3.8, 5.0, 5.4, -1.2], [-0.6, 6.0, 6.2, -1.0], [2.6, 6.0, 6.0, -0.6], [5.0, 4.8, 4.8, -0.4], [6.8, 2.0, 2.0, -0.4]], 12, (i, d) => (i < 2 && (d < 62 || d > 298) ? 0.42 : i === 2 && (d < 40 || d > 320) ? 0.9 : 1));
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 12; j++) b.quad(j < 6 ? 'head.hoodL' : 'head.hoodR', j < 6 ? m.garnet : m.raven2, R[i][j], R[i + 1][j], R[i + 1][(j + 1) % 12], R[i][(j + 1) % 12], j % 3 === 2 ? -0.06 : 0.02);
  const horn = (name: string, stuff: number, P: readonly V3[], r: readonly number[]): void => b.loft(name, stuff, along(P.map((q, i) => ({ p: q, x: r[i], y: r[i] })), F[0], 7), { cap: [true, true], dk: (_, j) => (j % 2 ? -0.05 : 0.04) });
  const L = [sum(c, mul(F[1], 2.0), mul(F[2], 4.6)), sum(c, mul(F[1], 6.4), mul(F[2], 8.6), mul(lag, 0.1)), sum(c, mul(F[1], 10.4), mul(F[2], 7.4), mul(lag, 0.3)), sum(c, mul(F[1], 12.2), mul(F[2], 3.6), mul(lag, 0.5))]; horn('head.hornL', m.garnet, L, [3.2, 2.7, 1.8, 0.8]);
  b.ball('head.bell', m.gold, sum(L[3], mul(F[2], -2.0), mul(lag, 0.1)), mul(F[0], 2.0), mul(F[1], 2.0), mul(F[2], 2.1), 4, 8, 0.1); { const f = b.tris.length; b.block('head.slot', m.ink, sum(L[3], mul(F[2], -3.2), mul(F[0], 0.6)), mul(F[0], 1.3), mul(F[1], 0.4), mul(F[2], 0.7)); toned(b, f, m.ink, 0); }
  horn('head.hornR', m.raven2, [sum(c, mul(F[1], -2.0), mul(F[2], 4.6)), sum(c, mul(F[1], -5.4), mul(F[2], 7.6)), sum(c, mul(F[1], -7.6), mul(F[2], 8.2))], [3.0, 2.3, 1.5]); for (const k of [0, 1, 2]) b.tri('head.torn', m.raven2, sum(c, mul(F[1], -7.2), mul(F[2], 9.2 - k * 1.1)), sum(c, mul(F[1], -7.4), mul(F[2], 8.3 - k * 1.1)), sum(c, mul(F[1], -10.4 - rnd(k, 3) * 1.6), mul(F[2], 8.6 - k * 1.8)), 0.1);
  // (a collar of points, garnet and raven, three of the eight torn away)
  for (const j of [0, 1, 3, 5, 7]) { const d = 22 + j * 45, o = norm(add(mul(cf, cos(d)), mul(cl, sin(d)))), s = add(mul(cf, -sin(d)), mul(cl, cos(d))), a = sum(h.neck, mul(o, 2.0), mul(cu, 0.4)), q = sum(h.neck, mul(o, 6.4), mul(cu, -1.6)), t = sum(h.neck, mul(o, 8.4), mul(cu, -5.4), mul(lag, 0.1)); b.quad(`trunk.point${j}`, j % 2 ? m.garnet : m.raven2, add(a, mul(s, 1.3)), add(q, mul(s, 2.6)), sub(q, mul(s, 2.6)), sub(a, mul(s, 1.3)), 0.04); b.tri(`trunk.point${j}`, j % 2 ? m.garnet : m.raven2, add(q, mul(s, 2.6)), t, sub(q, mul(s, 2.6)), -0.06); }
  // (one leg of his hose, slipped to the shin; a belt with a rag of each colour)
  b.loft('shR.hose', m.garnet, along([{ p: lerp3(h.knR, h.anR, 0.34), x: 2.0, y: 2.0 }, { p: lerp3(h.knR, h.anR, 0.6), x: 2.5, y: 2.4 }, { p: lerp3(h.knR, h.anR, 0.82), x: 2.2, y: 2.1 }, { p: lerp3(h.knR, h.anR, 0.96), x: 1.7, y: 1.7 }], cf, 7), { cap: [true, true], dk: (i) => (i === 1 ? -0.08 : 0.05) });
  b.loft('hip.belt', m.leather, about(h.waist, h.hips, [[-1.6, 3.6, 4.4, 0], [0, 3.6, 4.4, 0]], 10), { cap: [true, true], dk: () => 0.12 }); rag(B, 'hip.ragL', m.garnet, at3(h.waist, h.hips[0], 3.2, h.hips[1], 4.0), at3(h.waist, h.hips[0], 3.8, h.hips[1], 0.2), 10, h.hips[0], 6); rag(B, 'hip.ragR', m.raven2, at3(h.waist, h.hips[0], 3.8, h.hips[1], 0), at3(h.waist, h.hips[0], 3.0, h.hips[1], -4.2), 8, h.hips[0], 9); rag(B, 'hip.ragB', m.raven2, at3(h.waist, h.hips[0], -3.4, h.hips[1], -3.8), at3(h.waist, h.hips[0], -3.4, h.hips[1], 3.4), 11, mul(h.hips[0], -1), 2);
  // THE MAROTTE: a stick with his own head on it, small, laughing, in the same cap
  { const g = h.wayR, u = sq(cf, g), n = cross(g, u), on = (x: number, a = 0, o = 0): V3 => sum(h.haR, mul(g, x), mul(u, a), mul(n, o)); b.loft('faR.stick', m.ash, along([-7, 0, 11].map((x) => ({ p: on(x), x: 0.85, y: 0.85 })), u, 5), { cap: [true, true] }); b.loft('faR.ruff', m.linen, [Array.from({ length: 8 }, (_, j) => on(10.4, 1.0 * cos(j * 45), 1.0 * sin(j * 45))), Array.from({ length: 8 }, (_, j) => on(j % 2 ? 11.4 : 10.4, 3.4 * cos(j * 45), 3.4 * sin(j * 45)))], { cap: [true, false], back: m.linen });
    b.ball('faR.mini', m.bone, on(14, 0.2), mul(g, 2.5), mul(u, 2.4), mul(n, 2.3), 4, 7, 0.06); b.loft('faR.minicap', m.garnet, along([{ p: on(14.8, -0.6), x: 2.7, y: 2.6 }, { p: on(17.2, -1.0), x: 2.0, y: 1.8 }, { p: on(19, -2.6), x: 1.0, y: 1.0 }, { p: on(18.6, -4.6), x: 0.4, y: 0.4 }], u, 6), { cap: [true, true] }); b.ball('faR.minibell', m.gold, on(17.8, -5.2), mul(g, 0.9), mul(u, 0.9), mul(n, 0.9), 3, 6, 0.1); const f = b.tris.length; for (const s of [1, -1]) b.block('faR.minieye', m.ink, on(14.4, 2.2, s * 0.95), mul(g, 0.5), mul(u, 0.4), mul(n, 0.45)); toned(b, f, m.ink, 0); }
  fist(B, 'R', h.wayR); spread(B, 'L', h.wayL, mul(F[1], -1));
  ground(B, [['thL', lerp3(h.hpL, h.knL, 0.5), 1.3]], [at3(h.pelvis, h.hips[1], 3), at3(h.waist, cl, 2.6, cf, 2.4), at3(h.ribs, cl, 4.8, cu, -2), at3(h.ribs, cl, 4.0, cf, 3.4, cu, 1.4)], 'trunk');
}

// ====================================================================================================================
// THE GRAVEDIGGER: a hat of which the brim is left, a spade; he digs the others out
function digger(B: Body): void {
  const { b, m, h, p } = B, F = tilted(h.face, -15, 7), c = add(h.head, mul(h.face[2], 4.2)), [cf, cl, cu] = h.chest, [hf, hl] = h.hips, lag: V3 = [p.cx, p.cy, 0];
  // (the hat: a broad brim, a closed dark crown knocked in on one side, a dull band; grass and the earth it grew in on the brim)
  b.loft('head.brim', m.felt, about(c, F, [[2.4, 5.2, 5.2, -0.4], [1.9, 7.4, 7.6, -0.6], [0.9, 9.2, 10.2, -0.8], [1.7, 9.0, 9.9, -0.8], [2.8, 5.4, 5.4, -0.4]], 14, (i, d) => (i === 2 || i === 3 ? [1, 0.96, 1.02, 0.84, 1.0, 0.95, 1.04, 0.98, 0.76, 0.9, 1.02, 0.94, 1.0, 0.97][Math.round(d / 25.7) % 14] : 1)), { dk: (i, j) => (i > 2 ? 0.04 : -0.06) + (j % 3 === 1 ? -0.05 : 0) });
  b.loft('head.dome', m.crownfelt, about(c, F, [[2.4, 5.6, 5.7, -0.4], [6.2, 5.3, 5.4, -0.5], [9.0, 4.7, 4.9, -0.7], [10.0, 3.2, 3.4, -0.8], [8.8, 1.0, 1.2, -0.8]], 11, (i, d) => (i > 0 && i < 4 && d > 20 && d < 96 ? 0.74 : 1)), { cap: [false, true], dk: (i, j) => (i > 2 ? -0.12 : 0) + (j % 4 === 1 ? -0.05 : 0.02) });
  b.loft('head.band', m.leather, about(c, F, [[2.7, 5.9, 6.0, -0.4], [4.5, 5.75, 5.85, -0.45]], 12), { dk: () => 0.12 });
  { const g = sum(c, mul(F[1], 5.4), mul(F[0], 3.6), mul(F[2], 1.6)); b.ball('head.clod', m.earth, g, mul(F[0], 2.3), mul(F[1], 2.1), mul(F[2], 1.5), 3, 7, 0.05); for (let i = 0; i < 5; i++) { const a = -50 + i * 26, w = norm(sum(mul(F[2], cos(a)), mul(F[1], sin(a) * 0.9), mul(F[0], 0.25 - 0.12 * i))), r = add(g, mul(w, 1.0)), q = 4.6 + 2.2 * rnd(i, 5); b.loft('head.grass', m.grass, along([{ p: r, x: 0.75, y: 0.6 }, { p: add(r, mul(w, q * 0.6)), x: 0.65, y: 0.5 }, { p: sum(r, mul(w, q), mul(F[1], 0.5 * sin(a)), mul(F[2], -0.6)), x: 0.3, y: 0.3 }], F[0], 4), { cap: [true, true], dk: () => (i % 2 ? 0.12 : -0.04) }); } }
  // (a long coat of raven wool, open before, its tails in shreds)
  const W = (k: number, d: number, o = 0): V3 => sum(h.waist, mul(norm([hf[0], hf[1], 0]), (4.4 + 4.4 * k + o) * cos(d)), mul(norm([hl[0], hl[1], 0]), (5.4 + 4.4 * k + o) * sin(d)), [0, 0, -18.5 * k], mul(lag, k * k)), T = (z: number, d: number, o = 0): V3 => sum(h.ribs, mul(cu, z), mul(cf, 0.2 + (4.7 + o) * cos(d)), mul(cl, (5.9 + o) * sin(d)));
  const A = Array.from({ length: 13 }, (_, j) => 46 + (j * 268) / 12); for (let j = 0; j < 12; j++) { const f = (i: number): number => (i % 2 ? 1.1 : 0), e = (i: number): number => 0.78 + 0.34 * rnd(i, 11) - (i < 2 || i > 10 ? 0.12 : 0), q = j % 2 ? -0.08 : 0.05; b.quad('trunk.coat', m.raven2, T(5.0, A[j], -0.4), T(5.0, A[j + 1], -0.4), T(0, A[j + 1], 0.8), T(0, A[j], 0.8), q, m.lining); b.quad('trunk.coat', m.raven2, T(0, A[j], 0.8), T(0, A[j + 1], 0.8), W(0, A[j + 1], 0.3), W(0, A[j], 0.3), q, m.lining); for (const [u, v] of [[0, 0.4], [0.4, 0.75], [0.75, 1]]) b.quad('hip.tails', m.raven2, W(e(j) * u, A[j], f(j) * u), W(e(j + 1) * u, A[j + 1], f(j + 1) * u), W(e(j + 1) * v, A[j + 1], f(j + 1) * v), W(e(j) * v, A[j], f(j) * v), q, m.lining); }
  b.loft('hip.rope', m.ash, about(h.waist, h.hips, [[-0.8, 4.9, 5.9, 0], [0.2, 5.3, 6.3, 0], [1.0, 4.9, 5.9, 0]], 12), { dk: (_, j) => (j % 2 ? 0.02 : 0.16) }); rag(B, 'hip.ropeend', m.garnet, at3(h.waist, hf, 5.0, hl, 2.4), at3(h.waist, hf, 5.0, hl, 0.4), 9, hf, 12);
  for (const N of ['L', 'R'] as const) { const s = N === 'L' ? h.shL : h.shR, e = N === 'L' ? h.elL : h.elR; b.loft(`ua${N}.sleeve`, m.raven2, along([{ p: s, x: 2.2, y: 2.2 }, { p: lerp3(s, e, 0.4), x: 2.4, y: 2.3 }, { p: lerp3(s, e, 0.8), x: 2.6, y: 2.4 }], cu, 7), { cap: [true, true], dk: (_, j) => (j % 2 ? -0.04 : 0.05) }); }
  // THE SPADE: a crutch for a handle, a haft worn pale, a broad blade with the earth still on it
  { const g = h.wayR, u = sq([1, 0, 0], g, [0, 1, 0]), n = cross(g, u), on = (x: number, a = 0, o = 0): V3 => sum(h.haR, mul(g, x), mul(u, a), mul(n, o)); b.loft('faR.haft', m.ash, along([-17, -9, 0, 8].map((x) => ({ p: on(x), x: 1.0, y: 1.0 })), u, 6), { cap: [true, true], dk: () => 0.06 }); b.loft('faR.crutch', m.ash, along([-3.2, 0, 3.2].map((k) => ({ p: on(-17.4, 0, k), x: 1.1, y: 1.0 })), g, 6), { cap: [true, true], dk: () => 0.1 });
    b.loft('faR.sock', m.rust, along([{ p: on(6), x: 1.5, y: 1.4 }, { p: on(10), x: 1.7, y: 1.2 }], u, 6), { cap: [true, true] }); for (const s of [1, -1]) { const P = [on(8.6, 0.5 * s, -4.6), on(8.6, 0.5 * s, 4.6), on(16, 0.6 * s, 4.5), on(19.6, 0, 0.4), on(16, 0.6 * s, -4.5)]; b.quad('faR.spade', m.steel, P[0], P[1], P[2], P[4], 0.06 * s); b.tri('faR.spade', m.steel, P[4], P[2], P[3], 0.02); } b.quad('faR.soil', m.earth, on(14.6, 0.9, -4.0), on(13.6, 0.9, 1.0), on(18.0, 0.7, 2.6), on(17.8, 0.7, -2.4), 0.12); b.quad('faR.soil', m.earth, on(14.6, -0.9, -4.0), on(13.6, -0.9, 1.0), on(18.0, -0.7, 2.6), on(17.8, -0.7, -2.4), 0.04); }
  if (p.dig > 0) {
    // (a heap of it on the spade; then over his shoulder and down behind him)
    const g = h.wayR, u = sq([0, 0, 1], g, [1, 0, 0]), n = cross(g, u);
    if (p.dig <= 0.5) { const q = clamp(p.dig * 4), c0 = sum(h.haR, mul(g, 13.6), mul(u, 1.6 + q)); b.ball('faR.load', m.earth, c0, mul(g, 4.6 * q), mul(n, 4.2 * q), mul(u, 2.6 * q), 4, 8, 0.05); for (let i = 0; i < 4; i++) b.ball('faR.crumb', m.earth, sum(c0, mul(g, 3.4 * cos(i * 90 + 20) * q), mul(n, 3.2 * sin(i * 90 + 20) * q), mul(u, 1.4 * q)), mul(g, 1.4 * q), mul(n, 1.5 * q), mul(u, 1.3 * q), 3, 6, i % 2 ? 0.14 : -0.06); }
    else { const t = (p.dig - 0.5) * 2; for (let i = 0; i < 9; i++) { const v = 16 + 13 * rnd(i, 3), side1 = (rnd(i, 4) - 0.62) * 16, rise = 54 + 16 * rnd(i, 5), q: V3 = [9 - v * 1.5 * t, -6 + side1 * t, 40 + rise * t - 98 * t * t], r = 1.1 + 1.1 * rnd(i, 6); if (q[2] > 0.6) b.ball(`flies.crumb${i % 2}`, m.earth, q, [r * 1.2, 0, 0], [0, r * 1.1, 0], [0, 0, r], 3, 6, i % 2 ? 0.12 : -0.02); } }
  }
  fist(B, 'R', h.wayR); fist(B, 'L', h.wayL);
  ground(B, [['uaL', at3(h.shL, cu, 1.6), 2.0], ['uaR', at3(h.shR, cu, 1.6, cf, 0.8), 1.4], ['thL', h.knL, 1.6]], [at3(h.head, h.face[1], 3.8, h.face[2], 2), at3(h.head, h.face[1], 5.6, h.face[2], -1), at3(h.neck, cl, 5, cu, 0.6), at3(h.neck, cl, 6.6, cu, -3.4)], 'head');
}

const WHO: Record<Courtier, (B: Body) => void> = { guard, lady, cook, jester, digger };
/** COME APART: each part of the body goes to its own place on the floor, turned its own way (`heap`), or is flung there (`fling`). */
/** What one wears on his head goes its own way: it rolls off furthest, and comes back last of all. */
const HATS = /^head\.(brim|dome|ridge|pot|lip|ear|band|hoodL|hoodR|hornL|hornR|bell|slot|torn|clod|grass|helm|slit|eye|brow|bar|crest)$/;
function scattered(b: Solid7, p: CPose, seed: number): (g: string, v: V3) => V3 {
  const names = b.parts(), mid = new Map<string, { c: V3; n: number }>(), group = (g: number): string => (HATS.test(names[g]) ? 'hat' : names[g].split('.')[0]);
  if (p.heap <= 0 && p.fling <= 0) return (_g, v) => v;
  for (const t of b.tris) { const g = group(t.g), q = mid.get(g) ?? { c: [0, 0, 0] as V3, n: 0 }; q.c = add(q.c, t.p[0]); q.n++; mid.set(g, q); }
  const move = new Map<string, (v: V3, turn?: boolean) => V3>();
  [...mid.keys()].forEach((g, i) => {
    const hat = g === 'hat', q = mid.get(g) as { c: V3; n: number }, c = mul(q.c, 1 / q.n), a = rnd(seed + 1, i) * 360, far = (3 + 8 * Math.sqrt(rnd(seed + 3, i))) * (1 + p.fling * 3) * (hat ? 1.3 : 1), late = clamp(p.heap * 1.4 - (hat ? 0 : 0.4 * rnd(seed, i))), k = smooth(late);
    const to: V3 = [p.px * 0.6 + cos(a) * far, p.py + sin(a) * far, hat ? 5 : 1.8 + 2.4 * rnd(seed + 5, i) * (1 - p.fling) + p.fling * (1 - p.fling) * 90 * rnd(seed + 9, i)], T = k * (hat ? 100 : 90 + 180 * rnd(seed + 7, i)) + p.fling * (hat ? 540 : 360 * (rnd(seed + 2, i) - 0.5)), A = hat ? norm([-sin(a), cos(a), 0.15]) : norm([rnd(i, seed) - 0.5, rnd(seed, i + 4) - 0.5, 0.2]), at = add(lerp3(c, to, Math.max(k, p.fling)), [0, 0, Math.sin(k * Math.PI) * 5]);
    move.set(g, (v, turn) => { const w = turn ? v : sub(v, c), r = sum(mul(w, cos(T)), mul(cross(A, w), sin(T)), mul(A, dot(A, w) * (1 - cos(T)))); if (turn) return r; const z = add(at, r); return [z[0], z[1], Math.max(0.3, z[2])]; });
  });
  for (const t of b.tris) { const f = move.get(group(t.g)) as (v: V3, turn?: boolean) => V3; (t as { p: unknown }).p = t.p.map((v) => f(v)); t.n = f(t.n, true); }
  return (g, v) => (move.get(g) ?? ((q: V3): V3 => q))(v);
}
// ====================================================================================================================
// HER OLD CHAMPION: a knight in rusted plate, twice as broad as the others, a tombstone for his shield. What went into him looks out of his visor and out of every
// joint of the plate. His lengths are the same bones' times `CHAMP`; his sword is as long as he is and has no point any more.
export const CHAMP = 1.42;
export const CHAMP_SELF = { wide: 11.6, hip: 5.4 } as const;
export const CHAMP_REST: CPose = { ...CREST, pitch: 5, bend: 9, hp: 4, lfx: 7, lfy: 9, rfx: -5, rfy: -8.5, rx: 13, ry: -14, rz: 25, raz: 4, rel: -14, lx: 14, ly: 10.5, lz: 31, laz: 0, lel: 90 };
export const CHAMP_CANVAS: Canvas = { w: 320, h: 260, ax: 160, ay: 180 };
function champion(b: Solid7, m: CStuffs, h: CBones, p: CPose, st: Stage): void {
  const [cf, cl, cu] = h.chest, [hf, hl, hu] = h.hips, B = new Body(b, m, h, p, 1.5), K = CHAMP;
  const plate = (name: string, a: V3, c: V3, rows: readonly (readonly [number, number, number])[], ref: V3, dk?: (i: number, j: number) => number): void => b.loft(name, m.rust, along(rows.map(([t, x, y]) => ({ p: lerp3(a, c, t), x, y })), ref, 9), { cap: [true, true], dk });
  // --- legs: thigh plates, a winged knee, greaves that flare over a pointed shoe; between them the light
  for (const [N, l, hp, kn, an] of [['L', 1, h.hpL, h.knL, h.anL], ['R', -1, h.hpR, h.knR, h.anR]] as const) {
    bone(B, `th${N}.bone`, hp, kn, 1.3, hf);
    plate(`th${N}.cuisse`, hp, kn, [[0.02, 4.6, 4.4], [0.4, 5.0, 4.8], [0.78, 4.0, 3.9]], hf); plate(`sh${N}.greave`, kn, an, [[0.16, 3.6, 3.4], [0.36, 4.5, 4.3], [0.86, 3.2, 3.1], [1.04, 4.0, 3.8]], hf, (i) => (i === 2 ? 0.12 : 0));
    b.ball(`sh${N}.knee`, m.rust, add(kn, mul(hf, 1.6)), mul(hf, 3.4), mul(hl, 3.9), mul(hu, 3.4), 4, 8, 0.1); b.block(`sh${N}.wing`, m.rust, at3(kn, hl, l * 4.2, hf, 0.6), mul(hf, 2.4), mul(hl, 0.7), mul(hu, 2.2), 0.06);
    const f = norm([hf[0] + hl[0] * 0.24 * l, hf[1] + hl[1] * 0.24 * l, 0]), s: V3 = [-f[1], f[0], 0], row = (x: number, r: number, hi: number): V3[] => [[-1, 0], [-0.9, 0.62], [0, 1], [0.9, 0.62], [1, 0]].map(([k, z]) => { const q = sum([an[0], an[1], 0], mul(f, x), mul(s, k * r)); return [q[0], q[1], Math.max(0.04, an[2] - 1.7 * K + z * hi)] as V3; });
    for (const [i, A, C1] of [[0, row(-3.6, 3.2, 4.6), row(2.0, 3.9, 6.0)], [1, row(1.8, 4.1, 5.0), row(6.0, 4.0, 3.8)], [2, row(5.8, 3.8, 3.2), row(11.4, 1.0, 1.4)]] as const) b.loft(`sh${N}.shoe${i}`, m.rust, [A, C1], { cap: [true, true], dk: () => (i === 1 ? 0.08 : 0) });
  }
  // --- the skirt of plates and mail, and under it the rags of a surcoat, garnet, longer behind
  rag(B, 'hip.coat', m.garnet, at3(h.waist, hf, 6.4, hl, 6), at3(h.waist, hf, 6.4, hl, -5), 25, hf, 3); rag(B, 'hip.coatb', m.garnet, at3(h.waist, hf, -6.4, hl, -7.4), at3(h.waist, hf, -6.4, hl, 6.8), 27, mul(hf, -1), 5); rag(B, 'hip.coatc', m.raven2, at3(h.waist, hf, 2, hl, -8), at3(h.waist, hf, -5, hl, -8), 20, mul(hl, -1), 7);
  b.loft('hip.fauld', m.rust, about(h.waist, h.hips, [[0.6, 6.4, 8.2, 0], [-2.2, 7.8, 9.6, 0], [-2.6, 7.0, 8.8, 0], [-5.4, 8.8, 10.8, 0], [-5.9, 8.0, 10.0, 0], [-8.6, 9.8, 12.0, 0], [-9.0, 8.4, 10.6, 0]], 14, (i, d) => (i === 5 && d > 200 && d < 240 ? 0.82 : 1)), { dk: (i) => (i % 2 ? -0.22 : 0.05) });
  // --- the breastplate: deep, a keel down its middle, a hole knocked in it out of which he shines; the back
  const T = (z: number, x: number, y: number, f = 0): V3[] => Array.from({ length: 16 }, (_, j) => { const d = j * 22.5; return sum(h.ribs, mul(cu, z), mul(cf, f + (x + (j === 0 ? 1.5 : 0)) * cos(d)), mul(cl, y * sin(d))); });
  b.loft('trunk.breast', m.rust, [T(-9.4, 6.0, 7.8), T(-6.6, 6.6, 8.4, 0.4), T(-1.4, 8.6, 10.6, 0.8), T(3.4, 8.2, 11.2, 0.4), T(6.4, 5.8, 9.4), T(7.8, 3.4, 4.6)], { cap: [true, true], dk: (_, j) => (j === 0 ? 0.08 : j === 15 ? -0.05 : 0) });
  { const o = (z: number, d: number, e: number): V3 => sum(h.ribs, mul(cu, z), mul(cf, 0.8 + (8.7 + e) * cos(d)), mul(cl, (10.7 + e) * sin(d))), P = [[5.2, -30], [3.0, -22], [1.6, -26], [-0.4, -15], [-3.4, -20], [-6.0, -10], [-3.8, -28], [-1.0, -34], [1.2, -38], [3.0, -34]] as const, f = b.tris.length; for (let i = 0; i < P.length; i++) { const [a, c] = [P[i], P[(i + 1) % P.length]]; b.tri('trunk.hole', m.soulk, o(0, -24, 0.7), o(a[0], a[1], 0.6), o(c[0], c[1], 0.6)); } toned(b, f, m.soulk, 3); b.glows.push({ a: o(0, -24, 3), b: o(1, -24, 3), r: 4, k: 0.6 }); }
  b.loft('trunk.gorget', m.rust, about(add(h.neck, mul(cu, 1.2)), h.chest, [[-1.6, 5.4, 6.4, 0.4], [1.6, 4.4, 5.0, 0.4], [2.2, 5.0, 5.6, 0.4]], 12), { dk: (i) => (i ? 0.14 : 0) });
  // --- shoulders: three great lames each, the right one's top lame gone and the bone under it seen; a raven's feather or two still tied to the left
  for (const s of [1, -1]) {
    const N = s > 0 ? 'L' : 'R', sh = s > 0 ? h.shL : h.shR, o = norm(add(mul(cl, s * 0.85), mul(cu, 0.6))), d = norm(add(mul(cl, s * 0.5), mul(cu, -0.9))), e = cross(o, d), L = (x: number, r: number, k: number): V3[] => Array.from({ length: 9 }, (_, j) => sum(sh, mul(o, k * cos(-100 + j * 25)), mul(e, r * sin(-100 + j * 25)), mul(d, x)));
    b.loft(`ua${N}.lame2`, m.rust, [L(3.0, 6.2, 5.6), L(6.6, 6.6, 6.0), L(7.4, 5.4, 4.4)], { open: true, back: m.pit, dk: (i) => (i ? 0.12 : 0) }); b.loft(`ua${N}.lame1`, m.rust, [L(-0.6, 6.0, 5.8), L(3.6, 7.0, 6.6), L(4.2, 6.0, 5.4)], { open: true, back: m.pit, dk: (i) => (i ? 0.12 : 0.02) });
    if (s > 0) b.loft('uaL.lame0', m.rust, [L(-5.4, 2.0, 3.2), L(-3.2, 5.4, 5.8), L(0.8, 7.0, 6.9), L(1.4, 6.0, 5.8)], { open: true, back: m.pit, dk: (i) => (i === 2 ? 0.14 : 0.03) }); else b.ball('uaR.knob', m.joint, add(sh, mul(o, 2.6)), mul(o, 3.0), mul(e, 3.2), mul(d, 3.0), 4, 8);
    const el = s > 0 ? h.elL : h.elR, ha = s > 0 ? h.haL : h.haR; bone(B, `ua${N}.bone`, sh, el, 1.3); plate(`ua${N}.arm`, sh, el, [[0.4, 3.5, 3.4], [0.86, 3.3, 3.2]], cu); b.ball(`fa${N}.cop`, m.rust, el, mul(cf, 3.6), mul(cl, 3.6), mul(cu, 3.8), 4, 8, 0.08);
    plate(`fa${N}.vambrace`, el, ha, [[0.2, 3.2, 3.1], [0.4, 3.6, 3.5], [0.7, 2.9, 2.8], [0.86, 4.2, 4.0], [0.9, 3.2, 3.0]], cu, (i) => (i === 2 ? 0.12 : 0));
  }
  // --- the helm: a barrel of plates to a blunt keel before, one long slit, breaths punched under it, the stump of a garnet crest
  { const F = tilted(h.face, 4, 0), c = add(h.head, mul(F[2], 1.4)), keel = (i: number, d: number): number => (d < 1 ? 1.2 : 1);
    b.loft('head.helm', m.rust, about(c, F, [[-6.6, 5.6, 6.0, 0.6], [-2.0, 6.6, 6.8, 0.3], [2.6, 6.9, 7.0, 0], [6.0, 6.4, 6.4, -0.2], [8.6, 3.8, 3.8, -0.4]], 14, keel), { cap: [true, true], dk: (i, j) => (i === 2 ? 0.05 : 0) + (j === 0 ? 0.06 : 0) });
    const v = (z: number, d: number, e: number): V3 => { const k = 1 / Math.hypot(cos(d) / 7.0, sin(d) / 7.0); return sum(c, mul(F[2], z), mul(F[0], 0.1 + (k * (Math.abs(d) < 8 ? 1.16 : 1) + e) * cos(d)), mul(F[1], (k + e) * sin(d))); }, f = b.tris.length;
    for (const g of [-1, 1]) for (let j = 0; j < 4; j++) { const a = g * (4 + j * 17), e = g * (4 + (j + 1) * 17); b.quad('head.slit', m.ink, v(2.7, a, 0.35), v(2.7, e, 0.35), v(0.5, e, 0.35), v(0.5, a, 0.35)); } toned(b, f, m.ink, 0);
    for (const g of [-1, 1]) { const f2 = b.tris.length; b.quad('head.eye', m.light, v(2.3, g * 16, 0.6), v(2.3, g * 40, 0.6), v(1.0, g * 40, 0.6), v(1.0, g * 16, 0.6)); toned(b, f2, m.light, 4); } b.glows.push({ a: v(1.6, -20, 1), b: v(1.6, 20, 1), r: 2.4, k: 0.5 });
    b.loft('head.brow', m.rust, [[3.4, 0.2], [3.5, 0.9], [2.6, 0.9]].map(([z, e]) => Array.from({ length: 9 }, (_, j) => v(z, -88 + j * 22, e))), { open: true, dk: () => 0.14 }); b.loft('head.bar', m.rust, along([{ p: v(4.0, 0, 0.5), x: 0.7, y: 0.8 }, { p: v(-5.4, 0, 0.4), x: 0.7, y: 0.8 }], F[0], 5), { cap: [true, true], dk: () => 0.14 });
    for (const g of [-1, 1]) for (const [d, z] of [[24, -2.4], [38, -2.6], [30, -4.6]] as const) b.dot(v(z, g * d, 0.05), m.ink, 0, 'head.helm', 0, 0, 2.4);
    for (let i = 0; i < 4; i++) { const q = sum(c, mul(F[2], 8.2), mul(F[0], 2.6 - i * 1.9)), l2 = [5.0, 7.4, 6.2, 3.8][i]; b.quad('head.crest', m.garnet, q, sum(q, mul(F[0], -1.8)), sum(q, mul(F[2], l2 * 0.8), mul(F[0], -4.0), [p.cx * 0.4, p.cy * 0.4, 0]), sum(q, mul(F[2], l2), mul(F[0], -2.2), [p.cx * 0.4, p.cy * 0.4, 0]), i % 2 ? -0.1 : 0.06, m.wine); } }
  // --- THE SWORD: broad, eaten by rust, its point broken off; a plain cross and a wheel of a pommel
  { const g = h.wayR, u = sq([0, 0, -1], g), n = cross(g, u), on = (x: number, a = 0, o = 0): V3 => sum(h.haR, mul(g, x), mul(u, a), mul(n, o)); b.loft('faR.hilt', m.leather, along([{ p: on(-7), x: 1.4, y: 1.4 }, { p: on(5), x: 1.4, y: 1.4 }], u, 6), { cap: [true, true], dk: () => 0.14 }); b.ball('faR.pommel', m.rust, on(-8.6), mul(g, 2.2), mul(u, 2.6), mul(n, 1.8), 4, 8, 0.08); b.loft('faR.cross', m.rust, along([{ p: on(5.6, -8), x: 1.5, y: 1.3 }, { p: on(5.4, 0), x: 1.9, y: 1.7 }, { p: on(5.6, 8), x: 1.5, y: 1.3 }], g, 6), { cap: [true, true], dk: () => 0.08 });
    const C = [[6, 4.6], [16, 4.4], [26, 4.0], [36, 3.7], [42, 3.4]] as const; for (let i = 0; i < 4; i++) for (const s of [1, -1]) for (const e of [1, -1]) { const nick = i === 1 && s > 0 ? 1.4 : i === 2 && s < 0 ? 1.1 : 0, [x0, w0] = C[i], [x1, w1] = C[i + 1]; b.quad('faR.blade', m.rust, on(x0, 0, e * 1.2), on(x1, 0, e * 1.1), on(x1, s * w1, 0), on(x0, s * (w0 - nick), 0), s > 0 ? -0.05 : 0.1); }
    for (const e of [1, -1]) { b.tri('faR.blade', m.rust, on(42, -3.4, 0), on(42, 0, e * 1.1), on(47.4, -1.6, 0), 0.1); b.tri('faR.blade', m.rust, on(42, 0, e * 1.1), on(42, 3.4, 0), on(44.6, 1.0, 0), -0.04); b.tri('faR.blade', m.rust, on(42, 0, e * 1.1), on(44.6, 1.0, 0), on(47.4, -1.6, 0), 0.02); } }
  // --- THE TOMBSTONE, chained to his forearm: a grey slab with a round head, a corner gone, moss at its foot, lines of a name nobody can read, and over them her raven
  { const n = norm([1, 0.16, 0]), l: V3 = [-n[1], n[0], 0], u: V3 = [0, 0, 1], low = Math.max(h.haL[2] - 21, 1.0), c: V3 = sum([h.haL[0], h.haL[1], low], mul(n, 4.6)), S = (y: number, z: number, x = 0): V3 => sum(c, mul(l, y), mul(u, z), mul(n, x)), W = 13.4;
    const O = [[-W, 0], [-W - 0.4, 14], [-W, 30], [-10.6, 36.4], [-5.6, 40.4], [0, 41.8], [4.4, 40.8], [6.2, 37.2], [9.6, 37.0], [11.6, 33.0], [W, 28], [W + 0.4, 12], [W, 0]] as const, face = (x: number): V3[] => O.map(([y, z]) => S(y, z, x));
    const f0 = face(1.9), b0 = face(-1.9); for (let i = 0; i < O.length - 1; i++) { b.tri('faL.stone', m.slab, S(0, 16, 1.9), f0[i], f0[i + 1], 0.02 * ((i % 3) - 1)); b.tri('faL.stoneb', m.slab, S(0, 16, -1.9), b0[i], b0[i + 1], -0.08); b.quad('faL.rim', m.slab, f0[i], f0[i + 1], b0[i + 1], b0[i], 0.12); } b.quad('faL.rim', m.slab, f0[0], f0[O.length - 1], b0[O.length - 1], b0[0], -0.1); b.tri('faL.stone', m.slab, S(0, 16, 1.9), f0[O.length - 1], f0[0]); b.tri('faL.stoneb', m.slab, S(0, 16, -1.9), b0[O.length - 1], b0[0], -0.08);
    // (a frame cut in the stone; four lines of letters worn away; a raven over them; cracks from the broken corner; moss)
    const cut = (y0: number, z0: number, y1: number, z1: number, w: number): void => { const d = norm([y1 - y0, z1 - z0, 0]), a = [-d[1] * w, d[0] * w]; b.quad('faL.cut', m.pit, S(y0 + a[0], z0 + a[1], 2.05), S(y1 + a[0], z1 + a[1], 2.05), S(y1 - a[0], z1 - a[1], 2.05), S(y0 - a[0], z0 - a[1], 2.05)); };
    for (const [z, P] of [[21.4, [[-8, -3], [-1.6, 3.4], [5, 8.4]]], [17.8, [[-8.4, -5.4], [-4, 1.4], [3, 7.6]]], [14.2, [[-7, -1.4], [0.4, 6.8]]], [10.6, [[-5, 0.6], [2, 5.4]]]] as const) for (const [y0, y1] of P) cut(-y0, z, -y1, z, 0.62);
    cut(9.0, 33.6, 5.6, 27.4, 0.5); cut(5.6, 27.4, 7.0, 23.0, 0.4); cut(5.6, 27.4, 2.6, 25.4, 0.35);
    for (const [P] of [[[[-4.6, 28.6], [-1.6, 32.4], [1.6, 32.6], [3.6, 30.4], [6.4, 30.0], [3.4, 28.8], [1.4, 26.4], [-2.0, 26.6], [-6.4, 25.0]]]] as const) for (let i = 0; i < P.length; i++) { const A = P[i], C1 = P[(i + 1) % P.length]; b.tri('faL.raven', m.pit, S(-0.4, 29.2, 2.1), S(-A[0], A[1], 2.1), S(-C1[0], C1[1], 2.1)); }
    for (const [y, z, r] of [[-11, 1.4, 3.2], [-6.6, 0.8, 2.4], [8.6, 1.2, 3.0], [12.4, 4.6, 2.2], [-12.6, 6.0, 1.9]] as const) b.ball('faL.moss', m.root, S(y, z, 0.8), mul(l, r), mul(n, 1.9), mul(u, r * 0.7), 3, 7, -0.04); }
  void hu; void st;
}

// ====================================================================================================================
// HOW THEY MOVE: the lists of the old dead, their pictures and their blows (necromancer_dead.ts DEAD_MOVES, GIANT_MOVES), each in his own way: what he does with his
// hands is told from the way HE stands. They stoop and rattle as they trot after her; they strike when she strikes, each with what he has; sent off they run, leap, burst.
type CK = Partial<CPose>;
export interface CMove { n: number; loop?: boolean; hit?: number; keys: (who: Courtier) => readonly (readonly [number, CK])[] }
/** (from his rest: so far moved) */
const off = (who: Courtier, d: CK): CK => { const r = courtRest(who), o: CK = {}; for (const k of Object.keys(d) as (keyof CPose)[]) o[k] = r[k] + (d[k] as number); return o; };
/** His blow with what he has: how he winds it up, where it lands before him. */
const BLOW: Record<Courtier, { up: CK; mid: CK; hit: CK }> = {
  // (the halberd up behind his shoulder with both hands, and down)
  guard: { up: { rx: -3, ry: -9, rz: 37, raz: 0, rel: 128, lx: 3, ly: -3, lz: 36, twist: -34 }, mid: { rx: 8, ry: -7, rz: 40, raz: 0, rel: 86, lx: 9, ly: 0, lz: 36, twist: -8 }, hit: { rx: 17, ry: -4, rz: 22, raz: 6, rel: -8, lx: 13, ly: 3, lz: 20, twist: 22 } },
  // (the shin bone all the way round from her right, the fan snapped shut before her)
  lady: { up: { rx: -4, ry: -13, rz: 30, raz: -140, rel: 24, lx: 11, ly: 3, lz: 27, twist: -40 }, mid: { rx: 8, ry: -13, rz: 30, raz: -60, rel: 12, lx: 8, ly: 6, lz: 25, twist: -10 }, hit: { rx: 16, ry: -1, rz: 24, raz: 22, rel: -4, lx: 1, ly: 11, lz: 26, twist: 32 } },
  // (the cleaver straight up, straight down; the ladle flung back)
  cook: { up: { rx: -1, ry: -9, rz: 39, raz: 0, rel: 112, lx: 10, ly: 8, lz: 24, twist: -26 }, mid: { rx: 10, ry: -8, rz: 38, raz: 0, rel: 70, lx: 5, ly: 11, lz: 24, twist: -4 }, hit: { rx: 17, ry: -4, rz: 19, raz: 4, rel: -30, lx: -5, ly: 12, lz: 27, twist: 24 } },
  // (a lunge with the marotte like a fool with a sword, his other hand up behind him)
  jester: { up: { rx: -4, ry: -7, rz: 27, raz: 0, rel: 16, lx: 9, ly: 7, lz: 27, twist: -40 }, mid: { rx: 6, ry: -7, rz: 28, raz: 0, rel: 4, lx: 2, ly: 10, lz: 32, twist: -6 }, hit: { rx: 19.5, ry: -2, rz: 26, raz: 0, rel: -2, lx: -8, ly: 9, lz: 37, twist: 30 } },
  // (the spade swung up over his shoulder in both hands, flat side down)
  digger: { up: { rx: -2, ry: -7, rz: 34, raz: 0, rel: 140, lx: 3, ly: -3, lz: 29, twist: -30 }, mid: { rx: 9, ry: -6, rz: 38, raz: 0, rel: 82, lx: 6, ly: -2, lz: 30, twist: -8 }, hit: { rx: 16, ry: -4, rz: 21, raz: 4, rel: -12, lx: 6, ly: -1, lz: 21, twist: 20 } },
};
/** What he does with his hands as he trots. */
const CARRY: Record<Courtier, CK> = { guard: { rel: 34, lx: 8, ly: 8, lz: 21, lel: 10 }, lady: { rel: 40, lz: 27, lel: 70 }, cook: { rel: 56, lel: 40, lz: 23 }, jester: { rel: 60, rz: 22, lx: 10, ly: 3.4, lz: 28 }, digger: { rx: 10, ry: -7, rz: 20, raz: 0, rel: 28, lx: 3, ly: 1, lz: 17 } };
const trot = (who: Courtier): readonly (readonly [number, CK])[] => {
  const step = (f: number): CK => { const u = f / 14, foot = (q: number): [number, number] => { const v = ((q % 1) + 1) % 1; if (v < 0.34) return [9 - 19 * (v / 0.34), 0]; const k = (v - 0.34) / 0.66, e = k * k * (3 - 2 * k); return [-10 + 19 * e, Math.sin(Math.PI * k ** 0.8) * 5.4]; }, [a, az] = foot(u), [b, bz] = foot(u + 0.5), w = Math.cos(u * Math.PI * 2), z = Math.cos((2 * u - 0.34) * Math.PI * 2), c = { ...courtRest(who), ...CARRY[who] };
    return { ...CARRY[who], lfx: a, lfz: az, rfx: b, rfz: bz, lfy: c.lfy * 0.7, rfy: c.rfy * 0.7, pz: -1.6 + 1.3 * z, pitch: 15 + 1.5 * z, bend: c.bend + 4, twist: 9 * w, yaw: -5 * w, side: 2.5 * w, hp: 3 - 3 * z, jaw: 0.8 + 0.8 * (z < 0 ? 1 : 0), rz: c.rz - 1 + 0.9 * z, lz: c.lz - 1 - 0.9 * z, rx: c.rx + 1.6 * w, lx: c.lx - 1.6 * w, cx: -5 + z, cy: 1.2 * w }; };
  return Array.from({ length: 15 }, (_, f) => [f, step(f)] as const);
};
const HEAP: CK = { heap: 1, pz: -5 };
export const COURT_MOVES: Record<string, CMove> = {
  // (out of the ground in pieces: what he wears comes last, he sets it straight and looks up)
  dead_rise: { n: 24, keys: (w) => [[0, HEAP], [4, { ...HEAP, heap: 0.96 }], [14, { heap: 0.05, pz: -8, pitch: 34, bend: 32, hp: 24, jaw: 3 }], [18, { heap: 0, ...off(w, { pz: -4, pitch: 14, bend: 10, hp: 10 }), jaw: 2 }], [24, {}]] },
  dead_stand: { n: 30, loop: true, keys: (w) => [[0, {}], [15, { ...off(w, { pz: -1.0, bend: 1.5, hy: 4, hp: 1, lz: -0.9, rz: -0.7 }), ...(w === 'jester' ? { jaw: 0, ajar: 0 } : { jaw: 1 }), cx: -0.5 }], [30, {}]] },
  dead_run: { n: 14, loop: true, keys: trot },
  // (it lands in the picture in which hers does)
  dead_strike: { n: 18, hit: 8, keys: (w) => { const B = BLOW[w], r = courtRest(w); return [[0, {}], [5, { px: -3.6, pz: -1, pitch: -6, bend: -6, hp: 2, jaw: 1, ...B.up, lfx: r.lfx + 1, rfx: -7, cx: 1 }], [6.4, { px: -4, pz: -1.2, pitch: -7, bend: -7, hp: 2, jaw: 1, ...B.up, lfx: r.lfx + 3, lfz: 2.6, rfx: -7, cx: 1 }], [7.2, { px: 3, pz: -1, pitch: 6, bend: 4, jaw: 2, ...B.mid, lfx: 12, lfz: 2, rfx: -6, cx: -4 }], [8, { px: 10, pz: -4, pitch: 22, bend: 20, hp: -6, jaw: 3, ...B.hit, lfx: 17, rfx: -3, rfz: 1.4, cx: -6 }], [10, { px: 11, pz: -4.6, pitch: 23, bend: 21, hp: -6, jaw: 3, ...B.hit, lfx: 17, rfx: -3, rfz: 1.4, cx: 1 }], [18, {}]]; } },
  // (THE GRAVEDIGGER'S OWN: as another of hers comes up out of the ground he digs him out: the spade in under his boot, back on it, up with the earth and over his shoulder)
  dead_dig: { n: 24, loop: true, keys: () => { const at = (rx: number, rz: number, el: number, m: CK = {}): CK => { const c = Math.cos(el * D), s1 = Math.sin(el * D), g = 15.6; return { rx, ry: -4.4, rz, raz: 0, rel: el, laz: 0, lel: el, lx: rx - g * c, ly: -1.6, lz: rz - g * s1, ...m }; };
    return [[0, at(9, 22, -52, { pitch: 10, bend: 14, hp: 8 })], [3, at(9, 27, -64, { pz: 0.6, pitch: 4, bend: 8, hp: 10, lfx: 7, lfz: 7 })], [5, at(12, 15.6, -58, { pz: -3.6, pitch: 24, bend: 22, hp: 2, lfx: 11, lfz: 3.4, jaw: 2 })], [8, at(12.6, 13.6, -34, { pz: -5, pitch: 18, bend: 20, hp: 4, lfx: 8, jaw: 1, dig: 0.1 })], [11, at(13.5, 21, 4, { pz: -2.6, pitch: 12, bend: 14, hp: 0, lfx: 8, dig: 0.4 })],
      [13.9, { ...at(8, 32, 62, { pz: 0.4, pitch: -4, bend: 0, hp: -8, twist: -18, lfx: 8, jaw: 2, dig: 0.5 }), lx: 6, lz: 21 }], [14, { ...at(7.6, 32.6, 64, { pz: 0.4, pitch: -4, bend: 0, hp: -8, twist: -18, lfx: 8, jaw: 2, dig: 0.52 }), lx: 6, lz: 21 }], [17, { ...at(3, 34, 116, { pitch: -6, bend: -2, hp: -6, twist: -28, lfx: 7, jaw: 2, dig: 0.74 }), lx: 5, ly: -4, lz: 27 }], [21, at(8, 25, -10, { pitch: 6, bend: 10, hp: 4, lfx: 4, dig: 0.96 })], [24, at(9, 22, -52, { pitch: 10, bend: 14, hp: 8 })]]; } },
  // (he throws himself at the spot: a crouch, and off the floor head first)
  dead_leap: { n: 12, hit: 11, keys: () => [[0, {}], [3, { pz: -7, pitch: 30, bend: 24, hp: -14, lx: -4, lz: 15, rx: -5, rz: 15, jaw: 2 }], [5, { px: 6, pz: 8, pitch: 42, bend: 10, lfx: -6, lfz: 2, rfx: -11, rfz: 3, lx: 18, lz: 36, rx: 20, rz: 38, hp: -20, jaw: 3, cx: -5 }], [8, { px: 11, pz: 17, pitch: 70, bend: 6, lfx: -13, lfz: 26, rfx: -17, rfz: 28, lx: 24, lz: 32, rx: 25, rz: 34, hp: -28, jaw: 3, cx: -7 }], [11, { px: 13, pz: 1, pitch: 96, bend: 6, lfx: -12, lfz: 27, rfx: -16, rfz: 31, lx: 22, lz: 8, rx: 23, rz: 8, hp: -20, jaw: 3, cx: -7 }], [12, { px: 13, pz: -1, pitch: 98, bend: 6, lfx: -12, lfz: 27, rfx: -16, rfz: 31, lx: 22, lz: 7, rx: 23, rz: 7, hp: -20, jaw: 3 }]] },
  dead_burst: { n: 12, keys: () => [[0, { heap: 0.3, fling: 0.25, pz: -4 }], [3, { heap: 1, fling: 0.75, pz: -5 }], [11, { heap: 1, fling: 1, pz: -5 }]] },
  dead_crumble: { n: 12, keys: (w) => [[0, {}], [3, { ...off(w, { pz: -3, pitch: 12, bend: 8, hp: 18 }), heap: 0.08, jaw: 3 }], [8, { ...HEAP, heap: 0.9 }], [12, HEAP]] },
};
/** The champion's: slow, and what he swings takes him with it. */
export const CHAMP_MOVES: Record<string, { n: number; loop?: boolean; hit?: number; keys: readonly (readonly [number, CK])[] }> = {
  giant_stand: { n: 40, loop: true, keys: [[0, {}], [20, { pz: -1.4, bend: 10.5, rz: 23.8, lz: 29.8, hy: -5 }], [40, {}]] },
  giant_run: { n: 28, loop: true, keys: Array.from({ length: 29 }, (_, f) => { const u = f / 28, foot = (q: number): [number, number] => { const v = ((q % 1) + 1) % 1; if (v < 0.56) return [15 - 30 * (v / 0.56), 0]; const k = (v - 0.56) / 0.44, e = k * k * (3 - 2 * k); return [-15 + 30 * e, Math.sin(Math.PI * k) * 6]; }, [a, az] = foot(u), [b, bz] = foot(u + 0.5), w = Math.cos(u * Math.PI * 2), z = Math.cos((2 * u - 0.56) * Math.PI * 2); return [f, { lfx: a, lfz: az, rfx: b, rfz: bz, pz: -2.4 + 1.5 * z, pitch: 9, bend: 11, twist: 7 * w, yaw: -4 * w, side: 3 * w, rz: 25 + 1.2 * z, lz: 31 - z, cx: -5 + z, cy: 1.4 * w }] as const; }) },
  // (the stone set before him, the sword right back behind his shoulder; then all the way across, and his weight after it; it lands when hers does)
  giant_strike: { n: 28, hit: 8, keys: [[0, {}], [5, { px: -5, pz: -1.5, pitch: -3, bend: -2, twist: -46, yaw: -10, rx: -10, ry: -18, rz: 45, raz: -150, rel: 30, lx: 15, ly: 9, lz: 32, rfx: -11, lfx: 7 }], [6.2, { px: -6, pz: -2, pitch: -4, bend: -3, twist: -50, yaw: -12, rx: -11, ry: -17, rz: 46, raz: -154, rel: 32, lx: 15, ly: 9, lz: 32, rfx: -11, lfx: 9, lfz: 3 }], [7.2, { px: 4, pz: -2.5, pitch: 8, bend: 6, twist: -16, yaw: -4, rx: 9, ry: -24, rz: 38, raz: -58, rel: 8, lx: 11, ly: 13, lz: 31, rfx: -10, lfx: 18, lfz: 3 }],
    [8, { px: 13, pz: -6, pitch: 18, bend: 16, twist: 24, yaw: 8, rx: 26, ry: -8, rz: 25, raz: 8, rel: -8, lx: 5, ly: 17, lz: 30, rfx: -7, rfz: 2, lfx: 24 }], [10, { px: 15, pz: -7, pitch: 20, bend: 18, twist: 38, yaw: 14, rx: 24, ry: 8, rz: 22, raz: 58, rel: -4, lx: 3, ly: 18, lz: 30, rfx: -6, rfz: 2, lfx: 24 }], [15, { px: 12, pz: -5, pitch: 16, bend: 15, twist: 32, yaw: 10, rx: 21, ry: 8, rz: 22, raz: 66, rel: -6, lx: 5, ly: 17, lz: 30, rfx: -6, lfx: 24 }], [28, {}]] },
  giant_rise: { n: 30, keys: [[0, { heap: 1, pz: -8 }], [4, { heap: 0.97, pz: -8 }], [18, { heap: 0.05, pz: -12, pitch: 38, bend: 30, hp: 26 }], [23, { heap: 0, pz: -6, pitch: 20, bend: 18, hp: 12 }], [30, {}]] },
};
const CFIELDS = Object.keys(CREST) as (keyof CPose)[];
function between(keys: readonly (readonly [number, CK])[], rest: CPose, f: number, n: number, loop?: boolean, hit?: number): CPose {
  const last = keys[keys.length - 1][0], x = loop ? ((f % n) + n) % n : Math.min(last, f), out = {} as CPose;
  let i = 0; while (i < keys.length - 2 && x >= keys[i + 1][0]) i++;
  const [ta, a] = keys[i], [tb, c] = keys[i + 1], u = (x - ta) / (tb - ta), k = hit !== undefined && tb === hit ? u : loop && keys.length > 8 ? u : u * u * (3 - 2 * u);
  for (const q of CFIELDS) { const v = a[q] ?? rest[q], w = c[q] ?? rest[q]; out[q] = v + (w - v) * k; }
  return out;
}
export const courtPose = (who: Courtier, name: string, f: number): CPose => { const m = COURT_MOVES[name]; return between(m.keys(who), courtRest(who), f, m.n, m.loop, m.hit); };
export const champPose = (name: string, f: number): CPose => { const m = CHAMP_MOVES[name]; return between(m.keys, CHAMP_REST, f, m.n, m.loop, m.hit); };

export interface CPainted { px: Px; drawn: Drawn7; bones: CBones; at: (p: V3) => readonly [number, number] }
/** ONE OF HER COURT at a pose, painted from one of eight sides. */
export function paintCourt(who: Courtier, p: CPose, side: WuSide, c: Canvas = CCANVAS, rim: string | null = WU_RIM, seed = 1 + COURT.indexOf(who) * 23, small = false): CPainted {
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]), b = new Solid7(), m = courtStuffs(b), h = courtBones(p, SELF[who]), B = new Body(b, m, h, p, SELF[who].thick * (small ? 1.2 : 1), small);
  bones(B, { bootL: who === 'digger' }); WHO[who](B); skull(B, st, who);
  const go = scattered(b, p, seed), k = small ? SMALL : 1;
  if (small) { for (const t of b.tris) (t as { p: unknown }).p = t.p.map((v) => mul(v, k)); b.dots.forEach((d) => { d.p = mul(d.p, k); }); b.glows.forEach((g) => { g.a = mul(g.a, k); g.b = mul(g.b, k); }); }
  laid(B, st, (g, v) => mul(go(g, v), k));
  const drawn = paint7(b, st, [], c.w, c.h, rim);
  return { px: drawn.px, drawn, bones: h, at: (v) => st.at(v) as readonly [number, number] };
}
const LETTER = { A: ['bone', 5], B: ['bone', 4], C: ['bone', 3], D: ['bone', 2], F: ['bone', 1], K: ['ink', 0], T: ['bone', 5], E: ['light', 4], g: ['light', 0], 1: ['wig', 1], 2: ['wig', 2], 3: ['wig', 3], 4: ['wig', 4], 5: ['wig', 5], 6: ['wig', 6] } as const;
function laid(B: Body, st: Stage, go: (g: string, v: V3) => V3): void {
  const { b, m } = B, k = B.small ? SMALL : 1;
  for (const s of B.stamps) {
    const at = go(s.group, s.p), [x, y] = st.at(at), X = Math.floor(x) - s.mid, Y = Math.floor(y) - s.row, z = st.near(at);
    s.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const q = LETTER[row[i] as keyof typeof LETTER]; if (!q) continue; const dx = (i - s.mid) / (6.6 * k), dy = (j - s.row) / (9 * k); b.skins.push({ x: X + i, y: Y + j, z: z + s.bulge * k * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)), n: st.eye, p: at, name: s.name, m: m[q[0]], tone: q[1] }); } });
  }
}
/** HER CHAMPION at a pose, painted. */
export function paintChampion(p: CPose, side: WuSide, c: Canvas = CHAMP_CANVAS, rim: string | null = WU_RIM, seed = 9): CPainted {
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]), b = new Solid7(), m = courtStuffs(b), h = courtBones(p, CHAMP_SELF, CHAMP);
  champion(b, m, h, p, st);
  scattered(b, p, seed);
  const drawn = paint7(b, st, [], c.w, c.h, rim);
  return { px: drawn.px, drawn, bones: h, at: (v) => st.at(v) as readonly [number, number] };
}
