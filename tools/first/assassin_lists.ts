// THE ASSASSIN'S LISTS FOR THE GAME (tools/first/bake.ts): all he does on his new figure. Standing, running, town: assassin_ways.ts; his moves: assassin_moves.ts; each picture painted by assassin_frames.ts;
// the trails of his blades, a layer of their own: assassin_stroke.ts. His shadow on the floor and his knives in the air are the game's: godot/scripts/first/assassin.gd, which also says which list is when.
import { AF_CANVAS } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { LISTS, frame, roomOf } from '../../src/art/first/assassin_frames';
import { MOVES } from '../../src/art/first/assassin_moves';
import { spanOf, strokeOf } from '../../src/art/first/assassin_stroke';
import type { FirstHero, FirstList, Shot } from './bake';

/** WHERE HE HARDLY MOVES a picture stands for two: half the pictures to hold in memory, and nobody sees it. */
const SLOW = (name: string, i: number): number => {
  const from: number = ({ tap1: 9, tap2: 7, tap3: 7, tap4: 12, hold_end: 9, flick: 8, big_in: 8, big_1: 0, big_2: 0, big_3: 0, big_go: 7, big_wait: 0, big_end: 8, fall: 20 } as Record<string, number>)[name] ?? 1e9;
  return i <= from || i >= LISTS[name].frames - 4 ? i : from + 2 * Math.floor((i - from) / 2);
};
const shot = (d: Uint8ClampedArray | Uint8Array): Shot => ({ w: AF_CANVAS.w, h: AF_CANVAS.h, d, ax: AF_CANVAS.ax, ay: AF_CANVAS.ay });
const list = (name: string, more: Partial<FirstList> = {}): FirstList => {
  const L = LISTS[name], m = MOVES[name], cut = m?.swept && !name.startsWith('hold'), hit = L.hit ?? 0, hand = m?.swept?.[0][0] ?? 'r';
  return {
    n: L.frames, fps: L.fps, ...(L.hit === undefined ? {} : { hit: L.hit }), ...more,
    room: (i) => roomOf(name, i),
    shot: (side, i) => shot(frame(name, SLOW(name, i), side as AfSide, true).px.d),
    ...(m?.swept ? { over: (side, i) => { const d = strokeOf(name, i, side as AfSide, () => { const f = frame(name, i, side as AfSide, true); return { z: f.z, d: f.px.d }; }); return d ? shot(d) : null; } } : {}),
    ...(cut ? { path: { at: [hit, hit + 1] as const, of: (f: number) => spanOf(m, hand, f) } } : {}),
  };
};
/** What the world answers: NOBODY IS MOVED BY A HIT (the owner, 30 December 2026); only the fourth, both blades, makes a small one flinch. */
const STAYS = { shove: 0, throw: 0, high: 0 };
const stride = (secs: number): number => Math.round(4.6 * secs * 1000) / 1000;
export const HERO: FirstHero = {
  hero: 'assassin', tall: 72, more: { card_side: 3 },
  lists: {
    stand: list('stand', { steady: 3 }), run: list('run', { stride: stride(16 / 30) }), run_out: list('run_out'), town_stand: list('town_stand', { steady: 3 }), town_run: list('town_run', { stride: stride(0.6) }),
    // (one goes from his left to his right, two slantwise down to his right, three up, four straight in)
    tap1: list('tap1', { blow: { ...STAYS, way: [0.45, -0.9], hold: 1, chips: 0.7 } }), tap2: list('tap2', { blow: { ...STAYS, way: [0.5, -0.85], hold: 1, chips: 0.7 } }),
    tap3: list('tap3', { blow: { ...STAYS, way: [0.9, 0.4], hold: 1, chips: 0.9 } }), tap4: list('tap4', { blow: { ...STAYS, way: [1, 0], hold: 2, shove: 0.35, chips: 1.5, kick: 2 } }),
    hold: list('hold'), hold_end: list('hold_end', { blow: { ...STAYS, way: [1, 0], hold: 2, chips: 1.2, kick: 2 } }),
    ...Object.fromEntries(['step_low', 'step_over', 'step_round', 'step_up'].map((n) => [n, list(n, { blow: { ...STAYS, way: [1, 0], hold: 0, chips: 0.8 } })])),
    flick: list('flick'), rise: list('rise'),
    big_in: list('big_in'), big_1: list('big_1'), big_2: list('big_2'), big_3: list('big_3'), big_walk: list('big_walk', { stride: Math.round(4.6 * 0.4 * 0.8 * 1000) / 1000 }), big_go: list('big_go'), big_wait: list('big_wait'), big_end: list('big_end'),
    roll: list('roll'), struck_f: list('struck_f'), struck_b: list('struck_b'), fall: list('fall'),
  },
};

