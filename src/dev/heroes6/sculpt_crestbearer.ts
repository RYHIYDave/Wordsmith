// THE GLADIATOR, 02 THE CRESTBEARER, DRAWN UP TO THE GAME'S STANDARD (heroes6, 10 Dec 2026). A MOCK-UP: STILL PICTURES FOR THE
// OWNER; NOTHING OF THE GAME IMPORTS IT.
//
// His pick of the Gladiator's sketches (Strength + Dexterity): “02 Crestbearer”, a stocky shield-man in a full bronze helm with
// a red fan crest, a tall curved shield and a short sword. Shown a rough idle animated from the sketch, his words, 10 Dec 2026:
// “So you made a “rough” sketch.  And now you want to put them in the game looking like that?  There is a standard of art that
// we have developed.  These sketches need to be drawn up to our standard before they get anything else.  In fact, give me 10
// more as variations of the sprite I picked, at our level of art.”
//
// SO HE IS SCULPTED AS THE BRAWLER IS (dev/sculpt_veteran.ts, the measure of his rulebook's How art is made 10): one body of
// flesh on the heroes' bones (art/skeleton.ts), muscle melted into muscle, what he wears laid over it, each stuff inked off
// from the next with the style's indigo seam, three tones a material lit from the upper left, the friend's crisp cyan edge
// round him. On the same bones the Brawler moves on, so moves and skins can be made for him later. Ten looks of the one man
// (CREST_LOOKS): each keeps who he is (a gladiator in a crested helm, a big shield on his left arm, a short sword in his right
// fist) and changes his helm and crest, his shield's shape and what is painted on it, his sword, his arm guard and greaves,
// his colours and his build within the type. All original. What glows on him is the friend's cyan only (his sword's edges,
// the mark on his shield's boss); his bronze is dull, never a gold glow.

import type { Ramp } from '../../art/kit';
import { CYAN, BLADE } from '../../art/kit';
import type { GameView } from '../../art/skin';
import { about, add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub, trunkOf } from '../../art/skeleton';
import type { Bones, Build, Posed, Shape, Skeleton, V3 } from '../../art/skeleton';
import { Sculpt, draw, onBall, onCone } from '../sculpt';
import type { Box, Cone, Drawn, Ell, Prim } from '../sculpt';

// ---------------------------------------------------------------------------------------------
// His colours (none glows but the friend's cyan; nothing the enemy's pink, no gold that shines)

/** Skin, four men's. */
export const SKIN_TAN: Ramp = ['#341a22', '#663634', '#a0604a', '#cc8e68', '#ecbe96'];
export const SKIN_OLIVE: Ramp = ['#2a1a1e', '#55392e', '#8c6444', '#b8905e', '#dcb886'];
export const SKIN_DARK: Ramp = ['#1a0e14', '#3a2026', '#64382e', '#8c5a3e', '#b07e58'];
export const SKIN_FAIR: Ramp = ['#3a2030', '#6a4448', '#a87868', '#d4a688', '#f0d0b0'];
/** Dull bronze: helm, rims, fittings (never a gold glow). */
export const BRONZE: Ramp = ['#2a1608', '#4a2a10', '#7a4a1e', '#b0763a', '#d8a464'];
/** Bronze gone dark with age. */
export const OLD_BRONZE: Ramp = ['#1e1410', '#3a2618', '#5e4026', '#866038', '#a8844e'];
/** Iron. */
export const IRON: Ramp = ['#18181f', '#32323c', '#565662', '#848490', '#b2b2bc'];
/** Blackened iron. */
export const BLACK_IRON: Ramp = ['#0e0c14', '#1c1a26', '#302d3e', '#4c4860', '#6e6a86'];
/** The sword's steel (its edges the friend's cyan). */
export const STEEL: Ramp = ['#1c1a2c', '#3a3a56', '#706e94', '#aeacd0', '#e4e2fa'];
/** Crests and shields. */
export const RED: Ramp = ['#2e0612', '#5e0e1e', '#a01c28', '#d43a36', '#f4705a'];
export const OXBLOOD: Ramp = ['#1e0408', '#3a0a12', '#62141c', '#8a2628', '#ac4234'];
export const DEEP_BLUE: Ramp = ['#080a1e', '#121a3e', '#1e2e66', '#30488e', '#4c68b0'];
export const BLACK: Ramp = ['#08080e', '#14121c', '#221e2e', '#363044', '#4e4660'];
export const BONE: Ramp = ['#3a3428', '#6a5e4a', '#a8977a', '#d6c6a4', '#f2e6c8'];
export const GREEN: Ramp = ['#08140e', '#10261a', '#1c3e2a', '#2e5a3c', '#467850'];
export const PLUM: Ramp = ['#160818', '#2c1030', '#4a1c4c', '#6a2e68', '#8a4682'];
export const OCHRE: Ramp = ['#2a1a08', '#4e3210', '#7c5418', '#a87a2c', '#c89c48'];
/** Linen: the loincloth, the quilted arm guard, the wraps. */
export const LINEN_DIM: Ramp = ['#2e2a36', '#4e4852', '#7a7276', '#a49a96', '#c8beb6'];
export const LINEN: Ramp = ['#3a3440', '#625a64', '#948a8e', '#c2b8b2', '#e4dcd2'];
/** Leather. */
export const HIDE: Ramp = ['#1e1010', '#3a2018', '#62402a', '#8a5e3c', '#ac8052'];
const STRAP: Ramp = ['#100a0c', '#241614', '#3e281e', '#5c3e2c', '#7a583e'];
/** The inside of a shield: bare wood. */
const WOOD: Ramp = ['#1a0c08', '#341a10', '#5a3018', '#84502a', '#aa7440'];
/** Hair and beards. */
const DARK_HAIR: Ramp = ['#0e0a0e', '#1e161a', '#342622', '#4c3a30', '#665040'];
const RED_BEARD: Ramp = ['#2a0e08', '#4e1c10', '#7c3418', '#a8522a', '#c8743e'];
const GREY_BEARD: Ramp = ['#2a2834', '#4a4856', '#74727f', '#9e9ca8', '#c6c4cc'];
const EYE = '#120a16';

const sh = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, k))];

// ---------------------------------------------------------------------------------------------
// His looks

export type Helm = 'grille' | 'brim' | 'mask' | 'tvisor' | 'cheek';
export type Crest = 'fan' | 'tall' | 'across' | 'tail' | 'hook' | 'fin';
export type ShieldShape = 'scutum' | 'oval' | 'round';
export type Emblem = 'cross' | 'spine' | 'wings' | 'bolts' | 'chevron' | 'rays' | 'bands' | 'laurel' | 'crescent' | 'stripes';
export type Blade = 'gladius' | 'leaf' | 'broad' | 'sica' | 'wide';
export type Manica = 'quilt' | 'lames' | 'scale' | 'wrap';
export type Greaves = 'left' | 'both' | 'high' | 'wraps';
export type Chest = 'bare' | 'strap' | 'pauldron' | 'plate' | 'harness';

export interface CrestLook {
  id: string;
  /** Its name and its line, in plain words, for the owner. */
  name: string;
  line: string;
  /** His height, his head (a share of life, as the Brawler's) and the shape of him. */
  tall: number;
  head: number;
  shape: Shape;
  skin: Ramp;
  helm: Helm;
  helmC: Ramp;
  crest: Crest;
  crestC: Ramp;
  /** A second colour in the crest (its back half or its tips), if any. */
  crest2?: Ramp;
  shield: ShieldShape;
  shieldC: Ramp;
  emblem: Emblem;
  /** The paint of the emblem (dull, never glowing). */
  emblemC: Ramp;
  rimC: Ramp;
  /** The friend's cyan mark on the boss (as the picked sketch had). */
  mark: boolean;
  blade: Blade;
  manica: Manica;
  manicaC: Ramp;
  greaves: Greaves;
  chest: Chest;
  cloth: Ramp;
  belt: Ramp;
  /** A beard, where the helm shows it. */
  beard?: Ramp;
  /** His gladius done better (GLADII), in place of the old `blade`. */
  glad?: Gladius;
}

const STOCKY: Shape = { shoulders: 1.3, chest: 1.3, depth: 1.12, waist: 0.98, hips: 1.02, legs: 0.92, arms: 1.0, limbs: 1.28, trunk: 1.04, pad: 1.2 };

/** THE TEN: each the Crestbearer, changed. */
export const CREST_LOOKS: CrestLook[] = [
  {
    id: '01', name: 'The Crestbearer', line: 'Your pick, drawn up: bronze grille helm, red fan crest, tall red shield with the cyan mark, a short sword, a quilted arm guard.',
    tall: 56, head: 1.68, shape: STOCKY, skin: SKIN_TAN, helm: 'grille', helmC: BRONZE, crest: 'fan', crestC: RED,
    shield: 'scutum', shieldC: RED, emblem: 'cross', emblemC: BRONZE, rimC: BRONZE, mark: true,
    blade: 'gladius', manica: 'quilt', manicaC: LINEN, greaves: 'left', chest: 'bare', cloth: LINEN, belt: HIDE,
  },
  {
    id: '02', name: 'The Broad Brim', line: 'A wide-brimmed grille helm under a tall fin of red; deep blue shield with bronze wings; a guard of bronze bands.',
    tall: 56, head: 1.68, shape: STOCKY, skin: SKIN_OLIVE, helm: 'brim', helmC: BRONZE, crest: 'tall', crestC: RED,
    shield: 'scutum', shieldC: DEEP_BLUE, emblem: 'wings', emblemC: OCHRE, rimC: BRONZE, mark: true,
    blade: 'gladius', manica: 'lames', manicaC: BRONZE, greaves: 'left', chest: 'strap', cloth: LINEN, belt: BRONZE,
  },
  {
    id: '03', name: 'The Smooth Mask', line: 'An egg of polished iron with two small eye holes and a low black crest; oxblood shield, a chevron; a broad blade.',
    tall: 55, head: 1.68, shape: { ...STOCKY, shoulders: 1.36, chest: 1.36, waist: 1.04 }, skin: SKIN_DARK, helm: 'mask', helmC: IRON, crest: 'fin', crestC: BLACK,
    shield: 'scutum', shieldC: OXBLOOD, emblem: 'chevron', emblemC: BONE, rimC: IRON, mark: true,
    blade: 'broad', manica: 'quilt', manicaC: BONE, greaves: 'left', chest: 'bare', cloth: OXBLOOD, belt: STRAP,
  },
  {
    id: '04', name: 'The Old Hoplite', line: 'A bronze helm with a T-shaped face, a tall crest of red and black, a red beard below it; an oval shield, a leaf blade.',
    tall: 57, head: 1.68, shape: { ...STOCKY, waist: 0.94, legs: 0.96 }, skin: SKIN_FAIR, helm: 'tvisor', helmC: BRONZE, crest: 'tall', crestC: RED, crest2: BLACK,
    shield: 'oval', shieldC: BLACK, emblem: 'crescent', emblemC: BRONZE, rimC: BRONZE, mark: true,
    blade: 'leaf', manica: 'wrap', manicaC: LINEN, greaves: 'both', chest: 'bare', cloth: RED, belt: HIDE, beard: RED_BEARD,
  },
  {
    id: '05', name: 'The Griffin', line: 'A brimmed helm with a hooked bronze crest and a plume behind it; a round shield, rays; a curved sica; high greaves.',
    tall: 56, head: 1.68, shape: { ...STOCKY, shoulders: 1.24, chest: 1.22, waist: 0.92, legs: 0.96 }, skin: SKIN_TAN, helm: 'brim', helmC: BRONZE, crest: 'hook', crestC: PLUM,
    shield: 'round', shieldC: PLUM, emblem: 'rays', emblemC: BONE, rimC: BRONZE, mark: true,
    blade: 'sica', manica: 'scale', manicaC: BRONZE, greaves: 'high', chest: 'bare', cloth: BONE, belt: STRAP,
  },
  {
    id: '06', name: 'The Centurion', line: 'An iron helm with cheek guards and a crest from ear to ear, his face and beard seen; red shield with bronze bolts.',
    tall: 57, head: 1.68, shape: STOCKY, skin: SKIN_TAN, helm: 'cheek', helmC: IRON, crest: 'across', crestC: RED, crest2: BONE,
    shield: 'scutum', shieldC: RED, emblem: 'bolts', emblemC: OCHRE, rimC: BRONZE, mark: true,
    blade: 'gladius', manica: 'lames', manicaC: IRON, greaves: 'left', chest: 'harness', cloth: RED, belt: STRAP, beard: DARK_HAIR,
  },
  {
    id: '07', name: 'The Ironclad', line: 'Blackened iron from helm to arm, a white horsehair fan, a black shield with bone stripes; a wide, short blade.',
    tall: 56, head: 1.68, shape: { ...STOCKY, shoulders: 1.36, chest: 1.34 }, skin: SKIN_FAIR, helm: 'grille', helmC: BLACK_IRON, crest: 'fan', crestC: BONE,
    shield: 'scutum', shieldC: BLACK, emblem: 'stripes', emblemC: BONE, rimC: BLACK_IRON, mark: true,
    blade: 'wide', manica: 'lames', manicaC: IRON, greaves: 'left', chest: 'pauldron', cloth: OXBLOOD, belt: STRAP,
  },
  {
    id: '08', name: 'The Horsetail', line: 'A bronze grille helm whose red crest runs on into a long tail down his back; a green shield, a bronze spine; leaf blade.',
    tall: 56, head: 1.68, shape: { ...STOCKY, waist: 0.92, legs: 0.98, limbs: 1.2 }, skin: SKIN_DARK, helm: 'grille', helmC: BRONZE, crest: 'tail', crestC: RED,
    shield: 'scutum', shieldC: GREEN, emblem: 'spine', emblemC: BRONZE, rimC: BRONZE, mark: true,
    blade: 'leaf', manica: 'quilt', manicaC: LINEN, greaves: 'wraps', chest: 'strap', cloth: GREEN, belt: HIDE,
  },
  {
    id: '09', name: 'The Old Bull', line: 'Heavier and older: an open helm of dark, dented bronze, his grey beard seen, a worn red crest; a banded oval shield.',
    tall: 55, head: 1.7, shape: { ...STOCKY, shoulders: 1.38, chest: 1.42, depth: 1.2, waist: 1.12, hips: 1.08, legs: 0.88, limbs: 1.34 }, skin: SKIN_TAN, helm: 'cheek', helmC: OLD_BRONZE, crest: 'fan', crestC: OXBLOOD,
    shield: 'oval', shieldC: WOOD, emblem: 'bands', emblemC: IRON, rimC: IRON, mark: true,
    blade: 'broad', manica: 'quilt', manicaC: BONE, greaves: 'left', chest: 'harness', cloth: DEEP_BLUE, belt: STRAP, beard: GREY_BEARD,
  },
  {
    id: '10', name: 'The Champion', line: 'His finest: a bronze helm with a tall red and bone crest, a chest plate, a laurel on his red shield, a scaled arm guard.',
    tall: 57, head: 1.68, shape: { ...STOCKY, shoulders: 1.34, waist: 0.92 }, skin: SKIN_OLIVE, helm: 'brim', helmC: BRONZE, crest: 'tall', crestC: RED, crest2: BONE,
    shield: 'scutum', shieldC: RED, emblem: 'laurel', emblemC: OCHRE, rimC: BRONZE, mark: true,
    blade: 'gladius', manica: 'scale', manicaC: BRONZE, greaves: 'both', chest: 'plate', cloth: BONE, belt: BRONZE,
  },
];

/**
 * HIS PICK, 10 Dec 2026: “10 with the griffin’s shield.  Red tho, not purple”. The Champion as drawn, carrying the Griffin's
 * round shield and its rays, in the Champion's own red; the rays bone so they stand off the red crest; the cyan mark kept.
 */
/** The shield's red: the Champion's own red a step deeper, so that lit it stays red and never goes to pink. */
export const SHIELD_RED: Ramp = ['#24040c', '#4a0a16', '#861620', '#b0262a', '#cc4236'];
export const CREST_PICK: CrestLook = {
  ...CREST_LOOKS[9],
  id: 'pick',
  name: 'The Champion, with the Griffin\'s shield',
  line: 'His pick: the Champion as drawn, carrying the round shield with its rays, in red; bone rays, a bronze rim, the cyan mark on the boss.',
  shield: 'round',
  shieldC: SHIELD_RED,
  emblem: 'rays',
  emblemC: BONE,
  rimC: BRONZE,
};

// ---------------------------------------------------------------------------------------------
// His gladius, done better

/**
 * HIS GLADIUS (10 Dec 2026). His words of his pick: “Do a little better on the Gladius.  Besides that he’s good”. The short
 * pale spike he held is made a real short sword of the Roman kind, original in its detail: a broad straight steel blade with
 * two edges and a long point, a ridge or a groove down its middle, its steel lit from the upper left in three tones with the
 * friend's cyan only as a thin light on its two cutting edges (never a cyan blade); a hilt of a rounded guard, a ribbed grip
 * passing through his fist and a big round pommel, in the bronze and bone of his kit. A little longer than the old one, so it
 * reads at the game's size, and still a short sword. He holds it as before, low at his right hip, its point up and in at his
 * foe over his shield's edge (the grip square across his fist, as a fist holds one: his rulebook's Movement 10).
 */
export interface Gladius {
  id: string;
  name: string;
  line: string;
  /** The blade's outline: waisted a little with a long point; straight with a short point; a leaf, widest past its middle. */
  shape: 'waist' | 'straight' | 'leaf';
  /** Its length and its half-width at the guard (figure units; the old blade was 13.5 long, 1.45 at its root). */
  len: number;
  half: number;
  /** Down its middle: a raised ridge (each half its own plane of steel, lit apart), or a sunken groove (the fuller). */
  middle: 'ridge' | 'fuller';
  guardC: Ramp;
  gripC: Ramp;
  pommelC: Ramp;
  /** The fittings: the collar where the blade leaves the guard, the nut or knob at the pommel's end. */
  fitC: Ramp;
  /** The pommel: a big ball; a ball with a cap knob; a flattened onion. */
  pommel: 'ball' | 'capped' | 'onion';
}

/** The gladius's steel: plain cool steel (not the old lavender), never cyan; three tones lit and a dark beside them. */
export const GLADIUS_STEEL: Ramp = ['#14151e', '#323646', '#5e6476', '#99a0b2', '#d6dbe4'];
/** Dark wood, for a grip. */
const DARK_WOOD: Ramp = ['#140a08', '#2a160e', '#4a2a18', '#6c4226', '#8c5c36'];

export const GLADII: Gladius[] = [
  {
    id: 'A', name: 'The Champion\'s gladius (our pick)',
    line: 'A broad blade, gently waisted, running to a long point, a raised ridge down its middle; a hilt of bone: a rounded guard, a ribbed grip, a big ball pommel, with bronze fittings.',
    shape: 'waist', len: 18, half: 2.2, middle: 'ridge', guardC: BONE, gripC: BONE, pommelC: BONE, fitC: BRONZE, pommel: 'ball',
  },
  {
    id: 'B', name: 'The soldier\'s gladius',
    line: 'Straight parallel edges and a short sharp point, a sunken groove down the blade; a bronze guard and pommel, a ribbed grip of dark wood.',
    shape: 'straight', len: 17, half: 2.05, middle: 'fuller', guardC: BRONZE, gripC: DARK_WOOD, pommelC: BRONZE, fitC: BRONZE, pommel: 'capped',
  },
  {
    id: 'C', name: 'The old leaf gladius',
    line: 'A leaf of steel, widest past its middle, with a ridge to its point; a bronze guard on a bone plate, a ribbed bronze grip, a bone onion pommel.',
    shape: 'leaf', len: 18.5, half: 1.75, middle: 'ridge', guardC: BRONZE, gripC: BRONZE, pommelC: BONE, fitC: BRONZE, pommel: 'onion',
  },
];

/** His pick carrying each gladius (A, B, C). */
export const GLADIUS_LOOKS: (CrestLook & { glad: Gladius })[] = GLADII.map((g) => ({
  ...CREST_PICK,
  id: g.id,
  name: g.name,
  line: g.line,
  glad: g,
}));

// ---------------------------------------------------------------------------------------------
// His stance

/**
 * HIS GUARD, STANDING: side-on a little behind his shield, his weight sunk into soft knees, his shield foot (the left) forward;
 * the shield up before him on his left forearm, its top at his chin; the short sword low at his right hip, its point forward
 * at his foe, ready to stab out round the shield's edge; his head turned to us under the crest.
 */
export const CREST_STANCE: Partial<Bones> = {
  pz: -3.0, yaw: -18, twist: 4, bend: 7, pitch: 2, hunch: 3, shrug: 0.15, faceTurn: -22, faceUp: 2,
  lfx: 6.4, lfy: 3.0, lft: 16, lk: 22,
  rfx: -5.6, rfy: -3.8, rft: -34, rk: -22,
  lhIn: 0, lhx: 8.2, lhy: 4.2, lhz: -8.4, le: 30,
  rhIn: 0, rhx: 5.4, rhy: -2.0, rhz: -13.6, re: 26,
};

/** Where his sword points, along the figure's forward, left and up: at his foe, a little up, ready to stab. */
const SWORD_AIM: V3 = [1, -0.05, 0.42];
/**
 * Where his gladius points: up and in at his foe over the shield's edge, square across his fist. (The old aim ran it almost
 * straight at the eye from in front, so that it showed as a short spike; this way it lies across the picture from in front
 * and stands up beside him from behind.)
 */
const GLADIUS_AIM: V3 = [0.52, 0.5, 0.68];

// ---------------------------------------------------------------------------------------------
// The figure

/** The eye of the game's camera, as the figure is built (before it is truly turned). */
function eyeFor(turn: number): V3 {
  const e: V3 = norm([0.612, -0.612, 0.5]);
  const a = (-turn * Math.PI) / 180;
  return [e[0] * Math.cos(a) - e[1] * Math.sin(a), e[0] * Math.sin(a) + e[1] * Math.cos(a), e[2]];
}

type Cut = { n: V3; o: number };
const keepBelow = (n: V3, through: V3): Cut => ({ n, o: dot(n, through) });
const FLOOR_CUT: Cut = { n: [0, 0, -1], o: 0 };

export interface CrestFigure {
  sc: Sculpt;
  s: Skeleton;
  B: Build;
  /** Where his shield and his gladius are (figure units, before he is turned), for a film's checks: nothing passes through. */
  geo: CrestGeo;
}
/** His shield (its middle, its face's way out SN, across SA to his left, up SV, its half-width) and his sword's blade (root, along P, its edges along ACR, its flats along NB). */
export interface CrestGeo {
  shieldC: V3;
  SN: V3;
  SA: V3;
  SV: V3;
  Wh: number;
  Hh: number;
  root: V3;
  P: V3;
  ACR: V3;
  NB: V3;
  len: number;
  half: number;
}
/**
 * WHAT A FILM OF HIM MOVES OVER AND ABOVE HIS BONES (heroes6 idle, 11 Dec 2026; none of it given, he is as his stills): `wrist`, the
 * sword hand turned over about the forearm (degrees: the fist and the grip in it turn together, as a real wrist turns); `swing`,
 * how the loincloth's flaps are blown from hanging (the way his hips have moved, lagged: loose things follow), figure axes;
 * `sway`, how the crest's horsehair is thrown (the same, for the tips of the crest).
 */
export interface CrestMore {
  wrist?: number;
  /** (18 Dec 2026) THE WRIST COCKED toward the little finger, degrees: the grip lies slanted across a real palm, so as the wrist
   * bends that way the blade comes round from square across the fist into the forearm's line, as in a thrust or a sword thrown
   * up to the sky. 0: square across, as he was drawn. A real hand gives the slant of the grip and the wrist's bend together:
   * up to about 80. */
  cock?: number;
  /** (18 Dec 2026, his tap) the loincloth shaded as cloth when his hips tip up to the eye in a lunge: no top light, a fold, darker under. Off in his stance and run, as approved. */
  clothShade?: boolean;
  /** (18 Dec 2026, for measuring and mending only) each fist painted flat: the right #ff00ff, the left #00ff00. */
  handMark?: boolean;
  swing?: V3;
  sway?: V3;
}
/** A turned about the unit axis k by `deg` degrees. */
const turnAbout = (v: V3, k: V3, deg: number): V3 => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const sn = Math.sin(a);
  return add(add(mul(v, c), mul(cross(k, v), sn)), mul(k, dot(k, v) * (1 - c)));
};

/** THE CRESTBEARER, sculpted in one of his looks; `turn`: truly turned, degrees to his left (90: from behind). */
export function sculptCrestbearer(look: CrestLook, turn = 0, bones: Partial<Bones> = CREST_STANCE, more: CrestMore = {}): CrestFigure {
  const B = buildOf(look.tall, look.head, look.shape);
  const q: Posed = { ...standing(B), ...bones } as Posed;
  const s = solve(B, q);
  // (HIS SWORD ELBOW KEPT OUT OF HIS BACK, 18 Dec 2026, the second checker's look from behind: "Either his arm is drawn through
  // his back, or armour sits on his back where nothing is worn". Where his right elbow lies behind him nearer his spine than
  // his flank, the upper arm and its sleeve lay pressed into his back and showed across it. So there, the elbow is swung out
  // about the line from shoulder to hand, to his side, as a real elbow goes: the hand, the blade and the bones' lengths are
  // just as they were, and every pose whose elbow is already clear is untouched. His pick only.)
  // (the fist and the blade keep their aim from the forearm's line as posed: the mend moves the arm, never the sword)
  const elbowRAim: V3 = s.elbowR;
  if (look.id === 'gladiator') {
    const sp = lerp3(s.waist, s.neck, 0.5);
    const [sf, sl] = s.upper;
    const side = (e: V3): number => -dot(sub(e, sp), sl);
    const behind = (e: V3): boolean => dot(sub(e, sp), sf) < 0;
    // (the elbow brought to his flank, no further behind him than BACK, and out to his side at least FLANK)
    const FLANK = 9.6;
    const BACK = -1.5;
    // (and never bent its wrong way: the forearm never folds back behind the line of the upper arm, as the film's check asks)
    const bendsRight = (e: V3): boolean => {
      const ua = norm(sub(e, s.shoulderR));
      const fa = norm(sub(s.handR, e));
      const fold = sub(fa, mul(ua, dot(fa, ua)));
      return len(cross(ua, fa)) <= 0.08 || dot(norm(fold), s.chest[0]) >= -0.5;
    };
    const ok = (e: V3): boolean => dot(sub(e, sp), sf) >= BACK && side(e) >= FLANK && bendsRight(e);
    if (behind(s.elbowR) && dot(sub(s.elbowR, sp), sf) < BACK) {
      const k = norm(sub(s.handR, s.shoulderR));
      const turned = (deg: number): V3 => add(s.shoulderR, turnAbout(sub(s.elbowR, s.shoulderR), k, deg));
      let best = s.elbowR;
      for (let d = 1; d <= 90; d++) {
        const a = turned(d);
        const b = turned(-d);
        if (ok(a)) {
          best = a;
          break;
        }
        if (ok(b)) {
          best = b;
          break;
        }
      }
      (s as { elbowR: V3 }).elbowR = best;
    }
  }
  const sc = new Sculpt();
  sc.spin = turn;
  const [f, l, u] = s.upper;
  const [ribs, belly, pel] = trunkOf(B, s);
  const [rf, rl, ru] = ribs.r;
  const eye = eyeFor(turn);
  const far = (pt: V3): boolean => dot(sub(pt, s.pelvis), eye) < -2.2;
  const farPiece = (piece: string): boolean => (piece === 'armL' ? far(s.elbowL) : piece === 'armR' ? far(s.elbowR) : piece === 'legL' ? far(s.kneeL) : piece === 'legR' ? far(s.kneeR) : false);
  const dk = (piece: string): number => (farPiece(piece) ? 1 : 0);
  const UP: V3 = [0, 0, 1];
  const SK = look.skin;

  // THE HEAD'S OWN MEASURE
  const [hf, hl, hu] = s.face;
  const R = B.headR;
  const at = (fw: number, lf: number, up: number): V3 => add(s.head, add(mul(hf, R[0] * fw), add(mul(hl, R[1] * lf), mul(hu, R[2] * up))));
  const onHead = (pt: V3): V3 => {
    const v = sub(pt, s.head);
    return [dot(v, hf) / R[0], dot(v, hl) / R[1], dot(v, hu) / R[2]];
  };
  const onChest = (pt: V3): V3 => {
    const v = sub(pt, ribs.c);
    return [dot(v, rl), dot(v, ru), dot(v, rf)];
  };

  // ---- SKIN: the muscles' cuts drawn so they read, as the Brawler's are ----
  const skin = sc.mat({
    ramp: SK,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const k = dk(h.prim.piece);
      if (h.prim.piece === 'head') {
        const [fw, lf, up] = onHead(h.p);
        if (tg !== 'neck' && fw > 0.38 && up < 0.32 && up > -0.8) return sh(SK, Math.max(2, h.tone + 1) - (Math.abs(lf) > 0.62 ? 1 : 0));
        return null;
      }
      if (h.prim.piece === 'torso') {
        const [a, b, c] = onChest(h.p);
        if (c > ribs.h[0] * 0.3 && Math.abs(a) < 0.45 && b > -1.5 && b < ribs.h[2] * 0.8) return sh(SK, h.tone - 1);
        if (tg === 'pec') {
          const pb = onBall(h.prim as Ell, h.p);
          if (pb[2] < -0.68 && pb[0] > 0.15) return sh(SK, h.tone - 1 - k);
        }
        if (tg === 'abs') {
          const ab = onBall(h.prim as Ell, h.p);
          if (ab[0] > 0.2) {
            if (Math.abs(ab[1]) < 0.1) return sh(SK, h.tone - 1);
            if (Math.abs(ab[1]) < 0.75 && (Math.abs(ab[2] - 0.3) < 0.07 || Math.abs(ab[2] + 0.18) < 0.07)) return sh(SK, h.tone - 1);
          }
        }
        if (c > ribs.h[0] * 0.2 && !k) return sh(SK, Math.max(2, h.tone + 1));
      }
      if (h.prim.piece.startsWith('arm') && (tg === 'fore' || tg === 'foreBulge')) {
        const ob = tg === 'fore' ? onCone(h.prim as Cone, h.p, u) : null;
        const t = ob ? ob.t : 0.5;
        const ar = ob ? ob.around : 0;
        const vein = ar - (0.5 + 0.35 * Math.sin(t * 9.0));
        if (ob && t > 0.1 && t < 0.9 && Math.abs(vein) < 0.12) return sh(SK, h.tone - 1 - k);
      }
      return k ? sh(SK, h.tone - 1) : null;
    },
  });

  // THE TRUNK: a heavy fighter's: a deep chest, broad shoulders, a thick waist of muscle over the belt
  const T0 = sc.prims.length;
  sc.ell(skin, 'torso', ribs.c, [mul(rf, ribs.h[0] * 0.95), mul(rl, ribs.h[1] * 0.98), mul(ru, ribs.h[2] * 1.0)], 2.2, { tag: 'ribs' });
  sc.ell(skin, 'torso', add(ribs.c, mul(ru, ribs.h[2] * 0.42)), [mul(rf, ribs.h[0] * 0.86), mul(rl, ribs.h[1] * 1.08), mul(ru, ribs.h[2] * 0.55)], 2.2, { tag: 'ribs' });
  sc.ell(skin, 'torso', add(belly.c, mul(belly.r[0], 0.2)), [mul(belly.r[0], belly.h[0] * 0.98), mul(belly.r[1], belly.h[1] * 0.98), mul(belly.r[2], belly.h[2] * 1.05)], 2.2, { tag: 'belly' });
  sc.ell(skin, 'torso', add(belly.c, add(mul(belly.r[0], belly.h[0] * 0.55), mul(belly.r[2], 0.9))), [mul(belly.r[0], 1.7), mul(belly.r[1], belly.h[1] * 0.64), mul(belly.r[2], belly.h[2] * 1.0)], 1.1, { tag: 'abs' });
  for (const side of [1, -1]) sc.ell(skin, 'torso', add(belly.c, add(mul(belly.r[1], side * belly.h[1] * 0.8), mul(belly.r[2], -0.6))), [mul(belly.r[0], 2.2), mul(belly.r[1], 1.5), mul(belly.r[2], 3.0)], 1.4, { tag: 'oblique' });
  sc.ell(skin, 'torso', add(s.neck, add(mul(u, -2.5), mul(f, -0.8))), [mul(f, ribs.h[0] * 0.7), mul(l, B.shoulderHalf * 0.86), mul(u, 3.0)], 2.2, { tag: 'yoke' });
  for (const side of [1, -1]) {
    const shd = side > 0 ? s.shoulderL : s.shoulderR;
    sc.cone(skin, 'torso', add(s.neck, add(mul(u, 0.4), mul(f, -1.0))), add(shd, add(mul(u, 0.9), mul(f, -0.6))), 2.6, 1.9, 1.8, { tag: 'trap' });
    const pc = add(ribs.c, add(mul(rf, ribs.h[0] * 0.62), add(mul(rl, side * ribs.h[1] * 0.44), mul(ru, ribs.h[2] * 0.4))));
    sc.ell(skin, 'torso', pc, [mul(rf, 2.6), mul(rl, 3.9), mul(ru, 2.8)], 1.0, { tag: 'pec' });
    const lat = add(ribs.c, add(mul(rf, -ribs.h[0] * 0.2), add(mul(rl, side * ribs.h[1] * 0.86), mul(ru, -ribs.h[2] * 0.12))));
    sc.ell(skin, 'torso', lat, [mul(rf, 3.0), mul(rl, 2.3), mul(ru, 4.6)], 1.6, { tag: 'lat' });
  }
  const trunkPrims: Prim[] = sc.prims.slice(T0);
  sc.cone(skin, 'head', add(s.neck, mul(u, -1.6)), s.skull, 3.0, 2.6, 1.6, { tag: 'neck' });

  // THE ARMS: the left bare (behind his shield), the right in its guard (the manica) from shoulder to wrist
  const armOf = (side: 'L' | 'R') => {
    const shd = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const out = mul(l, side === 'L' ? 1 : -1);
    const ud = norm(sub(el, shd));
    const uo = norm(sub(out, mul(ud, dot(out, ud))), f);
    const ufr0 = norm(sub(f, mul(ud, dot(f, ud))), u);
    const ufr = norm(sub(ufr0, mul(uo, dot(ufr0, uo))), norm(cross(ud, uo)));
    const dOut = norm(sub(uo, mul(f, dot(uo, f))), out);
    const dUp0 = norm(cross(f, dOut), u);
    const dUp = dot(dUp0, u) < 0 ? mul(dUp0, -1) : dUp0;
    const fd = norm(sub(ha, el));
    const fo = norm(sub(out, mul(fd, dot(out, fd))), f);
    return { shd, el, ha, out, ud, uo, ufr, dOut, dUp, fd, fo };
  };
  for (const side of ['L', 'R'] as const) {
    const A = armOf(side);
    const piece = `arm${side}`;
    sc.ell(skin, piece, add(A.shd, add(mul(u, -0.2), mul(A.uo, 1.2))), [mul(f, 3.4), mul(A.dOut, 3.2), mul(A.dUp, 3.3)], 1.2, { tag: 'delt' });
    sc.cone(skin, piece, A.shd, A.el, 3.0, 2.3, 1.4, { tag: 'upper' });
    sc.ell(skin, piece, add(lerp3(A.shd, A.el, 0.54), mul(A.ufr, 1.2)), [mul(A.ud, 3.4), mul(A.uo, 2.4), mul(A.ufr, 2.4)], 0.9, { tag: 'bicep' });
    sc.ell(skin, piece, add(lerp3(A.shd, A.el, 0.42), mul(A.ufr, -1.0)), [mul(A.ud, 3.6), mul(A.uo, 2.3), mul(A.ufr, 2.2)], 0.9, { tag: 'tricep' });
    sc.cone(skin, piece, A.el, lerp3(A.el, A.ha, 0.8), 2.7, 1.85, 1.2, { tag: 'fore' });
    sc.ell(skin, piece, add(lerp3(A.el, A.ha, 0.25), mul(A.fo, 0.6)), [mul(A.fd, 3.1), mul(A.fo, 2.5), mul(norm(cross(A.fd, A.fo)), 2.3)], 1.0, { tag: 'foreBulge' });
  }

  // THE LEGS
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const piece = `leg${side}`;
    const [lH, lK, lA] = B.legR;
    sc.cone(skin, piece, hip, knee, lH * 1.08, lK * 1.02, 1.5, { tag: 'thigh' });
    const td = norm(sub(knee, hip));
    const to = norm(sub(f, mul(td, dot(f, td))), [1, 0, 0]);
    sc.ell(skin, piece, add(lerp3(hip, knee, 0.42), mul(to, 1.2)), [mul(td, 4.6), mul(to, 2.7), mul(norm(cross(td, to)), 2.9)], 1.2, { tag: 'quad' });
    sc.cone(skin, piece, knee, ankle, lK * 0.98, lA * 0.95, 1.2, { tag: 'shin' });
    const sd = norm(sub(ankle, knee));
    const so = norm(sub(f, mul(sd, dot(f, sd))), [1, 0, 0]);
    sc.ell(skin, piece, add(lerp3(knee, ankle, 0.3), mul(so, -1.2)), [mul(sd, 3.5), mul(so, 2.3), mul(norm(cross(sd, so)), 2.2)], 1.1, { tag: 'calf' });
  }

  // THE FEET: bare and broad, flat on the sand
  const feet: { side: 'L' | 'R'; c: V3; fd: V3; fs: V3; up: V3; half: number }[] = [];
  for (const side of ['L', 'R'] as const) {
    const heel = side === 'L' ? s.heelL : s.heelR;
    const ball = side === 'L' ? s.toeL : s.toeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const fd = norm(sub(ball, heel));
    const fs = norm(cross([0, 0, 1], fd), [0, 1, 0]);
    let up = norm(cross(fd, fs));
    if (up[2] < 0) up = mul(up, -1);
    const half = len(sub(ball, heel)) * 0.5;
    const fh = norm([fd[0], fd[1], 0], fd);
    let c = add(lerp3(heel, ball, 0.5), mul(up, 0.9));
    let tc = add(ball, add(mul(fh, 1.1), [0, 0, 0.8]));
    const low = Math.min(c[2] - Math.abs(fd[2]) * (half + 0.3) - Math.abs(fs[2]) * 1.7 - Math.abs(up[2]) * 1.05, tc[2] - 0.8);
    if (low < 0) {
      c = add(c, [0, 0, -low]);
      tc = add(tc, [0, 0, -low]);
    }
    const piece = `leg${side}`;
    sc.box(skin, piece, c, [mul(fd, half + 0.3), mul(fs, 1.7), mul(up, 1.05)], 0.9, 1.2, { tag: 'foot', cuts: [FLOOR_CUT] });
    sc.ell(skin, piece, tc, [mul(fh, 1.5), mul(fs, 1.75), [0, 0, 0.8]], 0.8, { tag: 'toes', cuts: [FLOOR_CUT] });
    sc.cone(skin, piece, ankle, add(c, mul(fd, -half * 0.3)), B.legR[2] * 0.95, 1.6, 1.0, { tag: 'instep', cuts: [FLOOR_CUT] });
    feet.push({ side, c, fd, fs, up, half });
  }

  // THE HEAD under the helm: skull, a heavy jaw, brow and nose (seen where the helm is open)
  const skullC = at(-0.12, 0, 0.04);
  sc.ell(skin, 'head', skullC, [mul(hf, R[0] * 0.86), mul(hl, R[1] * 0.94), mul(hu, R[2] * 0.8)], 1.2, { tag: 'skull' });
  sc.box(skin, 'head', at(0.26, 0, -0.44), [mul(hf, R[0] * 0.62), mul(hl, R[1] * 0.74), mul(hu, R[2] * 0.42)], 1.6, 1.6, { tag: 'jaw' });
  sc.ell(skin, 'head', at(0.68, 0, 0.22), [mul(hf, R[0] * 0.32), mul(hl, R[1] * 0.84), mul(hu, R[2] * 0.2)], 0.9, { tag: 'brow' });
  sc.cone(skin, 'head', at(0.84, 0.02, 0.12), at(1.06, -0.04, -0.16), 0.75, 0.95, 0.6, { tag: 'nose' });

  // ---- THE LOINCLOTH, THE BELT ----
  const clothM = sc.mat({
    ramp: look.cloth,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      if (tg === 'flap' && h.prim.k === 'box') {
        const b = onBall(h.prim as Box, h.p);
        if (b[2] < -0.82) return sh(look.cloth, h.tone - 1);
        if (Math.sin(b[1] * 5.5 + 0.4) > 0.75) return sh(look.cloth, h.tone - 1);
        if (Math.abs(b[1]) > 0.84) return sh(look.cloth, h.tone - 1);
      }
      if (more.clothShade && (tg === 'seat' || tg === 'flap')) {
        // (three tones and no top light; a fold across; darker under the hips)
        let t = Math.min(3, h.tone);
        if (h.p[2] < pel.c[2] - 0.6) t -= 1;
        if (Math.sin(h.p[2] * 1.7 + (h.p[0] + h.p[1]) * 0.6) > 0.55) t -= 1;
        return sh(look.cloth, Math.max(1, t));
      }
      if (tg === 'seat' && (h.x * 3 + h.y * 2) % 7 === 0) return sh(look.cloth, h.tone - 1);
      return null;
    },
  });
  sc.ell(clothM, 'hips', pel.c, [mul(pel.r[0], pel.h[0] + 0.8), mul(pel.r[1], pel.h[1] + 0.7), mul(pel.r[2], pel.h[2] + 0.4)], 1.4, { tag: 'seat' });
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    sc.cone(clothM, `leg${side}`, add(hip, mul(s.hips[2], 0.8)), lerp3(hip, knee, 0.24), B.legR[0] * 1.12 + 0.6, B.legR[0] * 1.1 + 0.4, 1.2, { tag: 'seat' });
  }
  const beltC = add(belly.c, mul(belly.r[2], -belly.h[2] * 0.62));
  // the flap before him, hanging from the belt to halfway down his thighs, and one behind
  {
    const hipF = norm([s.hips[0][0], s.hips[0][1], 0]);
    const acrossP = norm(cross(UP, hipF));
    for (const sgn of [1, -1]) {
      const fwd = mul(hipF, sgn);
      const top = add(beltC, mul(fwd, (sgn > 0 ? belly.h[0] : pel.h[0]) + 1.1));
      const drop = B.thigh * (sgn > 0 ? 0.5 : 0.42);
      const hang = norm(add(add(mul(UP, -1), mul(fwd, 0.18)), more.swing ?? [0, 0, 0]));
      sc.box(clothM, 'hips', add(top, mul(hang, drop * 0.5)), [mul(norm(cross(acrossP, hang)), 0.45), mul(acrossP, B.pelvisHalf * 0.55), mul(hang, drop * 0.5)], 0.35, 0.5, { tag: 'flap' });
    }
  }
  const beltM = sc.mat({
    ramp: look.belt,
    paint: (h) => {
      if (h.prim.tag !== 'belt') return null;
      // its plates or its stitching: a seam every few pixels across it, a lit edge top and bottom
      const v = dot(sub(h.p, beltC), belly.r[2]);
      if (Math.abs(v) > 1.55) return sh(look.belt, h.tone - 1);
      if (Math.abs(v) > 1.25) return sh(look.belt, h.tone + 1);
      if (h.x % 4 === 0) return sh(look.belt, h.tone - 1);
      return null;
    },
  });
  sc.ell(beltM, 'hips', beltC, [mul(belly.r[0], belly.h[0] * 0.98 + 1.2), mul(belly.r[1], belly.h[1] * 0.98 + 1.1), mul(belly.r[2], 1.9)], 0.3, { tag: 'belt' });

  // ---- HIS CHEST: bare, or a strap, a shoulder plate, a chest plate, a harness ----
  const helmM = sc.mat({
    ramp: look.helmC,
    crease: 0.6,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      if (h.prim.piece === 'helm' || h.prim.piece === 'crest') return helmPaint(h.p, tg, h.tone, h.x, h.y);
      if (tg === 'pauldron') {
        const b = onBall(h.prim as Box, h.p);
        if (Math.abs(((b[0] + 1) * 2) % 1 - 0.5) < 0.12) return sh(look.helmC, h.tone - 1);
      }
      if (tg === 'plate') {
        const b = onBall(h.prim as Box, h.p);
        if (Math.abs(b[1]) > 0.8 || Math.abs(b[2]) > 0.8) return sh(look.helmC, h.tone - 1);
        if (Math.abs(b[1]) < 0.12 && b[0] > 0) return sh(look.helmC, h.tone + 1);
      }
      return null;
    },
  });
  const strapM = sc.mat({ ramp: STRAP, paint: (h) => ((h.x + h.y) % 5 === 0 ? sh(STRAP, h.tone + 1) : null) });
  /** A strap laid over the trunk from `a` to `b` (on its skin), lifted `lift` off it. */
  const strapOver = (a: V3, b: V3, r: number, lift: number): void => {
    const pts: V3[] = [];
    for (let i = 0; i <= 6; i++) {
      const p = lerp3(a, b, i / 6);
      const fromSpine = sub(p, lerp3(s.waist, s.neck, 0.5));
      const al = dot(fromSpine, f);
      const sd = dot(fromSpine, l);
      const out = norm(add(mul(f, al), mul(l, sd)));
      const reach = Math.hypot(al, sd);
      const want = Math.max(reach, ribs.h[0] * 0.98 + 1.0 + lift);
      pts.push(add(p, mul(out, want - reach + lift)));
    }
    for (let i = 0; i < 6; i++) sc.cone(strapM, 'torso', pts[i], pts[i + 1], r, r, 0.3, { tag: 'strap' });
  };
  const chestPt = (side: number, up: number, fwd: number): V3 => add(ribs.c, add(mul(rf, fwd), add(mul(rl, side), mul(ru, up))));
  if (look.chest === 'strap' || look.chest === 'harness') {
    // over his left shoulder, across his chest, to his right hip
    strapOver(add(s.shoulderL, add(mul(u, 1.6), mul(l, -1.6))), add(beltC, add(mul(belly.r[1], -belly.h[1] * 0.8), mul(belly.r[0], belly.h[0] * 0.4))), 0.75, 0.25);
    strapOver(add(s.shoulderL, add(mul(u, 1.6), mul(l, -1.6))), add(chestPt(ribs.h[1] * 0.6, -ribs.h[2] * 0.9, -ribs.h[0] * 0.9), mul(ru, 0)), 0.75, 0.25);
  }
  if (look.chest === 'harness') {
    strapOver(add(s.shoulderR, add(mul(u, 1.6), mul(l, 1.6))), add(beltC, add(mul(belly.r[1], belly.h[1] * 0.8), mul(belly.r[0], belly.h[0] * 0.4))), 0.75, 0.25);
    // the ring where they cross, dull metal
    sc.ell(helmM, 'torso', chestPt(0, ribs.h[2] * 0.05, ribs.h[0] + 1.5), [mul(rf, 0.7), mul(rl, 1.3), mul(ru, 1.3)], 0.2, { tag: 'ring' });
  }
  if (look.chest === 'plate') {
    // a chest plate, square-shouldered, a keel down it, on two straps over the shoulders
    sc.box(helmM, 'torso', chestPt(0, ribs.h[2] * 0.25, ribs.h[0] * 0.82 + 0.8), [mul(rf, 1.3), mul(rl, ribs.h[1] * 0.66), mul(ru, ribs.h[2] * 0.62)], 1.2, 0.5, { tag: 'plate' });
    for (const sd of [1, -1]) strapOver(add(sd > 0 ? s.shoulderL : s.shoulderR, add(mul(u, 1.6), mul(l, -sd * 1.4))), chestPt(sd * ribs.h[1] * 0.5, ribs.h[2] * 0.75, ribs.h[0] * 0.9), 0.6, 0.6);
  }

  // ---- THE SWORD ARM'S GUARD: the manica, from his shoulder to his wrist ----
  const AR = armOf('R');
  const manM = sc.mat({
    ramp: look.manicaC,
    crease: 0.5,
    paint: (h) => {
      const c = h.prim;
      const k = dk(c.piece);
      if (c.k === 'cone' && (c.tag === 'manica' || c.tag === 'wrap')) {
        const { t, around } = onCone(c as Cone, h.p, u);
        const L = len(sub(c.b, c.a));
        const along = t * L;
        if (look.manica === 'quilt') {
          if (Math.floor(along / 1.25) % 2 === 0) return sh(look.manicaC, h.tone - 1 - k);
        } else if (look.manica === 'lames') {
          const fr = (along / 2.1) % 1;
          if (fr < 0.28) return sh(look.manicaC, h.tone - 1 - k);
          if (fr > 0.82) return sh(look.manicaC, h.tone + 1 - k);
        } else if (look.manica === 'scale') {
          const row = Math.floor(along / 1.5);
          if ((h.x + row * 2) % 3 === 0 || (along / 1.5) % 1 < 0.3) return sh(look.manicaC, h.tone - 1 - k);
        } else if (Math.floor(t * 9 + around / 1.6) % 2 === 0) return sh(look.manicaC, h.tone - 1 - k);
      }
      if (c.tag === 'manicaB' || c.tag === 'wrapB') {
        // over the shoulder and the swell of the arm the same bands run on, as rows across it
        if (look.manica === 'quilt' && h.y % 3 === 0) return sh(look.manicaC, h.tone - 1 - k);
        if (look.manica === 'lames' && h.y % 3 === 0) return sh(look.manicaC, h.tone - 1 - k);
        if (look.manica === 'lames' && h.y % 3 === 1) return sh(look.manicaC, h.tone + 1 - k);
        if (look.manica === 'scale' && ((h.x + (Math.floor(h.y / 2) % 2)) % 2 === 0)) return sh(look.manicaC, h.tone - 1 - k);
      }
      return k ? sh(look.manicaC, h.tone - 1) : null;
    },
  });
  {
    const pad = look.manica === 'wrap' ? 0.35 : 0.6;
    // the upper arm (over the delt, the biceps and triceps), the forearm down to the wrist
    const top = look.manica === 'wrap' ? lerp3(AR.el, AR.ha, 0.05) : add(AR.shd, mul(AR.ud, -0.6));
    if (look.manica !== 'wrap') {
      sc.cone(manM, 'armR', top, AR.el, 3.6 + pad, 2.9 + pad, 0.6, { tag: 'manica' });
      sc.ell(manM, 'armR', add(lerp3(AR.shd, AR.el, 0.54), mul(AR.ufr, 1.2)), [mul(AR.ud, 3.4 + pad), mul(AR.uo, 2.4 + pad), mul(AR.ufr, 2.4 + pad)], 0.6, { tag: 'manicaB' });
      sc.ell(manM, 'armR', add(lerp3(AR.shd, AR.el, 0.42), mul(AR.ufr, -1.0)), [mul(AR.ud, 3.6 + pad), mul(AR.uo, 2.3 + pad), mul(AR.ufr, 2.2 + pad)], 0.6, { tag: 'manicaB' });
      sc.ell(manM, 'armR', add(AR.shd, add(mul(u, -0.4), mul(AR.uo, 1.0))), [mul(f, 3.3 + pad * 0.5), mul(AR.dOut, 3.0 + pad * 0.5), mul(AR.dUp, 3.0 + pad * 0.5)], 0.9, { tag: 'manicaB' });
      sc.cone(manM, 'armR', AR.el, lerp3(AR.el, AR.ha, 0.84), 2.7 + pad, 1.9 + pad, 0.6, { tag: 'manica' });
      sc.ell(manM, 'armR', add(lerp3(AR.el, AR.ha, 0.25), mul(AR.fo, 0.6)), [mul(AR.fd, 3.1 + pad), mul(AR.fo, 2.5 + pad), mul(norm(cross(AR.fd, AR.fo)), 2.3 + pad)], 0.6, { tag: 'manicaB' });
    } else {
      sc.cone(manM, 'armR', top, lerp3(AR.el, AR.ha, 0.84), 2.7 + pad, 1.9 + pad, 0.5, { tag: 'wrap' });
      sc.ell(manM, 'armR', add(lerp3(AR.el, AR.ha, 0.25), mul(AR.fo, 0.6)), [mul(AR.fd, 3.1 + pad), mul(AR.fo, 2.5 + pad), mul(norm(cross(AR.fd, AR.fo)), 2.3 + pad)], 0.5, { tag: 'wrapB' });
    }
  }
  {
    // the straps that bind it on: round the top of the arm and round the wrist
    const lace = sc.mat({ ramp: STRAP });
    if (look.manica !== 'wrap') sc.cone(lace, 'armR', lerp3(AR.shd, AR.el, 0.22), lerp3(AR.shd, AR.el, 0.3), 3.6 + 0.9, 3.5 + 0.9, 0.15, { tag: 'band' });
    sc.cone(lace, 'armR', lerp3(AR.el, AR.ha, 0.72), lerp3(AR.el, AR.ha, 0.8), 2.0 + 0.9, 1.95 + 0.9, 0.15, { tag: 'band' });
  }
  if (look.chest === 'pauldron' || look.manica === 'lames' || look.manica === 'scale') {
    // a shoulder plate over the manica's top, curved over the point of his shoulder
    const big = look.chest === 'pauldron' ? 1.35 : 1;
    for (let i = 0; i < 2; i++) {
      const n = norm(add(mul(u, 1), mul(AR.out, 0.3 + i * 0.8)));
      const t2 = norm(cross(n, f));
      const c = add(AR.shd, add(mul(u, 2.6 * big - i * 1.6), mul(AR.out, 0.8 + i * 1.0)));
      sc.box(helmM, 'armR', c, [mul(f, (3.6 - i * 0.3) * big), mul(t2, (3.0 - i * 0.3) * big), mul(n, 0.7)], 0.6, 0.25, { tag: 'pauldron' });
    }
  }
  // the left forearm: a leather bracer where the shield's straps bear
  const AL = armOf('L');
  const bracM = sc.mat({ ramp: HIDE, paint: (h) => (h.prim.k === 'cone' && (onCone(h.prim as Cone, h.p, u).t < 0.12 || onCone(h.prim as Cone, h.p, u).t > 0.88) ? sh(HIDE, h.tone - 1) : null) });
  sc.cone(bracM, 'armL', lerp3(AL.el, AL.ha, 0.3), lerp3(AL.el, AL.ha, 0.86), 2.5, 2.2, 0.4, { tag: 'bracer', cuts: [keepBelow(mul(AL.fd, -1), lerp3(AL.el, AL.ha, 0.34))] });

  // ---- THE GREAVES AND WRAPS ----
  const greaveSides: ('L' | 'R')[] = look.greaves === 'left' ? ['L'] : look.greaves === 'wraps' ? [] : ['L', 'R'];
  const wrapM = sc.mat({
    ramp: LINEN_DIM,
    paint: (h) => {
      if (h.prim.k === 'cone') {
        const { t, around } = onCone(h.prim as Cone, h.p, f);
        if (Math.floor(t * 6 + around / 1.7) % 2 === 0) return sh(LINEN_DIM, h.tone - 1 - dk(h.prim.piece));
      }
      return dk(h.prim.piece) ? sh(LINEN_DIM, h.tone - 1) : null;
    },
  });
  const greaveM = sc.mat({
    ramp: look.helmC,
    crease: 0.6,
    paint: (h) => {
      const k = dk(h.prim.piece);
      if (h.prim.tag === 'greave' && h.prim.k === 'cone') {
        const { t, around } = onCone(h.prim as Cone, h.p, f);
        // the ridge down its front, lit; the rolled rims
        if (Math.abs(around) < 0.22) return sh(look.helmC, h.tone + 1 - k);
        if (t > 0.92 || t < 0.05) return sh(look.helmC, h.tone - 1 - k);
      }
      return k ? sh(look.helmC, h.tone - 1) : null;
    },
  });
  for (const side of ['L', 'R'] as const) {
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const hip = side === 'L' ? s.hipL : s.hipR;
    const piece = `leg${side}`;
    const [, lK, lA] = B.legR;
    const sd = norm(sub(ankle, knee));
    const so = norm(sub(f, mul(sd, dot(f, sd))), [1, 0, 0]);
    // the padded wrap, from the knee down, where no greave is
    if (!greaveSides.includes(side)) sc.cone(wrapM, piece, lerp3(knee, ankle, 0.02), lerp3(knee, ankle, 0.96), lK * 0.98 + 0.5, lA * 0.98 + 0.55, 0.4, { tag: 'wrap', cuts: [FLOOR_CUT] });
    if (!greaveSides.includes(side)) sc.ell(wrapM, piece, add(lerp3(knee, ankle, 0.3), mul(so, -1.2)), [mul(sd, 3.5 + 0.5), mul(so, 2.3 + 0.5), mul(norm(cross(sd, so)), 2.2 + 0.5)], 0.5, { tag: 'wrapB' });
    if (!greaveSides.includes(side)) continue;
    const high = look.greaves === 'high';
    const g0 = high ? lerp3(hip, knee, 0.6) : lerp3(knee, ankle, -0.02);
    sc.cone(greaveM, piece, lerp3(knee, ankle, 0.08), lerp3(knee, ankle, 0.9), lK * 0.98 + 1.25, lA * 0.98 + 1.0, 0.5, { tag: 'greave', cuts: [FLOOR_CUT] });
    sc.ell(greaveM, piece, add(lerp3(knee, ankle, 0.3), mul(so, -1.2)), [mul(sd, 3.5 + 1.1), mul(so, 2.3 + 1.1), mul(norm(cross(sd, so)), 2.2 + 1.1)], 0.5, { tag: 'greaveB', cuts: [keepBelow(mul(sd, -1), lerp3(knee, ankle, 0.1))] });
    // the knee's cap, and for the high greaves the thigh's plate above it
    const kf = norm(add(norm(sub(f, mul(norm(sub(knee, hip)), dot(f, norm(sub(knee, hip)))))), so), f);
    sc.ell(greaveM, piece, add(knee, mul(kf, lK * 0.5)), [mul(kf, 1.6), mul(norm(cross(kf, sd)), lK + 1.2), mul(norm(add(norm(sub(knee, hip)), sd)), lK + 1.4)], 0.4, { tag: 'kneecap' });
    if (high) {
      const td = norm(sub(knee, g0));
      const tf = norm(sub(f, mul(td, dot(f, td))), [1, 0, 0]);
      sc.box(greaveM, piece, add(lerp3(g0, knee, 0.45), mul(tf, B.legR[0] * 0.6)), [mul(td, len(sub(knee, g0)) * 0.6), mul(norm(cross(td, tf)), B.legR[0] + 0.6), mul(tf, B.legR[0] * 0.65)], 1.5, 0.5, { tag: 'thighplate' });
    }
  }
  // a wrap round each foot's arch
  for (const ft of feet) {
    sc.box(wrapM, `leg${ft.side}`, add(ft.c, mul(ft.fd, -0.4)), [mul(ft.fd, ft.half * 0.3), mul(ft.fs, 2.05), mul(ft.up, 1.4)], 0.9, 0.3, { tag: 'footwrap', cuts: [FLOOR_CUT] });
  }

  // ---- THE HANDS: real fists (his rulebook's Movement 10): the sword's grip passing through the right, the shield's grip in the left ----
  // (HIS FISTS A THIRD BIGGER, the dispatcher's ruling on hands, 18 Dec 2026: at least 5 game pixels across for a hero known by
  // what is in his hands; hands may be drawn about a third bigger than life, as heads are)
  const F = look.id === 'gladiator' ? 1.12 * 1.33 : 1.12;
  // (HIS PICK'S FISTS, 18 Dec 2026, the review: "the fist is a tan block ... No fingers or thumb read": a dark crease where finger
  // meets finger and the thumb meets the fist, every knuckle a tone lighter than the finger under it, the thumb a tone off the
  // fingers; the ten looks of the sheet keep their fists)
  const hisPick = look.id === 'gladiator';
  const fistM = sc.mat({
    ramp: SK,
    crease: hisPick ? 0.6 : undefined,
    paint: (h) => {
      const k = dk(h.prim.piece);
      if (hisPick && h.prim.tag === 'knuckle') return sh(SK, Math.min(4, h.tone + 1) - k);
      if (hisPick && h.prim.tag === 'thumb') return sh(SK, Math.max(1, h.tone - 1) - k);
      if (h.prim.tag === 'knuckle' && h.tone >= 3) return sh(SK, 4);
      if (h.prim.tag === 'fingers' && (h.x + h.y) % 3 === 0) return sh(SK, h.tone - 1 - k);
      return k ? sh(SK, h.tone - 1) : null;
    },
  });
  /** A fist round a grip that runs along `grip` through its middle; `d` down the hand, from the wrist to the knuckles. */
  const fist = (side: 'L' | 'R', grip: V3): { centre: V3; d: V3; top: V3; inw: V3 } => {
    const el = side === 'L' ? s.elbowL : elbowRAim;
    const ha = side === 'L' ? s.handL : s.handR;
    const d = norm(sub(ha, el));
    const top = norm(sub(grip, mul(d, dot(grip, d))), u);
    const inw = side === 'R' ? norm(cross(top, d)) : norm(cross(d, top));
    const piece = `arm${side}`;
    const centre = add(ha, mul(d, 1.5 * F));
    // (his pick: the fingers drawn apart across the grip, two dark creases between three bands, measured along the grip from the
    // fist's middle; the knuckles' row lit; the thumb a lit stroke over the grip's top)
    const fingersM = !hisPick ? fistM : sc.mat({
      ramp: SK,
      paint: (h) => {
        if (more.handMark && h.prim.tag !== 'wrist') return side === 'R' ? '#ff00ff' : '#00ff00';
        const k = dk(h.prim.piece);
        const along = dot(sub(h.p, centre), top) / F;
        const crease = Math.abs(along + 0.75) < 0.38 || Math.abs(along - 0.75) < 0.38;
        if (h.prim.tag === 'thumb') return sh(SK, Math.min(4, h.tone + 1) - k);
        if (crease && h.prim.tag !== 'wrist') return sh(SK, Math.max(0, Math.min(1, h.tone - 1)) - 0);
        if (h.prim.tag === 'knuckle') return sh(SK, Math.min(4, h.tone + 1) - k);
        return k ? sh(SK, h.tone - 1) : null;
      },
    });
    sc.cone(fistM, piece, lerp3(el, ha, 0.84), add(ha, mul(d, 0.6 * F)), 1.85, 2.1 * F, 0.9, { tag: 'wrist' });
    sc.box(fingersM, piece, centre, [mul(d, 1.9 * F), mul(top, 2.3 * F), mul(inw, 1.9 * F)], 1.15 * F, 1.0, { tag: 'fist' });
    sc.cone(fingersM, piece, add(ha, add(mul(d, 2.6 * F), add(mul(inw, 0.75 * F), mul(top, 1.7 * F)))), add(ha, add(mul(d, 2.6 * F), add(mul(inw, 0.75 * F), mul(top, -1.8 * F)))), 1.15 * F, 1.05 * F, 0.6, { tag: 'fingers' });
    for (let i = 0; i < 4; i++) {
      const kk = 1.7 - i * 1.15;
      sc.ell(fingersM, piece, add(ha, add(mul(d, 3.15 * F), add(mul(inw, -0.5 * F), mul(top, kk * F)))), [mul(d, 0.62 * F), mul(top, 0.64 * F), mul(inw, 0.78 * F)], 0.45, { tag: 'knuckle' });
    }
    // the thumb, locked over the fingers on the grip's top
    sc.cone(fingersM, piece, add(ha, add(mul(d, 0.9 * F), add(mul(top, 2.1 * F), mul(inw, 0.7 * F)))), add(ha, add(mul(d, 2.6 * F), add(mul(top, 1.4 * F), mul(inw, 1.6 * F)))), 0.9 * F, 0.8 * F, 0.5, { tag: 'thumb' });
    return { centre, d, top, inw };
  };

  // ---- THE SWORD ----
  const AIM = look.glad ? GLADIUS_AIM : SWORD_AIM;
  const aim0 = norm(add(mul(norm([s.hips[0][0], s.hips[0][1], 0]), AIM[0]), add(mul(norm([s.hips[1][0], s.hips[1][1], 0]), AIM[1]), mul(UP, AIM[2]))));
  const aimW = more.wrist ? turnAbout(aim0, norm(sub(s.handR, elbowRAim)), more.wrist) : aim0;
  const RF = fist('R', aimW);
  const cockA = ((more.cock ?? 0) * Math.PI) / 180;
  const P = more.cock ? norm(add(mul(RF.top, Math.cos(cockA)), mul(RF.d, Math.sin(cockA)))) : RF.top;
  const ACR = more.cock ? norm(sub(mul(RF.d, Math.cos(cockA)), mul(RF.top, Math.sin(cockA)))) : RF.d;
  const NB = RF.inw;
  const swordRoot = add(add(RF.centre, mul(RF.inw, 0.2)), mul(P, 2.3 * F + 1.3 + 0.8));
  if (look.glad) sculptGladius(sc, look.glad, add(RF.centre, mul(RF.inw, 0.2)), P, ACR, NB, eye, 2.3 * F);
  else {
    const gripC = add(RF.centre, mul(RF.inw, 0.2));
    const guard = add(gripC, mul(P, 2.3 * F + 0.7));
    const pommel = add(gripC, mul(P, -(2.3 * F + 0.9)));
    const bladeLen = look.blade === 'broad' ? 13 : look.blade === 'wide' ? 12 : look.blade === 'leaf' ? 14.5 : look.blade === 'sica' ? 14 : 13.5;
    const halfW = (a: number): number => {
      const k = a / bladeLen;
      if (look.blade === 'leaf') return k < 0.62 ? 1.0 + 0.7 * Math.sin((k / 0.62) * Math.PI * 0.5) : 1.7 * Math.max(0, (1 - k) / 0.38) ** 0.8;
      if (look.blade === 'broad') return k < 0.72 ? 1.85 - k * 0.3 : 1.63 * Math.max(0, (1 - k) / 0.28);
      if (look.blade === 'wide') return k < 0.6 ? 2.2 - k * 0.2 : 2.08 * Math.max(0, (1 - k) / 0.4) ** 0.7;
      if (look.blade === 'sica') return k < 0.8 ? 1.35 : 1.35 * Math.max(0, (1 - k) / 0.2);
      return k < 0.7 ? 1.45 - k * 0.35 : 1.2 * Math.max(0, (1 - k) / 0.3) ** 0.9;
    };
    /** The blade's centre line: straight, or for the sica bent back along its edge. */
    const spineAt = (a: number): V3 => {
      if (look.blade !== 'sica') return add(guard, mul(P, a));
      const k = a / bladeLen;
      const bend = 3.2 * k * k;
      return add(guard, add(mul(P, a - bend * 0.25), mul(ACR, -bend)));
    };
    const bladeM = sc.mat({
      ramp: STEEL,
      crease: 0.2,
      paint: (h) => {
        // the friend's cyan along its edges, its flat steel lit plainly, a darker fuller down its middle
        const v = sub(h.p, guard);
        const a = Math.max(0, Math.min(bladeLen, dot(v, P)));
        const c = spineAt(a);
        const sa = dot(sub(h.p, c), ACR);
        const acr = Math.abs(sa);
        const hw = halfW(a);
        if (a > bladeLen - 1.1 || (acr > hw - 0.42 && sa > 0)) return BLADE[3];
        if (acr > hw - 0.42) return BLADE[2];
        if (acr < 0.4 && a < bladeLen * 0.7 && look.blade !== 'sica') return sh(STEEL, h.tone - 1);
        return sh(STEEL, Math.max(2, h.tone));
      },
    });
    {
      const N = 8;
      for (let i = 0; i < N; i++) {
        const a0 = (bladeLen * i) / N;
        const a1 = (bladeLen * (i + 1)) / N;
        const c0 = spineAt(a0);
        const c1 = spineAt(a1);
        const w0 = halfW(a0);
        const w1 = Math.max(0.05, halfW(a1));
        sc.tri(bladeM, 'sword', add(c0, mul(ACR, w0)), add(c0, mul(ACR, -w0)), add(c1, mul(ACR, w1)), 0.45, 0.2, { tag: 'blade' });
        sc.tri(bladeM, 'sword', add(c0, mul(ACR, -w0)), add(c1, mul(ACR, -w1)), add(c1, mul(ACR, w1)), 0.45, 0.2, { tag: 'blade' });
      }
    }
    const hiltM = sc.mat({ ramp: look.blade === 'sica' || look.blade === 'leaf' ? OLD_BRONZE : look.rimC });
    const gripM = sc.mat({
      ramp: HIDE,
      paint: (h) => {
        if (h.prim.k === 'cone') {
          const { t, around } = onCone(h.prim as Cone, h.p, NB);
          if (Math.floor(t * 8 + around / 1.4) % 2 === 0) return sh(HIDE, h.tone - 1);
        }
        return null;
      },
    });
    sc.cone(gripM, 'sword', add(guard, mul(P, -0.2)), add(pommel, mul(P, 0.6)), 0.85, 0.8, 0.2, { tag: 'grip' });
    // the guard: a heavy oval of wood and bronze across the blade's root; the pommel, a pear of bronze with a cap
    sc.box(hiltM, 'sword', add(guard, mul(P, 0.1)), [mul(P, 0.55), mul(ACR, 2.6), mul(NB, 1.6)], 0.5, 0.25, { tag: 'guard' });
    sc.ell(hiltM, 'sword', add(pommel, mul(P, -0.4)), [mul(P, 1.05), mul(ACR, 1.5), mul(NB, 1.3)], 0.35, { tag: 'pommel' });
    sc.cone(hiltM, 'sword', add(pommel, mul(P, -1.3)), add(pommel, mul(P, -1.9)), 0.6, 0.35, 0.2, { tag: 'pommel' });
  }

  // ---- THE SHIELD on his left forearm, its grip in his fist behind the boss ----
  const hipF = norm([s.hips[0][0], s.hips[0][1], 0]);
  const hipL = norm([s.hips[1][0], s.hips[1][1], 0]);
  // (turned a little out from his body, toward his foe and toward us, so its face is seen)
  const SN0 = norm(add(mul(hipF, 1), add(mul(hipL, -0.18), [0, 0, 0.06])));
  // WORN, NOT HELD (his pick, the Gladiator, 18 Dec 2026, his words: "I don't like how the shield is just plastered on his hand"):
  // strapped on his left forearm, the forearm lying along its back from the elbow strap to the grip behind the boss in his fist. Its face is
  // square to the forearm and turns with it; it stands off the forearm by the arm's thickness and its straps; it has the
  // thickness of planks with a bronze rim round them. (The ten looks of the sheet keep the shield as they were drawn.)
  const worn = look.id === 'gladiator';
  const FA = norm(sub(s.handL, s.elbowL));
  const SN = worn ? norm(sub(SN0, mul(FA, dot(SN0, FA)))) : SN0;
  const SV = norm(sub(UP, mul(SN, dot(UP, SN))));
  const SA = norm(cross(SV, SN)); // to his left across its face
  const LF = fist('L', SV);
  void LF;
  const shieldC = worn
    ? add(lerp3(s.elbowL, s.handL, 0.85), mul(SN, 3.9))
    : add(s.handL, add(mul(SN, 2.8), add(mul(SA, 1.2), mul(SV, look.shield === 'round' ? 0.6 : -0.8))));
  const Wh = look.shield === 'scutum' ? 7.6 : look.shield === 'oval' ? 8.4 : 8.6;
  const Hh = look.shield === 'scutum' ? 13.2 : look.shield === 'oval' ? 12.2 : 8.6;
  // (worn: a shallow dish (Rn is its depth), so that its rim does not curl back into the forearm strapped behind it)
  const Rn = look.shield === 'scutum' ? 7.0 : worn ? 3.5 : 9.0;
  const Ra = look.shield === 'scutum' ? Wh * 1.18 : Wh * 1.02;
  const Rv = look.shield === 'scutum' ? Hh * 3.2 : Hh * 1.02;
  const T = worn ? 1.6 : 1.0;
  /** (its planks' thickness) */
  const thick = worn ? 1.9 : 1.3;
  const E = add(shieldC, mul(SN, T - Rn));
  /** How deep its edge curls back. */
  const lip = look.shield === 'scutum' ? Rn * (1 - Math.sqrt(1 - (Wh / Ra) ** 2)) : Rn * (1 - Math.sqrt(Math.max(0, 1 - (Wh / Ra) ** 2)));
  const shCuts: Cut[] = [{ n: mul(SN, -1), o: -dot(SN, shieldC) + lip + 0.2 }];
  if (look.shield === 'scutum') shCuts.push(keepBelow(SV, add(shieldC, mul(SV, Hh))), keepBelow(mul(SV, -1), add(shieldC, mul(SV, -Hh))));
  /** Where on its face a point is: across (to his left) and up, each -1 to 1 at its edge. */
  const onShield = (pt: V3): [number, number] => {
    const v = sub(pt, shieldC);
    return [dot(v, SA) / Wh, dot(v, SV) / Hh];
  };
  const emblemAt = (x: number, y: number): 'e' | null => {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    const rr = look.shield === 'scutum' ? Math.hypot(x * Wh, y * Hh) / Wh : Math.hypot(x, y);
    switch (look.emblem) {
      case 'cross':
        return (ax < 0.15 && ay < 0.82) || (ay < 0.09 && ax < 0.8) ? 'e' : null;
      case 'spine':
        return ax < 0.1 || (ay > 0.78 && ay < 0.86) ? 'e' : null;
      case 'wings': {
        // a wing each side of the boss, feathered, sweeping up and out
        if (ax < 0.22 || ax > 0.86) return null;
        const yy = y - 0.04;
        const top = 0.05 + ax * 0.62;
        const bot = -0.04 + ax * 0.16;
        if (yy > bot && yy < top) {
          const feather = Math.sin(ax * 22) > 0.55 && yy < top - 0.07;
          return feather ? null : 'e';
        }
        return (ay > 0.82 && ay < 0.9) ? 'e' : null;
      }
      case 'bolts': {
        // lightning bolts from the boss to each corner, jagged
        if (rr < 0.36) return null;
        const zig = (t: number): number => (Math.floor(t * 5) % 2 === 0 ? 0.08 : -0.08);
        const d1 = Math.abs(y - x * 1.5 - zig(ay));
        const d2 = Math.abs(y + x * 1.5 - zig(ay));
        return (d1 < 0.08 || d2 < 0.08) && ay < 0.82 ? 'e' : ay > 0.82 && ay < 0.9 ? 'e' : null;
      }
      case 'chevron':
        return Math.abs(y - (0.5 - ax * 1.0)) < 0.09 || Math.abs(y - (-0.15 - ax * 1.0)) < 0.09 ? 'e' : null;
      case 'rays': {
        if (rr < 0.36 || rr > 0.84) return null;
        const ang = Math.atan2(y, x);
        return ((ang / (Math.PI * 2)) * 12 + 12) % 1 < 0.32 ? 'e' : null;
      }
      case 'bands':
        return Math.abs(y - 0.52) < 0.08 || Math.abs(y + 0.52) < 0.08 || Math.abs(x) < 0.06 ? 'e' : null;
      case 'laurel': {
        // a wreath round the boss: two curved branches of leaves, open at the top
        const r = Math.hypot(x, y * (look.shield === 'scutum' ? Hh / Wh : 1));
        const ang = Math.atan2(y, x);
        if (r > 0.46 && r < 0.66 && ang < 1.25 && ang > -Math.PI * 0.95 + 0) {
          return Math.sin(ang * 16) > -0.2 || Math.abs(r - 0.56) < 0.035 ? 'e' : null;
        }
        if (r > 0.46 && r < 0.66 && ang > 1.9) return Math.sin(ang * 16) > -0.2 || Math.abs(r - 0.56) < 0.035 ? 'e' : null;
        return ay > 0.82 && ay < 0.9 && look.shield === 'scutum' ? 'e' : null;
      }
      case 'crescent': {
        const r1 = Math.hypot(x, y + 0.05);
        const r2 = Math.hypot(x, y - 0.18);
        return r1 < 0.62 && r1 > 0.36 && r2 > 0.52 ? 'e' : null;
      }
      case 'stripes':
        return (ay > 0.58 && ay < 0.7) || (ax > 0.56 && ax < 0.68 && ay < 0.62) ? 'e' : null;
    }
    return null;
  };
  const shieldM = sc.mat({
    ramp: look.shieldC,
    crease: 0.4,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const facing = dot(h.n, SN);
      if (tg === 'face' && facing < -0.15) {
        // its back: bare wood, the planks' seams
        return h.x % 4 === 0 ? sh(WOOD, h.tone - 1) : sh(WOOD, h.tone);
      }
      const [x, y] = onShield(h.p);
      const edge = look.shield === 'scutum' ? Math.max(Math.abs(x), Math.abs(y)) : Math.hypot(x, y);
      // the rim: bronze bound round its edge
      if (edge > 0.9 || facing < 0.3) return sh(look.rimC, h.tone);
      if (emblemAt(x, y)) return sh(look.emblemC, h.tone);
      // its leather face, scuffed
      if ((h.x * 5 + h.y * 3) % 13 === 0) return sh(look.shieldC, h.tone - 1);
      return null;
    },
  });
  sc.ell(shieldM, 'shield', E, [mul(SN, Rn), mul(SA, Ra), mul(SV, Rv)], 0.3, { tag: 'face', cuts: shCuts });
  sc.ell(shieldM, 'shield', add(E, mul(SN, -thick)), [mul(SN, Rn), mul(SA, Ra), mul(SV, Rv)], 0.3, { tag: 'face', carve: true });
  if (worn) {
    // the two straps that bind it on, from its back round his forearm (his fist grips the bar behind the boss): one below the
    // elbow, one half way down the forearm
    const strapM = sc.mat({ ramp: HIDE });
    const across = norm(cross(SN, FA));
    for (const t of [0.3, 0.68]) {
      const p = lerp3(s.elbowL, s.handL, t);
      sc.box(strapM, 'shield', add(p, mul(SN, 1.6)), [mul(SN, 1.9), mul(FA, 0.55), mul(across, 2.7)], 0.3, 0.2, { tag: 'strap' });
    }
  }
  // the boss: a dome of metal on a plate, riveted
  const bossM = sc.mat({
    ramp: look.rimC,
    crease: 0.4,
    paint: (h) => {
      if (h.prim.tag === 'bossplate') {
        const b = onBall(h.prim as Box, h.p);
        if ((Math.abs(b[1]) > 0.7 && Math.abs(b[2]) > 0.7)) return sh(look.rimC, h.tone + 1);
        if (Math.abs(b[1]) > 0.85 || Math.abs(b[2]) > 0.85) return sh(look.rimC, h.tone - 1);
      }
      if (h.prim.tag === 'boss' && look.mark) {
        // the friend's mark on its crown: a small cross of cyan
        const v = sub(h.p, bossTop);
        const ax = Math.abs(dot(v, SA));
        const ay = Math.abs(dot(v, SV));
        if ((ax < 0.5 && ay < 1.5) || (ay < 0.5 && ax < 1.5)) return ax < 0.5 && ay < 0.5 ? CYAN[3] : CYAN[2];
      }
      return null;
    },
  });
  const bossBase = add(shieldC, mul(SN, T - 0.3));
  const bossR = look.shield === 'round' ? 2.4 : 2.7;
  const bossTop = add(bossBase, mul(SN, 2.1));
  if (look.shield === 'scutum') sc.box(bossM, 'shield', bossBase, [mul(SN, 0.55), mul(SA, bossR + 1.2), mul(SV, bossR + 1.6)], 0.5, 0.3, { tag: 'bossplate' });
  sc.ell(bossM, 'shield', add(bossBase, mul(SN, 0.2)), [mul(SN, 2.0), mul(SA, bossR), mul(SV, bossR)], 0.4, { tag: 'boss' });

  // ---- THE HELM ----
  const helmCtr = at(-0.08, 0, 0.06);
  const hA: V3 = [R[0] * 1.02 + 0.8, R[1] * 1.06 + 0.8, R[2] * 0.96 + 0.8];
  /** A point on the helm's bowl in a direction (along the head's own forward, left and up) from its middle. */
  const onBowl = (fw: number, lf: number, up: number, out = 0): V3 => {
    const dir = norm(add(mul(hf, fw), add(mul(hl, lf), mul(hu, up))));
    const a = dot(dir, hf) / hA[0];
    const b = dot(dir, hl) / hA[1];
    const c = dot(dir, hu) / hA[2];
    const r = 1 / Math.sqrt(a * a + b * b + c * c);
    return add(helmCtr, mul(dir, r + out));
  };
  const visorOpen = look.helm === 'cheek';
  const helmPaint = (p: V3, tg: string, tone: number, x: number, y: number): string | null => {
    const C = look.helmC;
    const [fw, lf, up] = onHead(p);
    if (tg === 'grille') {
      // the grille over his face: bars of metal, the dark between them
      const across = Math.round(lf * R[1] * 1.6);
      if (Math.abs(up + 0.1) > 0.48) return sh(C, tone);
      return across % 2 === 0 ? EYE : sh(C, Math.max(2, tone));
    }
    if ((look.helm === 'grille' || look.helm === 'brim') && (tg === 'face' || tg === 'bowl') && fw > 0.45) {
      // the grille over his face: a frame of metal, bars across it, the dark between them
      const inX = Math.abs(lf) < 0.66;
      const inY = up > -0.84 && up < 0.26;
      if (inX && inY) {
        const rim = Math.abs(lf) > 0.5 || up > 0.12 || up < -0.7;
        if (rim) return sh(C, Math.max(3, tone + 1));
        return x % 3 === 0 ? sh(C, Math.max(2, tone)) : EYE;
      }
    }
    if (tg === 'bowl' || tg === 'face' || tg === 'neckguard' || tg === 'cheekguard') {
      // a ridge round the bowl's foot, lit; a band of rivets over the brow
      if (look.helm === 'tvisor' && fw > 0.55) {
        if (Math.abs(up - 0.04) < 0.17 && Math.abs(lf) < 0.7 && Math.abs(lf) > 0.1) return EYE;
        if (Math.abs(lf) < 0.22 && up < 0.0 && up > -0.95) return EYE;
      }
      if (look.helm === 'mask' && fw > 0.5 && Math.abs(up - 0.05) < 0.15 && Math.abs(Math.abs(lf) - 0.34) < 0.16) return EYE;
      if (look.helm === 'mask' && fw > 0.7 && up < -0.3 && (x + y) % 2 === 0 && Math.abs(lf) < 0.3 && up > -0.7) return sh(C, 0);
      if (tg === 'bowl' && Math.abs(up - 0.34) < 0.06 && fw > -0.2) return sh(C, tone + 1);
      if (tg === 'bowl' && Math.abs(up - 0.3) < 0.04 && (x % 3 === 0) && fw > 0) return sh(C, tone - 1);
      if (look.id === '09' && (x * 7 + y * 5) % 23 === 0) return sh(C, tone - 1);
      return null;
    }
    if (tg === 'brim') return Math.abs(onBall(brimPrim as Ell, p)[0]) > 0.9 ? sh(C, tone - 1) : null;
    if (tg === 'holder' || tg === 'hookcrest') return (x + y) % 3 === 0 ? sh(C, tone - 1) : null;
    return null;
  };
  let brimPrim: Prim | null = null;
  // the bowl, over his whole skull
  sc.ell(helmM, 'helm', helmCtr, [mul(hf, hA[0]), mul(hl, hA[1]), mul(hu, hA[2])], 0.5, { tag: 'bowl', cuts: visorOpen ? [keepBelow(mul(hu, -1), at(0, 0, 0.12)), keepBelow(hf, at(0.75, 0, 0))] : [keepBelow(mul(hu, -1), at(0, 0, -0.9))] });
  if (!visorOpen) {
    // the face of the helm down over his jaw, and the neck guard flaring out behind
    sc.ell(helmM, 'helm', at(0.3, 0, -0.42), [mul(hf, R[0] * 0.82 + 0.8), mul(hl, R[1] * 0.86 + 0.8), mul(hu, R[2] * 0.62 + 0.6)], 0.8, { tag: 'face', cuts: [keepBelow(mul(hu, -1), at(0, 0, -1.05))] });
  }
  sc.ell(helmM, 'helm', at(-0.62, 0, -0.5), [mul(hf, R[0] * 0.7), mul(hl, R[1] * 1.12 + 0.6), mul(hu, R[2] * 0.42)], 0.6, { tag: 'neckguard', cuts: [keepBelow(hf, at(0.1, 0, 0))] });
  if (look.helm === 'brim') {
    // a broad brim all round, dipping in front
    const bn = norm(add(hu, mul(hf, -0.12)));
    const bf = norm(sub(hf, mul(bn, dot(hf, bn))));
    brimPrim = sc.ell(helmM, 'helm', at(-0.05, 0, 0.0), [mul(bf, R[0] * 1.55 + 0.6), mul(hl, R[1] * 1.62 + 0.6), mul(bn, 0.55)], 0.5, { tag: 'brim' });
  }
  if (look.helm === 'cheek') {
    // the cheek guards hanging at each side of his open face, a brow band, a short neck guard
    for (const sd of [1, -1]) {
      sc.box(helmM, 'helm', at(0.3, sd * 0.92, -0.42), [mul(hf, R[0] * 0.5), mul(hl, 0.55), mul(hu, R[2] * 0.48)], 0.8, 0.4, { tag: 'cheekguard' });
    }
    sc.ell(helmM, 'helm', at(0.62, 0, 0.3), [mul(hf, R[0] * 0.42), mul(hl, R[1] * 0.98), mul(hu, R[2] * 0.15)], 0.4, { tag: 'bowl' });
  }

  // THE FACE, where it is seen: the eyes under the brow, a beard
  if (look.helm === 'cheek') {
    for (const side of [1, -1]) {
      sc.mark(at(0.82, side * 0.38, 0.1), sh(SK, 0), 2, 1, side > 0 ? 0 : -1);
      sc.mark(at(0.86, side * 0.36, 0.04), EYE);
    }
    sc.mark(at(0.98, 0, -0.62), sh(SK, 0), 2, 1, -1);
  }
  if (look.beard) {
    const bm = sc.mat({
      ramp: look.beard,
      meld: true,
      paint: (h) => ((h.x + Math.floor(h.y / 2)) % 3 === 0 ? sh(look.beard as Ramp, Math.max(1, h.tone) - 1) : sh(look.beard as Ramp, Math.max(2, h.tone))),
    });
    if (look.helm === 'cheek') {
      sc.ell(bm, 'head', at(0.6, 0, -0.9), [mul(hf, R[0] * 0.46), mul(hl, R[1] * 0.62), mul(hu, R[2] * 0.32)], 0.8, { tag: 'beard' });
      sc.ell(bm, 'head', at(1.0, 0, -0.5), [mul(hf, 0.7), mul(hl, R[1] * 0.38), mul(hu, 0.7)], 0.4, { tag: 'tash' });
    } else {
      // out from under the helm's face, down onto his chest
      sc.ell(bm, 'head', at(0.5, 0, -1.22), [mul(hf, R[0] * 0.5), mul(hl, R[1] * 0.6), mul(hu, R[2] * 0.42)], 0.6, { tag: 'beard' });
      sc.cone(bm, 'head', at(0.6, 0, -1.3), at(0.85, 0, -1.95), 1.8, 0.6, 0.6, { tag: 'beard' });
    }
  }

  // ---- THE CREST ----
  const crestM = sc.mat({
    ramp: look.crestC,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const ramp = look.crest2 && (tg === 'tuft2' || tg === 'tail2') ? look.crest2 : look.crestC;
      if ((tg === 'tuft' || tg === 'tuft2') && h.prim.k === 'box') {
        const b = onBall(h.prim as Box, h.p);
        // the horsehair: grooves running out along each tuft, its tips ragged and lit
        if (Math.abs(((b[1] + 1) * 1.6) % 1 - 0.5) < 0.18) return sh(ramp, h.tone - 1);
        if (b[0] > 0.7 && (h.x + h.y) % 2 === 0) return sh(ramp, h.tone + 1);
        return sh(ramp, h.tone);
      }
      if (tg === 'tail' || tg === 'tail2') return (h.x + Math.floor(h.y / 3)) % 3 === 0 ? sh(ramp, h.tone - 1) : sh(ramp, h.tone);
      return null;
    },
  });
  /**
   * A FAN OF HORSEHAIR: tufts standing out from the bowl in one plane (front to back, or ear to ear), each a flat blade of
   * hair melted into the next, its outer edge ragged. `A`: the plane's way across; `Th`: its thickness's way.
   */
  const fan = (A: V3, Th: V3, from: number, to: number, n: number, Lof: (k: number) => number, thick: number, second: (k: number) => boolean): void => {
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      const phi = from + (to - from) * k;
      const dir0 = norm(add(mul(A, Math.cos(phi)), mul(hu, Math.sin(phi))));
      // (the horsehair thrown as his head moves: the longer the tuft, the more)
      const dir = more.sway ? norm(add(dir0, mul(more.sway, Lof(k) / 10))) : dir0;
      const tan = norm(cross(Th, dir));
      const base = onBowl(dot(dir0, hf), dot(dir0, hl), dot(dir0, hu), -0.4);
      const L = Lof(k);
      const width = Math.max(1.5, (Math.abs(to - from) / (n - 1)) * (len(sub(base, helmCtr)) + L * 0.5) * 0.85);
      sc.box(crestM, 'crest', add(base, mul(dir, L * 0.5)), [mul(dir, L * 0.5), mul(tan, width * 0.5 + 0.4), mul(Th, thick)], Math.min(thick, width * 0.5) * 0.9, 0.8, { tag: second(k) ? 'tuft2' : 'tuft' });
      // (the hair spreads as it goes out: the outer part of each tuft fuller, so the crest reads as a brush of hair from any side)
      if (L > 3) sc.ell(crestM, 'crest', add(base, mul(dir, L * 0.74)), [mul(dir, L * 0.3), mul(tan, width * 0.5 + 0.3), mul(Th, thick * 1.45)], 0.8, { tag: second(k) ? 'tuft2' : 'tuft' });
    }
  };
  const D2R = Math.PI / 180;
  // the holder the crest stands in: a low ridge of metal along the top of the bowl
  const holder = (A: V3, from: number, to: number): void => {
    const pts: V3[] = [];
    for (let i = 0; i <= 4; i++) {
      const phi = from + ((to - from) * i) / 4;
      const dir = norm(add(mul(A, Math.cos(phi)), mul(hu, Math.sin(phi))));
      pts.push(onBowl(dot(dir, hf), dot(dir, hl), dot(dir, hu), 0.1));
    }
    for (let i = 0; i < 4; i++) sc.cone(helmM, 'helm', pts[i], pts[i + 1], 0.9, 0.9, 0.4, { tag: 'holder' });
  };
  const half2 = (k: number): boolean => !!look.crest2 && k > 0.5;
  if (look.crest === 'fan') {
    holder(hf, 40 * D2R, 160 * D2R);
    fan(hf, hl, 32 * D2R, 196 * D2R, 13, (k) => 3.0 + 5.2 * Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 0.7 + 2.2 * k, 1.55, half2);
  } else if (look.crest === 'tall') {
    holder(hf, 40 * D2R, 160 * D2R);
    fan(hf, hl, 34 * D2R, 190 * D2R, 13, (k) => 4.0 + 8.0 * Math.sin(Math.PI * Math.min(1, k * 1.1)) ** 0.6 + 1.5 * k, 1.55, half2);
  } else if (look.crest === 'tail') {
    holder(hf, 40 * D2R, 160 * D2R);
    fan(hf, hl, 32 * D2R, 175 * D2R, 11, (k) => 3.0 + 5.0 * Math.sin(Math.PI * Math.min(1, k * 1.2)) ** 0.7, 1.55, () => false);
    // the tail: the crest's hair run on down over the back of the helm and between his shoulders, swinging out a little
    const back = mul(hf, -1);
    let p0 = onBowl(-1, 0, 0.1, 0.2);
    const pts: V3[] = [p0];
    for (let i = 1; i <= 6; i++) {
      p0 = add(p0, add(mul(back, 0.9 - i * 0.12), add(mul(UP, -2.4), mul(hl, -0.9 - i * 0.12))));
      pts.push(p0);
    }
    for (let i = 0; i < 6; i++) sc.cone(crestM, 'crest', pts[i], pts[i + 1], 1.9 - i * 0.18, 1.75 - i * 0.18, 0.6, { tag: 'tail' });
  } else if (look.crest === 'across') {
    holder(hl, 20 * D2R, 160 * D2R);
    fan(hl, hf, 16 * D2R, 164 * D2R, 13, (k) => 3.2 + 4.6 * Math.sin(Math.PI * k) ** 0.6, 1.15, (k) => !!look.crest2 && Math.floor(k * 12) % 2 === 1);
  } else if (look.crest === 'fin') {
    // a low fin, a fish's, of horsehair standing in a bronze comb
    holder(hf, 50 * D2R, 160 * D2R);
    fan(hf, hl, 46 * D2R, 170 * D2R, 11, (k) => 1.8 + 2.6 * Math.sin(Math.PI * k) ** 0.8, 0.9, () => false);
  } else if (look.crest === 'hook') {
    // a griffin's neck of bronze, rising from the back of the bowl, curling over its crown and hooking down before his brow;
    // a plume of horsehair standing behind it
    const pts: V3[] = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const phi = (150 - 120 * k) * D2R;
      const dir = norm(add(mul(hf, Math.cos(phi)), mul(hu, Math.sin(phi))));
      const lift = 1.0 + 4.4 * Math.sin(Math.PI * k * 0.9);
      pts.push(onBowl(dot(dir, hf), 0, dot(dir, hu), lift));
    }
    // the hooked beak at its front
    const last = pts[pts.length - 1];
    pts.push(add(last, add(mul(hf, 2.0), mul(hu, -0.6))));
    pts.push(add(last, add(mul(hf, 2.8), mul(hu, -2.4))));
    for (let i = 0; i < pts.length - 1; i++) {
      const r0 = i < n ? 1.2 + 0.9 * Math.sin((Math.PI * i) / n) : 1.4 - (i - n) * 0.45;
      const r1 = i + 1 < n ? 1.2 + 0.9 * Math.sin((Math.PI * (i + 1)) / n) : Math.max(0.4, 1.4 - (i + 1 - n) * 0.45);
      sc.cone(helmM, 'crest', pts[i], pts[i + 1], r0, r1, 0.5, { tag: 'hookcrest' });
    }
    // a plume of horsehair standing behind the griffin's neck, sweeping back
    fan(hf, hl, 105 * D2R, 200 * D2R, 9, (k) => 5.0 + 4.0 * Math.sin(Math.PI * k) ** 0.7 + 1.5 * k, 1.5, () => false);
  }

  void trunkPrims;
  void about;
  const g = look.glad;
  return { sc, s, B, geo: { shieldC, SN, SA, SV, Wh, Hh, root: swordRoot, P, ACR, NB, len: g ? g.len : 13.5, half: g ? g.half : 1.45 } };
}

// ---------------------------------------------------------------------------------------------
// His gladius, sculpted

/**
 * HIS GLADIUS DONE BETTER (GLADII): its blade, its guard, its ribbed grip and its pommel, laid into `sc` as one piece, 'sword'.
 * The grip runs along `P` through `gripC` (the middle of his fist); the blade's edges lie along `ACR` (one toward his knuckles, as
 * a sword is held), its flats facing `NB`; `fist`: how far his fist reaches along the grip either side of its middle; `eye`: the
 * way to the eye in the figure's own space, for the light on the blade.
 */
export function sculptGladius(sc: Sculpt, g: Gladius, gripC: V3, P: V3, ACR: V3, NB: V3, eye: V3, fist: number): void {
  const UP: V3 = [0, 0, 1];
  const guard = add(gripC, mul(P, fist + 1.3));
  const root = add(guard, mul(P, 0.8));
  const pommel = add(gripC, mul(P, -(fist + 1.7 + (g.pommel === 'onion' ? 1.3 : 1.7))));
  const L = g.len;
  // the blade's outline: its half-width along it (a share of `half`), and where its point begins
  const prof: [number, number][] = g.shape === 'waist' ? [[0, 1], [0.1, 0.97], [0.38, 0.82], [0.6, 0.92]]
    : g.shape === 'straight' ? [[0, 1], [0.8, 0.97]]
      : [[0, 0.82], [0.3, 1.05], [0.62, 1.32]];
  const kp = prof[prof.length - 1][0];
  const ex = g.shape === 'straight' ? 1.0 : g.shape === 'leaf' ? 0.72 : 0.88;
  const halfW = (a: number): number => {
    const k = Math.max(0, Math.min(1, a / L));
    if (k >= kp) return g.half * prof[prof.length - 1][1] * Math.max(0, (1 - k) / (1 - kp)) ** ex;
    for (let i = 0; i < prof.length - 1; i++) {
      const [k0, w0] = prof[i];
      const [k1, w1] = prof[i + 1];
      if (k <= k1) {
        const t = (k - k0) / (k1 - k0);
        return g.half * (w0 + (w1 - w0) * (t * t * (3 - 2 * t)));
      }
    }
    return g.half;
  };
  // the middle: a ridge stands up off each flat (each half of the blade a plane of its own), or the flats lie nearly flat
  // about a sunken groove
  const rise = g.middle === 'ridge' ? 0.3 : 0.12;
  // THE LIGHT ON IT, as the eye sees it (from the upper left and a little from the eye: dev/sculpt.ts's own), so that of the
  // two halves of each flat, the one turned to the light is lit and the other is not: the ridge, or the groove, between them
  const scrR = norm(cross(UP, eye));
  const scrU = norm(sub(UP, mul(eye, dot(UP, eye))));
  const LIT = norm(add(mul(scrR, -0.52), add(mul(scrU, 0.62), mul(eye, 0.59))));
  const NBe = dot(NB, eye) >= 0 ? NB : mul(NB, -1);
  const halfLight = (side: number): number => dot(norm(add(NBe, mul(ACR, side * 0.55))), LIT);
  const litSide = halfLight(1) >= halfLight(-1) ? 1 : -1;
  const faceLit = dot(NBe, LIT) > 0.05;
  const bladeM = sc.mat({
    ramp: GLADIUS_STEEL,
    crease: 0.08,
    paint: (h) => {
      const v = sub(h.p, root);
      const a = Math.max(0, Math.min(L, dot(v, P)));
      const sa = dot(v, ACR);
      const acr = Math.abs(sa);
      const hw = halfW(a);
      const onLit = sa * litSide >= 0;
      // the friend's cyan: a thin light on the two cutting edges and the point, nowhere else (bright on the edge the light
      // finds, dim on the other)
      if (acr > hw - 0.36 || a > L - 0.5) return onLit || a > L - 0.5 ? BLADE[3] : BLADE[1];
      // the steel in three tones: the lit half light, the other half its middle, the groove and what is turned away dark
      const lo = faceLit ? 2 : 1;
      const hi = faceLit ? 3 : 2;
      if (g.middle === 'ridge') {
        if (onLit && acr < 0.3 && a < L * kp && faceLit) return sh(GLADIUS_STEEL, 4);
        return sh(GLADIUS_STEEL, onLit ? hi : lo);
      }
      // the fuller: a groove a third of the blade wide from the guard to where the point begins, its far lip catching the light
      const fw = hw * 0.36;
      if (a > 0.5 && a < L * kp * 0.95) {
        if (acr < fw) return sh(GLADIUS_STEEL, lo - 1);
        if (acr < fw + 0.35 && !onLit && faceLit) return sh(GLADIUS_STEEL, 4);
      }
      return sh(GLADIUS_STEEL, hi);
    },
  });
  {
    const N = 16;
    for (let i = 0; i < N; i++) {
      const a0 = (L * i) / N;
      const a1 = (L * (i + 1)) / N;
      const c0 = add(root, mul(P, a0));
      const c1 = add(root, mul(P, a1));
      const w0 = Math.max(0.05, halfW(a0));
      const w1 = Math.max(0.05, halfW(a1));
      const r0 = rise * Math.max(0.15, w0 / g.half);
      const r1 = rise * Math.max(0.0, w1 / g.half);
      for (const side of [1, -1]) {
        for (const face of [1, -1]) {
          const e0 = add(c0, mul(ACR, side * w0));
          const e1 = add(c1, mul(ACR, side * w1));
          const m0 = add(c0, mul(NB, face * r0));
          const m1 = add(c1, mul(NB, face * r1));
          sc.tri(bladeM, 'sword', e0, m0, e1, 0.2, 0.1, { tag: 'blade' });
          sc.tri(bladeM, 'sword', m0, m1, e1, 0.2, 0.1, { tag: 'blade' });
        }
      }
    }
  }
  // the guard: a heavy rounded oval across the blade's root, wider than the blade (for the leaf, on a plate of bone); a thin
  // collar of the fittings where the blade leaves it
  const guardM = sc.mat({ ramp: g.guardC });
  const fitM = sc.mat({ ramp: g.fitC });
  const widest = g.shape === 'leaf' ? g.half * 0.9 : g.half;
  if (g.shape === 'leaf') {
    const plateM = sc.mat({ ramp: BONE });
    sc.ell(guardM, 'sword', add(guard, mul(P, -0.3)), [mul(P, 1.15), mul(ACR, widest + 1.3), mul(NB, 1.8)], 0.2, { tag: 'guard' });
    sc.box(plateM, 'sword', add(root, mul(P, -0.1)), [mul(P, 0.4), mul(ACR, widest + 0.9), mul(NB, 1.2)], 0.25, 0.1, { tag: 'guardplate' });
  } else {
    sc.ell(guardM, 'sword', guard, [mul(P, 1.4), mul(ACR, widest + 1.3), mul(NB, 1.9)], 0.2, { tag: 'guard' });
    sc.box(fitM, 'sword', add(root, mul(P, 0.05)), [mul(P, 0.22), mul(ACR, widest + 0.3), mul(NB, 0.8)], 0.15, 0.1, { tag: 'collar' });
  }
  // the grip: ribbed, a ring for each of his fingers, passing through his fist from the guard to the pommel
  const gripM = sc.mat({
    ramp: g.gripC,
    paint: (h) => {
      if (h.prim.tag === 'grip') {
        const { t } = onCone(h.prim as Cone, h.p, NB);
        if ((t * 4) % 1 < 0.42) return sh(g.gripC, h.tone - 2);
      }
      return null;
    },
  });
  const g0 = add(guard, mul(P, -0.5));
  const g1 = add(pommel, mul(P, 0.9));
  sc.cone(gripM, 'sword', g0, g1, 0.9, 0.9, 0.2, { tag: 'grip' });
  for (let i = 0; i < 4; i++) sc.ell(gripM, 'sword', lerp3(g0, g1, (i + 0.75) / 4), [mul(P, 0.5), mul(ACR, 1.15), mul(NB, 1.15)], 0.25, { tag: 'rib' });
  // the pommel: a big round ball with a nut of the fittings at its end; or with a knob; or flattened to an onion with a knob
  const pomM = sc.mat({ ramp: g.pommelC });
  if (g.pommel === 'onion') {
    sc.ell(pomM, 'sword', pommel, [mul(P, 1.25), mul(ACR, 2.05), mul(NB, 2.0)], 0.2, { tag: 'pommel' });
  } else {
    const r = g.pommel === 'ball' ? 1.85 : 1.65;
    sc.ell(pomM, 'sword', pommel, [mul(P, r * 0.95), mul(ACR, r), mul(NB, r)], 0.2, { tag: 'pommel' });
  }
  const far = g.pommel === 'onion' ? 1.25 : g.pommel === 'ball' ? 1.75 : 1.57;
  if (g.pommel === 'ball') sc.ell(fitM, 'sword', add(pommel, mul(P, -far)), [mul(P, 0.3), mul(ACR, 0.75), mul(NB, 0.75)], 0.15, { tag: 'nut' });
  else sc.cone(fitM, 'sword', add(pommel, mul(P, -far + 0.2)), add(pommel, mul(P, -far - 0.55)), 0.62, 0.45, 0.25, { tag: 'knob' });
}

/** The canvas the gladius alone is painted on, for its close-up. */
export const GLADIUS_CANVAS = { w: 56, h: 56, ax: 28, ay: 28 };

/**
 * THE GLADIUS ALONE, for its close-up: at his own grain (one unit of him a pixel), lit and inked as he is, its flat to the eye,
 * its point up and to the right; the grip bare, so its ribs are seen.
 */
export function paintGladius(g: Gladius): Drawn {
  const sc = new Sculpt();
  const eye = eyeFor(0);
  const UP: V3 = [0, 0, 1];
  const R = norm(cross(UP, eye));
  const U = norm(sub(UP, mul(eye, dot(UP, eye))));
  const P = norm(add(mul(R, 0.62), mul(U, 0.78)));
  const ACR = norm(cross(eye, P));
  const mid = 2.3 * 1.12;
  // (its middle at the canvas's middle)
  const span = g.len + mid + 1.65 + mid + 1.7 + 1.9;
  const gripC = mul(P, -(span / 2 - (mid + 1.7 + 1.9 + 1.0)));
  sculptGladius(sc, g, gripC, P, ACR, eye, eye, mid);
  return draw(sc, 'front', GLADIUS_CANVAS.ax, GLADIUS_CANVAS.ay, GLADIUS_CANVAS, undefined, CYAN[2]);
}

/** The canvas he is painted on (the Brawler's own, VET_CANVAS: room above for the crest). */
export const CREST_CANVAS = { w: 220, h: 196, ax: 110, ay: 160 };

/** THE CRESTBEARER, painted from in front as the game shows heroes (truly turned by `turn`), with the friend's crisp cyan edge. */
export function paintCrestbearer(look: CrestLook, turn = 0, view: GameView = 'front'): Drawn {
  const fig = sculptCrestbearer(look, turn);
  return draw(fig.sc, view, CREST_CANVAS.ax, CREST_CANVAS.ay, CREST_CANVAS, undefined, CYAN[2]);
}
