// THE MAGE'S NEW SWIPE+HOLD MOVE, THE BEAM: HER RUN WHILE IT POURS (his card "Build the six new swipe+hold moves"; the doc
// "Swipe+hold moves: a proposal"). His words of its films, 13 Dec 2026: “She should be able to move and beam at the same time”;
// “There is a beam animation somewhere for this game and it’s really good”, asked which: “Her tree's Beam”; and of her moving
// in it, slid along in her held pose: “No she doesn’t walk”.
//
// So her legs go while the rest of her is her tree's Beam's: the staff levelled in both hands, the back hand at her hip and the
// front well forward (moves3.ts BRACED, the beam held), her body leaning into it, her chin down along the staff, her coat blown
// back by it, the staff shaking in her hands. Her legs run as she runs in a fight (moves3.ts MAGE_BATTLE_GAIT), lower and shorter
// in the step, her feet gripping the floor at the pace the game walks her while it pours (70% of her run: TUNE.beamWalk): the
// game picks the picture by how far she has gone (BEAM_RUN_STRIDE a turn of it), and plays it backwards as she backs away.
// Her hips do not swing the staff: what they turn, her chest turns back (her aim stays still while her legs go).
import { GRIP_SPEED, RUN_STANCE, UNITS_PER_TILE, run } from './moves3';
import type { Gait, Move3 } from './moves3';
import { MU_BODY, MU_MOVES } from './mage_up_moves';

/** How long a turn of it takes (her run's), and how fast the game walks her in it (70% of her run). */
export const BEAM_RUN_PERIOD = 23 / 60;
export const BEAM_RUN_PACE = 0.7;
/** How far she goes in a turn of it (tiles): the game's frame is by how far she has gone. */
export const BEAM_RUN_STRIDE = GRIP_SPEED * BEAM_RUN_PACE * BEAM_RUN_PERIOD;

/** HOW SHE RUNS WITH THE BEAM POURING: her fight's run, low, braced into it; her arms the beam held's. */
const BEAM_GAIT: Gait = {
  reach: 8.5,
  push: 10,
  kick: 4.5,
  lean: 10,
  hunch: 7,
  sink: 4.4,
  bob: 0.6,
  hips: 4,
  // (no counter-swing: the chest takes back all the hips turn, so the staff holds its aim)
  counter: 0,
  yaw: -30,
  twist: -8,
  look: -3,
  arms: (swing, step) => ({
    rhIn: 0,
    rhx: 2,
    rhy: 0.5,
    rhz: -15 + 0.6 * Math.cos(step * Math.PI * 2),
    re: 0,
    lhIn: 3,
    lhx: 11.5,
    lhy: 0,
    lhz: 0,
    le: 0,
    wAz: 180,
    wEl: 180 + 1.2 * swing,
    draw: 2,
    gale: 1,
  }),
};

/** Her gait with its feet gripping the floor at the beam's pace (moves3.ts gripping, at BEAM_RUN_PACE of the game's run). */
function gripped(g: Gait, period: number): Gait {
  const k = (GRIP_SPEED * BEAM_RUN_PACE * UNITS_PER_TILE * RUN_STANCE * period) / (g.reach + g.push);
  return { ...g, reach: g.reach * k, push: g.push * k, kick: g.kick * Math.sqrt(k), bob: g.bob * Math.sqrt(k), sink: g.sink + Math.max(0, k - 1) * 4.5 };
}

/** THE BEAM, RUN WITH: a turn of it, BEAM_RUN_PERIOD long (made after the game's switches are set: her rest is the beam's). */
export function beamRun3(): Move3 {
  return {
    name: 'Beam, run with',
    held: 'staff',
    build: MU_BODY,
    rest: MU_MOVES.beam.rest,
    motion: run(gripped(BEAM_GAIT, BEAM_RUN_PERIOD), BEAM_RUN_PERIOD),
    stride: BEAM_RUN_STRIDE,
  };
}
