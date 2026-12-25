// THE DANCERS AND THE SHADES ANEW, all that are painted, under their names: what the bake and the pictures ask (tools/godot_bake_dancers.ts,
// tools/dancers_look.ts). (The Reflections are made of the heroes' own pictures, in the bake: art/reflections_broken.ts.)
import type { CityClip } from './city_moves';
import { YAWS } from './city_small';
import type { Drawn } from './city_small';
import { DANCERS, DANCE_CANVAS, DANCE_COLOURS, DT, drest, paintDancer } from './dancers_anew';
import type { Dancer } from './dancers_anew';
import { dancerClips, drawnDancer } from './dancers_moves';
import { RIME_COLOURS, drawnRime, rimePickedLists } from './rime_picked_art';
import type { RimeMoment } from './rime_picked_art';
import { HUSH_COLOURS, drawnHush, hushPickedLists } from './hush_picked_art';
import type { HushMoment } from './hush_picked_art';

export { YAWS };
export const DANCE_ALL = [...DANCERS, 'shape', 'rime'] as readonly string[];
export const isDancer = (w: string): w is Dancer => (DANCERS as readonly string[]).includes(w);
export const listsOfDance = (who: string): Record<string, CityClip<unknown>> => (who === 'shape' ? hushPickedLists : who === 'rime' ? rimePickedLists : dancerClips(who as Dancer)) as unknown as Record<string, CityClip<unknown>>;
export const coloursOfDance = (who: string): { ramps: Record<string, readonly string[]>; swaps: readonly Record<string, string>[] } => (isDancer(who) ? { ramps: DT, swaps: DANCE_COLOURS(who) as readonly Record<string, string>[] } : who === 'rime' ? RIME_COLOURS : HUSH_COLOURS);
const shade = (who: string, side: number, q: unknown): Drawn => {
  // (the Hush: as he picked it, hush_picked.ts)
  if (who === 'shape') return drawnHush(q as HushMoment, side);
  // (the Rime Shade: as he picked it, rime_picked.ts)
  return drawnRime(q as RimeMoment, side);
};
export const restDance = (who: string, side: number): Drawn => { if (!isDancer(who)) return shade(who, side, who === 'shape' ? hushPickedLists.idle.pose(0) : rimePickedLists.idle.pose(0)); const r = paintDancer(who, YAWS[side], drest(who)); return { px: r.px, C: DANCE_CANVAS, eyes: r.eyes, dead: false }; };
export const drawDance = (who: string, list: string, f: number, side: number): Drawn => (isDancer(who) ? drawnDancer(who, list, f, side) : shade(who, side, listsOfDance(who)[list].pose(f)));
