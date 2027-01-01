// THE WARRIOR'S LISTS FOR THE GAME (tools/first/bake.ts): his great sword, standing, running (art/warrior_first_moves.ts), his plain chain (art/first/warrior_blows.ts), all painted by
// art/warrior_first.ts; and the rest of what he does, with each of his weapons (art/first/warrior_more.ts). The stroke of steel is a picture of its own over him.
//   npx tsx tools/first/bake.ts warrior              his plain great sword       -> godot/assets/first/warrior/warrior.json
//   npx tsx tools/first/bake.ts warrior-axe          the battle axe; so -hammer, and every weapon with a name of its own (art/first/warrior_looks.ts LOOKS: warrior-gyre, warrior-millstone ...)
import { SCARF_TONES, WF_CANVAS, inHand, onArm, paintFirst, swordOf } from '../../src/art/warrior_first';
import type { ArmOf, Coat, FirstFrame } from '../../src/art/warrior_first';
import { scarfAt } from './warrior_scarf';
import { ALL, FLY, flyPicture, inMove, lentMove, lentPicture, moreOf, morePicture, moreSkeleton } from '../../src/art/first/warrior_more';
import type { ArmKind, More } from '../../src/art/first/warrior_more';
import { KIND_OF, LOOKS } from '../../src/art/first/warrior_looks';
import { WF_MOVES, drape, skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';
import { BLOWS, blowPicture, blowSkeleton, inBlow } from '../../src/art/first/warrior_blows';
import type { Blow } from '../../src/art/first/warrior_blows';
import type { Painted } from '../../src/art/first_paint';
import { ENDS } from '../../src/art/first_scarf';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { Skeleton, V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Room, Shot } from './bake';

/** (the coat of a move is stepped through once for each painter, whatever sides it paints) */
const hung = new Map<string, Coat[]>();
const coatOf = (m: WfMove): Coat[] => { let c = hung.get(m.name); if (!c) hung.set(m.name, (c = drape(m))); return c; };
/** Places in his own room, in dots: the middle of each foot; the knot of his scarf; hips and neck; the sword. */
function roomOf(s: Skeleton, arm: ArmOf | null = null): Room {
  const w = arm ? { guard: onArm(arm, inHand(s), arm.root), tip: onArm(arm, inHand(s), arm.strikes) } : swordOf(s), [cf, cl, cu] = s.upper, knot = add(add(add(s.neck, mul(cf, -6.6)), mul(cl, 3.4)), mul(cu, 0.4));
  return { head: s.head, feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], knot, trunk: [s.pelvis, s.neck] as readonly V3[], root: w.guard, tip: w.tip };
}
/** Where his burning slit is seen in a picture: of its dots the one nearest their middle; null with fewer than three (from behind, or an arm before it). */
function slit(p: Painted): readonly [number, number] | null {
  const k = p.names.indexOf('slit'), all: [number, number][] = [];
  if (k >= 0) for (let i = 0; i < p.part.length; i++) if (p.part[i] === k) all.push([i % WF_CANVAS.w, Math.floor(i / WF_CANVAS.w)]);
  if (all.length < 3) return null;
  const mx = all.reduce((a, [x]) => a + x, 0) / all.length, my = all.reduce((a, [, y]) => a + y, 0) / all.length, far = ([x, y]: [number, number]): number => Math.hypot(x - mx, y - my);
  return all.reduce((a, b) => (far(b) < far(a) ? b : a));
}
const shot = (d: Uint8ClampedArray, him?: Painted): Shot => ({ w: WF_CANVAS.w, h: WF_CANVAS.h, d, ax: WF_CANVAS.ax, ay: WF_CANVAS.ay, ...(him ? { part: him.part, eye: slit(him) } : {}) });
function going(m: WfMove, arm: ArmOf | null, more: Partial<FirstList> = {}): FirstList {
  return {
    n: m.n, fps: m.fps, ...more,
    room: (i) => roomOf(skeletonAt(m, i, m.fps), arm),
    shot: (side, i) => { const { drawn } = paintFirst(skeletonAt(m, i, m.fps), side, { coat: coatOf(m)[Math.min(m.n - 1, i)], away: m.away, ...(arm ? { arm } : {}) }); return shot(drawn.px.d, drawn); },
  };
}
function blow(m: Blow, arm: ArmOf | null): FirstList {
  return {
    n: m.n, hit: m.hit, ...(m.answer ? { blow: m.answer } : {}),
    room: (i) => roomOf(inBlow(m, i)),
    shot: (side, i) => { const { d, him } = blowPicture(m, side, i, false, false, arm); return shot(d, him); },
    path: { at: [m.hit - 1, m.hit + 4], of: (f) => { const s = blowSkeleton(m.keys, f), w = swordOf(s); return { root: w.guard, tip: w.tip, mid: lerp3(s.ribs, s.neck, 0.5) }; } },
    over: (side, i) => { const o = Math.abs(i - m.hit) > 8 ? null : blowPicture(m, side, i, true, true, arm).over; return o ? shot(o) : null; },
  };
}
/** One of the rest of his moves. */
function other(m: More, arm: ArmOf | null): FirstList {
  const lit = (i: number): boolean => m.stroke?.[i] !== undefined || m.wedge?.[i] !== undefined || (m.hit !== undefined && i > m.hit && i < m.hit + 6), at = m.hit !== undefined && m.stroke?.[m.hit] ? [m.hit - 1, Math.min(m.n - 1, m.hit + 4)] as const : null;
  return {
    n: m.n, fps: m.fps, ...(m.hit !== undefined ? { hit: m.hit } : {}), ...(m.stride ? { stride: m.stride } : {}), ...(m.hit !== undefined ? { blow: m.answer ?? {} } : {}), ...(m.name === 'stand' ? { steady: 3 } : {}),
    room: (i) => roomOf(inMove(m, i), arm),
    shot: (side, i) => { const { d, him } = morePicture(m, side, i, arm, { over: false }); return shot(d, him); },
    ...(at ? { path: { at, of: (f: number) => { const s = moreSkeleton(m, f), h = inHand(s), w = arm ? { guard: onArm(arm, h, arm.root), tip: onArm(arm, h, arm.tip) } : swordOf(s); return { root: w.guard, tip: w.tip, mid: lerp3(s.ribs, s.neck, 0.5) }; } } } : {}),
    ...(m.stroke || m.wedge ? { over: (side, i) => { const o = lit(i) ? morePicture(m, side, i, arm).over : null; return o ? shot(o) : null; } } : {}),
  };
}
const lent = (name: string, arm: ArmOf | null, more: Partial<FirstList> = {}): FirstList => { const m = lentMove(name); return { n: m.n, fps: m.fps, ...more, room: (i) => roomOf(skeletonAt(m, i, m.fps), arm), shot: (side, i) => { const { d, him } = lentPicture(name, side, i, arm); return shot(d, him); } }; };
/** His scarf's two ends (art/first_scarf.ts), hung by the game from the knot behind his neck; its tones are those of the scarf round his neck (art/warrior_first.ts SCARF_TONES). */
const scarf = ENDS.map((e, i) => ({ at: 'knot', off: [0, 0, i ? -0.8 : 0.6], long: e.long, n: e.n, w: e.w, beat: e.beat, seed: e.seed, heavy: e.heavy, aside: e.aside, tear: e.tear, tones: SCARF_TONES, shade: i ? -0.7 : -0.3, trunk: 9.5, head: 13 }));
/** A move from one side with his scarf on him. */
const still = (m: WfMove, side: 'front' | 'toward', arm: ArmOf | null): FirstList => ({ n: m.n, fps: m.fps, one: side, steady: m.name.endsWith('run') ? undefined : 3, shot: (_s, i) => { const { drawn } = paintFirst(skeletonAt(m, i, m.fps), side, { coat: coatOf(m)[Math.min(m.n - 1, i)], away: m.away, ends: scarfAt(m, i, side), ...(arm ? { arm } : {}) }); return shot(drawn.px.d, drawn); } });
/** ON THE START SCREEN he stands before the wheel, seen from behind and from no higher than his own eyes, half as large again (tools/title_anew/README.md): the same him, every length of him `BIG` times as
 *  long before he is laid into dots. `up`: how far he has looked up (0 to 1), as a game begins. */
const BIG = 1.32, LOW = 10 * Math.PI / 180, ABOUT = 150;
export const titled = (i: number, arm: ArmOf | null, up = 0): FirstFrame => {
  const m = WF_MOVES.town, looks = (k: WfMove['keys'][number]): WfMove['keys'][number] => ({ ...k, pose: { ...k.pose, faceUp: ((k.pose as { faceUp?: number }).faceUp ?? 0) + 26 * up } as typeof k.pose });
  const s: Skeleton = skeletonAt(up > 0 ? { ...m, keys: m.keys.map(looks) } : m, i, m.fps);
  return paintFirst(s, 'away', {
    coat: coatOf(m)[Math.min(m.n - 1, i)], away: m.away, ends: scarfAt(m, i, 'away', 2.5, true), ...(arm ? { arm } : {}),
    with: (f, cam) => {
      const a = (ABOUT * Math.PI) / 180, c = Math.cos(a), q = Math.sin(a), tow = [(c - q) * Math.SQRT1_2, (-q - c) * Math.SQRT1_2] as const;
      Object.assign(cam, { right: [(c + q) * Math.SQRT1_2, (c - q) * Math.SQRT1_2, 0], eye: [tow[0] * Math.cos(LOW), tow[1] * Math.cos(LOW), Math.sin(LOW)], up: [-tow[0] * Math.sin(LOW), -tow[1] * Math.sin(LOW), Math.cos(LOW)] });
      for (let k = 0; k < f.P.length; k++) f.P[k] *= BIG;
      for (const k of f.marks) (k as { pts: readonly V3[] }).pts = k.pts.map((p) => [p[0] * BIG, p[1] * BIG, p[2] * BIG] as V3);
      for (const l of f.lamps) Object.assign(l, { a: l.a.map((v) => v * BIG), b: l.b.map((v) => v * BIG), r: l.r * BIG });
    },
  });
};
const title = (arm: ArmOf | null, up = false): FirstList => ({ n: up ? 12 : 90, fps: 30, one: 'away', steady: up ? undefined : 3, shot: (_s, i) => { const { drawn } = up ? titled(0, arm, (i + 1) / 12) : titled(i, arm); return shot(drawn.px.d, drawn); } });
const guardOf = (kind: ArmKind): WfMove => ({ ...WF_MOVES.stand, name: `stand ${kind}`, hung: undefined, keys: moreOf(kind, 'stand').keys });
/** Him with a weapon: '' his plain great sword, else one of art/first/warrior_looks.ts LOOKS. */
export function heroOf(look = ''): FirstHero {
  const arm = look ? LOOKS[look] : null, kind: ArmKind = look ? KIND_OF[look] : 'sword', own = Object.fromEntries(ALL.filter((m) => m.arm === kind).map((m) => [m.name, other(m, arm)]));
  return {
    // (HIS REACH IS HIS WEAPON'S AS IT IS DRAWN, tiles from the middle of him: the great sword's point as each of the three lands, 2.2, it was 1.7, and round him in the whirl, 2, as it was; the axe's edge, 2.05,
    // it was 1.7; the middle of the maul's head, 1.85, it was 1.4, and in the Earthquake 1.75, it was 1.4: tools/first/warrior_reach.ts)
    hero: `warrior${look ? `-${look}` : ''}`, tall: 72, reach: kind === 'axe' ? 2.05 : 2.2, cloth: scarf, more: kind === 'sword' ? { whirl: 2 } : kind === 'hammer' ? { spot: 1.85, ahead: 1.75 } : {},
    lists: {
      ...(kind === 'sword' ? { stand: going(WF_MOVES.stand, arm, { steady: 3 }), run: going(WF_MOVES.run, arm, { stride: 2.18 }), struck_f: going(WF_MOVES.struck_f, arm), struck_b: going(WF_MOVES.struck_b, arm), tap1: blow(BLOWS.cut1, arm), tap2: blow(BLOWS.cut2, arm), tap3: blow(BLOWS.cut3, arm) } : {}),
      ...own, roll: lent('roll', arm), fall: lent('fall', arm), town_stand: lent('town_stand', arm, { steady: 3 }), town_run: lent('town_run', arm, { stride: 2.18 }),
      // (the axe in the air is the same from every side)
      ...(kind === 'axe' ? { fly: { n: FLY, one: 'front' as const, shot: (_side: unknown, i: number) => shot(flyPicture(arm!, i)) } } : {}),
      // (ON HIS CARD, as he stands and runs in town, and IN THE BAG, in his guard: his scarf painted with him, for there the game does not hang it)
      card_stand: still(WF_MOVES.town, 'front', arm), card_run: still(WF_MOVES.townrun, 'front', arm), title: title(arm), title_up: title(arm, true), doll: still(kind === 'sword' ? WF_MOVES.stand : guardOf(kind), 'front', arm),
    },
  };
}
export const HERO: FirstHero = heroOf();
