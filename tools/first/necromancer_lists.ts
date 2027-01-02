// THE RAVEN QUEEN'S LISTS FOR THE GAME (tools/first/bake.ts): all she does on her new figure (src/art/first/raven*.ts). Which list is when, her scythe in the air and her ravens: godot/scripts/first/necromancer.gd.
import { CANVAS, paintRaven } from '../../src/art/first/raven';
import type { Frame } from '../../src/art/first/raven';
import { BEATS, BIRD, FLY, ROUND, flying, raven } from '../../src/art/first/raven_air';
import { MOVES, PACE, boneAt, shotOf } from '../../src/art/first/raven_moves';
import { CUTS, HANGS, spanOf, strokeOf } from '../../src/art/first/raven_stroke';
import { BURST, burst } from '../../src/art/first/raven_light';
import { viewOf } from '../../src/art/skin';
import { dot } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
import { VIEW } from '../../src/art/first/raven';
import type { FirstHero, FirstList, Shot } from './bake';

const shot = (d: Uint8ClampedArray | Uint8Array, c: { w: number; h: number; ax: number; ay: number } = CANVAS, part?: ArrayLike<number>): Shot => ({ w: c.w, h: c.h, d, ax: c.ax, ay: c.ay, ...(part ? { part } : {}) });
/** (as she lies, her crown reaches farther down the picture than she does standing) */
const DEEP = { ...CANVAS, h: 336 }, sheetOf = (name: string): typeof CANVAS => (name === 'fall' ? DEEP : CANVAS);
const kept = new Map<string, Frame>();
const frame = (name: string, i: number, side: string): Frame => { const k = `${name} ${i} ${side}`; let f = kept.get(k); if (!f) { if (kept.size > 64) kept.clear(); const { q, around } = shotOf(name, i); kept.set(k, (f = paintRaven(q, side, around, sheetOf(name)))); } return f; };
/** WHERE SHE MOVES SLOWLY every second picture is painted and shown twice (it lies on the sheets once), so that what she holds in a fight stays small: from eight pictures after a blow on, in the loops of the Harvest, as she lies. */
const SLOW: Readonly<Record<string, number>> = { tap1: 18, tap2: 18, tap3: 20, tap1_walk0: 16, tap2_walk0: 16, tap3_walk0: 17, tap1_walk2: 16, tap2_walk2: 16, tap3_walk2: 17, raise: 14, raise1: 14, raise2: 14, raise3: 14, hold: 12, big_1: 0, big_2: 0, big_3: 0, big_wait: 0, big_walk: 0, big_end: 10, fall: 26, glide: 99 };
const slow = (name: string, i: number): number => { const from = SLOW[name] ?? 999; return i < from ? i : from + 2 * Math.floor((i - from) / 2); };
const list = (name: string, more: Partial<FirstList> = {}): FirstList => {
  const m = MOVES[name], cut = CUTS[name];
  return {
    n: m.frames, fps: m.fps, ...(m.hit === undefined ? {} : { hit: m.hit }), ...more,
    room: (i) => { const s = boneAt(name, i); /* (she has no feet one sees: two places beside each other in the middle of her hem, where her shade lies) */ const g = shotOf(name, i).around.hang.gown, hem = g.reduce((o, l): V3 => [o[0] + l[l.length - 1][0] / g.length, o[1] + l[l.length - 1][1] / g.length, 0.5], [0, 0, 0.5] as V3), at = (e: number): V3 => [hem[0] - s.hips[0][1] * 4 * e, hem[1] + s.hips[0][0] * 4 * e, 0.5]; return { feet: [at(1), at(-1)], head: s.head, trunk: [s.hip, s.neck], tip: s.s.tip, root: s.s.joint, hand: s.R.w, free: s.L.w }; },
    shot: (side, i) => { const f = frame(name, slow(name, i), side); return shot(f.drawn.px.d, sheetOf(name), f.drawn.part); },
    ...(cut ? { over: (side, i) => { if (i < cut[0] || i > cut[1] + HANGS) return null; const d = strokeOf(name, i, side, () => { const f = frame(name, i, side), r = viewOf(VIEW[side]).rows[2]; return { z: f.drawn.z, d: f.drawn.px.d, near: (p: V3) => dot(r, p) }; }); return d ? shot(d) : null; }, ...(name.startsWith('tap') ? { path: { at: [cut[0], cut[1]] as const, of: (f: number) => spanOf(name, f) } } : {}) } : {}),
  };
};
/** NOBODY IS MOVED BY A HIT (the owner, 30 December 2026). */
const STAYS = { shove: 0, throw: 0, high: 0 };
/** One round of her glide, one slow breath: seconds (src/art/first/raven_moves.ts BREATH). */
const GLIDE = MOVES.run.frames / MOVES.run.fps;
const stride = (secs: number, k = 1): number => Math.round(PACE * k * secs * 1000) / 1000;
export const HERO: FirstHero = {
  // (EACH MOVE AND SIDE ON A SMALL SHEET OF ITS OWN, taken in as it is first shown and let go six seconds after: nothing of hers is held always. Her broad pictures held 28.6 MB in a crowd before)
  hero: 'necromancer', tall: 80, more: { card_side: 3, reap: 2.6 }, hot: /^(?!)/, cold: (n) => n,
  lists: {
    stand: list('stand', { steady: 1 }), run: list('run', { stride: stride(GLIDE) }), town_stand: list('town_stand', { steady: 1 }), town_run: list('town_run', { stride: stride(GLIDE, 0.55) }),
    // (one goes from her right to her left, two back again, three nearly all the way round)
    tap1: list('tap1', { blow: { ...STAYS, way: [0.3, 0.95], hold: 1, chips: 0.9 } }), tap2: list('tap2', { blow: { ...STAYS, way: [0.3, -0.95], hold: 1, chips: 0.9 } }), tap3: list('tap3', { blow: { ...STAYS, way: [0.25, 0.97], hold: 2, chips: 1.4, kick: 2 } }),
    ...Object.fromEntries([['tap1', 0.3, 0.95], ['tap2', 0.3, -0.95], ['tap3', 0.25, 0.97]].flatMap(([m, x, y]) => [0, 2].map((d) => [`${m}_walk${d}`, list(`${m}_walk${d}`, { blow: { ...STAYS, way: [x as number, y as number], hold: 1, chips: 1 } })]))),
    go: list('go'), halt: list('halt'), turn_l: list('turn_l'), turn_r: list('turn_r'),
    in1: list('in1'), in2: list('in2'), in3: list('in3'),
    raise: list('raise'), raise1: list('raise1'), raise2: list('raise2'), raise3: list('raise3'), hold: list('hold'),
    big_in: list('big_in'), big_1: list('big_1'), big_2: list('big_2'), big_3: list('big_3'), big_walk: list('big_walk', { stride: stride(GLIDE, 0.4) }), big_go: list('big_go'), big_wait: list('big_wait'), big_end: list('big_end'),
    roll: list('roll'), struck_f: list('struck_f'), struck_b: list('struck_b'), fall: list('fall'), glide: list('glide'),
    // (chosen on her card she shows the third sweep, once)
    card_ready: { n: MOVES.tap3.frames, fps: 30, one: 'frontL', shot: (side, i) => { const f = frame('tap3', slow('tap3', i), side); return shot(f.drawn.px.d, CANVAS, f.drawn.part); } },
    // (the raw light where one of her dead goes off, two ways)
    burst1: { n: 11, fps: 30, one: 'front', shot: (_, i) => shot(burst(i, 0), BURST) }, burst2: { n: 11, fps: 30, one: 'front', shot: (_, i) => shot(burst(i, 1), BURST) },
    flying: { n: ROUND, fps: 30, one: 'front', shot: (_, i) => shot(flying(i), FLY) }, raven: { n: BEATS, fps: 20, shot: (side, i) => shot(raven(i, side), BIRD) },
  },
};
