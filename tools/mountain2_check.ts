// THE MOUNTAIN'S SECOND HALF, checked picture by picture: a limb asked for more than its length (more than 1.5 dots), and how high the lowest of each stands over the floor.
//   node --import tsx tools/mountain2_check.ts [who]
import { ALL } from '../src/art/mountain2_all';
import { SHORT } from '../src/art/mountain2_solid';
for (const who of process.argv[2] ? [process.argv[2]] : Object.keys(ALL)) {
  const bad: string[] = [], over: string[] = [];
  for (const [l, c] of Object.entries(ALL[who])) if (!c.pic) for (let f = 0; f < c.frames; f++) {
    if (c.hold && c.hold(f) !== f) continue;
    SHORT.worst = 0; const o = c.draw(f, 0), low = Math.min(...o.tris.flatMap((t) => t.p.map((p) => p[2])));
    if (SHORT.worst > 1.5) bad.push(`${l}:${f} ${SHORT.worst.toFixed(1)}`);
    if (low > 1.5 && !['rolling', 'glob'].includes(l)) over.push(`${l}:${f} ${low.toFixed(1)}`);
    if (low < -1.2 && !o.floorCut) over.push(`${l}:${f} UNDER ${low.toFixed(1)}`);
  }
  console.log(`${who}: too long ${bad.length ? bad.join(', ') : 'none'}; off the floor ${over.length ? over.join(', ') : 'none'}`);
}
