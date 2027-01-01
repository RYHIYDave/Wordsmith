// THE GLADIATOR'S LISTS FOR THE GAME (tools/first/bake.ts), sword and shield here, two swords in gladiator-two_lists.ts. Each picture is painted by src/art/first/gladiator.ts from the poses of
// src/art/first/gladiator_moves.ts. What his blows leave on the air lies in lists of its own (`air_tap1` ..), because it lies OVER the foe.
// tools/first/gladiator_lay.py lays what the bake writes out as the game keeps its six (godot/assets/first/gladiator/gladiator_anew.json), so that the fight, the bag, the hero card and the start screen
// all show him from the one file. WHAT CHANGES ITS COLOUR IN THE GAME (the blades, the shield by his weapon, the crest by the crowd's favour) is marked here in the fourth byte of a dot: MARK.
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import type { GfArms, GfPosed, GfSide } from '../../src/art/first/gladiator_bones';
import { paintGladiator } from '../../src/art/first/gladiator';
import type { Loose } from '../../src/art/first/gladiator';
import type { Painted } from '../../src/art/first/gladiator_paint';
import { GF_PACE, GF_RUN, GF_STAND, GF_STRIDE, GF_TOWN, gfLoop } from '../../src/art/first/gladiator_gait';
import type { GfLoop } from '../../src/art/first/gladiator_gait';
import { GF_RUN_BARE, GF_RUN_TWO, GF_TOWN_WALK } from '../../src/art/first/gladiator_life';
import { AIR, airOf } from '../../src/art/first/gladiator_blows';
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { him } from './gladiator_him';
import type { FirstHero, FirstList, Room, Shot } from './bake';

/** The fourth byte of a dot: 255 as it is; the blades; the shield's red; its griffin; the mane in eight bands from the brow to the nape (band 0 burns first). */
export const MARK = { blade: 254, field: 253, sign: 252, mane: 251 } as const;
const bandOf = (n: string): number => { const k = Number(n.replace(/\D/g, '')); return n.startsWith('fall') ? 7 : [0, 1, 2, 3, 4, 5, 6, 6, 7][k] ?? 7; };
const markOf = (n: string): number => (/^edge/.test(n) ? MARK.blade : n === 'field' ? MARK.field : n === 'griffin' ? MARK.sign : /^(lock|fall)\d/.test(n) ? MARK.mane - bandOf(n) : 255);
function marked(p: Painted): Shot {
  const d = new Uint8ClampedArray(p.px.d), of = p.names.map(markOf);
  // (the dark line and the light round him are nobody's: they stay as they are)
  for (let i = 0; i < p.part.length; i++) { const k = p.part[i]; if (k < 0 || d[i * 4 + 3] !== 255 || of[k] === 255) continue; const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (r === 0x12 && g === 0x0f && b === 0x2c) continue; d[i * 4 + 3] = of[k]; }
  return { w: C.w, h: C.h, d, ax: C.ax, ay: C.ay, part: p.part };
}
/** Places in his own room, in dots: the middle of each foot; hips and neck; what he strikes with (the sword, or the shield: its middle and its rim), the other sword's point; the crown of his helm. */
function roomOf(p: GfPosed, shield: boolean): Room {
  const s = p.s, w = p.swords[0], w2 = p.swords[1], h = p.shield;
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], trunk: [s.pelvis, s.neck] as readonly V3[], crest: add(add(s.head, mul(s.face[2], 16)), mul(s.face[0], -4)),
    ...(shield && h ? { root: h.c, tip: add(h.c, mul(h.up, h.r)) } : { root: w.guard, tip: w.tip }), ...(w2 ? { tip2: w2.tip } : {}) };
}
function list(own: string, more: Partial<FirstList> = {}, every = 1): FirstList {
  const m = MOVES[own];
  return { n: Math.round(m.n / every), fps: 30 / every, ...(m.hit === undefined ? {} : { hit: m.hit }), ...more, room: (i) => roomOf(poseAt(m, i * every), own === 'tap3' || own === 'big_go'), shot: (side, i) => marked(him(m, i * every, side as GfSide)) };
}
/** How he stands and runs (src/art/first/gladiator_gait.ts), every so many of its pictures; stepped through once for each painter. */
const WENT = new Map<string, { p: GfPosed; loose: Loose }[]>();
const went = (l: GfLoop, name: string, arms: GfArms): { p: GfPosed; loose: Loose }[] => { const k = `${name} ${arms}`; let q = WENT.get(k); if (!q) WENT.set(k, (q = gfLoop(l, arms))); return q; };
const goes = (l: GfLoop, name: string, arms: GfArms, every: number, more: Partial<FirstList> = {}): FirstList => ({ n: l.n / every, fps: 30 / every, ...more, room: (i) => roomOf(went(l, name, arms)[i * every].p, false),
  shot: (side, i) => { const q = went(l, name, arms)[i * every]; return marked(paintGladiator(q.p, side as GfSide, { loose: q.loose }).drawn); } });
const air = (own: string): FirstList => { const m = MOVES[own], K = AIR[own]; return { n: K.n, shot: (side, i) => { const d = airOf(own, K.from + i, side as GfSide, him(m, K.from + i, side as GfSide).z); return { w: C.w, h: C.h, d: d.d, ax: C.ax, ay: C.ay }; } }; };

/** What the world answers each blow with (godot/scripts/first/answers.gd): the way it goes as it lands [ahead, to his left]. NOBODY IS MOVED BY A HIT: a flinch for the last of the four, no throw. */
const STAYS = { shove: 0, throw: 0, high: 0 };
const BLOWS: Record<string, Record<string, unknown>> = {
  tap1: { ...STAYS, way: [1, 0] }, tap2: { ...STAYS, way: [0.45, 0.9] }, tap3: { ...STAYS, way: [1, -0.2], chips: 0.8 }, tap4: { ...STAYS, way: [1, 0], shove: 0.35, chips: 1.5, kick: 3 }, hold: { shove: 0, throw: 0.5, high: 46, way: [0.4, 0.9], chips: 1.4 },
  two_tap1: { ...STAYS, way: [1, 0] }, two_tap2: { ...STAYS, way: [0.45, -0.9] }, two_tap3: { ...STAYS, way: [0.4, -0.9], chips: 1.2 }, two_tap4: { ...STAYS, way: [1, 0], shove: 0.35, chips: 1.5, kick: 3 }, two_hold: { shove: 0, throw: 0.5, high: 46, way: [0.3, 0.95], chips: 1.2 },
  two_cut_a: { ...STAYS, way: [0.6, 0.8] }, two_cut_b: { ...STAYS, way: [0.6, -0.8] }, two_cut_c: { ...STAYS, way: [1, 0], chips: 1.4 },
};
/** (pictures shown at less than thirty a second: loops that hardly move, and what is over slowly) */
const EVERY: Record<string, number> = { hold_on: 4, hold_end: 1, big_1: 2, big_2: 2, stand_bare: 3, stand2: 2, stand3: 2, fall: 2 };
export function heroOf(arms: GfArms): FirstHero {
  const two = arms === 'two', names = Object.keys(MOVES).filter((n) => n.startsWith('two_') === two), run = two ? GF_RUN_TWO : GF_RUN, stride = (GF_PACE * GF_STRIDE) / 39.19;
  const own = Object.fromEntries(names.map((n) => [n.replace('two_', ''), list(n, BLOWS[n] ? { blow: BLOWS[n] } : {}, EVERY[n.replace('two_', '')] ?? 1)]));
  const airs = Object.fromEntries(Object.keys(AIR).filter((n) => n.startsWith('two_') === two).map((n) => [`air_${n.replace('two_', '')}`, air(n)]));
  return {
    hero: two ? 'gladiator-two' : 'gladiator', tall: 72, more: { air: Object.fromEntries(Object.keys(AIR).filter((n) => n.startsWith('two_') === two).map((n) => [n.replace('two_', ''), AIR[n].from])) },
    lists: {
      stand: goes(GF_STAND, 'stand', arms, 3, { steady: 3 }), run: goes(run, 'run', arms, 1, { stride }), town_stand: goes(GF_TOWN, 'town', arms, 6, { steady: 2 }), town_walk: goes(GF_TOWN_WALK, 'town_walk', arms, 1, { stride }),
      ...(two ? {} : { run_bare: goes(GF_RUN_BARE, 'run_bare', arms, 1, { stride }) }), ...own, ...airs,
    },
  };
}
export const HERO: FirstHero = heroOf('shield');
