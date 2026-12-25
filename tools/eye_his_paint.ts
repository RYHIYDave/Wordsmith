// THE DROWNED EYE, HIS PAINT: his stills (src/art/eye_bog.ts, him in pieces) in floor 10's own hall as the phone shows it, one picture each, and him alone
// on nothing for the line-up. Nothing of this is in the game.
//   python3 tools/eye_his_paint.py prep <dir>;  node --import tsx tools/eye_his_paint.ts <dir> [--only=a,b];  python3 tools/eye_his_paint.py page <dir> <out>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { axes, paint, type Bite, type Plate, type SceneAt, type Sprite, type V } from '../src/art/eye_eats';
import { arm, eye, head, Heap, paintHeap, Shade, type BogHead } from '../src/art/eye_bog';
import { encodePng } from './png.mjs';

const dir = process.argv[2], only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const J = JSON.parse(readFileSync(`${dir}/prep/prep.json`, 'utf8')) as { hero: Record<string, Omit<Sprite, 'd'>>; stand: Record<string, Omit<Sprite, 'd'>>; plate: Omit<Plate, 'dark' | 'lit'> };
const plate: Plate = { ...J.plate, dark: readFileSync(`${dir}/prep/dark.rgb`), lit: readFileSync(`${dir}/prep/lit.rgb`) };
const hero = (n: string, p: V): { s: Sprite; p: V } => ({ s: { ...J.hero[n], d: readFileSync(`${dir}/prep/hero_${n}.rgba`) }, p });
const stone = (n: string, p: V): { s: Sprite; p: V } => ({ s: { ...J.stand[n], d: readFileSync(`${dir}/prep/stand_${n}.rgba`) }, p });
/** The three marked stones, where they stand today: at both ends and before the stone; he never bites beside one. */
const OB = [stone('left', [-352, -24, 26]), stone('right', [348, -24, 26]), stone('left', [-3, -24, 222])];
const lean = (x: number, z: number, yaw = 0): [V, V, V] => axes([x, 1, z], [Math.sin(yaw), 0, Math.cos(yaw)]);
/** The phone's own picture: the hall's middle where the game has it. */
const PHONE = { w: 1266, h: 585, k: 1, mid: [0, 156.5, 0] as V };
const sea = (x: number, z: number, wide: number, k = 1): { p: V; r: number; k: number; sea: number } => ({ p: [x, -70, z], r: 150, k, sea: wide });
const with_ = (H: Heap, lamps: { p: V; r: number; k: number }[]): SceneAt['him'] => { const s = new Shade(H); return (v) => ({ ...paintHeap(H, { ...v, lamps }, s), m: v.sea === null ? null : paintHeap(H, { ...v, lamps: [] }, s, v.sea), dark: (p) => s.dark(p, 6) }); };
type Still = { H: Heap; at: Omit<SceneAt, 'him'> };
const SPLIT: BogHead = { p: [0, -128, -330], ax: lean(0, 0.06), open: [60, 56], face: 32, wide: 0 };
const TONGUE: V[] = [[4, -90, -330], [-34, 10, -300], [-58, 84, -262], [10, 146, -236], [52, 208, -220], [14, 262, -210]];
const ST: Record<string, () => Still> = {
  hall: () => ({ H: new Heap(), at: { ...PHONE, stone: {}, stand: OB, heroes: [hero('stand', [120, 0, 40])] } }),
  shut: () => { const H = new Heap(); head(H, { p: [-20, -140, -345], ax: lean(0.02, 0.04), open: [5, 5], face: 40, to: [120, 0, 40] }); arm(H, [[-420, -90, -250], [-430, 30, -246], [-396, 104, -236], [-338, 106, -220], [-330, 62, -210]], [26, 22, 17, 10, 3], 4, [1, -0.2, 0.2]); return { H, at: { ...PHONE, stone: {}, stand: OB, lamps: [sea(-20, -310, 330)], heroes: [hero('stand', [120, 0, 40])] } }; },
  split: () => { const H = new Heap(); head(H, { ...SPLIT, to: [120, 0, 40] }); arm(H, TONGUE, [42, 34, 28, 25, 23, 22], 5, [0, -0.2, 1], { flesh: true }); eye(H, [8, 300, -196], [0.3, 0.1, 0.95], { slit: 4.6 }); arm(H, [[470, -90, -230], [486, 40, -228], [446, 128, -220], [380, 128, -204], [374, 78, -196]], [28, 24, 18, 11, 3], 8, [-1, -0.2, 0.2]); return { H, at: { ...PHONE, stone: {}, stand: OB, lamps: [sea(0, -290, 440)], heroes: [hero('stand', [120, 0, 40])] } }; },
  arm: () => { const H = new Heap(); arm(H, [[470, -110, -120], [446, 40, -84], [372, 74, -42], [250, 38, 0], [90, 28, 36], [-70, 25, 64], [-220, 16, 92], [-286, 30, 74]], [46, 42, 38, 33, 27, 20, 12, 4], 2, [0, -1, 0.12], { weed: 0.5 }); return { H, at: { ...PHONE, stone: {}, stand: OB, lamps: [sea(470, -170, 330)], heroes: [hero('chop', [-86, 0, 140])] } }; },
  bite: () => { const H = new Heap(), B: Bite = { x: 150, z: -132, rx: 122, rz: 128 }; head(H, { p: [92, -26, -120], ax: lean(-0.34, 0.05), open: [15, 14], face: 60, base: 0.62, neck: [[96, 10, -120], [150, -60, -122], [186, -150, -126], [170, -260, -120]], neckR: [88, 80, 86, 100], to: [-90, 0, 70], wide: 1 }); return { H, at: { ...PHONE, stone: { bites: [B] }, stand: OB, things: [{ kind: 'chunk', p: [6, 200, -84], ax: axes([-0.3, 1, 0.24], [0, 0, 1]), r: 112, seed: 3, from: [150, -90] }], lamps: [sea(170, -120, 280, 1.1)], heroes: [hero('back', [-150, 0, 70])], spray: [{ p: [176, -20, -112], rx: 104, rz: 80, up: 84, n: 120, seed: 7, out: 0.7 }], drops: [{ p: [120, 160, -20], r: 170, n: 26, seed: 6, c: 'stone' }] } }; },
};
mkdirSync(`${dir}/his`, { recursive: true });
for (const n of Object.keys(ST)) {
  if (only && !only.includes(n)) continue; const t = Date.now(), { H, at } = ST[n](), p = paint({ ...at, him: with_(H, at.lamps ?? []) }, plate);
  writeFileSync(`${dir}/his/${n}.png`, encodePng(p.w, p.h, new Uint8Array(p.d.buffer)));
  // (him alone, on nothing)
  const q = paintHeap(H, { w: PHONE.w, h: PHONE.h + 200, k: 1, mid: [0, 60, 0], lamps: [] }, new Shade(H)), d = new Uint8Array(q.t.length * 4); for (let o = 0; o < q.t.length; o++) if (q.t[o] < 1e8) d.set([q.c[o * 3], q.c[o * 3 + 1], q.c[o * 3 + 2], 255], o * 4); writeFileSync(`${dir}/his/${n}.alone.png`, encodePng(PHONE.w, PHONE.h + 200, d));
  console.log(n, H.tris.length, ((Date.now() - t) / 1000).toFixed(1));
}
