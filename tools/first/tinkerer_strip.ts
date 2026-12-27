// A BLOW OF HERS AS A STRIP of bare figures.   npx tsx tools/first/tinkerer_strip.ts <out.png> <blow,...> <pictures> [spins] [shape]
import { BLOWS, BODY, BUTT, FR, LONG, packOf, reach, stateAt, turretAt } from '../../src/art/first/tinkerer_moves';
import { add, mul, norm } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { blank, eyeOf, herPieces, lay, page, turretPieces } from './tinkerer_shapes';
import type { Shape } from './tinkerer_shapes';
const [out, names, pics, spins = '-90', shape = '', k = '1'] = process.argv.slice(2), F = pics.split(',').map(Number), rows: Shape[][] = [];
/** (her mane till it has a life of its own: it lags behind her head's way) */
const mane = (b: (typeof BLOWS)[string], f: number): V3[][] => [-0.9, -0.3, 0.3, 0.9].map((e) => {
  const { s } = stateAt(b, f); let p = add(s.head, add(mul(s.face[0], -3), mul(s.face[2], 4 - Math.abs(e) * 2))); const out = [p];
  for (let i = 1; i < 7; i++) { const w = stateAt(b, Math.max(0, f - i * 0.45)).s, lag = add(w.head, mul(s.head, -1)), d = norm(add(mul(s.face[0], -1), add(mul(s.face[1], e * 0.5), add(mul(s.face[2], 0.35 - i * 0.12), mul(lag, 0.16))))); p = add(p, mul(d, 4.8)); out.push(p); }
  return out; });
for (const n of names.split(',')) for (const spin of spins.split(',').map(Number)) {
  const b = BLOWS[n]; if (!rows.length || true) rows.push(F.map((f) => {
    const { s } = stateAt(b, f), eye = eyeOf(spin), im = blank(300, 240, 150, 180), ink = shape ? ([14, 12, 24] as [number, number, number]) : null;
    lay(im, eye, herPieces(BODY, s, { grip: s.handR, way: s.point, long: LONG, butt: BUTT }, mane(b, f)), ink);
    let t = turretAt(b, f); if (f > b.hit) t = add(b.meet, [(f - b.hit) * 26, 0, (f - b.hit) * 4]); if (t) lay(im, eye, turretPieces(t, f * 70), ink);
    return im; }));
  if (spin === Number(spins.split(',')[0])) console.log(n, F.map((f) => reach(b, f).map((x) => x.toFixed(2)).join('/')).join('  '));
}
page(out, rows, Number(k), shape ? [206, 202, 194] : [74, 70, 84], [-92, -142, 100, 48]);
void FR; void packOf;
