// THE DEMON'S LISTS FOR THE GAME (tools/first/bake.ts), a beast off its leash: all he does (src/art/demon_beast.ts), his claws' trails over it (demon_beast_fx.ts), and, in a file of their own (`demon-things`), what
// the floor does: the crack he falls into, the blast he comes out in, the fire Damnation rips up. Which list is when: godot/scripts/first/demon.gd.
//   npx tsx tools/first/bake.ts demon;  npx tsx tools/first/bake.ts demon-things
// HIS COLOURS are those of his ring at its least; `more.hot` says for each what it is at its widest, `more.kinds` what it is with each kind of talon (demon_inks.gd has it so for his old pictures).
import { paintWithoutCanvas } from '../../tests/helpers';
import { gameSwitches } from '../godot_switches';
import { DEMON_ANEW, HOT, KINDS, LOW, PARTS, kindOf } from '../../src/art/demon_anew';
import { BEAST_CANVAS, DAMN, DEMON_BEAST, GATE, GO_INTO, HIT, NEXT, THIRD, drawBeast } from '../../src/art/demon_beast';
import { BLAST, RIP, SIGN, blastPic, crackPic, gashPic, ripPic, signPic, trail } from '../../src/art/demon_beast_fx';
import type { Pic } from '../../src/art/demon_beast_fx';
import type { Drawn } from '../../src/dev/sculpt';
import { SEEN } from '../../src/art/skin';
import { MORE_TURN } from '../../src/art/sides_more';
import type { V3 } from '../../src/art/skeleton';
import { tipsAt } from '../demon_moves_check';
import type { FirstHero, FirstList, Shot } from './bake';

paintWithoutCanvas(); gameSwitches(); DEMON_ANEW.on = true;
const kept = new Map<string, Drawn>();
const drawn = (name: string, i: number, side: string): Drawn => { const k = `${name} ${i} ${side}`; let d = kept.get(k); if (!d) { if (kept.size > 70) kept.clear(); kept.set(k, (d = drawBeast(DEMON_BEAST[name], i, MORE_TURN[side as 'front']))); } return d; };
/** Where he moves slowly every second picture is painted and shown twice: on his way home from a blow, hanging on the edge of the floor. */
const SLOW: Readonly<Record<string, number>> = { tap1: 22, tap2: 22, tap3: 35, hold: 33, big_1: 8, big_2: 8, big_3: 0, big_end: 15, roar: 24, tap1_walk0: 22, tap2_walk0: 22, tap3_walk0: 35, tap1_walk2: 22, tap2_walk2: 22, tap3_walk2: 35 };
const slow = (name: string, i: number): number => { const from = SLOW[name] ?? 999; return i < from ? i : from + 2 * Math.floor((i - from) / 2); };
const mid = (ps: readonly V3[]): V3 => [0, 1, 2].map((c) => ps.reduce((a, p) => a + p[c], 0) / ps.length) as unknown as V3;
/** (he is painted on the floor he stands on: what digs under it is let down by as much) */
const low = (v: V3, cut: number): V3 => [v[0], v[1], v[2] - cut];
const size = { w: BEAST_CANVAS.w, h: BEAST_CANVAS.h, ax: BEAST_CANVAS.ax, ay: BEAST_CANVAS.ay };
const list = (name: string, more: Partial<FirstList> = {}, n = DEMON_BEAST[name].n, of = (i: number): number => i): FirstList => {
  const m = DEMON_BEAST[name];
  // (on the run a rake is over where the next begins: he runs on)
  if (name.includes('_walk')) n = name.startsWith('tap3') ? 36 : NEXT + 2;
  return {
    n, fps: m.fps, ...more,
    shot: (side, i): Shot => { const d = drawn(name, of(slow(name, i)), side); return { ...size, d: d.px.d, part: d.stuff }; },
    room: (i) => { const s = tipsAt(m, of(i) / m.fps).s, sunk = m.sunk(of(i) / m.fps); return { feet: [low(s.ankleL, sunk), low(s.ankleR, sunk)], head: low(s.head, sunk), trunk: [low(s.pelvis, sunk), low(s.neck, sunk)], hands: [low(s.handL, sunk), low(s.handR, sunk)], shoulders: [low(s.shoulderL, sunk), low(s.shoulderR, sunk)] }; },
    ...(/^(tap|hold)/.test(name) ? { over: (side, i): Shot | null => { const t = trail(name, i, drawn(name, slow(name, i), side), size, MORE_TURN[side as 'front'], (f) => tipsAt(m, f / m.fps), Math.round(m.cut * (Math.sqrt(3) / 2) * SEEN)); return t; } } : {}),
  };
};
/** A word made of something (fire, ice) goes along the way of the claw that strikes. */
const way = (name: string, c: 'L' | 'R', at: readonly [number, number]): NonNullable<FirstList['path']> => ({ at, of: (f) => { const q = tipsAt(DEMON_BEAST[name], f / 30), tip = mid(q[c]), hand = c === 'L' ? q.s.handL : q.s.handR; return { root: [tip[0] + (hand[0] - tip[0]) * 1.7, tip[1] + (hand[1] - tip[1]) * 1.7, tip[2] + (hand[2] - tip[2]) * 1.7], tip, mid: mid([q.s.ribs, q.s.neck]) }; } });
/** A hit moves nobody unless the move's own text says so. */
const STAYS = { shove: 0, throw: 0, high: 0 };
const RUNS = 3.062;  // (20 pictures of 6 dots each, tiles: src/art/demon_beast.ts GOES)
const hex = (c: readonly number[]): string => `#${[...c, 255].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const taps = (walk: string): Record<string, FirstList> => ({
  [`tap1${walk}`]: list(`tap1${walk}`, { hit: HIT, blow: { ...STAYS, way: [0.35, -0.94], hold: 1, chips: 0.9 }, path: way(`tap1${walk}`, 'L', [12, 16]) }),
  [`tap2${walk}`]: list(`tap2${walk}`, { hit: HIT, blow: { ...STAYS, way: [0.35, 0.94], hold: 1, chips: 0.9 }, path: way(`tap2${walk}`, 'R', [12, 16]) }),
  [`tap3${walk}`]: list(`tap3${walk}`, { hit: THIRD.hit, blow: { ...STAYS, way: [1, 0], hold: 2, chips: 1.5, kick: 2 }, path: way(`tap3${walk}`, 'L', [18, 21]) }),
});
export const HERO: FirstHero = {
  hero: 'demon', tall: 84, hot: /^run$/, cold: (n) => (/^(tap|struck)/.test(n) ? n.replace(/_walk(\d)$/, ' walking $1') : /^(go|halt\w*|roll)$/.test(n) ? 'off' : n === 'tap1_on' ? 'tap1' : /^big_(in|1)$/.test(n) ? 'big_in' : /^big_(2|3)$/.test(n) ? 'big_2' : /^big_/.test(n) ? 'big_go' : undefined),
  more: {
    card_side: 3, into: GO_INTO, next: [NEXT, NEXT, 34], third: { dig: THIRD.dig, hit: THIRD.hit }, damn: { dig: DAMN.dig, held: DAMN.held, rip: DAMN.rip }, gate: GATE,
    hot: Object.fromEntries(LOW.map((c, i) => [hex(c), hex(HOT[i])])),
    kinds: KINDS.map((_, k) => { const c = kindOf(k); return Object.fromEntries((['iron', 'plate', 'strap'] as const).flatMap((p) => c[p].low.map((l, i) => [hex(LOW[PARTS[p] + i]), [hex(l), hex(c[p].hot[i])]]))); }),
  },
  lists: {
    // (he breathes 48 pictures at 15 a second: as long as his 96 at 30)
    stand: list('stand', { fps: 15, steady: 1 }, DEMON_BEAST.stand.n / 2, (i) => i * 2), run: list('run', { stride: RUNS }), go: list('go'), halt: list('halt'),
    ...taps(''), ...taps('_walk0'), ...taps('_walk2'),
    hold: list('hold', { hit: DAMN.rip, blow: { ...STAYS, way: [1, 0], hold: 2, chips: 1.2 } }),
    big_in: list('big_in'), big_1: list('big_1'), big_2: list('big_2'), big_3: list('big_3'), big_drop_1: list('big_drop_1'), big_drop_2: list('big_drop_2'), big_go: list('big_go', { hit: GATE.burst }), big_end: list('big_end'),
    halt_5: list('halt_5'), halt_10: list('halt_10'), halt_15: list('halt_15'), tap1_on: list('tap1_on', {}, HIT), roar: list('roar'),
    roll: list('roll'), struck_f: list('struck_f'), struck_b: list('struck_b'), fall: list('fall'),
  },
};
/** What the floor does, by itself. */
const pic = (p: Pic): Shot => p, one = { one: 'front' as const };
const crack = (name: string, n: number, more: Partial<FirstList> = {}): FirstList => ({ n, ...more, shot: (side, i) => pic(crackPic(name, i, MORE_TURN[side as 'front'])) });
const THINGS: FirstHero = {
  hero: 'demon', tall: 84, hot: /^none$/, cold: (n) => (n === 'sign' ? 'sign' : n.startsWith('crack_') ? (/go|end/.test(n) ? 'crack out' : n) : 'things'),
  lists: {
    crack_in: crack('big_in', 24), crack_on: crack('big_3', 16), crack_go: crack('big_go', 16), crack_end: crack('big_end', 6), crack_fall: crack('fall', 52, { fps: 20 }),
    blast: { n: BLAST.n, ...one, shot: (_, i) => pic(blastPic(i, false)) }, blast_front: { n: BLAST.n, ...one, shot: (_, i) => pic(blastPic(i, true)) }, sign: { n: (SIGN.grow + SIGN.loop) * 4, shot: (side, i) => pic(signPic(i, MORE_TURN[side as 'front'])) }, gash: { n: RIP.n, ...one, shot: (_, i) => pic(gashPic(i)) }, rip: { n: RIP.n, ...one, shot: (_, i) => pic(ripPic(i)) },
  },
};
export const heroOf = (look: string): FirstHero => { if (look !== 'things') throw new Error(`no look ${look}`); return THINGS; };
