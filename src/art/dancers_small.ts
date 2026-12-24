// THE DANCERS AND THE SHADES ANEW, all that are painted, under their names: what the bake and the pictures ask (tools/godot_bake_dancers.ts,
// tools/dancers_look.ts). (The Reflections are made of the heroes' own pictures, in the bake: art/reflections_broken.ts.)
import type { CityClip } from './city_moves';
import { YAWS } from './city_small';
import type { Drawn } from './city_small';
import { DANCERS, DANCE_CANVAS, DANCE_COLOURS, DT, drest, paintDancer } from './dancers_anew';
import type { Dancer } from './dancers_anew';
import { dancerClips, drawnDancer } from './dancers_moves';
import { RIME_REST, SHADE_CANVAS, SHADE_COLOURS, SHAPE_REST, ST2, paintRime, paintShape } from './shades_anew';
import type { RimePose, ShapePose } from './shades_anew';
import { RIME_CLIPS, SHAPE_CLIPS } from './shades_moves';

export { YAWS };
export const DANCE_ALL = [...DANCERS, 'shape', 'rime'] as readonly string[];
export const isDancer = (w: string): w is Dancer => (DANCERS as readonly string[]).includes(w);
export const listsOfDance = (who: string): Record<string, CityClip<unknown>> => (who === 'shape' ? SHAPE_CLIPS : who === 'rime' ? RIME_CLIPS : dancerClips(who as Dancer)) as unknown as Record<string, CityClip<unknown>>;
export const coloursOfDance = (who: string): { ramps: Record<string, readonly string[]>; swaps: readonly Record<string, string>[] } => (isDancer(who) ? { ramps: DT, swaps: DANCE_COLOURS(who) as readonly Record<string, string>[] } : { ramps: ST2, swaps: SHADE_COLOURS as readonly Record<string, string>[] });
const shade = (who: string, side: number, q: unknown): Drawn => {
  if (who === 'shape') { const p = q as ShapePose, r = paintShape(YAWS[side], p); return { px: r.px, C: SHADE_CANVAS, eyes: r.eyes, dead: p.dead > 0.5 }; }
  const p = q as RimePose;
  const left = side >= 2, away = side === 1 || side === 3;
  const way: readonly [number, number] = p.way[0] > 0.5 ? [left ? -p.way[0] : p.way[0], away ? -0.5 : p.way[1]] : left ? [-p.way[0], p.way[1]] : p.way;
  const r = paintRime(YAWS[side], { ...p, way }); return { px: r.px, C: SHADE_CANVAS, eyes: r.eyes, dead: p.dead > 0.5 };
};
export const restDance = (who: string, side: number): Drawn => { if (!isDancer(who)) return shade(who, side, who === 'shape' ? SHAPE_REST : RIME_REST); const r = paintDancer(who, YAWS[side], drest(who)); return { px: r.px, C: DANCE_CANVAS, eyes: r.eyes, dead: false }; };
export const drawDance = (who: string, list: string, f: number, side: number): Drawn => (isDancer(who) ? drawnDancer(who, list, f, side) : shade(who, side, listsOfDance(who)[list].pose(f)));
