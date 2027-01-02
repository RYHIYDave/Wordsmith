// ONE PICTURE OF A HERO WITH A UNIQUE WEAPON IN HIS HANDS, painted by his own painter from his own poses (tools/first/skins_two.ts, skins_two_sheet.ts).
import { GF_CANVAS } from '../../src/art/first/gladiator_bones';
import type { GfPosed, GfSide } from '../../src/art/first/gladiator_bones';
import { paintGladiator } from '../../src/art/first/gladiator';
import type { GfSkin, Hangs } from '../../src/art/first/gladiator_skins';
import { MOVES as GM, poseAt } from '../../src/art/first/gladiator_moves';
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { GF_RUN, GF_STAND, GF_TOWN, gfLoop } from '../../src/art/first/gladiator_gait';
import type { GfLoop } from '../../src/art/first/gladiator_gait';
import { GF_RUN_TWO } from '../../src/art/first/gladiator_life';
import { CF_CANVAS, breathOf, paintCf } from '../../src/art/first/cannoneer';
import type { CfSide } from '../../src/art/first/cannoneer';
import { CF_MOVES } from '../../src/art/first/cannoneer_stands';
import { CF_BLOWS, posed } from '../../src/art/first/cannoneer_moves';
import { CANVAS, paintRaven } from '../../src/art/first/raven';
import { shotOf } from '../../src/art/first/raven_moves';
import { scytheOf, REST } from '../../src/art/first/raven_bones';
import { VIEW, scytheStuffs } from '../../src/art/first/raven';
import { skinScythe } from '../../src/art/first/raven_skins';
import { Clay, paint, ramp } from '../../src/art/heroes6/queen_solid';
import { FRIEND_RIM } from '../../src/art/hero3_knight';
import { CF_SPIN, cfStuffs, layCfGun } from '../../src/art/first/cannoneer';
import { Solid7, paint7 } from '../../src/art/anew_solid';
import { stage, viewOf } from '../../src/art/skin';
import { WU_RIM, turnedStage } from '../../src/art/warrior_up';
import { add, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { clothOf, looseOf } from './gladiator_him';

import { DEMON_ANEW, DEMON_WORN, LOW, PARTS, kindOf } from '../../src/art/demon_anew';
import { BEAST_CANVAS, DEMON_BEAST, drawBeast } from '../../src/art/demon_beast';
import { MORE_TURN } from '../../src/art/sides_more';
import { gameSwitches } from '../godot_switches';

/** The Demon's talons in the order of their icons (godot/scripts/heroes/demon_talons.gd): 3 the Debt Collectors, 4 the Long Burn, 5 the Unsigned Pair. */
const TALONS: Record<string, number> = { debtcollectors: 3, longburn: 4, unsignedpair: 5 };
export interface Cell { w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray }
const LOOPS: Record<string, [GfLoop, GfLoop]> = { stand: [GF_STAND, GF_STAND], run: [GF_RUN, GF_RUN_TWO], town: [GF_TOWN, GF_TOWN] }, went = new Map<string, ReturnType<typeof gfLoop>>();
/** What hangs on a weapon goes after the hand: down, and back from where the hand has come (`v`: dots a picture). */
export const hangs = (v: V3, wave: number): Hangs => { const l = Math.hypot(...v), k = l ? Math.min(0.75, l * 0.07) / l : 0; return { down: norm(add([0, 0, -1], mul([v[0], v[1], Math.min(0, v[2])], -k))), wave }; };
export function cellOf(hero: string, skin: string, move: string, f: number, side: string): Cell {
  if (hero === 'gladiator' || hero === 'two') {
    const arms = hero === 'two' ? 'two' : 'shield', own = hero === 'two' ? `two_${move}` : move;
    let p: GfPosed, was: GfPosed, loose, n: number;
    if (LOOPS[move]) { const k = `${move} ${arms}`; let q = went.get(k); if (!q) went.set(k, (q = gfLoop(LOOPS[move][hero === 'two' ? 1 : 0], arms))); n = q.length; p = q[f % n].p; was = q[(f + n - 1) % n].p; loose = q[f % n].loose; }
    else { const m = CROWD[own] ?? GM[own]; n = 40; p = poseAt(m, f); was = poseAt(m, Math.max(0, f - 1)); loose = CROWD[own] ? clothOf(own, f) : looseOf(own)[f]; }
    const r = paintGladiator({ ...p, arena: undefined }, side as GfSide, { loose, ...(skin ? { skin: skin as GfSkin, hangs: hangs(sub(p.swords[0].guard, was.swords[0].guard), f / n) } : {}) });
    return { ...GF_CANVAS, d: r.drawn.px.d as Uint8ClampedArray };
  }
  if (hero === 'cannoneer') {
    const m = CF_MOVES[move] ?? CF_BLOWS[move], o = posed(m, f), was = posed(m, Math.max(0, f - 1));
    const r = paintCf(o, side as CfSide, 3, undefined, null, skin ? { id: skin as never, hangs: hangs(sub(o.gun.p, was.gun.p), f / m.n) } : undefined);
    return { ...CF_CANVAS, d: r.px.d as unknown as Uint8ClampedArray };
  }
  if (hero === 'necromancer') { const { q, around } = shotOf(move, f); return { ...CANVAS, d: paintRaven(q, side, { ...around, ...(skin ? { skin: skin as never } : {}) }).drawn.px.d as Uint8ClampedArray }; }
  if (hero === 'demon') {
    gameSwitches(); DEMON_ANEW.on = true;
    DEMON_WORN.claws = (TALONS[skin] ? skin : '') as never;
    const kind = TALONS[skin.replace('now-', '')] ?? 0, d = drawBeast(DEMON_BEAST[move], f, MORE_TURN[side as 'front']).px.d as unknown as Uint8ClampedArray, to = new Map<number, readonly number[]>(), c = kindOf(kind);
    for (const p of ['iron', 'plate', 'strap'] as const) c[p].low.forEach((l, i) => { const o = LOW[PARTS[p] + i]; to.set((o[0] << 16) | (o[1] << 8) | o[2], l); });
    if (kind) for (let i = 0; i < d.length; i += 4) { const q = to.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); if (q && d[i + 3]) { d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } }
    return { ...BEAST_CANVAS, d };
  }
  throw new Error(hero);
}
void breathOf;

/** THE WEAPON BY ITSELF, flat to the eye, its point up to the right: what its picture in the bag must show as well. */
export function aloneOf(hero: string, skin: string): Cell {
  if (hero === 'gladiator') {
    const d = Math.SQRT1_2, way: V3 = [d, 0, d], g: V3 = [-9, 0, 30], p = poseAt(CROWD.tap1, 0), sword = { hand: 'R' as const, fist: [g[0] - way[0] * 3, 0, g[2] - way[2] * 3] as V3, way, edge: [d, 0, -d] as V3, guard: g, tip: [g[0] + way[0] * 27, 0, g[2] + way[2] * 27] as V3, back: false };
    const r = paintGladiator({ ...p, shield: null, arena: undefined, hip: undefined, swords: [sword] }, 'side' as GfSide, { no: ['body', 'shield', 'arena'], skin: skin as GfSkin, hangs: { down: [0, 0, -1], wave: 0.2 } });
    return { ...GF_CANVAS, d: r.drawn.px.d as Uint8ClampedArray };
  }
  if (hero === 'cannoneer') {
    const b = new Solid7(), u: V3 = norm([0.72, 0.62, 0.16]), up = norm(sub([0, 0, 1], mul(u, u[2])));
    b.sun = 0.56; layCfGun(b, cfStuffs(b, 0), { p: [-14, -12, 34], u, up } as never, 0, 'gun', 0, { id: skin as never, hangs: { down: [0, 0, -1], wave: 0.2 } });
    const C = CF_CANVAS, px = paint7(b, turnedStage(stage('front', C.ax, C.ay, C), CF_SPIN['front' as CfSide]), [], C.w, C.h, WU_RIM).px;
    return { ...C, d: px.d as unknown as Uint8ClampedArray };
  }
  if (hero === 'necromancer') {
    const c = new Clay(), s = scytheOf({ ...REST, sa: 90, se: 62, sr: 180, fold: 0.5, rs: 30 } as never, [0, -12, 46]), view = VIEW.frontL;
    c.kin = [[/^(sks|shaft)/, 'sh'], [/^skb/, 'bl'], [/^skt/, 't'], [/^sku/, 'u'], [/^skr/, 'r']]; scytheStuffs(c, view); skinScythe(c, s, skin as never, viewOf(view).rows as readonly V3[]);
    c.tri('crumb', c.stuff({ ramp: ramp('#07070f') }), [0, 0, 5], [0.2, 0, 5], [0, 0.2, 5], { ghost: true });
    return { ...CANVAS, d: paint(c, { view, ...CANVAS }, [], { cold: { from: norm([0.5, 0.58, -0.64] as V3), k: 1, tall: 96 } }, FRIEND_RIM).px.d as unknown as Uint8ClampedArray };
  }
  const c = cellOf('demon', skin, 'stand', 0, 'toward');
  return c;
}
