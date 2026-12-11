// THE NECROMANCER STANDING AND GOING: HER IDLE AND HER WALK, AT THIRTY PICTURES A SECOND (the art chat, 11 Dec 2026). A
// MOCK-UP; NOTHING OF THE GAME IMPORTS IT.
//
// His order for the new heroes: “First I want 10 rough sketches of each class.  I'll pick one for each, then they get their
// idle stance in 30fps.  Then we'll start designing moves and traits”. His pick of her, 10 Dec 2026: “6 with 9’s head dress”
// (dev/sculpt_necromancer.ts QUEEN_PICK, the Raven Queen with the Abbess's halo of bones); his yes to her drawn: “Yes, that's
// her (Recommended)”. And to every hero chat, 11 Dec 2026: “The stances, walks, and even bulk and wireframes need to be unique
// to each character”. His answers on her, 11 Dec 2026: her nature “Cold, regal queen (Recommended)”; how she moves “Glides,
// barely touching (Recommended)”; what she is known by at a glance “The scythe”.
//
// HER, IN THREE LINES (Movement 2, “Each character its own way”):
//   Build: the tallest hero and the slightest: a long neck held high, narrow falling shoulders, a corseted waist, long thin
//     arms and hands, long legs under a floor-length gown (QUEEN_PICK.frame).
//   Weight: carried high and still: her chest lifted, her chin up, her weight over her heels and the scythe planted at her
//     side as a third foot; going, it is carried forward of her, leaning into where she goes, never in her feet.
//   Moves: cold, unhurried, regal; she never runs: she glides, barely touching the floor, her head level, the soul in her palm
//     leading her on, her gown trailing. Still in the body, never hunched: the dead do the hurrying.
//
// THE IDLE (a loop of three seconds, ninety pictures; everything in it goes round a whole number of times a loop, so its last
// picture runs into its first): her breath, once a loop, her chest lifting, her shoulders drawn up, her chin with it; her
// weight swaying over her feet, her head laid over the other way; her open hand rising as she breathes in, turning the soul
// over, the soul swelling in it as she draws breath and sinking as she lets it go; HER HABIT, THE SCYTHE: she turns it slowly
// in her fist, its blade swinging out and back once a loop, and as it comes back the light runs down the blade from its root
// to its point; the bones of her halo drifting unbound, a wave running round it; a stir round her hem; her scythe planted,
// pivoting on its foot as her fist rises and falls. Her feet do not move; her knees and elbows bend only their way.
//
// THE SCYTHE IS WHAT SHE IS KNOWN BY, so it reads big in every picture, whichever way she faces: its blade drawn a little
// larger than standing (bladeGrow), and seen from behind she carries it turned out clear of her (BACK_TURN), where from in
// front it sweeps across her.
//
// THE WALK, HER GLIDE (a loop of a second and a sixteenth, thirty-two pictures; a flier, Movement 8's exception: her feet are
// off the floor and never land): she is borne along at a hero's speed (the game's 4.6 tiles a second), barely over the floor,
// leaning a little into it from her hips, her chest held up and her head level; almost no bounce, only a breath of a surge twice
// a loop; her steps hidden: her legs hanging together under the gown, toes down; her gown's hem trailing behind her and rippling;
// her left arm reaching forward with the soul, its flame streaming back; the scythe borne upright in her right fist as she holds
// it standing, raised off the floor, its head leaning back with her speed; the bones of her halo trailing and drifting twice
// as fast.

import type { Posed } from '../art/skeleton';
import type { GameView } from '../art/skin';
import type { Drawn } from './sculpt';
import { QUEEN_PICK, queenBody, queenHaftFoot, queenStance, sculptQueen } from './sculpt_necromancer';
import type { QueenIdle, QueenLook } from './sculpt_necromancer';

/** Her idle's and walk's pictures a second, and how long each loop is (seconds). */
export const QUEEN_FPS = 30;
export const QUEEN_IDLE_LONG = 3.0;
export const QUEEN_WALK_LONG = 32 / 30;
/** The game's speed for a hero, tiles a second (godot hero.gd SPEED). */
export const HERO_SPEED = 4.6;

const TAU = Math.PI * 2;
/** Her scythe turned in her fist seen from behind, degrees, so its blade stands out clear of her (from in front, as drawn). */
export const BACK_TURN = 75;
/** Her blade drawn larger than standing, so the scythe reads at the game's size. */
export const BLADE_GROW = 1.15;
const loop = (t: number, long: number): number => (((t / long) % 1) + 1) % 1;

/** Her at moment `t` (seconds) of her idle: her pose, and what her idle sets as she is drawn. */
export function queenIdleAt(t: number, look: QueenLook = QUEEN_PICK): { pose: Posed; idle: QueenIdle } {
  const B = queenBody(look);
  const st = queenStance(B);
  const k = B.tall / 60;
  const p = loop(t, QUEEN_IDLE_LONG);
  // (her breath: 0 out, 1 in, once a loop; her sway)
  const breath = 0.5 - 0.5 * Math.cos(TAU * p);
  const sway = Math.sin(TAU * p);
  const pose: Posed = {
    ...st,
    // (her feet flat on the floor: her breath lifts her chest, not her hips)
    pz: st.pz,
    bend: st.bend - 2.4 * breath,
    shrug: 0.18 * breath,
    side: st.side + 1.2 * sway,
    yaw: st.yaw + 1.0 * sway,
    faceUp: st.faceUp + 2.4 * breath,
    faceTilt: st.faceTilt - 2.0 * sway,
    // (her open hand rising as she breathes in, drawn in a little toward her)
    lhz: st.lhz + 1.4 * k * breath,
    lhx: st.lhx - 0.5 * k * breath,
    le: st.le + 6 * breath,
  };
  return {
    pose,
    idle: {
      haftFoot: queenHaftFoot(look),
      // (her habit: the scythe turned slowly in her fist, out and back; the light running down its blade as it comes back)
      bladeTurn: 22 * Math.sin(TAU * p),
      glint: p > 0.3 && p < 0.7 ? ((p - 0.3) / 0.4) * 1.4 - 0.2 : undefined,
      bladeGrow: BLADE_GROW,
      halo: p,
      haloAmp: 1.0,
      palmRoll: 16 * Math.sin(TAU * p),
      hem: p,
      hemAmp: 1.2,
      soul: { phase: p, long: QUEEN_IDLE_LONG, size: 1.8 + 0.6 * breath },
    },
  };
}

/** Her at moment `t` (seconds) of her glide. */
export function queenWalkAt(t: number, look: QueenLook = QUEEN_PICK): { pose: Posed; idle: QueenIdle } {
  const B = queenBody(look);
  const st = queenStance(B);
  const k = B.tall / 60;
  const p = loop(t, QUEEN_WALK_LONG);
  // (two surges a loop: `lift` up and down with each, `lean` deepening a beat after the lift)
  const lift = Math.sin(TAU * 2 * p);
  const lean = Math.sin(TAU * 2 * p - 0.9);
  const HOVER = 2.4 * k;
  const BOB = 0.35 * k;
  const pose: Posed = {
    ...st,
    pz: st.pz + HOVER + BOB * lift,
    // (borne along, square to where she goes, leaning a little into it from her hips, her chest held up and her head level)
    yaw: st.yaw + 2, twist: st.twist - 2 + 1.0 * lean,
    pitch: 7 + 1.2 * lean, bend: -4 - 0.8 * lean, side: 0, roll: 0,
    faceTurn: -18, faceUp: 6 - 0.4 * lean, faceTilt: -1,
    // (her legs hanging together under the gown, toes down, trailing a little behind her hips, off the floor)
    lfx: -3.2 * k - 0.3 * k * lean, lfy: 0.8 * k, lfz: HOVER + BOB * lift - 0.6, lfp: 34, lft: 4, lk: 0,
    rfx: -4.2 * k - 0.3 * k * lean, rfy: -0.8 * k, rfz: HOVER + BOB * lift - 0.2, rfp: 40, rft: -4, rk: 0,
    // (her left arm reaching forward, the soul held out before her; her right fist at her side round the haft)
    lhIn: 0, lhx: 12.5 * k, lhy: 1.5 * k, lhz: -6.5 * k + 0.8 * k * lean, le: 18,
    // (her right fist as it holds the haft standing, raised, so the scythe is carried upright, its foot off the floor)
    rhIn: st.rhIn, rhx: st.rhx + 1.0 * k, rhy: st.rhy - 1.5 * k, rhz: st.rhz + 6.0 * k + 0.3 * k * lift, re: st.re,
  };
  return {
    pose,
    idle: {
      // (the scythe's head leaning back over her shoulder, a little out from her; its foot off the floor before her)
      haftLean: [-0.1 - 0.02 * lean, 0.1, 1],
      bladeGrow: BLADE_GROW,
      halo: (2 * p) % 1,
      haloAmp: 1.4,
      haloTrail: 1.6 + 0.3 * lean,
      palmRoll: -6,
      hem: (3 * p) % 1,
      hemAmp: 2.2,
      hemTrail: [-(3.2 + 0.8 * lean) * k, 0],
      skirtLoose: 1.0 * k,
      hemLift: 1.3 * k + 0.25 * k * lift,
      soul: { phase: p, long: QUEEN_WALK_LONG, size: 2.2, lean: -0.75 },
    },
  };
}

/** A picture of her (from in front, or from behind as the game has the heroes: the figure turned +90°). */
function drawn(at: { pose: Posed; idle: QueenIdle }, view: GameView, look: QueenLook): Drawn {
  const idle = view === 'back' ? { ...at.idle, bladeTurn: (at.idle.bladeTurn ?? 0) + BACK_TURN } : at.idle;
  return sculptQueen(look, 'front', view === 'back' ? 90 : 0, at.pose, idle);
}
export function queenIdleFrame(i: number, view: GameView, look: QueenLook = QUEEN_PICK): Drawn {
  return drawn(queenIdleAt(i / QUEEN_FPS, look), view, look);
}
export function queenWalkFrame(i: number, view: GameView, look: QueenLook = QUEEN_PICK): Drawn {
  return drawn(queenWalkAt(i / QUEEN_FPS, look), view, look);
}
