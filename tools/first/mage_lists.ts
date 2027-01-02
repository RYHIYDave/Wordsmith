// THE MAGE'S LISTS FOR THE GAME (tools/first/bake.ts): all she does, on her new figure. Her bones: art/first/mage_bones.ts; her casts: mage_moves.ts; the rest: mage_more.ts; who paints them: mage_paint.ts. What flies
// from her is not in her pictures: godot/scripts/first/mage.gd, which also says which list is which of the game's (`hold` is the Orb; `nova`, `ball`, `spear` what a talent puts in a move's place).
import { RUN, RUN_HOLD, RUN_TOWN, STAND, STAND_TOWN, STAFF, staffOf } from '../../src/art/first/mage_bones';
import { MOVES } from '../../src/art/first/mage_more';
import { filmFor, paintedMage, strokeFor } from './mage_paint';
import { mageAt } from '../../src/art/first/mage_moves';
import { spanOf } from '../../src/art/first/mage_sweep';
import { holds } from '../../src/art/first/mage';
import type { Stave } from '../../src/art/first/mage';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Room } from './bake';

/** Places in her own room, dots: the middle of each foot; her staff's crystal, its foot and her hand on it; hips and neck; her open hand. */
function roomOf(name: string, i: number): Room {
  const F = filmFor(name), { s, more } = F[Math.min(F.length - 1, i)], w = staffOf(s, more.slide);
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], trunk: [s.pelvis, s.neck] as readonly V3[], tip: w.crystal, butt: w.foot, root: s.handR, palm: s.handL };
}
/** WHERE SHE MOVES SLOWLY a picture stands for two (after a blow has gone through; as the Beam pours): half the pictures to hold in memory, and nobody sees it. */
export const SLOW = (name: string, i: number): number => {
  // (between two sweeps she stands wound up, and all but still)
  if (/^(tap\d|ball|spear)$/.test(name) && i > 13) return 14 + 3 * Math.floor((i - 14) / 3);
  // (never while her left hand is on its way: tools/first/mage_hand.ts)
  if (name === 'nova') return i > 9 && i < 27 ? (i === 17 ? 16 : i) : i;
  if (name === 'orb' && i > 21) return i;
  if (name === 'big_end' && i > 12) return i;
  if (name === 'fall' && i > 13) return i < 20 ? 13 + 2 * Math.floor((i - 13) / 2) : 20 + 4 * Math.floor((i - 20) / 4);
  // (the Beam's second second is its third, which goes round)
  if (name === 'big_on' && i >= 15 && i < 30) return SLOW(name, i + 15);
  if (/^struck/.test(name) && i > 6) return 6 + 2 * Math.floor((i - 6) / 2);
  const from = name === 'big_walk' || /^big_walk\d/.test(name) ? 0 : name === 'big_on' ? 1 : /_walk/.test(name) ? (MOVES[name]?.hit ?? 5) + 4 : name === 'nova' || name === 'orb' ? 12 : /^(tap|ball|spear)/.test(name) ? 9 : name === 'big_end' ? 8 : name === 'fall' ? 16 : 1e9;
  return i <= from ? i : from + 2 * Math.floor((i - from) / 2);
};
const list = (name: string, n: number, more: Partial<FirstList> = {}): FirstList => ({ n, ...more, room: (i) => roomOf(name, i), shot: (side, i) => paintedMage(name, Math.min(n - 1, SLOW(name, i)), side) });
/** How far she goes in one round of a run, tiles. */
const stride = (r: typeof RUN): number => ((r.pace ?? 190) * r.long) / 39.19;
/** What the world answers her casts with: nobody is moved by a hit (the owner, 30 December); held pictures and chips only. */
const ANSWER: Record<string, Record<string, unknown>> = {
  tap1: { way: [1, 0], hold: 2, shove: 0, chips: 1, throw: 0 }, tap2: { way: [1, 0], hold: 2, shove: 0, chips: 1, throw: 0 }, tap3: { way: [1, 0], hold: 3, shove: 0, chips: 1.4, throw: 0, kick: 3 },
  ball: { way: [1, 0], hold: 2, shove: 0, chips: 1.2, throw: 0 }, spear: { way: [1, 0], hold: 2, shove: 0, chips: 1, throw: 0 }, orb: { way: [1, 0], hold: 1, shove: 0, chips: 0.6, throw: 0 }, nova: { way: [1, 0], hold: 3, shove: 0, chips: 1.4, throw: 0, kick: 3.6 },
};
/** (the game's name of a move where it is not mine) */
const SAID = (n: string): string => n.replace(/^orb/, 'hold');
const lists: Record<string, FirstList> = {
  stand: list('stand', Math.round(STAND.long * 12.5), { fps: 12.5 }), run: list('run', Math.round(RUN.long * 30), { stride: stride(RUN) }), run_hold: list('run_hold', Math.round(RUN_HOLD.long * 30), { stride: stride(RUN_HOLD) }),
  town_stand: list('town_stand', Math.round(STAND_TOWN.long * 10), { fps: 10 }), town_run: list('town_run', Math.round(RUN_TOWN.long * 30), { stride: stride(RUN_TOWN) }),
};
for (const [n, m] of Object.entries(MOVES)) {
  // (where one cast follows hard on another: from its third picture to where the two are one, all the game takes of it)
  if (n.includes('_next')) { lists[SAID(n)] = { ...list(n, n.startsWith('orb') ? 7 : n.startsWith('big') ? 5 : 4), shot: (side, i) => paintedMage(n, Math.max(2, i), side) }; continue; }
  if (n === 'run_off') { lists[n] = list(n, Math.round(RUN.long * 30), { stride: stride(RUN) }); continue; }
  const pics = Math.round(m.long * 30) + (m.round ? 0 : 1), many = n === 'big_on' ? 45 : m.fps === 30 ? pics : Math.round(m.long * m.fps) + 1, a = ANSWER[n.replace(/_walk\d$/, '')];
  lists[SAID(n)] = list(n, many, { ...(m.fps === 30 ? {} : { fps: m.fps }), ...(m.hit === undefined ? {} : { hit: m.hit }), ...(a ? { blow: a, over: (side, i) => strokeFor(n, i, side), path: { at: [m.hit! - 1, m.hit! + 3], of: (f) => { const s = mageAt(m, f / m.fps).s; return { ...spanOf(m, f), mid: lerp3(s.ribs, s.neck, 0.5) }; } } } : {}) });
}
export const HERO: FirstHero = { hero: 'mage', tall: 70, lists, more: { staff: STAFF } };
/** She with one of the six unique staves in her hands (tools/first/bake.ts mage-rod and so on): a file of its own, the same lists; the game takes it by hero.gd `skin`. */
export const heroOf = (look: string): FirstHero => { holds(look as Stave); return HERO; };
