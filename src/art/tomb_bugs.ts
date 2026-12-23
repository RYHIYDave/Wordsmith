// THE SCARABS ONE BY ONE, as the game moves them: a swarm is thirty-seven of these, each its own place, way and height, so that it truly runs
// round a pillar, climbs what it catches and is flung off beetle by beetle (godot/scripts/tombfolk/swarm.gd). One small sheet holds them all:
//   run    on the floor: 16 ways, 4 of its steps
//   climb  on something upright that faces the eye, its back to us: 8 ways over it, 2 steps
//   fly    wings out: 8 ways, 2 beats
//   back   on its back, its legs going: 4 ways, 3 kicks
// in three coats and two sizes. Lit the same whichever way they go: the light on their backs is polish.
import type { Px } from '../engine/px';
import { mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { scarabs } from './tomb_scarabs';
import type { Bug } from './tomb_scarabs';

export const BUG = { w: 72, h: 72, ax: 36, ay: 48 } as const;
export interface BugKind { name: 'run' | 'climb' | 'fly' | 'back'; ways: number; steps: number }
export const BUG_KINDS: readonly BugKind[] = [{ name: 'run', ways: 16, steps: 4 }, { name: 'climb', ways: 8, steps: 2 }, { name: 'fly', ways: 8, steps: 2 }, { name: 'back', ways: 4, steps: 3 }];
export const COATS = 3;
export const SIZES = [9.5, 12.5] as const;
/** `way` in ways of its kind, round from the screen's right, down first (the way a tile's x goes is between right and down). */
export function bug(kind: BugKind['name'], way: number, step: number, coat: number, size: number): Px {
  const K = BUG_KINDS.find((k) => k.name === kind) as BugKind;
  const a = (way / K.ways) * Math.PI * 2;
  const b: Bug = { at: [0, 0, 0.4], way: [1, 0, 0], up: [0, 0, 1], size: SIZES[size], open: 0, step: step / K.steps, coat };
  if (kind === 'run' || kind === 'fly') {
    // (yaw 90 is side-on to the right; the floor seen from above turns with it)
    b.way = [Math.cos(a), -Math.sin(a), kind === 'fly' ? 0.15 : 0];
    if (kind === 'fly') { b.at = [0, 0, 8]; b.open = 1; b.step = step / 2 + 0.25; }
  } else if (kind === 'climb') {
    // (its back to the eye: over an upright face it goes right, down, left, up)
    const out: V3 = norm([0, -1, 0.35]);
    b.up = out;
    b.way = norm([Math.cos(a), 0.35 * -Math.sin(a) * -0.3, -Math.sin(a)]);
    b.at = mul(out, 1);
    b.at = [b.at[0], b.at[1], 14];
  } else {
    b.way = [Math.cos(a), -Math.sin(a), 0];
    b.up = [0.12 * Math.sin(step * 2.1), 0.1, -1];
    b.at = [0, 0, SIZES[size] * 0.55];
  }
  return scarabs(90, [b], BUG).px;
}
