// The two later towns themselves (their grounds: grounds_places.ts): how each is laid, by which layout, and where its people stand.
import type { Layout } from '../src/art/solid/world';
import { layCamp } from '../src/art/camp_anew';
import { RIM_FOLK, layRim } from '../src/art/rim_anew';
export const MAIN: Record<string, { lay: (l: Layout, step?: number) => unknown; layout: string; folk: [string, number, number][]; /** (what moves, as a still has it) */ still?: string; /** (tiles the story shuts and opens by itself, not the map) */ story?: number[][] }> = {
  camp: { lay: layCamp, layout: 'godot/assets/campclear/layout.json', folk: [['stranger', 16.5, 19.5], ['armourer', 32.1, 16.5], ['mystic', 26.4, 17.6], ['wordsmith', 21.5, 28.5]], still: 'heat0:2,loaf0:0,loaf1:0,loaf2:0,loaf3:0,water0:5,cart0:0:2.25:-0.1,cart1:0:4.6:0.2,iron0:0', story: [[19, 14], [20, 14], [16, 17], [11, 22], [38, 25], [39, 25]] },
  rim: { lay: layRim, layout: 'godot/assets/rim/layout.json', folk: RIM_FOLK, story: [[3, 11]] },
};
