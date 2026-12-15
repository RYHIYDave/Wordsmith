// THE TROLL CHIEFTAIN'S BELT AND KILT, MENDED (art/f9_bosses_sculpt.ts chiefKilt; his redraw's figure, warchief8). His words, with a
// picture of him from behind on floor 9: “What is going on with his belt thing?  Did you not make sure that things don't clip”. His
// art rulebook (docs/art/RULEBOOK.md, how art is made and approved, rule 7): every boss, in every frame of every move, from in front
// and from behind, by tests that run every time: nothing passes through his body or what he wears.
// Light: no picture painted. Every frame of every list he is painted in (his stand, his walk, his smash, his death, struck, his slam,
// his war cry, his rush: 12, 12, 88, 61, 10, 79, 100, 79), at the pose it is painted from (the same pose from all eight of his sides:
// a side only turns the camera), measured against the very solids his sculpt lays (`primDist`, the sculpt's own measure):
//   THE KILT: no point of any flap (every corner of every sheet of it, the middle of every edge and of every face) within KILT_MARGIN
//     of his thighs, shins, feet, hips or belly, counting the hide's own thickness; none under the floor.
//   THE BELT: its middle line never inside his hips, belly, thighs or shins (its inside sunk into him by no more than its own thickness); its
//     inside never off him by more than BELT_GAP at the middle of its height, and sunk into him where its band is nearest him, all
//     the way round, so that no gap shows between it and him; never under the floor.
// @ts-ignore
import { test } from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
import { KILT_BELT, KILT_THICK, chiefKilt, chiefKiltSolids } from '../src/art/f9_bosses_sculpt';
import type { ChiefPose } from '../src/art/f9_bosses_sculpt';
import { CHIEF_MOVES, CHIEF_PLAY, chiefRedrawn } from '../src/art/f9_bosses_moves';
import type { ChiefShown } from '../src/art/f9_bosses_moves';
import { F9_DIE_FPS, F9_FPS } from '../src/art/f9_bosses_art';
import { primDist } from '../src/dev/sculpt';
import type { Prim } from '../src/dev/sculpt';
import type { V3 } from '../src/art/skeleton';

/** How far every point of the kilt's hide is kept out of him, beyond its own thickness. */
const KILT_MARGIN = 0.5;
/** How far the belt's inside may stand off him at most at the middle of its height (his own lengths: a pixel or so; and at the height
 * of its band nearest him, none: sunk into him all the way round). */
const BELT_GAP = 1.5;

/** Every frame he is painted in, list by list, in the bake's order (art/bestiary.ts framesOf), and the pose each is painted from. */
function lists(): { name: string; poses: ChiefPose[] }[] {
  const n = (k: ChiefShown, count: number, fps: number): { name: string; poses: ChiefPose[] } => ({ name: k, poses: Array.from({ length: count }, (_, i) => chiefRedrawn(k, i / fps)) });
  const move = (k: keyof typeof CHIEF_MOVES) => n(k, Math.round(CHIEF_MOVES[k].long * F9_FPS) + 1, F9_FPS);
  return [
    n('idle', CHIEF_PLAY.idle.frames, CHIEF_PLAY.idle.fps),
    n('walk', CHIEF_PLAY.walk.frames, CHIEF_PLAY.walk.fps),
    move('smash'),
    n('die', Math.round(CHIEF_PLAY.dies * F9_DIE_FPS) + 1, F9_DIE_FPS),
    n('reel', Math.round(CHIEF_PLAY.reel * F9_FPS) + 1, F9_FPS),
    move('slam'),
    move('warcry'),
    move('rush'),
  ];
}

const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const mid3 = (a: V3, b: V3, c: V3): V3 => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];

test('his lists as the bake takes them: 12, 12, 88, 61, 10, 79, 100, 79 frames', () => {
  assert.deepEqual(lists().map((l) => l.poses.length), [12, 12, 88, 61, 10, 79, 100, 79]);
});

test('EVERY FRAME OF EVERY LIST: no flap of his kilt in his legs, his hips or his belly, none under the floor; his belt snug on him', () => {
  const lines: string[] = [];
  let all = Infinity;
  let floor = Infinity;
  let beltIn = Infinity;
  let beltOff = -Infinity;
  for (const l of lists()) {
    let worst = Infinity;
    let at = '';
    let low = Infinity;
    let bIn = Infinity;
    let bOff = -Infinity;
    let bSunk = -Infinity;
    l.poses.forEach((Q, i) => {
      const S = chiefKiltSolids(Q);
      const solids: [string, Prim][] = [['hips', S.hips], ['belly', S.belly], ...S.thighs.map((p, k) => [k ? 'right thigh' : 'left thigh', p] as [string, Prim]), ...S.shins.map((p, k) => [k ? 'right shin' : 'left shin', p] as [string, Prim]), ...S.feet.map((p, k) => [k ? 'right foot' : 'left foot', p] as [string, Prim])];
      const K = chiefKilt(Q);
      // THE KILT: every corner, every edge's middle, every face's middle
      const pts: V3[] = [];
      const tri = (a: V3, b: V3, c: V3): void => {
        pts.push(a, b, c, mid(a, b), mid(b, c), mid(c, a), mid3(a, b, c));
      };
      for (const f of K.flaps) {
        const R = f.rows;
        for (let r = 0; r + 1 < R.length; r++) for (let c = 0; c + 1 < R[r].length; c++) {
          tri(R[r][c], R[r][c + 1], R[r + 1][c + 1]);
          tri(R[r][c], R[r + 1][c + 1], R[r + 1][c]);
        }
        for (const [a, b, c] of f.hem) tri(a, b, c);
      }
      for (const p of pts) {
        for (const [name, s] of solids) {
          const d = primDist(s, p) - KILT_THICK;
          if (d < worst) {
            worst = d;
            at = `frame ${i}, ${name}`;
          }
        }
        low = Math.min(low, p[2] - KILT_THICK);
      }
      // THE BELT: its middle line, each piece of it and between them
      const body: Prim[] = [S.hips, S.belly, ...S.thighs, ...S.shins];
      const ring = K.belt.map((g) => g.c);
      const off = (p: V3): number => Math.min(...body.map((s) => primDist(s, p)));
      for (let k = 0; k < ring.length; k++) {
        for (const p of [ring[k], mid(ring[k], ring[(k + 1) % ring.length])]) {
          const d = off(p);
          bIn = Math.min(bIn, d);
          bOff = Math.max(bOff, d - KILT_BELT.thick);
          // (and at the height of its band nearest him, its inside sunk into him: it touches him all the way round)
          const near = Math.min(...[-0.7, 0, 0.7].map((u) => off([p[0], p[1], p[2] + u * KILT_BELT.high])));
          bSunk = Math.max(bSunk, near - KILT_BELT.thick);
          low = Math.min(low, p[2] - KILT_BELT.high);
        }
      }
    });
    lines.push(`${l.name} (${l.poses.length}): the kilt ${worst.toFixed(2)} out of him at its nearest (${at}); ${low.toFixed(2)} over the floor at its lowest; the belt's middle ${bIn.toFixed(2)} out of him at its deepest, its inside ${bOff.toFixed(2)} off him at its farthest at its middle, ${bSunk.toFixed(2)} at the height it is nearest him`);
    assert.ok(worst >= KILT_MARGIN, `${l.name}: a flap of his kilt ${worst.toFixed(2)} out of him (${at}): less than ${KILT_MARGIN}`);
    assert.ok(low >= 0, `${l.name}: his kilt or belt ${low.toFixed(2)} under the floor`);
    assert.ok(bIn >= 0, `${l.name}: his belt's middle ${bIn.toFixed(2)} inside him`);
    assert.ok(bOff <= BELT_GAP, `${l.name}: his belt ${bOff.toFixed(2)} off him at its middle`);
    assert.ok(bSunk <= 0, `${l.name}: his belt ${bSunk.toFixed(2)} off him at the height it is nearest him`);
    all = Math.min(all, worst);
    floor = Math.min(floor, low);
    beltIn = Math.min(beltIn, bIn);
    beltOff = Math.max(beltOff, bOff);
  }
  console.log(lines.join('\n'));
  console.log(`ALL: the kilt ${all.toFixed(2)} out of him at its nearest (at least ${KILT_MARGIN}), ${floor.toFixed(2)} over the floor; the belt's middle ${beltIn.toFixed(2)} out of him, its inside ${beltOff.toFixed(2)} off him (at most ${BELT_GAP})`);
});

test('his kilt flung out as he whirls (the smash), hanging as he stands', () => {
  const smash = Array.from({ length: 88 }, (_, i) => chiefRedrawn('smash', i / F9_FPS));
  const flung = smash.filter((p) => Math.abs(p.fling ?? 0) > 0.6);
  assert.ok(flung.length >= 8, `flung in ${flung.length} frames of the whirl`);
  // (flung: its hem out from him further than as he stands)
  const spread = (Q: ChiefPose): number => {
    const K = chiefKilt(Q);
    const c: V3 = [-2 + Q.hip[0], Q.hip[1], 0];
    let s = 0;
    for (const f of K.flaps) {
      const h = f.rows[f.rows.length - 1][1];
      s += Math.hypot(h[0] - c[0], h[1] - c[1]);
    }
    return s / K.flaps.length;
  };
  const still = spread(chiefRedrawn('idle', 0));
  for (const p of flung) assert.ok(spread(p) > still + 4, `flung, its hem ${spread(p).toFixed(1)} out (standing, ${still.toFixed(1)})`);
});
