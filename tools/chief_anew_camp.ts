// WHERE THE BONE HEAPS OF THE TROLL CHIEFTAIN'S CAMP LIE, in each laying of floor 9 (src/art/pinewood_things.ts boneHeap) and in the trolls' city: the skulls that roll off them as he sits down for the
// last time (godot/scripts/act1/chief_anew_end.gd):   npx tsx tools/chief_anew_camp.ts   ->  godot/assets/monsters/chief_anew_camp.json {laying: [[x, y], ...]}
import { writeFileSync } from 'node:fs';
import { PLACES } from './solid_places';
import { HEAPS } from '../src/art/pinewood_things';
import { HEAP } from '../src/art/troll_city';
const p = PLACES.pinewood_anew ?? PLACES.pinewood, out: Record<string, number[][]> = {};
for (const n of p.layings) { HEAPS.length = 0; p.lay(n); out[n] = HEAPS.map((q) => [...q]); }
out.trollcity = [HEAP];
writeFileSync('godot/assets/monsters/chief_anew_camp.json', JSON.stringify(out));
console.log(JSON.stringify(out));
