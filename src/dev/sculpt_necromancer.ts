// THE NECROMANCER, SCULPTED: TEN LOOKS OF THE BONE-CROWN QUEEN (the art chat, 10 Dec 2026). MOCK-UPS; NOTHING OF THE GAME
// IMPORTS IT.
//
// His pick of the ten rough sketches of the Necromancer (docs/mockups/heroes6_sketches, 10 Dec 2026): 03, the Bone-Crown Queen,
// “A tall, cold queen in a black-teal gown with a corset of ribs, a crown of long bones fanned above her, a bone wand held high.”
// Her weapon a scythe, at his word: “Obv I want scythes, daggers and cannons for the three new classes”. And his word on the
// rough sketch's being animated as it was: “So you made a “rough” sketch.  And now you want to put them in the game looking
// like that?  There is a standard of art that we have developed.  These sketches need to be drawn up to our standard before
// they get anything else.  In fact, give me 10 more as variations of the sprite I picked, at our level of art.”
//
// SO: HER, sculpted on the bones as the Brawler, the Warlock and the Tinkerer are (art/skeleton.ts, dev/sculpt.ts): a tall,
// slender woman (the Tinkerer's body, art/sculpt_tinkerer.ts womanBody), her head a third bigger than life as the heroes'
// are; standing tall and still, facing down and to the right, her scythe planted upright in her right fist (the hand round
// the haft, the thumb over, the haft going on above and below it), a soul burning cyan in her open left palm. Ten looks of
// her: the gown's cut and colour, the corset, the crown, the hair, the scythe's blade and haft. What glows on her is the
// friend's cyan, and nothing else glows.

import type { Ramp } from '../art/kit';
import { CYAN } from '../art/kit';
import { FRIEND_RIM } from '../art/hero3_knight';
import { HEAD_B } from '../art/moves3';
import { CANVAS3, viewOf } from '../art/skin';
import type { GameView, PaintView, Stage } from '../art/skin';
import { add, buildOf, cross, lerp3, mul, norm, solve, standing, sub } from '../art/skeleton';
import type { Bones, Build, Posed, Shape, V3 } from '../art/skeleton';
import { Sculpt, draw, onBall, onCone } from './sculpt';
import type { Box, Cone, Drawn, Ell, Prim } from './sculpt';
import { farSide, onHead, shadeOf, tailorFor } from './sculpt_classes';
import type { Who } from './sculpt_classes';
import { womanBody, womanHead } from './sculpt_tinkerer';
import { HELL, fireAt, fireFoot, handFire } from './sculpt_warlock';

// ---------------------------------------------------------------------------------------------
// HER COLOURS

/** Her skin: cold, pale, a little lilac in its shadow (the dead's queen; no warmth in it). */
export const SKIN_COLD: Ramp = ['#262238', '#4c4664', '#8884a2', '#bebcd4', '#eae8f4'];

/**
 * HER FACE'S SKIN (his question of the ten looks, 10 Dec 2026: “Why doesn’t she have a face?”): the face is painted in three
 * tones of its own and a fourth for the light's catch (the ridge of her nose, her cheekbone), never white all over, so the
 * dark of her eyes, brows and lips stands out on it. Three skins to pick from: pale (ivory, cool), deathly (grey-lilac),
 * ashen (grey, a little green in its shadow). A living woman's, not a skull's.
 */
export const FACE_PALE: Ramp = ['#3a304a', '#7c7092', '#b2a8c2', '#dcd4e4', '#f6f0f6'];
export const FACE_DEATHLY: Ramp = ['#302a44', '#686284', '#9c96b4', '#c8c4da', '#eceaf4'];
export const FACE_ASHEN: Ramp = ['#2c3036', '#646a70', '#9a9ea2', '#c6c8c8', '#eaeae6'];

/**
 * HOW HER FACE IS DRAWN, look by look: `skin` (above); `eyes`, cyan-lit (a soul's light in them, the friend's) or dark-lidded
 * (black lids and lashes, the eye dark under them); `lips`, their colour (the upper lip; the lower a tone lighter);
 * `paint`, what is painted on her face (never over her eyes or mouth): `none`; `tear`, a black tear run down from her left
 * eye; `mask`, a band of black across her eyes as a raven's (her eyes lit inside it); `lids`, her lids painted plum up to
 * her brows; `chin`, a line of bone-white down her lips to her chin; `ash`, streaks of ash down her cheeks.
 */
export interface QueenFace {
  skin: Ramp;
  eyes: 'cyan' | 'dark';
  lips: string;
  paint: 'none' | 'tear' | 'mask' | 'lids' | 'chin' | 'ash';
  /** Her brows' colour (dark whatever her hair: they must read on the pale of her face). */
  brow: string;
  /**
   * Her chin's skin kept under her mouth (his pick: her black lips, two rows, sat on the dark edge of her jaw, and at the
   * game's size her mouth ran into it and her face seemed to end there): her lips one dark row, lit skin under it.
   */
  chin?: boolean;
}
/** Bone: a cool ivory, never gold. */
export const BONE_Q: Ramp = ['#2a2632', '#58525e', '#9a9488', '#d2ccbc', '#f4f0e4'];
/** The scythe's blade: pale steel gone the colour of bone. */
export const BLADE_Q: Ramp = ['#1c2030', '#3c445c', '#7a88a2', '#baC8da', '#eef4fa'];
/** Black iron: the ferrule, the collar of the blade, a clasp. */
export const IRON_Q: Ramp = ['#0e0c16', '#1e1c2a', '#363448', '#585670', '#8482a0'];
/** Her gloves: black leather. */
const GLOVE_Q: Ramp = ['#08080e', '#14141e', '#262634', '#3c3c50', '#56566e'];

/** The gowns. */
const GOWN_TEAL: Ramp = ['#081218', '#10262e', '#1a3e46', '#285a5a', '#3e807a'];
const GOWN_SLATE: Ramp = ['#0a0c14', '#141a24', '#222c3a', '#344456', '#4c6276'];
const GOWN_FROST: Ramp = ['#0e1a22', '#1c3440', '#2e5260', '#4a7a84', '#76a8aa'];
const GOWN_INDIGO: Ramp = ['#0c0818', '#1a1230', '#2c2050', '#443474', '#62509a'];
const GOWN_BLACK: Ramp = ['#06060c', '#0e0e18', '#1a1a28', '#2a2a3c', '#40405a'];
const GOWN_ASH: Ramp = ['#141418', '#26262e', '#3e3e4a', '#5c5c6a', '#828290'];
const GOWN_DEEP: Ramp = ['#061418', '#0c2830', '#14404a', '#1e5e64', '#2e8480'];
/** Gravecloth: old linen, grey. */
const GRAVE: Ramp = ['#26262c', '#46464e', '#72727a', '#a2a2a8', '#cacacc'];
/** A lighter teal for an underskirt, a lining. */
const TEAL_LINE: Ramp = ['#0a2a30', '#14444a', '#206462', '#348c84', '#5ab4a8'];

/** A raven's feathers: black, a teal sheen on them. */
const RAVEN: Ramp = ['#0a1220', '#16263a', '#243c4e', '#36586a', '#56808e'];

/** Her hair. */
const ASH_HAIR: Ramp = ['#1c1a26', '#363446', '#5a586e', '#86849c', '#b2b0c6'];
const SILVER_HAIR: Ramp = ['#24303c', '#465868', '#7a8e9e', '#b0c4ce', '#e2eef2'];
const WHITE_HAIR: Ramp = ['#34343e', '#5e5e6a', '#9898a4', '#c8c8d2', '#eeeef4'];
const BLACK_HAIR: Ramp = ['#08080e', '#14141e', '#24243a', '#383854', '#525276'];

// ---------------------------------------------------------------------------------------------
// HER TEN LOOKS

export type CrownKind = 'fan' | 'slender' | 'antler' | 'finger' | 'cage' | 'spikes' | 'thorn' | 'horns' | 'halo' | 'nimbus' | 'tall';
export type BladeKind = 'crescent' | 'slender' | 'long' | 'broad' | 'jagged' | 'skull' | 'moon' | 'thin' | 'hook' | 'double';
export type HaftKind = 'knuckle' | 'spine' | 'wrapped' | 'plain';
export type HairKind = 'long' | 'veil' | 'braid' | 'loose' | 'bun' | 'sleek';

export interface QueenLook {
  id: string;
  name: string;
  line: string;
  /** Her build: her height (picture pixels) and its shape (art/skeleton.ts buildOf). */
  tall: number;
  shape: Shape;
  gown: Ramp;
  /** The gown's trim (hem, cuffs, belt), and its underskirt (the panel down its front; null: none). */
  trim: Ramp;
  panel: Ramp | null;
  hair: Ramp;
  hairKind: HairKind;
  crown: CrownKind;
  /** The corset's ribs: how many a side. */
  ribs: number;
  shoulders: 'none' | 'vertebrae' | 'feathers' | 'bare' | 'clavicle' | 'capelet';
  collar: 'none' | 'high' | 'bone';
  sleeves: 'bell' | 'tight' | 'gloves';
  hem: 'plain' | 'tatter';
  /** The cut of the skirt: flared from the hips, close to the knee then flared (`mermaid`), a narrow column, a wide bell. */
  cut: 'flare' | 'mermaid' | 'column' | 'bell';
  /** How far the gown flares at the floor (picture pixels more than her stance), and how long its train behind. */
  flare: number;
  train: number;
  cape: boolean;
  belt: 'cord' | 'skull' | 'chain' | 'wraps';
  blade: BladeKind;
  haft: HaftKind;
  /** Her skin, if not the cold pale of the rest. */
  skinRamp?: Ramp;
  /** Her face (QueenFace, above). */
  face: QueenFace;
  /**
   * HER OWN FRAME (his word to every hero chat, 11 Dec 2026: “The stances, walks, and even bulk and wireframes need to be
   * unique to each character”): the lengths of her bones and the bulk round them, each times what the heroes' table gives
   * for her height and shape (art/skeleton.ts buildOf). None: the table's.
   */
  frame?: Partial<Record<'neck' | 'shoulderDrop' | 'upperArm' | 'foreArm' | 'thigh' | 'shank' | 'chest' | 'waist' | 'ribs' | 'ribDeep' | 'waistHalf' | 'waistDeep' | 'pelvisDeep' | 'armR' | 'legR', number>>;
}

const PLUM_LIPS = '#4a2648';
const F = (skin: Ramp, eyes: QueenFace['eyes'], lips: string, paint: QueenFace['paint'] = 'none', brow = '#241c30'): { face: QueenFace } => ({
  face: { skin, eyes, lips, paint, brow },
});

const T = (tall: number, shoulders: number, waist: number, hips: number, legs = 1.06): Pick<QueenLook, 'tall' | 'shape'> => ({
  tall: tall + 2,
  shape: { shoulders, chest: 0.9, waist: waist - 0.04, hips, legs, limbs: 0.86 },
});

export const QUEEN_LOOKS: QueenLook[] = [
  {
    id: '01', name: 'Bone-Crown Queen',
    line: 'As he picked her: the black-teal gown, a corset of ribs, seven long bones fanned for a crown, her ash hair long; a crescent scythe.',
    ...T(60, 0.9, 0.76, 1.02), gown: GOWN_TEAL, trim: BONE_Q, panel: null, hair: ASH_HAIR, hairKind: 'long', crown: 'fan', ribs: 4,
    shoulders: 'clavicle', collar: 'none', sleeves: 'bell', hem: 'plain', cut: 'flare', flare: 6.5, train: 0, cape: false, belt: 'cord', blade: 'crescent', haft: 'knuckle', ...F(FACE_PALE, 'cyan', PLUM_LIPS),
  },
  {
    id: '02', name: 'Widow Queen',
    line: 'In mourning: a narrow slate gown with a train, a black veil from a slender crown over her head to her knees; a slender blade.',
    ...T(61, 0.86, 0.74, 1.0, 1.08), gown: GOWN_SLATE, trim: GOWN_BLACK, panel: null, hair: BLACK_HAIR, hairKind: 'veil', crown: 'slender', ribs: 3,
    shoulders: 'none', collar: 'none', sleeves: 'tight', hem: 'plain', cut: 'column', flare: 3.5, train: 7, cape: false, belt: 'cord', blade: 'slender', haft: 'plain', ...F(FACE_PALE, 'cyan', '#46203e', 'tear'),
  },
  {
    id: '03', name: 'Ossuary Regent',
    line: 'A mantle of vertebrae over her shoulders, a crown of branching antler-bones, a haft of spine; a long straight blade.',
    ...T(60, 0.94, 0.78, 1.02), gown: GOWN_DEEP, trim: BONE_Q, panel: TEAL_LINE, hair: ASH_HAIR, hairKind: 'sleek', crown: 'antler', ribs: 4,
    shoulders: 'vertebrae', collar: 'none', sleeves: 'bell', hem: 'plain', cut: 'flare', flare: 6.5, train: 0, cape: false, belt: 'cord', blade: 'long', haft: 'spine', ...F(FACE_ASHEN, 'cyan', '#36283a'),
  },
  {
    id: '04', name: 'Frost Sovereign',
    line: 'A wide bell of frost-teal, a short cape on her shoulders, a silver braid, a ring of finger-bones for a crown; a broad blade.',
    ...T(59, 0.88, 0.76, 1.04), gown: GOWN_FROST, trim: BONE_Q, panel: null, hair: SILVER_HAIR, hairKind: 'braid', crown: 'finger', ribs: 4,
    shoulders: 'capelet', collar: 'none', sleeves: 'tight', hem: 'plain', cut: 'bell', flare: 9.5, train: 0, cape: false, belt: 'cord', blade: 'broad', haft: 'wrapped', ...F(FACE_PALE, 'cyan', '#5a5272', 'none', '#3a4458'),
  },
  {
    id: '05', name: 'Shadow-Plum Queen',
    line: 'Deep indigo, a skull at her belt, a crown of bones arched into a cage over a cyan soul; a toothed blade.',
    ...T(60, 0.9, 0.74, 1.02), gown: GOWN_INDIGO, trim: BONE_Q, panel: null, hair: BLACK_HAIR, hairKind: 'long', crown: 'cage', ribs: 4,
    shoulders: 'clavicle', collar: 'none', sleeves: 'bell', hem: 'plain', cut: 'flare', flare: 6.5, train: 0, cape: false, belt: 'skull', blade: 'jagged', haft: 'knuckle', ...F(FACE_PALE, 'dark', PLUM_LIPS, 'lids'),
  },
  {
    id: '06', name: 'Raven Queen',
    line: 'Black, a collar of dark feathers round her shoulders, a crown of tall straight spikes; a skull at the root of her blade.',
    ...T(61, 0.88, 0.75, 1.0, 1.08), gown: GOWN_BLACK, trim: TEAL_LINE, panel: null, hair: BLACK_HAIR, hairKind: 'sleek', crown: 'spikes', ribs: 4,
    shoulders: 'feathers', collar: 'none', sleeves: 'tight', hem: 'plain', cut: 'mermaid', flare: 6.0, train: 0, cape: false, belt: 'cord', blade: 'skull', haft: 'plain', ...F(FACE_DEATHLY, 'cyan', '#1a1622', 'mask'),
  },
  {
    id: '07', name: 'Ash-Shroud Queen',
    line: 'A shroud of grey ash torn at the hem, wild white hair under a crown of crooked thorn-bones; a blade bent like the new moon.',
    ...T(60, 0.88, 0.78, 1.04), gown: GOWN_ASH, trim: GRAVE, panel: null, hair: WHITE_HAIR, hairKind: 'loose', crown: 'thorn', ribs: 3,
    shoulders: 'none', collar: 'none', sleeves: 'bell', hem: 'tatter', cut: 'flare', flare: 7.0, train: 0, cape: false, belt: 'cord', blade: 'moon', haft: 'knuckle', ...F(FACE_ASHEN, 'cyan', '#3a3038', 'ash', '#3a3840'),
  },
  {
    id: '08', name: 'Horned Countess',
    line: 'Bare shoulders over a corset of ribs, long black gloves, two great horns curled up from her crown; a long thin blade.',
    ...T(59, 0.88, 0.72, 1.04), gown: GOWN_TEAL, trim: GOWN_BLACK, panel: null, hair: ASH_HAIR, hairKind: 'long', crown: 'horns', ribs: 5,
    shoulders: 'bare', collar: 'none', sleeves: 'gloves', hem: 'plain', cut: 'mermaid', flare: 6.0, train: 0, cape: false, belt: 'cord', blade: 'thin', haft: 'plain', ...F(FACE_PALE, 'dark', '#5a1e3c'),
  },
  {
    id: '09', name: 'Gravecloth Abbess',
    line: 'Bound in grave-linen over the gown, her hair up, a halo of bones behind her head, small skulls at her hip; a hooked blade.',
    ...T(60, 0.9, 0.78, 1.04), gown: GOWN_DEEP, trim: GRAVE, panel: GRAVE, hair: ASH_HAIR, hairKind: 'bun', crown: 'halo', ribs: 3,
    shoulders: 'none', collar: 'none', sleeves: 'tight', hem: 'plain', cut: 'column', flare: 6.5, train: 0, cape: false, belt: 'chain', blade: 'hook', haft: 'wrapped', ...F(FACE_ASHEN, 'dark', '#4e3e4c', 'chin'),
  },
  {
    id: '10', name: 'Barrow Empress',
    line: 'The tallest crown, a standing collar of bone, a long cape and a train; a war-scythe of two blades, one under the other.',
    ...T(62, 0.92, 0.76, 1.02, 1.08), gown: GOWN_TEAL, trim: BONE_Q, panel: TEAL_LINE, hair: SILVER_HAIR, hairKind: 'long', crown: 'tall', ribs: 4,
    shoulders: 'clavicle', collar: 'bone', sleeves: 'bell', hem: 'plain', cut: 'flare', flare: 7.0, train: 8, cape: true, belt: 'skull', blade: 'double', haft: 'knuckle', ...F(FACE_DEATHLY, 'cyan', PLUM_LIPS),
  },
];

/**
 * HIS PICK OF THE TEN, 10 Dec 2026: “6 with 9’s head dress”. Look 06, the Raven Queen, as drawn (the black gown, the collar
 * of dark feathers round her shoulders, cyan eyes in a black mask band, black lips, a skull at the root of her scythe blade),
 * wearing look 09's headdress, the Gravecloth Abbess's (her hair up in a knot, a halo of bones behind her head), in place of
 * 06's crown of tall straight spikes. Her hair stays 06's black.
 */
export const QUEEN_PICK: QueenLook = {
  ...QUEEN_LOOKS[5],
  id: 'pick',
  name: 'Raven Queen, haloed',
  line: 'Look 06, the Raven Queen (black gown, feather collar, cyan eyes in a black mask, a skull at the root of her blade), wearing 09’s headdress: her hair up, a halo of bones behind her head.',
  hairKind: 'bun',
  crown: 'nimbus',
  face: { ...QUEEN_LOOKS[5].face, chin: true },
  // HER OWN BODY, under the gown he picked: the tallest of the heroes (63, the Brawler 57), and the slightest. A long neck held
  // high, her shoulders narrow and falling away from it, a corseted waist, shallow through the hips; long arms and long hands,
  // thin limbs; her legs long, her hips set high under the gown. Not the Brawler's mass, nor the Tinkerer's quick little frame.
  frame: {
    neck: 1.22, shoulderDrop: 1.7, upperArm: 1.05, foreArm: 1.08, thigh: 1.04, shank: 1.04,
    waistHalf: 0.9, waistDeep: 0.88, pelvisDeep: 0.9, armR: 0.86, legR: 0.88,
  },
};

// ---------------------------------------------------------------------------------------------
// HOW SHE STANDS

/** How big her hands are: as the Tinkerer's, a fist over half her head across. */
export const QUEEN_HAND = 1.42;
/**
 * How big her head is, times the heroes' (art/moves3.ts HEAD_B, the rulebook's “a third bigger than life, so faces and helms
 * read”): 1.03, her head 1.34 times life, within the rule (1.3 to 1.35; the dispatcher, 18 Dec 2026: it was 1.18, her head
 * 1.53 times life, set at his “Why doesn’t she have a face?” of 10 Dec, but he has said yes to no drawing of her, so the rule stands).
 */
export const QUEEN_HEAD = 1.03;
/** The soul in her palm: its size (art: dev/sculpt_warlock.ts handFire). */
export const QUEEN_SOUL = { size: 2.0, t: 0.3 };

export function queenBody(look: QueenLook): Build {
  const B = buildOf(look.tall, HEAD_B * QUEEN_HEAD, look.shape);
  if (!look.frame) return B;
  const out: Record<string, unknown> = { ...B };
  for (const [k, m] of Object.entries(look.frame)) {
    const v = out[k];
    out[k] = Array.isArray(v) ? v.map((x: number) => x * (m as number)) : (v as number) * (m as number);
  }
  return out as unknown as Build;
}

/**
 * TALL AND STILL: her weight on her right foot, turned a little to us, her chin up; the scythe planted at her right, her left
 * palm open before her. Her face turned to us as far as the Brawler's is (faceTurn -32: it was -20, and her far eye lay on
 * the edge of her face) and her chin a little higher (faceUp 10: the camera, looking down, sees her face, not the top of her head).
 */
export function queenStance(B: Build): Bones {
  const t = B.tall / 60;
  return {
    ...standing(B),
    yaw: -14, twist: 8, bend: -2, side: -2, faceTurn: -32, faceUp: 10, faceTilt: -2,
    lfx: 1.8 * t, lfy: 1.0 * t, lft: 14, rfx: -1.4 * t, rfy: -0.6 * t, rft: -10,
    rhIn: 2, rhx: 3.0 * t, rhy: -15.0 * t, rhz: 41.0 * t, re: 0,
    lhIn: 0, lhx: 7.0 * t, lhy: 3.0 * t, lhz: -10.5 * t, le: 26,
  };
}

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const flat = (v: V3): V3 => norm([v[0], v[1], 0]);
const Z: V3 = [0, 0, 1];

// ---------------------------------------------------------------------------------------------
// HER FACE

/** Where a point of her falls on her picture (CANVAS3, her floor point at its anchor), as `draw` puts it. */
export function seenAt(view: PaintView, p: V3): readonly [number, number] {
  const { rows } = viewOf(view);
  return [CANVAS3.ax + dot(rows[0], p), CANVAS3.ay + dot(rows[1], p)];
}

/** Where the middle of her face falls on her picture, standing (to lay her face out close up). */
export function queenFaceAt(look: QueenLook, view: GameView = 'front'): readonly [number, number] {
  const B = queenBody(look);
  const s = solve(B, queenStance(B) as Posed);
  const [hf, , hu] = s.face;
  return seenAt(view, add(s.head, add(mul(hf, B.headR[0] * 0.9), mul(hu, B.headR[2] * -0.2))));
}

/** A colour `k` of the way to white (k < 0: toward black). */
function tint(c: string, k: number): string {
  const n = parseInt(c.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)));
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/**
 * HER FACE, DRAWN (his question, 10 Dec 2026: “Why doesn’t she have a face?”): at this size a face is a few pixels, so it is
 * drawn as the Brawler's is (dev/sculpt_classes.ts brawlerFace), marks put on where their point is seen: each eye a dark
 * lid over it and the eye under it (lit cyan, or dark), its brow over it, level and cold, its inner end a little low; the
 * shadow beside her nose and under it; her lips, the upper dark, the lower a tone lighter; and what is painted on her face.
 * `hat` a point on her head: forward, to her left, up, in her head's own measure.
 */
function queenFace(sc: Sculpt, fc: QueenFace, hat: (fw: number, lf: number, up: number) => V3, seen: (p: V3) => readonly [number, number]): void {
  const FS = fc.skin;
  const LID = '#120a1a';
  const lit = fc.eyes === 'cyan';
  // HER EYES, as a pair: the one on the picture's left and the one on its right, each two pixels across (its inner pixel
  // where its point falls, its outer one out from it), set on one row and two pixels apart (the bridge of her nose between
  // them), so a turn of her head never leaves one a pixel higher than the other or the pair run together
  const eyes = [1, -1].map((side) => {
    const p = hat(0.86, side * 0.36, 0.02);
    const [x, y] = seen(p);
    return { p, x: Math.floor(x), y: Math.floor(y) };
  }).sort((a, b) => a.x - b.x);
  const row = Math.floor((eyes[0].y + eyes[1].y) / 2 + 0.5);
  const inner = [eyes[0].x, Math.max(eyes[0].x + 3, Math.min(eyes[0].x + 4, eyes[1].x))];
  const at = (e: number, c: string, dx: number, dy: number, wd = 1, ht = 1): void => {
    // (a mark `dx`, `dy` pixels from eye `e`'s inner pixel on the eyes' row)
    sc.mark(eyes[e].p, c, wd, ht, inner[e] - eyes[e].x + dx, row - eyes[e].y + dy, 1.6);
  };
  if (fc.paint === 'mask') {
    // a band of black across her eyes from temple to temple, as a raven's (her eyes lit inside it)
    at(0, '#0c0a14', -3, -1, inner[1] - inner[0] + 7, 2);
  }
  for (const e of [0, 1]) {
    // (`o` the way out from her nose: left on the picture's left eye, right on its right)
    const o = e === 0 ? -1 : 1;
    const out = e === 0 ? -1 : 0;
    if (fc.paint === 'lids') {
      // her lids painted plum up to her brows
      at(e, '#5a2a5e', out, -2, 2);
      at(e, '#5a2a5e', 2 * o, -2);
    }
    // the lid over it, dark, its lash flicked out past its outer corner
    at(e, LID, out, -1, 2);
    at(e, LID, 2 * o, -1);
    // the eye: lit, a soul's cyan with its bright heart toward her nose; or dark under a heavy lid, the white of it outward
    if (lit) {
      at(e, CYAN[2], o, 0);
      at(e, CYAN[3], 0, 0);
    } else {
      at(e, '#2a1a34', 0, 0);
      at(e, FS[4], o, 0);
    }
    // the brow over it, arched: level over the eye, its tail down past its outer corner; a row of skin between them
    at(e, fc.brow, out, -3, 2);
    at(e, fc.brow, 2 * o, -2);
  }
  // the shadow beside her nose, away from the light, and under its tip
  sc.mark(hat(0.95, 0.14, -0.16), FS[1]);
  sc.mark(hat(0.97, 0.02, -0.3), FS[1]);
  // her lips: the upper dark, the lower a tone lighter and a little narrower
  const mouth = hat(0.95, 0.02, -0.48);
  sc.mark(mouth, fc.lips, 3, 1, -1, 0);
  sc.mark(mouth, fc.chin ? FS[2] : tint(fc.lips, 0.3), fc.chin ? 3 : 2, 1, -1, 1);
  // what is painted on her face
  if (fc.paint === 'tear') at(0, '#0c0a14', -1, 1, 1, 3);
  if (fc.paint === 'chin') sc.mark(mouth, '#ece6d6', 1, 2, 0, 2);
  if (fc.paint === 'ash') {
    at(0, FS[1], -1, 2, 1, 2);
    at(1, FS[1], 1, 2, 1, 2);
  }
}

// ---------------------------------------------------------------------------------------------
// HER

/**
 * THE SOUL IN HER PALM, IN A LOOP (her idle): the cyan fire of the Warlock's claws (dev/sculpt_warlock.ts handFire), its
 * flicker run so that the loop's last picture runs into its first: at moment `phase` (0 to 1) of a loop `long` seconds, the
 * fire as it is at that moment, faded across the loop into the fire as it was a loop before (at the loop's end that is the
 * fire at its start); its embers flung up a whole number of times a loop.
 */
export function soulFire(st: Stage, at: V3, size: number, phase: number, long: number, lean = 0): void {
  const [cx, cy] = st.at(at);
  const H = Math.round(size * 3.3);
  const W = size * 1.5;
  const t = phase * long;
  const px = new Map<number, number>();
  const key = (x: number, y: number): number => (y + 512) * 1024 + (x + 512);
  const put = (x: number, y: number, k: number): void => {
    const q = key(x, y);
    if ((px.get(q) ?? -1) < k) px.set(q, k);
  };
  const reach = Math.ceil(W * 1.6 + Math.abs(lean) * H * 1.3);
  for (let yy = -Math.round(H * 1.25); yy <= Math.ceil(fireFoot(size)); yy++) {
    for (let x = -reach; x <= reach; x++) {
      const a = fireAt(x, yy, size, t, lean);
      const b = fireAt(x, yy, size, t - long, lean);
      const v = (1 - phase) * (a < 0 ? -1.5 : a) + phase * (b < 0 ? -1.5 : b);
      if (v >= -0.5) put(x, yy, Math.max(0, Math.min(3, Math.round(v))));
    }
  }
  for (let e = 0; e < 5; e++) {
    const turns = Math.max(1, Math.round(long * (0.9 + e * 0.13)));
    const ph = (phase * turns + e * 0.37) % 1;
    if (ph > 0.82) continue;
    const ex = Math.round(Math.sin(e * 12.7) * W * 0.9 + Math.sin(ph * 7 + e) * 2.2 + lean * H * (0.4 + ph));
    const ey = Math.round(-H * (0.45 + ph * 1.0));
    const k = ph < 0.4 ? 3 : 2;
    put(ex, ey, k);
    put(ex, ey - 1, k);
  }
  const has = (x: number, y: number): boolean => px.has(key(x, y));
  for (const [q, k] of px) {
    const x = (q % 1024) - 512;
    const y = Math.floor(q / 1024) - 512;
    if (!has(x - 1, y) && !has(x + 1, y) && !has(x, y - 1) && !has(x, y + 1)) continue;
    st.over.set(Math.round(cx + x), Math.round(cy + y), HELL[k]);
  }
}

/**
 * THE MIST OFF HER HEM AS SHE GLIDES: puffs of a dark cyan mist shed from under her hem and left behind her on the floor,
 * each swelling, rising a little and thinning as it falls back, under everything (no seam round it). `phase` (0 to 1) is
 * the moment of the puffs: a loop that runs it round a whole number of times runs into its own start.
 */
export function streamMist(st: Stage, at: (p: V3) => V3, from: V3, back: V3, left: V3, phase: number, long: number): void {
  const M = 12;
  const MIST = ['#0e2a34', '#123c48', '#1a5866', '#2a8494'];
  for (let i = 0; i < M; i++) {
    const u = (((phase + i / M) % 1) + 1) % 1;
    const sway = (((i * 37) % 7) - 3) / 3;
    const p = add(from, add(mul(back, 1.5 + (long + 6) * u), add(mul(left, sway * (0.8 + 2.4 * u)), [0, 0, 0.6 + 1.8 * u])));
    const c = st.at(at(p));
    const r = 1.6 + 3.2 * u;
    const dens = 0.95 * Math.pow(1 - u, 0.8);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r * 1.5); dx <= Math.ceil(r * 1.5); dx++) {
        const q = Math.hypot(dx / 1.5, dy) / r;
        if (q > 1) continue;
        // (a stable speckle of its own, moving with the puff: a thin mist, not a cloud)
        const hsh = (((dx * 73856093) ^ (dy * 19349663) ^ (i * 83492791)) >>> 0) % 1000 / 1000;
        if (hsh > dens * (1 - q * q)) continue;
        const k = Math.max(0, Math.min(3, Math.floor((1 - u) * 3.2 - q * 1.4 + 0.4)));
        st.under.set(Math.round(c[0] + dx), Math.round(c[1] + dy), MIST[k]);
      }
    }
  }
}

/**
 * WHAT HER IDLE SETS AS SHE IS DRAWN (dev/necromancer_idle.ts), over and above her pose; none of it, she stands as drawn.
 * `haftFoot`: where her scythe's foot stands on the floor (the haft pivots there as her fist rises and falls with her breath,
 * its foot never sliding); `halo`: the moment (0 to 1) of her halo's drift; `palmRoll`: her open hand turned about its length,
 * degrees (its thumb side up); `hem`: the moment (0 to 1) of the stir running round her gown's hem; `soul`: the moment (0 to 1)
 * of the soul's flicker in her palm, and the loop's length in seconds (so its last picture runs into its first).
 */
export interface QueenIdle {
  haftFoot?: V3;
  /** How much longer her haft runs on below her fist than as she stands drawn (her fist held further out stands it higher). */
  haftDown?: number;
  halo?: number;
  palmRoll?: number;
  hem?: number;
  soul?: { phase: number; long: number; size?: number; lean?: number };
  /** How far her halo's bones float out and back (picture units; 0.9 if not given), and how far they trail behind her head. */
  haloAmp?: number;
  haloTrail?: number;
  /** How far the stir round her hem swings its folds (1 as at rest). */
  hemAmp?: number;
  /** How far her skirt stands off her knees, more than as drawn (picture units), as she goes. */
  skirtLoose?: number;
  /** Her gown's hem carried back behind her (picture units along her front and her left) and lifted off the floor. */
  hemTrail?: readonly [number, number];
  hemLift?: number;
  /** Her scythe carried, not planted: the way its haft leans (its head's way: along her front, to her left, up), fixed in her fist as drawn standing. */
  haftLean?: readonly [number, number, number];
  /** Her scythe turned in her fist about its haft, degrees (its blade swung round from her right-and-back toward her front). */
  bladeTurn?: number;
  /** Where along her blade the light runs (0 at its root, 1 at its point; none if not given). */
  glint?: number;
  /** Her blade drawn longer and broader than as standing (1 as drawn). */
  bladeGrow?: number;
  /** Her hands drawn bigger, times as drawn (1); and painted to read at the game's size (the dispatcher's ruling on hands, 18 Dec
   * 2026, Movement 10): her fist's knuckles a lit row over a darker band, its thumb a mark of its own; and the haft's grip wrapped
   * in teal cloth above and below her fist, so that her pale hand stands apart from the bone and the handle is seen going in and
   * coming out. */
  handGrow?: number;
  handMarks?: boolean;
  /** How tall her scythe stands, its head over the floor, times her height (1.15 as drawn). */
  haftTall?: number;
  /** How flat her blade lies (0, as drawn: on edge, its breadth upright; 1: flat, its breadth level, curving round in the level),
   * so that the eye, which looks down on her, sees its breadth from every side. */
  bladeFlat?: number;
  /** Her halo turned about the upright behind her head, degrees (toward her left), so that seen from behind it faces the eye. */
  haloYaw?: number;
  /** Her feather collar blown back as she goes (picture units at the feathers' tips). */
  featherLag?: number;
  /** Her gown streaming out behind her as she goes: the moment (0 to 1) of the ripple running down it, how long it is (picture
   * units), and how hard it ripples; and the mist off her hem trailing behind (the moment of its puffs, 0 to 1). */
  stream?: { phase: number; long: number; amp: number; mist: number };
}

/** Her right fist round the haft, for the haft leaning along `g`: the fist's middle and its frame. */
function fistOn(s: { elbowR: V3; handR: V3 }, g: V3, grow = 1): { fistC: V3; d0: V3; dR: V3; oR: V3 } {
  const d0 = norm(sub(s.handR, s.elbowR));
  const dR = norm(sub(d0, mul(g, dot(d0, g))));
  const oR = norm(cross(g, dR));
  return { fistC: add(s.handR, mul(dR, 1.25 * QUEEN_HAND * grow)), d0, dR, oR };
}
/** The way her haft leans as drawn: upright, a little out and forward. */
function haftLean(s: { hips: readonly [V3, V3, V3] }): V3 {
  return norm(add(Z, add(mul(flat(s.hips[0]), 0.04), mul(flat(s.hips[1]), 0.12))));
}
/** Where her scythe's foot stands on the floor, as she is drawn standing (the idle keeps it there). */
export function queenHaftFoot(look: QueenLook): V3 {
  const B = queenBody(look);
  const s = solve(B, queenStance(B) as Posed);
  const g = haftLean(s);
  const { fistC } = fistOn(s, g);
  return add(fistC, mul(g, -fistC[2] / g[2] + 0.4));
}
/** Her haft's length under her fist and over it, as she is drawn standing: in her moves it is one stick, fixed in her fist. */
function haftRest(look: QueenLook, tall = 1.15): { below: number; above: number } {
  const B = queenBody(look);
  const s = solve(B, queenStance(B) as Posed);
  const g = haftLean(s);
  const { fistC } = fistOn(s, g);
  return { below: fistC[2] / g[2] - 0.4, above: (B.tall * tall - fistC[2]) / g[2] };
}

/** (for the checks) The solids of the last picture of her sculpted, in her own space (before she is turned). */
export const QUEEN_LAST: { prims: readonly Prim[]; s?: ReturnType<typeof solve> } = { prims: [] };
/** (for the checks only: draw her with only the pieces this keeps, e.g. her head and crown alone, or the blade alone, to measure
 * the air between them; null, as always in the game, draws all of her) */
export const QUEEN_ONLY: { keep: ((piece: string) => boolean) | null } = { keep: null };

export function sculptQueen(look: QueenLook, view: GameView, turn = 0, pose?: Posed, idle: QueenIdle = {}): Drawn {
  const B = queenBody(look);
  const q = pose ?? (queenStance(B) as Posed);
  const s = solve(B, q);
  // (from behind as the game paints the heroes from behind)
  const pv: PaintView = view;
  const w: Who = { s, B, view: pv, spin: turn };
  const sc = new Sculpt();
  sc.spin = turn;
  const [f, l, u] = s.chest;
  const fw = flat(s.hips[0]);
  const lw = flat(s.hips[1]);
  const farArm = (piece: string): boolean => (piece.endsWith('L') ? farSide(w, s.elbowL) : piece.endsWith('R') ? farSide(w, s.elbowR) : false);
  const H = QUEEN_HAND * (idle.handGrow ?? 1);
  const grow = idle.handGrow ?? 1;
  const marks = !!idle.handMarks;

  // HER SKIN: cold and pale. HER FACE (his “Why doesn’t she have a face?”, 10 Dec 2026) painted in its own three tones, lit
  // from the upper left: her brow and the cheek toward the light light, the far cheek and under her cheekbones in shadow,
  // under her jaw darkest; the light's catch on the ridge of her nose and her near cheekbone
  const FS = look.face.skin;
  // (which way the light falls across her face as she is turned: from in front her left cheek is the one away from it)
  const lightAt = (spin: number): number => {
    const { back } = viewOf(pv);
    const Lv: V3 = [-0.52, -0.62, 0.59];
    const wl: V3 = [dot(back[0] as unknown as V3, Lv), dot(back[1] as unknown as V3, Lv), dot(back[2] as unknown as V3, Lv)];
    const r = (-spin * Math.PI) / 180;
    const bl: V3 = [wl[0] * Math.cos(r) - wl[1] * Math.sin(r), wl[0] * Math.sin(r) + wl[1] * Math.cos(r), wl[2]];
    return dot(s.face[1], bl);
  };
  const faceFlip = Math.sign(lightAt(turn) || 1) === Math.sign(lightAt(0) || 1) ? 1 : -1;
  const skin = sc.mat({
    ramp: look.skinRamp ?? FS,
    paint: (h) => {
      if (h.prim.piece === 'head' && h.prim.tag !== 'neck') {
        const [a, b0, c] = onHead(w, h.p);
        // (TRULY TURNED, the light still from the upper left: the cheek away from the light in shadow, whichever side of her it
        // is as she is turned; drawn as she always was from in front)
        const b = faceFlip * b0;
        if (a < 0.15) return shadeOf(FS, Math.min(2, h.tone));
        let k = Math.max(1, Math.min(3, h.tone));
        // (her left, away from the light: in shadow)
        if (b > 0.6) k = Math.min(k, 1);
        else if (b > 0.34) k = Math.min(k, 2);
        // (her brow and her near cheek, to the light)
        else if (c > 0.18 || (b < -0.2 && c > -0.45)) k = Math.max(k, 3);
        else k = Math.max(k, 2);
        // (the hollow under each cheekbone, and under her jaw)
        if (Math.abs(b) > 0.42 && c < -0.22 && c > -0.6) k -= 1;
        if (c < -0.74) k = 1;
        // (the light's catch: the ridge of her nose, her near cheekbone)
        if (a > 0.9 && Math.abs(b) < 0.12 && c < 0.12 && c > -0.26) k = 4;
        if (b < -0.34 && b > -0.62 && c > -0.22 && c < -0.06) k = 4;
        return shadeOf(FS, Math.max(1, k));
      }
      // (her hands at the game's size: the knuckles a lit row, under them the curled fingers a darker band, the thumb a mark apart)
      if (marks && (h.prim.piece === 'armR' || h.prim.piece === 'armL')) {
        const far = farArm(h.prim.piece) ? 1 : 0;
        if (h.prim.tag === 'knuckles') return shadeOf(FS, 4 - far);
        if (h.prim.tag === 'fist') return shadeOf(FS, Math.max(1, Math.min(2, h.tone) - 1) - far);
        if (h.prim.tag === 'thumb') return shadeOf(FS, (h.prim.piece === 'armR' ? 4 : 3) - far);
        if (h.prim.tag === 'finger') return shadeOf(FS, 4 - far);
        if (h.prim.tag === 'palm') return shadeOf(FS, Math.min(2, h.tone) - far);
      }
      return farArm(h.prim.piece) ? shadeOf(FS, h.tone - 1) : null;
    },
  });
  womanBody(sc, w, skin);
  womanHead(sc, w, skin);
  const [hf, hl, hu] = s.face;
  const R = B.headR;
  const hat = (fw2: number, lf: number, up: number): V3 => add(s.head, add(mul(hf, R[0] * fw2), add(mul(hl, R[1] * lf), mul(hu, R[2] * up))));
  queenFace(sc, look.face, hat, (p) => seenAt(pv, sc.at(p)));

  const t = tailorFor(sc, w, 0.86);
  const bone = sc.mat({ ramp: BONE_Q, paint: (h) => (h.prim.tag === 'socket' ? '#1a1424' : null) });
  const iron = sc.mat({ ramp: IRON_Q });
  const soul = sc.mat({ ramp: CYAN, paint: (h) => (h.tone >= 3 ? '#e8ffff' : null) });
  const trimM = sc.mat({ ramp: look.trim });

  // THE GOWN: the bodice over her trunk and shoulders; the skirt from her hips to the floor, flaring, its folds hanging
  const gown = sc.mat({
    ramp: look.gown,
    paint: (h) => {
      const far = farArm(h.prim.piece) ? 1 : 0;
      if (h.prim.tag === 'skirt' || h.prim.tag === 'fold') {
        const { around } = onCone(h.prim as Cone, h.p, fw);
        // the underskirt down its front
        if (look.panel && h.prim.tag === 'skirt' && Math.abs(around) < 0.3 + 0.012 * (40 - h.p[2])) {
          if (Math.abs(Math.abs(around) - (0.3 + 0.012 * (40 - h.p[2]))) < 0.07) return shadeOf(look.trim, h.tone);
          return shadeOf(look.panel, h.tone - 1);
        }
        // its hem, trimmed
        if (h.p[2] < 1.9 && look.hem === 'plain') return shadeOf(look.trim, h.tone - 1);
        // its folds: darker runs down it, wider toward the floor
        const k = (around + Math.PI) * 2.0;
        if (h.prim.tag === 'skirt' && Math.floor(k) % 3 === 0) return shadeOf(look.gown, h.tone - 1);
      }
      if (h.prim.tag === 'cuff') return shadeOf(look.trim, h.tone - far);
      return far ? shadeOf(look.gown, h.tone - 1) : null;
    },
  });
  const bare = look.shoulders === 'bare';
  if (bare) {
    // (cut straight across above her bust: her shoulders and arms bare)
    const top = add(t.ribs.c, mul(u, t.ribs.h[2] * 0.5));
    t.overTrunk(gown, 0.45, [{ n: u, o: dot(u, top) }], 'bodice', false);
  } else {
    t.overTrunk(gown, 0.45, [{ n: u, o: dot(u, s.neck) - 1.0 }], 'bodice', true);
  }
  const mid = lerp3(s.ankleL, s.ankleR, 0.5);
  const top = add(t.pel.c, mul(s.hips[2], 1.0));
  const trail = idle.hemTrail ?? [0, 0];
  const foot: V3 = [mid[0] - fw[0] * (0.6 - trail[0]) + lw[0] * trail[1], mid[1] - fw[1] * (0.6 - trail[0]) + lw[1] * trail[1], 1.2 + (idle.hemLift ?? 0)];
  const rTop = B.pelvisHalf + 1.0;
  const rBot = B.stance + look.flare;
  const floorCut = [{ n: [0, 0, -1] as V3, o: 0 }];
  // (the folds: ridges hung from where the skirt starts to spread, out to the floor)
  const ring = (c: V3, r: number, a: number): V3 => add(c, add(mul(fw, Math.cos(a) * r), mul(lw, Math.sin(a) * r)));
  let foldTop = top;
  let foldR = rTop;
  if (look.cut === 'mermaid') {
    // close round her hips and thighs to her knees, then flaring out
    const knee = add(lerp3(top, foot, 0.55), mul(fw, 0.4));
    // (going, the cloth stands off her knees, full of the air she goes through)
    const rK = rTop + 0.2 + (idle.skirtLoose ?? 0);
    sc.cone(gown, 'skirt', top, knee, rTop, rK, 1.6, { tag: 'skirt', cuts: floorCut });
    sc.cone(gown, 'skirt', knee, foot, rK, rBot, 1.8, { tag: 'skirt', cuts: floorCut });
    foldTop = add(knee, mul(Z, -1.5));
    foldR = rK;
  } else if (look.cut === 'bell') {
    // a wide bell: out from her hips at once, round, then falling to the floor
    const knee = lerp3(top, foot, 0.45);
    sc.cone(gown, 'skirt', top, knee, rTop + 0.4, rBot - 1.2, 2.4, { tag: 'skirt', cuts: floorCut });
    sc.cone(gown, 'skirt', knee, foot, rBot - 1.2, rBot, 2.0, { tag: 'skirt', cuts: floorCut });
  } else {
    sc.cone(gown, 'skirt', top, foot, rTop, rBot, 1.6, { tag: 'skirt', cuts: floorCut });
  }
  const folds = [-2.5, -1.6, -0.9, -0.35, 0.3, 0.95, 1.7, 2.6, 3.14];
  folds.forEach((a, i) => {
    // (her idle: a stir running round the hem, each fold's foot swung a little along it and out, one after the next)
    const st = idle.hem === undefined ? 0 : (idle.hemAmp ?? 1) * Math.sin(Math.PI * 2 * (idle.hem - i / folds.length));
    const a2 = a * 1.08 + 0.07 * st;
    sc.cone(gown, 'skirt', ring(foldTop, foldR - 0.6, a), ring(add(foot, [0, 0, -0.4]), rBot - 0.5 + 0.35 * st, a2), 0.5, 1.7, 1.4, { tag: 'fold', cuts: floorCut });
  });
  if (look.hem === 'tatter') {
    // (torn at the hem: notches bitten out of it, each its own depth)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      const d = 2.0 + ((i * 7) % 5) * 0.8;
      sc.ell(gown, 'skirt', ring(foot, rBot + 0.4, a), [mul(fw, 1.5), mul(lw, 1.5), mul(Z, d)], 0.3, { carve: true });
    }
  }
  if (look.train > 0) {
    sc.ell(gown, 'skirt', add(foot, add(mul(fw, -rBot * 0.7 - look.train * 0.5), [0, 0, -0.2])), [mul(fw, look.train + 3), mul(lw, rBot * 0.8), mul(Z, 1.9)], 1.6, { tag: 'train', cuts: floorCut });
  }

  // GOING: HER GOWN STREAMING OUT BEHIND HER from the back of its hem, a broad tongue of cloth lifted off the floor and
  // narrowing, a ripple running down it from her to its end and swinging it from side to side (idle.stream)
  const sm = idle.stream;
  const streamBack = mul(fw, -1);
  const streamFrom = add(foot, add(mul(streamBack, rBot * 0.5), [0, 0, 0.4]));
  if (sm) {
    const N = 7;
    const across = norm(cross(Z, streamBack));
    let prev = streamFrom;
    for (let k = 0; k < N; k++) {
      const a = (k + 1) / N;
      const ph = Math.PI * 2 * (sm.phase - a * 0.85);
      const pt = add(streamFrom, add(mul(streamBack, sm.long * a), add(mul(Z, 3.4 * a + sm.amp * a * Math.sin(ph)), mul(across, 1.3 * sm.amp * a * Math.sin(ph + 1.4)))));
      const d = sub(pt, prev);
      const along = norm(d);
      const side = norm(cross(Z, along));
      const wid = rBot * (0.8 - 0.55 * a);
      sc.ell(gown, 'skirt', lerp3(prev, pt, 0.5), [mul(along, Math.hypot(...d) * 0.5 + 1.0), mul(side, wid), mul(norm(cross(along, side)), 0.9)], 0.6, { tag: 'stream', cuts: floorCut });
      prev = pt;
    }
  }

  // THE CORSET OF RIBS: bone ribs round her front from her sides up to her breastbone, a breastbone down the middle
  {
    const n = look.ribs;
    for (let k = 0; k < n; k++) {
      const up = 2.4 - k * (6.4 / Math.max(1, n - 1));
      // (each rib a little shorter than the one over it, as a ribcage narrows to the waist)
      const wide = 1.75 - k * 0.12;
      for (const side of [1, -1]) {
        t.strapOver(bone, t.front(side * wide, up - 1.5, -0.2), t.front(side * 0.16, up, 0.3), 0.5, 0.3, 'rib');
      }
    }
    sc.cone(bone, 'torso', t.front(0, 3.4, 0.9), t.front(0, -4.6, 0.5), 0.62, 0.5, 0.2, { tag: 'sternum' });
  }

  // HER SHOULDERS
  if (look.shoulders === 'clavicle' || look.shoulders === 'bare') {
    // (her collarbones in bone over the bodice: two bars out from her throat)
    if (look.shoulders === 'clavicle') {
      for (const side of [1, -1]) {
        const a = t.front(side * 0.12, t.ribs.h[2] * 0.62, 0.7);
        const b = t.shoulderTop(side, 1.0);
        sc.cone(bone, 'torso', a, add(b, mul(u, -0.7)), 0.5, 0.42, 0.2, { tag: 'clavicle' });
        sc.ell(bone, 'torso', add(b, mul(u, -0.6)), [mul(f, 0.8), mul(l, 0.8), mul(u, 0.7)], 0.2, { tag: 'knob' });
      }
    }
  } else if (look.shoulders === 'vertebrae') {
    // A MANTLE OF VERTEBRAE: a row across each shoulder and round the back of her neck, each with a spur
    for (const side of [1, -1]) {
      for (let i = 0; i < 5; i++) {
        const k = i / 4;
        const p = lerp3(add(s.neck, add(mul(u, -0.6), mul(f, -0.6))), add(t.shoulderTop(side, 0.0), mul(l, -side * -1.6)), k);
        const c = add(p, mul(u, 0.9 - 0.5 * k * k));
        sc.box(bone, 'mantle', c, [mul(f, 1.9), mul(l, 0.9), mul(u, 0.9)], 0.5, 0.3, { tag: 'vert' });
        sc.cone(bone, 'mantle', add(c, mul(u, 0.5)), add(c, add(mul(u, 3.6 - k * 0.8), add(mul(l, side * 1.4 * k), mul(f, -0.6)))), 0.55, 0.14, 0.2, { tag: 'spur' });
      }
    }
  } else if (look.shoulders === 'capelet') {
    // A SHORT CAPE over her shoulders to her elbows, a bead of bone at its every fold
    const low = add(t.ribs.c, mul(u, -t.ribs.h[2] * 0.1));
    const capeCut = [{ n: mul(u, -1) as V3, o: -dot(u, low) }];
    const c0 = add(s.neck, mul(u, -3.6));
    sc.ell(gown, 'capelet', c0, [mul(f, t.ribs.h[0] + 2.2), mul(l, B.shoulderHalf + 2.6), mul(u, 6.0)], 0.6, { tag: 'capelet', cuts: capeCut });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const p = add(c0, add(mul(f, Math.cos(a) * (t.ribs.h[0] + 2.0)), mul(l, Math.sin(a) * (B.shoulderHalf + 2.4))));
      sc.ell(bone, 'capelet', [p[0], p[1], low[2] + 0.4], [mul(f, 0.6), mul(l, 0.6), mul(u, 0.6)], 0.2, { tag: 'bead' });
    }
  } else if (look.shoulders === 'feathers') {
    // A COLLAR OF FEATHERS: long black feathers laid round her shoulders, their tips out and down, a teal sheen on them
    const fea = sc.mat({ ramp: RAVEN, paint: (h) => (onBall(h.prim as Ell, h.p)[0] > 0.6 ? shadeOf(TEAL_LINE, h.tone - 1) : null) });
    // (laid all round her shoulders but before her throat, in two rows, the upper shorter; each flat, its tip out)
    const base = add(s.neck, mul(u, -2.4));
    for (const row of [0, 1]) {
      const n = row ? 11 : 9;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (0.32 + (1.36 * i) / (n - 1)) * (i % 2 ? 1 : 1);
        // (round from her left, behind her, to her right: a = 0 before her)
        const ang = a + (row ? 0.08 : 0);
        const dirs = [Math.cos(ang), Math.sin(ang)];
        for (const sd of [1, -1]) {
          if (sd < 0 && Math.abs(ang - Math.PI) < 0.05) continue;
          const radial = norm(add(mul(f, dirs[0]), mul(l, sd * dirs[1])));
          const reach = row ? 3.6 : 5.0;
          const root = add(base, add(mul(radial, (row ? 2.6 : 3.6) * (1 + 0.45 * Math.abs(dirs[1]))), mul(u, row ? 1.4 : 0)));
          // (going, blown back: more at her sides and before her than behind, where they already lie back)
          const lag = ((idle.featherLag ?? 0) / (row ? 3.6 : 5.0)) * (0.6 + 0.4 * dirs[0]);
          const out = norm(add(add(radial, mul(u, row ? -0.15 : -0.55)), mul(f, -lag)));
          const across = norm(cross(out, u));
          sc.ell(fea, 'feathers', add(root, mul(out, reach * 0.7)), [mul(out, reach), mul(across, 1.15), mul(norm(cross(out, across)), 0.55)], 0.3, { tag: 'feather' });
        }
      }
    }
    // and a fan of them standing up behind her neck
    for (let i = -3; i <= 3; i++) {
      const root = add(s.neck, add(mul(f, -2.2), add(mul(u, 0.2), mul(l, i * 1.1))));
      const out = norm(add(mul(u, 0.85), add(mul(f, -0.5 - (idle.featherLag ?? 0) / 4.4), mul(l, i * 0.32))));
      sc.ell(fea, 'feathers', add(root, mul(out, 3.0)), [mul(out, 4.4 - Math.abs(i) * 0.45), mul(norm(cross(out, f)), 1.1), mul(f, 0.5)], 0.3, { tag: 'feather' });
    }
  }

  // THE COLLAR
  if (look.collar === 'high') {
    // standing up behind her head, flared back: lace, edged in bone
    const uT = norm(add(u, mul(f, -0.5)));
    const fT = norm(add(f, mul(u, 0.5)));
    const c = add(s.neck, add(mul(f, -2.2), mul(uT, 3.2)));
    sc.box(trimM, 'collar', c, [mul(fT, 0.3), mul(l, B.shoulderHalf * 0.62), mul(uT, 3.6)], 0.3, 0.3, { tag: 'collar' });
    sc.cone(bone, 'collar', add(c, add(mul(uT, 3.5), mul(l, B.shoulderHalf * 0.6))), add(c, add(mul(uT, 3.5), mul(l, -B.shoulderHalf * 0.6))), 0.4, 0.4, 0.2, { tag: 'edge' });
  } else if (look.collar === 'bone') {
    // a standing fan of bones behind her head, longest at the middle
    for (let i = -4; i <= 4; i++) {
      const a = (i / 4) * 1.25;
      const root = add(s.neck, add(mul(f, -1.8), add(mul(l, Math.sin(a) * 2.6), mul(u, -0.2))));
      const out = norm(add(mul(u, Math.cos(a) * 1.0), add(mul(l, Math.sin(a) * 1.1), mul(f, -0.55))));
      const len = 6.2 - Math.abs(i) * 0.7;
      sc.cone(bone, 'collar', root, add(root, mul(out, len)), 0.55, 0.22, 0.2, { tag: 'collarbone' });
      sc.ell(bone, 'collar', add(root, mul(out, len)), [mul(f, 0.5), mul(l, 0.5), mul(u, 0.5)], 0.1, { tag: 'knob' });
    }
  }

  // THE CAPE: from the back of her shoulders to the floor behind her
  if (look.cape) {
    const cape = sc.mat({ ramp: GOWN_BLACK, paint: (h) => (onCone(h.prim as Cone, h.p, fw).around > 2.45 || onCone(h.prim as Cone, h.p, fw).around < -2.45 ? null : shadeOf(TEAL_LINE, h.tone - 1)) });
    const c0 = add(s.neck, add(mul(f, -1.6), mul(u, -1.2)));
    const c1: V3 = [foot[0] - fw[0] * (rBot * 0.35 + 3), foot[1] - fw[1] * (rBot * 0.35 + 3), 1.0];
    const back = { n: mul(fw, 1) as V3, o: dot(fw, s.neck) - 2.4 };
    sc.cone(cape, 'cape', c0, c1, B.shoulderHalf + 1.4, rBot + 2.2, 1.0, { tag: 'cape', cuts: [back, ...floorCut] });
  }

  // HER SLEEVES AND HANDS
  const gloved = look.sleeves === 'gloves';
  const glove = sc.mat({
    ramp: GLOVE_Q,
    paint: (h) => (farArm(h.prim.piece) ? shadeOf(GLOVE_Q, h.tone - 1) : null),
  });
  const handM = gloved ? glove : skin;
  for (const side of ['L', 'R'] as const) {
    const sh = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const piece = `arm${side}`;
    if (gloved) {
      // long gloves from above her elbows
      sc.cone(glove, piece, lerp3(sh, el, 0.45), el, 1.75, 1.5, 0.8, { tag: 'glove' });
      sc.cone(glove, piece, el, lerp3(el, ha, 0.9), 1.5, 1.2, 0.8, { tag: 'glove' });
      continue;
    }
    sc.cone(gown, piece, sh, el, 2.0, 1.7, 1.2, { tag: 'sleeve' });
    if (look.sleeves === 'bell') {
      // the sleeve widening from the elbow, its hanging lip under the wrist, trimmed
      const d = norm(sub(ha, el));
      sc.cone(gown, piece, el, lerp3(el, ha, 0.72), 1.7, 2.3, 0.8, { tag: 'sleeve' });
      const lip = lerp3(el, ha, 0.66);
      const drop = add(lip, add(mul(Z, -4.2), mul(d, -0.6)));
      sc.cone(gown, piece, lip, drop, 2.3, 1.4, 1.0, { tag: 'sleeve' });
      sc.cone(gown, piece, lerp3(el, ha, 0.7), lerp3(el, ha, 0.74), 2.35, 2.35, 0.2, { tag: 'cuff' });
    } else {
      sc.cone(gown, piece, el, lerp3(el, ha, 0.78), 1.6, 1.3, 1.0, { tag: 'sleeve' });
      sc.cone(gown, piece, lerp3(el, ha, 0.7), lerp3(el, ha, 0.8), 1.5, 1.45, 0.2, { tag: 'cuff' });
    }
  }

  // HER RIGHT FIST ROUND THE HAFT: the haft upright, leaning a little out and forward; her fingers round it, the thumb over
  // (in her idle the haft pivots on its foot, planted where it stands as drawn: it leans to wherever her fist is)
  let g = haftLean(s);
  if (idle.haftFoot) {
    const foot0 = idle.haftFoot;
    for (let i = 0; i < 3; i++) g = norm(sub(fistOn(s, g, grow).fistC, foot0));
  } else if (idle.haftLean) {
    const [a, b, c] = idle.haftLean;
    g = norm(add(mul(fw, a), add(mul(lw, b), mul(Z, c))));
  }
  const elR = s.elbowR;
  const haR = s.handR;
  const { fistC, d0, dR, oR } = fistOn(s, g, grow);
  sc.cone(handM, 'armR', lerp3(elR, haR, 0.86), add(haR, mul(d0, 0.25)), 1.25 * Math.sqrt(H), 1.5 * Math.sqrt(H), 0.3, { tag: 'wrist' });
  sc.box(handM, 'armR', fistC, [mul(dR, 1.4 * H), mul(oR, 1.15 * H), mul(g, 1.5 * H)], 0.8 * H, 0.5, { tag: 'fist' });
  // (the thumb wrapped over the top of the fingers, toward us)
  const thumbSide = dot(oR, fw) + dot(oR, mul(lw, -1)) >= 0 ? 1 : -1;
  // (marks: the thumb brought round onto the front of the fist beside the knuckles, a pale mark of its own)
  sc.ell(handM, 'armR', add(fistC, add(mul(g, 1.25 * H), add(mul(oR, thumbSide * (marks ? 0.95 : 0.55) * H), mul(dR, (marks ? 0.75 : 0.15) * H)))), [mul(dR, 0.95 * H), mul(oR, (marks ? 0.65 : 0.5) * H), mul(g, (marks ? 0.65 : 0.5) * H)], 0.3, { tag: 'thumb' });
  // (the knuckles, a ridge along the front of the fist)
  // (marks: the knuckles a narrower ridge standing out further, so that the fist's darker curled fingers show beside it as a band)
  if (marks) sc.box(handM, 'armR', add(fistC, add(mul(dR, 1.4 * H), mul(oR, -thumbSide * 0.3 * H))), [mul(dR, 0.4 * H), mul(oR, 0.5 * H), mul(g, 1.4 * H)], 0.25 * H, 0.4, { tag: 'knuckles' });
  else sc.box(handM, 'armR', add(fistC, mul(dR, 1.25 * H)), [mul(dR, 0.35 * H), mul(oR, 0.9 * H), mul(g, 1.35 * H)], 0.3 * H, 0.4, { tag: 'knuckles' });

  // HER LEFT HAND OPEN, palm up before her, the fingers curled a little up round the soul burning in it
  const elL = s.elbowL;
  const haL = s.handL;
  const dL = norm(sub(haL, elL));
  const pu0 = norm(sub(Z, mul(dL, dL[2])));
  const across0 = norm(cross(dL, pu0));
  // (her idle: the hand turned about its length, the soul turned with it)
  const roll = ((idle.palmRoll ?? 0) * Math.PI) / 180;
  const pu = norm(add(mul(pu0, Math.cos(roll)), mul(across0, Math.sin(roll))));
  const across = norm(cross(dL, pu));
  const palmC = add(haL, mul(dL, 1.0 * H));
  sc.cone(handM, 'armL', lerp3(elL, haL, 0.86), add(haL, mul(dL, 0.2)), 1.2 * Math.sqrt(H), 1.45 * Math.sqrt(H), 0.3, { tag: 'wrist' });
  sc.box(handM, 'armL', palmC, [mul(dL, 1.15 * H), mul(pu, 0.5 * H), mul(across, 1.2 * H)], 0.45 * H, 0.5, { tag: 'palm' });
  // (marks: the fingers slimmer and spread, their ends rising apart round the soul, the thumb set further out from them, so
  // that at the game's size the thumb stands apart and the fingers' ends are more than one mark)
  const spread = marks ? 1.05 : 0.62;
  const thick = marks ? 0.7 : 1;
  for (let i = 0; i < 4; i++) {
    const off = mul(across, (i - 1.5) * spread * H);
    const base = add(palmC, add(mul(dL, 0.95 * H), off));
    const fan = marks ? mul(across, (i - 1.5) * 0.55 * H) : ([0, 0, 0] as V3);
    const midF = add(base, add(mul(dL, (1.05 - Math.abs(i - 1.5) * 0.15) * H), add(mul(pu, 0.3 * H), fan)));
    const tip = add(midF, add(mul(dL, 0.45 * H), add(mul(pu, (marks ? 1.0 : 0.75) * H), fan)));
    sc.cone(handM, 'armL', base, midF, 0.34 * H * thick, 0.3 * H * thick, 0.3 * thick, { tag: 'finger' });
    sc.cone(handM, 'armL', midF, tip, 0.3 * H * thick, 0.24 * H * thick, 0.3 * thick, { tag: 'finger' });
  }
  const tOut = marks ? 2.3 : 1.75;
  sc.cone(handM, 'armL', add(palmC, add(mul(across, -1.0 * H), mul(dL, -0.3 * H))), add(palmC, add(mul(across, -tOut * H), add(mul(dL, 0.7 * H), mul(pu, 0.7 * H)))), 0.42 * H * thick, 0.3 * H * thick, 0.3 * thick, { tag: 'thumb' });
  // (marks: the soul floating a little higher over her palm, so that her fingers' ends are seen under it, apart)
  const soulSeat = add(palmC, mul(pu, fireFoot(idle.soul?.size ?? QUEEN_SOUL.size) * 0.7 + 0.6 * H + (marks ? 1.6 * H : 0)));

  // THE BELT
  if (look.belt === 'wraps') {
    t.waistBand(trimM, 1.6, 1.1, 0.5);
  } else {
    const bc = t.waistBand(look.belt === 'cord' ? bone : trimM, look.belt === 'cord' ? 0.55 : 0.85, 1.0, 0.6);
    const fr = add(bc, mul(t.f, t.belly.h[0] + 1.0));
    if (look.belt === 'skull' || look.belt === 'chain') {
      // a skull for a clasp, its eyes dark
      const sk = add(fr, mul(t.u, -0.3));
      sc.ell(bone, 'belt', sk, [mul(t.f, 1.0), mul(t.l, 1.25), mul(t.u, 1.35)], 0.3, { tag: 'skull' });
      sc.ell(bone, 'belt', add(sk, add(mul(t.u, -1.2), mul(t.f, -0.1))), [mul(t.f, 0.7), mul(t.l, 0.8), mul(t.u, 0.5)], 0.3, { tag: 'jaw' });
      for (const sd of [1, -1]) sc.mark(add(sk, add(mul(t.f, 1.0), add(mul(t.l, sd * 0.5), mul(t.u, 0.1)))), look.belt === 'skull' ? CYAN[2] : '#1a1424');
    }
    if (look.belt === 'chain') {
      // a chain of little skulls hung from her left hip
      for (let i = 0; i < 4; i++) {
        const a = 0.5 + i * 0.32;
        const c = add(bc, add(mul(t.f, Math.cos(a) * (t.belly.h[0] + 1.4)), add(mul(t.l, Math.sin(a) * (t.belly.h[1] + 1.4)), mul(t.u, -1.6 - Math.sin(i * 1.3) * 0.6 - i * 0.7))));
        sc.ell(bone, 'belt', c, [mul(t.f, 0.8), mul(t.l, 0.8), mul(t.u, 0.95)], 0.2, { tag: 'skull' });
      }
    }
  }
  if (look.id === '09') {
    // grave-linen bound over her gown: bands round her waist and across her bodice
    const linen = sc.mat({ ramp: GRAVE, paint: (h) => ((h.x + h.y) % 4 === 0 ? shadeOf(GRAVE, h.tone - 1) : null) });
    t.strapOver(linen, t.shoulderTop(1, 0.9), t.hipFront(-0.9), 0.7, 0.55, 'wrap');
    t.strapOver(linen, t.shoulderTop(-1, 0.9), add(t.hipFront(0.2), mul(t.u, 3.5)), 0.7, 0.7, 'wrap');
    t.waistBand(linen, 1.5, 1.25, 0.65);
    for (const side of ['L', 'R'] as const) {
      const el = side === 'L' ? s.elbowL : s.elbowR;
      const ha = side === 'L' ? s.handL : s.handR;
      for (let i = 0; i < 2; i++) sc.cone(linen, `arm${side}`, lerp3(el, ha, 0.15 + i * 0.25), lerp3(el, ha, 0.27 + i * 0.25), 1.75, 1.65, 0.2, { tag: 'wrap' });
    }
  }

  // HER HAIR
  const hair = sc.mat({
    ramp: look.hair,
    meld: false,
    paint: (h) => {
      if (h.prim.tag === 'braid') {
        const b = onBall(h.prim as Ell, h.p);
        if (b[0] + b[2] * 0.5 < -0.3) return shadeOf(look.hair, h.tone - 1);
        return null;
      }
      // (strands: darker runs down the falls of it, a lighter one here and there)
      if (h.prim.tag === 'fall' || h.prim.tag === 'end' || h.prim.tag === 'lock') {
        if (h.x % 3 === 0) return shadeOf(look.hair, h.tone - 1);
        if ((h.x * 7 + Math.floor(h.y / 5)) % 11 === 0) return shadeOf(look.hair, h.tone + 1);
        return null;
      }
      return (h.x + Math.floor(h.y / 3)) % 4 === 0 ? shadeOf(look.hair, h.tone - 1) : null;
    },
  });
  {
    // (her hairline drawn back off her brow, so her face is seen whole from above as the camera sees her (his “Why doesn’t
    // she have a face?”): the cap of it cut back at her brow; and the back of her head under it all hair, down to her nape)
    const capCut = (() => {
      const n = norm(add(mul(hf, 1), mul(hu, -0.7)));
      return [{ n, o: dot(n, hat(0.2, 0, 0.45)) }];
    })();
    const capAxes = [mul(hf, R[0] * 0.95), mul(hl, R[1] * 0.97), mul(hu, R[2] * 0.88)] as const;
    sc.ell(hair, 'head', hat(-0.12, 0, 0.14), capAxes, 0.6, { tag: 'cap', cuts: capCut });
    sc.ell(hair, 'head', hat(-0.12, 0, 0.14), capAxes, 0.6, { tag: 'cap', cuts: [{ n: hf, o: dot(hf, hat(-0.02, 0, 0)) }] });
    // parted in the middle, swept back from her brow over her temples to behind her ears (off her face: they hid her brows)
    for (const side of [1, -1]) {
      sc.cone(hair, 'head', hat(0.3, side * 0.28, 0.8), hat(-0.02, side * 0.9, 0.02), 1.0, 0.9, 0.6, { tag: 'sweep' });
    }
    const back = (k: number, out = 0): V3 => {
      // a point down her back: k 0 the back of her head to 1 her waist
      const nape = hat(-0.7, 0, -0.1);
      const shb = add(s.neck, add(mul(f, -(t.ribs.h[0] * 0.75 + 1.4 + out)), mul(u, -2.4)));
      const low = add(t.ribs.c, add(mul(f, -(t.ribs.h[0] + 1.2 + out)), mul(u, -t.ribs.h[2] * 0.9)));
      return k < 0.4 ? lerp3(nape, shb, k / 0.4) : lerp3(shb, low, (k - 0.4) / 0.6);
    };
    const fall = (len: number, wide: number, kind: 'fall' | 'loose', mat = hair, piece = 'fall', out = 0): void => {
      // a sheet of hair down her back, wide and flat, the ends ragged
      const N = 5;
      for (let i = 0; i < N; i++) {
        const k0 = (i / N) * len;
        const k1 = ((i + 1) / N) * len;
        const a = back(k0, out);
        const b = back(k1, out);
        const along = norm(sub(b, a));
        const side = norm(cross(along, f));
        const thin = norm(cross(side, along));
        // (narrow at her nape, spreading over her shoulder blades, tapering to its ends)
        const prof = [0.62, 0.9, 1.0, 0.95, 0.72][i];
        const wd = wide * prof * (1 + (kind === 'loose' ? 0.25 : 0.04) * i);
        sc.box(mat, piece, lerp3(a, b, 0.5), [mul(along, Math.hypot(...sub(b, a)) * 0.5 + 0.6), mul(side, wd), mul(thin, 1.2)], 1.1, 0.9, { tag: 'fall' });
      }
      {
        // (its ends in three locks, the middle longest)
        const a = back(len * 0.86, out);
        const b = back(len, out);
        const along = norm(sub(b, a));
        const side = norm(cross(along, f));
        for (const k of [-1, 0, 1]) {
          const p0 = add(b, mul(side, k * wide * 0.5));
          sc.cone(mat, piece, add(p0, mul(along, -1.6)), add(p0, add(mul(along, 2.6 - Math.abs(k) * 1.2), mul(side, k * 0.6))), 1.2, 0.35, 0.6, { tag: 'end' });
        }
      }
      if (kind === 'loose' && mat === hair) {
        // and strands blown loose out to either side
        for (const sd of [1, -1]) {
          for (const k of [0.2, 0.45]) {
            const a = back(k);
            sc.cone(hair, 'fall', a, add(back(k + 0.45), add(mul(l, sd * (wide + 1.6 + k * 2)), mul(f, 0.8))), 1.0, 0.4, 0.6, { tag: 'strand' });
          }
        }
      }
    };
    // locks falling in front of her shoulders
    const locks = (len: number, r: number): void => {
      for (const side of [1, -1]) {
        const a = hat(0.0, side * 0.9, -0.2);
        const b = add(t.shoulderTop(side, 1.4), mul(u, -1.2));
        const c = add(b, add(mul(u, -len), mul(f, 0.4)));
        sc.cone(hair, 'locks', a, b, r, r * 0.9, 0.8, { tag: 'lock' });
        sc.cone(hair, 'locks', b, c, r * 0.9, r * 0.55, 0.8, { tag: 'lock' });
      }
    };
    if (look.hairKind === 'long') {
      fall(1.0, B.shoulderHalf * 0.55, 'fall');
      locks(7.5, 1.25);
    } else if (look.hairKind === 'sleek') {
      fall(0.75, B.shoulderHalf * 0.42, 'fall');
    } else if (look.hairKind === 'loose') {
      fall(1.0, B.shoulderHalf * 0.62, 'loose');
      locks(9.5, 1.4);
    } else if (look.hairKind === 'braid') {
      // a single thick braid over her left shoulder, down her front to her waist
      fall(0.35, B.shoulderHalf * 0.4, 'fall');
      let a = hat(-0.4, 0.75, -0.4);
      const path: V3[] = [add(t.shoulderTop(1, 1.0), mul(u, 0.6)), t.front(0.62, 1.2, 1.2), t.front(0.55, -3.5, 1.0), t.front(0.5, -7.5, 0.6)];
      for (const p of path) {
        const n = 3;
        for (let i = 0; i < n; i++) {
          const c = lerp3(a, p, (i + 0.5) / n);
          const along = norm(sub(p, a));
          const sideB = norm(cross(along, f));
          sc.ell(hair, 'braid', add(c, mul(sideB, (i % 2 ? 0.35 : -0.35))), [mul(along, 1.35), mul(sideB, 1.15), mul(norm(cross(sideB, along)), 1.0)], 0.4, { tag: 'braid' });
        }
        a = p;
      }
      sc.ell(trimM, 'braid', add(a, mul(u, 0.4)), [mul(f, 0.8), mul(l, 0.8), mul(u, 0.5)], 0.2, { tag: 'tie' });
      sc.cone(hair, 'braid', a, add(a, add(mul(u, -2.4), mul(f, 0.3))), 0.9, 0.3, 0.3, { tag: 'tuft' });
    } else if (look.hairKind === 'bun') {
      // up in a knot at the back of her crown
      sc.ell(hair, 'bun', hat(-0.78, 0, 0.55), [mul(hf, 2.4), mul(hl, 2.6), mul(hu, 2.3)], 0.6, { tag: 'bun' });
    } else if (look.hairKind === 'veil') {
      // a short fall of hair, and the black veil over it from her crown down her back to her knees, framing her face
      fall(0.5, B.shoulderHalf * 0.45, 'fall');
      const veil = sc.mat({
        ramp: GOWN_BLACK,
        paint: (h) => {
          if (h.prim.tag === 'drape') {
            // its folds, darker runs down it, and its hem edged
            const { t: k, around } = onCone(h.prim as Cone, h.p, mul(fw, -1));
            if (k > 0.97) return shadeOf(GOWN_SLATE, h.tone);
            if (Math.floor((around + Math.PI) * 2.4) % 3 === 0) return shadeOf(GOWN_BLACK, h.tone - 1);
          }
          return (h.x * 3 + h.y * 2) % 7 === 0 ? shadeOf(GOWN_SLATE, h.tone) : null;
        },
      });
      // (behind her: a cone of it from the back of her head to below her knees, cut away before her, hanging round her back
      // and shoulders as cloth does)
      const va = hat(-0.55, 0, 0.35);
      const vb: V3 = add(add(t.pel.c, mul(fw, -(rTop + 1.2))), [0, 0, -13]);
      const vcut = { n: fw, o: dot(fw, s.neck) - 0.6 };
      sc.cone(veil, 'veil', va, vb, R[1] * 1.05, B.shoulderHalf * 1.05, 1.0, { tag: 'drape', cuts: [vcut] });
      // (over her head and falling to her shoulders all round, open before her whole face, brow to chin)
      const crownP = hat(-0.15, 0, 0.55);
      const shoulders = add(s.neck, add(mul(u, -2.6), mul(f, -1.0)));
      sc.cone(veil, 'veil', crownP, shoulders, R[1] * 1.2, B.shoulderHalf * 0.95, 1.2, { tag: 'veilhood' });
      sc.ell(veil, 'veil', hat(0.98, 0, 0.0), [mul(hf, R[0] * 0.82), mul(hl, R[1] * 0.88), mul(hu, R[2] * 1.02)], 0.6, { carve: true });
    }
  }

  // THE CROWN OF BONES
  {
    // (worn high on her head, over her hair and off her brow, so her face is seen whole under it; on her veil, if she wears
    // one: up and out over it)
    const veiled = look.hairKind === 'veil';
    const ringUp = veiled ? 0.72 : 0.88;
    const ringOut = veiled ? 1.12 : 0.6;
    const ringAt = (a: number, out = 1.0): V3 => hat(Math.cos(a) * 0.9 * out * ringOut - 0.1, Math.sin(a) * 0.95 * out * ringOut, ringUp);
    const radial = (a: number): V3 => norm(add(mul(hf, Math.cos(a)), mul(hl, Math.sin(a))));
    // the band: beads of bone round her head
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      sc.ell(bone, 'crown', ringAt(a), [mul(hf, 0.75), mul(hl, 0.75), mul(hu, 0.6)], 0.4, { tag: 'band' });
    }
    // a bone: a shaft from `a` to `b` with a knob at its end
    const boneRod = (a: V3, b: V3, r = 0.5, knob = 0.6): void => {
      sc.cone(bone, 'crown', a, b, r, r * 0.6, 0.2, { tag: 'spike' });
      if (knob > 0) sc.ell(bone, 'crown', b, [mul(hf, knob), mul(hl, knob), mul(hu, knob)], 0.2, { tag: 'knob' });
    };
    const gem = (p: V3, r = 0.85): void => {
      sc.ell(soul, 'crown', p, [mul(hf, r), mul(hl, r), mul(hu, r * 1.15)], 0.1, { tag: 'gem' });
    };
    const fan = (n: number, arc: number, len: number, spread: number, r = 0.5, knob = 0.6, bend = 0): V3[] => {
      const tips: V3[] = [];
      for (let i = 0; i < n; i++) {
        const k = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        const a = k * arc;
        const base = ringAt(a);
        const L = len * (1 - 0.42 * Math.abs(k));
        const dir = norm(add(mul(hu, 1), add(mul(radial(a), spread * Math.abs(k) + 0.08), mul(hf, -0.12))));
        let tip = add(base, mul(dir, L));
        if (bend) {
          const midP = add(base, mul(dir, L * 0.55));
          const kink = norm(add(dir, mul(radial(a + (i % 2 ? 0.8 : -0.8)), bend)));
          tip = add(midP, mul(kink, L * 0.5));
          sc.cone(bone, 'crown', base, midP, r, r * 0.8, 0.2, { tag: 'spike' });
          sc.cone(bone, 'crown', midP, tip, r * 0.8, r * 0.35, 0.2, { tag: 'spike' });
        } else {
          boneRod(base, tip, r, knob);
        }
        tips.push(tip);
      }
      return tips;
    };
    if (look.crown === 'fan') {
      const tips = fan(7, 1.5, 9.0, 1.05, 0.55, 0.62);
      gem(add(tips[3], mul(hu, 0.9)), 0.9);
    } else if (look.crown === 'slender') {
      const tips = fan(5, 1.1, 7.5, 0.45, 0.42, 0.5);
      gem(add(tips[2], mul(hu, 0.7)), 0.7);
    } else if (look.crown === 'antler') {
      for (let i = 0; i < 5; i++) {
        const k = (i / 4) * 2 - 1;
        const a = k * 1.3;
        const base = ringAt(a);
        const dir = norm(add(mul(hu, 1), mul(radial(a), 0.7 * Math.abs(k) + 0.15)));
        const L = 9.5 * (1 - 0.35 * Math.abs(k));
        const tip = add(base, mul(dir, L));
        boneRod(base, tip, 0.6, 0.0);
        // (a tine branching out of it, and one more off the tallest)
        const at = add(base, mul(dir, L * 0.5));
        const tine = norm(add(dir, mul(radial(a + (k >= 0 ? 1.4 : -1.4)), 1.1)));
        boneRod(at, add(at, mul(tine, L * 0.45)), 0.42, 0.0);
        if (i === 2) {
          const at2 = add(base, mul(dir, L * 0.75));
          boneRod(at2, add(at2, mul(norm(add(dir, mul(hl, -1.0))), L * 0.35)), 0.36, 0.0);
          gem(add(base, mul(dir, L * 0.3)), 0.8);
        }
      }
    } else if (look.crown === 'finger') {
      // a ring of short finger-bones, each in two joints, all round her head
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        const base = ringAt(a);
        const dir = norm(add(mul(hu, 1), mul(radial(a), 0.35)));
        const j = add(base, mul(dir, 2.6));
        const tip = add(j, mul(norm(add(dir, mul(radial(a), -0.35))), 2.0));
        sc.cone(bone, 'crown', base, j, 0.5, 0.42, 0.2, { tag: 'spike' });
        sc.ell(bone, 'crown', j, [mul(hf, 0.5), mul(hl, 0.5), mul(hu, 0.45)], 0.2, { tag: 'knob' });
        sc.cone(bone, 'crown', j, tip, 0.42, 0.28, 0.2, { tag: 'spike' });
      }
      gem(add(ringAt(0, 1.08), mul(hu, 0.2)), 0.8);
    } else if (look.crown === 'cage') {
      // bones arched up from round her brow to meet over her head, holding a soul
      const apex = hat(-0.1, 0, ringUp + 1.95);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.26;
        const base = ringAt(a);
        const midP = add(add(base, mul(radial(a), 1.6)), mul(hu, 4.2));
        sc.cone(bone, 'crown', base, midP, 0.5, 0.45, 0.2, { tag: 'spike' });
        sc.cone(bone, 'crown', midP, apex, 0.45, 0.4, 0.2, { tag: 'spike' });
      }
      gem(lerp3(hat(-0.1, 0, ringUp), apex, 0.55), 1.3);
      sc.ell(bone, 'crown', apex, [mul(hf, 0.8), mul(hl, 0.8), mul(hu, 0.7)], 0.2, { tag: 'knob' });
      boneRod(apex, add(apex, mul(hu, 2.4)), 0.42, 0.5);
    } else if (look.crown === 'spikes') {
      const tips = fan(9, 1.5, 11.5, 0.18, 0.42, 0.0);
      gem(add(lerp3(ringAt(0), tips[4], 0.25), mul(hf, 0.4)), 0.85);
    } else if (look.crown === 'thorn') {
      const tips = fan(9, 1.6, 8.0, 0.6, 0.48, 0.0, 0.7);
      void tips;
      gem(add(ringAt(0, 1.06), mul(hu, 0.6)), 0.8);
    } else if (look.crown === 'horns') {
      // two great horns from her crown, curled up and back and out; three short bones between
      for (const side of [1, -1]) {
        let a = ringAt(side * 0.95);
        let r = 1.05;
        let dir = norm(add(mul(hu, 0.6), add(mul(hl, side * 0.75), mul(hf, 0.1))));
        for (let i = 0; i < 6; i++) {
          const b = add(a, mul(dir, 2.2));
          sc.cone(bone, 'crown', a, b, r, r * 0.8, 0.5, { tag: 'horn' });
          a = b;
          r *= 0.8;
          dir = norm(add(dir, add(mul(hu, 0.5 - i * 0.12), add(mul(hl, -side * 0.18), mul(hf, -0.35)))));
        }
      }
      fan(3, 0.45, 5.0, 0.3, 0.42, 0.45);
      gem(add(ringAt(0, 1.05), mul(hu, 0.3)), 0.8);
    } else if (look.crown === 'halo') {
      // a halo of thin bones radiating behind her head
      const c = hat(-1.05, 0, 0.35);
      const ux = norm(add(mul(hu, 1), mul(hf, -0.25)));
      for (let i = 0; i < 11; i++) {
        const a = -Math.PI * 0.55 + (i / 10) * Math.PI * 1.1;
        const dir = norm(add(mul(ux, Math.cos(a)), mul(hl, Math.sin(a))));
        const r0 = R[2] * 1.05;
        const L = i % 2 === 0 ? 5.2 : 3.6;
        boneRod(add(c, mul(dir, r0)), add(c, mul(dir, r0 + L)), 0.4, i % 2 === 0 ? 0.5 : 0);
      }
      gem(add(ringAt(0, 1.05), mul(hu, 0.2)), 0.8);
    } else if (look.crown === 'nimbus') {
      // 09'S HALO OF BONES, DRAWN TO READ ON HER (his pick, “6 with 9’s head dress”): fewer, stouter bones radiating behind
      // her head, none below her brow (09's lowest lay beside her eyes), tied by a ring of bone through their middles so it
      // reads as a halo, not as spikes; its soul at its top, not on her brow (over her mask it read as a third eye)
      // (turned about the upright, `haloYaw`, its frame `hfH`/`hlH`: seen from behind it faces the eye as from in front)
      const hy = ((idle.haloYaw ?? 0) * Math.PI) / 180;
      const yawZ = (v: V3): V3 => {
        const par = mul(Z, v[2]);
        return add(par, add(mul(sub(v, par), Math.cos(hy)), mul(cross(Z, v), Math.sin(hy))));
      };
      const hfH = yawZ(hf);
      const hlH = yawZ(hl);
      const c = add(s.head, add(mul(hfH, -1.05 * R[0] - (idle.haloTrail ?? 0)), mul(hu, R[2] * 0.35)));
      const ux = norm(add(mul(hu, 1), mul(hfH, -0.25)));
      const N = 7;
      const arc = Math.PI * 0.45;
      const CUP = 0.6;
      // (cupped round the back of her head, its two ends come forward a little, so that from behind and to her side, as the
      // game shows her going away, it is still a crescent of bone and not a stick seen edge on)
      const dirAt = (a: number): V3 => norm(add(mul(ux, Math.cos(a)), add(mul(hlH, Math.sin(a)), mul(hfH, CUP * (1 - Math.cos(a))))));
      const r0 = R[2] * 0.95;
      const rRing = r0 + 3.6;
      // (her idle, her habit: the halo's bones drifting, unbound by anything, each floating out from her head and back in turn,
      // a wave of it running round the halo from her left to her right; the ring of bone rocking a little the other way)
      const ph = idle.halo;
      const drift = (i: number): number => (ph === undefined ? 0 : Math.sin(Math.PI * 2 * (ph - i / N)));
      const rock = ph === undefined ? 0 : -0.05 * Math.sin(Math.PI * 2 * ph);
      for (let i = 0; i < N; i++) {
        const a = -arc + (i / (N - 1)) * arc * 2 + 0.03 * drift(i + 1.5);
        const dir = dirAt(a);
        const L = i % 2 === 1 ? 5.4 : 3.6;
        const out = (idle.haloAmp ?? 0.9) * drift(i);
        boneRod(add(c, mul(dir, r0 + out)), add(c, mul(dir, r0 + L + out)), 0.72, i % 2 === 1 ? 0.8 : 0);
      }
      const M = 14;
      for (let i = 0; i < M; i++) {
        const a0 = -arc + (i / M) * arc * 2 + rock;
        const a1 = -arc + ((i + 1) / M) * arc * 2 + rock;
        sc.cone(bone, 'crown', add(c, mul(dirAt(a0), rRing)), add(c, mul(dirAt(a1), rRing)), 0.62, 0.62, 0.3, { tag: 'spike' });
      }
      gem(add(c, mul(dirAt(rock), rRing + 1.6 + 0.5 * drift((N - 1) / 2))), 1.0);
    } else {
      // the tallest: seven long bones, a cross-bar of bone across their middles, a soul at the top of each of the three middle ones
      const tips = fan(7, 1.35, 13.0, 0.55, 0.55, 0.62);
      const bar0 = lerp3(ringAt(-0.75), tips[1], 0.35);
      const bar1 = lerp3(ringAt(0.75), tips[5], 0.35);
      sc.cone(bone, 'crown', bar0, lerp3(ringAt(0), tips[3], 0.42), 0.38, 0.38, 0.2, { tag: 'spike' });
      sc.cone(bone, 'crown', lerp3(ringAt(0), tips[3], 0.42), bar1, 0.38, 0.38, 0.2, { tag: 'spike' });
      gem(add(tips[3], mul(hu, 1.0)), 1.0);
      gem(add(tips[2], mul(hu, 0.6)), 0.6);
      gem(add(tips[4], mul(hu, 0.6)), 0.6);
    }
  }

  // THE SCYTHE: its haft of bone through her fist, planted at her foot; its blade from the top, out to her right and back,
  // curving down, its inner edge burning cyan
  // (moving, the haft is one stick fixed in her fist, as long under it and over it as when she stands)
  const tallK = idle.haftTall ?? 1.15;
  const moved = idle.haftFoot || idle.haftLean ? haftRest(look, tallK) : null;
  const haftLow = moved ? add(fistC, mul(g, -(moved.below + (idle.haftDown ?? 0)))) : add(fistC, mul(g, -fistC[2] / g[2] + 0.4));
  const haftTop = moved ? add(fistC, mul(g, moved.above)) : add(fistC, mul(g, (B.tall * tallK - fistC[2]) / g[2]));
  const haftLen = Math.hypot(...sub(haftTop, haftLow));
  const haftM = sc.mat({
    ramp: BONE_Q,
    paint: (h) => {
      if (look.haft === 'wrapped' && h.prim.tag === 'haft') {
        const { t: a } = onCone(h.prim as Cone, h.p, fw);
        const zz = a * haftLen;
        // (wrapped in teal cloth for a hand's breadth above and below her fist, bound diagonally)
        if (Math.abs(zz - (fistC[2] - haftLow[2])) < 7.5 && (h.x + h.y) % 3 !== 0) return shadeOf(TEAL_LINE, h.tone - 1);
      }
      if (h.prim.tag === 'vert') return (h.y % 2 === 0) ? shadeOf(BONE_Q, h.tone - 1) : null;
      // (the grip wrapped in teal cloth a little above and below her fist, so that the fist stands apart from the bone)
      if (marks && h.prim.tag === 'haft') {
        const { t: a } = onCone(h.prim as Cone, h.p, fw);
        const zz = a * haftLen - (fistC[2] - haftLow[2]) / Math.max(0.2, g[2]);
        if (Math.abs(zz) < 4.2 * H) return shadeOf(TEAL_LINE, h.tone);
      }
      return null;
    },
  });
  sc.cone(haftM, 'haft', haftLow, haftTop, 0.78, 0.7, 0.3, { tag: 'haft' });
  if (look.haft === 'knuckle') {
    // the joints of a long bone, swelling every so often along it
    for (const k of [0.12, 0.34, 0.78, 0.97]) {
      const p = lerp3(haftLow, haftTop, k);
      if (Math.abs(p[2] - fistC[2]) < 4) continue;
      sc.ell(haftM, 'haft', p, [mul(fw, 1.2), mul(lw, 1.2), mul(g, 1.0)], 0.6, { tag: 'joint' });
    }
  } else if (look.haft === 'spine') {
    // a spine: vertebrae one over another all its length
    for (let zz = 2.5; zz < haftLen - 2; zz += 2.0) {
      const p = add(haftLow, mul(g, zz));
      if (Math.abs(p[2] - fistC[2]) < 3.4) continue;
      sc.box(haftM, 'haft', p, [mul(fw, 1.05), mul(lw, 1.05), mul(g, 0.55)], 0.35, 0.2, { tag: 'vert' });
    }
  } else if (look.haft === 'plain') {
    sc.cone(iron, 'haft', add(haftLow, mul(g, 5.0)), add(haftLow, mul(g, 5.8)), 1.0, 1.0, 0.1, { tag: 'band' });
  }
  // an iron foot, and the iron collar where the blade is set
  sc.cone(iron, 'haft', add(haftLow, mul(g, -0.3)), add(haftLow, mul(g, 2.2)), 0.9, 0.95, 0.2, { tag: 'ferrule' });
  sc.cone(iron, 'haft', add(haftTop, mul(g, -3.2)), add(haftTop, mul(g, -1.6)), 1.15, 1.15, 0.2, { tag: 'collar' });
  sc.ell(bone, 'haft', add(haftTop, mul(g, 0.4)), [mul(fw, 1.0), mul(lw, 1.0), mul(g, 1.0)], 0.3, { tag: 'cap' });
  sc.ell(soul, 'haft', add(haftTop, add(mul(g, -2.4), mul(norm(add(fw, mul(lw, -0.4))), 1.15))), [mul(fw, 0.55), mul(lw, 0.55), mul(g, 0.6)], 0.1, { tag: 'gem' });

  const bladeSegs: V3[][] = [];
  const bladeM = sc.mat({
    ramp: BLADE_Q,
    paint: (h) => {
      if (h.prim.tag === 'blade') {
        const b = onBall(h.prim as Box, h.p);
        // the cutting edge, its inner edge, burning the friend's cyan
        if (b[1] < -0.55) return h.tone >= 3 ? CYAN[3] : CYAN[2];
        // the light running along it (idle.glint): its flat flashing pale, a band across it
        if (idle.glint !== undefined && bladeSegs.length) {
          const segs = bladeSegs[0];
          let best = 0;
          let bd = Infinity;
          segs.forEach((c, i) => {
            const d = Math.hypot(...sub(h.p, c));
            if (d < bd) { bd = d; best = i; }
          });
          const k = (best + 0.5) / segs.length;
          const off = Math.abs(k - idle.glint);
          if (off < 0.07) return BLADE_Q[4];
          if (off < 0.15) return h.tone >= 2 ? BLADE_Q[4] : BLADE_Q[3];
        }
        // a groove along it under its back
        if (Math.abs(b[1] - 0.25) < 0.13) return shadeOf(BLADE_Q, h.tone - 1);
      }
      if (h.prim.tag === 'tooth') return h.tone >= 3 ? CYAN[3] : CYAN[2];
      return null;
    },
  });
  /** One blade from the head of the haft: out along `out`, `L` long, `W` broad at its root, bent down by `bow` and hooked by `hook`. */
  const bladeOf = (root: V3, out: V3, L0: number, W0: number, bow: number, rise: number, hook: number, teeth = 0): void => {
    const N = 9;
    const L = L0 * (idle.bladeGrow ?? 1);
    const W = W0 * (idle.bladeGrow ?? 1);
    const segs: V3[] = [];
    bladeSegs.push(segs);
    const flatK = idle.bladeFlat ?? 0;
    // (flat: its curve turned from downward to round, toward the side its edge is on)
    const round = norm(cross(Z, out));
    const spine = (k: number): V3 => {
      // (out, rising a little, then curving down; `hook` turns its point back in toward the haft)
      const drop = L * (rise * k - bow * k * k);
      return add(root, add(mul(out, L * k * (1 - hook * 0.35 * k * k)), add(mul(Z, drop * (1 - flatK) + L * rise * k * flatK * 0.3), mul(round, -L * bow * k * k * flatK))));
    };
    for (let i = 0; i < N; i++) {
      const k0 = i / N;
      const k1 = (i + 1) / N;
      const p0 = spine(k0);
      const p1 = spine(k1);
      const a = norm(sub(p1, p0));
      const wdUp = norm(sub(Z, mul(a, dot(Z, a))));
      // (flat: its breadth level, on the inside of its curve)
      const wdLevel = norm(cross(a, Z));
      const wd = flatK > 0 ? norm(add(mul(wdUp, 1 - flatK), mul(wdLevel, flatK))) : wdUp;
      const nbb = norm(cross(a, wd));
      const km = (k0 + k1) / 2;
      const wid = W * Math.pow(1 - km, 0.75) + 0.35;
      const c = add(lerp3(p0, p1, 0.5), mul(wd, -wid * 0.5));
      segs.push(c);
      sc.box(bladeM, 'blade', c, [mul(a, Math.hypot(...sub(p1, p0)) * 0.5 + 0.35), mul(wd, wid * 0.5 + 0.2), mul(nbb, 0.32)], 0.25, 0.4, { tag: 'blade' });
      if (teeth && i >= 1 && i < N - 2 && i % 2 === 1) {
        const e = add(c, mul(wd, -wid * 0.5));
        sc.cone(bladeM, 'blade', e, add(e, add(mul(wd, -1.6), mul(a, -0.5))), 0.55, 0.08, 0.1, { tag: 'tooth' });
      }
    }
  };
  const outR0 = norm(add(mul(lw, -0.82), mul(fw, -0.5)));
  const tr = ((idle.bladeTurn ?? 0) * Math.PI) / 180;
  /** A way about the upright, turned with her scythe in her fist. */
  const turnB = (v: V3): V3 => add(mul(v, Math.cos(tr)), mul(cross(Z, v), Math.sin(tr)));
  const outR = norm(turnB(outR0));
  const root = add(haftTop, mul(g, -2.4));
  const bl = look.blade;
  if (bl === 'crescent') bladeOf(root, outR, 20, 3.6, 0.55, 0.22, 0.0);
  else if (bl === 'slender') bladeOf(root, outR, 19, 2.5, 0.45, 0.18, 0.0);
  else if (bl === 'long') bladeOf(root, outR, 25, 3.0, 0.18, 0.06, 0.0);
  else if (bl === 'broad') bladeOf(root, outR, 19, 5.2, 0.5, 0.2, 0.0);
  else if (bl === 'jagged') bladeOf(root, outR, 20, 3.6, 0.5, 0.2, 0.0, 1);
  else if (bl === 'skull') {
    bladeOf(root, outR, 21, 3.4, 0.5, 0.2, 0.0);
    // a skull at its root, its eyes cyan
    const sk = add(root, add(mul(outR, 1.2), mul(Z, 0.8)));
    const sf = norm(turnB(add(fw, mul(lw, -0.2))));
    sc.ell(bone, 'skull', sk, [mul(sf, 1.6), mul(norm(cross(Z, sf)), 1.6), mul(Z, 1.75)], 0.3, { tag: 'skull' });
    sc.ell(bone, 'skull', add(sk, add(mul(Z, -1.5), mul(sf, 0.4))), [mul(sf, 1.0), mul(norm(cross(Z, sf)), 1.05), mul(Z, 0.7)], 0.3, { tag: 'jaw' });
    for (const sd of [1, -1]) sc.mark(add(sk, add(mul(sf, 1.6), add(mul(norm(cross(Z, sf)), sd * 0.65), mul(Z, -0.1)))), CYAN[2]);
  } else if (bl === 'moon') {
    bladeOf(root, outR, 18, 3.8, 1.05, 0.45, 0.0);
    // and a short spur behind, the other horn of the moon
    bladeOf(add(root, mul(Z, 0.6)), mul(outR, -1), 4.5, 1.6, 0.0, 0.55, 0.0);
  } else if (bl === 'thin') bladeOf(root, outR, 26, 2.2, 0.3, 0.1, 0.0);
  else if (bl === 'hook') bladeOf(root, outR, 19, 3.4, 0.62, 0.25, 1.0);
  else {
    // two blades, one under the other, the lower shorter, set through an iron collar of its own
    bladeOf(root, outR, 20, 3.4, 0.55, 0.22, 0.0);
    const low = add(root, mul(g, -7.5));
    sc.cone(iron, 'haft', add(low, mul(g, -0.8)), add(low, mul(g, 0.8)), 1.1, 1.1, 0.2, { tag: 'collar' });
    bladeOf(low, outR, 13, 2.8, 0.5, 0.2, 0.0);
  }

  // (for the checks: what she was sculpted of, as she was posed: dev/necromancer_idle.ts's turn and its measures)
  QUEEN_LAST.prims = sc.prims;
  QUEEN_LAST.s = s;
  if (QUEEN_ONLY.keep) {
    const keep = QUEEN_ONLY.keep;
    const all = sc.prims.filter((p) => keep(p.piece));
    (sc.prims as Prim[]).length = 0;
    (sc.prims as Prim[]).push(...all);
  }
  // DRAWN: the soul in her palm painted with her, hidden where her own fingers are nearer than it
  let soulNear = Infinity;
  return draw(sc, pv, CANVAS3.ax, CANVAS3.ay, CANVAS3, (st) => {
    const seat = sc.at(soulSeat);
    soulNear = st.near(seat) + 1.6;
    if (idle.soul) soulFire(st, seat, idle.soul.size ?? QUEEN_SOUL.size, idle.soul.phase, idle.soul.long, idle.soul.lean ?? 0);
    else handFire(st, seat, QUEEN_SOUL.size, QUEEN_SOUL.t, 0);
    if (sm) streamMist(st, (p) => sc.at(p), streamFrom, streamBack, lw, sm.mist, sm.long);
  }, FRIEND_RIM, () => soulNear);
}
