// THE CANNONEER'S LISTS FOR THE GAME (tools/first/bake.ts): standing, running, in town, his three shots. Each picture is painted by art/first/cannoneer.ts from the poses of
// art/first/cannoneer_stands.ts and cannoneer_moves.ts.
// THE KEGS ON HIS BACK are how many barrels he may still set down: he is painted with none, and <list>+1, +2, +3 are what each keg more adds, laid over him by godot/scripts/first/cannoneer.gd.
import { CF_CANVAS, paintCf } from '../../src/art/first/cannoneer';
import type { CfSide } from '../../src/art/first/cannoneer';
import { CF_GUN, gunAt, poseCf } from '../../src/art/first/cannoneer_bones';
import type { CfMove, CfPosed } from '../../src/art/first/cannoneer_bones';
import { CF_MOVES, CF_REST } from '../../src/art/first/cannoneer_stands';
import { CF_BLOWS } from '../../src/art/first/cannoneer_moves';
import { WU_RIM } from '../../src/art/warrior_up';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { paintWithoutCanvas } from '../../tests/helpers';
import type { FirstHero, FirstList, Shot } from './bake';
paintWithoutCanvas();

/** WHAT HANGS ON HIM GOES ON when he is stopped: his belly, his beard, his kegs on a spring of their own, driven by how his chest is thrown (dots, by picture). */
const SPRUNG = new Map<string, V3[]>();
export function sprung(m: CfMove): V3[] {
  let o = SPRUNG.get(m.name);
  if (o) return o;
  const chest = (f: number): V3 => { const p = poseCf(m, CF_REST, f, false).s; return lerp3(p.ribs, p.neck, 0.4); }, N = 6, c = Array.from({ length: m.n * N + 1 }, (_, i) => chest(i / N));
  const x = [0, 0, 0], v = [0, 0, 0]; o = [[0, 0, 0]];
  // (a third of a second to and fro, half of it gone in each; 4.4 dots at most)
  const w = (2 * Math.PI) / 9.5, damp = 0.16;
  for (let i = 1; i <= m.n * N; i++) {
    for (let k = 0; k < 3; k++) { const a = i > 1 ? (c[i][k] - 2 * c[i - 1][k] + c[i - 2][k]) * N * N : 0; v[k] += (-w * w * x[k] - 2 * damp * w * v[k] - a * 0.55) / N; x[k] += v[k] / N; }
    const l = Math.hypot(x[0], x[1], x[2]); if (l > 4.4) for (let k = 0; k < 3; k++) { x[k] *= 4.4 / l; v[k] *= 0.8; }
    if (i % N === 0) o.push([x[0], x[1], x[2]]);
  }
  SPRUNG.set(m.name, o);
  return o;
}
export function posed(m: CfMove, f: number): CfPosed { const p = poseCf(m, CF_REST, f); return m.hit === undefined ? p : { ...p, swing: sprung(m)[Math.min(m.n, Math.round(f))] }; }

const C = CF_CANVAS;
/** Every `step`th picture of a move; `kegs`: 0 he himself, 1 to 3 what that keg adds to him with one less. */
function list(m: CfMove, step: number, kegs: number, more: Partial<FirstList> = {}): FirstList {
  const n = m.loop ? m.n / step : m.n + 1, still = ['stand', 'town_stand'].includes(m.name);
  const paint = (side: CfSide, i: number, k: number): Uint8ClampedArray => paintCf(posed(m, i * step), side, k, WU_RIM, still && i ? posed(m, 0) : null).px.d as unknown as Uint8ClampedArray;
  return {
    n, fps: 30 / step, ...(m.hit === undefined ? {} : { hit: m.hit / step }), ...more,
    ...(kegs ? {} : { room: (i: number) => { const { s, gun } = posed(m, i * step); return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], root: gunAt(gun, CF_GUN.breech), tip: gunAt(gun, CF_GUN.mouth) }; } }),
    shot: (side, i): Shot => {
      const d = new Uint8ClampedArray(paint(side as CfSide, i, kegs));
      if (kegs) { const was = paint(side as CfSide, i, kegs - 1); for (let j = 0; j < d.length; j += 4) if (d[j] === was[j] && d[j + 1] === was[j + 1] && d[j + 2] === was[j + 2] && d[j + 3] === was[j + 3]) d[j + 3] = 0; }
      return { w: C.w, h: C.h, d, ax: C.ax, ay: C.ay };
    },
  };
}
/** The game's own pace for him: 4.6 tiles a second at a run. */
const PACE = 4.6;
const lists: Record<string, FirstList> = {};
for (const k of [0, 1, 2, 3]) {
  const nm = (n: string): string => (k ? `${n}+${k}` : n);
  lists[nm('stand')] = list(CF_MOVES.stand, 3, k);
  lists[nm('run')] = list(CF_MOVES.run, 1, k, { stride: (PACE * CF_MOVES.run.n) / 30 });
  lists[nm('town_stand')] = list(CF_MOVES.town_stand, 3, k);
  lists[nm('town_run')] = list(CF_MOVES.town_walk, 1, k, { stride: (PACE * 0.62 * CF_MOVES.town_walk.n) / 30 });
  for (const t of ['tap1', 'tap2', 'tap3']) lists[nm(t)] = list(CF_BLOWS[t], 1, k, { blow: { way: [1, 0], next: CF_BLOWS[t].chain } });
}
export const HERO: FirstHero = { hero: 'cannoneer', tall: 74, lists };
