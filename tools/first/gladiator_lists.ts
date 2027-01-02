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
import { SWEEPS, sweepsOf } from '../../src/art/first/gladiator_air';
import { SMEARED, smear } from '../../src/art/first/gladiator_smear';
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import type { Move } from '../../src/art/first/gladiator_moves';
import { ARENA, CROWD, HOLDS, WORN } from '../../src/art/first/gladiator_crowd';
import type { ArenaName } from '../../src/art/first/gladiator_crowd';
import { CAUGHT, FALLS, HIGH, TOSS, TUGS, WAKES, WAYS, falls, flying, over, stuck, toss, wake } from '../../src/art/first/gladiator_thrown';
import type { Loosened } from '../../src/art/first/gladiator_thrown';
import { GF_SIDES } from '../../src/art/first/gladiator_bones';
import { camera } from '../../src/art/first/gladiator_paint';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { clothOf, looseOf } from './gladiator_him';
import type { FirstHero, FirstList, Room, Shot } from './bake';

/** The fourth byte of a dot: 255 as it is; the blades; the shield's red; its griffin; the mane in eight bands from the brow to the nape (band 0 burns first). */
export const MARK = { blade: 254, field: 253, sign: 252, mane: 251 } as const;
const bandOf = (n: string): number => { const k = Number(n.replace(/\D/g, '')); return n.startsWith('fall') ? 7 : [0, 1, 2, 3, 4, 5, 6, 6, 7][k] ?? 7; };
const markOf = (n: string): number => (/^edge/.test(n) ? MARK.blade : n === 'field' ? MARK.field : n === 'griffin' ? MARK.sign : /^(lock|fall)\d/.test(n) ? MARK.mane - bandOf(n) : 255);
type Canvas = { readonly w: number; readonly h: number; readonly ax: number; readonly ay: number };
/** (for the chain at its whole length, five tiles any way) */
const WIDE: Canvas = { w: 700, h: 480, ax: 350, ay: 270 };
/** (for what lies close on him) */
const CLOSE: Canvas = { w: 270, h: 220, ax: 135, ay: 150 };
function marked(p: Painted, c: Canvas = C): Shot {
  const d = new Uint8ClampedArray(p.px.d), of = p.names.map(markOf);
  // (the dark line and the light round him are nobody's: they stay as they are)
  for (let i = 0; i < p.part.length; i++) { const k = p.part[i]; if (k < 0 || d[i * 4 + 3] !== 255 || of[k] === 255) continue; const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (r === 0x12 && g === 0x0f && b === 0x2c) continue; d[i * 4 + 3] = of[k]; }
  return { w: c.w, h: c.h, d, ax: c.ax, ay: c.ay, part: p.part };
}
/** Places in his own room, in dots: the middle of each foot; hips and neck; what he strikes with (the sword, or the shield: its middle and its rim), the other sword's point; the crown of his helm. */
function roomOf(p: GfPosed, shield: boolean): Room {
  const s = p.s, all = p.hip ? [p.hip, ...p.swords] : p.swords, w = all[0], w2 = all[1], h = p.shield;
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], trunk: [s.pelvis, s.neck] as readonly V3[], crest: add(add(s.head, mul(s.face[2], 16)), mul(s.face[0], -4)),
    ...(shield && h ? { root: h.c, tip: add(h.c, mul(h.up, h.r)) } : { root: w.guard, tip: w.tip }), ...(w2 ? { tip2: w2.tip } : {}), hand: s.handR, left: s.handL };
}
/** WHERE A LIST'S PICTURES COME FROM: how he stands in each, and what is loose on him then; the same for him and for what the crowd gave him, which lies over him in a list of its own. */
interface From { n: number; fps: number; p: (i: number) => GfPosed; loose: (i: number) => Loose; eyes: (i: number) => number; hit?: number; canvas?: Canvas }
const bare = (p: GfPosed): GfPosed => (p.arena || p.open ? { ...p, arena: undefined } : p);
function of(own: string, every = 1): From {
  const m: Move = CROWD[own] ?? MOVES[own], cloth = CROWD[own] ? (i: number): Loose => clothOf(own, i) : (i: number): Loose => looseOf(own)[i];
  return { n: Math.round(m.n / every), fps: 30 / every, hit: m.hit, p: (i) => poseAt(m, i * every), loose: (i) => cloth(i * every), eyes: (i) => (m.hit === undefined || CROWD[own] ? 1 : i * every >= m.hit - 1 && i * every <= m.hit + 2 ? 1.6 : 1) };
}
/** How he stands and runs (src/art/first/gladiator_gait.ts), every so many of its pictures; stepped through once for each painter. */
const WENT = new Map<string, { p: GfPosed; loose: Loose }[]>();
const went = (l: GfLoop, name: string, arms: GfArms): { p: GfPosed; loose: Loose }[] => { const k = `${name} ${arms}`; let q = WENT.get(k); if (!q) WENT.set(k, (q = gfLoop(l, arms))); return q; };
const gait = (l: GfLoop, name: string, arms: GfArms, every: number): From => ({ n: l.n / every, fps: 30 / every, p: (i) => went(l, name, arms)[i * every].p, loose: (i) => went(l, name, arms)[i * every].loose, eyes: () => 1 });
/** Him: without what the crowd gave him. */
const list = (q: From, more: Partial<FirstList> = {}, shield = false): FirstList => ({ n: q.n, fps: q.fps, ...(q.hit === undefined ? {} : { hit: q.hit }), ...more, room: (i) => roomOf(q.p(i), shield),
  shot: (side, i) => marked(paintGladiator(bare(q.p(i)), side as GfSide, { loose: q.loose(i), eyes: q.eyes(i) }).drawn) });
/** WHAT THE CROWD GAVE HIM, OVER HIM: every dot of him with it that is another than without it. `from`, `to`: the pictures it is on him in (before it is in his hand, and once it has left it, the game sends it on its way). */
const upon = (q: From, has: (p: GfPosed, i: number) => GfPosed, from = 0, to = q.n): FirstList => ({ n: q.n, fps: q.fps, shot: (side, i) => {
  const c = q.canvas ?? CLOSE, none = (): Shot => ({ w: 2, h: 2, d: new Uint8ClampedArray(16), ax: 1, ay: 1 });
  if (i < from || i >= to) return none();
  const p = q.p(i), o = { loose: q.loose(i), eyes: q.eyes(i), canvas: c }, on = marked(paintGladiator(has(p, i), side as GfSide, o).drawn, c), off = marked(paintGladiator(bare(p), side as GfSide, o).drawn, c), d = on.d as Uint8ClampedArray;
  for (let k = 0; k < c.w * c.h; k++) { const j = k * 4; if (d[j + 3] && d[j] === off.d[j] && d[j + 1] === off.d[j + 1] && d[j + 2] === off.d[j + 2] && off.d[j + 3]) d[j + 3] = 0; else if (d[j + 3] > 243) d[j + 3] = 255; }
  return { ...on, part: undefined };
} });
/** THE SMEAR OF A TAP, over the foe: every dot of his picture with it that is another than without it. */
const smeared = (own: string): FirstList => {
  const K = SMEARED[own], q = of(own), m = CROWD[K.chain];
  return { n: K.n, fps: q.fps, shot: (side, i) => {
    const f = K.from + i, o = { loose: q.loose(f), eyes: q.eyes(f) }, off = paintGladiator(q.p(f), side as GfSide, o).drawn.px.d, on = paintGladiator(q.p(f), side as GfSide, { ...o, with: (fm) => smear(fm, K.chain, m, K.begins + f) }).drawn.px.d, d = new Uint8ClampedArray(on);
    for (let k = 0; k < d.length; k += 4) if (on[k + 3] === off[k + 3] && on[k] === off[k] && on[k + 1] === off[k + 1] && on[k + 2] === off[k + 2]) d[k + 3] = 0;
    return { w: C.w, h: C.h, d, ax: C.ax, ay: C.ay };
  } };
};
const air = (own: string): FirstList => {
  if (SMEARED[own]) return smeared(own);
  const K = SWEEPS[own];
  if (!K) { const A = AIR[own], m = MOVES[own]; return { n: A.n, shot: (side, i) => { const z = paintGladiator(poseAt(m, A.from + i), side as GfSide, { loose: looseOf(own)[A.from + i] }).drawn.z, d = airOf(own, A.from + i, side as GfSide, z); return { w: C.w, h: C.h, d: d.d, ax: C.ax, ay: C.ay }; } }; }
  const c = own.endsWith('hold_chain') ? WIDE : C, q = of(own);
  return { n: K.n, shot: (side, i) => { const f = K.from + i, z = paintGladiator(q.p(f), side as GfSide, { loose: q.loose(f), canvas: c }).drawn.z, d = sweepsOf(own, f, camera(GF_SIDES[side as GfSide], c.ax, c.ay, c.w, c.h), z); return { w: c.w, h: c.h, d: d.d, ax: c.ax, ay: c.ay }; } };
};
const loosened = (n: number, one: boolean, pic: (i: number, side: GfSide) => Loosened, fps = 30): FirstList => ({ n, fps, ...(one ? { one: 'front' as const } : {}), shot: (side, i) => { const q = pic(i, side as GfSide); return { w: q.px.w, h: q.px.h, d: q.px.d, ax: q.ax, ay: q.ay }; } });

/** (`cut`: what his blow leaves is painted with it, no second cut of light across whom it meets) What the world answers each blow with (godot/scripts/first/answers.gd): the way it goes as it lands [ahead, to his left]. NOBODY IS MOVED BY A HIT: a flinch for the last of the four, no throw. */
const STAYS = { shove: 0, throw: 0, high: 0, cut: false };
const BLOWS: Record<string, Record<string, unknown>> = {
  tap1: { ...STAYS, way: [1, 0] }, tap2: { ...STAYS, way: [0.45, 0.9] }, tap3: { ...STAYS, way: [1, -0.2], chips: 0.8 }, tap4: { ...STAYS, way: [1, 0], shove: 0.35, chips: 1.5, kick: 3 }, hold_chain: { ...STAYS, way: [0.4, 0.9], chips: 1.2 },
  two_tap1: { ...STAYS, way: [1, 0] }, two_tap2: { ...STAYS, way: [0.45, -0.9] }, two_tap3: { ...STAYS, way: [0.4, -0.9], chips: 1.2 }, two_tap4: { ...STAYS, way: [1, 0], shove: 0.35, chips: 1.5, kick: 3 }, two_hold_chain: { ...STAYS, way: [0.4, 0.9], chips: 1.2 },
  hold_net: { ...STAYS, way: [1, 0] }, hold_trident: { ...STAYS, way: [1, 0], chips: 1.5 }, two_hold_net: { ...STAYS, way: [1, 0] }, two_hold_trident: { ...STAYS, way: [1, 0], chips: 1.5 },
  two_cut_a: { ...STAYS, way: [0.6, 0.8] }, two_cut_b: { ...STAYS, way: [0.6, -0.8] }, two_cut_c: { ...STAYS, way: [1, 0], chips: 1.4 },
};
/** (pictures shown at less than thirty a second: loops that hardly move, and what is over slowly) */
const EVERY: Record<string, number> = { big_1: 2, big_2: 2, stand_bare: 3, stand2: 2, stand3: 2, fall: 2 };
/** What of his old moves he makes no more: the taps and the hold are CROWD's. */
const GONE = /^(two_)?(tap\d|tap\d_home|hold|hold_on|hold_end)$/;
/** His lists out of CROWD: [its name, whose body it is]; the catch with the left arm is the same for net and trident. A blow in which the chain comes is the blow itself. */
const NEW: readonly (readonly [string, string])[] = [['tap1', 'tap1'], ['tap2', 'tap2'], ['tap3', 'tap3'], ['tap4', 'tap4'], ['tap1_home', 'tap1_home'], ['tap2_home', 'tap2_home'], ['tap3_home', 'tap3_home'], ['hold_net', 'hold_net'], ['hold_trident', 'hold_trident'], ['hold_chain', 'hold_chain'],
  ['catch', 'catch_trident'], ['catch_r', 'catch_chain'], ['run_catch', 'run_catch_trident'], ['run_catch_r', 'run_catch_chain'], ['tap1_catch', 'tap1_catch_trident'], ['tap3_catch', 'tap3_catch_trident']];
const gaitsOf = (arms: GfArms): Record<string, From> => ({ stand: gait(GF_STAND, 'stand', arms, 3), run: gait(arms === 'two' ? GF_RUN_TWO : GF_RUN, 'run', arms, 1) });
const AIRS = (two: boolean): string[] => [...Object.keys(AIR).filter((n) => !GONE.test(n)), ...Object.keys(SMEARED), ...Object.keys(SWEEPS)].filter((n) => n.startsWith('two_') === two);
function bodyOf(arms: GfArms): FirstHero {
  const two = arms === 'two', w = two ? 'two_' : '', stride = (GF_PACE * GF_STRIDE) / 39.19, G = gaitsOf(arms);
  const old = Object.fromEntries(Object.keys(MOVES).filter((n) => n.startsWith('two_') === two && !GONE.test(n)).map((n) => { const k = n.replace('two_', ''); return [k, list(of(n, EVERY[k] ?? 1), BLOWS[n] ? { blow: BLOWS[n] } : {}, k === 'big_go')]; }));
  const crowd = Object.fromEntries(NEW.map(([n, from]) => [n, list(of(w + from), BLOWS[w + n.replace('_catch', '')] ? { blow: BLOWS[w + n.replace('_catch', '')] } : {}, /^tap3/.test(n))]));
  const first = (n: string): number => (SMEARED[n] ?? SWEEPS[n] ?? AIR[n]).from;
  return {
    hero: two ? 'gladiator-two' : 'gladiator', tall: 72, more: { air: Object.fromEntries(AIRS(two).map((n) => [n.replace('two_', ''), first(n)])) },
    lists: {
      stand: list(G.stand, { steady: 3 }), run: list(G.run, { stride }), town_stand: list(gait(GF_TOWN, 'town', arms, 6), { steady: 2 }), town_walk: list(gait(GF_TOWN_WALK, 'town_walk', arms, 1), { stride }),
      ...(two ? {} : { run_bare: list(gait(GF_RUN_BARE, 'run_bare', arms, 1), { stride }) }), ...old, ...crowd, ...Object.fromEntries(AIRS(two).map((n) => [`air_${n.replace('two_', '')}`, air(n)])),
    },
  };
}
/** WHAT THE CROWD GIVES HIM (gladiator-arena, and gladiator-arenatwo over him with two swords), a file of its own, taken in when he first has any of it: `<net|trident|chain>_<list>` laid over each list he may wear it
 * in, and, with the first, whatever flies. */
const WORN_IN = ['roll', 'struck_f', 'struck_b', 'big_in', 'big_1', 'big_2', 'big_3', 'big_go', 'big_end', 'cut_a', 'cut_b', 'cut_c'];
function arenaOf(arms: GfArms): FirstHero {
  const two = arms === 'two', w = two ? 'two_' : '', G = gaitsOf(arms), lists: Record<string, FirstList> = {}, have = { ...MOVES } as Record<string, Move>;
  for (const a of ARENA) {
    const on = (p: GfPosed): GfPosed => ({ ...p, arena: [WORN[a](p)] }), own = (p: GfPosed): GfPosed => p, put = (n: string, l: FirstList): void => { lists[`${a}_${n}`] = l; };
    for (const n of ['stand', 'run']) put(n, upon(G[n], on));
    for (const [n] of NEW) if (/^tap\d(_home)?$/.test(n)) put(n, upon(of(w + n), on));
    for (const n of WORN_IN) if (have[w + n]) put(n, upon(of(w + n, EVERY[n] ?? 1), on));
    // (he falls: it is on him for the first of it, and goes)
    put('fall', upon(of(w + 'fall', 2), on, 0, 7));
    const hold = of(`${w}hold_${a}`);
    put(`hold_${a}`, upon({ ...hold, canvas: a === 'chain' ? WIDE : C }, own, 0, a === 'chain' ? hold.n : HOLDS[a].hit + 1));
    for (const [n, t] of [['catch', 8], ['run_catch', 8], ['tap1_catch', two ? 12 : 18], ['tap3_catch', two ? 12 : 19]] as const) put(n, upon({ ...of(`${w}${n}_${a}`), canvas: C }, own, t));
  }
  if (!two) Object.assign(lists, thrown());
  return { hero: two ? 'gladiator-arenatwo' : 'gladiator-arena', tall: 72, lists, more: { way: { ways: WAYS, wakes: WAKES.length, caught: CAUGHT, tugs: TUGS, falls: FALLS.all, high: [HIGH.trident, HIGH.net] } } };
}
const thrown = (): Record<string, FirstList> => ({
  ...Object.fromEntries((Object.keys(TOSS) as ArenaName[]).map((a) => [`toss_${a}`, loosened(TOSS[a], false, (i, side) => toss(a, i, side))])),
  flying: loosened(WAYS, true, (i) => flying(i)), stuck: loosened(WAYS * 3, true, (i) => stuck(Math.floor(i / 3), i % 3)), falls: loosened(FALLS.n, false, (i, side) => falls(i, side)),
  over: loosened(CAUGHT.length * TUGS, true, (i) => over(Math.floor(i / TUGS), i % TUGS), 11), wake: loosened(WAYS * WAKES.length, true, (i) => wake(Math.floor(i / WAKES.length), i % WAKES.length)),
});
export const heroOf = (look: string): FirstHero => (look === 'two' ? bodyOf('two') : look === 'arena' ? arenaOf('shield') : look === 'arenatwo' ? arenaOf('two') : bodyOf('shield'));
export const HERO: FirstHero = heroOf('shield');
