// THE QUARRY GOLEM DONE RIGHT: how he stands, and the three moments his stills are of (his moves come after them).
import { BOULDER, REST, golem } from './golem_right';
import { heap } from './golem_right_heap';
import type { Pose } from './mountain_solid';
import type { Shape } from './golem_right_stone';
/** HE STANDS: his weight on his left arm, the head a little to one side. */
export const STANDS: Pose = { ...REST, lf: 31, ll: 33, rf: 17, rl: -37, twist: 5, roll: 2.5, look: -7, nod: 2, af: -20, bf: -19, bend: 2, pine: -4 };
/** REARED UP before the blow: on his short hind legs, back bent the other way, both fists over him, his face still on the hero. */
export const REARED: Pose = { ...REST, x: 2, h: 33, lean: -58, bend: -22, neck: 9, nod: 40, twist: 4, lf: -16, ll: 19, lu: 119, rf: -19, rl: -21, ru: 117, lh: 1, rh: 1, open: -1, elb: 1.5, af: -6, al: 25, bf: -30, bl: -23, pine: -36, glow: 1.2, eyes: 1.4, jaw: 12 };
/** THE BOULDER over his head, in both arms, his back under it. */
export const HOLDS: Pose = { ...REST, x: 0, h: 28, lean: -50, bend: -16, neck: 6, nod: 34, lf: 4, ll: 20, lu: 100, rf: 2, rl: -21, ru: 99, lh: 1, rh: 1, open: 0.7, elb: 1.1, af: -4, al: 25, bf: -30, bl: -23, pine: -26, glow: 0.9, eyes: 1.4, jaw: 12, bo: 1, bx: 6, by: 0, bz: 104 + BOULDER * 0.62, br: -55 };
export const STILLS: Record<string, () => Shape> = { stand: () => golem(STANDS), rear: () => golem(REARED), holds: () => golem(HOLDS), heap };
