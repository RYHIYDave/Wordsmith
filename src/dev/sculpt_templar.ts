// THE TEMPLAR: THE CENSER ABBESS, SCULPTED (heroes6, 10 Dec 2026). A MOCK-UP: STILL PICTURES FOR THE OWNER; NOTHING OF THE GAME
// IMPORTS IT.
//
// He picked the rough sketch “10”, the Censer Abbess (design/heroes6-sketches-b, docs/mockups/heroes6_sketches/templar.py): a holy
// abbess in habit and wimple, a breastplate bearing a cyan cross, a censer swinging on a chain, a veil of cyan light. A rough idle
// was made from the sketch, and he turned it down, 10 Dec 2026: “So you made a “rough” sketch.  And now you want to put them in
// the game looking like that?  There is a standard of art that we have developed.  These sketches need to be drawn up to our
// standard before they get anything else.  In fact, give me 10 more as variations of the sprite I picked, at our level of art.”
//
// So she is drawn as the newest heroes are (the Brawler as he is now, dev/sculpt_veteran.ts; the Tinkerer, dev/sculpt_tinkerer.ts):
// SCULPTED on the heroes' bones (art/skeleton.ts), her body one piece of flesh, her clothes and armour laid over it, every stuff
// inked off from the next (dev/sculpt.ts), lit from the upper left in three tones a material, the friend's 1 px cyan edge round
// her; so she can later be moved and dressed in skins on the same bones. Her habit's skirt hangs in real folds (each a ridge of the
// cloth, so its hem is scalloped), her sleeves hang from her arms, her veil from her head. Strong, not frail: a Strength hero, broad
// in the shoulder, planted wide, the heavy censer in her fist.
//
// What glows on her is the friend's cyan only: the cross on her breast, the coals in her censer and the holy smoke off them, and the
// veil of light from her open hand. Brass and bronze on her are dull, never a gold glow.
//
// TEN LOOKS (TEMPLAR_LOOKS), each keeping what he picked (the abbess, the censer on its chain, the holy light) and varying the
// habit, the wimple and the veil, the armour, the colours, the censer and its chain, the light's shape and her build.

import type { Ramp } from '../art/kit';
import { CYAN } from '../art/kit';
import { FRIEND_RIM } from '../art/hero3_knight';
import { HEAD_B } from '../art/moves3';
import { add, buildOf, cross, dot, elbowFor, len, lerp3, mul, norm, solve, standing, sub, trunkOf } from '../art/skeleton';
import type { Bones, Build, Posed, Shape, Skeleton, V3 } from '../art/skeleton';
import { Sculpt, draw, onBall, onCone } from './sculpt';
import type { Cone, Drawn, Ell, Hit } from './sculpt';
import { farSide, limbFrame, tailorFor } from './sculpt_classes';
import type { Who } from './sculpt_classes';

// ---------------------------------------------------------------------------------------------
// Colours (none glows but the cyan)

/** Skins: fair, olive, brown, deep. */
export const SKIN_FAIR: Ramp = ['#42203a', '#7a4658', '#bc7c7c', '#e8b09c', '#ffdcc4'];
export const SKIN_OLIVE: Ramp = ['#2e1a1c', '#5a3a30', '#946446', '#c49064', '#e2b88c'];
export const SKIN_BROWN: Ramp = ['#221014', '#42241e', '#6e432c', '#9a6640', '#be8a5e'];
export const SKIN_DEEP: Ramp = ['#1a0c10', '#34191a', '#5a3424', '#7e5030', '#a06e46'];

/** The habit's cloths. */
const BLACK_WOOL: Ramp = ['#0e0c18', '#1c1828', '#2e283e', '#463e58', '#625878'];
const SLATE: Ramp = ['#0c1020', '#182032', '#28344e', '#40506e', '#5e6e90'];
const UMBER: Ramp = ['#140c0c', '#281a16', '#422a20', '#62402e', '#82583e'];
const ASH: Ramp = ['#24222c', '#403e4a', '#67646f', '#918e9a', '#bcb8c4'];
const NAVY: Ramp = ['#080a1c', '#121836', '#1e2a58', '#304282', '#4a62a8'];
const MOSS: Ramp = ['#0a120e', '#142218', '#223626', '#36503a', '#4e6c50'];
const WINE: Ramp = ['#16060c', '#2e0c16', '#4c1622', '#6c2632', '#8c3c44'];
const CHARCOAL: Ramp = ['#0c0c14', '#191924', '#2a2a3a', '#424258', '#5e5e78'];
/** Linen, for the wimple and the scapular: white, and one undyed. */
const LINEN: Ramp = ['#46444e', '#7a7884', '#b6b4bc', '#e4e2e6', '#fdfdfd'];
const CREAM: Ramp = ['#3e342e', '#6e6052', '#a89880', '#d8caae', '#f4ead4'];
/** Metals: bright steel, dark iron, dull brass, dull bronze (none of them glows). */
const STEEL: Ramp = ['#182030', '#2e3c56', '#566a8a', '#90a6c2', '#d6e6f6'];
const IRON: Ramp = ['#121018', '#24202e', '#3c3848', '#5a5468', '#827a92'];
const BRASS_DULL: Ramp = ['#24180e', '#443016', '#6c5228', '#94763c', '#b49858'];
const BRONZE_DULL: Ramp = ['#22120a', '#42240e', '#6a3e1e', '#925c34', '#b07c4e'];
/** Leather and wood. */
const LEATHER: Ramp = ['#140a0a', '#2a1814', '#462a1e', '#664030', '#865a40'];
const WOOD: Ramp = ['#1a0c08', '#341a10', '#5a3018', '#84502a', '#aa7440'];
/** A cord's undyed rope. */
const ROPE: Ramp = ['#3a2e22', '#64523a', '#94805a', '#c0aa7c', '#ddc89a'];
/** The light's own tones: deep at its body, the friend's cyan, ice-white at its brightest. */
const GLOW = { deep: '#0c6a80', mid: '#22d0e0', hot: '#b8fff8', white: '#ffffff' };

const sh = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, k))];

// ---------------------------------------------------------------------------------------------
// The looks

export type HabitCut = 'full' | 'kilted' | 'split' | 'tabard';
export type WimpleCut = 'round' | 'barbe' | 'square';
export type VeilCut = 'short' | 'long' | 'hood' | 'winged' | 'helm' | 'circlet';
export type Breast = 'plate' | 'cuirass' | 'brigandine';
export type CrossKind = 'latin' | 'pattee' | 'ringed' | 'rays' | 'tau' | 'double';
export type CenserKind = 'orb' | 'spiked' | 'lantern' | 'bell' | 'cage' | 'urn' | 'twin';
export type HaftKind = 'short' | 'long' | 'none';
export type LightKind = 'pane' | 'kite' | 'round' | 'drape' | 'mandorla' | 'wall' | 'mantle' | 'arc' | 'wings' | 'tower';

export interface TemplarLook {
  id: string;
  /** Its name, and one line for the owner. */
  name: string;
  line: string;
  /** Her height, her head (a share of life), and her shape. */
  tall: number;
  head: number;
  shape: Shape;
  skin: Ramp;
  habit: Ramp;
  /** The wimple's linen, and the scapular's (or none). */
  wimple: Ramp;
  scapular: Ramp | null;
  /** The cloth veil over the wimple. */
  veil: Ramp;
  cut: HabitCut;
  wimpleCut: WimpleCut;
  veilCut: VeilCut;
  /** Her armour: the plate's metal; which pieces. */
  metal: Ramp;
  trim: Ramp;
  breast: Breast;
  cross: CrossKind;
  pauldrons: 0 | 1 | 2;
  gorget: boolean;
  vambraces: boolean;
  gauntlets: boolean;
  faulds: boolean;
  /** Her sleeves: wide habit sleeves, or rolled to the elbow (her forearms bare). */
  sleeves: 'bell' | 'fitted' | 'rolled';
  belt: 'cord' | 'leather' | 'chain';
  /** Her weapon: the censer, what holds it, and its chain. */
  censer: CenserKind;
  censerMetal: Ramp;
  haft: HaftKind;
  chain: Ramp;
  /** How long the chain is, and how big the censer (1: her own). */
  chainLen: number;
  censerK: number;
  light: LightKind;
  /**
   * THE CHAIN MATRON'S OWN POSES (dev/heroes6, 10 Dec 2026, his word on look 10: “I like the chain matron but it’s still looks
   * weird.  Like her pose or joints are wrong”): how she holds the censer whose chain is wound round her fist, and the light.
   * Not given: the abbesses' own stance (abbessStance). See matronStance.
   */
  hold?: MatronHold;
}

/**
 * 'hang': A, the fixed pose: the censer hanging with its weight from her fist at her side, swinging a little, the light floating
 * over her raised open hand. 'ready': B, the chain wound short round her fist, the fist up by her shoulder, the censer hanging
 * from it ready to swing, the light held out before her. 'shoulder': C, the censer slung over her shoulder by its chain, resting
 * on her back, the light raised high over her head.
 */
export type MatronHold = 'hang' | 'ready' | 'shoulder';

/** Her build within the type (Strength): every look's shape is one of these, or close to it. */
const STRONG: Shape = { shoulders: 1.12, chest: 1.08, waist: 0.94, hips: 1.08, depth: 1.04, limbs: 1.12, pad: 1.1 };
const TALL_LEAN: Shape = { shoulders: 1.06, chest: 1.0, waist: 0.86, hips: 1.02, legs: 1.06, limbs: 1.04, pad: 1.1 };
const STOCKY: Shape = { shoulders: 1.24, chest: 1.2, waist: 1.06, hips: 1.14, legs: 0.94, depth: 1.1, limbs: 1.22, arms: 1.02, pad: 1.1 };
const BROAD: Shape = { shoulders: 1.2, chest: 1.12, waist: 0.92, hips: 1.08, depth: 1.06, limbs: 1.18, pad: 1.1 };

export const TEMPLAR_LOOKS: TemplarLook[] = [
  {
    id: 'abbess', name: 'The Censer Abbess', line: 'His pick, drawn up: black habit, white wimple, a steel breastplate with the cross, a round censer on a short haft, a tall curved pane of light.',
    tall: 57, head: 1.26, shape: STRONG, skin: SKIN_FAIR, habit: BLACK_WOOL, wimple: LINEN, scapular: LINEN, veil: BLACK_WOOL,
    cut: 'full', wimpleCut: 'round', veilCut: 'short', metal: STEEL, trim: BRASS_DULL, breast: 'plate', cross: 'latin', pauldrons: 0, gorget: false, vambraces: false, gauntlets: true, faulds: false,
    sleeves: 'bell', belt: 'cord', censer: 'orb', censerMetal: STEEL, haft: 'short', chain: STEEL, chainLen: 14, censerK: 1.25, light: 'pane',
  },
  {
    id: 'prioress', name: 'The Iron Prioress', line: 'Heavier plate: pauldrons, a gorget and vambraces over a charcoal habit; a spiked iron censer on a heavy chain; a kite of light.',
    tall: 58, head: 1.24, shape: BROAD, skin: SKIN_OLIVE, habit: CHARCOAL, wimple: LINEN, scapular: null, veil: CHARCOAL,
    cut: 'full', wimpleCut: 'square', veilCut: 'long', metal: IRON, trim: BRASS_DULL, breast: 'cuirass', cross: 'pattee', pauldrons: 2, gorget: true, vambraces: true, gauntlets: true, faulds: true,
    sleeves: 'fitted', belt: 'leather', censer: 'spiked', censerMetal: IRON, haft: 'short', chain: IRON, chainLen: 13, censerK: 1.15, light: 'kite',
  },
  {
    id: 'canoness', name: 'The Bell Canoness', line: 'Slate-blue habit and a starched winged coif; a bell-shaped censer hung from a tall crook staff; a round shield of light.',
    tall: 57, head: 1.26, shape: TALL_LEAN, skin: SKIN_BROWN, habit: SLATE, wimple: LINEN, scapular: LINEN, veil: LINEN,
    cut: 'full', wimpleCut: 'round', veilCut: 'winged', metal: STEEL, trim: BRASS_DULL, breast: 'plate', cross: 'ringed', pauldrons: 1, gorget: false, vambraces: false, gauntlets: true, faulds: false,
    sleeves: 'bell', belt: 'cord', censer: 'bell', censerMetal: BRASS_DULL, haft: 'long', chain: STEEL, chainLen: 10, censerK: 1.05, light: 'round',
  },
  {
    id: 'pilgrim', name: 'The Pilgrim Mother', line: 'An umber habit hitched up over her boots, a deep hood, a studded brigandine; the chain wound round her fist, no haft; a drape of light.',
    tall: 56, head: 1.28, shape: STRONG, skin: SKIN_OLIVE, habit: UMBER, wimple: CREAM, scapular: null, veil: UMBER,
    cut: 'kilted', wimpleCut: 'round', veilCut: 'hood', metal: LEATHER, trim: BRASS_DULL, breast: 'brigandine', cross: 'tau', pauldrons: 0, gorget: false, vambraces: true, gauntlets: false, faulds: false,
    sleeves: 'rolled', belt: 'leather', censer: 'cage', censerMetal: IRON, haft: 'none', chain: IRON, chainLen: 17, censerK: 1.05, light: 'drape',
  },
  {
    id: 'ashen', name: 'The Ashen Sister', line: 'Ash-grey habit under a black scapular, the colours turned about; a tall lantern censer; an almond of light round her raised hand.',
    tall: 57, head: 1.26, shape: TALL_LEAN, skin: SKIN_FAIR, habit: ASH, wimple: LINEN, scapular: BLACK_WOOL, veil: BLACK_WOOL,
    cut: 'full', wimpleCut: 'barbe', veilCut: 'long', metal: STEEL, trim: BRASS_DULL, breast: 'plate', cross: 'rays', pauldrons: 0, gorget: false, vambraces: false, gauntlets: false, faulds: false,
    sleeves: 'bell', belt: 'chain', censer: 'lantern', censerMetal: IRON, haft: 'short', chain: STEEL, chainLen: 14, censerK: 1.05, light: 'mandorla',
  },
  {
    id: 'warabbess', name: 'The War Abbess', line: 'A brimmed war-hat over the wimple, a full cuirass and plates at the hips over a wine habit; a great urn censer on a long haft; a broad wall of light.',
    tall: 58, head: 1.24, shape: STOCKY, skin: SKIN_DEEP, habit: WINE, wimple: LINEN, scapular: null, veil: WINE,
    cut: 'split', wimpleCut: 'round', veilCut: 'helm', metal: STEEL, trim: BRONZE_DULL, breast: 'cuirass', cross: 'double', pauldrons: 2, gorget: true, vambraces: true, gauntlets: true, faulds: true,
    sleeves: 'fitted', belt: 'leather', censer: 'urn', censerMetal: BRONZE_DULL, haft: 'long', chain: IRON, chainLen: 11, censerK: 1.2, light: 'wall',
  },
  {
    id: 'navy', name: 'The Night Canoness', line: 'A navy habit, a silver circlet over the veil, a short cape over the plate; twin censers on a forked chain; a mantle of light down her back.',
    tall: 57, head: 1.26, shape: STRONG, skin: SKIN_BROWN, habit: NAVY, wimple: LINEN, scapular: LINEN, veil: NAVY,
    cut: 'tabard', wimpleCut: 'round', veilCut: 'circlet', metal: STEEL, trim: STEEL, breast: 'plate', cross: 'latin', pauldrons: 1, gorget: false, vambraces: false, gauntlets: true, faulds: false,
    sleeves: 'bell', belt: 'cord', censer: 'twin', censerMetal: STEEL, haft: 'short', chain: STEEL, chainLen: 12, censerK: 0.85, light: 'mantle',
  },
  {
    id: 'votary', name: 'The Bronze Votary', line: 'Dull bronze plate over a moss-green habit, a cream wimple; a pierced orb censer on a long chain; an arch of light sprung from her raised hand.',
    tall: 56, head: 1.28, shape: BROAD, skin: SKIN_DEEP, habit: MOSS, wimple: CREAM, scapular: CREAM, veil: MOSS,
    cut: 'full', wimpleCut: 'barbe', veilCut: 'short', metal: BRONZE_DULL, trim: BRONZE_DULL, breast: 'cuirass', cross: 'pattee', pauldrons: 1, gorget: true, vambraces: true, gauntlets: true, faulds: false,
    sleeves: 'fitted', belt: 'leather', censer: 'orb', censerMetal: BRONZE_DULL, haft: 'short', chain: BRONZE_DULL, chainLen: 18, censerK: 1.1, light: 'arc',
  },
  {
    id: 'grave', name: 'The Vigil Sister', line: 'Black over white, the long veil down her back, a steel breastplate and paired pauldrons; a heavy cage censer on a short haft; two wings of light.',
    tall: 58, head: 1.24, shape: TALL_LEAN, skin: SKIN_OLIVE, habit: BLACK_WOOL, wimple: LINEN, scapular: LINEN, veil: BLACK_WOOL,
    cut: 'split', wimpleCut: 'square', veilCut: 'long', metal: STEEL, trim: STEEL, breast: 'plate', cross: 'ringed', pauldrons: 2, gorget: false, vambraces: true, gauntlets: true, faulds: false,
    sleeves: 'fitted', belt: 'chain', censer: 'cage', censerMetal: STEEL, haft: 'short', chain: STEEL, chainLen: 14, censerK: 1.1, light: 'wings',
  },
  {
    id: 'matron', name: 'The Chain Matron', line: 'Stocky and broad, her sleeves rolled up on strong forearms, an apron of plate; a great spiked censer, its chain wound round her fist; a tower of light.',
    tall: 55, head: 1.28, shape: STOCKY, skin: SKIN_FAIR, habit: SLATE, wimple: LINEN, scapular: null, veil: BLACK_WOOL,
    cut: 'kilted', wimpleCut: 'barbe', veilCut: 'short', metal: STEEL, trim: BRASS_DULL, breast: 'cuirass', cross: 'latin', pauldrons: 2, gorget: false, vambraces: false, gauntlets: false, faulds: true,
    sleeves: 'rolled', belt: 'leather', censer: 'spiked', censerMetal: IRON, haft: 'none', chain: IRON, chainLen: 2.6, censerK: 1.3, light: 'tower',
    hold: 'hang',
  },
];

/** THE CHAIN MATRON IN HER THREE POSES (look 10): A the fixed one, and two others for him to choose from. */
const MATRON = TEMPLAR_LOOKS[9];
export const MATRON_POSES: TemplarLook[] = [
  { ...MATRON, id: 'matronA', name: 'A: The Chain Matron, her pose fixed', line: 'Weight down between her feet; the censer hangs with its weight from her fist at her side, a short drop of chain, swinging a little; the tower of light floats over her raised open hand.', hold: 'hang' },
  { ...MATRON, id: 'matronB', name: 'B: Ready to swing', line: 'Set wide and low, the chain wound short round her fist, the fist up by her shoulder, the censer swung out from it ready to come round; the tower of light standing beside her open hand.', hold: 'ready', chainLen: 5.5 },
  { ...MATRON, id: 'matronC', name: 'C: Slung over her shoulder', line: 'The censer resting on her back, slung over her shoulder by its chain; the tower of light raised high over her head.', hold: 'shoulder' },
];

// ---------------------------------------------------------------------------------------------
// Her stance

/** STANDING STRONG: planted wide, turned a little, chin up; the censer's haft low in her right, her left hand raised, open, the light from it. */
export function abbessStance(B: Build, look: TemplarLook): Bones {
  if (look.hold) return matronStance(B, look.hold);
  const t = B.tall / 57;
  const longHaft = look.haft === 'long';
  return {
    ...standing(B),
    pz: -0.9 * t, yaw: -18, twist: 6, bend: 3, side: -2, faceTurn: -32, faceUp: 5,
    lfx: 2.8 * t, lfy: 2.4 * t, lft: 18, lk: 14,
    rfx: -2.6 * t, rfy: -2.4 * t, rft: -22, rk: -14,
    // (her left, raised before her at her chest, open: the light from it)
    lhIn: 0, lhx: 8.0 * t, lhy: 10.0 * t, lhz: 1.0 * t, le: 50,
    // (her right low at her side, a little forward: the haft held out from her hip; a long staff planted beside her)
    rhIn: 0, rhx: longHaft ? 5.0 * t : 6.0 * t, rhy: longHaft ? -5.5 * t : -3.6 * t, rhz: longHaft ? -10.5 * t : -14.5 * t, re: longHaft ? 30 : 18,
  };
}

/**
 * THE CHAIN MATRON'S STANCES (see TemplarLook.hold). What was wrong with her first stance (the abbesses', abbessStance, made for a
 * censer on a haft): her right fist was pulled up to her hip with the elbow jammed back, so the bare forearm stuck straight out
 * sideways from her waist like a peg and the chain hung from it to the floor, the censer lying on the tiles; her left hand was
 * held at her chest on an upper arm straight out level, a stiff tube of sleeve with the light glued to its end; her feet planted
 * so wide under the hitched habit that she read as a block on two splayed boots.
 *
 * So each pose here is set from where her joints should be: the hands put where the weight and the light are, and each elbow
 * TOLD which way to point (elbowFor), down and out from the body as a real elbow lies, never left for the solver to find. Feet a
 * little wider than her hips, the front foot turned out, knees soft under the habit, her weight sunk between them.
 */
export function matronStance(B: Build, hold: MatronHold): Bones {
  const t = B.tall / 57;
  const base: Bones = {
    ...standing(B),
    pz: -1.0 * t, yaw: -18, twist: 4, bend: 3, side: -2, faceTurn: -26, faceUp: 4,
    lfx: 2.6 * t, lfy: 1.2 * t, lft: 22, lk: 18,
    rfx: -2.2 * t, rfy: -1.2 * t, rft: -24, rk: -16,
  };
  let q: Bones;
  // (each elbow's way, in the chest's own forward, left and up)
  let elL: V3;
  let elR: V3;
  if (hold === 'hang') {
    // A: the right arm hanging easy at her side, the elbow a little bent and back, the fist by her thigh and a hand's breadth
    // out from it, the chain wound round it and the censer hanging from it with its weight; the left forearm raised, the
    // elbow down and out by her side, the open hand up at her shoulder, palm up, the light floating over it
    q = { ...base, side: -3,
      rhIn: 0, rhx: 3.6 * t, rhy: -3.8 * t, rhz: -18.2 * t,
      lhIn: 0, lhx: 8.0 * t, lhy: 6.8 * t, lhz: -1.6 * t };
    elR = [-0.7, -0.45, -0.55];
    elL = [0.0, 0.55, -0.85];
  } else if (hold === 'ready') {
    // B: set wider, sunk lower, turned more to the eye; the right upper arm out from her side, the elbow down under it, the
    // forearm up, the fist by her shoulder with the chain wound short round it and the censer swung out from it, ready to come
    // round; the left arm easy at her side, the open hand turned to the light that stands before it
    q = { ...base, pz: -2.0 * t, yaw: -22, twist: -2, bend: 5, side: 2,
      lfx: 3.8 * t, lfy: 1.8 * t, lk: 24, rfx: -3.2 * t, rfy: -2.0 * t, rk: -20,
      rhIn: 0, rhx: 1.6 * t, rhy: -8.6 * t, rhz: 4.2 * t,
      lhIn: 0, lhx: 3.4 * t, lhy: 7.6 * t, lhz: -13.0 * t };
    elR = [-0.1, -0.5, -0.86];
    elL = [-0.6, 0.4, -0.7];
  } else {
    // C: the censer slung over her right shoulder by its chain, resting on her back, her right fist on the chain before the
    // shoulder, the elbow down in front of her ribs; the left hand raised high over her head, the elbow out, the light over it
    q = { ...base, yaw: -16, twist: 2, bend: 1, side: -1, faceTurn: -20, faceUp: 12,
      rhIn: 0, rhx: 4.6 * t, rhy: -1.4 * t, rhz: -2.8 * t,
      lhIn: 0, lhx: 3.0 * t, lhy: 4.6 * t, lhz: 15.2 * t };
    elR = [0.5, -0.25, -0.85];
    elL = [0.25, 0.95, -0.15];
  }
  const [cf, cl, cu] = solve(B, q as Posed).chest;
  const world = (v: V3): V3 => add(mul(cf, v[0]), add(mul(cl, v[1]), mul(cu, v[2])));
  return { ...q, le: elbowFor(B, q as Posed, true, world(elL)), re: elbowFor(B, q as Posed, false, world(elR)) };
}

/** The canvas she is painted on: the Brawler's own (dev/sculpt_veteran.ts VET_CANVAS), her feet where his are. */
export const TEMPLAR_CANVAS = { w: 220, h: 196, ax: 110, ay: 160 };

// ---------------------------------------------------------------------------------------------
// The figure

export interface TemplarFigure {
  sc: Sculpt;
  /** What the light painter needs: where the light is held (her open palm), its ways, and where the censer's coals are. */
  palm: V3;
  palmN: V3;
  palmUp: V3;
  coals: V3[];
  f: V3;
  l: V3;
  u: V3;
  /** Her bones as posed, and the look she is in. */
  s: Skeleton;
  look: TemplarLook;
}


/** THE ABBESS, sculpted in one of her looks; `turn`: truly turned, degrees to her left (90 from behind). */
export function sculptTemplar(look: TemplarLook, turn = 0, pose?: Bones): TemplarFigure {
  const B = buildOf(look.tall, HEAD_B * look.head, look.shape);
  const q = (pose ?? abbessStance(B, look)) as Posed;
  const s = solve(B, q);
  const w: Who = { s, B, view: 'front', spin: turn };
  const sc = new Sculpt();
  sc.spin = turn;
  const [f, l, u] = s.chest;
  const [ribs, belly, pel] = trunkOf(B, s);
  const farArm = (piece: string): boolean =>
    piece.endsWith('L') && piece.startsWith('arm') ? farSide(w, s.elbowL) : piece.endsWith('R') && piece.startsWith('arm') ? farSide(w, s.elbowR) : false;
  const [hf, hl, hu] = s.face;
  const R = B.headR;
  const at = (fw: number, lf: number, up: number): V3 => add(s.head, add(mul(hf, R[0] * fw), add(mul(hl, R[1] * lf), mul(hu, R[2] * up))));
  const onHead = (pt: V3): V3 => {
    const v = sub(pt, s.head);
    return [dot(v, hf) / R[0], dot(v, hl) / R[1], dot(v, hu) / R[2]];
  };
  const onChest = (pt: V3): V3 => {
    const v = sub(pt, ribs.c);
    return [dot(v, ribs.r[1]), dot(v, ribs.r[2]), dot(v, ribs.r[0])];
  };
  /**
   * A BAND round something (a ring of trim, a hem, a cuff): a flat disc, `r` across and `half` thick along `axis`. (A rod as short
   * as a band is round at both ends: a ball, not a band.)
   */
  const disc = (mat: number, piece: string, c: V3, axis: V3, r: number, half: number, tag: string, blend = 0.3): void => {
    const a = norm(axis);
    const s1 = norm(cross(a, Math.abs(a[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1]));
    const s2 = norm(cross(a, s1));
    sc.ell(mat, piece, c, [mul(a, half), mul(s1, r), mul(s2, r)], blend, { tag });
  };

  // ---- SKIN: her face, her neck, her hands, and her forearms where her sleeves are rolled ----
  const SK = look.skin;
  const skin = sc.mat({
    ramp: SK,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      if (h.prim.piece === 'head' && tg !== 'neck') {
        const [a, b] = onHead(h.p);
        // (a face is painted a tone lighter than the light gives it, as the heroes' are: it must read)
        if (a > 0.3) return sh(SK, Math.max(2, h.tone + 1) - (Math.abs(b) > 0.6 ? 1 : 0));
        return null;
      }
      if (tg === 'fore' || tg === 'foreBulge') {
        // (the strong forearm of one who swings a censer of iron: its muscle caught by the light)
        return farArm(h.prim.piece) ? sh(SK, h.tone - 1) : null;
      }
      return farArm(h.prim.piece) ? sh(SK, h.tone - 1) : null;
    },
  });
  // HER BODY (under the habit: so the habit lies on a body; seen at her face, and her forearms where her sleeves are rolled)
  sc.ell(skin, 'torso', ribs.c, [mul(ribs.r[0], ribs.h[0] * 0.92), mul(ribs.r[1], ribs.h[1] * 0.94), mul(ribs.r[2], ribs.h[2])], 2.0, { tag: 'ribs' });
  sc.ell(skin, 'torso', add(s.neck, add(mul(u, -2.8), mul(f, -0.4))), [mul(f, ribs.h[0] * 0.74), mul(l, B.shoulderHalf * 0.84), mul(u, 2.4)], 2.0, { tag: 'yoke' });
  sc.ell(skin, 'torso', belly.c, [mul(belly.r[0], belly.h[0] * 0.92), mul(belly.r[1], belly.h[1] * 0.9), mul(belly.r[2], belly.h[2] * 1.05)], 2.2, { tag: 'belly' });
  sc.ell(skin, 'hips', pel.c, [mul(pel.r[0], pel.h[0]), mul(pel.r[1], pel.h[1] * 1.04), mul(pel.r[2], pel.h[2])], 2.2, { tag: 'pelvis' });
  sc.cone(skin, 'head', add(s.neck, mul(u, -1.2)), s.skull, 2.0, 1.75, 1.2, { tag: 'neck' });
  for (const side of ['L', 'R'] as const) {
    const shd = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const piece = `arm${side}`;
    const out = mul(l, side === 'L' ? 1 : -1);
    const [, o0] = limbFrame(shd, el, out);
    sc.ell(skin, piece, add(shd, add(mul(u, -0.4), mul(o0, 0.6))), [mul(f, 2.6), mul(o0, 2.4), mul(u, 2.5)], 1.5, { tag: 'delt' });
    sc.cone(skin, piece, shd, el, 2.3, 1.8, 1.2, { tag: 'upper' });
    sc.cone(skin, piece, el, lerp3(el, ha, 0.8), 2.0, 1.35, 1.1, { tag: 'fore' });
    const [fd, fo, fw] = limbFrame(el, ha, out);
    sc.ell(skin, piece, add(lerp3(el, ha, 0.26), mul(fo, 0.45)), [mul(fd, 2.6), mul(fo, 1.9), mul(fw, 1.8)], 1.1, { tag: 'foreBulge' });
  }
  // (her legs are wholly under the habit and her boots: not sculpted, so that nothing of them can show through it; her bones
  // still carry them, and her boots stand where her feet are)
  // HER HEAD: a strong face (a square jaw, high cheekbones, a straight nose), the wimple round it
  sc.ell(skin, 'head', at(-0.08, 0, 0.04), [mul(hf, R[0] * 0.88), mul(hl, R[1] * 0.9), mul(hu, R[2] * 0.82)], 1.2, { tag: 'skull' });
  sc.box(skin, 'head', at(0.3, 0, -0.42), [mul(hf, R[0] * 0.6), mul(hl, R[1] * 0.68), mul(hu, R[2] * 0.42)], 1.3, 1.4, { tag: 'jaw' });
  for (const side of [1, -1]) sc.ell(skin, 'head', at(0.62, side * 0.48, -0.08), [mul(hf, 0.9), mul(hl, 1.0), mul(hu, 0.8)], 0.8, { tag: 'cheek' });
  sc.ell(skin, 'head', at(0.68, 0, 0.24), [mul(hf, R[0] * 0.3), mul(hl, R[1] * 0.74), mul(hu, R[2] * 0.16)], 0.8, { tag: 'brow' });
  sc.cone(skin, 'head', at(0.86, 0, 0.1), at(1.0, 0, -0.16), 0.5, 0.62, 0.6, { tag: 'nose' });
  // HER FACE: dark eyes under level brows, set hard; a firm mouth
  for (const side of [1, -1]) {
    const o = side > 0 ? 0 : -1;
    sc.mark(at(0.84, side * 0.38, 0.06), sh(SK, 1), 2, 1, o);
    sc.mark(at(0.87, side * 0.35, 0.05), '#140a18');
    // (her brows; under a war-hat's brim they are in its shadow, not drawn on it)
    if (look.veilCut !== 'helm') sc.mark(at(0.9, side * 0.4, 0.27), sh(look.veil === LINEN ? CHARCOAL : look.veil, 1), 2, 1, o, 0, 0.6);
  }
  sc.mark(at(0.96, 0, -0.5), sh(SK, 1), 2, 1, -1);

  // ---- THE HABIT ----
  const HB = look.habit;
  const t = tailorFor(sc, w, 1.0);
  const habit = sc.mat({
    ramp: HB,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      if (tg === 'hem') return sh(HB, h.tone - 1);
      if (tg === 'cuffIn') return sh(HB, 0);
      if (farArm(h.prim.piece)) return sh(HB, h.tone - 1);
      // (wool: a weave of a darker tone here and there, so it is not a smooth plastic)
      if ((h.x * 3 + h.y * 5) % 23 === 0) return sh(HB, h.tone - 1);
      return null;
    },
  });
  t.overTrunk(habit, 0.7, [], 'habit', true);
  // THE SKIRT: from her hips to the floor (or, hitched up, to mid-shin), flaring, in folds
  const fw0 = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  const sd0 = norm([s.hips[1][0], s.hips[1][1], 0], [0, 1, 0]);
  const kilted = look.cut === 'kilted';
  const hemZ = kilted ? 9.5 : 0.8;
  const top = add(pel.c, mul(s.hips[2], 1.6));
  const mid = lerp3(s.ankleL, s.ankleR, 0.5);
  const hemC: V3 = [mid[0] - fw0[0] * 0.5, mid[1] - fw0[1] * 0.5, hemZ];
  const rTop = B.pelvisHalf + 1.0;
  const rHem = B.stance + (kilted ? 4.6 : 5.6);
  const skirtAt = (k: number, dirA: number, out = 0): V3 => {
    // (a point on the skirt: `k` down it (0 its top, 1 its hem), round it at angle `dirA` from her front, `out` off it)
    const c = lerp3(top, hemC, k);
    const r = rTop + (rHem - rTop) * Math.pow(k, 0.85) + out;
    const dir = add(mul(fw0, Math.cos(dirA) * 0.92), mul(sd0, Math.sin(dirA)));
    return add(c, mul(dir, r));
  };
  const hemCut = { n: [0, 0, -1] as V3, o: -hemZ };
  const split = look.cut === 'split';
  sc.cone(habit, 'skirt', top, hemC, rTop, rHem, 1.4, { tag: 'skirt', cuts: [hemCut] });
  // its folds: ridges of the cloth from her hips to the hem, deepest at the hem (so its edge is scalloped)
  const folds = 9;
  for (let i = 0; i < folds; i++) {
    const a = (i / folds) * Math.PI * 2 + 0.3;
    if (split && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.4) continue;
    const r0 = 0.5;
    const r1 = 1.25 + 0.3 * Math.sin(i * 2.3);
    sc.cone(habit, 'skirt', skirtAt(0.18, a, -0.4), skirtAt(1, a + 0.05 * Math.sin(i * 1.7), 0.15), r0, r1, 1.0, { tag: 'fold', cuts: [hemCut] });
  }
  // a hem, turned up
  disc(habit, 'skirt', [hemC[0], hemC[1], hemZ + 0.6], [0, 0, 1], rHem + 0.3, 0.6, 'hem', 0.5);
  // A SPLIT HABIT: open at the front from the knee, the under-robe (the wimple's linen) showing
  if (split) {
    const under = sc.mat({ ramp: look.wimple, paint: (h) => ((h.x + h.y * 2) % 7 === 0 ? sh(look.wimple, h.tone - 1) : null) });
    // (the opening widening from her belt to the hem, as a habit open down its front parts as she stands)
    const ks = [0.12, 0.4, 0.7, 1.0];
    for (let i = 0; i < ks.length - 1; i++) {
      const a = skirtAt(ks[i], 0, 0.35);
      const b = skirtAt(ks[i + 1], 0, 0.35);
      const d = norm(sub(b, a));
      const wd = 0.8 + 3.2 * ((ks[i] + ks[i + 1]) / 2);
      sc.box(under, 'skirt', lerp3(a, b, 0.5), [mul(d, len(sub(b, a)) * 0.5 + 0.4), mul(sd0, wd), mul(norm(cross(d, sd0)), 0.45)], 0.3, 0.6, { tag: 'under', cuts: [hemCut] });
    }
  }
  // BOOTS under it: their toes out from under the hem (to mid-shin, laced, where she is hitched up)
  t.boots(t.bootMat(kilted ? LEATHER : IRON, kilted ? ROPE : null), kilted, kilted ? ROPE : null);

  // ---- THE SCAPULAR: a long panel of cloth down her front (and her back), over the habit ----
  if (look.scapular) {
    const SC = look.scapular;
    const scap = sc.mat({ ramp: SC, paint: (h) => (h.prim.tag === 'scapEdge' ? sh(SC, h.tone - 1) : (h.x * 2 + h.y * 3) % 19 === 0 ? sh(SC, h.tone - 1) : null) });
    const wide = ribs.h[1] * 0.42;
    for (const side of [1, -1]) {
      // (front and back: from over her chest, down over her belly and the skirt, to a little above the hem)
      const dirA = side > 0 ? 0 : Math.PI;
      // (in front it hangs from under the breastplate; behind, from her shoulders)
      const fromPlate = side > 0;
      const pts: V3[] = [
        ...(fromPlate ? [] : [add(add(s.neck, mul(u, -1.5)), mul(f, side * (ribs.h[0] * 0.75 + 1.0))), add(ribs.c, mul(f, side * (ribs.h[0] + 1.4)))]),
        add(belly.c, add(mul(f, side * (belly.h[0] + 1.3)), mul(u, fromPlate ? -belly.h[2] * (look.breast === 'cuirass' ? 0.5 : 0.1) : 0))),
        skirtAt(0.2, dirA, 0.7),
        skirtAt(0.6, dirA, 0.7),
        skirtAt(0.93, dirA, 0.7),
      ];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const d = norm(sub(b, a));
        const across = norm(sub(l, mul(d, dot(l, d))), l);
        const n = norm(cross(d, across));
        const wk = wide + (i >= pts.length - 3 ? 0.5 : 0);
        sc.box(scap, 'scap', lerp3(a, b, 0.5), [mul(d, len(sub(b, a)) * 0.5 + 0.5), mul(across, wk), mul(n, 0.45)], 0.3, 0.8, { tag: 'scap', cuts: [hemCut] });
      }
    }
  }
  // A TABARD in place of the scapular: shorter and broader, its foot square, the cross down its front
  // (the 'tabard' cut: the scapular, above, is what she wears; the cut only shortens the habit's own look)

  // ---- THE SLEEVES ----
  for (const side of ['L', 'R'] as const) {
    const shd = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const piece = `arm${side}`;
    const [ud] = limbFrame(shd, el, mul(l, side === 'L' ? 1 : -1));
    sc.ell(habit, piece, add(shd, mul(u, -0.3)), [mul(f, 3.0), mul(l, 2.8), mul(u, 2.8)], 1.6, { tag: 'sleeve' });
    sc.cone(habit, piece, shd, el, 2.9, 2.6, 1.3, { tag: 'sleeve' });
    if (look.sleeves === 'rolled') {
      // rolled up over the elbow: a fat roll of the cloth, the forearm bare under it
      sc.cone(habit, piece, add(el, mul(ud, -0.9)), add(el, mul(norm(sub(ha, el)), 0.6)), 3.0, 2.8, 0.4, { tag: 'hem' });
    } else if (look.sleeves === 'fitted') {
      sc.cone(habit, piece, el, lerp3(el, ha, 0.7), 2.55, 2.1, 1.1, { tag: 'sleeve' });
    } else {
      // a bell sleeve: wide at the wrist, its cloth hanging down from under the forearm
      const wrist = lerp3(el, ha, 0.72);
      sc.cone(habit, piece, el, wrist, 2.6, 3.4, 1.0, { tag: 'sleeve' });
      sc.ell(habit, piece, add(lerp3(el, wrist, 0.75), [0, 0, -2.0]), [mul(norm(sub(wrist, el)), 2.6), mul(norm(cross(norm(sub(wrist, el)), [0, 0, 1])), 2.4), [0, 0, 2.6]], 1.0, { tag: 'sleeve' });
      disc(habit, piece, lerp3(el, ha, 0.7), sub(ha, el), 3.4, 0.45, 'cuffIn');
    }
  }

  // ---- THE BELT ----
  if (look.belt === 'cord') {
    const cord = sc.mat({ ramp: ROPE, paint: (h) => ((h.x + h.y) % 2 === 0 ? sh(ROPE, h.tone - 1) : null) });
    const bc = t.waistBand(cord, 0.6, 1.05, 0.5);
    const knot = add(bc, add(mul(f, t.belly.h[0] + 0.9), mul(l, t.belly.h[1] * 0.35)));
    sc.ell(cord, 'hips', knot, [mul(f, 0.8), mul(l, 0.9), mul(u, 0.8)], 0.3, { tag: 'knot' });
    for (const [k, ln] of [[0.5, 7], [1.2, 5]] as const) {
      const end = add(knot, add(mul(f, 1.0 + k), add(mul(l, k), mul(u, -ln))));
      sc.cone(cord, 'hips', knot, end, 0.45, 0.45, 0.3, { tag: 'cord' });
      sc.ell(cord, 'hips', end, [mul(f, 0.65), mul(l, 0.65), mul(u, 0.8)], 0.3, { tag: 'tassel' });
    }
  } else if (look.belt === 'chain') {
    const ch = sc.mat({ ramp: look.chain });
    const bc = add(belly.c, mul(belly.r[2], -belly.h[2] * 0.5));
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const dir = norm(add(mul(belly.r[0], Math.cos(a) * (belly.h[0] + 1.2)), mul(belly.r[1], Math.sin(a) * (belly.h[1] + 1.1))));
      const r = Math.hypot(Math.cos(a) * (belly.h[0] + 1.2), Math.sin(a) * (belly.h[1] + 1.1));
      sc.ell(ch, 'hips', add(bc, mul(dir, r)), [mul(dir, 0.45), mul(norm(cross(u, dir)), 0.75), mul(u, i % 2 ? 0.35 : 0.6)], 0, { tag: 'link' });
    }
  } else {
    const belt = sc.mat({ ramp: LEATHER, paint: (h) => (onBall(h.prim as Ell, h.p)[0] > 0.85 && Math.abs(onBall(h.prim as Ell, h.p)[1]) < 0.18 ? sh(look.trim, h.tone) : null) });
    t.waistBand(belt, 0.85, 1.35, 0.5);
  }

  // ---- THE ARMOUR ----
  const M = look.metal;
  const crossOn = (h: Hit): string | null => {
    const [a, b, c] = onChest(h.p);
    if (c < ribs.h[0] * 0.35) return null;
    const ax = Math.abs(a);
    const by = b + ribs.h[2] * 0.3;
    const hot = (core: boolean): string => (core ? GLOW.hot : GLOW.mid);
    switch (look.cross) {
      case 'latin':
        if (ax < 0.55 && by > -5.0 && by < 3.2) return hot(ax < 0.3 && by > -3.5 && by < 2.2);
        if (Math.abs(by - 1.0) < 0.55 && ax < 2.9) return hot(Math.abs(by - 1.0) < 0.3 && ax < 1.8);
        return null;
      case 'pattee': {
        // a cross whose arms flare at their ends
        const arm = (d: number, w0: number): boolean => w0 < 0.45 + Math.max(0, d) * 0.35;
        if (Math.abs(by) < 3.4 && arm(Math.abs(by) - 0.6, ax)) return hot(ax < 0.35);
        if (ax < 3.4 && arm(ax - 0.6, Math.abs(by))) return hot(Math.abs(by) < 0.35);
        return null;
      }
      case 'ringed': {
        const r = Math.hypot(a, by);
        if (Math.abs(r - 2.3) < 0.4) return GLOW.mid;
        if ((ax < 0.5 && Math.abs(by) < 3.6) || (Math.abs(by) < 0.5 && ax < 3.6)) return hot(r < 1.4);
        return null;
      }
      case 'rays': {
        // a cross of light, its rays standing out between its arms
        if ((ax < 0.5 && Math.abs(by) < 3.8) || (Math.abs(by) < 0.5 && ax < 3.0)) return hot(Math.hypot(a, by) < 1.6);
        if (Math.abs(ax - Math.abs(by)) < 0.4 && Math.hypot(a, by) < 2.6 && Math.hypot(a, by) > 1.0) return GLOW.deep;
        return null;
      }
      case 'tau':
        if (ax < 0.55 && by > -4.0 && by < 2.0) return hot(ax < 0.3);
        if (by > 1.5 && by < 2.6 && ax < 2.8) return hot(by > 1.8 && by < 2.3 && ax < 2.0);
        return null;
      case 'double':
        if (ax < 0.5 && by > -4.4 && by < 3.4) return hot(ax < 0.3);
        if (Math.abs(by - 2.0) < 0.45 && ax < 1.9) return hot(false);
        if (Math.abs(by - 0.2) < 0.5 && ax < 3.0) return hot(Math.abs(by - 0.2) < 0.25);
        return null;
    }
  };
  const metal = sc.mat({
    ramp: M,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      if (tg === 'breast' || tg === 'keel') {
        const c = crossOn(h);
        if (c) return c;
        // its rolled edge at the neck and the arms, a trim of dull brass
        if (tg === 'breast' && look.breast === 'brigandine') {
          // studded leather: rivets of the trim in rows
          if ((h.x % 3 === 0) && (h.y % 3 === 1)) return sh(look.trim, h.tone + 1);
          return null;
        }
        // (plate is lifted a tone on her front, as a face is: she faces from the light, and the steel must still shine; a
        // streak of its lightest down the swell of it)
        const [, , fwd] = onChest(h.p);
        if (fwd > 0) {
          const k = Math.max(2, h.tone + 1);
          return k >= 3 && (h.x + h.y) % 5 === 0 ? sh(M, 4) : sh(M, k);
        }
      }
      if (tg === 'paul' || tg === 'gorget' || tg === 'vamb') {
        const far = farArm(h.prim.piece) || (h.prim.piece === 'paulL' && farSide(w, s.shoulderL));
        // (the plates it is made of, each lapped over the one below: a dark seam where one ends)
        if (tg === 'paul') {
          const shd = h.prim.piece === 'paulL' ? s.shoulderL : s.shoulderR;
          const v = dot(sub(h.p, shd), u);
          if (v < 2.6 && ((v + 10) % 1.5) < 0.42) return sh(M, h.tone - 1);
        }
        if (tg === 'vamb') {
          const { t: along } = onCone(h.prim as Cone, h.p, u);
          if (Math.abs(along - 0.5) < 0.06) return sh(look.trim, h.tone);
        }
        // (the matron's pauldrons: her steel as the light gives it, not lifted to the white of a ball)
        if (look.hold && tg === 'paul') return sh(M, Math.max(1, Math.min(3, h.tone - (far ? 1 : 0))));
        return sh(M, Math.max(1, h.tone + (far ? 0 : 1)));
      }
      if (tg === 'rim') return sh(look.trim, h.tone);
      if (tg === 'tasset') return (h.p[2] + 20) % 2.7 < 0.55 ? sh(M, h.tone - 1) : sh(M, Math.max(2, h.tone + 1));
      if (tg === 'lame') return sh(M, h.tone - (h.y % 3 === 0 ? 1 : 0));
      return farArm(h.prim.piece) ? sh(M, h.tone - 1) : null;
    },
  });
  // THE BREASTPLATE: over her ribs, from under the collarbones to her waist, a ridge down its middle
  {
    const pad = look.breast === 'brigandine' ? 1.5 : 1.7;
    const topCut = { n: u, o: dot(u, s.neck) - 4.2 };
    const lowCut = { n: mul(u, -1) as V3, o: -dot(u, add(belly.c, mul(u, look.breast === 'cuirass' ? -belly.h[2] * 0.6 : -belly.h[2] * 0.05))) };
    const cuts = [topCut, lowCut];
    sc.ell(metal, 'torso', ribs.c, [mul(ribs.r[0], ribs.h[0] + pad), mul(ribs.r[1], ribs.h[1] * 0.98 + pad), mul(ribs.r[2], ribs.h[2] * 1.02 + pad)], 1.6, { tag: 'breast', cuts });
    sc.ell(metal, 'torso', add(belly.c, mul(belly.r[0], 0.2)), [mul(belly.r[0], belly.h[0] + pad), mul(belly.r[1], belly.h[1] * 0.98 + pad), mul(belly.r[2], belly.h[2] * 1.05 + pad)], 1.8, { tag: 'breast', cuts });
    if (look.breast !== 'brigandine') {
      // (the ridge down its front)
      sc.cone(metal, 'torso', add(ribs.c, add(mul(f, ribs.h[0] + pad + 0.1), mul(u, ribs.h[2] * 0.6))), add(belly.c, add(mul(f, belly.h[0] + pad + 0.2), mul(u, -belly.h[2] * (look.breast === 'cuirass' ? 0.5 : 0.0)))), 0.6, 0.6, 1.2, { tag: 'keel', cuts });
      // its rolled edge round the neck
      sc.cone(metal, 'torso', add(s.neck, add(mul(u, -2.2), add(mul(l, 3.2), mul(f, 1.6)))), add(s.neck, add(mul(u, -2.2), add(mul(l, -3.2), mul(f, 1.6)))), 0.55, 0.55, 0.5, { tag: 'rim' });
    }
  }
  // the faulds: plates over her hips, below the breastplate
  // TASSETS: a plate hanging over the front of each thigh from the breastplate's foot, in three lames, lying on the skirt
  if (look.faulds) {
    for (const side of [1, -1]) {
      const a0 = side * 0.62;
      const pts = [skirtAt(0.04, a0 * 0.8, 1.0), skirtAt(0.2, a0, 1.0), skirtAt(0.36, a0 * 1.04, 1.1)];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const d = norm(sub(b, a));
        const n = norm(sub(a, lerp3(top, hemC, 0.1 + i * 0.16)));
        const across = norm(cross(n, d));
        sc.box(metal, 'hips', lerp3(a, b, 0.5), [mul(d, len(sub(b, a)) * 0.5 + 0.5), mul(across, 2.9 + i * 0.3), mul(n, 0.5)], 0.35, 0.4, { tag: 'tasset' });
      }
    }
  }
  // the gorget: plates round her throat, over the wimple's foot
  const gorgetOn = look.gorget;
  // the pauldrons: a plate over each shoulder (the far one only, or both), a lame below it
  for (const side of [1, -1]) {
    if (look.pauldrons === 0 || (look.pauldrons === 1 && side < 0)) continue;
    if (look.hold) {
      // THE MATRON'S PAULDRONS go WITH HER ARMS: a cap of plate over the round of each shoulder, turned as the upper arm is (one
      // fixed level on the shoulder stood off it as a ball wherever the arm went up or out), and a lame lapped under it round
      // the top of the arm
      const shd = side > 0 ? s.shoulderL : s.shoulderR;
      const el = side > 0 ? s.elbowL : s.elbowR;
      const piece = side > 0 ? 'paulL' : 'paulR';
      const ua = norm(sub(el, shd));
      // (outward from the arm's line: toward her side and up, square to the arm)
      const o0 = add(mul(l, side), mul(u, 0.7));
      const ou = norm(sub(o0, mul(ua, dot(o0, ua))), u);
      const ow = norm(cross(ua, ou));
      const cap = add(shd, add(mul(ou, 0.9), mul(ua, 0.6)));
      sc.ell(metal, piece, cap, [mul(ua, 3.3), mul(ou, 3.0), mul(ow, 3.4)], 0.5, { tag: 'paul', cuts: [{ n: mul(ou, -1) as V3, o: -dot(ou, shd) + 0.2 }] });
      const lame = add(shd, add(mul(ou, 0.4), mul(ua, 3.4)));
      sc.ell(metal, piece, lame, [mul(ua, 1.5), mul(ou, 3.0), mul(ow, 3.1)], 0.4, { tag: 'lame', cuts: [{ n: mul(ou, -1) as V3, o: -dot(ou, shd) + 0.6 }] });
      // (a rolled edge along its top, toward her neck)
      sc.cone(metal, piece, add(cap, add(mul(ou, 2.3), add(mul(ua, -1.6), mul(ow, 2.4)))), add(cap, add(mul(ou, 2.3), add(mul(ua, -1.6), mul(ow, -2.4)))), 0.45, 0.45, 0.3, { tag: 'rim' });
      continue;
    }
    const shd = side > 0 ? s.shoulderL : s.shoulderR;
    const out = mul(l, side);
    const piece = side > 0 ? 'paulL' : 'paulR';
    sc.ell(metal, piece, add(shd, add(mul(u, 1.1), mul(out, 0.6))), [mul(f, 3.7), mul(out, 3.4), mul(u, 2.5)], 0.6, { tag: 'paul', cuts: [{ n: mul(u, -1) as V3, o: -dot(u, shd) + 0.4 }] });
    sc.ell(metal, piece, add(shd, add(mul(u, -0.4), mul(out, 1.3))), [mul(f, 3.3), mul(out, 2.9), mul(u, 2.0)], 0.4, { tag: 'lame', cuts: [{ n: mul(u, -1) as V3, o: -dot(u, shd) + 1.9 }] });
    sc.cone(metal, piece, add(shd, add(mul(u, 3.4), add(mul(out, -0.6), mul(f, 2.2)))), add(shd, add(mul(u, 3.4), add(mul(out, -0.6), mul(f, -2.2)))), 0.5, 0.5, 0.3, { tag: 'rim' });
  }
  // vambraces on her forearms
  if (look.vambraces) {
    for (const side of ['L', 'R'] as const) {
      const el = side === 'L' ? s.elbowL : s.elbowR;
      const ha = side === 'L' ? s.handL : s.handR;
      const k = look.sleeves === 'rolled' ? 0.35 : 0.5;
      sc.cone(metal, `arm${side}`, lerp3(el, ha, k), lerp3(el, ha, 0.86), look.sleeves === 'rolled' ? 2.25 : 2.35, 1.85, 0.4, { tag: 'vamb' });
      disc(metal, `arm${side}`, lerp3(el, ha, 0.86), sub(ha, el), 2.15, 0.4, 'rim');
    }
  }

  // ---- THE WIMPLE: white linen round her face, under her chin, down over her throat to her collarbones ----
  const WP = look.wimple;
  const wimple = sc.mat({
    ramp: WP,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      if (look.wimpleCut === 'barbe' && tg === 'bib') {
        // pleated: fine folds running down it (the matron's a tone lighter, starched white linen: a grey of pleats under her chin
        // read as a beard)
        if ((h.x + Math.floor(h.y / 3)) % 3 === 0) return sh(WP, Math.min(3, h.tone - (look.hold ? 1 : 2)));
        if (look.hold) return sh(WP, Math.max(2, Math.min(3, h.tone)));
      }
      if (tg === 'band') return sh(WP, Math.max(2, h.tone));
      // under her head the linen sits in her own shadow: a tone down, never the brightest white (so it reads as cloth, not a beard)
      if (tg === 'chin' || tg === 'bib') return sh(WP, Math.min(3, h.tone - 1));
      return null;
    },
  });
  {
    // over her crown and round her cheeks
    sc.ell(wimple, 'head', at(-0.08, 0, 0.04), [mul(hf, R[0] * 0.94 + 0.35), mul(hl, R[1] * 0.96 + 0.4), mul(hu, R[2] * 0.88 + 0.4)], 1.0, { tag: 'coif' });
    // under her chin, round her jaw
    sc.ell(wimple, 'head', at(-0.24, 0, -0.84), [mul(hf, R[0] * 0.58 + 0.2), mul(hl, R[1] * 0.74 + 0.3), mul(hu, R[2] * 0.32 + 0.3)], 1.2, { tag: 'chin' });
    // the opening for her face: from the brow to under the lip, cheek to cheek
    sc.ell(wimple, 'head', at(1.16, 0, -0.1), [mul(hf, R[0] * 0.7), mul(hl, R[1] * (look.wimpleCut === 'square' ? 0.66 : 0.72)), mul(hu, R[2] * (look.wimpleCut === 'square' ? 0.66 : 0.72))], 0.4, { carve: true });
    if (look.wimpleCut === 'square') sc.box(wimple, 'head', at(1.04, 0, -0.14), [mul(hf, R[0] * 0.5), mul(hl, R[1] * 0.56), mul(hu, R[2] * 0.56)], 0.3, 0.2, { carve: true });
    // the band across her brow
    sc.cone(wimple, 'head', at(0.66, 0.66, 0.52), at(0.66, -0.66, 0.52), 0.65, 0.65, 0.5, { tag: 'band' });
    // down her throat and spread over her collarbones (the bib), under any gorget
    sc.cone(wimple, 'head', at(-0.05, 0, -0.95), add(s.neck, mul(u, -1.0)), 2.6, 3.1, 1.2, { tag: 'bib' });
    // (over the habit's neck and the top of the breastplate: a round collar of white)
    const bibC = add(s.neck, add(mul(u, -1.6), mul(f, 0.4)));
    const bibW = look.wimpleCut === 'barbe' ? 0.62 : 0.5;
    sc.ell(wimple, 'torso', bibC, [mul(f, ribs.h[0] + 1.8), mul(l, B.shoulderHalf * bibW + 1.2), mul(u, 3.0)], 1.0, { tag: 'bib', cuts: [{ n: mul(u, -1) as V3, o: -dot(u, s.neck) + 5.4 }] });
  }
  if (gorgetOn) {
    sc.cone(metal, 'torso', add(s.neck, mul(u, -2.6)), add(s.neck, mul(u, 0.4)), 3.9, 3.0, 0.6, { tag: 'gorget' });
    disc(metal, 'torso', add(s.neck, mul(u, -2.6)), u, 4.2, 0.45, 'rim');
  }

  // ---- THE VEIL over the wimple (or a hood, a starched coif, a war-hat) ----
  const VL = look.veil;
  const veil = sc.mat({
    ramp: VL,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      if (tg === 'veilHang' || tg === 'hood') {
        // its folds: darker runs down it
        const v = sub(h.p, s.head);
        const k = Math.floor((dot(v, hl) + 20) * 0.9) % 3 === 0;
        if (k) return sh(VL, h.tone - 1);
      }
      if (tg === 'inside') return sh(VL, 0);
      return null;
    },
  });
  const crownTop = at(-0.1, 0, 0.1);
  if (look.veilCut === 'helm') {
    // A BRIMMED WAR-HAT of steel over the wimple: a round crown, a broad brim, a short veil of the habit's cloth behind
    const helm = sc.mat({ ramp: M, paint: (h) => (h.prim.tag === 'brimRim' ? sh(look.trim, h.tone) : null) });
    sc.ell(helm, 'helm', at(-0.08, 0, 0.56), [mul(hf, R[0] * 1.08 + 0.4), mul(hl, R[1] * 1.12 + 0.4), mul(hu, R[2] * 0.82 + 0.3)], 0.6, { tag: 'crown', cuts: [{ n: mul(hu, -1) as V3, o: -dot(hu, at(0, 0, 0.26)) }] });
    sc.ell(helm, 'helm', at(-0.05, 0, 0.32), [mul(hf, R[0] * 1.75), mul(hl, R[1] * 1.85), mul(hu, 0.42)], 0.3, { tag: 'brim' });
    sc.cone(helm, 'helm', at(-0.08, 0, 1.06), at(0.4, 0, 1.06), 0.5, 0.5, 0.4, { tag: 'brimRim' });
    sc.box(veil, 'veil', add(at(-0.9, 0, -0.4), mul(u, -1.5)), [mul(hf, 0.6), mul(hl, R[1] * 0.95), mul(u, 4.2)], 0.4, 0.8, { tag: 'veilHang' });
  } else if (look.veilCut === 'winged') {
    // A STARCHED COIF: the veil of white linen stiffened, its two wings swept out and back from her temples
    sc.ell(veil, 'veil', crownTop, [mul(hf, R[0] * 1.06 + 0.9), mul(hl, R[1] * 1.08 + 0.9), mul(hu, R[2] * 1.0 + 0.9)], 0.8, { tag: 'veilTop', cuts: [{ n: hf, o: dot(hf, at(0.5, 0, 0)) }] });
    for (const side of [1, -1]) {
      // (each wing a broad panel of linen from her temple, standing out to her side and swept back, its foot over her shoulder)
      const rt = at(0.15, side * 0.92, 0.75);
      const rb = at(0.1, side * 0.98, -0.45);
      const tt = add(rt, add(mul(hl, side * 4.6), add(mul(hf, -3.6), mul(hu, 0.4))));
      const tb = add(rb, add(mul(hl, side * 4.0), add(mul(hf, -3.8), mul(hu, -2.2))));
      sc.tri(veil, 'veil', rt, tt, tb, 0.4, 0.5, { tag: 'wing' });
      sc.tri(veil, 'veil', rt, tb, rb, 0.4, 0.5, { tag: 'wing' });
    }
    sc.box(veil, 'veil', add(at(-0.95, 0, -0.3), mul(u, -1.0)), [mul(hf, 0.6), mul(hl, R[1] * 1.0), mul(u, 3.2)], 0.4, 0.8, { tag: 'veilHang' });
  } else if (look.veilCut === 'hood') {
    // A DEEP HOOD of the habit's cloth over the wimple, its opening framing her face
    sc.ell(veil, 'veil', at(-0.12, 0, 0.1), [mul(hf, R[0] * 1.22 + 1.0), mul(hl, R[1] * 1.22 + 1.0), mul(hu, R[2] * 1.12 + 1.0)], 1.0, { tag: 'hood' });
    sc.cone(veil, 'veil', at(-0.5, 0, -0.5), add(s.neck, add(mul(f, -2.2), mul(u, -1.6))), 4.2, 4.6, 1.4, { tag: 'hood' });
    sc.ell(veil, 'veil', at(1.05, 0, -0.12), [mul(hf, R[0] * 0.8), mul(hl, R[1] * 0.98), mul(hu, R[2] * 1.0)], 0.5, { carve: true });
    // (the hood's mantle over her shoulders)
    sc.ell(veil, 'torso', add(s.neck, add(mul(u, -2.6), mul(f, -0.6))), [mul(f, ribs.h[0] + 2.0), mul(l, B.shoulderHalf + 1.6), mul(u, 3.0)], 1.2, { tag: 'hood', cuts: [{ n: mul(u, -1) as V3, o: -dot(u, s.neck) + 5.0 }, { n: f, o: dot(f, s.neck) + 1.8 }] });
  } else {
    // A CLOTH VEIL: over the crown, its front edge back from the brow band, hanging down behind (to her shoulders, or her waist)
    const long = look.veilCut === 'long';
    sc.ell(veil, 'veil', crownTop, [mul(hf, R[0] * 1.0 + 0.6), mul(hl, R[1] * 1.02 + 0.6), mul(hu, R[2] * 0.94 + 0.6)], 0.8, { tag: 'veilTop', cuts: [{ n: hf, o: dot(hf, at(0.12, 0, 0)) }] });
    // (its sides, falling past her cheeks to her shoulders)
    for (const side of [1, -1]) {
      sc.cone(veil, 'veil', at(-0.45, side * 0.92, 0.0), add(side > 0 ? s.shoulderL : s.shoulderR, add(mul(u, 1.0), add(mul(f, -2.6), mul(l, -side * 2.2)))), 0.8, 1.2, 1.0, { tag: 'veilHang' });
    }
    const backTop = at(-1.0, 0, 0.1);
    const backFoot = long ? add(ribs.c, add(mul(f, -(ribs.h[0] + 2.4)), mul(u, -ribs.h[2] * 1.1))) : add(s.neck, add(mul(f, -(ribs.h[0] * 0.7 + 2.2)), mul(u, -4.6)));
    if (look.hold) {
      // (the matron's: a FLAT fall of cloth lying on her back, from the back of her head to her shoulder blades, its foot
      // spread a little; as a round cone it stood off her back as a hump, and hid her shoulders from behind)
      const d = norm(sub(backFoot, backTop));
      const across = norm(sub(l, mul(d, dot(l, d))), l);
      const n = norm(cross(across, d));
      const mid = lerp3(backTop, backFoot, 0.5);
      sc.box(veil, 'veil', add(mid, mul(n, 0.4)), [mul(d, len(sub(backFoot, backTop)) * 0.5), mul(across, R[1] * 1.05), mul(n, 1.1)], 0.6, 1.2, { tag: 'veilHang' });
      sc.ell(veil, 'veil', backFoot, [mul(d, 1.2), mul(across, R[1] * 1.2), mul(n, 1.0)], 1.0, { tag: 'veilHang' });
    } else sc.cone(veil, 'veil', backTop, backFoot, R[1] * 0.9, long ? R[1] * 1.25 : R[1] * 1.0, 1.4, { tag: 'veilHang' });
    if (look.veilCut === 'circlet') {
      const band = sc.mat({ ramp: look.trim, paint: (h) => (h.prim.tag === 'gem' ? (h.tone >= 2 ? GLOW.hot : GLOW.mid) : null) });
      const lvl = norm(sub(hu, mul(hf, 0.1)));
      sc.ell(band, 'veil', crownTop, [mul(hf, R[0] * 1.04 + 1.35), mul(hl, R[1] * 1.08 + 1.35), mul(hu, R[2] * 1.0 + 1.35)], 0.3, { tag: 'circlet', cuts: [{ n: lvl, o: dot(lvl, at(0, 0, 0.62)) }, { n: mul(lvl, -1) as V3, o: -dot(lvl, at(0, 0, 0.46)) }] });
      sc.ell(band, 'veil', at(0.98, 0, 0.62), [mul(hf, 0.5), mul(hl, 0.7), mul(hu, 0.9)], 0.2, { tag: 'gem' });
    }
  }

  // ---- HER HANDS ----
  const hands = sc.mat({
    ramp: look.gauntlets ? M : LEATHER,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const k = farArm(h.prim.piece) ? 1 : 0;
      if (look.gauntlets) {
        // the gauntlet's plates: a darker line across the back of the hand, the knuckles' ridge
        if (tg === 'fist') {
          const b = onBall(h.prim as Ell, h.p);
          if (b[0] > 0.55 && Math.floor((b[2] + 1) * 2.2) % 2 === 0) return sh(M, h.tone - 1 - k);
        }
        if (tg === 'cuff') return sh(M, h.tone - k);
        return k ? sh(M, h.tone - 1) : null;
      }
      // (the matron's hands bare, as her forearms are, a leather wrap only round each wrist: so a hand reads as a hand, not a
      // brown plank on the end of her arm)
      if (look.hold) return tg === 'cuff' ? sh(LEATHER, h.tone - k) : sh(SK, Math.max(1, h.tone - k));
      // leather gloves with the fingers bare, as a working sister's
      if (tg === 'finger' || tg === 'thumb') return sh(SK, h.tone - k);
      if (tg === 'fist') {
        const b = onBall(h.prim as Ell, h.p);
        if (b[0] > 0.35) return sh(SK, h.tone - k);
      }
      return k ? sh(LEATHER, h.tone - 1) : null;
    },
  });
  const HK = 1.4;
  // THE RIGHT FIST, round the haft (or the chain)
  const rEl = s.elbowR;
  const rHa = s.handR;
  const [rd, ro] = limbFrame(rEl, rHa, mul(l, -1));
  const rx = norm(cross(rd, ro));
  sc.cone(hands, 'armR', lerp3(rEl, rHa, 0.84), add(rHa, mul(rd, 0.2)), 1.25 * Math.sqrt(HK), 1.55 * Math.sqrt(HK), 0.3, { tag: 'cuff' });
  const fistC = add(rHa, mul(rd, 1.25 * HK));
  sc.box(hands, 'armR', fistC, [mul(rd, 1.4 * HK), mul(ro, 1.15 * HK), mul(rx, 1.5 * HK)], 0.75 * HK, 0.5, { tag: 'fist' });
  sc.ell(hands, 'armR', add(fistC, add(mul(rx, -1.35 * HK), mul(ro, 0.65 * HK))), [mul(rd, 0.9 * HK), mul(ro, 0.55 * HK), mul(rx, 0.55 * HK)], 0.3, { tag: 'thumb' });
  // THE LEFT HAND, raised and open, its palm out before her, the fingers up: the light from it
  const lEl = s.elbowL;
  const lHa = s.handL;
  const [ld] = limbFrame(lEl, lHa, l);
  // (the palm faces out along her forward and a little to her left; the fingers point up. The matron's open hand, raised with the
  // light over it, is turned palm UP, its fingers on along her forearm's line, forward and out)
  // (B: the hand low by her side, open, its palm turned out to the light that floats beside her, the fingers down)
  const palmUpHand = look.hold === 'hang' || look.hold === 'shoulder';
  const palmN = palmUpHand
    ? norm(add(mul(u, 1), mul(norm(sub(lHa, lEl)), -0.25)))
    : look.hold === 'ready'
      ? norm(add(mul(l, 0.9), add(mul(f, 0.35), mul(u, -0.15))))
      : norm(add(mul(f, 1), add(mul(l, 0.35), mul(u, 0.1))));
  const fingerWay = palmUpHand ? norm(add(mul(f, 0.75), mul(l, 0.6))) : look.hold === 'ready' ? norm(add(mul(u, -0.8), mul(f, 0.45))) : u;
  const palmUp0 = sub(fingerWay, mul(palmN, dot(fingerWay, palmN)));
  const palmUp = norm(palmUp0, u);
  const palmSide = norm(cross(palmUp, palmN));
  sc.cone(hands, 'armL', lerp3(lEl, lHa, look.hold ? 0.86 : 0.84), add(lHa, mul(ld, look.hold ? -0.3 : 0.25)), 1.25 * Math.sqrt(HK), (look.hold ? 1.4 : 1.5) * Math.sqrt(HK), 0.3, { tag: 'cuff' });
  const palmC = add(lHa, add(mul(palmUp, 1.1 * HK), mul(palmN, 0.5)));
  sc.box(hands, 'armL', palmC, [mul(palmUp, 1.2 * HK), mul(palmSide, 1.1 * HK), mul(palmN, 0.55 * HK)], 0.45 * HK, 0.6, { tag: 'fist' });
  sc.box(hands, 'armL', add(palmC, mul(palmUp, 1.9 * HK)), [mul(palmUp, 1.0 * HK), mul(palmSide, 1.0 * HK), mul(palmN, 0.42 * HK)], 0.4 * HK, 0.5, { tag: 'finger' });
  sc.ell(hands, 'armL', add(palmC, add(mul(palmSide, -1.25 * HK), mul(palmUp, -0.1))), [mul(norm(add(palmUp, mul(palmSide, -0.6))), 0.95 * HK), mul(palmSide, 0.5 * HK), mul(palmN, 0.5 * HK)], 0.3, { tag: 'thumb' });
  const palm = add(palmC, mul(palmN, 1.0 * HK));

  // ---- THE CENSER ----
  const CM = look.censerMetal;
  const coalsAt: V3[] = [];
  const censerMat = (pierce: (b: V3, h: Hit) => boolean) =>
    sc.mat({
      ramp: CM,
      paint: (h) => {
        const tg = h.prim.tag ?? '';
        if (tg === 'body' || tg === 'lid') {
          const b = onBall(h.prim as Ell, h.p);
          if (pierce(b, h)) return h.tone >= 2 ? GLOW.hot : GLOW.mid;
        }
        if (tg === 'band') return sh(look.trim, h.tone + 1);
        // (lifted a tone, as her plate is: it hangs against her dark habit, and must read)
        return sh(CM, Math.max(1, h.tone + 1));
      },
    });
  const coal =sc.mat({ ramp: CYAN, paint: (h) => (h.tone >= 3 ? GLOW.white : h.tone >= 2 ? GLOW.hot : GLOW.mid) });
  const chainM = sc.mat({ ramp: look.chain });
  const woodM = sc.mat({ ramp: WOOD, paint: (h) => (h.prim.tag === 'band' ? sh(look.trim, h.tone) : null) });
  /** A chain of links from `a` to `b`. */
  const chainOf = (a: V3, b: V3, k = 1): void => {
    const d = sub(b, a);
    const L = len(d);
    const n = Math.max(2, Math.round(L / (1.15 * k)));
    const dn = norm(d);
    const s1 = norm(cross(dn, Math.abs(dn[2]) > 0.9 ? f : u));
    const s2 = norm(cross(dn, s1));
    for (let i = 0; i < n; i++) {
      const c = lerp3(a, b, (i + 0.5) / n);
      const side = i % 2 === 0 ? s1 : s2;
      sc.ell(chainM, 'chain', c, [mul(dn, 0.8 * k), mul(side, 0.55 * k), mul(norm(cross(dn, side)), 0.28 * k)], 0, { tag: 'link' });
    }
  };
  /** A censer whose ring hangs at `top`; `k` its size. Returns where its coals are. */
  const censerAt = (top: V3, k: number, kind: CenserKind, down: V3 = [0, 0, -1]): V3 => {
    const c = add(top, mul(down, 4.4 * k));
    const ax1 = f;
    const ax2 = norm(cross(u, f));
    if (kind === 'orb' || kind === 'spiked' || kind === 'twin') {
      // a round bowl and a domed lid, pierced in crosses and rings where the coals show; three short chains to its ring
      const m = censerMat((b) => b[2] > 0.05 && b[0] > -0.2 && (Math.abs(Math.sin(Math.atan2(b[1], b[0]) * 4)) < 0.35 || Math.abs(b[2] - 0.55) < 0.1) && b[2] < 0.85);
      sc.ell(m, 'censer', c, [mul(ax1, 2.6 * k), mul(ax2, 2.6 * k), [0, 0, 2.3 * k]], 0.4, { tag: 'body' });
      disc(m, 'censer', c, [0, 0, 1], 2.8 * k, 0.4 * k, 'band');
      sc.cone(m, 'censer', add(c, [0, 0, 2.0 * k]), add(c, [0, 0, 3.0 * k]), 0.7 * k, 0.35 * k, 0.3, { tag: 'finial' });
      sc.cone(m, 'censer', add(c, [0, 0, -2.0 * k]), add(c, [0, 0, -2.9 * k]), 1.1 * k, 0.6 * k, 0.3, { tag: 'foot' });
      if (kind === 'spiked') {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + 0.3;
          const dir = add(mul(ax1, Math.cos(a)), mul(ax2, Math.sin(a)));
          sc.cone(m, 'censer', add(c, mul(dir, 2.4 * k)), add(c, add(mul(dir, 4.2 * k), [0, 0, 0.2])), 0.75 * k, 0.05, 0.2, { tag: 'spike' });
        }
        sc.cone(m, 'censer', add(c, [0, 0, -2.4 * k]), add(c, [0, 0, -4.4 * k]), 0.7 * k, 0.05, 0.2, { tag: 'spike' });
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.6;
        const dir = add(mul(ax1, Math.cos(a)), mul(ax2, Math.sin(a)));
        chainOf(add(c, add(mul(dir, 2.3 * k), [0, 0, 0.6 * k])), top, 0.7);
      }
      return add(c, [0, 0, 2.9 * k]);
    }
    if (kind === 'lantern') {
      // a tall lantern: a box of iron with panes of light in its sides, a pointed roof, a ring
      const m = censerMat((b) => Math.abs(b[2]) < 0.62 && Math.max(Math.abs(b[0]), Math.abs(b[1])) > 0.9 && Math.min(Math.abs(b[0]), Math.abs(b[1])) < 0.5);
      const bc = add(c, [0, 0, -0.6 * k]);
      sc.box(m, 'censer', bc, [mul(ax1, 2.0 * k), mul(ax2, 2.0 * k), [0, 0, 3.0 * k]], 0.4, 0.3, { tag: 'body' });
      sc.cone(m, 'censer', add(bc, [0, 0, 3.0 * k]), add(bc, [0, 0, 5.4 * k]), 2.9 * k, 0.3, 0.3, { tag: 'roof', cuts: [{ n: [0, 0, -1], o: -(bc[2] + 3.0 * k) }] });
      sc.box(m, 'censer', add(bc, [0, 0, -3.2 * k]), [mul(ax1, 2.4 * k), mul(ax2, 2.4 * k), [0, 0, 0.45 * k]], 0.2, 0.2, { tag: 'band' });
      sc.box(m, 'censer', add(bc, [0, 0, 3.0 * k]), [mul(ax1, 2.4 * k), mul(ax2, 2.4 * k), [0, 0, 0.4 * k]], 0.2, 0.2, { tag: 'band' });
      chainOf(add(bc, [0, 0, 5.6 * k]), top, 0.7);
      return add(bc, [0, 0, 5.2 * k]);
    }
    if (kind === 'bell') {
      // a bell: wide at its mouth, the coals glowing up inside it, a pierced shoulder
      const m = censerMat((b) => b[2] > 0.2 && b[2] < 0.6 && Math.abs(Math.sin(Math.atan2(b[1], b[0]) * 5)) < 0.4);
      sc.cone(m, 'censer', add(c, [0, 0, 2.2 * k]), add(c, [0, 0, -2.4 * k]), 1.4 * k, 3.1 * k, 0.6, { tag: 'bellBody', cuts: [{ n: [0, 0, -1], o: -(c[2] - 2.4 * k) }] });
      sc.ell(m, 'censer', add(c, [0, 0, 1.6 * k]), [mul(ax1, 1.9 * k), mul(ax2, 1.9 * k), [0, 0, 1.6 * k]], 0.6, { tag: 'lid' });
      disc(m, 'censer', add(c, [0, 0, -2.2 * k]), [0, 0, 1], 3.35 * k, 0.4 * k, 'band');
      sc.ell(coal, 'censer', add(c, [0, 0, -2.0 * k]), [mul(ax1, 2.2 * k), mul(ax2, 2.2 * k), [0, 0, 0.7 * k]], 0.2, { tag: 'coal' });
      chainOf(add(c, [0, 0, 3.4 * k]), top, 0.7);
      return add(c, [0, 0, 3.3 * k]);
    }
    if (kind === 'cage') {
      // an open cage of iron bars round a heart of cyan coals, a bowl under it
      const m = censerMat(() => false);
      sc.ell(coal, 'censer', c, [mul(ax1, 1.6 * k), mul(ax2, 1.6 * k), [0, 0, 1.7 * k]], 0.4, { tag: 'coal' });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.2;
        const dir = add(mul(ax1, Math.cos(a)), mul(ax2, Math.sin(a)));
        const p0 = add(c, add(mul(dir, 1.2 * k), [0, 0, -2.4 * k]));
        const p1 = add(c, add(mul(dir, 2.5 * k), [0, 0, 0]));
        const p2 = add(c, add(mul(dir, 1.0 * k), [0, 0, 2.9 * k]));
        sc.cone(m, 'censer', p0, p1, 0.42 * k, 0.42 * k, 0.2, { tag: 'bar' });
        sc.cone(m, 'censer', p1, p2, 0.42 * k, 0.4 * k, 0.2, { tag: 'bar' });
      }
      sc.ell(m, 'censer', add(c, [0, 0, -2.4 * k]), [mul(ax1, 2.1 * k), mul(ax2, 2.1 * k), [0, 0, 0.9 * k]], 0.3, { tag: 'bowl', cuts: [{ n: [0, 0, 1], o: c[2] - 2.0 * k }] });
      disc(m, 'censer', add(c, [0, 0, 3.0 * k]), [0, 0, 1], 1.3 * k, 0.4 * k, 'band');
      chainOf(add(c, [0, 0, 3.5 * k]), top, 0.7);
      return add(c, [0, 0, 3.3 * k]);
    }
    // 'urn': a tall urn, a narrow neck, a lid pierced round its shoulder
    const m = censerMat((b) => b[2] > 0.35 && b[2] < 0.7 && Math.abs(Math.sin(Math.atan2(b[1], b[0]) * 4)) < 0.4);
    sc.ell(m, 'censer', c, [mul(ax1, 2.6 * k), mul(ax2, 2.6 * k), [0, 0, 3.0 * k]], 0.6, { tag: 'body' });
    sc.cone(m, 'censer', add(c, [0, 0, 2.4 * k]), add(c, [0, 0, 4.2 * k]), 1.3 * k, 1.6 * k, 0.6, { tag: 'neck' });
    sc.ell(m, 'censer', add(c, [0, 0, 4.4 * k]), [mul(ax1, 1.9 * k), mul(ax2, 1.9 * k), [0, 0, 0.9 * k]], 0.3, { tag: 'lid' });
    disc(m, 'censer', c, [0, 0, 1], 2.8 * k, 0.4 * k, 'band');
    sc.cone(m, 'censer', add(c, [0, 0, -2.8 * k]), add(c, [0, 0, -3.6 * k]), 1.4 * k, 1.8 * k, 0.3, { tag: 'foot' });
    for (const sd of [1, -1]) chainOf(add(c, add(mul(ax2, sd * 1.8 * k), [0, 0, 4.0 * k])), top, 0.75);
    return add(c, [0, 0, 5.0 * k]);
  };
  // what holds it
  const K = look.censerK;
  if (look.haft === 'short') {
    // a short haft out of her fist, forward and up, the chain from a ring at its head
    const way = norm(add(mul(f, -0.25), add(mul(u, 0.65), mul(l, -0.75))));
    const butt = add(fistC, mul(way, -2.6));
    const head = add(fistC, mul(way, 7.6));
    sc.cone(woodM, 'haft', butt, head, 0.75, 0.8, 0.2, { tag: 'haft' });
    sc.cone(woodM, 'haft', add(butt, mul(way, -0.6)), add(butt, mul(way, 0.4)), 1.05, 1.05, 0.2, { tag: 'band' });
    sc.cone(woodM, 'haft', add(head, mul(way, -0.9)), add(head, mul(way, 0.3)), 1.05, 1.0, 0.2, { tag: 'band' });
    const ring = add(head, mul(way, 1.0));
    sc.ell(chainM, 'chain', ring, [mul(way, 0.9), mul(f, 0.3), mul(norm(cross(way, f)), 0.9)], 0, { tag: 'ring' });
    const topC = add(ring, [0, 0, -look.chainLen]);
    chainOf(add(ring, [0, 0, -0.8]), topC);
    if (look.censer === 'twin') {
      // two censers on a forked chain, side by side
      const fork = topC;
      const a1 = add(fork, add(mul(f, 2.6), [0, 0, -3.0]));
      const a2 = add(fork, add(mul(f, -2.6), [0, 0, -3.6]));
      chainOf(fork, a1, 0.9);
      chainOf(fork, a2, 0.9);
      coalsAt.push(censerAt(a1, K, 'orb'), censerAt(a2, K, 'orb'));
    } else coalsAt.push(censerAt(topC, K, look.censer));
  } else if (look.haft === 'long') {
    // A TALL STAFF planted beside her, a crook at its head, the censer hung from the crook
    const foot: V3 = [fistC[0] + f[0] * 1.5, fistC[1] + f[1] * 1.5 - 0.5, 0.3];
    const way = norm(sub(fistC, foot));
    const head = add(foot, mul(way, look.tall * 1.02));
    sc.cone(woodM, 'haft', foot, head, 0.8, 0.85, 0.2, { tag: 'haft' });
    for (const k of [0.36, 0.7]) sc.cone(woodM, 'haft', add(foot, mul(way, look.tall * k)), add(foot, mul(way, look.tall * k + 1.1)), 1.1, 1.1, 0.2, { tag: 'band' });
    // the crook: out over the head and down, of iron
    const out = norm(add(mul(f, 0.6), mul(l, -0.8)));
    const c1 = add(head, add(mul(out, 2.2), [0, 0, 2.2]));
    const c2 = add(head, add(mul(out, 4.6), [0, 0, 0.6]));
    const crookM = sc.mat({ ramp: look.chain });
    sc.cone(crookM, 'haft', add(head, [0, 0, -0.6]), c1, 0.75, 0.65, 0.4, { tag: 'crook' });
    sc.cone(crookM, 'haft', c1, c2, 0.65, 0.55, 0.4, { tag: 'crook' });
    const topC = add(c2, [0, 0, -look.chainLen]);
    chainOf(add(c2, [0, 0, -0.6]), topC);
    coalsAt.push(censerAt(topC, K, look.censer));
  } else if (look.hold) {
    // THE MATRON'S CHAIN, wound round her fist (turns of it round her knuckles and her wrist, across the fist's own width), its
    // free end out of the fist's foot (the little finger's side) to the censer
    const wraps = look.hold === 'ready' ? 4 : 3;
    for (let i = 0; i < wraps; i++) {
      const c0 = add(fistC, mul(rd, 0.9 - i * 0.95));
      const tilt = norm(add(rx, mul(rd, i % 2 ? 0.18 : -0.18)));
      sc.cone(chainM, 'chain', add(c0, add(mul(tilt, -1.75 * HK), mul(ro, -0.2))), add(c0, add(mul(tilt, 1.75 * HK), mul(ro, -0.2))), 0.5, 0.5, 0.1, { tag: 'link' });
    }
    // (where the free end leaves the fist: below it, out of the fist's foot)
    const foot = add(fistC, add(mul(rd, 1.5 * HK), mul(rx, 0)));
    if (look.hold === 'hang') {
      // A: hanging from the fist with its weight, the censer a little forward and out of plumb, swinging
      const way = norm([f[0] * 0.12 - l[0] * 0.2, f[1] * 0.12 - l[1] * 0.2, -1]);
      const from = add(fistC, [0, 0, -1.4 * HK]);
      const topC = add(from, mul(way, look.chainLen));
      chainOf(from, topC);
      coalsAt.push(censerAt(topC, K, look.censer, way));
    } else if (look.hold === 'ready') {
      // B: from the foot of the raised fist a short drop of chain, the censer hanging from it, drawn back and out (ready to come
      // round in a swing)
      const way = norm(add(mul(f, -0.2), add(mul(l, -0.42), [0, 0, -1])));
      const from = add(foot, [0, 0, -0.3]);
      const topC = add(from, mul(way, look.chainLen));
      chainOf(from, topC);
      coalsAt.push(censerAt(topC, K, look.censer, way));
    } else {
      // C: the chain out of the top of her fist, up over her shoulder (over the pauldron), and down her back, the censer hanging
      // on it against her shoulder blade
      const shd = s.shoulderR;
      const from = add(fistC, mul(rd, 1.3 * HK));
      const over = add(shd, add(mul(u, 4.6), add(mul(f, 0.4), mul(l, 0.6))));
      const behind = add(shd, add(mul(u, 2.2), add(mul(f, -(B.ribDeep + 2.6)), mul(l, 1.2))));
      chainOf(from, over);
      chainOf(over, behind);
      const way = norm(add(mul(f, -0.3), [0, 0, -1]));
      coalsAt.push(censerAt(behind, K, look.censer, way));
    }
  } else {
    // NO HAFT: the chain wound round her fist and wrist, the censer swinging from it
    for (let i = 0; i < 3; i++) {
      const c0 = add(fistC, mul(rd, -0.8 - i * 1.0));
      sc.cone(chainM, 'chain', add(c0, mul(rx, -2.2)), add(c0, mul(rx, 2.2)), 0.55, 0.55, 0.1, { tag: 'link' });
    }
    const from = add(fistC, add(mul(rd, 1.2), [0, 0, -1.5]));
    const topC = add(from, [0, 0, -look.chainLen]);
    chainOf(from, topC);
    coalsAt.push(censerAt(topC, K, look.censer));
  }

  return { sc, palm, palmN, palmUp, coals: coalsAt, f, l, u, s, look };
}

// ---------------------------------------------------------------------------------------------
// The light: the veil of light from her open hand, and the holy smoke off the censer's coals

/** Where a point of the light lies, and whether it is on the light's edge. */
interface LightShape {
  /** In the light's own measure: `x` across (-1 to 1), `y` up (-1 to 1). Inside it? */
  inside: (x: number, y: number) => boolean;
  /** How wide and tall it is (picture lengths), how far out from the palm its middle is, how much it bows round her. */
  w: number;
  h: number;
  out: number;
  bow: number;
  /** Its middle above (+) or below the palm. */
  rise: number;
  /** Lines of brighter light across it (its tracery), at a point of its own measure. */
  lines?: (x: number, y: number) => boolean;
  /** Turned (radians) from facing straight out from her palm, toward her front (+) or away. */
  yawTo?: number;
  /** How far it is turned to face the eye (0 to 1; SHOW when not given). */
  show?: number;
}

/** How much bigger than first drawn the lights are, and how far each is turned to face the eye. */
const SIZE = 1.25;
const SHOW = 0.55;

const LIGHTS: Record<LightKind, LightShape> = {
  // a tall curved pane, rounded at its top, its foot to a point
  pane: { inside: (x, y) => (y > 0.55 ? x * x + ((y - 0.55) / 0.45) ** 2 < 1 : Math.abs(x) < 1 - Math.max(0, -y - 0.55) * 1.6), w: 5.5, h: 20, out: 3.2, bow: 3.2, rise: 1.5, lines: (x, y) => Math.abs(x) < 0.1 && y > -0.75 && y < 0.8 },
  // a kite: broad at its shoulders, long to its point
  kite: { inside: (x, y) => (y > 0.35 ? Math.abs(x) < (1 - y) / 0.65 : Math.abs(x) < (y + 1) / 1.35), w: 7.5, h: 18, out: 3.4, bow: 2.6, rise: -0.5, lines: (x, y) => (Math.abs(x) < 0.08 && y > -0.8 && y < 0.85) || (Math.abs(y - 0.35) < 0.06 && Math.abs(x) < 0.85) },
  // a round shield of light, ringed
  round: { inside: (x, y) => x * x + y * y < 1, w: 8, h: 21, out: 3.4, bow: 0.8, rise: 0, show: 0.75, lines: (x, y) => Math.abs(Math.hypot(x, y) - 0.6) < 0.08 || Math.hypot(x, y) < 0.14 },
  // a drape: hanging from above her hand like cloth, its foot ragged with folds
  drape: { inside: (x, y) => Math.abs(x) < 0.9 + 0.1 * y && y < 1 && y > -1 + 0.18 * Math.abs(Math.sin(x * 7.5)), w: 6.5, h: 18, out: 3.0, bow: 3.6, rise: -3.5, lines: (x) => Math.abs(Math.sin(x * 7.5)) < 0.12 },
  // an almond of light, round her raised hand
  mandorla: { inside: (x, y) => Math.abs(x) < Math.cos(y * Math.PI * 0.5) ** 0.7, w: 7.0, h: 21, out: 1.0, bow: 1.6, rise: -1.0, lines: (x, y) => Math.abs(Math.abs(x) - 0.7 * Math.cos(y * Math.PI * 0.5) ** 0.7) < 0.08 },
  // a broad wall of light, square, its top crenellated
  wall: { inside: (x, y) => Math.abs(x) < 1 && (y < 0.82 || Math.floor((x + 1) * 3.5) % 2 === 0), w: 11, h: 15, out: 3.8, bow: 2.0, rise: -2.0, lines: (x, y) => Math.abs(y - 0.25) < 0.06 || Math.abs(y + 0.4) < 0.06 || (Math.abs(x) < 0.06 && y < 0.82) },
  // a mantle: a veil of light falling from her raised hand round behind her shoulders
  mantle: { inside: (x, y) => Math.abs(x) < 0.75 + 0.25 * ((1 - y) / 2) && y > -1 + 0.12 * Math.abs(Math.sin(x * 6)), w: 9, h: 22, out: -2.0, bow: 6.0, rise: -6.0, lines: (x) => Math.abs(Math.sin(x * 5)) < 0.1, yawTo: -0.6, show: 0.3 },
  // an arch of light over her raised hand, ringed inside
  arc: { inside: (x, y) => { const r = Math.hypot(x, (y + 1) * 0.5); return r < 1 && r > 0.6; }, w: 9, h: 18, out: 6.0, bow: 2.0, rise: 7.0, lines: (x, y) => Math.abs(Math.hypot(x, (y + 1) * 0.5) - 0.8) < 0.05 },
  // two wings of light from her hand, swept up and out to their tips, their lower edges feathered
  wings: { inside: (x, y) => { const ax = Math.abs(x); const top = 0.2 + 0.72 * Math.sin(ax * Math.PI * 0.6); const low = top - (0.45 + 1.0 * Math.sin(Math.PI * ax)) + 0.3 * ((ax * 6) % 1); return ax > 0.08 && y < top && y > low; }, w: 11, h: 20, out: 2.6, bow: 0.8, rise: 1.0, show: 0.85, lines: (x, y) => { const ax = Math.abs(x); return (ax * 6) % 1 < 0.13 && y < 0.2 + 0.72 * Math.sin(ax * Math.PI * 0.6) - 0.3; } },
  // a tower: a tall narrow pane, its top a spire
  tower: { inside: (x, y) => (y > 0.6 ? Math.abs(x) < (1 - y) / 0.4 * 0.9 : Math.abs(x) < 0.9), w: 5.0, h: 24, out: 3.2, bow: 1.4, rise: 3.0, lines: (x, y) => Math.abs(y - 0.6) < 0.05 || Math.abs(y + 0.1) < 0.05 || (Math.abs(x) < 0.09 && y < 0.6) },
};

/** THE ABBESS PAINTED: her sculpture drawn with the friend's cyan edge, then her veil of light and the holy smoke over it. */
export function paintTemplar(look: TemplarLook, turn = 0, phase = 0): Drawn {
  const fig = sculptTemplar(look, turn);
  const d = draw(fig.sc, 'front', TEMPLAR_CANVAS.ax, TEMPLAR_CANVAS.ay, TEMPLAR_CANVAS, undefined, FRIEND_RIM);
  lightVeil(d, fig, LIGHTS[look.light], matronLight(fig));
  for (const [i, c] of fig.coals.entries()) holySmoke(d, fig, c, phase + i * 0.37, look.hold ? 1.5 : 0);
  return d;
}

/** Where a light is put other than its own way off the palm: its middle, the way it faces out, and how big (a share). */
interface LightAt {
  centre: V3;
  out0: V3;
  k: number;
}

/**
 * THE MATRON'S TOWER OF LIGHT, where each of her poses has it: A floating upright over her raised open palm, a little out from it,
 * its foot a finger's breadth clear of her fingers; B before her open hand, a little below it, a shield of light; C high over her
 * hand raised above her head. (Smaller than the abbesses' lights where it stands over her: it is her light, not a wall.)
 */
function matronLight(fig: TemplarFigure): LightAt | undefined {
  const { look, palm, f, l, u } = fig;
  if (!look.hold) return undefined;
  const L = LIGHTS[look.light];
  const outWay = norm(add(mul(f, 0.8), mul(l, 0.6)));
  if (look.hold === 'hang') {
    const k = 0.72;
    // (a little before her from over the palm: seen from behind, over her shoulder, it stands clear of her head beside it,
    // where straight over the palm it rose out of her veil)
    const fwd = norm(add(mul(f, 0.86), mul(l, -0.51)));
    return { centre: add(palm, add(mul(u, 2.2 + L.h * 0.5 * SIZE * k), mul(fwd, 6.5))), out0: outWay, k };
  }
  if (look.hold === 'shoulder') {
    const k = 0.62;
    return { centre: add(palm, add(mul(u, 1.6 + L.h * 0.5 * SIZE * k), mul(outWay, 0.4))), out0: outWay, k };
  }
  // B: standing on its own beside her left hip, its foot near the floor, her open hand turned to it
  // (full height, from below her hand to over her shoulder: seen from behind, its top stands up beside her head)
  const k = 0.92;
  const side = norm(add(mul(l, 1), mul(f, 0.3)));
  return { centre: add(palm, add(mul(side, 6.0), mul(u, L.h * 0.5 * SIZE * k - 5.0))), out0: norm(add(mul(l, 0.6), mul(f, 0.8))), k };
}

/** Blend a colour over a pixel of the painting, by `a`. */
function blendAt(d: Drawn, x: number, y: number, c: [number, number, number], a: number): void {
  const px = d.px;
  const i = (y * px.w + x) * 4;
  if (px.d[i + 3] === 0) {
    px.d[i] = c[0];
    px.d[i + 1] = c[1];
    px.d[i + 2] = c[2];
    px.d[i + 3] = Math.round(255 * a);
    return;
  }
  px.d[i] = Math.round(px.d[i] * (1 - a) + c[0] * a);
  px.d[i + 1] = Math.round(px.d[i + 1] * (1 - a) + c[1] * a);
  px.d[i + 2] = Math.round(px.d[i + 2] * (1 - a) + c[2] * a);
}
const hexRGB = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

/**
 * THE VEIL OF LIGHT: a curved sheet of the friend's cyan held out from her open palm, seen through (what is behind it shows,
 * tinted), its edge a crisp line of bright cyan, its tracery brighter; hidden where she is nearer the eye than it.
 */
function lightVeil(d: Drawn, fig: TemplarFigure, L: LightShape, at?: LightAt): void {
  const { st, px, z } = d;
  const W = px.w;
  const H = px.h;
  // (its ways: out from her palm, across it, up)
  const yaw = L.yawTo ?? 0;
  const out0 = at ? at.out0 : norm(add(mul(fig.palmN, Math.cos(yaw)), mul(fig.l, -Math.sin(yaw))));
  const K = at ? at.k : 1;
  // (its face turned partway to the eye, so that its shape is seen, not its edge: the eye looks from her right-front)
  // (the eye's way, in her own measure: turned back by however far she is turned)
  const ea = (-fig.sc.spin * Math.PI) / 180;
  const toEye: V3 = [0.707 * Math.cos(ea) + 0.707 * Math.sin(ea), 0.707 * Math.sin(ea) - 0.707 * Math.cos(ea), 0];
  const sw = L.show ?? SHOW;
  const face = norm(add(mul(out0, 1 - sw), mul(toEye, sw)));
  const up = norm(sub(fig.u, mul(face, dot(fig.u, face))), fig.u);
  const across = norm(cross(up, face));
  const centre = at ? at.centre : add(fig.palm, add(mul(out0, L.out), mul(up, L.rise * SIZE)));
  const N = W * H;
  const lz = new Float32Array(N).fill(-Infinity);
  const lx = new Float32Array(N);
  const ly = new Float32Array(N);
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const x = (i / steps) * 2 - 1;
      const y = (j / steps) * 2 - 1;
      if (!L.inside(x, y)) continue;
      // (bowed round her: its sides drawn back toward her)
      const p = add(centre, add(mul(across, x * L.w * SIZE * K), add(mul(up, y * L.h * 0.5 * SIZE * K), mul(face, -L.bow * K * x * x))));
      const q = fig.sc.at(p);
      const [sx, sy] = st.at(q);
      const X = Math.round(sx);
      const Y = Math.round(sy);
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const k = Y * W + X;
      const zz = st.near(q);
      if (zz > lz[k]) {
        lz[k] = zz;
        lx[k] = x;
        ly[k] = y;
      }
    }
  }
  const deep = hexRGB(GLOW.deep);
  const mid = hexRGB(GLOW.mid);
  const hot = hexRGB(GLOW.hot);
  const isL = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && lz[y * W + x] > -Infinity;
  for (let Y = 0; Y < H; Y++) {
    for (let X = 0; X < W; X++) {
      const k = Y * W + X;
      if (lz[k] === -Infinity) continue;
      // (she is nearer the eye than the light there: she hides it)
      if (z[k] > lz[k] + 0.5) continue;
      const edge = !isL(X - 1, Y) || !isL(X + 1, Y) || !isL(X, Y - 1) || !isL(X, Y + 1);
      if (edge) {
        blendAt(d, X, Y, hot, 1);
        continue;
      }
      const tr = L.lines && L.lines(lx[k], ly[k]);
      if (tr) blendAt(d, X, Y, mid, 0.85);
      else if (px.d[k * 4 + 3] === 0) blendAt(d, X, Y, deep, 0.55);
      else blendAt(d, X, Y, mid, 0.32);
    }
  }
}

/** THE HOLY SMOKE: two curls of cyan light rising off the censer's coals, crisp, none of it a lone pixel. */
function holySmoke(d: Drawn, fig: TemplarFigure, coal: V3, phase: number, spread = 0): void {
  const { st, px, z } = d;
  const q = fig.sc.at(coal);
  const [cx, cy] = st.at(q);
  const near = st.near(q) + 2;
  const put = (x: number, y: number, c: string): void => {
    const X = Math.round(x);
    const Y = Math.round(y);
    if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
    if (z[Y * px.w + X] > near) return;
    blendAt(d, X, Y, hexRGB(c), 1);
  };
  // (each wisp: a ribbon two pixels wide that sways as it rises, white-hot at the vent, cooling to cyan, thinning to one pixel
  // at its tip; the second shorter, leaning the other way)
  // (one wisp only off a censer whose chain rises from its lid (`spread`): two, either side of the chain, stood up as horns)
  for (const [side, len0] of (spread > 0 ? [[1, 9]] : [[1, 9], [-1, 6]]) as [number, number][]) {
    let lastX = Math.round(cx);
    for (let k = 0; k < len0; k++) {
      const sway = Math.sin(k * 0.62 + phase * 6.3 + (side > 0 ? 0 : 2.1)) * (0.4 + k * 0.16);
      // (`spread`: the wisps start out at the lid's sides and lean away, clear of a chain that rises from its top)
      let x = Math.round(cx + side * (0.6 + spread) + sway + side * k * 0.12);
      // (no gap in the ribbon: a step of more than one pixel across is taken one at a time)
      if (Math.abs(x - lastX) > 1) x = lastX + Math.sign(x - lastX);
      const y = cy - 1 - k;
      const c = k < 2 ? GLOW.white : k < len0 * 0.55 ? GLOW.hot : GLOW.mid;
      put(x, y, c);
      if (k < len0 - 2) put(x + (side > 0 ? 1 : -1), y, k < len0 * 0.4 ? GLOW.hot : GLOW.mid);
      lastX = x;
    }
  }
}
