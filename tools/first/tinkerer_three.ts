// HER GREAT MOMENT, THREE VERSIONS, as flat black shapes and as bare figures.   npx tsx tools/first/tinkerer_three.ts <out dir>
import { BODY, BUTT, H, L, LONG, Q, REST } from '../../src/art/first/tinkerer_moves';
import type { P } from '../../src/art/first/tinkerer_moves';
import { add, mul, norm, solve } from '../../src/art/skeleton';
import type { Posed, V3 } from '../../src/art/skeleton';
import { blank, eyeOf, herPieces, lay, page, turretPieces } from './tinkerer_shapes';
const dir = process.argv[2];
interface One { p: P; wind: V3; turret?: V3; pack?: { up: number; back: number }; more?: V3[] }
const mane = (s: ReturnType<typeof solve>, w: V3): V3[][] => [-0.9, -0.3, 0.3, 0.9].map((k) => {
  let p = add(s.head, add(mul(s.face[0], -3), mul(s.face[2], 4 - Math.abs(k) * 2))), d = norm(add(mul(s.face[0], -1), add(mul(s.face[1], k * 0.7), mul(s.face[2], 0.5)))); const out = [p];
  for (let i = 0; i < 6; i++) { d = norm(add(mul(d, 0.6), mul(norm(add(w, [0, 0, k * 0.25])), 0.5))); p = add(p, mul(d, 4.6)); out.push(p); } return out; });
// A, THE HOME RUN: level, a full turn of the hips, her front leg a post, the back heel up
const A: One[] = [
  { p: { ...L(16, 2, 9, 0, 0, 20), ...Q(-20, -3, 0, 0, -80, -60), px: -13, py: 0, pz: -9, yaw: -84, twist: -46, pitch: -2, bend: 2, side: -10, faceTurn: 4, faceUp: 10, ...H(-20, -8, 58, 172, 38, 40, 10) }, wind: [1, 0.2, -0.2], turret: [12, 2, 70], pack: { up: 1, back: 0 } },
  { p: { ...L(34, 4, 0, 0, 6, 6), ...Q(-14, -5, 0, 58, -6, -4), px: 12, py: 2, pz: -9, yaw: 22, twist: 10, pitch: 4, bend: 2, side: 10, faceTurn: 0, faceUp: 4, ...H(33, -5, 44, 2, 6, 10, 10) }, wind: [-1, -0.5, 0.2], turret: [92, 0, 56], pack: { up: -1, back: 2 } },
  { p: { ...L(34, 4, 0, 0, 6, 6), ...Q(-10, -2, 3, 74, 10, 10), px: 15, py: 3, pz: -8, yaw: 52, twist: 40, pitch: -4, bend: -10, side: 6, faceTurn: 6, faceUp: 14, ...H(12, 23, 62, 128, 34, 30, 40) }, wind: [-0.5, -1, 0.3], turret: [120, 0, 80], pack: { up: 2, back: 1 } },
];
// B, THE SERVE: the turret thrown straight up, she goes up after it, both feet off the floor, a bow drawn backward, and comes over the top
const B: One[] = [
  { p: { ...L(12, 4, 17, 30, 6, 10), ...Q(-22, -5, 22, 74, -30, -16), lkUp: 10, px: -2, pz: 14, yaw: -26, twist: -20, pitch: -16, bend: -24, side: -4, faceTurn: 0, faceUp: 26, ...H(-10, -4, 98, 182, 12, 30, 30) }, wind: [0.3, 0, -1], turret: [22, 0, 118], pack: { up: -2, back: 0 } },
  { p: { ...L(20, 4, 10, 10, 6, 10), ...Q(-26, -5, 18, 80, -30, -10), px: 8, pz: 8, yaw: 8, twist: 6, pitch: 22, bend: 20, side: 0, faceTurn: 0, faceUp: 0, ...H(33, 0, 72, 0, 22, 10, 10) }, wind: [-0.7, 0, 1], turret: [96, 0, 62], pack: { up: 5, back: 2 } },
  { p: { ...L(26, 4, 0, 0, 6, 10), ...Q(-18, -5, 6, 66, -30, -10), px: 12, pz: -15, yaw: 14, twist: 14, pitch: 34, bend: 30, side: 0, faceTurn: 0, faceUp: 0, ...H(32, 6, 26, 6, -30, 10, 10) }, wind: [-0.6, 0, 1], turret: [120, 0, 30], pack: { up: 6, back: 2 } },
];
// C, THE MORTAR: she drives the wrench into the floor before her, bends right down behind it, and the machine on her back fires over her head
const C: One[] = [
  { p: { ...L(14, 5, 0, 0, 14, 20), ...Q(-18, -6, 0, 10, -30, -30), px: -6, pz: -5, yaw: -10, twist: 0, pitch: -8, bend: -14, faceTurn: 0, faceUp: 10, ...H(12, -6, 82, 10, 72, 40, 40) }, wind: [-0.2, 0, -1], pack: { up: 0, back: 0 } },
  { p: { ...L(12, 7, 0, 0, 20, 30), ...Q(-28, -8, 0, 40, -30, -30), px: -10, pz: -20, yaw: 0, twist: 0, pitch: 46, bend: 34, hunch: 10, faceTurn: 0, faceUp: 0, ...H(24, -3, 44, 0, -76, 40, 40) }, wind: [-1, 0, 0.5], turret: [70, 0, 86], pack: { up: -3, back: -2 }, more: [[22, 0, 62], [34, 0, 70], [46, 0, 76]] },
  { p: { ...L(12, 7, 0, 0, 20, 30), ...Q(-28, -8, 0, 40, -30, -30), px: -18, pz: -22, yaw: 0, twist: 0, pitch: 34, bend: 30, hunch: 10, faceTurn: 0, faceUp: 6, ...H(20, -3, 44, 0, -70, 40, 40) }, wind: [-1, 0, 0.2], turret: [110, 0, 96], pack: { up: -6, back: 2 } },
];
for (const black of [true, false]) {
  const rows = [A, B, C].map((v) => [-90, 45].flatMap((spin) => v.map((o) => {
    const q = { ...REST, ...o.p } as Posed, s = solve(BODY, q), eye = eyeOf(spin), im = blank(250, 210, 125, 160), ink = black ? ([14, 12, 24] as [number, number, number]) : null;
    lay(im, eye, herPieces(BODY, s, { grip: s.handR, way: s.point, long: LONG, butt: BUTT }, mane(s, o.wind), o.pack), ink);
    if (o.turret) lay(im, eye, turretPieces(o.turret, 30), ink);
    for (const m of o.more ?? []) lay(im, eye, [{ ps: [m], rs: [5], col: [200, 200, 210] }], ink);
    return im;
  })));
  page(`${dir}/three_${black ? 'shape' : 'bare'}.png`, rows, black ? 1 : 1, black ? [206, 202, 194] : [74, 70, 84], [-100, -140, 110, 45]);
}
void norm;
