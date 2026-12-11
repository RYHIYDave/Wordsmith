// THE ASSASSIN, SCULPTED (heroes6, 10 Dec 2026). A MOCK-UP; NOTHING OF THE GAME IMPORTS IT.
//
// His pick of the ten rough sketches (docs/mockups/heroes6_sketches on design/heroes6): “01 Porcelain Mask (Recommended)”: a
// lean killer bent low, in plum and night blue, a cape cut into long strips, a white mask with one cyan slit, two knives held
// point down. His weapon rule, 10 Dec 2026: “Obv I want scythes, daggers and cannons for the three new classes”: the Assassin
// fights with DAGGERS. And his word on the rough idle drawn from the sketch, 10 Dec 2026: “There is a standard of art that we
// have developed.  These sketches need to be drawn up to our standard before they get anything else.  In fact, give me 10 more
// as variations of the sprite I picked, at our level of art.”
//
// SO HE IS SCULPTED AS THE BRAWLER, THE WARLOCK AND THE TINKERER ARE (dev/sculpt.ts): a body of flesh on the heroes' bones
// (art/skeleton.ts), his clothes laid over it, each stuff inked off from the next, lit from the upper left in the style's
// tones, the friend's crisp cyan edge round him. On his own bones, so he can be given moves and skins later; what of him hangs
// loose (the strips of his cape, his tails, his scarf, his sash) hangs from where it is fixed to him and swings by CAPE_SWING,
// as the Brawler's coat tails swing by COAT_SWING.
//
// TEN LOOKS (ASSASSIN_LOOKS), each keeping what was picked (the porcelain mask, the hooded lean silhouette, the daggers) and
// varying the mask's face and cracks, the hood or hair, the cape, coat or wraps, the colours, the daggers' shapes and how they
// are held or sheathed, and the build within a nimble one (the rulebook's Heroes 1: the ranger lithe and graceful). What
// glows on him is cyan, the friend's: the mask's slit, its mended cracks, his daggers' edges. Nothing pink, nothing gold glows.

import type { Ramp } from '../art/kit';
import { CYAN } from '../art/kit';
import { FRIEND_RIM } from '../art/hero3_knight';
import { HEAD_B } from '../art/moves3';
import { CANVAS3 } from '../art/skin';
import type { GameView } from '../art/skin';
import { add, buildOf, cross, lerp3, mul, norm, solve, standing, sub } from '../art/skeleton';
import type { Bones, Build, Posed, Shape, V3 } from '../art/skeleton';
import { Sculpt, draw, onBall, onCone } from './sculpt';
import type { Cone, Drawn, Ell, Hit, Tri } from './sculpt';
import { farSide, limbFrame, manBody, manHead, onHead, shadeOf, tailorFor } from './sculpt_classes';
import type { Who } from './sculpt_classes';
import { womanBody, womanHead } from './sculpt_tinkerer';

// ---------------------------------------------------------------------------------------------
// Colours (none of them glows but the cyan)

/** The porcelain of the mask: white, its shadow cool, going to the style's indigo. */
export const PORCELAIN: Ramp = ['#2e2c4a', '#6a6884', '#b4b2c6', '#e6e2e0', '#fffcf4'];
/** An old mask, its glaze gone the colour of bone. */
export const OLD_PORCELAIN: Ramp = ['#34283a', '#6e5e6a', '#ab9e9e', '#dcd2c4', '#f6efe0'];
/** Plum cloth: the hood, the tunic. */
export const PLUM5: Ramp = ['#1a0a22', '#341640', '#552a62', '#7a4486', '#a466a8'];
/** Night blue cloth: the cape's strips, the sleeves, the trousers. */
export const NIGHT: Ramp = ['#0a0e22', '#18224a', '#283a70', '#3c5498', '#5a76c0'];
/** Ash grey cloth. */
export const ASH: Ramp = ['#121218', '#24242e', '#3c3c4a', '#5c5c6c', '#828294'];
/** Near-black cloth, a cold black. */
export const SABLE: Ramp = ['#07070e', '#10101c', '#1c1c2e', '#2c2c44', '#42425e'];
/** Charcoal: a warm dark grey, lighter than black, to read against a dark floor. */
export const CHARCOAL: Ramp = ['#0e0d16', '#1e1c2a', '#33303f', '#4e4a5c', '#706a80'];
/** Oxblood. */
export const OXBLOOD: Ramp = ['#16040a', '#300a14', '#521420', '#782430', '#9c3a40'];
/** Deep violet. */
export const VIOLET: Ramp = ['#0e0820', '#1c1240', '#2e1e64', '#46308c', '#6448b4'];
/** Dusk lilac grey: a moth's. */
export const LILAC: Ramp = ['#1e1a2a', '#3a3448', '#5e566e', '#8a8098', '#b4aac0'];
/** Moss: a dark, dull green (no glow in it). */
export const MOSS: Ramp = ['#080e0c', '#121e18', '#20302a', '#344a3e', '#4e6656'];
/** Bone-white cloth, undyed linen: wraps and bindings. */
export const LINEN: Ramp = ['#2a2630', '#4e4852', '#837a7e', '#b8ada6', '#e0d6c8'];
/** Dark leather: gloves, belts, sheaths, soft boots. */
export const LEATHER: Ramp = ['#0c070c', '#1c1018', '#30202a', '#4a3436', '#6a4c48'];
/** Warm brown leather. */
export const TAN: Ramp = ['#180c0c', '#301a16', '#52301e', '#7a4c2c', '#a06c3e'];
/** Steel: the blades, cold and blue. */
export const BLADE: Ramp = ['#1a1a36', '#34346a', '#6866a4', '#aeacdc', '#eceaff'];
/** Blackened steel. */
export const BLACKSTEEL: Ramp = ['#0c0c16', '#1a1a2c', '#2e2e48', '#4c4c6c', '#727294'];
/** Silver: a fitting, a ring. */
export const SILVER: Ramp = ['#26243a', '#4a4862', '#8684a0', '#c4c2d8', '#f2f0ff'];
/** Dark hair. */
export const HAIR_DARK: Ramp = ['#06040c', '#100c18', '#1c1628', '#2c243c', '#423854'];
/** Ash-white hair. */
export const HAIR_ASH: Ramp = ['#26242e', '#4a4652', '#7e7884', '#b2aab0', '#dcd4d4'];
/** Skin, pale (seen at a throat, a wrist). */
export const SKIN_P: Ramp = ['#3a2034', '#704456', '#ae7a7e', '#dcae9e', '#f8d8c4'];

// ---------------------------------------------------------------------------------------------
// What swings, as he moves (set by what draws him moving; nothing while he stands still)

/**
 * HIS CAPE'S STRIPS, HIS TAILS, HIS SCARF AND HIS SASH TRAIL HIM (the rulebook's Movement 4, “Loose things follow”): how far,
 * and which way, the foot of a strip 24 long is carried from where it would hang (a shorter one, less). Nothing while he stands.
 */
/** How far a wrist bends, either way, to point what the hand holds (degrees). */
export const WRIST_MOST = 55;

export const CAPE_SWING: { v: V3; flutter: number } = { v: [0, 0, 0], flutter: 0 };

/**
 * HIS BLADES AS HE MOVES (set by what draws him moving, dev/assassin_moves.ts; nothing while he stands as drawn): each hand's
 * blade way in place of the pose's own ([forward, left, up] of his upper back; null: the pose's), and each forearm rolled about
 * itself (degrees): the blade turns only as the wrist and forearm turn it (the rulebook's Movement 10), never loose in the fist.
 */
export const BLADE_TURN: { way: [V3 | null, V3 | null]; roll: [number, number]; toss: [Toss | null, Toss | null]; glint: number } = {
  way: [null, null],
  roll: [0, 0],
  toss: [null, null],
  glint: 0,
};
/**
 * A DAGGER FLIPPED UP OUT OF THE HAND AND CAUGHT AGAIN (his habit, dev/assassin_moves.ts): while `open` the hand is open under it
 * and the dagger is in the air `up` above where it sits in the fist, turned end over end `spin` degrees (about the line across
 * the back of the hand, square to the blade and the forearm); a whole turn and back in the fist, it is just as it was held.
 */
export interface Toss {
  up: number;
  spin: number;
  open: boolean;
}
/** `v` turned `deg` degrees about the line `k` (of length 1). */
const turnAbout = (v: V3, k: V3, deg: number): V3 => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const sn = Math.sin(a);
  const kv = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  return add(mul(v, c), add(mul(cross(k, v), sn), mul(k, kv * (1 - c))));
};

// ---------------------------------------------------------------------------------------------
// The looks

export type MaskFace =
  /** one long slit across the eyes, cyan (the one he picked) */
  | 'slit'
  /** two eye holes, a cyan point deep in each */
  | 'eyes'
  /** two slanted slits, a fox-like cut, cyan */
  | 'slant'
  /** one eye hole only, on the left, cyan; the right side blank */
  | 'one'
  /** crescent eyes and a thin carved smile */
  | 'smile'
  /** two eye holes and painted tear lines running down */
  | 'weep'
  /** a blank mask, two pinpricks of cyan for eyes */
  | 'pins';
export type Cracks = 'none' | 'mended' | 'split' | 'chipped' | 'tear';
export type Hood = 'close' | 'deep' | 'peaked' | 'cowl' | 'down';
export type Cape = 'strips' | 'tails' | 'scarf' | 'mantle' | 'wings' | 'veil' | 'none';
export type BladeKind = 'straight' | 'leaf' | 'curved' | 'stiletto' | 'broad' | 'hook';
/** How a hand holds its dagger: point down below the little finger (reverse), point out past the thumb (forward), on a sheathed hilt, or empty. */
export type Grip = 'reverse' | 'forward' | 'hilt' | 'open';
export type Pose = 'low' | 'guard' | 'crossed' | 'poised' | 'draw' | 'coiled' | 'reach' | 'wide' | 'lunge' | 'spread';
export type Sheaths = 'none' | 'thighs' | 'back' | 'chest' | 'hips';

export interface AssassinLook {
  id: string;
  name: string;
  line: string;
  /** His height, his head (a share of the heroes' big head), the shape of him, how lean (manBody's bulk); a woman's body. */
  tall: number;
  head: number;
  shape: Shape;
  bulk: number;
  woman?: boolean;
  /** The mask: its face, its cracks, its glaze; painted marks on it (dark, never glowing) and their colour. */
  face: MaskFace;
  cracks: Cracks;
  glaze: Ramp;
  /** A half mask: over the brow and eyes only, the lower face wrapped in `wrapRamp`. */
  half?: boolean;
  paint?: 'brow' | 'stripe' | 'moon' | 'none';
  /** The hood, and its cloth; hair if it shows. */
  hood: Hood;
  hoodRamp: Ramp;
  hair?: Ramp;
  /** The tunic, its trim, the sleeves, the trousers, the boots. */
  tunic: Ramp;
  trim?: Ramp;
  sleeves: Ramp;
  trousers: Ramp;
  boots: Ramp;
  /** How long the tunic's skirt hangs below the belt (0 none), and its front open this wide. */
  skirt: number;
  /** The cape, its cloth, how many strips, how long. */
  cape: Cape;
  capeRamp: Ramp;
  strips: number;
  capeLen: number;
  /** Bindings: on the forearms, on the shins, their linen. */
  wrapArms: boolean;
  wrapShins: boolean;
  wrapRamp: Ramp;
  /** The belt: a sash with tails, a belt, crossed straps. */
  belt: 'sash' | 'belt' | 'straps';
  beltRamp: Ramp;
  /** The daggers: the blade's shape, how long, the steel, the hilt; how each hand holds; where more are sheathed. */
  blade: BladeKind;
  bladeLen: number;
  steel: Ramp;
  hilt: Ramp;
  gripL: Grip;
  gripR: Grip;
  sheaths: Sheaths;
  /** The sheaths' leather (dark leather if not given). */
  sheathRamp?: Ramp;
  /** His gloves' leather (dark leather if not given). */
  gloveRamp?: Ramp;
  pose: Pose;
}

/** HIS BUILD, AS PICKED: lean and long-limbed, the ranger's, a little taller in the leg; his head the heroes' big head. */
const LEAN: Shape = { shoulders: 1.02, chest: 0.94, waist: 0.8, hips: 0.88, legs: 1.05, trunk: 0.98, limbs: 0.86, depth: 0.96, pad: 0.9 };

export const ASSASSIN_LOOKS: AssassinLook[] = [
  {
    id: '01', name: 'Porcelain Mask', line: 'As picked: plum and night blue, a close hood, the white mask with one cyan slit, a cape of long strips, two daggers held point down.',
    tall: 57, head: 1.12, shape: LEAN, bulk: 0.84,
    face: 'slit', cracks: 'none', glaze: PORCELAIN, paint: 'none',
    hood: 'close', hoodRamp: PLUM5, tunic: PLUM5, trim: NIGHT, sleeves: NIGHT, trousers: NIGHT, boots: LEATHER, skirt: 8,
    cape: 'strips', capeRamp: NIGHT, strips: 5, capeLen: 24,
    wrapArms: true, wrapShins: false, wrapRamp: LINEN, belt: 'sash', beltRamp: ASH,
    blade: 'straight', bladeLen: 9, steel: BLADE, hilt: LEATHER, gripL: 'reverse', gripR: 'reverse', sheaths: 'none', pose: 'low',
  },
  {
    id: '02', name: 'Mended Mask', line: 'The mask broken once and mended with cyan light; ash grey and plum, a peaked hood, a leaf blade held out at the foe.',
    tall: 57, head: 1.12, shape: LEAN, bulk: 0.84,
    face: 'eyes', cracks: 'mended', glaze: PORCELAIN, paint: 'none',
    hood: 'peaked', hoodRamp: ASH, tunic: ASH, trim: PLUM5, sleeves: PLUM5, trousers: CHARCOAL, boots: TAN, skirt: 9,
    cape: 'strips', capeRamp: PLUM5, strips: 4, capeLen: 18,
    wrapArms: false, wrapShins: true, wrapRamp: LINEN, belt: 'belt', beltRamp: TAN,
    blade: 'leaf', bladeLen: 9, steel: BLADE, hilt: TAN, gripL: 'forward', gripR: 'reverse', sheaths: 'thighs', pose: 'poised',
  },
  {
    id: '03', name: 'The Weeping Mask', line: 'Tears painted down the porcelain; oxblood and charcoal, a long scarf trailing for a cape, curved daggers crossed before him.',
    tall: 57, head: 1.12, shape: { ...LEAN, shoulders: 0.98 }, bulk: 0.82,
    face: 'weep', cracks: 'tear', glaze: PORCELAIN, paint: 'none',
    hood: 'close', hoodRamp: CHARCOAL, tunic: OXBLOOD, trim: CHARCOAL, sleeves: CHARCOAL, trousers: CHARCOAL, boots: LEATHER, skirt: 7,
    cape: 'scarf', capeRamp: OXBLOOD, strips: 2, capeLen: 24,
    wrapArms: false, wrapShins: false, wrapRamp: LINEN, belt: 'straps', beltRamp: LEATHER,
    blade: 'curved', bladeLen: 9.5, steel: BLADE, hilt: CHARCOAL, gripL: 'reverse', gripR: 'reverse', sheaths: 'none', pose: 'crossed',
  },
  {
    id: '04', name: 'The Grin', line: 'A mask carved with a thin smile and crescent eyes; midnight blue and silver; side-on, one stiletto up by his face, one low.',
    tall: 58, head: 1.1, shape: { ...LEAN, legs: 1.08, waist: 0.78 }, bulk: 0.8,
    face: 'smile', cracks: 'none', glaze: PORCELAIN, paint: 'none',
    hood: 'deep', hoodRamp: NIGHT, tunic: NIGHT, trim: SILVER, sleeves: NIGHT, trousers: CHARCOAL, boots: SABLE, skirt: 10,
    cape: 'strips', capeRamp: CHARCOAL, strips: 6, capeLen: 27,
    wrapArms: false, wrapShins: false, wrapRamp: LINEN, belt: 'belt', beltRamp: SABLE,
    blade: 'stiletto', bladeLen: 11, steel: SILVER, hilt: SABLE, gripL: 'reverse', gripR: 'forward', sheaths: 'hips', pose: 'guard',
  },
  {
    id: '05', name: 'Half Mask', line: 'The hood down, a knot of dark hair, porcelain over the eyes and a wrap over the mouth; bound arms and shins; an empty hand reaching out, a blade at his chest, two more crossed on his back.',
    tall: 56, head: 1.14, shape: { ...LEAN, shoulders: 1.06, chest: 0.98 }, bulk: 0.88,
    face: 'eyes', cracks: 'chipped', glaze: OLD_PORCELAIN, half: true, paint: 'none',
    hood: 'down', hoodRamp: MOSS, hair: HAIR_DARK, tunic: MOSS, sleeves: MOSS, trousers: TAN, boots: LEATHER, skirt: 7,
    cape: 'none', capeRamp: MOSS, strips: 0, capeLen: 0,
    wrapArms: true, wrapShins: true, wrapRamp: LINEN, belt: 'sash', beltRamp: LINEN,
    blade: 'straight', bladeLen: 8.5, steel: BLADE, hilt: TAN, gripL: 'open', gripR: 'reverse', sheaths: 'back', pose: 'reach',
  },
  {
    id: '06', name: 'The Veiled', line: 'A slim woman crouched to spring; a veil of strips falling from her cowl; one cyan tear under the eye; two slender curved blades.',
    tall: 55, head: 1.16, shape: { shoulders: 0.92, chest: 0.94, waist: 0.8, hips: 1.04, legs: 1.06, limbs: 0.86 }, bulk: 0.76, woman: true,
    face: 'one', cracks: 'tear', glaze: PORCELAIN, paint: 'none',
    hood: 'cowl', hoodRamp: VIOLET, tunic: PLUM5, trim: VIOLET, sleeves: VIOLET, trousers: PLUM5, boots: LEATHER, skirt: 12,
    cape: 'veil', capeRamp: VIOLET, strips: 7, capeLen: 20,
    wrapArms: true, wrapShins: false, wrapRamp: LINEN, belt: 'sash', beltRamp: LINEN,
    blade: 'curved', bladeLen: 8.5, steel: BLADE, hilt: VIOLET, gripL: 'forward', gripR: 'reverse', sheaths: 'none', pose: 'coiled',
  },
  {
    id: '07', name: 'The Long Coat', line: 'Taller, in a long split coat lined in oxblood, a high collar; one cyan eye cut in the mask; knives across his chest, a hand on one.',
    tall: 59, head: 1.08, shape: { ...LEAN, legs: 1.08, shoulders: 1.04 }, bulk: 0.84,
    face: 'one', cracks: 'none', glaze: PORCELAIN, paint: 'brow',
    hood: 'close', hoodRamp: CHARCOAL, tunic: OXBLOOD, trim: OXBLOOD, sleeves: CHARCOAL, trousers: NIGHT, boots: LEATHER, skirt: 0,
    cape: 'tails', capeRamp: CHARCOAL, strips: 0, capeLen: 26,
    wrapArms: false, wrapShins: false, wrapRamp: LINEN, belt: 'belt', beltRamp: LEATHER,
    blade: 'straight', bladeLen: 9, steel: BLADE, hilt: OXBLOOD, gripL: 'hilt', gripR: 'reverse', sheaths: 'chest', pose: 'draw',
  },
  {
    id: '08', name: 'Ashen Mantle', line: 'Broader through the shoulder, a mantle of layered bone-white cloth, an old mask split and cracked; set wide, broad parrying daggers.',
    tall: 57, head: 1.1, shape: { ...LEAN, shoulders: 1.12, chest: 1.0, limbs: 0.94 }, bulk: 0.94,
    face: 'slit', cracks: 'split', glaze: OLD_PORCELAIN, paint: 'none',
    hood: 'deep', hoodRamp: ASH, tunic: CHARCOAL, trim: LINEN, sleeves: ASH, trousers: CHARCOAL, boots: LEATHER, skirt: 8,
    cape: 'mantle', capeRamp: LINEN, strips: 0, capeLen: 0,
    wrapArms: true, wrapShins: true, wrapRamp: LINEN, belt: 'straps', beltRamp: LEATHER,
    blade: 'broad', bladeLen: 9, steel: BLACKSTEEL, hilt: LINEN, gripL: 'reverse', gripR: 'reverse', sheaths: 'thighs', pose: 'wide',
  },
  {
    id: '09', name: 'The Crescent', line: 'A peaked cowl; a crescent moon on the mask’s brow over two slanted cyan cuts; night blue and violet; lunging with hooked blades.',
    tall: 57, head: 1.12, shape: LEAN, bulk: 0.82,
    face: 'slant', cracks: 'none', glaze: PORCELAIN, paint: 'moon',
    hood: 'peaked', hoodRamp: VIOLET, tunic: NIGHT, trim: VIOLET, sleeves: NIGHT, trousers: VIOLET, boots: LEATHER, skirt: 9,
    cape: 'strips', capeRamp: VIOLET, strips: 5, capeLen: 22,
    wrapArms: false, wrapShins: true, wrapRamp: LINEN, belt: 'sash', beltRamp: VIOLET,
    blade: 'hook', bladeLen: 8, steel: BLADE, hilt: SABLE, gripL: 'reverse', gripR: 'reverse', sheaths: 'none', pose: 'lunge',
  },
  {
    id: '10', name: 'Moth Wing', line: 'Dusk lilac and dark plum; a cape split in two broad wings of strips; a blank mask with a dark stripe and two pinpricks of cyan for eyes; arms flung out, blades down.',
    tall: 57, head: 1.12, shape: { ...LEAN, waist: 0.82 }, bulk: 0.82,
    face: 'pins', cracks: 'none', glaze: PORCELAIN, paint: 'stripe',
    hood: 'close', hoodRamp: LILAC, tunic: PLUM5, trim: LILAC, sleeves: LILAC, trousers: PLUM5, boots: LEATHER, skirt: 7,
    cape: 'wings', capeRamp: LILAC, strips: 8, capeLen: 23,
    wrapArms: true, wrapShins: false, wrapRamp: LINEN, belt: 'belt', beltRamp: LEATHER,
    blade: 'straight', bladeLen: 9, steel: BLADE, hilt: PLUM5, gripL: 'reverse', gripR: 'reverse', sheaths: 'none', pose: 'spread',
  },
];

// ---------------------------------------------------------------------------------------------
// THE GRIN IN GREEN (10 Dec 2026). His answer to the ten: “I like the grin, but can he be more greenscale?” So 04 The Grin,
// his clothes moved into greens: dark and cool, leaning to blue rather than to yellow (the poison's green is a bright one,
// in numbers and drips; and no goblin's olive), each green a step apart from the next so the parts still read; the mask
// stays white porcelain with its grin and cyan crescent eyes, the blades and fittings silver, nothing green glows.

/** Bottle green: deep, cool forest green, the main cloth. */
export const BOTTLE: Ramp = ['#030c0a', '#0a2119', '#11392a', '#1c5440', '#2c7558'];
/** Black-green: near black with green in it, for what sits in shadow (trousers, boots, a hilt). */
export const BLACKGREEN: Ramp = ['#040807', '#0a1511', '#13231c', '#1f352b', '#304c3f'];
/** Pine: dark green, between the black-green and the moss: legs and a cape that must still show their folds on a dark floor. */
export const PINE: Ramp = ['#060b09', '#0f1813', '#1a2820', '#2a3c31', '#3e5547'];
/** Moss grey-green: dull and grey, a step lighter and greyer than the bottle green, to set the cape apart. */
export const MOSSGREY: Ramp = ['#0a0f0d', '#17211c', '#27352e', '#3b4c42', '#55685b'];
/** Sage: a dusty pale grey-green. */
export const SAGE: Ramp = ['#121a16', '#26342d', '#40534a', '#61766a', '#8a9e8f'];
/** Jade: a cool, stony green, a step lighter and greyer than the bottle green (dull, never bright: nothing of the friend's cyan in it). */
export const JADE: Ramp = ['#08140f', '#143229', '#225242', '#33735c', '#4f977c'];
/** Spruce: a dark teal-leaning green, a pine's. */
export const SPRUCE: Ramp = ['#030d0e', '#0a2023', '#12363a', '#1d4f52', '#2d6c6c'];
/** Ivy: a richer, darker leaf green with a little blue in it. */
export const IVY: Ramp = ['#040e08', '#0b2214', '#143b22', '#225634', '#33744a'];
/** Black-green leather: belts, boots and sheaths gone almost black, green in the shine. */
export const GREENLEATHER: Ramp = ['#050807', '#0c1310', '#16211b', '#24332a', '#36493c'];

const GRIN = (): AssassinLook => ASSASSIN_LOOKS.find((l) => l.id === '04') as AssassinLook;

/** THE GRIN IN FOUR GREENS: A the main pick, B, C and D the others he may choose between. */
export const GRIN_GREEN: AssassinLook[] = [
  {
    ...GRIN(), id: '04A', name: 'Bottle Green (our pick)',
    line: 'Deep bottle green hood, tunic and sleeves; grey moss cape of strips and trousers; black-green boots, belt and gloves; silver trim and stilettos.',
    hoodRamp: BOTTLE, tunic: BOTTLE, trim: SILVER, sleeves: BOTTLE, trousers: MOSSGREY, boots: GREENLEATHER,
    capeRamp: MOSSGREY, beltRamp: GREENLEATHER, hilt: BLACKGREEN, sheathRamp: GREENLEATHER, gloveRamp: GREENLEATHER,
  },
  {
    ...GRIN(), id: '04B', name: 'Moss and Sage',
    line: 'A dusty sage hood over a moss grey tunic and sleeves; dark pine cape and trousers; black-green boots, belt and gloves; quieter, greyer; silver trim and stilettos.',
    hoodRamp: SAGE, tunic: MOSSGREY, trim: SILVER, sleeves: MOSSGREY, trousers: PINE, boots: GREENLEATHER,
    capeRamp: PINE, beltRamp: GREENLEATHER, hilt: BLACKGREEN, sheathRamp: GREENLEATHER, gloveRamp: GREENLEATHER,
  },
  {
    ...GRIN(), id: '04C', name: 'Black-green and Jade',
    line: 'A near black-green hood and cape of strips; a deep jade tunic and sleeves; moss grey trousers; black-green boots and gloves; silver trim and stilettos.',
    hoodRamp: BLACKGREEN, tunic: JADE, trim: SILVER, sleeves: JADE, trousers: MOSSGREY, boots: GREENLEATHER,
    capeRamp: BLACKGREEN, beltRamp: GREENLEATHER, hilt: BLACKGREEN, sheathRamp: GREENLEATHER, gloveRamp: GREENLEATHER,
  },
  {
    ...GRIN(), id: '04D', name: 'Spruce and Ivy',
    line: 'A dark spruce (blue-green) hood and cape; an ivy green tunic and sleeves; dark pine trousers; black-green boots, belt and gloves; silver trim and stilettos.',
    hoodRamp: SPRUCE, tunic: IVY, trim: SILVER, sleeves: IVY, trousers: PINE, boots: GREENLEATHER,
    capeRamp: SPRUCE, beltRamp: GREENLEATHER, hilt: BLACKGREEN, sheathRamp: GREENLEATHER, gloveRamp: GREENLEATHER,
  },
];

// ---------------------------------------------------------------------------------------------
// How he stands

/** His face turned to us a little, as the other heroes' are (it reads), and held level: he watches. */
export const MASK_FACE = { turn: -30, up: -2 };

/**
 * HOW HE STANDS, NIMBLE: low on bent knees, his weight forward on the balls of his feet, turned a little, his head level; his
 * hands as `pose` has them (all measured from his shoulders along his chest: they go where his chest goes).
 */
export function assassinStance(B: Build, pose: Pose): Bones {
  const t = B.tall / 57;
  // (his feet: the lead (left) a step forward, the rear (right) back, up on its ball; knees bent and turned out a little)
  const legs: Partial<Bones> = {
    pz: -3.2 * t, yaw: -16, bend: 15, twist: 8, side: 0, faceTurn: MASK_FACE.turn, faceUp: MASK_FACE.up, faceTilt: 0,
    lfx: 3.8 * t, lfy: 2.6 * t, lft: 18, lk: 18, lfp: 8,
    rfx: -3.6 * t, rfy: -3.0 * t, rft: -18, rk: -16, rfp: 24, rfz: 0.6 * t,
  };
  const P: Record<Pose, Partial<Bones>> = {
    // LOW: bent low, both hands loose before his hips, the daggers hanging point down below his fists (the one he picked)
    low: { lhIn: 0, lhx: 6.5 * t, lhy: 7.2 * t, lhz: -14.5 * t, le: 28, rhIn: 0, rhx: 5.5 * t, rhy: -7.6 * t, rhz: -13.5 * t, re: 28 },
    // POISED: his lead hand held out before him, its point at the foe; the other low and back by his hip
    poised: { lfx: 5.0 * t, rfx: -4.4 * t, lhIn: 0, lhx: 13.5 * t, lhy: 3.0 * t, lhz: -6.5 * t, le: 18, rhIn: 0, rhx: 0.5 * t, rhy: -7.8 * t, rhz: -15.5 * t, re: 30 },
    // CROSSED: wrists crossed before his belly, the blades out to either side, point down
    crossed: { lhIn: 0, lhx: 8.8 * t, lhy: -2.0 * t, lhz: -10.0 * t, le: 16, rhIn: 0, rhx: 8.6 * t, rhy: 1.8 * t, rhz: -11.0 * t, re: 16 },
    // GUARD: turned side-on; his lead fist up by his jaw, its blade down along his forearm; the rear low and forward, its point out
    guard: { yaw: -30, twist: 16, lhIn: 0, lhx: 5.8 * t, lhy: 2.4 * t, lhz: -1.2 * t, le: 62, rhIn: 0, rhx: 9.5 * t, rhy: -3.6 * t, rhz: -11.0 * t, re: 22 },
    // REACH: his empty lead hand reaching out before him, open, to seize; the rear fist at his chest, its blade back along his forearm
    reach: { lhIn: 0, lhx: 11.5 * t, lhy: 3.0 * t, lhz: -4.5 * t, le: 18, rhIn: 0, rhx: 8.0 * t, rhy: 1.5 * t, rhz: -8.5 * t, re: 48 },
    // COILED: crouched deep, about to spring, both points forward and low
    coiled: { pz: -4.6 * t, bend: 24, lk: 24, rk: -22, lfx: 4.6 * t, rfx: -4.2 * t, lhIn: 0, lhx: 11.0 * t, lhy: 5.2 * t, lhz: -8.5 * t, le: 30, rhIn: 0, rhx: 8.6 * t, rhy: -4.6 * t, rhz: -11.5 * t, re: 34 },
    // DRAW: standing taller, his left hand across his chest to a hilt in the bandolier; his right low, point down
    draw: { pz: -1.8 * t, bend: 6, lhIn: 0, lhx: 5.0 * t, lhy: -4.4 * t, lhz: -5.0 * t, le: 40, rhIn: 0, rhx: 5.0 * t, rhy: -7.4 * t, rhz: -14.5 * t, re: 28 },
    // WIDE: feet set wide, both arms out from his sides, the blades down and out
    wide: { lfy: 4.6 * t, rfy: -4.8 * t, lfx: 2.4 * t, rfx: -2.4 * t, lk: 26, rk: -24, lhIn: 0, lhx: 4.5 * t, lhy: 11.0 * t, lhz: -11.5 * t, le: 20, rhIn: 0, rhx: 4.0 * t, rhy: -11.5 * t, rhz: -11.0 * t, re: 20 },
    // LUNGE: a long step in, his lead knee deep, his body low over it; the lead blade low and forward, the other back
    lunge: { pz: -4.8 * t, bend: 22, lfx: 8.0 * t, lfy: 2.2 * t, rfx: -6.6 * t, rfy: -2.8 * t, rfp: 30, lk: 12, rk: -12, lhIn: 0, lhx: 13.0 * t, lhy: 3.0 * t, lhz: -11.0 * t, le: 16, rhIn: 0, rhx: -3.6 * t, rhy: -6.5 * t, rhz: -12.0 * t, re: 40 },
    // SPREAD: arms flung out from his sides like wings, the blades hanging point down from his fists
    spread: { pz: -2.4 * t, bend: 10, lhIn: 0, lhx: 2.5 * t, lhy: 13.5 * t, lhz: -8.0 * t, le: 14, rhIn: 0, rhx: 2.0 * t, rhy: -13.8 * t, rhz: -7.5 * t, re: 14 },
  };
  return { ...standing(B), ...legs, ...P[pose] } as Bones;
}

// ---------------------------------------------------------------------------------------------
// The sculpture

/** His body as a look has it. */
export function assassinBody(look: AssassinLook): Build {
  return buildOf(look.tall, HEAD_B * look.head, look.shape);
}

/** The Assassin sculpted in one of his looks, standing as he stands, in one of the game's views; `turn`: truly turned. */
export function sculptAssassin(view: GameView, look: AssassinLook = ASSASSIN_LOOKS[0], pose?: Bones, turn = 0): Drawn {
  const B = assassinBody(look);
  const q = (pose ?? assassinStance(B, look.pose)) as Posed;
  const s = solve(B, q);
  const w: Who = { s, B, view, spin: turn };
  const sc = new Sculpt();
  sc.spin = turn;
  const t = tailorFor(sc, w, look.bulk);
  const { f, l, u } = t;
  const [F, L, U] = s.upper;
  const down: V3 = [0, 0, -1];
  const dot3 = t.dot3;
  const farArm = (piece: string): boolean => (piece.endsWith('L') ? farSide(w, s.elbowL) : piece.endsWith('R') ? farSide(w, s.elbowR) : false);
  /** A cloth: lit as the light has it, the far arm and leg a step darker, as the heroes' are. */
  const cloth = (ramp: Ramp, more?: (h: Hit) => string | null): number =>
    sc.mat({
      ramp,
      paint: (h) => {
        const c = more ? more(h) : null;
        if (c) return c;
        return farArm(h.prim.piece) ? shadeOf(ramp, h.tone - 1) : null;
      },
    });

  // HIS SKIN (seen only at a wrist, his throat, round the mask's edge)
  const skin = sc.mat({ ramp: SKIN_P, paint: (h) => (farArm(h.prim.piece) ? shadeOf(SKIN_P, h.tone - 1) : null) });
  if (look.woman) {
    womanBody(sc, w, skin);
    womanHead(sc, w, skin);
  } else {
    manBody(sc, w, skin, look.bulk);
    manHead(sc, w, skin);
  }

  // THE TUNIC: close over his trunk and shoulders, its trim down the front where it crosses over, left over right
  const ribs = t.ribs;
  const belly = t.belly;
  const trim = look.trim ?? look.tunic;
  const tunic = cloth(look.tunic, (h) => {
    const tg = h.prim.tag ?? '';
    if (tg === 'panel') {
      const b = onBall(h.prim as Ell, h.p);
      if (b[0] > 0.82) return shadeOf(trim, h.tone - 1);
      if (Math.abs(b[1]) > 0.78) return shadeOf(look.tunic, h.tone - 1);
      return null;
    }
    if (tg === 'coat') {
      // (the crossing of the front: a band of the trim from his left shoulder down across to his right hip)
      const v = sub(h.p, ribs.c);
      const fw = dot3(v, f);
      const ac = dot3(v, l);
      const up = dot3(v, u);
      if (fw > 0.6) {
        const line = ac - (up * 0.42 + 0.6);
        if (Math.abs(line) < 0.75) return shadeOf(trim, h.tone);
        if (line > 0.75 && line < 1.35) return shadeOf(look.tunic, h.tone - 1);
      }
    }
    return null;
  });
  t.overTrunk(tunic, 0.85, [], 'coat', true);
  sc.ell(tunic, 'hips', t.pel.c, [mul(t.pel.r[0], t.pel.h[0] + 0.9), mul(t.pel.r[1], t.pel.h[1] + 0.8), mul(t.pel.r[2], t.pel.h[2] + 0.5)], 1.6, { tag: 'coat', cuts: [{ n: down, o: -(t.pel.c[2] - t.pel.h[2] * 0.25) }] });
  // (a high collar wrapped round his throat, under the hood)
  sc.cone(tunic, 'torso', add(s.neck, mul(u, -1.4)), add(s.neck, add(mul(u, 1.2), mul(F, -0.3))), 2.6, 2.4, 0.8, { tag: 'collarIn' });

  // THE SLEEVES: close, to the wrist; bound from the wrist to below the elbow if the look has bindings
  const sleeve = cloth(look.sleeves);
  const wrapM = sc.mat({
    ramp: look.wrapRamp,
    paint: (h) => {
      const far = farArm(h.prim.piece) ? 1 : 0;
      if (h.prim.k === 'cone') {
        const { t: al, around } = onCone(h.prim as Cone, h.p, u);
        // (the turns of the binding, slanting round)
        if (Math.floor(al * 7 + around / 1.6) % 2 === 0) return shadeOf(look.wrapRamp, h.tone - 1 - far);
      }
      return far ? shadeOf(look.wrapRamp, h.tone - 1) : null;
    },
  });
  for (const side of ['L', 'R'] as const) {
    const sh = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const piece = `arm${side}`;
    const k = look.bulk;
    const out = mul(l, side === 'L' ? 1 : -1);
    const [, o0] = limbFrame(sh, el, out);
    // (the sleeve lies over every muscle of the arm under it, a little off it: the shoulder's cap, the biceps and triceps, the
    // forearm's swell; so no skin shows through it, and it takes the arm's shape)
    const pd = 0.45;
    sc.ell(sleeve, piece, add(sh, add(mul(U, -0.5), mul(o0, 0.8))), [mul(F, 2.8 * k + pd), mul(o0, 2.5 * k + pd), mul(U, 2.5 * k + pd)], 1.6, { tag: 'sleeve' });
    sc.cone(sleeve, piece, sh, el, 2.55 * k + pd, 2.05 * k + pd, 1.2, { tag: 'sleeve' });
    const [ud, uo, uw] = limbFrame(sh, el, out);
    const front = norm(add(F, mul(uo, -0.2)));
    sc.ell(sleeve, piece, add(lerp3(sh, el, 0.52), mul(front, 0.9)), [mul(ud, 3.0 + pd), mul(uo, 1.9 * k + pd), mul(uw, 1.9 * k + pd)], 1.4, { tag: 'sleeve' });
    sc.ell(sleeve, piece, add(lerp3(sh, el, 0.45), mul(front, -1.0)), [mul(ud, 3.2 + pd), mul(uo, 1.8 * k + pd), mul(uw, 1.7 * k + pd)], 1.4, { tag: 'sleeve' });
    sc.cone(sleeve, piece, el, lerp3(el, ha, 0.8), 2.2 * k + pd, 1.5 * k + pd, 1.0, { tag: 'sleeve' });
    const [fd, fo, fw] = limbFrame(el, ha, out);
    sc.ell(sleeve, piece, add(lerp3(el, ha, 0.24), mul(fo, 0.5)), [mul(fd, 2.6 + pd), mul(fo, 1.9 * k + pd), mul(fw, 1.8 * k + pd)], 1.4, { tag: 'sleeve' });
    if (look.wrapArms) sc.cone(wrapM, piece, lerp3(el, ha, 0.4), lerp3(el, ha, 0.86), 2.05 * k + 0.75, 1.5 * k + 0.55, 0.5, { tag: 'binding' });
  }

  // TROUSERS, AND SOFT BOOTS (a killer's, quiet): to the middle of the shin, bound over if the look has bindings
  const trousers = cloth(look.trousers);
  t.legsIn(trousers, 1.75, 0.75);
  // (over the swell of the thigh and the calf under them, as the sleeves are over the arm: no skin through them)
  for (const side of ['L', 'R'] as const) {
    if (look.woman) break;
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const [td, to] = limbFrame(hip, knee, f);
    sc.ell(trousers, `leg${side}`, add(lerp3(hip, knee, 0.45), mul(to, 0.9)), [mul(td, 4.2 + 0.6), mul(to, 2.4 + 0.6), mul(norm(cross(td, to)), 2.6 + 0.6)], 1.6, { tag: 'leg' });
    const [sd, so] = limbFrame(knee, ankle, f);
    sc.ell(trousers, `leg${side}`, add(lerp3(knee, ankle, 0.3), mul(so, -0.9)), [mul(sd, 3.2 + 0.5), mul(so, 1.9 + 0.5), mul(norm(cross(sd, so)), 2.0 + 0.5)], 1.4, { tag: 'leg' });
  }
  const boot = t.bootMat(look.boots, null);
  t.boots(boot, true, null);
  if (look.wrapShins) {
    for (const side of ['L', 'R'] as const) {
      const knee = side === 'L' ? s.kneeL : s.kneeR;
      const ankle = side === 'L' ? s.ankleL : s.ankleR;
      const [, lK, lA] = B.legR;
      sc.cone(wrapM, `leg${side}`, lerp3(knee, ankle, 0.18), lerp3(knee, ankle, 0.62), lK * 0.98 + 0.8, lK * 0.9 + 0.6, 0.5, { tag: 'binding' });
    }
  }

  // THE TUNIC'S SKIRT: panels hung from the belt round his hips, open at the front, trailing as he moves
  const beltC = add(belly.c, mul(belly.r[2], -belly.h[2] * 0.5));
  const panels = (mat: number, n: number, len: number, flare: number, wide: number, gap: number, from: V3, rx: number, ry: number, tag = 'panel', piece = 'skirt'): void => {
    const fw0 = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
    const sd0 = norm([s.hips[1][0], s.hips[1][1], 0], [0, 1, 0]);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / n;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < gap) continue;
      const dir = norm(add(mul(fw0, Math.cos(a) * rx), mul(sd0, Math.sin(a) * ry)));
      const top = add(from, add(mul(fw0, Math.cos(a) * rx), mul(sd0, Math.sin(a) * ry)));
      const foot = add(add(top, add(mul(down, len), mul(dir, flare))), mul(CAPE_SWING.v, len / 24));
      const tg = norm(cross([0, 0, 1], dir));
      const along = norm(sub(foot, top));
      const nn = norm(cross(along, tg));
      sc.box(mat, i % 2 ? piece : `${piece}2`, lerp3(top, foot, 0.5), [mul(along, len * 0.5), mul(tg, wide * 0.5), mul(nn, 0.45)], 0.3, 0.8, { tag });
    }
  };
  if (look.skirt > 0) panels(tunic, 10, look.skirt, look.skirt * 0.28, 4.0, 0.55, beltC, B.pelvisDeep + 1.0, B.pelvisHalf + 0.9);

  // THE BELT
  const beltM = sc.mat({ ramp: look.beltRamp, paint: (h) => (h.prim.tag === 'band' && onBall(h.prim as Ell, h.p)[0] > 0.84 && Math.abs(onBall(h.prim as Ell, h.p)[1]) < 0.16 ? shadeOf(SILVER, h.tone) : null) });
  if (look.belt === 'belt') t.waistBand(beltM, 0.9, 1.4, 0.5);
  else if (look.belt === 'straps') {
    t.waistBand(beltM, 0.6, 1.35, 0.3);
    t.waistBand(beltM, 0.6, 1.45, 0.75);
  } else {
    const sash = sc.mat({ ramp: look.beltRamp, paint: (h) => ((h.x + h.y) % 4 === 0 ? shadeOf(look.beltRamp, h.tone - 1) : null) });
    const bc = t.waistBand(sash, 1.5, 1.4, 0.45);
    // (knotted at his left hip, its two tails hanging, trailing as he moves)
    const knot = add(bc, add(mul(f, belly.h[0] * 0.5 + 0.6), mul(l, belly.h[1] * 0.85 + 0.6)));
    sc.ell(sash, 'hips', knot, [mul(f, 1.1), mul(l, 1.0), mul(u, 1.1)], 0.4, { tag: 'knot' });
    for (const [kk, len] of [[0.6, 9.0], [-0.6, 7.0]] as const) {
      const foot = add(knot, add(mul(f, kk), add(mul(l, 0.9), add(mul(u, -len), mul(CAPE_SWING.v, len / 24)))));
      sc.cone(sash, 'hips', knot, foot, 0.95, 0.7, 0.4, { tag: 'tail' });
    }
  }

  // WHERE HE CARRIES MORE DAGGERS
  const sheathM = sc.mat({ ramp: look.sheathRamp ?? LEATHER, paint: (h) => (h.prim.tag === 'chape' ? shadeOf(SILVER, h.tone - 1) : null) });
  const hiltM = sc.mat({ ramp: look.hilt });
  const guardM = sc.mat({ ramp: look.steel === BLACKSTEEL ? BLACKSTEEL : SILVER });
  /** A dagger in its sheath: the sheath from `top` along `way`, `len` long, its hilt standing out of it the other way. */
  const sheathed = (top: V3, way: V3, flat: V3, len: number): void => {
    const end = add(top, mul(way, len));
    const across = norm(cross(way, flat));
    sc.box(sheathM, 'sheath', lerp3(top, end, 0.5), [mul(way, len * 0.5), mul(across, 0.95), mul(flat, 0.5)], 0.3, 0.2, { tag: 'sheath' });
    sc.ell(sheathM, 'sheath', end, [mul(way, 0.6), mul(across, 0.7), mul(flat, 0.45)], 0.1, { tag: 'chape' });
    sc.box(guardM, 'sheath', add(top, mul(way, -0.3)), [mul(way, 0.3), mul(across, 1.6), mul(flat, 0.45)], 0.15, 0.1, { tag: 'guard' });
    sc.cone(hiltM, 'sheath', add(top, mul(way, -0.5)), add(top, mul(way, -3.0)), 0.55, 0.5, 0.1, { tag: 'grip' });
    sc.ell(guardM, 'sheath', add(top, mul(way, -3.3)), [mul(way, 0.55), mul(across, 0.6), mul(flat, 0.6)], 0.1, { tag: 'pommel' });
  };
  if (look.sheaths === 'thighs' || look.sheaths === 'hips') {
    for (const side of ['L', 'R'] as const) {
      const hip = side === 'L' ? s.hipL : s.hipR;
      const knee = side === 'L' ? s.kneeL : s.kneeR;
      const sg = side === 'L' ? 1 : -1;
      const down2 = norm(sub(knee, hip));
      const outw = norm(sub(mul(l, sg), mul(down2, dot3(mul(l, sg), down2))));
      const at = look.sheaths === 'thighs' ? lerp3(hip, knee, 0.34) : add(lerp3(hip, knee, 0.02), mul(f, -1.0));
      const top = add(at, mul(outw, B.legR[0] + 1.3));
      const way = look.sheaths === 'thighs' ? down2 : norm(add(down2, mul(f, -0.6)));
      sheathed(top, way, outw, look.sheaths === 'thighs' ? 6.5 : 7.0);
    }
  }

  // THE CAPE
  const capeM = cloth(look.capeRamp, (h) => {
    const tg = h.prim.tag ?? '';
    if (h.prim.k === 'cone') return null;
    if (tg === 'strip' || tg === 'tail' || tg === 'veil') {
      const b = onBall(h.prim as Ell, h.p);
      // (each strip's edges a step darker: cut cloth, its hem rolled)
      if (Math.abs(b[1]) > 0.72) return shadeOf(look.capeRamp, h.tone - 1);
    }
    if (tg === 'mantle') {
      const b = onBall(h.prim as Ell, h.p);
      if (b[2] < -0.62) return shadeOf(look.capeRamp, h.tone - 1);
    }
    return null;
  });
  // (the yoke it hangs from: over the top of his back and shoulders, cut off under the shoulder blades)
  const yokeCut = [{ n: down, o: -(ribs.c[2] + ribs.h[2] * 0.25) }];
  /**
   * STRIPS HUNG FROM ACROSS HIS BACK: `n` of them from his left shoulder round to his right, each `len` long (the middle ones
   * longest), `wide` across, flared out and back at its foot; a strip's foot narrows to a point (two blocks, the lower narrower).
   */
  const strips = (n: number, len: number, wide: number, spread: number, tag: string, from: (k: number) => V3, flare: number, part = 'cape', out = 0): void => {
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      const top = from(k);
      const ln = len * (1 - 0.22 * k * k) * (0.92 + 0.08 * Math.cos(i * 2.3));
      const outK = add(mul(F, -flare), mul(L, k * spread + out * 4.0));
      const sway = mul(CAPE_SWING.v, ln / 24);
      const flut = CAPE_SWING.flutter * Math.sin(i * 1.9);
      const mid0 = add(top, add(mul(down, ln * 0.55), mul(outK, 0.45)));
      const foot0 = add(top, add(mul(down, ln), outK));
      let mid = add(mid0, add(mul(sway, 0.35), mul(L, flut * 0.4)));
      let foot = add(foot0, add(sway, mul(L, flut)));
      if (sway[0] !== 0 || sway[1] !== 0 || sway[2] !== 0 || flut !== 0) {
        // (swung, a strip keeps its length: each of its two lengths turned, never stretched)
        const keep = (from: V3, to: V3, long: number): V3 => add(from, mul(norm(sub(to, from)), long));
        mid = keep(top, mid, Math.hypot(...sub(mid0, top)));
        foot = keep(mid, foot, Math.hypot(...sub(foot0, mid0)));
      }
      const tg = norm(sub(mul(L, 1), mul(F, k * 0.25)));
      for (const [a, b, half, th] of [[top, mid, wide * 0.5, 0.45], [mid, foot, wide * 0.36, 0.4]] as const) {
        const along = norm(sub(b, a));
        const nn = norm(cross(along, tg));
        const across = norm(cross(nn, along));
        const L2 = Math.hypot(...sub(b, a));
        sc.box(capeM, i % 2 ? part : `${part}2`, lerp3(a, b, 0.5), [mul(along, L2 * 0.5 + 0.3), mul(across, half), mul(nn, th)], 0.25, 0.7, { tag });
      }
    }
  };
  const backAt = (k: number, up: number): V3 => {
    // (a point of the top of his back: `k` from his left shoulder (1) round to his right (-1), `up` above the shoulders' line)
    const sh = lerp3(s.shoulderR, s.shoulderL, (k + 1) / 2);
    return add(sh, add(mul(F, -(B.ribDeep * 0.75 + 1.6) * (1 - 0.35 * k * k)), mul(U, up)));
  };
  if (look.cape === 'strips' || look.cape === 'wings') {
    t.overTrunk(capeM, 1.0, yokeCut, 'mantle', true);
  }
  if (look.cape === 'strips') strips(look.strips, look.capeLen, 2.2, 4.6, 'strip', (k) => backAt(k, 0.2), 6.0);
  else if (look.cape === 'wings') {
    // (two broad wings of strips, one off each shoulder blade, spread out behind him)
    strips(Math.ceil(look.strips / 2), look.capeLen, 2.4, 3.0, 'strip', (k) => backAt(0.5 + k * 0.45, 0.2), 4.5, 'cape', 1);
    strips(Math.floor(look.strips / 2), look.capeLen, 2.4, 3.0, 'strip', (k) => backAt(-0.5 + k * 0.45, 0.2), 4.5, 'cape3', -1);
  } else if (look.cape === 'tails') {
    // (A LONG COAT: its skirts from his belt to below his knees, split at the front and the back, a high collar)
    panels(capeM, 10, look.capeLen, look.capeLen * 0.2, 4.4, 0.62, add(beltC, mul(u, 1.0)), B.pelvisDeep + 1.6, B.pelvisHalf + 1.5, 'tail', 'coat');
    t.overTrunk(capeM, 1.05, [], 'coatBody', true);
    sc.cone(capeM, 'torso', add(s.neck, mul(U, -1.4)), add(s.neck, add(mul(U, 3.2), mul(F, -0.8))), 3.6, 4.6, 0.6, { tag: 'collar', cuts: [{ n: F, o: dot3(F, s.neck) + 0.8 }] });
  } else if (look.cape === 'mantle') {
    // (A MANTLE OF LAYERED CLOTH: three short capes, one over the other, to the middle of his back; the lowest longest)
    for (let i = 0; i < 3; i++) {
      const cut = [{ n: down, o: -(ribs.c[2] + ribs.h[2] * (0.7 - i * 0.55)) }];
      t.overTrunk(capeM, 1.6 + (2 - i) * 0.5, cut, 'mantle', true);
    }
  } else if (look.cape === 'scarf') {
    // (A LONG SCARF wound round his throat, its two ends thrown back over his shoulders and hanging to his knees)
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const dir = add(mul(F, Math.cos(a)), mul(L, Math.sin(a)));
      sc.ell(capeM, 'scarf', add(s.neck, add(mul(U, -0.2), mul(dir, B.shoulderHalf * 0.36))), [mul(dir, 1.6), mul(cross(U, dir), 2.0), mul(U, 1.7)], 1.4, { tag: 'scarf' });
    }
    strips(2, look.capeLen, 3.2, 3.0, 'tail', (k) => backAt(k * 0.45, 1.2), 3.6);
  } else if (look.cape === 'veil') {
    // (A VEIL OF STRIPS falling from the crown of the hood down her back and over her shoulders)
    const [hf0, hl0, hu0] = s.face;
    const R0 = B.headR;
    for (let i = 0; i < look.strips; i++) {
      const k = (i / (look.strips - 1)) * 2 - 1;
      const top = add(s.head, add(mul(hf0, -R0[0] * (0.7 - 0.25 * k * k)), add(mul(hl0, R0[1] * k * 1.05), mul(hu0, R0[2] * 0.6))));
      strips(1, look.capeLen + (1 - k * k) * 6, 2.2, 0, 'veil', () => top, 3.0 + Math.abs(k) * 1.5);
    }
  }

  // DAGGERS ON HIS BACK OR HIS CHEST
  if (look.sheaths === 'back') {
    // (two, crossed between his shoulder blades, their hilts up over his shoulders)
    for (const side of [1, -1]) {
      const top = add(backAt(side * 0.8, 2.0), mul(F, -2.0));
      const way = norm(add(mul(U, -1), add(mul(L, -side * 0.75), mul(F, -0.1))));
      sheathed(top, way, mul(F, -1), 7.5);
    }
  } else if (look.sheaths === 'chest') {
    // (a bandolier from his right shoulder to his left hip, three knives in it, hilts up)
    const strap = sc.mat({ ramp: LEATHER });
    const a = t.shoulderTop(-1, 0.6);
    const b = t.hipFront(1);
    t.strapOver(strap, a, b, 0.7, 0.7, 'strap');
    for (const at of [0.3, 0.48, 0.66]) {
      const p0 = lerp3(a, b, at);
      const out = norm(sub(p0, lerp3(s.waist, s.neck, 0.5)));
      const along = norm(sub(b, a));
      const way = norm(add(mul(along, -0.25), mul(u, -1)));
      sheathed(add(add(p0, mul(out, 1.6)), mul(way, -1.4)), way, out, 4.2);
    }
  }

  // THE HANDS AND THE DAGGERS IN THEM
  const gloveR = look.gloveRamp ?? LEATHER;
  const glove = sc.mat({
    ramp: gloveR,
    paint: (h) => {
      const far = farArm(h.prim.piece) ? 1 : 0;
      if (h.prim.tag === 'knuckle') return shadeOf(gloveR, h.tone + 1 - far);
      return far ? shadeOf(gloveR, h.tone - 1) : null;
    },
  });
  const steelM = sc.mat({
    ramp: look.steel,
    paint: (h) => {
      const p = h.prim;
      if (p.tag === 'edge') return h.tone >= 2 ? CYAN[3] : CYAN[2];
      if (p.k === 'tri') {
        // (its fuller, a dark groove down the middle of the blade near the hilt)
        const tr = p as Tri;
        const mid = lerp3(tr.a, tr.b, 0.5);
        const ax = norm(sub(tr.c, mid));
        const v = sub(h.p, mid);
        const al = dot3(v, ax);
        const off = Math.hypot(...sub(v, mul(ax, al)));
        if (p.tag === 'blade0' && al < Math.hypot(...sub(tr.c, mid)) * 0.55 && off < 0.25) return shadeOf(look.steel, h.tone - 1);
      }
      return farArm(p.piece) ? shadeOf(look.steel, h.tone - 1) : null;
    },
  });
  /**
   * A HAND, AS A HAND IS (the rulebook's Movement 10): a palm behind what it holds, the fingers curled round the grip, the
   * thumb over it, and the grip seen passing through the fist, the dagger fixed in it. `grip` how it holds; the dagger runs
   * through the fist square to the hand (the fist's own `g`), its blade out past the little finger (reverse) or the thumb
   * (forward). `want`, which way the blade should point: the fist is turned on the forearm to point it so, and the wrist bent
   * toward it, but no further than a wrist bends (WRIST_MOST): a held thing turns only as the wrist does.
   */
  /** Each blade as drawn, from its guard to its point (for the glint where the two cross: BLADE_TURN.glint). */
  const drawnBlade: Partial<Record<'L' | 'R', [V3, V3]>> = {};
  const hand = (side: 'L' | 'R', grip: Grip, want: V3): void => {
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const piece = `arm${side}`;
    const sg = side === 'L' ? 1 : -1;
    const d0 = norm(sub(ha, el));
    // (the forearm rolled about itself, as BLADE_TURN has it: the way the blade points turned with it)
    const rl = ((side === 'L' ? BLADE_TURN.roll[0] : BLADE_TURN.roll[1]) * Math.PI) / 180;
    const w0 = norm(want);
    const bw = rl === 0 ? w0 : norm(add(mul(w0, Math.cos(rl)), add(mul(cross(d0, w0), Math.sin(rl)), mul(d0, dot3(d0, w0) * (1 - Math.cos(rl))))));
    const outK = grip === 'reverse' ? -1 : 1;
    // (the way through the fist: the blade's way square to the forearm, the blade at its little-finger end if reversed)
    const g0 = mul(norm(sub(bw, mul(d0, dot3(bw, d0))), norm(cross(d0, mul(l, sg)))), outK);
    // (the wrist bent toward the blade's way: the hand turned about the third way, its `d` and `g` tipped together)
    const k0 = norm(cross(d0, g0));
    const most = (WRIST_MOST * Math.PI) / 180;
    const a = outK * Math.max(-most, Math.min(most, Math.asin(Math.max(-1, Math.min(1, dot3(bw, d0))))));
    const d = norm(add(mul(d0, Math.cos(a)), mul(g0, -Math.sin(a))));
    const g = norm(add(mul(g0, Math.cos(a)), mul(d0, Math.sin(a))));
    const kk = k0;
    // (the back of the hand: the side of `kk` away from his middle)
    const mid = lerp3(s.waist, s.neck, 0.5);
    const backW = dot3(sub(ha, mid), kk) >= 0 ? kk : mul(kk, -1);
    const H = 1.18;
    // (the wrist, a cuff of the glove over the sleeve's end)
    sc.cone(glove, piece, lerp3(el, ha, 0.82), add(ha, mul(d, 0.25)), 1.25 * H, 1.3 * H, 0.4, { tag: 'cuff' });
    const toss = side === 'L' ? BLADE_TURN.toss[0] : BLADE_TURN.toss[1];
    const open = grip === 'open' || (toss !== null && toss.open);
    if (open) {
      // (an open hand, fingers together, held flat and turned out: reaching; or open under a dagger flipped up out of it)
      sc.box(glove, piece, add(ha, mul(d, 1.2 * H)), [mul(d, 1.3 * H), mul(g, 1.15 * H), mul(backW, 0.5 * H)], 0.45 * H, 0.5, { tag: 'palm' });
      sc.cone(glove, piece, add(ha, mul(d, 2.0 * H)), add(ha, add(mul(d, 3.8 * H), mul(backW, -0.4))), 0.75 * H, 0.55 * H, 0.4, { tag: 'finger' });
      sc.ell(glove, piece, add(ha, add(mul(d, 1.1 * H), mul(g, 1.25 * H))), [mul(d, 0.9 * H), mul(g, 0.45 * H), mul(backW, 0.45 * H)], 0.3, { tag: 'thumb' });
      if (grip === 'open') return;
    }
    const c = add(ha, mul(d, 1.2 * H));
    if (!open) {
      // the fist: the palm and the curled fingers round the grip; the knuckles a ridge across the back
      sc.box(glove, piece, c, [mul(d, 1.3 * H), mul(g, 1.15 * H), mul(backW, 1.05 * H)], 0.7 * H, 0.5, { tag: 'fist' });
      sc.cone(glove, piece, add(c, add(mul(d, 0.95 * H), add(mul(backW, 0.45 * H), mul(g, 1.0 * H)))), add(c, add(mul(d, 0.95 * H), add(mul(backW, 0.45 * H), mul(g, -1.0 * H)))), 0.42 * H, 0.42 * H, 0.3, { tag: 'knuckle' });
      // the thumb, over the grip at the fist's top (the forward end of the tunnel)
      sc.ell(glove, piece, add(c, add(mul(g, 1.2 * H), add(mul(backW, -0.55 * H), mul(d, 0.2 * H)))), [mul(d, 0.85 * H), mul(g, 0.5 * H), mul(backW, 0.5 * H)], 0.3, { tag: 'thumb' });
    }
    if (grip === 'hilt') return;
    // THE DAGGER, through the fist along `g`: the grip out of both ends of it, a guard, the blade (or flipped up out of it)
    let bl = grip === 'reverse' ? mul(g, -1) : g;
    let gripC = add(c, mul(backW, -0.15));
    let edgeW = d;
    if (toss) {
      bl = turnAbout(bl, kk, toss.spin);
      edgeW = turnAbout(d, kk, toss.spin);
      gripC = add(gripC, [0, 0, toss.up]);
    }
    const guardAt = add(gripC, mul(bl, 1.45 * H + 0.4));
    const pommelAt = add(gripC, mul(bl, -(1.45 * H + 0.9)));
    sc.cone(hiltM, `dagger${side}`, pommelAt, guardAt, 0.55, 0.55, 0.1, { tag: 'grip' });
    sc.ell(guardM, `dagger${side}`, pommelAt, [mul(bl, 0.55), mul(edgeW, 0.65), mul(backW, 0.65)], 0.1, { tag: 'pommel' });
    // (the blade's flat faces as the hand's back does, its edges toward the knuckles and the wrist)
    blade(look.blade, guardAt, bl, edgeW, backW, look.bladeLen, side);
    drawnBlade[side] = [guardAt, add(guardAt, mul(bl, look.bladeLen))];
  };
  /** A blade from `at` running `way`, its edges along `edge`, its flat facing `flat`; a guard across it at `at`. */
  const blade = (kind: BladeKind, at: V3, way: V3, edge: V3, flat: V3, len: number, side: 'L' | 'R'): void => {
    const piece = `dagger${side}`;
    const e = norm(sub(edge, mul(way, dot3(edge, way))));
    const fl = norm(cross(way, e));
    const P = (al: number, ac: number): V3 => add(at, add(mul(way, al), mul(e, ac)));
    const guardW = kind === 'broad' ? 2.4 : kind === 'stiletto' ? 1.5 : 1.8;
    sc.box(guardM, piece, add(at, mul(way, 0.25)), [mul(way, 0.3), mul(e, guardW), mul(fl, 0.5)], 0.15, 0.1, { tag: 'guard' });
    const th = 0.32;
    const edgeLine = (pts: V3[]): void => {
      for (let i = 0; i + 1 < pts.length; i++) sc.cone(steelM, piece, pts[i], pts[i + 1], 0.22, 0.18, 0.05, { tag: 'edge' });
    };
    void flat;
    if (kind === 'stiletto') {
      sc.cone(steelM, piece, P(0.4, 0), P(len, 0), 0.6, 0.06, 0.1, { tag: 'blade0' });
      edgeLine([P(len * 0.5, 0.3), P(len - 0.4, 0.06)]);
      return;
    }
    if (kind === 'straight' || kind === 'broad') {
      const w0 = kind === 'broad' ? 1.35 : 1.0;
      sc.tri(steelM, piece, P(0.4, -w0), P(0.4, w0), P(len, 0), th, 0.1, { tag: 'blade0' });
      edgeLine([P(0.9, w0 * 0.92), P(len - 0.3, 0.12)]);
      if (kind === 'broad') {
        // (side lugs off the guard, a parrying dagger's: to catch a blade)
        for (const sgn of [1, -1]) sc.cone(guardM, piece, add(at, mul(e, sgn * 1.8)), add(at, add(mul(e, sgn * 2.4), mul(way, 1.8))), 0.42, 0.3, 0.1, { tag: 'lug' });
      }
      return;
    }
    if (kind === 'leaf') {
      sc.tri(steelM, piece, P(0.4, -0.7), P(0.4, 0.7), P(len * 0.5, 0), th, 0.1, { tag: 'blade0' });
      sc.tri(steelM, piece, P(len * 0.25, -1.35), P(len * 0.25, 1.35), P(len, 0), th, 0.3, { tag: 'blade1' });
      edgeLine([P(len * 0.3, 1.28), P(len * 0.6, 0.85), P(len - 0.3, 0.1)]);
      return;
    }
    // (curved and hooked: the blade bending toward its edge as it goes, in three lengths)
    const bend = kind === 'hook' ? 1.6 : 0.75;
    const pts: V3[] = [];
    for (let i = 0; i <= 3; i++) {
      const tt = i / 3;
      pts.push(P(0.4 + (len - 0.4) * tt, bend * tt * tt * len * 0.3));
    }
    for (let i = 0; i < 3; i++) {
      const w0 = 1.0 * (1 - i / 3) + 0.15;
      const w1 = 1.0 * (1 - (i + 1) / 3) + 0.05;
      const dirn = norm(sub(pts[i + 1], pts[i]));
      const en = norm(sub(e, mul(dirn, dot3(e, dirn))));
      sc.tri(steelM, piece, add(pts[i], mul(en, -w0)), add(pts[i], mul(en, w0)), add(pts[i + 1], mul(en, i === 2 ? 0 : w1 * 0.6)), th, 0.25, { tag: `blade${i}` });
      if (i < 2) sc.tri(steelM, piece, add(pts[i], mul(en, -w0)), add(pts[i + 1], mul(en, w1)), add(pts[i + 1], mul(en, -w1)), th, 0.25, { tag: `blade${i}` });
    }
    edgeLine(pts.map((p, i) => add(p, mul(e, i === 3 ? 0 : 0.85 * (1 - i / 3) + 0.1))));
  };
  // (each hand, as the look's pose has it: which way its blade points)
  const handWays: Record<Pose, [V3, V3]> = {
    // (both blades point down, a little out and back: held low and loose)
    low: [add(mul(u, -1), add(mul(l, 0.35), mul(f, 0.3))), add(mul(u, -1), add(mul(l, -0.25), mul(f, -0.15)))],
    // (the high one's blade down along his forearm, before his chest; the low one's point out at the foe)
    guard: [add(mul(u, -1), mul(f, 0.15)), add(f, add(mul(u, 0.15), mul(l, -0.2)))],
    // (wrists crossed, each blade out to its own side and down)
    crossed: [add(mul(u, -0.7), mul(l, 1)), add(mul(u, -0.7), mul(l, -1))],
    // (the forward one's point out at the foe, a little up; the low one's down by his hip)
    poised: [add(f, add(mul(u, 0.25), mul(l, 0.1))), add(mul(u, -1), add(mul(f, -0.3), mul(l, -0.2)))],
    // (the hand on the hilt at his chest; the low one's point down)
    draw: [add(u, mul(f, 0.2)), add(mul(u, -1), add(mul(l, -0.25), mul(f, -0.1)))],
    // (the reaching hand open; the fist at his chest, its blade back along his forearm)
    reach: [add(u, mul(f, 0.3)), add(mul(f, -1), add(mul(l, -0.3), mul(u, 0.1)))],
    // (both points forward and up, low: about to spring)
    coiled: [add(f, add(mul(u, 0.35), mul(l, 0.2))), add(f, add(mul(u, -0.4), mul(l, -0.3)))],
    // (both blades down and out from his sides)
    wide: [add(mul(u, -1), mul(l, 0.6)), add(mul(u, -1), mul(l, -0.6))],
    // (the lead blade low and forward; the trailing one back along his forearm)
    lunge: [add(f, add(mul(u, -0.3), mul(l, 0.15))), add(mul(f, -1), mul(u, -0.4))],
    // (both hanging point down from his outflung fists)
    spread: [add(mul(u, -1), mul(l, 0.2)), add(mul(u, -1), mul(l, -0.2))],
  };
  const [wl0, wr0] = handWays[look.pose];
  const bodyWay = (v: V3 | null, or: V3): V3 => (v ? add(mul(f, v[0]), add(mul(l, v[1]), mul(u, v[2]))) : or);
  const wl = bodyWay(BLADE_TURN.way[0], wl0);
  const wr = bodyWay(BLADE_TURN.way[1], wr0);
  hand('L', look.gripL, wl);
  hand('R', look.gripR, wr);
  if (BLADE_TURN.glint > 0 && drawnBlade.L && drawnBlade.R) {
    // A GLINT WHERE THE TWO BLADES SCRAPE (the friend's cyan, Colour 3): a four-pointed star at the nearest points of the two
    // blades, its arms upright and across the picture as it is seen
    const [a0, a1] = drawnBlade.L;
    const [b0, b1] = drawnBlade.R;
    const u1 = sub(a1, a0);
    const v1 = sub(b1, b0);
    const w0 = sub(a0, b0);
    const A = dot3(u1, u1);
    const Bq = dot3(u1, v1);
    const Cq = dot3(v1, v1);
    const D = dot3(u1, w0);
    const E = dot3(v1, w0);
    const den = A * Cq - Bq * Bq;
    const sa = Math.max(0, Math.min(1, den > 1e-6 ? (Bq * E - Cq * D) / den : 0));
    const tb = Math.max(0, Math.min(1, (E + Bq * sa) / Cq));
    const at = lerp3(add(a0, mul(u1, sa)), add(b0, mul(v1, tb)), 0.5);
    const g = BLADE_TURN.glint;
    const sp = (-sc.spin * Math.PI) / 180;
    const across: V3 = [Math.cos(sp) * 0.7071 - Math.sin(sp) * 0.7071, Math.sin(sp) * 0.7071 + Math.cos(sp) * 0.7071, 0];
    const upright: V3 = [0, 0, 1];
    const spark = sc.mat({ ramp: CYAN, paint: (h) => (h.tone >= 2 ? CYAN[3] : CYAN[2]) });
    // (four arms, each tapering from the heart of it to a point: the upright ones shorter, the light's own star)
    for (const [way, long] of [[upright, 2.6], [mul(upright, -1), 2.6], [across, 3.4], [mul(across, -1), 3.4]] as [V3, number][]) {
      sc.cone(spark, 'glint', at, add(at, mul(way, long * g)), 0.45, 0.06, 0.05, { tag: 'glint' });
    }
    sc.ell(spark, 'glint', at, [[0.8 * g, 0, 0], [0, 0.8 * g, 0], [0, 0, 0.8 * g]], 0.1, { tag: 'glint' });
  }

  // THE HEAD: the mask, the hood (or the hood down and the hair)
  const [hf, hl, hu] = s.face;
  const R = B.headR;
  const hat = (fw: number, lf: number, up: number): V3 => add(s.head, add(mul(hf, R[0] * fw), add(mul(hl, R[1] * lf), mul(hu, R[2] * up))));
  // THE MASK: a shell of porcelain over the face, from the brow to the chin (to under the eyes, a half mask)
  const mask = sc.mat({ ramp: look.glaze, paint: (h) => shadeOf(look.glaze, h.tone + 1) });
  const mc = hat(look.half ? 0.6 : 0.56, 0, look.half ? 0.12 : -0.06);
  const ma: [number, number, number] = [R[0] * (look.half ? 0.5 : 0.62), R[1] * 0.92, R[2] * (look.half ? 0.5 : 0.9)];
  const behind = { n: mul(hf, -1), o: -dot3(hf, s.head) - R[0] * 0.15 };
  if (look.half) {
    sc.ell(mask, 'mask', mc, [mul(hf, ma[0]), mul(hl, ma[1] * 0.92), mul(hu, ma[2])], 0.3, { tag: 'mask', cuts: [behind, { n: mul(hu, -1), o: -dot3(hu, s.head) + R[2] * 0.02 }, { n: hu, o: dot3(hu, s.head) + R[2] * 0.5 }] });
  } else {
    // (A FACE, NOT A BALL (the rulebook's How art is made 9): broad over the brow and the cheekbones, narrowing to the chin, a
    // ridge of nose down its middle)
    sc.ell(mask, 'mask', hat(0.56, 0, 0.1), [mul(hf, R[0] * 0.62), mul(hl, R[1] * 0.94), mul(hu, R[2] * 0.72)], 0.3, { tag: 'mask', cuts: [behind] });
    sc.ell(mask, 'mask', hat(0.52, 0, -0.4), [mul(hf, R[0] * 0.56), mul(hl, R[1] * 0.68), mul(hu, R[2] * 0.52)], 0.9, { tag: 'mask', cuts: [behind] });
    sc.cone(mask, 'mask', hat(1.1, 0, 0.16), hat(1.16, 0, -0.18), 0.45, 0.6, 0.5, { tag: 'nose' });
  }
  // (a point of the mask's face: `lf` across it, `up` up it, each a share of its own half-lengths; on its skin, a hair proud of it)
  const onMask = (lf: number, up: number): V3 => {
    const fw = Math.sqrt(Math.max(0, 1 - lf * lf - up * up));
    return add(mc, add(mul(hf, ma[0] * fw + 0.25), add(mul(hl, ma[1] * lf), mul(hu, ma[2] * up))));
  };
  const line = (pts: [number, number][], c: string, step = 0.04): void => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a0, b0] = pts[i];
      const [a1, b1] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(a1 - a0, b1 - b0) / step));
      for (let j = 0; j <= n; j++) sc.mark(onMask(a0 + ((a1 - a0) * j) / n, b0 + ((b1 - b0) * j) / n), c, 1, 1, 0, 0, 1.2, mask);
    }
  };
  const HOLE = '#0e0c24';
  const eyeY = look.half ? 0.62 : 0.36;
  if (look.face === 'slit') {
    line([[-0.66, eyeY], [0.66, eyeY]], HOLE);
    line([[-0.52, eyeY], [0.52, eyeY]], CYAN[2]);
    line([[-0.3, eyeY], [0.3, eyeY]], CYAN[3]);
  } else if (look.face === 'eyes' || look.face === 'weep') {
    for (const sd of [1, -1]) {
      line([[sd * 0.22, eyeY], [sd * 0.56, eyeY]], HOLE);
      line([[sd * 0.32, eyeY], [sd * 0.44, eyeY]], CYAN[2]);
      sc.mark(onMask(sd * 0.38, eyeY), CYAN[3], 1, 1, 0, 0, 1.0, mask);
    }
  } else if (look.face === 'slant') {
    for (const sd of [1, -1]) {
      line([[sd * 0.16, eyeY - 0.06], [sd * 0.6, eyeY + 0.1]], HOLE);
      line([[sd * 0.24, eyeY - 0.03], [sd * 0.5, eyeY + 0.06]], CYAN[2]);
    }
  } else if (look.face === 'one') {
    line([[0.18, eyeY], [0.56, eyeY]], HOLE);
    sc.mark(onMask(0.36, eyeY), CYAN[3], 1, 1, 0, 0, 1.0, mask);
    sc.mark(onMask(0.46, eyeY), CYAN[2], 1, 1, 0, 0, 1.0, mask);
    // (the other eye: a shallow carved line, closed)
    line([[-0.2, eyeY + 0.02], [-0.5, eyeY + 0.02]], shadeOf(look.glaze, 1));
  } else if (look.face === 'smile') {
    for (const sd of [1, -1]) line([[sd * 0.2, eyeY - 0.02], [sd * 0.36, eyeY + 0.08], [sd * 0.54, eyeY - 0.02]], CYAN[2]);
    line([[-0.42, -0.42], [-0.2, -0.54], [0.2, -0.54], [0.42, -0.42]], shadeOf(look.glaze, 1));
  } else if (look.face === 'pins') {
    // (no eyes cut at all: only two pinpricks of cyan where they would be)
    for (const sd of [1, -1]) {
      line([[sd * 0.3, eyeY], [sd * 0.44, eyeY]], HOLE);
      line([[sd * 0.34, eyeY], [sd * 0.38, eyeY]], CYAN[2]);
    }
  }
  // its cracks
  const crackDark = shadeOf(look.glaze, 0);
  if (look.cracks === 'mended') {
    // (broken once, from the brow down through the left eye to the jaw, and mended with the friend's light)
    line([[0.08, 0.88], [0.18, 0.55], [0.3, eyeY + 0.08]], CYAN[2]);
    line([[0.44, eyeY - 0.08], [0.34, -0.2], [0.48, -0.48], [0.4, -0.8]], CYAN[2]);
    line([[0.34, -0.2], [0.12, -0.36]], CYAN[1]);
  } else if (look.cracks === 'split') {
    line([[-0.1, 0.9], [-0.04, 0.55], [-0.16, 0.38]], crackDark);
    line([[-0.04, eyeY - 0.08], [0.06, -0.25], [-0.06, -0.55], [0.04, -0.85]], crackDark);
    line([[0.06, -0.25], [0.32, -0.4]], crackDark);
  } else if (look.cracks === 'chipped') {
    line([[-0.6, 0.0], [-0.38, -0.06], [-0.28, -0.3]], crackDark);
  } else if (look.cracks === 'tear') {
    if (look.face === 'weep') {
      for (const sd of [1, -1]) line([[sd * 0.38, eyeY - 0.24], [sd * 0.36, -0.2], [sd * 0.4, -0.5]], shadeOf(VIOLET, 2));
    } else {
      sc.mark(onMask(0.38, eyeY - 0.22), CYAN[2], 1, 1, 0, 0, 1.0, mask);
      sc.mark(onMask(0.38, eyeY - 0.32), CYAN[3], 1, 1, 0, 0, 1.0, mask);
    }
  }
  // painted marks (dark lacquer, none glowing)
  if (look.paint === 'brow') line([[-0.55, 0.64], [0.55, 0.64]], shadeOf(OXBLOOD, 2));
  else if (look.paint === 'stripe') line([[0, 0.92], [0, eyeY + 0.12]], shadeOf(PLUM5, 1));
  if (look.paint === 'stripe') line([[0, eyeY - 0.12], [0, -0.86]], shadeOf(PLUM5, 1));
  else if (look.paint === 'moon') {
    line([[-0.24, 0.84], [-0.14, 0.68], [0.04, 0.62], [0.22, 0.68], [0.3, 0.82]], shadeOf(VIOLET, 3));
  }
  if (look.half) {
    // the lower face wrapped in cloth, from under the mask round the jaw and the throat
    const wrapF = sc.mat({ ramp: look.hoodRamp, paint: (h) => ((h.x + h.y * 2) % 5 === 0 ? shadeOf(look.hoodRamp, h.tone) : shadeOf(look.hoodRamp, h.tone + 1)) });
    sc.ell(wrapF, 'wrapF', hat(0.12, 0, -0.42), [mul(hf, R[0] * 0.92), mul(hl, R[1] * 1.0), mul(hu, R[2] * 0.5)], 0.6, { tag: 'wrap' });
    sc.cone(wrapF, 'wrapF', hat(-0.05, 0, -0.6), add(s.neck, mul(U, -0.6)), 3.0, 2.8, 0.8, { tag: 'wrap' });
  }

  // THE HOOD
  const hoodM = sc.mat({
    ramp: look.hoodRamp,
    paint: (h) => {
      if (h.prim.tag === 'down') {
        const b = onBall(h.prim as Ell, h.p);
        if (b[2] > 0.2 && b[0] > -0.2 && Math.abs(b[1]) < 0.7) return shadeOf(look.hoodRamp, 0);
        return null;
      }
      const [a, b, c] = onHead(w, h.p);
      // (inside the opening: its own shadow, deep)
      if (a > 0.5 && c < 0.75 && Math.abs(b) < 0.95) return shadeOf(look.hoodRamp, 0);
      // (its rim, where it turns into the opening: lit a step)
      if (a > 0.32 && c < 0.95) return shadeOf(look.hoodRamp, h.tone + 1);
      return null;
    },
  });
  if (look.hood === 'down') {
    // the hood down, heaped behind his neck; and his hair, cropped, tied in a knot at the crown
    sc.ell(hoodM, 'hood', add(s.neck, add(mul(F, -2.6), mul(U, -1.0))), [mul(F, 2.4), mul(L, 4.2), mul(U, 2.6)], 0.4, { tag: 'down' });
    sc.ell(hoodM, 'hood', add(s.neck, add(mul(F, -3.8), mul(U, -3.4))), [mul(F, 1.4), mul(L, 3.0), mul(U, 2.4)], 0.6, { tag: 'down' });
    const hair = sc.mat({ ramp: look.hair ?? HAIR_DARK, paint: (h) => ((h.x + Math.floor(h.y / 2)) % 3 === 0 ? shadeOf(look.hair ?? HAIR_DARK, h.tone - 1) : null) });
    sc.ell(hair, 'hair', hat(-0.18, 0, 0.16), [mul(hf, R[0] * 0.98), mul(hl, R[1] * 1.04), mul(hu, R[2] * 0.86)], 0.6, { tag: 'hair', cuts: [{ n: mul(hu, -1), o: -dot3(hu, s.head) + R[2] * 0.05 }, { n: hf, o: dot3(hf, s.head) + R[0] * 0.2 }] });
    sc.ell(hair, 'hair', hat(-0.55, 0, 0.92), [mul(hf, 1.5), mul(hl, 1.5), mul(hu, 1.3)], 0.5, { tag: 'knot' });
    sc.cone(hair, 'hair', hat(-0.7, 0, 0.95), add(hat(-1.4, 0.1, 0.4), mul(CAPE_SWING.v, 0.15)), 1.0, 0.5, 0.4, { tag: 'tail' });
  } else {
    const big = look.hood === 'deep' ? 1.12 : look.hood === 'cowl' ? 1.08 : 1.0;
    sc.ell(hoodM, 'hood', hat(-0.12 * big, 0, 0.1), [mul(hf, R[0] * 1.24 * big), mul(hl, R[1] * 1.24 * big), mul(hu, R[2] * 1.16 * big)], 1.0, { tag: 'hood' });
    sc.cone(hoodM, 'hood', hat(-0.45, 0, -0.35), add(s.neck, add(mul(F, -1.6), mul(U, -1.4))), 3.0 * big, 3.6, 1.6, { tag: 'hood' });
    // (it falls onto his shoulders round the neck: a short cowl)
    sc.cone(hoodM, 'hood', add(s.neck, mul(U, 0.4)), add(s.neck, mul(U, -1.6)), 3.6 * big, B.shoulderHalf * 0.62, 1.2, { tag: 'hood', cuts: [{ n: F, o: dot3(F, s.neck) + 1.6 }] });
    // (the opening, carved hollow before the face: the mask in it)
    sc.ell(hoodM, 'hood', hat(1.02, 0, -0.08), [mul(hf, R[0] * 0.78), mul(hl, R[1] * 0.96), mul(hu, R[2] * 0.95)], 0.5, { carve: true });
    if (look.hood === 'peaked' || look.hood === 'cowl') {
      // (its peak, falling back from the crown to a point)
      const tip = add(hat(-1.15, 0, 1.25), mul(CAPE_SWING.v, 0.1));
      sc.cone(hoodM, 'hood', hat(-0.3, 0, 0.75), tip, R[1] * 0.75, 0.35, 0.9, { tag: 'peak' });
    }
    if (look.hood === 'deep') {
      // (a deep brim over the brow, the mask's top in its shadow)
      sc.ell(hoodM, 'hood', hat(0.62, 0, 0.9), [mul(hf, R[0] * 0.5), mul(hl, R[1] * 0.98), mul(hu, R[2] * 0.26)], 0.6, { tag: 'brim' });
    }
  }
  return draw(sc, view, CANVAS3.ax, CANVAS3.ay, CANVAS3, undefined, FRIEND_RIM);
}
