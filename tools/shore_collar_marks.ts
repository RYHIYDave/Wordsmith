// WHERE HIS GREAT CHAIN LIES ON HIM IN HIS ENTRANCE ON HIS SHORE (src/art/chained_anew_entrance.ts's pictures; godot/scripts/shore/shore_entrance.gd `_lies`): in each picture of his waiting and of his
// scene, his collar's ring, the top of his left shoulder and a hand's breadth outside his left hip; each tiles before him, tiles to his left, game pixels up (nine numbers a picture).
//   npx tsx tools/shore_collar_marks.ts      writes godot/scripts/shore/shore_collar_marks.gd
import { writeFileSync } from 'node:fs';
import { caEntrance } from '../src/art/chained_anew_entrance';
import { BIG, marksOf } from '../src/art/chained_fight_moves';
import { asFight } from '../src/art/chained_fight_entrance';
import { TILE3 } from '../src/art/new_mobs3';
type V = readonly number[];
const T = (p: V): number[] => [(p[0] / TILE3) * BIG, (p[1] / TILE3) * BIG, (p[2] / 2) * BIG].map((x) => Math.round(x * 1000) / 1000), out: string[] = [];
for (const l of caEntrance('front').lists) {
  if (l.name !== 'idle' && l.name !== 'scene') continue;
  const q = l.frames.flatMap((f) => {
    const s = f.s, left = s.hips[1];
    return [...marksOf(asFight(f)).slice(0, 3), ...T([s.shoulderL[0] + s.chest[1][0] * 1.5, s.shoulderL[1] + s.chest[1][1] * 1.5, s.shoulderL[2] + 6]), ...T(s.pelvis.map((c, i) => c + left[i] * 19))];
  });
  out.push(`\t"${l.name}": {"fps": ${l.fps.toFixed(1)}, "at": [${q.join(', ')}]}`);
}
writeFileSync('godot/scripts/shore/shore_collar_marks.gd', `## WRITTEN BY tools/shore_collar_marks.ts, never by hand: his collar's ring, his left shoulder and outside his left hip in each picture of his entrance on his shore; of each tiles before him,\n## tiles to his left, game pixels up.\nextends RefCounted\n\nconst AT := {\n${out.join(',\n')},\n}\n`);
console.log(out.map((o) => `${o.slice(0, 200)} ... ${o.slice(-120)}`).join('\n'));
