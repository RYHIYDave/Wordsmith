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
// larger than standing (bladeGrow). Seen from behind (BACK_HAND, BACK_FOOT) she holds it in close at her right side, her arm
// bent from the shoulder, its elbow out, her fist round the haft, the whole scythe tilted out so its blade (turned, BACK_TURN)
// stands clear of her; and her halo is turned to face the eye there (BACK_HALO_YAW), a ring of bones round her head.
//
// THE WALK, HER GLIDE (a loop of a second and a sixteenth, thirty-two pictures; a flier, Movement 8's exception: her feet are
// off the floor and never land): she is borne along at a hero's speed (the game's 4.6 tiles a second), barely over the floor,
// floating, never stepping; regal, her chest and chin up, never hunched. Two surges a loop, as big as they will go (Animations 1),
// and everything loose following a beat behind (Movement 4): she leans hard into each from her hips, her shoulders turning
// with it; her gown streams out behind her and ripples hard, its hem swept back, a dark cyan mist shed from under it and left
// on the floor behind her; her feather collar is blown back and settles; the bones of her halo trail and drift; her scythe,
// carried upright in her right fist, swings back and forward with its weight; her left arm reaches forward with the soul, its
// flame streaming back. Her steps are hidden: her legs hang together under the gown, toes down.

import { solve } from '../art/skeleton';
import type { Posed, V3 } from '../art/skeleton';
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

/**
 * SEEN FROM BEHIND (the game's back view: her figure turned a quarter round, seen over her right shoulder): her scythe in close
 * at her right side, her right arm hanging from the shoulder, bent at the elbow, her fist round the haft before her right
 * shoulder at her breast's height; the haft leaning out a little from its foot by her right foot, so its blade (turned out,
 * BACK_TURN) stands clear of her. Measured in her own way forward and to her left (`along`), from her place on the floor.
 */
const BACK_HAND = { fwd: 2.5, left: -10, up: 40, re: -90 };
const BACK_FOOT = { fwd: 0.5, left: -7.5 };
/** Her halo turned toward her right seen from behind, so that it faces the eye there as it does from in front. */
export const BACK_HALO_YAW = -85;
/** A point `fwd` along her way forward and `left` to her left, `up` off the floor, as she stands. */
function along(look: QueenLook, fwd: number, left: number, up: number): V3 {
  const B = queenBody(look);
  const s = solve(B, queenStance(B));
  const f = s.hips[0];
  const l = s.hips[1];
  return [f[0] * fwd + l[0] * left, f[1] * fwd + l[1] * left, up];
}

/** Her at moment `t` (seconds) of her idle: her pose, and what her idle sets as she is drawn. */
export function queenIdleAt(t: number, look: QueenLook = QUEEN_PICK, view: GameView = 'front'): { pose: Posed; idle: QueenIdle } {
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
  if (view === 'back') {
    // (seen from behind: her scythe in at her side, her arm bent round to it; her fist rising a little with her breath)
    const h = along(look, BACK_HAND.fwd * k, BACK_HAND.left * k, BACK_HAND.up * k + 0.5 * k * breath);
    Object.assign(pose, { rhIn: 2, rhx: h[0], rhy: h[1], rhz: h[2], re: BACK_HAND.re });
  }
  return {
    pose,
    idle: {
      haftFoot: view === 'back' ? along(look, BACK_FOOT.fwd * k, BACK_FOOT.left * k, 0) : queenHaftFoot(look),
      // (her habit: the scythe turned slowly in her fist, out and back; the light running down its blade as it comes back)
      bladeTurn: 22 * Math.sin(TAU * p),
      glint: p > 0.3 && p < 0.7 ? ((p - 0.3) / 0.4) * 1.4 - 0.2 : undefined,
      bladeGrow: BLADE_GROW,
      halo: p,
      haloAmp: 1.0,
      haloYaw: view === 'back' ? BACK_HALO_YAW : 0,
      palmRoll: 16 * Math.sin(TAU * p),
      hem: p,
      hemAmp: 1.2,
      soul: { phase: p, long: QUEEN_IDLE_LONG, size: 1.8 + 0.6 * breath },
    },
  };
}

/** Her at moment `t` (seconds) of her glide. */
export function queenWalkAt(t: number, look: QueenLook = QUEEN_PICK, view: GameView = 'front'): { pose: Posed; idle: QueenIdle } {
  const B = queenBody(look);
  const st = queenStance(B);
  const k = B.tall / 60;
  const p = loop(t, QUEEN_WALK_LONG);
  // (two surges a loop: `surge` her float up and down with each, `lean` deepening a beat after it; what hangs off her lags
  // further behind: `lag` the scythe's sway and the feathers, `late` her halo and the hem)
  const at = (d: number): number => Math.sin(TAU * 2 * p - d);
  const surge = at(0);
  const lean = at(0.9);
  const lag = at(1.7);
  const late = at(2.4);
  const HOVER = 2.4 * k;
  const pose: Posed = {
    ...st,
    pz: st.pz + HOVER + 0.8 * k * surge,
    // (borne along, square to where she goes, leaning hard into it from her hips; her chest held up and her chin up against the
    // lean: never hunched)
    yaw: st.yaw + 2, twist: st.twist - 2 + 4.5 * lean,
    pitch: 18 + 6 * lean, bend: -10 - 3.5 * lean, side: 3 * lag, roll: 0,
    faceTurn: -16, faceUp: 14 - 3 * lean, faceTilt: -1 + 3 * lag,
    // (her legs hanging together under the gown, toes down, trailing behind her hips, off the floor)
    lfx: -4.2 * k - 0.5 * k * lean, lfy: 0.8 * k, lfz: HOVER + 0.8 * k * surge - 0.6, lfp: 50, lft: 4, lk: 0,
    rfx: -5.2 * k - 0.5 * k * lean, rfy: -0.8 * k, rfz: HOVER + 0.8 * k * surge - 0.2, rfp: 54, rft: -4, rk: 0,
    // (her left arm reaching forward, the soul held out before her, rising and falling with the surge)
    lhIn: 0, lhx: 12.5 * k, lhy: 1.5 * k, lhz: -6.0 * k + 2.0 * k * lean, le: 18 + 8 * lag,
    // (her right fist as it holds the haft standing, raised, so the scythe is carried upright, its foot off the floor; swaying
    // with her, a beat behind)
    rhIn: st.rhIn, rhx: st.rhx + 1.0 * k + 0.8 * k * lag, rhy: st.rhy - 1.5 * k, rhz: st.rhz + 6.0 * k + 0.9 * k * surge, re: st.re,
  };
  if (view === 'back') {
    // (seen from behind: the scythe carried in at her side, her arm bent round to it)
    const h = along(look, (BACK_HAND.fwd + 1.0 + 0.8 * lag) * k, BACK_HAND.left * k, BACK_HAND.up * k + HOVER + 0.8 * k * surge);
    Object.assign(pose, { rhIn: 2, rhx: h[0], rhy: h[1], rhz: h[2], re: -80 });
  }
  return {
    pose,
    idle: {
      // (the scythe's head leaning back over her shoulder with her speed, swinging back and forward with each surge, a beat
      // behind her; seen from behind leaning out from her too, so its blade stands clear)
      haftLean: view === 'back' ? [0.08 - 0.16 * lag, -0.14 + 0.06 * late, 1] : ONE_HOLD ? [GLIDE_LEAN + FOOT_BACK / 45 - GLIDE_SWAY * lag, -GLIDE_OUT + 0.08 * late, 1] : [-0.16 - 0.2 * lag, 0.1 + 0.08 * late, 1],
      bladeGrow: BLADE_GROW,
      // (the bones of her halo blown back and drifting, settling after each surge)
      halo: (2 * p) % 1,
      haloAmp: 1.8,
      haloTrail: 2.6 + 2.0 * late,
      haloYaw: view === 'back' ? BACK_HALO_YAW : 0,
      featherLag: 2.6 + 2.2 * lag,
      palmRoll: -6,
      // (her gown: its hem swept back and rippling hard, a tongue of it streaming out behind her, the mist off it left behind)
      hem: (4 * p) % 1,
      hemAmp: 3.2,
      hemTrail: [-(4.8 + 2.4 * late) * k, 0.4 * k * lag],
      skirtLoose: 1.8 * k,
      hemLift: 1.0 * k + 0.5 * k * surge,
      stream: { phase: (3 * p) % 1, long: 14 * k, amp: 2.8 * k, mist: (2 * p) % 1 },
      soul: { phase: p, long: QUEEN_WALK_LONG, size: 2.3, lean: -0.95 },
    },
  };
}

/**
 * ONE HOLD OF HER SCYTHE, FROM EVERY SIDE (his words, 18 Dec 2026: “Her scythe doesn’t look right as she turns”). Till now she had
 * two: from in front, the scythe planted out at her right side, its blade sweeping out behind her; from behind, re-gripped in close,
 * its haft leaning out and its blade turned 75 degrees more. Turning from the one to the other, the scythe jumped and its blade
 * swapped sides; and the game, which mirrors a hero's two pictures for its other facings, put it in her left hand. Now she holds it
 * one way, as from in front, whichever way she faces: her right fist, the haft planted at her right side (carried, gliding), and
 * her blade turned HOLD_TURN in her fist. (18 Dec, the dispatcher's eye on each side alone at 12 times: from side-on right the
 * blade lay across her face, and from side-on left there was no scythe and no face. So: the scythe TALLER THAN SHE IS (HAFT_TALL),
 * its blade laid nearly flat (BLADE_FLAT), turned back behind her (HOLD_TURN -60: measured, of -80 to +40, the turn that keeps it
 * furthest off her head from all eight sides), her fist held a little out (FIST_OUT) so the haft leans out past her face, and her
 * face turned less toward the eye (FACE_TURN), lit from the upper left whichever way she faces (sculpt_necromancer.ts `faceFlip`).)
 * Her halo stays on her head as she turns, as all of her does. `ONE_HOLD` false: as she was (her two holds), for the pictures before.
 */
export let HOLD_TURN = -90;
/** (for the measures) Her blade's turn in her fist as held. */
export function setHold(turn: number): void {
  HOLD_TURN = turn;
}
/** (ONE_HOLD) Her habit's turn of the scythe in her fist, as much of it as is kept: all of it (her blade lies flat now, and is
 * never edge on, whatever way it is turned). */
export let HABIT_KEEP = 0.5;
export function setHabit(h: number): void {
  HABIT_KEEP = h;
}
/** (ONE_HOLD) How far the scythe swings back and forward in her fist as she glides (its lean's change along her way, a beat behind
 * each surge): 0.06, of the 0.2 drawn till now. The haft is one stick in her fist (it never slides), but a swing toward and away
 * from the eye lengthens and shortens it on the screen: at 0.2 by 15%, which the second check first read as the haft sliding. */
export const GLIDE_SWAY = 0.06;
/** (ONE_HOLD) Her hands drawn bigger, so that at the game's size her fist on the haft is at least 5 picture pixels across, as the
 * dispatcher's ruling on hands asks of a hero known by what she holds (18 Dec 2026; the Brawler's fist is about 7 by 8). */
export let HAND_GROW = 1.6;
export function setHandGrow(k: number): void {
  HAND_GROW = k;
}
/** (ONE_HOLD) Gliding, her scythe carried leaning a little forward, into where she goes (it leaned back over her shoulder, -0.16, and
 * so, seen side on and taller, across her head). */
export const GLIDE_LEAN = 0.06;
/** (ONE_HOLD) Her scythe TALLER THAN SHE IS (a reaper's scythe stands taller than its bearer): its head over the floor, times her
 * height (1.15 as drawn till now, at her cheek): over her crown and her halo, so that its blade rides clear over her head and
 * shoulders and is seen whole from every side, never across her face. */
export let HAFT_TALL = 1.5;
export function setHaftTall(t: number): void {
  HAFT_TALL = t;
}
/** (ONE_HOLD) Her blade laid flatter (0 on edge, as drawn; 1 flat): the eye looks down on her, so a blade lying level is never
 * seen edge on, from any side. */
export const BLADE_FLAT = 0.85;
/** (ONE_HOLD) Her face's turn off her way forward, degrees: -14 (standing she had -32, toward the eye from in front, which turned it
 * away into the picture seen side-on from her left; gliding -16). Of -14, -4 and +6 looked at side by side, -14 shows her face
 * best from in front, and from both side-on views a pale profile as well as the others (her face lit from the upper left on every
 * side now, sculpt_necromancer.ts `faceFlip`). Then (the second checker, 1d5a60bb: from side-on left her crown hid her face) her
 * face set straight ahead, 0: of -45 to +40 looked at at six times from both side-on views, 0 shows the most of her pale cheek
 * under her crown from her left while keeping it from her right; turned further left her halo comes round over it. */
export let FACE_TURN = 0;
export function setFaceTurn(t: number): void {
  FACE_TURN = t;
}
/** (ONE_HOLD) Her right fist held further out to her right (picture units, her haft's foot where it stood), so that her taller
 * haft leans out from her, its head clear of her face. */
export let FIST_OUT = 19;
/** (ONE_HOLD) How much longer the haft runs on below her fist, so that with her fist held out (FIST_OUT 19) its foot still
 * stands on the floor (without it, it was held 2.7 to 2.9 off it). */
export const HAFT_DOWN = 2.4;
export function setFistOut(o: number): void {
  FIST_OUT = o;
}
/** (ONE_HOLD) Her right fist held further forward (picture units), so that seen side-on from her right the haft stands before her
 * face, not across it. */
export const FIST_FWD = 3;
export let ONE_HOLD = true;
export function setOneHold(on: boolean): void {
  ONE_HOLD = on;
}

/** A picture of her (from in front, or from behind as the game has the heroes: the figure turned +90°). */
function drawn(at: { pose: Posed; idle: QueenIdle }, view: GameView, look: QueenLook): Drawn {
  if (ONE_HOLD) return sculptQueen(look, 'front', view === 'back' ? 90 : 0, posed(at.pose), held(at.idle, view === 'back' ? 90 : 0));
  const idle = view === 'back' ? { ...at.idle, bladeTurn: (at.idle.bladeTurn ?? 0) + BACK_TURN } : at.idle;
  return sculptQueen(look, 'front', view === 'back' ? 90 : 0, at.pose, idle);
}
/** (ONE_HOLD) How far her scythe's foot follows her fist where she holds it out (FIST_OUT, FIST_FWD): at 1 the haft stands as
 * upright as it stood before her fist went out, so that its top does not lean toward the eye from her right side-on (there a
 * haft leaning toward the eye is drawn shorter, and its blade came down across her crown). */
export let FOOT_FOLLOW = 0.5;
export function setFootFollow(f: number): void {
  FOOT_FOLLOW = f;
}
/** (ONE_HOLD) How far behind her fist her scythe's foot stands, so that the haft's top leans forward, ahead of her crown. Of
 * FOOT_FOLLOW 0 to 1 and FOOT_BACK 0 to 12 looked at from in front, toward you and side-on right: further forward or more
 * upright lifts the blade off her crown from side-on right but brings the haft across her face from in front; 0.5 and 3 keep
 * both clear. */
export let FOOT_BACK = 3;
export function setFootBack(b: number): void {
  FOOT_BACK = b;
}
/** (ONE_HOLD) Gliding, how far her scythe's top leans out to her right (it leaned 0.08; out to her right is toward the eye from her
 * right side-on, where a haft leaning toward the eye is drawn shorter and its blade came down over her crown). Of 0.08, 0.03 and
 * -0.02 looked at gliding from in front, toward you and side-on right, -0.02 lifts the blade off her crown and keeps the haft
 * left of her face from in front. */
export let GLIDE_OUT = -0.02;
export function setGlideOut(o: number): void {
  GLIDE_OUT = o;
}
/** (ONE_HOLD) What her idle sets, her blade turned in her fist and her halo fixed on her head, her scythe's foot set, for her turned `spin`. */
function held(idle: QueenIdle, spin: number, look: QueenLook = QUEEN_PICK): QueenIdle {
  const k = queenBody(look).tall / 60;
  const f = idle.haftFoot;
  const haftFoot: V3 | undefined = f ? [f[0] + (FIST_FWD * FOOT_FOLLOW - FOOT_BACK) * k, f[1] - FIST_OUT * k * FOOT_FOLLOW, f[2]] : undefined;
  return { ...idle, haftFoot, bladeTurn: (idle.bladeTurn ?? 0) * HABIT_KEEP + HOLD_TURN, haloYaw: idle.haloYaw, haftTall: HAFT_TALL, haftDown: HAFT_DOWN, bladeFlat: BLADE_FLAT, handGrow: HAND_GROW, handMarks: true };
}
/** (ONE_HOLD) Her pose as held: her face turned FACE_TURN, as little off her way forward as lets it be seen from in front, so that
 * from both side-on views she shows a profile with its lit eye. */
function posed(pose: Posed, look: QueenLook = QUEEN_PICK): Posed {
  const k = queenBody(look).tall / 60;
  return { ...pose, faceTurn: FACE_TURN, rhy: pose.rhy - FIST_OUT * k, rhx: pose.rhx + FIST_FWD * k };
}
export function queenIdleFrame(i: number, view: GameView, look: QueenLook = QUEEN_PICK): Drawn {
  return drawn(queenIdleAt(i / QUEEN_FPS, look, ONE_HOLD ? 'front' : view), view, look);
}
export function queenWalkFrame(i: number, view: GameView, look: QueenLook = QUEEN_PICK): Drawn {
  return drawn(queenWalkAt(i / QUEEN_FPS, look, ONE_HOLD ? 'front' : view), view, look);
}

/**
 * HER FROM ANY SIDE (docs/mockups/heroes6_idles/necromancer_turn.ts): picture `i` of her idle or her glide, her truly turned
 * `spin` degrees to her left before the game's camera (art/warrior_up.ts WU_SPIN: 0 the game's front, 90 its back, none a
 * mirror), her scythe held one way from every side (ONE_HOLD). With ONE_HOLD off, as she was drawn till now: two holds of her
 * scythe, one for in front and one for behind, a side taking the hold of the nearer of the two.
 */
export function queenSideFrame(kind: 'idle' | 'walk', i: number, spin: number, look: QueenLook = QUEEN_PICK): Drawn {
  const t = i / QUEEN_FPS;
  const r = (spin * Math.PI) / 180;
  const view: GameView = ONE_HOLD ? 'front' : Math.cos(r) >= Math.cos(r - Math.PI / 2) ? 'front' : 'back';
  const at = kind === 'idle' ? queenIdleAt(t, look, view) : queenWalkAt(t, look, view);
  if (ONE_HOLD) return sculptQueen(look, 'front', spin, posed(at.pose), held(at.idle, spin));
  const idle = view === 'back' ? { ...at.idle, bladeTurn: (at.idle.bladeTurn ?? 0) + BACK_TURN } : at.idle;
  return sculptQueen(look, 'front', spin, at.pose, idle);
}

