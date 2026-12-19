// THE RED TROLL'S CLIPPING LOOK (for the dispatcher's and the checker's look, then his: docs/audit/2026-12-18/guardian/
// clipping_8x.png): each place where one piece of him could pass through another, cut out of his picture as it is painted (art/
// brute2_art.ts brPainted), each side alone, at eight times (his death, club and body together, at four), at every frame asked:
//   the belt and the kilt's tongues against his rump, thighs and knees (stand, walk, charge);
//   the spiked plate against his arm, neck and head and the club (stand, the swing 6 to 24 and the slam 16 to 30, every other);
//   the club and its bands against his head, back, shoulders and arms (the carry; EVERY frame of the swing 6 to 24, the slam 16 to 30);
//   his forearm irons and both fists on the grip; his tusks;
//   his death: the club and his body against the floor and each other, every frame from 8.
// The crops are written to a folder with tiles.json; make_pictures.py --clip <folder> lays them out, each named, with the verdict
// by eye under it (its CLIP_FAILS; else PASS on the three questions), and prints the count.
//   npx esbuild tools/guardian_clipping.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs && node <tmp>.mjs <folder>
import fs from 'node:fs';
import { BR_SIDES, brPainted } from '../src/art/brute2_art';
import { clubHead, jointsOf, sculptBrute, segsOf, shoulderOf } from '../src/art/brute2_sculpt';
import type { BrPose } from '../src/art/brute2_sculpt';
import { GD_CLIPS, poseAt } from '../src/art/brute2_moves';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const range = (a: number, b: number, s = 1): number[] => {
  const o: number[] = [];
  for (let i = a; i <= b; i += s) o.push(i);
  return o;
};
type Place = { key: string; name: string; at: [string, number[]][]; c: (q: BrPose) => V3 | null; R: number; S: number };
const PLACES: Place[] = [
  { key: 'kilt', name: 'belt and kilt against rump, thighs, knees', at: [['idle', [0, 7]], ['walk', [0, 3, 6, 9]], ['charge', [0, 3]]], c: (q) => segsOf(q).hips([0, 0, 17]), R: 24, S: 8 },
  { key: 'plate', name: 'shoulder plate against arm, neck, head, club', at: [['idle', [0]], ['swing', range(5, 23, 2)], ['attack', range(15, 29, 2)]], c: (q) => shoulderOf(q, 1), R: 26, S: 8 },
  { key: 'club', name: 'club and bands against head, back, shoulders, arms', at: [['idle', [0]], ['swing', range(5, 23)], ['attack', range(15, 29)]], c: (q) => clubHead(q), R: 30, S: 8 },
  { key: 'fists', name: 'both fists on the grip; forearm irons', at: [['idle', [0]], ['swing', [11, 17]], ['attack', [13, 24]]], c: (q) => jointsOf(q).arm[-1].fist, R: 18, S: 8 },
  { key: 'tusks', name: 'tusks', at: [['idle', [0]], ['swing', [17]], ['attack', [24]]], c: () => null, R: 16, S: 8 },
  // (the recovery: the club laid back onto his shoulder head first, his fist low at his side; club and fist against his head, eyes,
  // snout and tusks, every frame 25 to 34 of the swing)
  { key: 'recovery', name: 'recovery: club and fist against his head, eyes, snout, tusks', at: [['swing', range(24, 33)]], c: (q) => jointsOf(q).arm[-1].fist, R: 42, S: 6 },
  { key: 'death', name: 'death: club and body, the floor and each other (4x)', at: [['die', range(7, 21)]], c: () => null, R: 104, S: 4 },
];
// (each crop written alone with what it is, for make_pictures.py to lay out and label: clipping_8x)
const dir = process.argv[2];
fs.mkdirSync(dir, { recursive: true });
const list: { file: string; place: string; key: string; list: string; frame: number; side: number; scale: number }[] = [];
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const P of PLACES) for (const [lst, frs] of P.at) {
  if (only && !only.includes(P.key)) continue;
  const c = GD_CLIPS[lst];
  for (let v = 0; v < 4; v++) for (const i of frs) {
    const q = poseAt(c, c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps));
    const px = brPainted(lst, i, v, 'guard').px as unknown as { w: number; h: number; d: Uint8ClampedArray };
    const d = sculptBrute('front', q, 45 + BR_SIDES[v].turn);
    const p = P.c(q);
    // (his tusks: about his face, under his eyes; his death: the floor round where he falls)
    const eye = d.eyes.length ? d.eyes.map((e) => d.at(e)).reduce((a, b) => [a[0] + b[0] / d.eyes.length, a[1] + b[1] / d.eyes.length], [0, 0]) : [140, 120];
    const [cx, cy] = p ? d.at(p).map(Math.round) : P.key === 'tusks' ? [Math.round(eye[0]), Math.round(eye[1]) + 5] : d.px.w > 300 ? [188, 200] : [138, 160];
    const side = 2 * P.R * P.S;
    const t = new Uint8ClampedArray(side * side * 4);
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      const sx = cx - P.R + Math.floor(x / P.S);
      const sy = cy - P.R + Math.floor(y / P.S);
      const k = (sy * px.w + sx) * 4;
      const ok = sx >= 0 && sy >= 0 && sx < px.w && sy < px.h && px.d[k + 3];
      t.set(ok ? [px.d[k], px.d[k + 1], px.d[k + 2], 255] : [44, 46, 58, 255], (y * side + x) * 4);
    }
    const file = `${P.key}_${lst}_${i + 1}_${v}.png`;
    fs.writeFileSync(`${dir}/${file}`, encodePng(side, side, Buffer.from(t.buffer)));
    list.push({ file, place: P.name, key: P.key, list: lst, frame: i + 1, side: v, scale: P.S });
  }
}
const was = only && fs.existsSync(`${dir}/tiles.json`) ? JSON.parse(fs.readFileSync(`${dir}/tiles.json`, 'utf8')).filter((t: { key: string }) => !only.includes(t.key)) : [];
const order = PLACES.map((P) => P.key);
const all = [...was, ...list].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
fs.writeFileSync(`${dir}/tiles.json`, JSON.stringify(all));
console.log(`clipping crops: ${list.length}`);
