// THE CLERIC'S LISTS FOR THE GAME (tools/first/bake.ts): all she does on her new figure, art/first/cleric_blows.ts and cleric_stand.ts, painted by cleric_frames.ts; what her iron leaves in the air and the pieces
// of her shield are a layer over her (cleric_air.ts). Which list is when: godot/scripts/first/cleric.gd. `cleric-star`, `-flanges`, `-bones`: with the head of her better flails.
import { CF_CANVAS as C } from '../../src/art/first/cleric';
import type { CfSide, Iron } from '../../src/art/first/cleric';
import { airOf, flies } from '../../src/art/first/cleric_air';
import { MOVES, OFF } from '../../src/art/first/cleric_blows';
import { frame, roomOf } from '../../src/art/first/cleric_frames';
import { CF_STANDING, SETTLE_TO, frameOf } from '../../src/art/first/cleric_stand';
import { haftOf } from '../../src/art/first/cleric_bones';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Shot } from './bake';

const STAYS = { shove: 0, throw: 0, high: 0 }, T = 39.19;
/** Each step of Judgement and each tap lies by itself: all of Judgement is 5 MB a side, and she turns as she swings it. */
const cold = (n: string): string => /^big_(in|1)$/.test(n) ? 'big_1' : /^big_walk(_in)?$/.test(n) ? 'big_walk' : /^(big_|tap\d(_near)?$)/.test(n) ? n : /^tap/.test(n) ? n.replace(/(_walk).*$/, '$1') : n.replace(/[_\d].*$/, '');
const LOOK: Record<string, Partial<FirstList>> = {
  tap1: { blow: { ...STAYS, way: [0.35, 0.94], hold: 1, chips: 0.9 } }, tap2: { blow: { ...STAYS, way: [1, 0], hold: 1, chips: 0.7 } }, tap3: { blow: { ...STAYS, way: [0.1, 1], hold: 2, chips: 1.2, kick: 2 } },
  hold_end: { blow: { ...STAYS, way: [1, 0], hold: 1, chips: 0.8 } }, big: { blow: { ...STAYS, way: [1, 0], hold: 2, chips: 1.6, kick: 3, down: true } },
};
/** Where the iron is from the cap of her haft: by it a run that stops goes over into `settle` where the iron is nearest (`more.settle`: for each picture of the run, the picture of it). */
const hangs = (n: string, i: number): V3 => { const { s, around } = frameOf(CF_STANDING[n], i), t = haftOf(s).tip, h = around.head as V3; return [h[0] - t[0], h[1] - t[1], h[2] - t[2]]; };
const stops = (): number[] => Array.from({ length: 16 }, (_, r) => { const a = hangs('run', r), d = Array.from({ length: 13 }, (_, j) => { const b = hangs('settle', j); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }); return d.indexOf(Math.min(...d)); });
function hero(iron?: Iron): FirstHero {
  const shot = (d: Uint8ClampedArray | Uint8Array): Shot => ({ w: C.w, h: C.h, d, ax: C.ax, ay: C.ay });
  const lists: Record<string, FirstList> = {};
  for (const [n, m] of Object.entries(CF_STANDING)) { const k = m.stride || n === 'settle' ? 1 : 3, name = n === 'town' ? 'town_stand' : n; lists[name] = { n: m.frames / k, fps: 30 / k, ...(m.stride ? { stride: m.stride / T } : {}), room: (i) => roomOf(n, i * k), shot: (side, i) => shot(frame(n, i * k, side as CfSide, { iron }).px.d) }; }
  for (const m of Object.values(MOVES)) {
    const n = m.name; lists[n] = {
      n: m.frames, fps: 30, ...(m.hit === undefined ? {} : { hit: m.hit }), ...(m.stride && m.loop !== undefined || n === 'big_walk_in' ? { stride: m.stride } : {}), ...(LOOK[n] ?? LOOK[n.slice(0, 4)] ?? (n.startsWith('big_go') ? LOOK.big : {})),
      room: (i) => roomOf(n, i), shot: (side, i) => shot(frame(n, i, side as CfSide, { iron }).px.d),
      ...(m.cut || n === 'hold_end' || n.startsWith('big_') ? { over: (side, i) => { if (!flies(n, i)) return null; const d = airOf(n, i, side as CfSide, () => { const f = frame(n, i, side as CfSide, { iron }); return { z: f.drawn.z, d: f.px.d }; }); return d ? shot(d) : null; } } : {}),
    };
  }
  return { hero: 'cleric', tall: 72, hot: /^(stand|run|tap1)$/, cold, more: { settle: stops(), settle_to: SETTLE_TO / 3, off: Object.fromEntries(Object.entries(OFF).map(([n, [of, p]]) => [n, [of, p]])) }, lists };
}
export const HERO: FirstHero = hero();
export const heroOf = (look: string): FirstHero => hero(look as Iron);
