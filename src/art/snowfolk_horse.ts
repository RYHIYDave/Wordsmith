// THE HIGH HORSE: it was rearing when the ice took it, and it still is. It walks on two legs, stiff, high over everybody, its rider small
// along its neck, and drops all of its weight. Its moves: snowfolk_moves.ts.
import { add } from './skeleton';
import type { V3 } from './skeleton';
import { Fig, hash, seg } from './snow_kit';
import type { Canvas } from './snow_kit';
import { SIT, buildHorse } from './snow_army';
import type { HorseLook, ManLook, Shot } from './snow_army';
import { clearIce, drip, end, glass } from './snowfolk_kit';

export const HIGH_CANVAS: Canvas = { w: 560, h: 500, ax: 280, ay: 350 };
export interface HighPose { rear: number; neck: number; hoof: readonly [V3, V3, V3, V3]; lift: number; roll: number; seat: number; rider: Partial<ManLook>; awake: boolean; drips?: boolean; whole?: boolean }
export const HIGH_K = 1.12;
export function highHorse(yaw: number, P: HighPose, seed = 7, C: Canvas = HIGH_CANVAS): Shot {
  const g = new Fig(yaw, undefined, HIGH_K);
  const L: HorseLook = {
    rear: P.rear, neck: P.neck, hoof: P.hoof, lift: P.lift, roll: P.roll, seat: P.seat, seed, ice: 0, hair: 1, awake: P.awake, drips: !!P.drips, riderK: 0.86, sits: 6,
    rider: { kind: 'officer', hat: 'cap', coat: 'gold', girth: 1, ...SIT, seed: 5, ice: 0, plain: true, drips: !!P.drips, eyes: P.awake ? 'awake' : 'shut', wind: [-0.8, 0.1, 0.3], ...P.rider },
  };
  const b = buildHorse(g, L);
  // THE ICE THAT KEEPS IT UP: a breastplate of it from throat to belly, grown down in great teeth; round its hocks, two boots of it
  const M = glass(g, [], seed, { size: 9 }), B = b.B, cl = clearIce(g);
  for (const [f, l, u, x, y, z, t] of [[22, 0, 38, 4.5, 8, 9, 12], [16, 2, 30, 9, 7, 4.5, -8], [7, -2, 28.5, 8, 7, 4.2, 14], [-3, 1, 29, 7, 6.5, 3.6, -10], [23, 0, 48, 3.8, 6, 6, 20]] as const) g.box(M, 'breast', [f, l, u], [x, y, z], 1.2, 1, undefined, seg([f, l, u], t, t * 0.6, t, [0, 0, 0], B));
  for (let i = 0; i < 9; i++) { const p = B.to([22 - i * 3.4, (hash(i, 1, seed) - 0.5) * 13, 27]); drip(g, cl, p, Math.min(Math.max(1, g.whole.to(p)[2] - 2), (8 + hash(i, 2, seed) * 15) * (P.drips ? 1 : 0.6)), 1.9); }
  if (P.drips) for (let i = 0; i < 5; i++) drip(g, cl, b.N.to([24 - i * 3, (i % 2) * 5 - 2.5, 52 - i * 1.5]), 5 + hash(i, 3, seed) * 9, 1.3);
  [2, 3].forEach((n) => { const h = P.hoof[n] as V3; for (let i = 0; i < 6; i++) g.box(M, 'boot' + n, add(h, [-1 + (hash(i, n, 1) - 0.5) * 9, (hash(i, n, 2) - 0.5) * 8, 4 + hash(i, n, 3) * 8]), [4.4, 4, 4.5], 0.8, 0.5, undefined, seg(h, hash(i, n, 4) * 40, hash(i, n, 5) * 40, hash(i, n, 6) * 90)); });
  return end(g, C, true, { tip: P.hoof[0] as V3, mouth: b.mouth, chest: B.to([16, 0, 42]) });
}
