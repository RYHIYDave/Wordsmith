// THE TINKERER'S LISTS FOR THE GAME (tools/first/bake.ts; godot/scripts/first/tinkerer.gd shows them). She is painted by art/first/tinkerer.ts, her moves are art/first/tinkerer_deeds.ts. The steam at her pipe, the rack of
// dragons on her back, the turret once it has left her hand, the Golem are the game's.
//   tap1 a fling out of her stand, tap2 and tap3 out of the one before (`more.enters`: at which picture, by the picture that one is at); tapK_walkW the fling as she runs (W the way she goes: 0 ahead, 1 to her left, 2 back,
//   3 to her right; K where in her run: a quarter each); run_in, run_out0 .. 3 from her stand into her run and out of it; sv_* the dragons, the names of today (heroes/big/tinkerer_dragons.gd)
import { TF_CANVAS as C, paintTinkerer, pipeMouth } from '../../src/art/first/tinkerer';
import type { TfSide } from '../../src/art/first/tinkerer';
import { TF_PACK, onPack } from '../../src/art/first/tinkerer_bones';
import { DEEDS, STRIDE, enters, shown } from '../../src/art/first/tinkerer_deeds';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Room } from './bake';

const list = (name: string, n: number, more: Partial<FirstList> = {}): FirstList => ({
  n, ...more,
  shot: (side, i) => { const z = shown(name)[i], { drawn } = paintTinkerer(z.s, side as TfSide, z.around); return { w: C.w, h: C.h, d: drawn.px.d, ax: C.ax, ay: C.ay, part: drawn.part }; },
  room: (i): Room => { const { s, around: a } = shown(name)[i], k = a.pack ?? {}, lamp = add(add(s.head, mul(s.face[0], 6)), mul(s.face[2], 6)); return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], head: s.head, pipe: pipeMouth(s, k).p, hub: onPack(s, [TF_PACK.c[0], 0, TF_PACK.c[2] + 5], k), lamp, hand: add(s.handL, mul(s.chest[2], 4)) }; },
});
const deeds = Object.fromEntries(Object.entries(DEEDS).map(([n, d]) => [n, list(n, d.n, { ...(d.fps ? { fps: d.fps } : {}), ...(d.hit === undefined ? {} : { hit: d.hit }) })]));
export const HERO: FirstHero = {
  hero: 'tinkerer', tall: 67,
  hot: /^(stand|run|run_in|run_out\d|tap\d|hold|struck_[fb]|roll)$/,
  lists: { stand: list('stand', 24, { fps: 12, steady: 2 }), run: list('run', 16, { stride: STRIDE }), ...deeds },
  // (her wrench by the one she carries: its five tones here, and in each of the looks)
  more: { card_side: 3, steel: ['#1c1a40ff', '#454a72ff', '#848cacff', '#c2ccdcff', '#f0f5f8ff'], enters: { tap1: [17, enters('tap1', 17)], tap2: [20, enters('tap2', 20)], tap3: [18, enters('tap3', 18)] }, walk: Number((STRIDE * 0.62).toFixed(3)) },
};
