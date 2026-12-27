// THE ASSASSIN'S LISTS FOR THE GAME (tools/first/bake.ts): he stands, he runs (assassin_ways.ts), his plain chain of three (assassin_moves.ts), each picture painted by assassin_frames.ts.
import { AF_CANVAS } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { LISTS, frame, roomOf } from '../../src/art/first/assassin_frames';
import type { FirstHero, FirstList } from './bake';

const list = (name: string, more: Partial<FirstList> = {}): FirstList => {
  const L = LISTS[name];
  return {
    n: L.frames, fps: L.fps, ...(L.hit === undefined ? {} : { hit: L.hit }), ...more,
    room: (i) => roomOf(name, i),
    shot: (side, i) => ({ w: AF_CANVAS.w, h: AF_CANVAS.h, d: frame(name, i, side as AfSide).px.d, ax: AF_CANVAS.ax, ay: AF_CANVAS.ay }),
  };
};
export const HERO: FirstHero = {
  hero: 'assassin', tall: 72,
  lists: {
    stand: list('stand'), run: list('run', { stride: Math.round((4.6 * 16) / 30 * 1000) / 1000 }),
    // (one goes from his left to his right; two comes down; three goes straight through)
    tap1: list('tap1', { blow: { way: [0.45, -0.9] } }),
    tap2: list('tap2', { blow: { way: [1, -0.35] } }),
    tap3: list('tap3', { blow: { way: [1, 0], kick: 3, throw: 2, high: 34 } }),
  },
};
