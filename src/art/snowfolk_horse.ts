// THE HIGH HORSE: it was rearing when the ice took it, and it still is. It walks on two legs, stiff, high over everybody, its rider along
// its neck, and drops all of its weight.
import { add } from './skeleton';
import type { V3 } from './skeleton';
import { Fig, hash, seg } from './snow_kit';
import type { Canvas } from './snow_kit';
import { SIT, buildHorse } from './snow_army';
import type { HorseLook, Shot } from './snow_army';
import { clearIce, drip, end, glass, iceOf } from './snowfolk_kit';
import type { State } from './snowfolk_kit';

export const HIGH_CANVAS: Canvas = { w: 460, h: 440, ax: 230, ay: 330 };
type Pose = Omit<HorseLook, 'seed' | 'ice'>;
const RIDER = { kind: 'officer', hat: 'cap', coat: 'gold', girth: 1, ...SIT } as const;
const HIGH: Readonly<Record<State, Pose>> = {
  ice: { rear: 66, neck: 40, hoof: [[21, -7, 88], [27, 7, 66], [-24, -8, 3], [-7, 8, 3]], seat: -4, rider: { ...RIDER, hips: [14, 0, 0], chest: [26, 0, 0], head: [-14, 0, -20], handR: [-3, -21, 56], arm: [-0.5, -0.35, 0.8], handL: [16, 5, 50], shout: 1 } },
  awake: { rear: 70, neck: 30, hoof: [[30, -7, 78], [19, 7, 96], [-4, -12, 3], [-27, 11, 4]], seat: -2, rider: { ...RIDER, hips: [16, 0, 0], chest: [28, 0, -6], head: [-22, 0, -16], handR: [4, -20, 60], arm: [-0.3, -0.35, 0.9], handL: [16, 5, 50], shout: 1 } },
  // (down: its fore legs driven out from under it, its breast and all that ice on the ground, the haunches still coming; the rider over its neck)
  blow: { rear: -24, neck: -58, hoof: [[42, -13, 3], [33, 14, 3], [-46, -10, 17], [-35, 10, 5]], seat: -14, rider: { ...RIDER, hips: [16, 0, 0], chest: [30, 0, 10], head: [-34, 0, -6], handR: [26, -15, 50], arm: [0.85, -0.3, -0.1], handL: [16, 5, 40], shout: 1 } },
};
export const HIGH_K = 1.12;
export function highHorse(yaw: number, st: State, seed = 7, C: Canvas = HIGH_CANVAS): Shot {
  const g = new Fig(yaw, undefined, HIGH_K);
  const ice = iceOf(st);
  const L = HIGH[st];
  const b = buildHorse(g, { ...L, seed, ice, hair: 1, awake: st !== 'ice', rider: { ...L.rider!, seed: 5, ice, eyes: st === 'ice' ? 'shut' : 'awake' } });
  // THE ICE THAT KEEPS IT UP: a breastplate of it from throat to belly, grown down in great teeth; round its hocks, two boots of it
  const M = glass(g, [], seed, { size: 9 });
  const B = b.B;
  for (const [f, l, u, x, y, z] of [[22, 0, 40, 5.5, 8, 9], [17, 0, 32, 9, 8, 5], [7, 0, 29.5, 9, 7.5, 4.6], [-3, 0, 29.5, 8, 7, 4], [23, 0, 49, 4.6, 6, 6]] as const) g.ell(M, 'breast', [f, l, u], [x, y, z], 2.4, undefined, seg([f, l, u], 0, 0, 0, [0, 0, 0], B));
  const cl = clearIce(g);
  for (let i = 0; i < 9; i++) { const p = B.to([22 - i * 3.4, (hash(i, 1, seed) - 0.5) * 13, 27]); drip(g, cl, p, (8 + hash(i, 2, seed) * 15) * (st === 'blow' ? 0.6 : 1), 1.9); }
  for (let i = 0; i < 5; i++) drip(g, cl, b.N.to([24 - i * 3, (i % 2) * 5 - 2.5, 52 - i * 1.5]), 5 + hash(i, 3, seed) * 9, 1.3);
  [2, 3].forEach((n) => { const h = L.hoof[n] as V3; for (let i = 0; i < 7; i++) g.box(M, 'boot' + n, add(h, [-1 + (hash(i, n, 1) - 0.5) * 9, (hash(i, n, 2) - 0.5) * 8, 4 + hash(i, n, 3) * 8]), [4.4, 4, 4.5], 1, 0.8, undefined, seg(h, hash(i, n, 4) * 40, hash(i, n, 5) * 40, hash(i, n, 6) * 90)); });
  return end(g, C, st !== 'ice', { tip: b.tip, mouth: b.mouth });
}
