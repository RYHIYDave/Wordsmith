// The two later towns themselves (their grounds: grounds_places.ts): how each is laid, by which layout, and where its people stand.
import type { Layout } from '../src/art/solid/world';
import { layCamp } from '../src/art/camp_anew';
export const MAIN: Record<string, { lay: (l: Layout) => unknown; layout: string; folk: [string, number, number][] }> = {
  camp: { lay: layCamp, layout: 'godot/assets/campclear/layout.json', folk: [['stranger', 16.5, 19.5], ['armourer', 32.1, 16.5], ['mystic', 26.4, 17.6], ['wordsmith', 21.5, 28.5]] },
};
