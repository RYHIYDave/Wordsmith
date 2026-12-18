// THE CHAIN MATRON ON A BODY OF HER OWN (heroes6, 11 Dec 2026). A MOCK-UP: STILL PICTURES FOR THE OWNER; NOTHING OF THE GAME
// IMPORTS IT.
//
// The Templar's look 10 (dev/sculpt_templar.ts), his pick. His words on her, 10 Dec 2026: “I like the chain matron but it’s
// still looks weird.  Like her pose or joints are wrong”; of the first fix: “That’s not fixed”; and of the second
// (dev/sculpt_matron.ts, stood on the Brawler's stance and made as his body is): “No, she absolutely should not be built on
// the brawler”.
//
// So she has a BODY OF HER OWN here: a woman's, stocky and strong (a matron, not a slim figure), every length and girth set
// where a real woman's are (MATRON_BODY), and her own stances, settled and balanced (matronPose). Only the heroes' shared
// skeleton is kept (art/skeleton.ts: its joints and how they solve), as the game needs it to move her. The Brawler is only her
// measure of size and finish (his rulebook's How art is made and approved, rule 10), set beside her at the game's own size.
//
// What he liked is kept: the chain matron's look (slate habit, white wimple, black veil, sleeves rolled on strong forearms, an
// apron of plate, a great spiked censer on an iron chain wound round her fist) and its colours. Her head is about a third
// bigger than life, as the heroes' are (HEAD_B). What glows on her is the friend's cyan only: the cross on her breast, the
// coals in her censer and the holy smoke off them, the flame over her hand. Brass on her is dull, never a gold glow.

import type { Ramp } from '../art/kit';
import { FRIEND_RIM } from '../art/hero3_knight';
import { rgba } from '../engine/px';
import { HEAD_B } from '../art/moves3';
import { add, buildOf, cross, dot, elbowFor, len, lerp3, mul, norm, solve, standing, sub, trunkOf } from '../art/skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../art/skeleton';
import { Sculpt, draw, onBall, primDist } from './sculpt';
import type { Drawn, Ell, Hit, Prim } from './sculpt';
import { limbFrame, tailorFor } from './sculpt_classes';
import type { Who } from './sculpt_classes';

// ---------------------------------------------------------------------------------------------
// Her colours (look 10's own: dev/sculpt_templar.ts TEMPLAR_LOOKS[9])

const SKIN: Ramp = ['#42203a', '#7a4658', '#bc7c7c', '#e8b09c', '#ffdcc4'];
const SLATE: Ramp = ['#0c1020', '#182032', '#28344e', '#40506e', '#5e6e90'];
const BLACK_WOOL: Ramp = ['#0e0c18', '#1c1828', '#2e283e', '#463e58', '#625878'];
const LINEN: Ramp = ['#46444e', '#7a7884', '#b6b4bc', '#e4e2e6', '#fdfdfd'];
const STEEL: Ramp = ['#182030', '#2e3c56', '#566a8a', '#90a6c2', '#d6e6f6'];
const IRON: Ramp = ['#121018', '#24202e', '#3c3848', '#5a5468', '#827a92'];
const BRASS_DULL: Ramp = ['#24180e', '#443016', '#6c5228', '#94763c', '#b49858'];
const LEATHER: Ramp = ['#140a0a', '#2a1814', '#462a1e', '#664030', '#865a40'];
const ROPE: Ramp = ['#3a2e22', '#64523a', '#94805a', '#c0aa7c', '#ddc89a'];
const GLOW = { deep: '#0c6a80', mid: '#22d0e0', hot: '#b8fff8', white: '#ffffff' };
const CYAN_R: Ramp = ['#0c6a80', '#149cb0', '#22d0e0', '#7ef0f4', '#b8fff8'];

const sh = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, k))];

// ---------------------------------------------------------------------------------------------
// Her body and her stance

/**
 * HER BODY, HER OWN: a grown woman 55 picture pixels tall (the mage is 54.5), her head a third bigger than life as every hero's
 * is (HEAD_B), and every other length and girth set as a real woman's is, a stocky one's: shoulders sloping and no wider than
 * her hips; a long waist; her hip joints set wide in a broad pelvis, the thighs heavy; arms a little shorter than a man's for
 * her height, the forearms strong (she swings an iron censer), the wrists and ankles fine. Only the skeleton's way of being put
 * together is the heroes' shared one (art/skeleton.ts Build), so the game can move her as it moves them.
 */
export const MATRON_BODY: Build = (() => {
  const H = 55;
  const b = buildOf(H, HEAD_B);
  return {
    ...b,
    // (the legs: the hip joint at 0.52 of her height, the knee at 0.28, as a woman's are)
    ankle: 0.039 * H, shank: 0.242 * H, thigh: 0.239 * H,
    hipHalf: 0.058 * H, stance: 0.062 * H,
    // (the trunk: a long waist, the ribs under a full bust, the shoulders' joints 0.82 of her height)
    waist: 0.088 * H, ribs: 0.086 * H, chest: 0.122 * H,
    // (the shoulders: narrower than a man's, set lower off the root of her neck, so they slope down from it)
    shoulderHalf: 0.112 * H, shoulderDrop: 0.034 * H,
    neck: 0.074 * H,
    // (the arms: the upper arm and the forearm to the grip, a woman's)
    upperArm: 0.172 * H, foreArm: 0.178 * H,
    // (her girth: a broad back and a full bust; a matron's waist, thick but drawn in under the ribs; broad hips and seat)
    ribHalf: 0.086 * H, ribDeep: 0.07 * H,
    waistHalf: 0.07 * H, waistDeep: 0.06 * H,
    pelvisHalf: 0.1 * H, pelvisDeep: 0.068 * H,
    // (thick through the arm at the shoulder and the forearm, a fine wrist; heavy thighs, a fine ankle)
    armR: [0.037 * H, 0.033 * H, 0.025 * H],
    legR: [0.064 * H, 0.044 * H, 0.03 * H],
    pad: 1.1,
  };
})();
export const MATRON_BUILD = MATRON_BODY;

/** Her three takes: A at rest, the light in her open palm; B the light raised high; C the censer held up before her, ready. */
export type MatronTake = 'A' | 'B' | 'C' | 'WA' | 'WB';
/** The ward takes (his answers of 11 Dec 2026: elemental melee, the flail and the ward shield the focus): WA the ward of
 * light strapped on her left forearm as a real shield sits; WB the ward standing out from her outstretched open hand. */
const isWard = (t: MatronTake): boolean => t === 'WA' || t === 'WB';

/**
 * HER OWN STANCE: a matron standing her ground, settled and upright, turned only a little to the eye (as the heroes face, down
 * and to the right), her chest up and her chin level. HER WEIGHT ON HER RIGHT LEG: the pelvis over the right foot and tipped up
 * on that side, the shoulders tipped back the other way so she balances, the right knee near straight under her; the left leg
 * free, a little forward and turned out, its knee eased, its heel just lifted.
 *
 * Her hands, by take (each elbow told which way it points, as a real elbow bends: down, back and out, never up into her side):
 *   A: the right arm hanging easy at her side, the fist by her thigh with the chain wound round it and the censer hanging
 *      from it with its weight just off the floor; the left elbow by her waist, the forearm brought forward and out, the open
 *      hand at the height of her breast, palm up, the flame over it.
 *   B: the right as in A; the left raised high, the elbow out and bent, the open hand over her head, palm up, the flame
 *      over it.
 *   C: the right forearm brought up before her, the elbow at her side, the fist at the height of her waist holding the chain
 *      short, the censer hanging from it before her thigh, ready to swing; the left hand low by her hip, open, the flame
 *      over it.
 */
export function matronPose(take: MatronTake = 'A', B: Build = MATRON_BODY): Bones {
  const t = B.tall / 55;
  const legs: Partial<Bones> = {
    yaw: -12, twist: 4, bend: 1, faceTurn: -14, faceUp: 2, faceTilt: 3,
    pz: -0.6 * t, py: -1.0 * t, roll: -6, side: 8,
    rfx: -0.6 * t, rfy: -0.2 * t, rft: -14, rk: -8,
    lfx: 3.0 * t, lfy: 1.4 * t, lft: 26, lk: 22, lfp: 9, lfz: 0.4 * t,
  };
  let hands: Partial<Bones>;
  let elR: V3;
  let elL: V3;
  if (take === 'A') {
    hands = { rhIn: 0, rhx: 3.4 * t, rhy: -4.0 * t, rhz: -16.4 * t, lhIn: 0, lhx: 7.0 * t, lhy: 6.4 * t, lhz: -5.0 * t };
    elR = [-0.1, -0.6, -0.8];
    elL = [-0.1, 0.45, -0.9];
  } else if (take === 'B') {
    hands = { rhIn: 0, rhx: 3.4 * t, rhy: -4.0 * t, rhz: -16.4 * t, lhIn: 0, lhx: 1.0 * t, lhy: 8.0 * t, lhz: 12.0 * t };
    elR = [-0.1, -0.6, -0.8];
    elL = [-0.1, 1.0, -0.1];
  } else if (take === 'WA') {
    // (the flail: her right fist out at her side a little raised, the censer hanging on a long drop of chain clear of her
    // skirt; the ward: her left upper arm down by her side, the forearm brought across before her belly, the fist closed on
    // the ward's grip)
    hands = { rhIn: 0, rhx: 4.0 * t, rhy: -5.4 * t, rhz: -11.6 * t, lhIn: 0, lhx: 7.4 * t, lhy: -8.6 * t, lhz: -10.4 * t };
    elR = [-0.3, -0.5, -0.8];
    elL = [0.55, 0.5, -0.65];
  } else if (take === 'WB') {
    // (the flail as in WA; her left arm reached out before her at the height of her shoulder, the elbow eased, the open hand
    // turned up so the palm faces out, the ward standing out from it)
    hands = { rhIn: 0, rhx: 4.0 * t, rhy: -5.4 * t, rhz: -11.6 * t, lhIn: 0, lhx: 13.6 * t, lhy: 6.4 * t, lhz: -2.2 * t };
    elR = [-0.3, -0.5, -0.8];
    elL = [-0.2, 0.5, -0.85];
  } else {
    hands = { rhIn: 0, rhx: 8.4 * t, rhy: -0.4 * t, rhz: -9.6 * t, lhIn: 0, lhx: 2.8 * t, lhy: 5.2 * t, lhz: -14.2 * t };
    elR = [-0.2, -0.35, -0.92];
    elL = [0.15, 0.3, -0.95];
  }
  // (a crusader: her chin up)
  if (isWard(take)) legs.faceUp = 9;
  const q: Bones = { ...standing(B), ...legs, ...hands };
  const [cf, cl, cu] = solve(B, q as Posed).chest;
  const world = (v: V3): V3 => add(mul(cf, v[0]), add(mul(cl, v[1]), mul(cu, v[2])));
  return { ...q, re: elbowFor(B, q as Posed, false, world(elR)), le: elbowFor(B, q as Posed, true, world(elL)) };
}

/** The canvas she is painted on: the heroes' (dev/sculpt_veteran.ts VET_CANVAS), so she stands where they do. */
/** How far down her shin (knee 0, ankle 1) the skirt is carried on it: where its hem falls on the shin as she stands. */
export const SKIRT_ON_SHIN = 0.75;

export const MATRON_CANVAS = { w: 220, h: 196, ax: 110, ay: 160 };

/** The eye of the game's camera, as the figure is built (before it is truly turned). */
function eyeFor(turn: number): V3 {
  const e: V3 = norm([0.612, -0.612, 0.5]);
  const a = (-turn * Math.PI) / 180;
  return [e[0] * Math.cos(a) - e[1] * Math.sin(a), e[0] * Math.sin(a) + e[1] * Math.cos(a), e[2]];
}

type Cut = { n: V3; o: number };
const keepBelow = (n: V3, through: V3): Cut => ({ n, o: dot(n, through) });

/**
 * WHAT MOVES OVER HER BONES in her films (dev/matron_moves.ts): the censer's chain, the way it hangs from her fist (a unit way,
 * found by swinging it as a real weight on a chain); her skirt's hem and her veil's foot, where they lag behind her; the ward
 * of light turned (degrees) and pulsing (0 to 1), and its flare (0 to 1, her prayer); the holy smoke's way back through the
 * air, the newest first (each point where the coals were, risen since).
 */
export interface MatronMore {
  chain?: V3;
  hem?: V3;
  veil?: V3;
  wardTurn?: number;
  wardPulse?: number;
  flare?: number;
  smoke?: V3[];
  /** The censer turned on its chain (radians, about the chain; its spikes go round with it). */
  spin?: number;
  /** How far her skirt's two halves are drawn together into one bell as her legs go wide (0 to 1). */
  bell?: number;
}

export interface MatronFigure {
  sc: Sculpt;
  take: MatronTake;
  s: Skeleton;
  /** Her open palm (the light's foot), and the censer's coals. */
  palm: V3;
  coals: V3;
  /** The ward of light (WA, WB): its middle, the way its face looks out, its up, and its half width and half height. */
  ward?: { c: V3; n: V3; up: V3; hw: number; hh: number };
  more?: MatronMore;
  f: V3;
  l: V3;
  u: V3;
  /** The materials of her skin (bare arms), her hands and the wraps at her wrists (her cuffs). */
  mats?: { skin: number; hand: number; wrap: number; boot: number; habit: number; sleeve: number; veil: number; wimple: number; chain: number; censer: number };
}

/** THE CHAIN MATRON, sculpted in one of her takes; `turn`: truly turned, degrees to her left (90 from behind). */
export function sculptMatron(take: MatronTake = 'A', turn = 0, pose?: Bones, more?: MatronMore): MatronFigure {
  const B = MATRON_BODY;
  const q = (pose ?? matronPose(take, B)) as Posed;
  const s = solve(B, q);
  const sc = new Sculpt();
  sc.spin = turn;
  const [f, l, u] = s.upper;
  const [ribs, belly, pel] = trunkOf(B, s);
  const [rf, rl, ru] = ribs.r;
  const eye = eyeFor(turn);
  const far = (pt: V3): boolean => dot(sub(pt, s.pelvis), eye) < -2.2;
  const farPiece = (piece: string): boolean =>
    piece === 'armL' ? far(s.elbowL) : piece === 'armR' ? far(s.elbowR) : piece === 'legL' ? far(s.kneeL) : piece === 'legR' ? far(s.kneeR) : false;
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

  // ---- SKIN ----
  const skin = sc.mat({
    ramp: SKIN,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const dk = farPiece(h.prim.piece) ? 1 : 0;
      if (h.prim.piece === 'head' && tg !== 'neck') {
        const [fw, lf] = onHead(h.p);
        // (her face, turned from the light, lifted a tone so it reads, as the heroes' faces are)
        if (fw > 0.3) return sh(SKIN, Math.max(2, h.tone + 1) - (Math.abs(lf) > 0.62 ? 1 : 0));
        return null;
      }
      // (the forearm's muscle caught by the light: a lit ridge along its top)
      return dk ? sh(SKIN, h.tone - 1) : null;
    },
  });

  // HER TRUNK, a woman's, each part of it its own shape melted a little into the next: the ribs under a full bust, a long
  // thick waist, broad hips and seat. It is dressed over (habit, plate), and is laid down for that: the clothes are these same
  // solids again, a little bigger, so they lie on her shape.
  const trunk: Prim[] = [];
  const T0 = sc.prims.length;
  sc.ell(skin, 'torso', ribs.c, [mul(rf, ribs.h[0] * 0.94), mul(rl, ribs.h[1] * 0.94), mul(ru, ribs.h[2] * 1.0)], 2.2, { tag: 'ribs' });
  // (the top of the ribs, under the collarbones: not so wide as a man's)
  sc.ell(skin, 'torso', add(ribs.c, mul(ru, ribs.h[2] * 0.4)), [mul(rf, ribs.h[0] * 0.84), mul(rl, ribs.h[1] * 1.0), mul(ru, ribs.h[2] * 0.52)], 2.2, { tag: 'ribs' });
  sc.ell(skin, 'torso', add(belly.c, mul(belly.r[0], 0.3)), [mul(belly.r[0], belly.h[0] * 1.0), mul(belly.r[1], belly.h[1] * 0.96), mul(belly.r[2], belly.h[2] * 1.05)], 2.4, { tag: 'belly' });
  // (her bust: full, low on the ribs)
  for (const side of [1, -1]) {
    const bc = add(ribs.c, add(mul(rf, ribs.h[0] * 0.58), add(mul(rl, side * ribs.h[1] * 0.4), mul(ru, -ribs.h[2] * 0.02))));
    sc.ell(skin, 'torso', bc, [mul(rf, 2.5), mul(rl, 2.9), mul(ru, 2.7)], 1.8, { tag: 'bust' });
  }
  // (the hips: broader than the waist, the seat round behind)
  sc.ell(skin, 'hips', add(pel.c, mul(pel.r[2], -0.4)), [mul(pel.r[0], pel.h[0] * 1.02), mul(pel.r[1], pel.h[1] * 1.08), mul(pel.r[2], pel.h[2] * 1.0)], 2.4, { tag: 'pelvis' });
  trunk.push(...sc.prims.slice(T0));
  // THE SLOPE FROM HER NECK TO EACH SHOULDER (the trapezius): the shoulders sit BELOW the neck's root and run down to it
  const yoke = sc.ell(skin, 'torso', add(s.neck, add(mul(u, -2.6), mul(f, -0.6))), [mul(f, ribs.h[0] * 0.68), mul(l, B.shoulderHalf * 0.78), mul(u, 2.5)], 2.2, { tag: 'yoke' });
  trunk.push(yoke);
  const traps: Prim[] = [];
  for (const side of [1, -1]) {
    const shd = side > 0 ? s.shoulderL : s.shoulderR;
    traps.push(sc.cone(skin, 'torso', add(s.neck, add(mul(u, -1.0), mul(f, -0.7))), add(shd, add(mul(u, 0.7), mul(f, -0.4))), 1.9, 1.4, 1.8, { tag: 'trap', cuts: [keepBelow(u, add(s.neck, mul(u, -1.3)))] }));
  }
  // HER NECK: a woman's, strong; seen between the wimple's chin and her collar
  sc.cone(skin, 'head', add(s.neck, mul(u, -1.4)), s.skull, 1.7, 1.6, 1.4, { tag: 'neck' });

  // HER ARMS, a strong woman's: a round shoulder (the deltoid) under the slope of the trapezius, the upper arm full and smooth
  // (no peaked muscle), an elbow, the forearm thick with work below the elbow and drawn in to a fine wrist
  const [aS, aE, aW] = B.armR;
  const armSolids: { side: 'L' | 'R'; delt: Prim; upper: Prim; back: Prim }[] = [];
  for (const side of ['L', 'R'] as const) {
    const shd = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const piece = `arm${side}`;
    const out = mul(l, side === 'L' ? 1 : -1);
    const ud = norm(sub(el, shd));
    const uo = norm(sub(out, mul(ud, dot(out, ud))), f);
    const ufr0 = norm(sub(f, mul(ud, dot(f, ud))), u);
    const ufr = norm(sub(ufr0, mul(uo, dot(ufr0, uo))), norm(cross(ud, uo)));
    // (the shoulder's round: out from the joint along the upper arm's own outside, so it turns as the arm is raised)
    const delt = sc.ell(skin, piece, add(shd, add(mul(ud, 1.2), mul(uo, 0.5))), [mul(ud, 2.6), mul(uo, aS * 1.05), mul(ufr, aS * 1.1)], 1.4, { tag: 'delt' });
    const upper = sc.cone(skin, piece, shd, el, aS, aE, 1.4, { tag: 'upper' });
    // (the back of the upper arm, full)
    const back = sc.ell(skin, piece, add(lerp3(shd, el, 0.45), mul(ufr, -0.5)), [mul(ud, 3.0), mul(uo, aS * 0.9), mul(ufr, aS * 0.9)], 1.2, { tag: 'upperBack' });
    armSolids.push({ side, delt, upper, back });
    const wrist = lerp3(el, ha, 0.82);
    sc.cone(skin, piece, add(el, mul(ud, -0.3)), wrist, aE * 1.05, aW, 1.2, { tag: 'fore' });
    const fd = norm(sub(ha, el));
    const fo = norm(sub(out, mul(fd, dot(out, fd))), f);
    sc.ell(skin, piece, add(lerp3(el, ha, 0.28), mul(fo, 0.35)), [mul(fd, 2.7), mul(fo, aE * 1.08), mul(norm(cross(fd, fo)), aE * 1.0)], 1.0, { tag: 'foreBulge' });
  }

  // HER HEAD: a strong face, a firm jaw (not a man's block), high cheekbones, a straight nose
  sc.ell(skin, 'head', at(-0.08, 0, 0.04), [mul(hf, R[0] * 0.88), mul(hl, R[1] * 0.9), mul(hu, R[2] * 0.82)], 1.2, { tag: 'skull' });
  sc.ell(skin, 'head', at(0.28, 0, -0.42), [mul(hf, R[0] * 0.62), mul(hl, R[1] * 0.64), mul(hu, R[2] * 0.44)], 1.4, { tag: 'jaw' });
  for (const side of [1, -1]) sc.ell(skin, 'head', at(0.62, side * 0.48, -0.06), [mul(hf, 0.9), mul(hl, 1.0), mul(hu, 0.8)], 0.8, { tag: 'cheek' });
  sc.ell(skin, 'head', at(0.68, 0, 0.24), [mul(hf, R[0] * 0.3), mul(hl, R[1] * 0.74), mul(hu, R[2] * 0.16)], 0.8, { tag: 'brow' });
  sc.cone(skin, 'head', at(0.86, 0, 0.1), at(1.0, 0, -0.16), 0.5, 0.62, 0.6, { tag: 'nose' });
  // (her eyes dark, one pixel each; her brows a line of brown over them: at this size a socket and a brow drawn dark ran
  // together into a black bar across her face)
  for (const side of [1, -1]) {
    sc.mark(at(0.87, side * 0.35, 0.05), '#140a18');
    sc.mark(at(0.9, side * 0.4, 0.28), '#5a3a3a', 1, 1, 0, 0, 0.6);
  }
  // (her mouth: set firm, a touch of colour in it)
  sc.mark(at(0.96, 0, -0.5), '#8a4652', 2, 1, -1);

  // ---- THE HABIT: slate wool, on her shoulders and arms (its sleeves rolled up over the elbow), and from her hips down over
  // her legs in folds ----
  const HB = SLATE;
  const habitPaint = (h: Hit): string | null => {
      const tg = h.prim.tag ?? '';
      const dk = farPiece(h.prim.piece) ? 1 : 0;
      if (tg === 'hem' || tg === 'roll') return sh(HB, h.tone - 1 + (tg === 'roll' && h.tone >= 3 ? 1 : 0) - dk);
      if (tg === 'between') return sh(HB, Math.min(1, h.tone));
      // (wool: a darker thread here and there)
      if ((h.x * 3 + h.y * 5) % 23 === 0) return sh(HB, h.tone - 1);
      if (dk) return sh(HB, h.tone);
      // (slate wool reads as black on the dungeon floor in its own tones: lifted one, as the heroes' dark cloth is, its
      // creases left dark so the folds and the knee read)
      return sh(HB, h.tone >= 1 ? h.tone + 1 : h.tone);
  };
  const habit = sc.mat({ ramp: HB, paint: habitPaint });
  // (her sleeves the same cloth, but a stuff of their own: so each arm is inked off from her body where it hangs beside it,
  // and the seam at her shoulder is drawn, as a sleeve is sewn on)
  // (and a tone lighter than her back, so from behind the near arm reads as an arm in its sleeve lying against her side, not
  // a forearm grown out of one dark column; its rolled end a pale cuff round the forearm where the bare arm begins (the
  // dispatcher's look from behind, 18 Dec 2026))
  const sleeveM = sc.mat({
    ramp: HB,
    // (one garment with the same tones on both arms and from either side: the lit slate of her sleeves from in front, so
    // that from behind too, at the game's own size, each sleeve stands off the robe behind it (18 Dec 2026))
    paint: (h) => {
      if (Math.abs(turn) >= 45) return sh(HB, h.tone >= 2 ? 4 : 3);
      // (from in front, as it was)
      const tg = h.prim.tag ?? '';
      const dk = farPiece(h.prim.piece) ? 1 : 0;
      if (tg === 'roll') return sh(HB, 4 - dk);
      // (the sleeve's end: the last of it above the elbow a pale band, the cuff the bare forearm comes out of)
      const sel = h.prim.piece === 'armL' ? s.elbowL : h.prim.piece === 'armR' ? s.elbowR : null;
      const ssh = h.prim.piece === 'armL' ? s.shoulderL : s.shoulderR;
      if (sel && dot(sub(h.p, sel), norm(sub(sel, ssh))) > -2.9) return sh(HB, 4 - dk);
      return sh(HB, Math.min(3, h.tone >= 1 ? h.tone + 2 : h.tone + 1) - dk);
    },
  });
  const PAD = 0.7;
  const padded = (pr: Prim, mat: number, pad: number, cuts: Cut[], tag: string, piece?: string): void => {
    if (pr.k === 'ell') {
      const ax = pr.axes.map((a) => mul(a, (len(a) + pad) / Math.max(1e-6, len(a)))) as unknown as readonly [V3, V3, V3];
      sc.ell(mat, piece ?? pr.piece, pr.c, ax, Math.max(1.4, pr.blend), { cuts, tag });
    } else if (pr.k === 'cone') {
      sc.cone(mat, piece ?? pr.piece, pr.a, pr.b, pr.ra + pad, pr.rb + pad, Math.max(1.4, pr.blend), { cuts, tag });
    }
  };
  // over her trunk and the slope of her shoulders
  // (its neckline close round the root of her neck, under the wimple: the neck itself is never cloth)
  const habitNeck = keepBelow(u, add(s.neck, mul(u, -0.8)));
  for (const pr of trunk) padded(pr, habit, PAD, [habitNeck], 'habit');
  for (const pr of traps) padded(pr, habit, 0.65, [habitNeck], 'habit');
  // the sleeves: over the deltoid and the upper arm, rolled up in a thick roll just above the elbow, her forearm bare
  for (const a of armSolids) {
    const el = a.side === 'L' ? s.elbowL : s.elbowR;
    const shd = a.side === 'L' ? s.shoulderL : s.shoulderR;
    const ud = norm(sub(el, shd));
    const piece = `arm${a.side}`;
    const sleeveCut = [keepBelow(ud, add(el, mul(ud, -1.2)))];
    for (const pr of [a.delt, a.upper, a.back]) padded(pr, sleeveM, 0.45, pr === a.delt ? [] : sleeveCut, 'sleeve', piece);
    // (the roll: a fat ring of the cloth round the arm, a little above the elbow)
    const rc = add(el, mul(ud, -1.6));
    const [, o1, o2] = limbFrame(shd, el, mul(l, a.side === 'L' ? 1 : -1));
    sc.ell(sleeveM, piece, rc, [mul(ud, 1.0), mul(o1, 2.75), mul(o2, 2.75)], 0.5, { tag: 'roll' });
  }
  // THE SKIRT: from her hips over each leg (each its own piece, so the forward knee is drawn over the other leg), wide at the
  // seat, falling from the knee to the hem in folds; between her legs the cloth hangs back in a valley; hitched up to show
  // her boots from mid-shin
  const hemZ = 6.2;
  const hemCut: Cut = { n: [0, 0, -1], o: -hemZ };
  const [lH, lK] = B.legR;
  sc.ell(habit, 'hips', add(pel.c, mul(pel.r[2], -0.6)), [mul(pel.r[0], pel.h[0] + 1.2), mul(pel.r[1], pel.h[1] * 1.08 + 0.9), mul(pel.r[2], pel.h[2] + 1.0)], 2.0, { tag: 'seat' });
  const legInfo: { side: 'L' | 'R'; knee: V3; hemC: V3; kneeFront: V3 }[] = [];
  // (where the hem's middle would hang: under her hips, between her feet)
  const hemMid: V3 = [(s.ankleL[0] + s.ankleR[0]) * 0.5 * 0.5 + s.pelvis[0] * 0.5, (s.ankleL[1] + s.ankleR[1]) * 0.5 * 0.5 + s.pelvis[1] * 0.5, hemZ - 1.0];
  const bell = more?.bell ?? 0;
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const piece = `leg${side}`;
    const sideW = side === 'L' ? 1 : -1;
    // (the thigh in cloth, broad at the hip)
    sc.cone(habit, piece, add(hip, add(mul(s.hips[2], 1.0), mul(s.hips[1], sideW * 0.6))), knee, lH + 0.9, lK + 1.1, 1.6, { tag: 'thigh', cuts: [hemCut] });
    // (from the knee the cloth falls to the hem, plumb, wider as it goes; its foot over the ankle and a little behind it)
    const shinD = norm(sub(ankle, knee));
    const hemAt = add(knee, mul(shinD, (knee[2] - hemZ) / Math.max(0.3, -shinD[2])));
    const hl0 = more?.hem ?? [0, 0, 0];
    const hemC0: V3 = [hemAt[0] * 0.6 + knee[0] * 0.4 - 0.3 + hl0[0], hemAt[1] * 0.75 + knee[1] * 0.25 + hl0[1], hemZ - 1.0];
    const hemC: V3 = [hemC0[0] + (hemMid[0] + hl0[0] - hemC0[0]) * bell * 0.55, hemC0[1] + (hemMid[1] + hl0[1] - hemC0[1]) * bell * 0.3, hemZ - 1.0];
    sc.cone(habit, piece, knee, hemC, lK + 1.1, lK + 2.5, 1.4, { tag: 'shin', cuts: [hemCut] });
    // (and the cloth carried on the shin itself, from the knee to as low as the hem falls on it when she stands: so where the
    // leg swings out of the plumb fall of the skirt, forward in a stride or kicked up behind in a run, the cloth goes with it
    // and lifts off the boot, and the boot shows only below it, never through it (his word on her films, 18 Dec 2026:
    // “Boots clipping through the skirt”))
    sc.cone(habit, piece, knee, lerp3(knee, ankle, SKIRT_ON_SHIN), lK + 1.1, lK + 1.4, 1.4, { tag: 'shin', cuts: [hemCut] });
    const [, kf] = limbFrame(knee, hemC, f);
    legInfo.push({ side, knee, hemC, kneeFront: add(knee, mul(kf, lK + 1.3)) });
  }
  // (behind and between the legs: the back of the skirt hanging from the seat to the hem, so from behind she is in a skirt,
  // not two trouser legs; its front a valley of shadow between her knees)
  {
    const mid = lerp3(legInfo[0].hemC, legInfo[1].hemC, 0.5);
    const back = add(pel.c, mul(s.hips[0], -pel.h[0] * 0.55));
    sc.cone(habit, 'skirtBack', back, add(mid, mul(s.hips[0], -1.6)), pel.h[1] * 0.75, lK + 2.6, 2.0, { tag: 'skirt', cuts: [hemCut] });
    const crotch = add(pel.c, add(mul(s.hips[2], -pel.h[2] * 0.8), mul(s.hips[0], 0.3)));
    sc.cone(habit, 'skirtBack', crotch, add(mid, mul(s.hips[0], 0.2)), 2.0, 3.2, 1.4, { tag: 'between', cuts: [hemCut] });
  }
  // (in a long stride the skirt is stretched across between the legs, a panel of cloth from the forward leg to the back one,
  // not two trouser legs (18 Dec 2026, the second check's note on her run): only when the knees are far apart, front to
  // back, so a stance is left as it was)
  {
    const fwd = norm([s.hips[0][0], s.hips[0][1], 0]);
    const sep = Math.abs(dot(sub(s.kneeL, s.kneeR), fwd));
    const w = Math.max(0, Math.min(1, (sep - 6) / 4));
    if (w > 0) {
      const a = lerp3(legInfo[0].knee, legInfo[0].hemC, 0.45);
      const b = lerp3(legInfo[1].knee, legInfo[1].hemC, 0.45);
      sc.cone(habit, 'skirtBack', a, b, lK + 0.6 + w * 0.9, lK + 0.6 + w * 0.9, 1.6, { tag: 'skirt', cuts: [hemCut] });
    }
  }
  // FOLDS: from the forward knee down to the hem, two ridges of the cloth; and one down the weight leg from the hip
  for (const li of legInfo) {
    const piece = `leg${li.side}`;
    const [, o1, o2] = limbFrame(li.knee, li.hemC, f);
    for (const k of li.side === 'L' ? [-0.7, 0.9] : [0.8]) {
      const a = add(li.knee, add(mul(o1, (lK + 0.9) * 0.9), mul(o2, k * 1.4)));
      const b = add(li.hemC, add(mul(o1, (lK + 2.6) * 0.92), mul(o2, k * 2.3)));
      sc.cone(habit, piece, a, b, 0.45, 0.85, 1.0, { tag: 'fold', cuts: [hemCut] });
    }
  }
  // a hem, turned up, round each leg's foot of the skirt
  for (const li of legInfo) {
    sc.cone(habit, `leg${li.side}`, add(li.hemC, [0, 0, 0.2]), add(li.hemC, [0, 0, 1.3]), lK + 2.8, lK + 2.7, 0.6, { tag: 'hem', cuts: [hemCut] });
  }

  // ---- BOOTS: stout leather to mid-shin, laced ----
  const tl = tailorFor(sc, { s, B, view: 'front', spin: turn } as Who, 1.0);
  const bootM = tl.bootMat(LEATHER, ROPE);
  tl.boots(bootM, true, ROPE);

  // ---- THE APRON OF PLATE: a breastplate shaped on her body (each solid of her trunk again, bigger: her bust, her waist),
  // its neckline low enough that the slope of her shoulders shows above it in the habit's cloth; tassets hanging over the
  // front of her thighs from its foot ----
  const M = STEEL;
  const metal = sc.mat({
    ramp: M,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const dk = far(h.p) ? 1 : 0;
      if (tg === 'plate') {
        const [a, b, c] = onChest(h.p);
        // THE CROSS on her breast, the friend's cyan
        if (c > ribs.h[0] * 0.35) {
          const by = b + ribs.h[2] * 0.25;
          const ax = Math.abs(a);
          if (ax < 0.55 && by > -5.0 && by < 3.0) return ax < 0.3 && by > -3.6 && by < 2.2 ? GLOW.hot : GLOW.mid;
          if (Math.abs(by - 0.9) < 0.55 && ax < 2.7) return Math.abs(by - 0.9) < 0.3 && ax < 1.7 ? GLOW.hot : GLOW.mid;
        }
        // (steel on her front lifted a tone, as a face is: she faces from the light, and the steel must still shine)
        if (c > 0 && !dk) return sh(M, Math.max(2, h.tone + 1));
      }
      if (tg === 'tasset') {
        // (each lame's foot a dark line where it laps over the next; its face the steel as the light has it)
        const pr = h.prim as { a: V3; b: V3 };
        const ax = sub(pr.b, pr.a);
        const k = dot(sub(h.p, pr.a), ax) / dot(ax, ax);
        if (k > 0.8) return sh(M, h.tone - 1 - dk);
        return sh(M, Math.max(1, h.tone + (h.tone >= 2 ? 1 : 0) - dk));
      }
      if (tg === 'rim') return sh(BRASS_DULL, h.tone - dk);
      return dk ? sh(M, h.tone - 1) : null;
    },
  });
  {
    const neckCut = keepBelow(u, add(s.neck, mul(u, -3.6)));
    const waistCut = keepBelow(mul(belly.r[2], -1), add(belly.c, mul(belly.r[2], -belly.h[2] * 0.62)));
    // (the arms' holes: the plate kept in from the shoulders)
    const armCuts = [1, -1].map((side) => keepBelow(mul(l, side), add(s.neck, mul(l, side * B.shoulderHalf * 0.62))));
    const cuts = [neckCut, waistCut, ...armCuts];
    for (const pr of trunk) if (pr.piece === 'torso') padded(pr, metal, 1.35, cuts, 'plate');
    // (its rolled edge round the neck, dull brass)
    const rimC = add(s.neck, mul(u, -3.9));
    sc.cone(metal, 'torso', add(rimC, add(mul(l, 3.6), mul(f, 1.2))), add(rimC, add(mul(f, ribs.h[0] * 0.75 + 1.6), mul(u, -0.4))), 0.5, 0.5, 0.5, { tag: 'rim' });
    sc.cone(metal, 'torso', add(rimC, add(mul(l, -3.6), mul(f, 1.2))), add(rimC, add(mul(f, ribs.h[0] * 0.75 + 1.6), mul(u, -0.4))), 0.5, 0.5, 0.5, { tag: 'rim' });
  }
  // THE BELT: leather at her waist, over the plate's foot
  const beltM = sc.mat({ ramp: LEATHER, paint: (h) => (h.prim.tag === 'buckle' ? sh(BRASS_DULL, h.tone) : far(h.p) ? sh(LEATHER, h.tone - 1) : null) });
  {
    const bc = add(belly.c, mul(belly.r[2], -belly.h[2] * 0.62));
    sc.ell(beltM, 'hips', add(bc, mul(belly.r[0], 0.3)), [mul(belly.r[0], belly.h[0] + 2.0), mul(belly.r[1], belly.h[1] * 0.96 + 1.9), mul(belly.r[2], 0.9)], 0.3, { tag: 'belt' });
    sc.box(beltM, 'hips', add(bc, mul(belly.r[0], belly.h[0] + 2.2)), [mul(belly.r[0], 0.5), mul(belly.r[1], 1.0), mul(belly.r[2], 0.9)], 0.3, 0.2, { tag: 'buckle' });
  }
  // TASSETS: a plate over the front of each thigh, from the belt, in two lames lapped one over the next: each a shell of the
  // thigh's own round (so it curves over it and goes with the leg), only its front half
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const td = norm(sub(knee, hip));
    const [, tf] = limbFrame(hip, knee, f);
    const top = add(hip, add(mul(s.hips[2], 1.0), mul(s.hips[1], (side === 'L' ? 1 : -1) * 0.6)));
    const r0 = lH + 0.9 + 0.5;
    for (let i = 0; i < 2; i++) {
      const k0 = -0.06 + i * 0.22;
      const k1 = k0 + 0.27;
      const a0 = lerp3(top, knee, k0);
      const a1 = lerp3(top, knee, k1);
      const cuts = [keepBelow(mul(tf, -1), add(lerp3(a0, a1, 0.5), mul(tf, r0 * 0.42))), keepBelow(mul(td, -1), a0), keepBelow(td, a1)];
      sc.cone(metal, `leg${side}`, lerp3(top, knee, k0 - 0.1), lerp3(top, knee, k1 + 0.1), r0 + 0.35 - i * 0.25, r0 + 0.25 - i * 0.25, 0.2, { tag: 'tasset', cuts });
    }
  }

  // ---- THE WIMPLE: white linen round her face, under her chin and close round her throat (her neck seen in it), a small
  // collar on the top of her breastplate; not pleated, and grey in her own shadow under her chin (never a beard) ----
  const wimple = sc.mat({
    ramp: LINEN,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      if (tg === 'band') return sh(LINEN, Math.max(2, h.tone));
      if (tg === 'chin' || tg === 'throat' || tg === 'collar') return sh(LINEN, Math.max(2, h.tone));
      return null;
    },
  });
  sc.ell(wimple, 'head', at(-0.08, 0, 0.04), [mul(hf, R[0] * 0.94 + 0.35), mul(hl, R[1] * 0.96 + 0.4), mul(hu, R[2] * 0.88 + 0.4)], 1.0, { tag: 'coif' });
  sc.ell(wimple, 'head', at(-0.1, 0, -0.78), [mul(hf, R[0] * 0.6 + 0.2), mul(hl, R[1] * 0.82 + 0.3), mul(hu, R[2] * 0.34 + 0.3)], 1.2, { tag: 'chin' });
  sc.ell(wimple, 'head', at(1.12, 0, -0.18), [mul(hf, R[0] * 0.72), mul(hl, R[1] * 0.78), mul(hu, R[2] * 0.8)], 0.4, { carve: true });
  sc.cone(wimple, 'head', at(0.66, 0.66, 0.52), at(0.66, -0.66, 0.52), 0.65, 0.65, 0.5, { tag: 'band' });
  // (round her throat, close: narrower than her head, so a neck is seen between her head and her shoulders)
  sc.cone(wimple, 'head', at(-0.15, 0, -0.9), add(s.neck, mul(u, -2.6)), 2.4, 3.0, 1.0, { tag: 'throat' });
  // (and round the back of her neck, under the veil: no bare nape between the coif and the habit)
  sc.cone(wimple, 'head', at(-0.55, 0, -0.45), add(s.neck, add(mul(u, -1.2), mul(f, -0.6))), 2.5, 2.8, 1.0, { tag: 'throat' });
  // (the collar: a short round of linen on the plate's neck, not over her shoulders)
  sc.ell(wimple, 'torso', add(s.neck, add(mul(u, -2.2), mul(f, 0.5))), [mul(f, ribs.h[0] * 0.62 + 0.8), mul(l, B.shoulderHalf * 0.44), mul(u, 1.6)], 0.8, { tag: 'collar', cuts: [keepBelow(mul(u, -1), add(s.neck, mul(u, -3.6)))] });

  // ---- THE VEIL: black wool over her crown, back from the brow band, falling flat behind her head to her shoulder blades ----
  const veil = sc.mat({
    ramp: BLACK_WOOL,
    paint: (h) => {
      if (h.prim.tag === 'veilHang') {
        const v = sub(h.p, s.head);
        if (Math.floor((dot(v, hl) + 20) * 0.8) % 3 === 0) return sh(BLACK_WOOL, h.tone);
      }
      // (her shoulders under it: where the veil lies over the top of a shoulder it is lifted a tone, so from behind each
      // shoulder rounds out under the cloth and her back is a woman's back, not a pillar)
      for (const sd of [s.shoulderL, s.shoulderR]) {
        const v = sub(h.p, sd);
        if (Math.abs(dot(v, l)) < 3.0 && dot(v, u) > -3.5 && dot(v, u) < 2.5) return sh(BLACK_WOOL, Math.max(3, h.tone + 2));
      }
      // (lifted a tone, as her habit is, so its folds read on the dark)
      return sh(BLACK_WOOL, h.tone >= 1 ? h.tone + 1 : h.tone);
    },
  });
  sc.ell(veil, 'veil', at(-0.1, 0, 0.1), [mul(hf, R[0] * 1.0 + 0.6), mul(hl, R[1] * 1.02 + 0.6), mul(hu, R[2] * 0.94 + 0.6)], 0.8, { tag: 'veilTop', cuts: [{ n: hf, o: dot(hf, at(0.12, 0, 0)) }] });
  {
    // (it falls from the back of her head down the MIDDLE of her back, narrower than her shoulders so their line shows either
    // side of it, close against her back, to below her shoulder blades: three soft folds, the middle one longest)
    const nape = at(-0.9, 0, -0.15);
    const blade = add(s.neck, add(mul(f, -(ribs.h[0] * 0.8 + 1.4)), mul(u, -3.4)));
    const low = add(add(ribs.c, add(mul(rf, -(ribs.h[0] + PAD + 0.9)), mul(ru, -ribs.h[2] * 0.55))), more?.veil ?? [0, 0, 0]);
    for (const k of [-1, 0, 1]) {
      const o0 = mul(rl, k * 1.2);
      const o1 = mul(rl, k * 1.7);
      const o2 = add(mul(rl, k * 2.1), mul(ru, Math.abs(k) * 1.6));
      const r = k === 0 ? 1.35 : 1.15;
      sc.cone(veil, 'veil', add(nape, o0), add(blade, o1), r * 0.95, r, 1.0, { tag: 'veilFold' });
      sc.cone(veil, 'veil', add(blade, o1), add(low, o2), r, r * 0.8, 1.0, { tag: 'veilFold' });
    }
    // (its sides past her ears)
    for (const side of [1, -1]) sc.cone(veil, 'veil', at(-0.35, side * 0.96, 0.15), at(-0.75, side * 0.98, -0.75), 0.75, 0.9, 1.0, { tag: 'veilHang' });
  }

  // ---- HER HANDS: bare, a leather wrap round each wrist ----
  // (the marks are this fist's own, measured from where it is; a copy of it drawn elsewhere (a close-up) is left unmarked)
  const fistPrims = new Set<Prim>();
  const openFingers = new Map<Prim, number>();
  // (the first joint of each finger of the fist, under the knuckles: the dark band of the curled fingers)
  const fingerBand = new Set<Prim>();
  const openThumb = new Set<Prim>();
  const handM = sc.mat({
    ramp: SKIN,
    // (a fist is all creases: at a hero's size they are left light, so the hand reads as a hand, not a dark knot (18 Dec 2026))
    crease: 0.1,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const dk = farPiece(h.prim.piece) ? 1 : 0;
      // (the fist at a hero's size, as the ruling on hands asks: a lit row of knuckles, the dark band of the curled fingers
      // under it, the thumb a lit mark of its own, the back of the hand between)
      if (fistPrims.has(h.prim)) {
        if (tg === 'knuckle') return sh(SKIN, h.tone >= 1 ? 4 : 3);
        if (tg === 'fingers') return fingerBand.has(h.prim) ? sh(SKIN, Math.min(1, h.tone)) : sh(SKIN, Math.max(2, Math.min(3, h.tone + 1)));
        if (tg === 'thumb') return sh(SKIN, 4);
        return sh(SKIN, Math.max(2, Math.min(3, h.tone)));
      }
      // (the open hand: the fingers told apart, lit and shadowed in turn, the thumb lit apart from them)
      if (h.prim.piece === 'armL' && openFingers.has(h.prim)) return sh(SKIN, (openFingers.get(h.prim) ?? 0) % 2 === 0 ? 4 : 2);
      if (h.prim.piece === 'armL' && tg === 'thumb' && openThumb.has(h.prim)) return sh(SKIN, 4);
      // (the open hand's fingers, the same)
      if (h.prim.piece === 'armL' && tg === 'finger' && h.tone <= 1) return sh(SKIN, 0);
      if (tg === 'knuckle' && h.tone >= 3) return sh(SKIN, 4);
      // (the open palm and the fingers over it lit from the flame above: their tops a pale cyan-white)
      if (h.prim.piece === 'armL' && (tg === 'palm' || tg === 'finger' || tg === 'thumb') && h.n[2] > 0.6 && h.tone >= 3) return '#d4f2ec';
      return dk ? sh(SKIN, h.tone - 1) : null;
    },
  });
  const wrapM = sc.mat({ ramp: LEATHER, paint: (h) => (farPiece(h.prim.piece) ? sh(LEATHER, h.tone - 1) : null) });
  // THE RIGHT FIST, round the chain (his rulebook's Movement rule 10, real fists and wrists): the palm behind the chain, the
  // fingers curled round it, the thumb over them, the chain seen passing through the fist from the thumb's side to the
  // little finger's. A woman's hand, as big as the heroes' hands are for their heads.
  const F = 0.92;
  const rEl = s.elbowR;
  const rHa = s.handR;
  const rd = norm(sub(rHa, rEl));
  // (the palm turned in toward her middle; the thumb's side of the fist then forward when the arm hangs, up when it is raised
  // before her)
  const rinw = norm(sub(l, mul(rd, dot(l, rd))), u);
  const rtop = norm(cross(rd, rinw));
  // (18 Dec 2026, his “Check everything against the art and animation rules”: at the game's size this fist was a few pink
  // pixels, a lump; it is made as big as the heroes' fists are (the Brawler's, beside her), FH, and its fingers marked off
  // one from the next. The chain still leaves it where it did (F), so her swing is as it was)
  const FH = 1.3;
  // (the wrist narrower than the hand, and the leather wrap round it seen: the hand's own start, as the ruling on hands asks)
  sc.cone(handM, 'armR', lerp3(rEl, rHa, 0.8), add(rHa, mul(rd, 0.6 * FH)), 1.4, 1.8 * F, 0.9, { tag: 'wrist' });
  sc.cone(wrapM, 'armR', lerp3(rEl, rHa, 0.86), add(rHa, mul(rd, 0.25)), 1.75, 1.85, 0.2, { tag: 'wrap' });
  // (the back of the hand and the palm, a block to the knuckles; then four fingers, each its own, folded at the knuckle into
  // the palm and at its middle joint back up it, round the chain; a crisp join between them, so they are counted)
  const onFist = (d: number, w: number, t: number): V3 => add(rHa, add(mul(rd, d * FH), add(mul(rinw, w * FH), mul(rtop, t * FH))));
  sc.box(handM, 'armR', onFist(1.35, 0.1, -0.05), [mul(rd, 1.6 * FH), mul(rtop, 2.15 * FH), mul(rinw, 1.55 * FH)], 0.9 * FH, 1.0, { tag: 'fist' });
  for (let i = 0; i < 4; i++) {
    const k = 1.55 - i * 1.07;
    const r = (i === 3 ? 0.46 : 0.55) * FH;
    sc.ell(handM, 'armR', onFist(2.95, -0.45, k), [mul(rd, 0.62 * FH), mul(rtop, 0.5 * FH), mul(rinw, 0.7 * FH)], 0.15, { tag: 'knuckle' });
    fingerBand.add(sc.cone(handM, 'armR', onFist(3.05, -0.3, k), onFist(3.25, 0.95, k * 0.97), r, r * 0.95, 0.35, { tag: 'fingers' }));
    sc.cone(handM, 'armR', onFist(3.25, 0.95, k * 0.97), onFist(2.35, 1.5, k * 0.94), r * 0.95, r * 0.85, 0.35, { tag: 'fingers' });
  }
  // (the thumb a part of its own, 'armRthumb', so the style's seam rings it where it lies over the fist: a mark of its own)
  sc.cone(handM, 'armRthumb', add(rHa, add(mul(rd, 0.9 * FH), add(mul(rtop, 2.0 * FH), mul(rinw, 0.5 * FH)))), add(rHa, add(mul(rd, 2.6 * FH), add(mul(rtop, 1.3 * FH), mul(rinw, 1.5 * FH)))), 0.85 * FH, 0.75 * FH, 0.5, { tag: 'thumb' });
  for (const p of sc.prims) if ((p.piece === 'armR' || p.piece === 'armRthumb') && ['fist', 'fingers', 'knuckle', 'thumb'].includes(p.tag ?? '')) fistPrims.add(p);
  const fistC = add(rHa, mul(rd, 1.5 * F));
  // (where the chain runs through the grip: inside the curled fingers, along the fist from the thumb's side to the little
  // finger's)
  const gripC = add(rHa, add(mul(rd, 2.1 * F), mul(rinw, 0.9 * F)));

  // THE LEFT HAND, open, palm up, the flame over it: the palm, four fingers a little curled, the thumb out to the side. The
  // wrist bends it level whichever way the forearm comes up to it (within what a wrist can do)
  const lEl = s.elbowL;
  const lHa = s.handL;
  const ld0 = norm(sub(lHa, lEl));
  const lev: V3 = [ld0[0], ld0[1], 0];
  // (raised over her head the forearm stands up and the hand is bent back on it, its fingers out to her side; low by her hip
  // the hand is turned up from the hanging forearm, its fingers forward)
  let palm: V3;
  let ward: MatronFigure['ward'];
  if (take === 'WA') {
    // THE LEFT FIST, closed on the ward's grip, its knuckles up and out, the thumb over the fingers; the ward of light strapped
    // flat along the forearm before it, as a real shield sits (the forearm across the back of it)
    const fa = ld0;
    const lout0 = norm(cross(fa, u));
    const lout = dot(lout0, f) > 0 ? lout0 : mul(lout0, -1);
    const ltop = norm(cross(lout, fa));
    const G = 0.92;
    sc.cone(handM, 'armL', lerp3(lEl, lHa, 0.8), add(lHa, mul(fa, 0.6 * G)), 1.4, 1.8 * G, 0.9, { tag: 'wrist' });
    sc.cone(wrapM, 'armL', lerp3(lEl, lHa, 0.86), add(lHa, mul(fa, 0.2)), 1.6, 1.7, 0.2, { tag: 'wrap' });
    sc.box(handM, 'armL', add(lHa, mul(fa, 1.5 * G)), [mul(fa, 1.9 * G), mul(ltop, 2.2 * G), mul(lout, 1.75 * G)], 1.1 * G, 1.0, { tag: 'fist' });
    for (let i = 0; i < 4; i++) {
      const k = 1.6 - i * 1.1;
      sc.ell(handM, 'armL', add(lHa, add(mul(fa, 3.1 * G), add(mul(lout, 0.5 * G), mul(ltop, k * G)))), [mul(fa, 0.6 * G), mul(ltop, 0.6 * G), mul(lout, 0.75 * G)], 0.4, { tag: 'knuckle' });
    }
    sc.cone(handM, 'armL', add(lHa, add(mul(fa, 0.9 * G), add(mul(ltop, 2.0 * G), mul(lout, -0.5 * G)))), add(lHa, add(mul(fa, 2.6 * G), add(mul(ltop, 1.3 * G), mul(lout, -1.5 * G)))), 0.85 * G, 0.75 * G, 0.5, { tag: 'thumb' });
    palm = add(lHa, mul(fa, 1.5));
    // (the ward: upright, its face out from the forearm, its middle over the middle of the forearm and a little above it)
    // (its middle toward the hand: the strap at the elbow near one edge, the grip in the fist near the other, so the fist is
    // inside its outline as on a real shield)
    const mid = lerp3(lEl, lHa, 0.68);
    ward = { c: add(mid, add(mul(lout, 2.4), mul(u, 1.4))), n: lout, up: u, hw: 6.4, hh: 10.5 };
  } else if (take === 'WB') {
    // THE LEFT HAND OPEN, reached out, the wrist bent back so the palm faces out before her and the fingers stand up, a
    // little spread, the thumb in toward her middle; the ward of light standing out from the palm
    // (the palm turned to face before her, the wrist bent in a little from the arm's line, as a real wrist can)
    const pn0: V3 = [ld0[0], ld0[1], 0];
    // (turned toward before her more than along her forearm, so held out to her side the palm still faces the eye from in front
    // and is not seen edge-on, 18 Dec 2026)
    const pn = norm(add(mul(norm(pn0, f), 0.2), mul(f, 0.9)), f);
    const fd = norm(add(mul(u, 0.9), mul(pn, -0.15)));
    const lac = norm(cross(fd, pn));
    sc.cone(handM, 'armL', lerp3(lEl, lHa, 0.8), add(lHa, mul(ld0, 0.2)), 1.4, 1.45, 0.8, { tag: 'wrist' });
    sc.cone(wrapM, 'armL', lerp3(lEl, lHa, 0.86), add(lHa, mul(ld0, 0.1)), 1.6, 1.65, 0.2, { tag: 'wrap' });
    // (as big as the heroes' hands are, GH: at the game's size the open hand was a few pixels behind the ward (18 Dec 2026))
    const GH = 1.3;
    const palmC = add(lHa, add(mul(fd, 1.5 * GH), mul(pn, 0.5)));
    sc.box(handM, 'armL', palmC, [mul(fd, 1.5 * GH), mul(lac, 1.45 * GH), mul(pn, 0.6)], 0.5, 0.6, { tag: 'palm' });
    for (let i = 0; i < 4; i++) {
      const a = (-1.15 + i * 0.77) * GH;
      const root = add(palmC, add(mul(fd, 1.3 * GH), mul(lac, a)));
      const lenF = (i === 0 || i === 3 ? 1.5 : 1.9) * GH;
      const tip = add(root, add(mul(norm(add(fd, mul(lac, a * 0.14))), lenF), mul(pn, -0.3)));
      openFingers.set(sc.cone(handM, 'armL', root, tip, 0.47 * GH, 0.4 * GH, 0.12, { tag: 'finger' }), i);
    }
    const thumbIn = dot(lac, l) < 0 ? lac : mul(lac, -1);
    openThumb.add(sc.cone(handM, 'armL', add(palmC, add(mul(fd, -0.6 * GH), mul(thumbIn, 1.2 * GH))), add(palmC, add(mul(fd, 0.5 * GH), add(mul(thumbIn, 2.7 * GH), mul(pn, 0.4)))), 0.56 * GH, 0.45 * GH, 0.2, { tag: 'thumb' }));
    palm = add(palmC, mul(pn, 0.9));
    ward = { c: add(palmC, add(mul(pn, 4.2), mul(u, 0.6))), n: pn, up: u, hw: 5.6, hh: 11.5 };
  } else {
    const ld = take === 'B' ? norm(add(mul(l, 0.8), mul(f, 0.45))) : take === 'C' ? norm(add(mul(f, 0.85), mul(l, 0.35))) : norm(lev, f);
    const lacross = norm(cross([0, 0, 1], ld));
    const lup: V3 = norm(cross(ld, lacross));
    sc.cone(handM, 'armL', lerp3(lEl, lHa, 0.8), add(lHa, mul(ld, 0.3)), 1.4, 1.45, 0.8, { tag: 'wrist' });
    sc.cone(wrapM, 'armL', lerp3(lEl, lHa, 0.86), add(lHa, mul(ld0, 0.1)), 1.6, 1.65, 0.2, { tag: 'wrap' });
    const palmC = add(lHa, add(mul(ld, 1.5), mul(lup, -0.1)));
    sc.box(handM, 'armL', palmC, [mul(ld, 1.5), mul(lacross, 1.45), mul(lup, 0.55)], 0.5, 0.6, { tag: 'palm' });
    for (let i = 0; i < 4; i++) {
      const a = -1.05 + i * 0.68;
      const root = add(palmC, add(mul(ld, 1.3), mul(lacross, a)));
      const lenF = i === 0 || i === 3 ? 1.5 : 1.9;
      const tip = add(root, add(mul(norm(add(ld, mul(lacross, a * 0.12))), lenF), mul(lup, 0.7)));
      sc.cone(handM, 'armL', root, tip, 0.47, 0.4, 0.3, { tag: 'finger' });
    }
    // (the thumb: from the heel of the palm, out to the side away from her and up)
    const thumbSide = dot(lacross, l) > 0 ? lacross : mul(lacross, -1);
    sc.cone(handM, 'armL', add(palmC, add(mul(ld, -0.6), mul(thumbSide, 1.1))), add(palmC, add(mul(ld, 0.8), add(mul(thumbSide, 2.2), mul(lup, 0.8)))), 0.56, 0.45, 0.4, { tag: 'thumb' });
    palm = add(palmC, mul(lup, 0.9));
  }

  // ---- THE CHAIN AND THE CENSER ----
  const chainM = sc.mat({ ramp: STEEL, paint: (h) => (h.tone >= 3 ? sh(STEEL, 4) : h.tone <= 0 ? sh(STEEL, 1) : null) });
  const inFist = (c: V3): boolean => [...fistPrims].some((p) => primDist(p, c) < 1.0);
  /** A chain of links from `a` to `b`, each link turned across the one before it. */
  const chainOf = (a: V3, b: V3, k = 1): void => {
    const d = sub(b, a);
    const L = len(d);
    const n = Math.max(2, Math.round(L / (1.2 * k)));
    const dn = norm(d);
    const s1 = norm(cross(dn, Math.abs(dn[2]) > 0.9 ? f : u));
    const s2 = norm(cross(dn, s1));
    for (let i = 0; i < n; i++) {
      const c = lerp3(a, b, (i + 0.5) / n);
      // (a link held inside the fist is hidden in it, as a gripped chain is: not drawn, so it is not seen through the fingers)
      if (inFist(c)) continue;
      const side = i % 2 === 0 ? s1 : s2;
      sc.ell(chainM, 'chain', c, [mul(dn, 0.8 * k), mul(side, 0.6 * k), mul(norm(cross(dn, side)), 0.3 * k)], 0, { tag: 'link' });
    }
  };
  // (wound once round the back of her hand, over the knuckles' root, and in through the grip)
  {
    // (across the back of the hand as it is now made, FH, so it lies on it and is seen, not lost inside it)
    const FH = 1.3;
    const c0 = add(rHa, add(mul(rd, 1.5 * FH), mul(rinw, 0.1 * FH)));
    // (left out, 18 Dec 2026: seen from behind, the steel and its seams across the back of so small a hand hid its skin;
    // the chain is seen going into the grip and out of the bottom of the fist instead)
    void c0;
  }
  // (its short tail out of the thumb's side of the fist, hanging; its long end out of the little finger's side, falling
  // straight down with the censer's weight)
  const tailFrom = add(gripC, mul(rtop, 2.3 * F));
  // (the short tail is left out (18 Dec 2026): seen from behind it hung across her fingers, a second line of links over the
  // fist; the chain now only comes out of the bottom of the fist, as the ruling on hands asks)
  void tailFrom;
  const from = add(gripC, mul(rtop, -2.3 * F));
  const K = isWard(take) ? 1.4 : 1.15;
  // (A and B: the censer hangs from her fist at her side, its weight just off the floor; C: held up before her on a short drop)
  let censerC: V3 = isWard(take) ? [from[0], from[1], from[2] - 6.6 - 3.6 * K] : take === 'C' ? [from[0], from[1], from[2] - 5.0 - 3.6 * K] : [from[0], from[1], 2.9 * K + 4.0 * K * 0.5 + 0.9];
  // (in her films the chain hangs the way its swing has it: the censer's middle as far from the fist, along that way)
  const cdn: V3 = more?.chain ? norm(more.chain) : [0, 0, -1];
  if (more?.chain) {
    const Lc = from[2] - censerC[2];
    censerC = add(from, mul(cdn, Lc));
  }
  const cup: V3 = mul(cdn, -1);
  const ringAt = add(censerC, mul(cup, 3.6 * K));
  chainOf(add(from, mul(cdn, 0.4)), ringAt);
  // THE CENSER: an iron ball, a band round it, a domed lid pierced in rings where the coals show cyan, a ring on top; four
  // spikes round it and one beneath (a great spiked censer, his pick)
  const CM = IRON;
  const censer = sc.mat({
    ramp: CM,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      // (A CENSER, NOT A BALL (18 Dec 2026, the second check: “The censer's head reads as a plain dark ball”): a bowl of
      // dull brass below, its rim a bright line where the lid sits on it, and the lid a steel dome pierced in two rows of
      // windows with the coals' cyan light in them)
      if (tg === 'body') {
        const b = onBall(h.prim as Ell, h.p);
        const ang = Math.atan2(b[1], b[0]);
        // (and its underside its own as well, so bottom-on it is still plainly her censer: a steel foot ring at the bottom,
        // and a ring of holes pierced in the bowl with the coals' light in them, as the lid's windows (18 Dec 2026))
        if (b[2] < -0.78) return sh(STEEL, Math.max(1, Math.min(3, h.tone)));
        if (b[2] < -0.3 && b[2] > -0.62 && Math.cos(ang * 5 + 0.3) > 0.35) return h.tone >= 2 ? GLOW.hot : GLOW.mid;
        if (b[2] < -0.05) return sh(BRASS_DULL, Math.max(1, Math.min(3, h.tone)));
        if (b[2] < 0.12) return sh(BRASS_DULL, 4);
        const win = (lo: number, hi: number, n: number, off: number): boolean => b[2] > lo && b[2] < hi && Math.cos(ang * n + off) > 0.25;
        if (win(0.2, 0.5, 4, 0) || win(0.6, 0.85, 4, Math.PI / 4)) return h.tone >= 2 ? GLOW.hot : GLOW.mid;
        return sh(STEEL, Math.max(1, Math.min(2, h.tone)));
      }
      if (tg === 'band') return sh(BRASS_DULL, Math.max(3, h.tone));
      if (tg === 'spike') return sh(STEEL, Math.max(1, h.tone));
      return sh(CM, Math.max(1, h.tone + 1));
    },
  });
  const cx = norm(sub(f, mul(cup, dot(f, cup))), f);
  const cy = norm(cross(cup, cx));
  // (the vessel no bigger than the band's round once made it, so its swing, found for that size, still clears her; the band
  // now a thin rim round its middle, as it was meant to be, not a ball over it)
  sc.ell(censer, 'censer', censerC, [mul(cx, 2.85 * K), mul(cy, 2.85 * K), mul(cup, 2.6 * K)], 0.4, { tag: 'body' });
  sc.ell(censer, 'censer', add(censerC, mul(cup, 0.05)), [mul(cx, 2.98 * K), mul(cy, 2.98 * K), mul(cup, 0.32)], 0.2, { tag: 'band' });
  sc.cone(censer, 'censer', add(censerC, mul(cup, 2.2 * K)), add(censerC, mul(cup, 3.0 * K)), 0.75 * K, 0.4 * K, 0.3, { tag: 'finial' });
  sc.ell(chainM, 'chain', ringAt, [mul(cx, 0.9), mul(cy, 0.3), mul(cup, 0.9)], 0, { tag: 'ring' });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4 + (more?.spin ?? 0);
    const dir = add(mul(cx, Math.cos(a)), mul(cy, Math.sin(a)));
    sc.cone(censer, 'censer', add(censerC, mul(dir, 2.4 * K)), add(censerC, mul(dir, 4.4 * K)), 0.8 * K, 0.08, 0.2, { tag: 'spike' });
  }
  sc.cone(censer, 'censer', add(censerC, mul(cup, -2.2 * K)), add(censerC, mul(cup, -4.0 * K)), 0.7 * K, 0.08, 0.2, { tag: 'spike' });
  const coals = add(censerC, mul(cup, 2.6 * K));

  // (the ward turned a little in her palm, and swelling with its pulse)
  if (ward && more) {
    const a = ((more.wardTurn ?? 0) * Math.PI) / 180;
    const n0 = ward.n;
    const side = norm(cross(ward.up, n0));
    const n = norm(add(mul(n0, Math.cos(a)), mul(side, Math.sin(a))));
    const k = 1 + 0.05 * (more.wardPulse ?? 0) + 0.08 * (more.flare ?? 0);
    ward = { ...ward, n, hw: ward.hw * k, hh: ward.hh * k };
  }
  return { sc, take, s, palm, coals, f, l, u, ward, more, mats: { skin, hand: handM, wrap: wrapM, boot: bootM, habit, sleeve: sleeveM, veil, wimple, chain: chainM, censer } };
}

// ---------------------------------------------------------------------------------------------
// The light over her palm, and the holy smoke

const hexRGB = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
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

/**
 * THE FLAME OVER HER PALM: a soft column of the friend's cyan standing on her open hand, a white-hot heart at its foot, its
 * edge crisp, its tip licking up and over; three sparks over it. Seen through, as light is (what is behind it shows, tinted).
 */
function palmFlame(d: Drawn, fig: MatronFigure, phase: number): void {
  const { st, px, z } = d;
  const q = fig.sc.at(fig.palm);
  const [cx0, cy0] = st.at(q);
  // (hidden where she stands nearer the eye than it: from behind, her shoulder and head are before it)
  const nearF = st.near(q) + 1.5;
  const H = 12;
  const W = 3.4;
  const inside = (x: number, y: number): number => {
    // (y: 0 at the palm, H at the tip. A flame, not a stone: a round bulb low over the palm, drawn up into a main tongue that
    // sways as it rises, and a shorter tongue licking up beside it; their tips ragged)
    if (y < 0 || y > H) return -1;
    const t = y / H;
    const mid = Math.sin(t * 2.4 + phase * 6.3) * t * t * 1.5;
    const bulb = W + 0.3;
    if (y <= bulb) return W - Math.hypot((x - mid) * 0.95, y - bulb);
    const half = W * Math.pow((H - y) / (H - bulb), 0.85) + Math.sin(y * 1.7 + phase * 9) * 0.35 * t;
    const main = half - Math.abs(x - mid);
    // (the side tongue: off the bulb to her side of the main one, two-thirds as tall)
    const H2 = H * 0.62;
    if (y > H2) return main;
    const sx = mid + 2.2 + (y - bulb) * 0.25;
    const side = W * 0.55 * Math.pow(Math.max(0, (H2 - y) / (H2 - bulb)), 0.8) - Math.abs(x - sx);
    return Math.max(main, side);
  };
  const W2 = px.w;
  const H2 = px.h;
  const ox = Math.round(cx0);
  const oy = Math.round(cy0) - 1;
  const isIn = (X: number, Y: number): boolean => inside(X - ox, oy - Y) > 0;
  const deep = hexRGB(GLOW.deep);
  const mid = hexRGB(GLOW.mid);
  const hot = hexRGB(GLOW.hot);
  const white = hexRGB(GLOW.white);
  // (a flame mostly hidden behind her is not drawn at all: its tip peeping over her hood would read as a glow on her head)
  let seen = 0;
  let all = 0;
  for (let Y = oy - H - 2; Y <= oy + 1; Y++) {
    for (let X = ox - 9; X <= ox + 9; X++) {
      if (X < 0 || Y < 0 || X >= px.w || Y >= px.h || !isIn(X, Y)) continue;
      all++;
      if (z[Y * px.w + X] <= nearF) seen++;
    }
  }
  if (seen < all * 0.4) return;
  let shown = 0;
  for (let Y = oy - H - 2; Y <= oy + 1; Y++) {
    for (let X = ox - 9; X <= ox + 9; X++) {
      if (X < 0 || Y < 0 || X >= W2 || Y >= H2) continue;
      if (!isIn(X, Y)) continue;
      if (z[Y * W2 + X] > nearF) continue;
      shown++;
      const y = oy - Y;
      const x = X - ox;
      const e = inside(x, y);
      const edge = !isIn(X - 1, Y) || !isIn(X + 1, Y) || !isIn(X, Y - 1) || !isIn(X, Y + 1);
      const bare = px.d[(Y * W2 + X) * 4 + 3] === 0;
      // (its heart white-hot in the bulb, a hot core up the tongue, its body the friend's cyan, seen through; its edge crisp)
      // (a flame is brightest in its heart and low down, and thins to the friend's cyan at its tips: no dark inside it)
      const t = y / H;
      if (edge) blendAt(d, X, Y, t < 0.45 ? hot : t < 0.8 ? mid : deep, t < 0.8 ? 1 : 0.9);
      else if (e > 1.8 && t < 0.42) blendAt(d, X, Y, white, 1);
      else if (e > 1.0 && t < 0.7) blendAt(d, X, Y, hot, 0.9);
      else blendAt(d, X, Y, mid, bare ? 0.95 : 0.75);
    }
  }
  // (sparks above it, rising; none where the flame itself is hidden behind her)
  if (shown < 12) return;
  for (const [sx, sy, c] of [[1, H + 2, GLOW.hot], [-2, H - 2, GLOW.mid], [3, H + 5, GLOW.mid]] as [number, number, string][]) {
    const X = ox + sx;
    const Y = oy - sy;
    if (X >= 0 && Y >= 0 && X < W2 && Y < H2 && z[Y * W2 + X] <= nearF) blendAt(d, X, Y, hexRGB(c), 1);
  }
}

/**
 * THE WARD OF LIGHT (his “ward shield”, the tower of light of look 10 made a shield): a tall pane of the friend's cyan, flat
 * topped with a spire over it and drawn to a blunt point below, bowed a little round its middle, held truly in the world (it
 * turns as she turns, nothing faced to the eye). A frame round it, bright at its outer edge; a cross in it, as on her
 * breastplate; its field seen through, tinting what is behind it. Hidden where she stands nearer the eye than it.
 */
function wardOfLight(d: Drawn, fig: MatronFigure): void {
  const w = fig.ward;
  if (!w) return;
  const { st, px, z } = d;
  const W = px.w;
  const H = px.h;
  const across = norm(cross(w.up, w.n));
  // (how bright its field burns: its pulse, and its flare as she prays)
  const glowK = Math.max(0, Math.min(1, 0.35 * (fig.more?.wardPulse ?? 0) + (fig.more?.flare ?? 0)));
  // (its outline in its own measure, x and y from -1 to 1: a straight side, the top shouldered in to a spire, the foot drawn
  // in to a blunt point)
  const inside = (x: number, y: number): boolean => {
    const ax = Math.abs(x);
    if (y > 0.62) return ax < 0.92 * (1 - (y - 0.62) / 0.38) + 0.04 && ax < 0.92;
    if (y < -0.7) return ax < 1 - ((-0.7 - y) / 0.3) * 0.78;
    return ax < 1;
  };
  const N = W * H;
  const lz = new Float32Array(N).fill(-Infinity);
  const lx = new Float32Array(N);
  const ly = new Float32Array(N);
  const steps = 180;
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const x = (i / steps) * 2 - 1;
      const y = (j / steps) * 2 - 1;
      if (!inside(x, y)) continue;
      // (bowed: its sides drawn back a little toward her)
      const p = add(w.c, add(mul(across, x * w.hw), add(mul(w.up, y * w.hh), mul(w.n, -0.9 * x * x))));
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
      if (z[k] > lz[k] + 0.5) continue;
      // (nor over her outline, the ink and the edge of light round her, where she has no depth: they stay hers)
      if (px.d[k * 4 + 3] > 0 && !(z[k] > -1e8)) continue;
      const edge = !isL(X - 1, Y) || !isL(X + 1, Y) || !isL(X, Y - 1) || !isL(X, Y + 1);
      const x = lx[k];
      const y = ly[k];
      // (the frame: a band inside the edge, as wide as a pixel or so)
      const frame = !inside(x / 0.8, y / 0.9);
      // (the cross: its upright down the middle, its arm across above the middle)
      const cross_ = (Math.abs(x) < 0.12 && y > -0.62 && y < 0.6) || (Math.abs(y - 0.22) < 0.07 && Math.abs(x) < 0.55);
      const bare = px.d[k * 4 + 3] === 0;
      if (edge) blendAt(d, X, Y, hot, 1);
      else if (frame) blendAt(d, X, Y, mid, 0.95);
      else if (cross_) blendAt(d, X, Y, hot, 0.85);
      else if (bare) blendAt(d, X, Y, glowK > 0.5 ? mid : deep, Math.min(0.95, 0.6 + 0.25 * glowK));
      else blendAt(d, X, Y, mid, 0.3 + 0.25 * glowK);
    }
  }
}

/** THE HOLY SMOKE: one curl of cyan light off the censer's coals, crisp, rising beside its ring and chain. */
function holySmoke(d: Drawn, fig: MatronFigure, phase: number): void {
  const { st, px, z } = d;
  const q = fig.sc.at(fig.coals);
  const [cx, cy] = st.at(q);
  const near = st.near(q) + 2;
  const put = (x: number, y: number, c: string): void => {
    const X = Math.round(x);
    const Y = Math.round(y);
    if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
    if (z[Y * px.w + X] > near) return;
    blendAt(d, X, Y, hexRGB(c), 1);
  };
  const len0 = 8;
  let lastX = Math.round(cx - 2);
  for (let k = 0; k < len0; k++) {
    const sway = Math.sin(k * 0.62 + phase * 6.3) * (0.4 + k * 0.16);
    let x = Math.round(cx - 2.2 + sway - k * 0.15);
    if (Math.abs(x - lastX) > 1) x = lastX + Math.sign(x - lastX);
    const y = cy - 1 - k;
    put(x, y, k < 2 ? GLOW.white : k < len0 * 0.55 ? GLOW.hot : GLOW.mid);
    if (k < len0 - 2) put(x - 1, y, k < len0 * 0.4 ? GLOW.hot : GLOW.mid);
    lastX = x;
  }
}

/**
 * THE HOLY SMOKE LEFT IN THE AIR (her films): a ribbon of cyan light through where the coals have been, risen since and left
 * behind as she goes; white-hot at the coals, cooling to the friend's cyan, two pixels wide and thinning to one; hidden where
 * she stands before it.
 */
function smokeTrail(d: Drawn, fig: MatronFigure, pts: V3[]): void {
  const { st, px, z } = d;
  const scr = pts.map((p) => {
    const q = fig.sc.at(p);
    const [x, y] = st.at(q);
    return { x, y, n: st.near(q) };
  });
  const n = scr.length;
  const put = (x: number, y: number, near: number, c: string): void => {
    const X = Math.round(x);
    const Y = Math.round(y);
    if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
    if (z[Y * px.w + X] > near + 2) return;
    blendAt(d, X, Y, hexRGB(c), 1);
    // (a crisp pixel of smoke, whole even where it lies on her see-through cyan edge)
    px.d[(Y * px.w + X) * 4 + 3] = 255;
  };
  for (let i = 0; i < n - 1; i++) {
    const a = scr[i];
    const b = scr[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)));
    for (let k = 0; k < steps; k++) {
      const t = (i + k / steps) / (n - 1);
      const x = a.x + ((b.x - a.x) * k) / steps;
      const y = a.y + ((b.y - a.y) * k) / steps;
      const near = a.n + ((b.n - a.n) * k) / steps;
      const c = t < 0.12 ? GLOW.white : t < 0.5 ? GLOW.hot : GLOW.mid;
      put(x, y, near, c);
      if (t < 0.55) put(x - 1, y, near, t < 0.3 ? GLOW.hot : GLOW.mid);
    }
  }
}

/** THE CHAIN MATRON PAINTED: her sculpture drawn with the friend's cyan edge, then the flame over her palm and the holy smoke. */
/**
 * HER HANDS SEEN WHOLE OR NOT AT ALL (hands ruling B, 18 Dec 2026): a piece of her skin of under 3 joined pixels, or a piece
 * of a hand that touches neither her cuff nor her bare arm, is painted as what lies round it. Returns how many loose pieces
 * there were; with `mend` false it only counts.
 */
export function looseSkin(d: Drawn, fig: MatronFigure, mend: boolean, covered?: Uint8Array): number {
  if (!fig.mats) return 0;
  const { skin, hand, wrap } = fig.mats;
  const W = d.px.w;
  const H = d.px.h;
  const N = W * H;
  const isSkin = (k: number): boolean => (d.stuff[k] === skin || d.stuff[k] === hand) && !covered?.[k];
  const lab = new Int32Array(N).fill(-1);
  const bad = new Uint8Array(N);
  let loose = 0;
  for (let k0 = 0; k0 < N; k0++) {
    if (!isSkin(k0) || lab[k0] >= 0) continue;
    const comp: number[] = [k0];
    lab[k0] = k0;
    let touch = false;
    let anyArm = false;
    let anyHand = false;
    for (let i = 0; i < comp.length; i++) {
      const k = comp[i];
      if (d.stuff[k] === skin) anyArm = true;
      if (d.stuff[k] === hand) anyHand = true;
      const x = k % W;
      const y = (k / W) | 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if ((!dx && !dy) || xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = yy * W + xx;
          if (d.stuff[j] === wrap) touch = true;
          if (isSkin(j) && lab[j] < 0) {
            lab[j] = k0;
            comp.push(j);
          }
        }
    }
    // (and a little piece of bare skin with no hand or wrist band to it: her shoulder or upper arm showing past the sleeve
    // as the arm is raised; skin is seen only at her face, her forearms and her hands (18 Dec 2026))
    if (comp.length < 3 || (!anyArm && !touch) || (comp.length < 12 && !anyHand && !touch)) {
      loose++;
      for (const k of comp) bad[k] = 1;
    }
  }
  if (!mend || !loose) return loose;
  // (each loose pixel takes the colour of what lies most round it, working in from the piece's edge)
  for (let pass = 0; pass < 8; pass++) {
    let left = 0;
    const take: [number, number][] = [];
    for (let k = 0; k < N; k++) {
      if (!bad[k]) continue;
      const x = k % W;
      const y = (k / W) | 0;
      const votes = new Map<number, number[]>();
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if ((!dx && !dy) || xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = yy * W + xx;
          if (bad[j]) continue;
          const v = votes.get(d.stuff[j]) ?? [];
          v.push(j);
          votes.set(d.stuff[j], v);
        }
      let best: number[] | null = null;
      // (her own stuff first, before the ink round her: a mended pixel is cloth, not a lump of outline)
      for (const [st, v] of votes) if (st >= 0 && (!best || v.length > best.length)) best = v;
      if (!best) for (const v of votes.values()) if (!best || v.length > best.length) best = v;
      if (best) take.push([k, best[0]]);
      else left++;
    }
    for (const [k, j] of take) {
      for (let c = 0; c < 4; c++) d.px.d[k * 4 + c] = d.px.d[j * 4 + c];
      d.z[k] = d.z[j];
      d.stuff[k] = d.stuff[j];
      bad[k] = 0;
    }
    if (!left) break;
  }
  return loose;
}

/**
 * NO BOOT SEEN THROUGH HER SKIRT (his word of 18 Dec, “Boots clipping through the skirt”, and the dispatcher's clipping look):
 * a piece of boot with cloth under it everywhere (nowhere does her edge or the air lie straight below it) is seen through the
 * skirt, and is painted as the cloth round it. A boot below the hem, or kicked up past it, has her edge (or the censer before
 * it) under it and is kept.
 * Returns how many such pieces there were; with `mend` false it only counts.
 */
export function bootsInSkirt(d: Drawn, fig: MatronFigure, mend: boolean): number {
  if (!fig.mats) return 0;
  const { boot, habit } = fig.mats;
  const W = d.px.w;
  const H = d.px.h;
  const N = W * H;
  const lab = new Uint8Array(N);
  const bad = new Uint8Array(N);
  let n = 0;
  for (let k0 = 0; k0 < N; k0++) {
    if (d.stuff[k0] !== boot || lab[k0]) continue;
    const comp = [k0];
    lab[k0] = 1;
    let air = false;
    for (let i = 0; i < comp.length; i++) {
      const k = comp[i];
      const x = k % W;
      const y = (k / W) | 0;
      // (below it anything but her habit (the air, her edge, the censer before it): the boot comes out under the hem)
      const kb = k + W;
      if (y + 1 >= H || (d.stuff[kb] !== habit && d.stuff[kb] !== boot)) air = true;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = yy * W + xx;
          if (d.stuff[j] === boot && !lab[j]) {
            lab[j] = 1;
            comp.push(j);
          }
        }
    }
    if (!air) {
      n++;
      for (const k of comp) bad[k] = 1;
    }
  }
  if (mend && n) fillFromAround(d, bad);
  return n;
}

/**
 * HER SLEEVES' ENDS (the dispatcher's look from behind, 18 Dec 2026): where the bare forearm comes out of the sleeve, the
 * sleeve's last two pixels round it are its pale rolled cuff, so the arm reads shoulder, sleeve, cuff, forearm and never a
 * forearm grown out of her robe.
 */
export function sleeveCuffs(d: Drawn, fig: MatronFigure, turn = 0): number {
  if (!fig.mats) return 0;
  const { skin, sleeve } = fig.mats;
  const W = d.px.w;
  const H = d.px.h;
  // (from behind a step paler, as the sleeve above it is lifted there to stand off her robe)
  const cuff = Math.abs(turn) >= 45 ? [0x8e, 0x88, 0xa2] : [0x6f, 0x68, 0x80];
  const mark: number[] = [];
  for (let k = 0; k < W * H; k++) {
    if (d.stuff[k] !== sleeve) continue;
    const x = k % W;
    const y = (k / W) | 0;
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const j = yy * W + xx;
        // (the bare forearm next to it, nearer or level: the sleeve ends here)
        if (d.stuff[j] === skin && d.z[j] >= d.z[k] - 2.5) { near = true; break; }
      }
    if (near) mark.push(k);
  }
  for (const k of mark) {
    // (its own ink line kept: only the cloth's own pixels are lifted)
    const r = d.px.d[k * 4];
    const g = d.px.d[k * 4 + 1];
    const b = d.px.d[k * 4 + 2];
    if (r + g + b < 3 * 0x30) continue;
    d.px.d[k * 4] = cuff[0];
    d.px.d[k * 4 + 1] = cuff[1];
    d.px.d[k * 4 + 2] = cuff[2];
  }
  return mark.length;
}

/**
 * NO DOT OF SKIN IN THE FINISHED FRAME (hands ruling B; the second check of 863f3169, 18 Dec 2026): once the ward, the flame,
 * the smoke and every glow are on her, a piece of skin colour of 1 or 2 joined pixels (8-joined) is painted as what lies round
 * it, but in her face (her lip, her chin, her cheek beside the veil). Returns how many there were; with `mend` false it only
 * counts.
 */
export function skinDots(d: Drawn, fig: MatronFigure, mend: boolean): number {
  const W = d.px.w;
  const H = d.px.h;
  const N = W * H;
  const tones = SKIN.slice(1).map((c) => rgba(c));
  const isSkin = (k: number): boolean => {
    if (d.px.d[k * 4 + 3] === 0) return false;
    const r = d.px.d[k * 4];
    const g = d.px.d[k * 4 + 1];
    const b = d.px.d[k * 4 + 2];
    for (const t of tones) if ((r - t[0]) ** 2 + (g - t[1]) ** 2 + (b - t[2]) ** 2 < 30 * 30) return true;
    // (and her skin or hand where a glow has tinted it but it still reads warm)
    const st = d.stuff[k];
    return !!fig.mats && (st === fig.mats.skin || st === fig.mats.hand) && r > g + 12 && r >= b;
  };
  const face = d.st.at(fig.s.head);
  const lab = new Uint8Array(N);
  const bad = new Uint8Array(N);
  let n = 0;
  for (let k0 = 0; k0 < N; k0++) {
    if (lab[k0] || !isSkin(k0)) continue;
    const comp = [k0];
    lab[k0] = 1;
    for (let i = 0; i < comp.length && comp.length <= 3; i++) {
      const x = comp[i] % W;
      const y = (comp[i] / W) | 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = yy * W + xx;
          if (!lab[j] && isSkin(j)) {
            lab[j] = 1;
            comp.push(j);
          }
        }
    }
    if (comp.length > 2) {
      // (a big piece: mark the rest of it seen, so none of it is taken for a piece of its own)
      for (let i = 0; i < comp.length; i++) {
        const x = comp[i] % W;
        const y = (comp[i] / W) | 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
            const j = yy * W + xx;
            if (!lab[j] && isSkin(j)) {
              lab[j] = 1;
              comp.push(j);
            }
          }
      }
      continue;
    }
    const x0 = comp[0] % W;
    const y0 = (comp[0] / W) | 0;
    if (Math.hypot(x0 - face[0], y0 - face[1]) < 7) continue;
    n++;
    for (const k of comp) bad[k] = 1;
  }
  if (mend && n) fillFromAround(d, bad);
  return n;
}

/** Each marked pixel takes the colour (and stuff and depth) of what lies most round it, working in from the edge. */
function fillFromAround(d: Drawn, bad: Uint8Array): void {
  const W = d.px.w;
  const H = d.px.h;
  const N = W * H;
  for (let pass = 0; pass < 12; pass++) {
    let left = 0;
    const take: [number, number][] = [];
    for (let k = 0; k < N; k++) {
      if (!bad[k]) continue;
      const x = k % W;
      const y = (k / W) | 0;
      const votes = new Map<number, number[]>();
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if ((!dx && !dy) || xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = yy * W + xx;
          if (bad[j]) continue;
          const v = votes.get(d.stuff[j]) ?? [];
          v.push(j);
          votes.set(d.stuff[j], v);
        }
      let best: number[] | null = null;
      // (her own stuff first, before the ink round her: a mended pixel is cloth, not a lump of outline)
      for (const [st, v] of votes) if (st >= 0 && (!best || v.length > best.length)) best = v;
      if (!best) for (const v of votes.values()) if (!best || v.length > best.length) best = v;
      if (best) take.push([k, best[0]]);
      else left++;
    }
    for (const [k, j] of take) {
      for (let c = 0; c < 4; c++) d.px.d[k * 4 + c] = d.px.d[j * 4 + c];
      d.z[k] = d.z[j];
      d.stuff[k] = d.stuff[j];
      bad[k] = 0;
    }
    if (!left) break;
  }
}

export function paintMatron(take: MatronTake = 'A', turn = 0, phase = 0.3, pose?: Bones, more?: MatronMore, extra?: (fig: MatronFigure) => void): Drawn & { fig: MatronFigure; loose: number; boots: number; cuffs: number; dots: number } {
  const fig = sculptMatron(take, turn, pose, more);
  // (what else stands in her scene: the straw man of her tap)
  extra?.(fig);
  const d = draw(fig.sc, 'front', MATRON_CANVAS.ax, MATRON_CANVAS.ay, MATRON_CANVAS, undefined, FRIEND_RIM);
  const loose = looseSkin(d, fig, true);
  const boots = bootsInSkirt(d, fig, true);
  const cuffs = sleeveCuffs(d, fig, turn);
  const before = new Uint8ClampedArray(d.px.d);
  if (fig.ward) wardOfLight(d, fig);
  else palmFlame(d, fig, phase);
  if (more?.smoke && more.smoke.length > 1) smokeTrail(d, fig, more.smoke);
  else holySmoke(d, fig, phase);
  // (and again once the ward, the flame and the smoke are on her: a hand the ward hides but for a pixel or two shows no
  // loose pixel either; what they cover counts as covered)
  const covered = new Uint8Array(d.px.w * d.px.h);
  for (let k = 0; k < covered.length; k++)
    for (let c = 0; c < 4; c++) if (d.px.d[k * 4 + c] !== before[k * 4 + c]) { covered[k] = 1; break; }
  const loose2 = looseSkin(d, fig, true, covered);
  const dots = skinDots(d, fig, true);
  void CYAN_R;
  return { ...d, fig, loose: loose + loose2, boots, cuffs, dots };
}
