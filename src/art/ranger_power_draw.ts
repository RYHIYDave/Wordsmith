// THE RANGER'S NEW SWIPE+HOLD MOVE, THE POWER DRAW (his card "Build the six new swipe+hold moves"; his words, 13 Dec 2026: “I
// would say beam for mage, a power draw or barrage for the ranger”; the doc "Swipe+hold moves: a proposal": he draws, walking
// at 40%, one heavy arrow down the aim). Standing, he is his Snipe's own pictures (art/swap_moves_art.ts: drawn to his cheek,
// the draw deepening as it fills, a tremor at its fullest, the loose with force), baked with him. THESE are him WALKING WITH THE
// DRAW HELD (his words of the Mage's Beam slid along in her held pose: “No she doesn’t walk”, and “these are the kinds of things
// that I want in animations, actual movement and a feel of weight”):
//   his bow arm, his string hand and his body as his Snipe has them, at the anchor (ANCHOR: the draw at his cheek) or at its
//   fullest (DEEP: the string past his cheek, the bow bent further, sat lower and leaning back into it); his legs a hunter's
//   stalk under it, low and careful, the weight rolling heel to toe, each foot set down before the other leaves (a walk, not a
//   run: both feet on the floor between steps), his hips sinking onto each step and his bow holding still over them; the four
//   ways he can go while he faces his mark (moves3.ts WALKS: toward it, to his left, backing away, to his right), his steps
//   turned the way he goes; the feet gripping the floor at the pace the game walks him with it drawn (40% of his run): the game
//   picks the picture by how far he has gone, DRAW_WALK_STRIDE a turn of it.
import { GRIP_SPEED, UNITS_PER_TILE, WALKS } from './moves3';
import type { Move3 } from './moves3';
import { bonesAt, solve } from './skeleton';
import type { Bones, Key3, Posed } from './skeleton';
import { RU_BODY, RU_SHOT3 } from './ranger_up_moves';
import { ANCHOR, DEEP } from './swap_moves_art';

/** How long a turn of his stalk takes (two steps), and how fast the game walks him with the draw held (40% of his run). */
export const DRAW_WALK_PERIOD = 0.64;
export const DRAW_WALK_PACE = 0.4;
/** How far he goes in a turn of it (tiles): the game's picture is by how far he has gone. */
export const DRAW_WALK_STRIDE = GRIP_SPEED * DRAW_WALK_PACE * DRAW_WALK_PERIOD;

/** How a foot goes in his stalk: on the floor for STANCE of a turn (more than half: both down between steps), set down REACH before
 * his hips heel first (LAND degrees, toes up), flat, then rolled off its toes (OFF degrees) as the other takes him; carried
 * through low, CLEAR over the floor. His hips SINK below where he stands and dip BOB more onto each step. */
const STANCE = 0.6;
const LAND = -14;
const OFF = 36;
const CLEAR = 1.6;
const BOB = 0.7;
const KNEE = 4;

function smooth01(k: number): number {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
}

/** His stalk with the draw held at `upper`, going `angle` degrees from the way he faces (moves3.ts WALKS), a turn in `n` pictures. */
export function drawWalk(upper: Partial<Bones>, angle: number, n = 16): Move3 {
  const period = DRAW_WALK_PERIOD;
  // (how far a planted foot goes back under him while it is down: as far as the game carries him in that time)
  const travel = GRIP_SPEED * DRAW_WALK_PACE * UNITS_PER_TILE * STANCE * period;
  const reach = travel / 2;
  const rest = RU_SHOT3.rest;
  // (how far a foot's toe or heel stands off where its ankle is, tipped `deg`: so the foot rolls on the floor, not through it)
  const lifted = (deg: number): { dx: number; dz: number } => {
    const at = { ...rest, ...upper, lfx: 0, lfz: 0, lfp: 0 } as Posed;
    const flat = solve(RU_BODY, at);
    const tip = solve(RU_BODY, { ...at, lfp: deg } as Posed);
    const a = deg < 0 ? flat.heelL : flat.toeL;
    const b = deg < 0 ? tip.heelL : tip.toeL;
    return { dx: a[0] - b[0], dz: a[2] - b[2] };
  };
  const shapes = new Map<number, { dx: number; dz: number }>();
  const shape = (deg: number): { dx: number; dz: number } => {
    const k = Math.round(deg * 4) / 4;
    let r = shapes.get(k);
    if (!r) shapes.set(k, (r = lifted(k)));
    return r;
  };
  const foot = (phase: number): { x: number; z: number; pitch: number } => {
    const ph = ((phase % 1) + 1) % 1;
    if (ph < STANCE) {
      // (down: heel first, flat, then rolled off its toes as the other foot takes him)
      const u = ph / STANCE;
      const pitch = u < 0.18 ? LAND * (1 - smooth01(u / 0.18)) : u < 0.62 ? 0 : OFF * smooth01((u - 0.62) / 0.38);
      const k = shape(pitch);
      return { x: reach - travel * u + k.dx, z: k.dz, pitch };
    }
    // (carried through low, the toes coming up to meet the floor heel first)
    const v = (ph - STANCE) / (1 - STANCE);
    const pitch = v < 0.35 ? OFF * (1 - smooth01(v / 0.35)) * 1.2 : LAND * smooth01((v - 0.35) / 0.65);
    const from = reach - travel + shape(OFF).dx;
    const to = reach + shape(LAND).dx;
    const x = from + (to - from) * smooth01(v);
    return { x, z: CLEAR * Math.sin(Math.PI * v) + shape(pitch).dz, pitch };
  };
  const th = (angle * Math.PI) / 180;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  const U = { ...upper };
  for (const k of ['from', 'to', 'mixK', 'lh2', 'rh2']) delete (U as Record<string, unknown>)[k];
  const sink = -(U.pz ?? -6.6);
  const keys: Key3[] = [];
  for (let i = 0; i <= n; i++) {
    const ph = i / n;
    const l = foot(ph);
    const r = foot(ph + 0.5);
    // (his hips lowest just after each foot takes him, twice a turn; a little roll onto the foot that has him)
    const dip = Math.cos((2 * ph - 0.16) * Math.PI * 2);
    const lfx = l.x;
    const lfy = -2.2;
    const rfx = r.x;
    const rfy = 2.2;
    keys.push({
      at: ph * period,
      ease: 'lin',
      pose: {
        ...U,
        pz: -sink - BOB * (0.5 + 0.5 * dip),
        roll: (U.roll ?? 0) + 1.5 * Math.cos(ph * Math.PI * 2),
        // (his steps turned the way he goes; his toes pointing that way as they would)
        lfx: lfx * c - lfy * sn, lfy: lfx * sn + lfy * c, lfz: l.z, lfp: l.pitch * c, lft: 2, lk: KNEE,
        rfx: rfx * c - rfy * sn, rfy: rfx * sn + rfy * c, rfz: r.z, rfp: r.pitch * c, rft: -2, rk: -KNEE,
      },
    });
  }
  return { ...RU_SHOT3, name: `Power Draw: walking ${angle}`, motion: { keys, loop: 0 }, stride: DRAW_WALK_STRIDE };
}

/** His stalk with the draw at his cheek (0) or at its fullest (1), the four ways (WALKS order). */
export function drawWalks(level: 0 | 1): Move3[] {
  const upper = bonesAt([{ at: 0, pose: level === 0 ? ANCHOR : DEEP }], RU_SHOT3.rest, 0) as Partial<Bones>;
  return WALKS.map((a) => drawWalk(upper, a));
}
