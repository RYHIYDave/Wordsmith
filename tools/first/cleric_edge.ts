// IS ANYTHING CUT OFF BY THE EDGE OF ITS PICTURE?   npx tsx tools/first/cleric_edge.ts tap1|tap2|tap3   Every picture of a blow from all eight sides, with all that flies; each with a dot in the outer two rows is named.
// (the general cut_scan.py does not read the files of the heroes drawn large)
import { CF_CANVAS as C } from '../../src/art/first/cleric';
import { MOVES, blowFrame } from '../../src/art/first/cleric_drape';
const m = process.argv[2]; let n = 0, bad = 0;
for (const sd of ['front','back','toward','frontL','sideL','backL','away','side']) for (let f = 0; f < 23; f++) {
  const p = blowFrame(MOVES[m], f, sd as 'side', {}).px.d; n++; let c = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let i = 0; i < C.w * C.h; i++) if (p[i * 4 + 3]) { const x = i % C.w, y = (i / C.w) | 0; if (x < 2 || y < 2 || x > C.w - 3 || y > C.h - 3) c++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (c) { bad++; console.log(`${m} ${sd} ${f}: ${c} dots at the edge, box ${x0} ${y0} ${x1} ${y1}`); }
}
console.log(`${m}: ${n} pictures, ${bad} touch the edge of ${C.w} x ${C.h}`);
