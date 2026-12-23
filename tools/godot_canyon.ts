// THE SLOT CANYON baked for Godot (art/canyon_slot.ts; read by godot/scripts/canyon.gd): godot/assets/canyon/
//   g_<x>_<y>.png    THE ROCK in blocks of BLOCK picture pixels: red which rock (x 20), green how light (x 21), blue how high (x 26),
//                    alpha a runnel's bed (8 to 255)
//   colours.png      what those come to, by day and in the rain
//   layout.json, monsters.json, land.json   the walk grid, what stands on it, the blocks, the sun's shafts, where each pack waits
//   heights.bin.gz, shade.bin.gz            a level floor, for desert.gd, whose blocks, packs and chests the canyon goes by
//   chest.png        the chests, shut and open
//   a_<n>.png        an arch, the same four numbers, clear where it is not (alpha 0): drawn over whoever walks under it
// Its other layings, WS_CANYON=1 (the dry falls) and 2 (the arches), go to godot/assets/canyon_n1/ and canyon_n2/. What hangs on a laying here:
// PACKS, BEAMS, CHESTS and the rest of LAID below; its way and its rock are art/canyon_slot.ts's PLANS.
//   npx tsx tools/godot_canyon.ts [--data] [--ground [--rough] [--hall]] [--spirit]   (nothing given: all; the ground takes four hands about two minutes)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { ARCHES, FALL, FALLS, HALL, LAND, LAYING, MIDDLE, ROW, SPOTS, TONES, ZPX, archDot, base, clearAt, colours, dotAt, from, way, type Dot } from '../src/art/canyon_slot';
import { VIEW as SPIRIT, LAMP, spirit } from '../src/art/flood_spirit';
import { Px } from '../src/engine/px';
import { trunk } from '../src/art/props';
import { encodePng } from './png.mjs';

const OUT = LAYING ? `godot/assets/canyon_n${LAYING}` : 'godot/assets/canyon';
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const all = args.length === 0;
const BLOCK = 512;
const HANDS = 4;
/** (--hall: only the blocks about the hall, x 4 and on, the same rock in every laying) */
const HALL_ONLY = args.includes('--hall');
/** The ground's height is written this many times to a tile. */
const HG = FALLS.length ? 4 : 1;
const { w, h } = LAND;

/** The blocks the phone's screen can show from anywhere he can stand (drawn back for a great boss in the hall). */
function blocks(): [number, number][] {
  const out = new Set<string>();
  for (let y = 1; y < h; y++) for (let x = 1; x < w; x++) {
    if (way(x, y) > 0) continue;
    const sx = (x - y) * 32, sy = (x + y) * 16 - base(x, y) * ZPX;
    const [mx, up, dn] = Math.hypot(x - SPOTS.hall[0], y - SPOTS.hall[1]) < HALL.r ? [860, 520, 360] : [650, 330, 290];
    for (let by = Math.floor((sy - up) / BLOCK); by <= Math.floor((sy + dn) / BLOCK); by++) for (let bx = Math.floor((sx - mx) / BLOCK); bx <= Math.floor((sx + mx) / BLOCK); bx++) out.add(`${bx},${by}`);
  }
  return [...out].map((k) => k.split(',').map(Number) as [number, number]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

/** A dot as its four numbers: which rock (x 20, and how many falls up its height is counted from), how light, how high, a runnel's bed. */
function put(d: Uint8Array, q: number, c: Dot): void {
  d[q] = c.row * 20 + c.high * 4; d[q + 1] = Math.round(c.tone * 21); d[q + 2] = Math.min(255, Math.round(c.z * 26)); d[q + 3] = 8 + Math.round(c.run * 247);
}
/** The arches' pictures, each cut to what is in it: where it lies on the ground's picture is kept beside it for `data`. */
function arches(k: number): void {
  const [u, v] = ARCHES[k], [x, y] = from(u, v), cx = Math.round((x - y) * 32), cy = Math.round((x + y) * 16);
  const x0 = cx - 620, y0 = cy - 420, W = 1240, H = 520, G = args.includes('--rough') ? 2 : 1;
  const all = new Uint8Array(W * H * 4);
  let l = W, r = 0, t = H, b = 0;
  for (let j = 0; j < H; j += G) for (let i = 0; i < W; i += G) {
    const c = archDot(k, x0 + i, y0 + j);
    if (!c) continue;
    for (let q = 0; q < G; q++) for (let p = 0; p < G; p++) put(all, ((j + q) * W + i + p) * 4, c);
    l = Math.min(l, i); r = Math.max(r, i + G); t = Math.min(t, j); b = Math.max(b, j + G);
  }
  const cut = new Uint8Array((r - l) * (b - t) * 4);
  for (let j = t; j < b; j++) cut.set(all.subarray((j * W + l) * 4, (j * W + r) * 4), (j - t) * (r - l) * 4);
  fs.writeFileSync(`${OUT}/a_${k}.png`, encodePng(r - l, b - t, cut));
  fs.writeFileSync(`${OUT}/a_${k}.json`, JSON.stringify({ x: x0 + l, y: y0 + t, w: r - l, h: b - t, foot: cy + 48 }));
}

if (args.includes('--hand')) {
  const hand = Number(args[args.indexOf('--hand') + 1]);
  // (--rough: a dot in four, for a quick look)
  const G = args.includes('--rough') ? 2 : 1;
  if (!HALL_ONLY) ARCHES.forEach((_, k) => { if (k % HANDS === hand) arches(k); });
  blocks().forEach(([bx, by], n) => {
    if (n % HANDS !== hand || (HALL_ONLY && bx < 4)) return;
    const d = new Uint8Array(BLOCK * BLOCK * 4);
    for (let j = 0; j < BLOCK; j++) for (let i = 0; i < BLOCK; i++) {
      const q = (j * BLOCK + i) * 4;
      if (i % G || j % G) {
        const k = ((j - (j % G)) * BLOCK + i - (i % G)) * 4;
        d.copyWithin(q, k, k + 4);
        continue;
      }
      const c = dotAt(bx * BLOCK + i, by * BLOCK + j);
      put(d, q, c);
    }
    fs.writeFileSync(`${OUT}/g_${bx}_${by}.png`, encodePng(BLOCK, BLOCK, d));
  });
}

// ---------------------------------------------------------------------------------------------------------------------------
// WHO IS IN IT. THE SIX KINDS OF THE CANYON, and who stands in for each till it is in the game: change this table alone.

const KINDS: Record<string, { from: string; kind: string; name: string; life: number; dmg: number; speed?: number; xp: number }> = {
  bat: { from: 'floor3v4', kind: 'bat', name: 'Sand Bat', life: 140, dmg: 15, xp: 14 },
  jackal: { from: 'floor11', kind: 'hound', name: 'Jackal', life: 260, dmg: 20, speed: 3.1, xp: 20 },
  snake: { from: 'floor10v3', kind: 'leech', name: 'Sand Snake', life: 165, dmg: 16, xp: 15 },
  vulture: { from: 'floor7v3', kind: 'vulture', name: 'Dust Vulture', life: 300, dmg: 26, xp: 28 },
  raider: { from: 'floor10v3', kind: 'dagger', name: 'Raider', life: 330, dmg: 26, speed: 2.6, xp: 26 },
  raider_archer: { from: 'floor3v4', kind: 'archer', name: 'Raider Archer', life: 210, dmg: 19, speed: 2.4, xp: 22 },
  golem: { from: 'floor6v3', kind: 'qgolem', name: 'Sandstone Golem', life: 3360, dmg: 62, speed: 1.2, xp: 260 },
};
type Mon = Record<string, unknown>;
/** HOW EACH PACK WAITS. open: in plain sight; over: held till he is near, then down the way at him; under: in the cracks till he is among
 * them; hang: high in the dark between two shafts, and down on him; shadow: as over, but first something large passes over the canyon and
 * the shaft by it goes out; wall: a part of the rock, till he comes to it. */
type Wait = 'open' | 'over' | 'under' | 'hang' | 'shadow' | 'wall';
/** [right, down (as the screen has them), how, who, its rank] */
type Pack = [number, number, Wait, Record<string, number>, ('leader' | 'blue')?];
type Beam = [number, number, number, number?];
interface Laid {
  packs: Pack[];
  /** THE SUN'S SHAFTS: [right, down, how wide, how strong]: where each stands at first. None where the bats hang. */
  beams: Beam[];
  /** where the whole sky is open: no shaft to be seen, the floor lit; the first is the glare he comes in out of */
  skies: Beam[];
  chests: [number, number][];
  word: [number, number];
  /** right (1) or left (-1), as he comes in */
  faces: number;
  /** right, down, half as wide */
  rooms: [number, number, number][];
}
/** THE BREATH: past the pack that comes off the wall there is nobody till the hall, in every laying: 21 tiles before the hall's middle, as the
 * other floors keep 16 to 25 clear about a boss. */
const DOOR_PACK: Pack = [70.6, 57.9, 'wall', { golem: 1, raider: 7 }];
const DOOR_BEAMS: Beam[] = [[77.6, 57, 0.9], [85.6, 59.4, 1.05], [HALL.u, HALL.v, 2.9, 1.2]];
const LAID: Laid[] = [{
  packs: [
    [9, 2.2, 'open', { jackal: 8 }],
    [18, -1, 'hang', { bat: 11 }],
    [29, -2, 'shadow', { raider: 9, raider_archer: 3 }],
    [25, -12, 'under', { snake: 7 }],
    [47, 4.6, 'open', { raider: 10, raider_archer: 5 }, 'leader'],
    [52, -1.5, 'over', { jackal: 12 }],
    [61, -4.8, 'hang', { bat: 13 }],
    [71, -2, 'shadow', { vulture: 2, raider: 9 }],
    [75.4, 12, 'under', { snake: 14 }],
    [66, 26.4, 'shadow', { jackal: 15 }],
    [55, 27.5, 'open', { raider: 11, raider_archer: 4 }],
    [46, 29.5, 'under', { snake: 16 }],
    [37, 30.5, 'open', { vulture: 4, jackal: 7, raider_archer: 4 }, 'blue'],
    [44, 40.5, 'open', { raider: 6 }],
    [27.5, 27.7, 'hang', { bat: 13 }],
    [15, 34, 'open', { raider: 13, raider_archer: 5 }, 'leader'],
    [7, 30, 'shadow', { jackal: 14 }],
    [-5.6, 41, 'hang', { bat: 13 }],
    [-3, 52.5, 'under', { snake: 13 }],
    [24, 51.8, 'open', { raider: 11, raider_archer: 4 }],
    [23, 67, 'over', { jackal: 15 }],
    [43, 59.3, 'shadow', { vulture: 2, jackal: 11 }],
    [55, 57, 'open', { raider: 14, raider_archer: 6 }, 'blue'],
    [59, 61, 'under', { snake: 14 }],
    [30.3, 53, 'hang', { bat: 15 }],
    [35.5, 0.4, 'open', { raider: 8, raider_archer: 3 }],
    [73, 19.6, 'over', { raider: 10 }],
    [32.4, 29, 'under', { snake: 12 }],
    [0.6, 32, 'open', { raider: 9, raider_archer: 4 }],
    [34.6, 55.6, 'over', { jackal: 12 }],
    [64.4, 60.2, 'open', { raider: 9, vulture: 2 }],
    DOOR_PACK,
  ],
  beams: [
    [3.4, 0.2, 1.05], [11.6, 3.2, 0.9], [25.6, -4.2, 1.1], [33.6, 0.4, 0.85], [40.4, -1.8, 1.3], [49.6, 3.0, 1.8], [52.8, -2.4, 0.9], [67, -5, 1.05], [73.2, 1.6, 0.9],
    [75.4, 9.4, 1.0], [74.4, 17.2, 0.85], [67.6, 25.6, 1.1], [60, 28, 0.9], [52, 26.4, 1.2], [44.4, 30, 1.6], [36, 31, 1.1], [21.4, 26.8, 1.4], [10.8, 31.4, 1.7], [3, 30.2, 0.9],
    [-5.2, 48.6, 1.0], [-0.8, 55.4, 0.9], [6.4, 59.2, 1.25], [16.4, 53.2, 0.9], [26.4, 52, 1.05], [34, 55, 0.85], [15.4, 65.8, 0.9], [28, 66.8, 1.15], [36.6, 61.6, 0.9],
    [47, 57, 1.2], [55.4, 60, 2.2], [62.4, 59, 1.0], [66, 60.4, 0.8], [23.4, -10.8, 0.95], [43, 40.2, 1.05], ...DOOR_BEAMS,
  ],
  skies: [[-16.5, 0.6, 7.4, 1.05]],
  chests: [[26.6, -13.6], [45.6, 41.6], [39.4, -4.0], [50.5, -5.6], [18, 24.6], [21.6, 31.6], [49.4, 54.6], [53.6, 63], [60.4, 55.4]],
  word: [42.6, 42.2], faces: 1, rooms: [[-7, 0, 5], [42, 2, 4], [40, 30, 3], [11, 30, 4], [55, 59, 5]],
}, {
  // THE DRY FALLS
  packs: [
    [29, -31.8, 'open', { jackal: 8 }],
    [20, -33.6, 'hang', { bat: 11 }],
    [13, -34, 'shadow', { raider: 9, raider_archer: 3 }],
    [33.6, -26, 'under', { snake: 7 }],
    [6.5, -32, 'open', { raider: 8, raider_archer: 3 }],
    [-1.4, -26.4, 'over', { jackal: 12 }],
    [2, -6.6, 'open', { raider: 10, raider_archer: 5 }, 'leader'],
    [11, -5, 'hang', { bat: 13 }],
    [19, -6, 'under', { snake: 14 }],
    [28, -2, 'open', { raider: 11, raider_archer: 4 }],
    [38, -7, 'over', { jackal: 12 }],
    [46, -5.5, 'shadow', { vulture: 2, raider: 9 }],
    [53.6, -4, 'hang', { bat: 13 }],
    [59.4, 2, 'open', { raider: 8, raider_archer: 3 }],
    [57.4, 21.6, 'open', { raider: 13, raider_archer: 5 }, 'blue'],
    [65, 16, 'under', { snake: 10 }],
    [47.6, 23.6, 'shadow', { jackal: 15 }],
    [39.6, 22.6, 'hang', { bat: 13 }],
    [32, 24.8, 'open', { vulture: 4, jackal: 7, raider_archer: 4 }, 'blue'],
    [24.6, 27, 'under', { snake: 16 }],
    [25.2, 18, 'open', { raider: 6 }],
    [16.4, 24.8, 'open', { raider: 11, raider_archer: 4 }],
    [8, 25.8, 'over', { jackal: 12 }],
    [5.4, 49.6, 'open', { raider: 14, raider_archer: 6 }, 'leader'],
    [-1.4, 51.6, 'under', { snake: 12 }],
    [15, 53.6, 'shadow', { vulture: 2, jackal: 11 }],
    [24, 55.6, 'hang', { bat: 13 }],
    [34, 51.8, 'open', { raider: 11, raider_archer: 4 }],
    [33, 64.5, 'over', { jackal: 15 }],
    [44, 57.4, 'open', { raider: 9, raider_archer: 4 }],
    [53, 57.4, 'open', { raider: 14, raider_archer: 6 }, 'blue'],
    [57.6, 61, 'under', { snake: 14 }],
    [64.4, 60.2, 'open', { raider: 9, vulture: 2 }],
    DOOR_PACK,
  ],
  beams: [
    [38, -33.4, 1.05], [33.6, -32.6, 0.9], [24.5, -32, 1.1], [15.6, -35, 1.4], [9.6, -32.6, 0.9], [0.6, -28.4, 1.0], [-4.2, -8.2, 2.2, 1.15], [3.6, -6.4, 0.85],
    [16, -6.6, 1.0], [23.4, -5.2, 0.9], [30.4, -7, 1.2], [37.4, -1, 1.5], [42.5, -4.6, 0.9], [49.8, -5.4, 1.05], [57.8, -1, 0.95], [62.8, 20, 2.2, 1.15], [56.4, 19.4, 0.9],
    [51.4, 23.2, 1.1], [45, 24, 0.9], [35.6, 23.2, 1.0], [30, 26.6, 1.4], [21, 24.6, 1.5], [13.4, 24.2, 0.9], [5.6, 27.4, 1.0], [0.2, 46.4, 2.2, 1.15], [6, 47.4, 0.85],
    [11.4, 51.6, 1.1], [18.6, 54.8, 0.95], [29, 52.4, 1.0], [37.4, 52, 0.9], [27.6, 61.4, 1.0], [37.4, 64, 0.95], [47, 58.4, 1.2], [54, 60.4, 2.0], [62.4, 59.6, 1.0], [66.6, 59.8, 0.8],
    [35, -24.4, 0.95], [24.4, 16.4, 0.95], ...DOOR_BEAMS,
  ],
  skies: [[52.5, -33, 7.4, 1.05]],
  chests: [[39.8, -21.8], [19.6, 11.6], [32, -8], [39, -0.6], [-7.4, -4.6], [57, 14.6], [20, 28.4], [2, 52], [50, 62], [56, 56]],
  word: [37, -22.6], faces: -1, rooms: [[45, -33, 5], [-2, -8, 6], [35, -4, 5], [60, 19, 6], [24, 25, 4], [2, 46, 6], [55, 59, 5]],
}, {
  // THE ARCHES
  packs: [
    [13, -12, 'open', { jackal: 8 }],
    [22, -14.4, 'hang', { bat: 11 }],
    [27, -15.6, 'shadow', { raider: 9, raider_archer: 3 }],
    [12.6, -17.6, 'under', { snake: 7 }],
    [34, -14.4, 'open', { raider: 10, raider_archer: 5 }, 'leader'],
    [42, -18.4, 'over', { jackal: 12 }],
    [52, -14.2, 'hang', { bat: 13 }],
    [63, -8.4, 'shadow', { vulture: 2, raider: 9 }],
    [67, 13, 'open', { raider: 13, raider_archer: 5 }],
    [62, 9.6, 'under', { snake: 12 }],
    [53, 15, 'over', { jackal: 15 }],
    [41.4, 13.2, 'hang', { bat: 13 }],
    [31, 7.6, 'open', { raider: 11, raider_archer: 4 }],
    [30, 20.5, 'over', { jackal: 12 }],
    [19.6, 9.8, 'under', { snake: 14 }],
    [13, 14.2, 'open', { vulture: 4, jackal: 7, raider_archer: 4 }, 'blue'],
    [3, 16, 'hang', { bat: 13 }],
    [-5.2, 21.8, 'under', { snake: 13 }],
    [-5, 39.4, 'open', { raider: 14, raider_archer: 6 }, 'leader'],
    [-9.6, 34.6, 'over', { jackal: 8 }],
    [9, 40.8, 'shadow', { jackal: 14 }],
    [20, 37.6, 'hang', { bat: 13 }],
    [26.6, 37.2, 'open', { raider: 11, raider_archer: 4 }],
    [32.6, 36.2, 'under', { snake: 16 }],
    [24.8, 43.6, 'open', { raider: 6 }],
    [37.6, 36.4, 'over', { raider: 10 }],
    [42.6, 41.2, 'shadow', { vulture: 2, jackal: 8 }],
    [43.4, 58, 'open', { raider: 12, raider_archer: 6 }, 'blue'],
    [48.6, 59, 'under', { snake: 14 }],
    [54, 60, 'over', { jackal: 12 }],
    [59.4, 60, 'open', { raider: 9, raider_archer: 4 }],
    [64.4, 60.2, 'open', { raider: 9, vulture: 2 }],
    DOOR_PACK,
  ],
  beams: [
    [7, -12.4, 1.05], [17, -13, 0.9], [25, -15, 1.0], [33, -18.6, 1.2], [40.4, -14.2, 1.6], [46.6, -15.4, 0.9], [57.4, -13, 1.0], [69.6, 13.4, 1.2], [61.6, 11.4, 0.9],
    [57, 15, 1.0], [47, 14.6, 0.9], [37.4, 10.2, 1.1], [25.4, 7.4, 1.0], [33.6, 19.4, 0.9], [22.4, 20, 1.05], [15.6, 12.8, 1.0], [9, 15, 0.85], [-9, 38, 1.2], [-0.4, 39.4, 0.9],
    [4, 41, 1.0], [14.4, 39.4, 0.9], [24.4, 36.6, 1.5], [29.6, 37.2, 1.0], [39.6, 58.2, 1.3], [48.4, 60.4, 1.1], [56.6, 60.2, 1.1], [62.4, 59.6, 1.0], [66.6, 60, 0.8],
    [14.2, -19.2, 0.95], [24.2, 45, 1.0], ...DOOR_BEAMS,
  ],
  skies: [[-6.5, -10.6, 7.4, 1.05], [66, 11.5, 6.4, 0.9], [-5, 37.5, 6.3, 0.9], [43.4, 58, 7.4, 0.92]],
  chests: [[18.6, -22.8], [18.8, 49.4], [35, -22], [44, -13], [71, 9], [61.4, 14.6], [-10, 40.4], [36.8, 60.6], [50, 63.6], [57, 57]],
  word: [21.6, 47.6], faces: 1, rooms: [[2, -12, 5], [38, -17, 5], [66, 11, 6], [28, 14, 4], [-6, 37, 6], [43, 57, 7]],
}];
const { packs: PACKS, beams: BEAMS, skies: SKIES, chests: CHESTS } = LAID[LAYING];
const dice = (n: number, k: number): number => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

function data(): void {
  fs.writeFileSync(`${OUT}/colours.png`, encodePng(TONES * 2, ROW.rows, colours()));
  const flat = (w * HG + 1) * (h * HG + 1);
  const highs = new Float32Array(flat);
  if (FALLS.length) for (let j = 0; j <= h * HG; j++) for (let i = 0; i <= w * HG; i++) highs[j * (w * HG + 1) + i] = Math.round(base(i / HG, j / HG) * ZPX * 4) / 4;
  fs.writeFileSync(`${OUT}/heights.bin.gz`, zlib.gzipSync(Buffer.from(highs.buffer), { level: 9 }));
  fs.writeFileSync(`${OUT}/shade.bin.gz`, zlib.gzipSync(Buffer.alloc(flat), { level: 9 }));
  const walk: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) walk.push(x > 1 && y > 1 && x < w - 2 && y < h - 2 && [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8]].every(([a, b]) => clearAt(x + a, y + b)) ? 1 : 0);
  // (NO PEN: what cannot be reached from where he comes in is not floor)
  const seen = new Set<number>([Math.floor(SPOTS.start[1]) * w + Math.floor(SPOTS.start[0])]);
  // (a fall is gone over at its lip, and only down: where he lands, and what leads on from there)
  const falls = FALLS.map(([u, v]) => ({ lip: from(u, v), to: from(u, v + 2.7), half: 2.7 }));
  for (const i of seen) {
    for (const k of [i - 1, i + 1, i - w, i + w]) if (walk[k]) seen.add(k);
    for (const f of falls) if (Math.hypot((i % w) + 0.5 - f.lip[0], Math.floor(i / w) + 0.5 - f.lip[1]) < 2.2) seen.add(Math.floor(f.to[1]) * w + Math.floor(f.to[0]));
  }
  for (const f of falls) if (!walk[Math.floor(f.to[1]) * w + Math.floor(f.to[0])]) throw new Error('no floor under a fall');
  let shut = 0;
  walk.forEach((v, i) => { if (v && !seen.has(i)) (walk[i] = 0), shut++; });
  const tiles = walk.slice();
  // (rock beside the way: a wall, for the small map and whatever asks)
  tiles.forEach((v, i) => { if (!v && way((i % w) + 0.5, Math.floor(i / w) + 0.5) < 1.6) tiles[i] = 2; });
  const free = (x: number, y: number, r = 0.6): boolean => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * 0.75, r * 0.75], [-r * 0.75, r * 0.75], [r * 0.75, -r * 0.75], [-r * 0.75, -r * 0.75]].every(([a, b]) => walk[Math.floor(y + b) * w + Math.floor(x + a)] === 1);

  const props: Mon[] = [];
  CHESTS.forEach(([u, v], i) => {
    const [cx, cy] = from(u, v);
    for (let k = 0; k < 900; k++) {
      const a = k * 2.4, r = 0.24 * Math.sqrt(k);
      const tx = Math.floor(cx + Math.cos(a) * r), ty = Math.floor(cy + Math.sin(a) * r);
      if (!free(tx + 0.5, ty + 0.5, 0.95)) continue;
      // (never in the middle of the way)
      if (MIDDLE.some(([mx, my]) => Math.hypot(mx - tx - 0.5, my - ty - 0.5) < 2.3)) continue;
      props.push({ i, kind: 'chest', x: tx + 0.5, y: ty + 0.5, tx, ty, state: 0, solid: true });
      walk[ty * w + tx] = 0;
      return;
    }
    throw new Error(`no room for chest ${i} by ${u}, ${v}`);
  });

  const src: Record<string, { monsters: Mon[]; defs: Record<string, unknown> }> = {};
  const model = (k: string): Mon => {
    const K = KINDS[k];
    src[K.from] ??= JSON.parse(fs.readFileSync(`godot/assets/${K.from}/monsters.json`, 'utf8'));
    const ms = src[K.from].monsters.filter((m) => m.kind === K.kind);
    return { ...(ms.find((m) => !m.elite && !m.champion && !m.rarity) ?? ms[0]), elite: false, champion: false, rarity: undefined };
  };
  const monsters: Mon[] = [];
  const waits: Record<number, unknown> = {};
  const make = (k: string, x: number, y: number, pid: number, more: Mon = {}, big = 1): void => {
    const K = KINDS[k];
    const life = Math.round(K.life * big);
    monsters.push({ ...model(k), id: monsters.length + 1, name: K.name, x, y, packId: pid, life, maxLife: life, dmgMin: K.dmg * 0.8, dmgMax: K.dmg * 1.2, ...(K.speed ? { speed: K.speed } : {}), xp: Math.round(K.xp * (big > 1 ? 3 : 1)), state: 'sleep', words: [], half: [], carries: [], seed: dice(monsters.length, 5), ...more });
  };
  const WORDS = [['fire', 'swift'], ['frost'], ['lightning', 'power'], ['poison']];
  let ranked = 0;
  PACKS.forEach(([u, v, how, who, rank], pid) => {
    const [cx, cy] = from(u, v);
    const list = Object.entries(who).flatMap(([k, n]) => Array.from({ length: n }, () => k));
    const at: [number, number][] = [];
    for (let k = 0; at.length < list.length && k < 1100; k++) {
      const a = k * 2.39996, r = 0.3 * Math.sqrt(k);
      const x = cx + Math.cos(a) * r + (dice(k, pid) - 0.5) * 0.4, y = cy + Math.sin(a) * r + (dice(k, pid + 50) - 0.5) * 0.4;
      const big = ['golem', 'vulture', 'jackal'].includes(list[at.length]);
      const room = list[at.length] === 'golem' ? 1.4 : how === 'hang' ? 1.15 : 0.86;
      if (free(x, y, big ? 0.95 : 0.7) && at.every(([p, q], n) => Math.hypot(p - x, q - y) > (list[n] === 'golem' ? 1.7 : room))) at.push([x, y]);
    }
    if (at.length < list.length) throw new Error(`pack ${pid}: room for ${at.length} of ${list.length}`);
    const words = rank ? WORDS[ranked++ % 4] : [];
    at.forEach(([x, y], i) => {
      const nm = words.map((q) => ({ fire: 'Flame', swift: 'Swift', frost: 'Frost', lightning: 'Lightning', power: 'Power', poison: 'Venom' })[q]).join(' ');
      if (rank === 'leader' && i === 0) make(list[i], x, y, pid, { rarity: 'leader', elite: true, words, carries: [words[0]], name: `${nm} ${KINDS[list[i]].name}` }, 4);
      else if (rank === 'leader') make(list[i], x, y, pid, { rarity: 'minion', words, half: words });
      else if (rank === 'blue' && i < 5) make(list[i], x, y, pid, { rarity: 'blue', champion: true, words, name: `${nm} ${KINDS[list[i]].name}`, carries: i === 0 ? words : [] }, 2);
      else make(list[i], x, y, pid);
    });
    waits[pid] = { how, x: cx, y: cy, n: list.length };
  });
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: SPOTS.start[0], y: SPOTS.start[1] }, monsters, defs: Object.assign({}, ...Object.values(src).map((q) => q.defs)) }));

  const zero = walk.map(() => 0);
  const room = (id: number, u: number, v: number, half: number, kind: string): Mon => { const [x, y] = from(u, v); return { id, x: Math.round(x) - half, y: Math.round(y) - half, w: half * 2, h: half * 2, kind, path: id }; };
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
    depth: 10, seed: LAYING + 1, w, h, title: { name: 'The Slot Canyon', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk, low: zero,
    stair: null, step: null, open: walk, start: { x: SPOTS.start[0], y: SPOTS.start[1], fx: 0.7071 * LAID[LAYING].faces, fy: -0.7071 * LAID[LAYING].faces }, boss: { x: SPOTS.hall[0], y: SPOTS.hall[1] },
    rooms: [...LAID[LAYING].rooms.map(([u, v, half], n) => room(n, u, v, half, n ? 'normal' : 'start')), room(LAID[LAYING].rooms.length, HALL.u, HALL.v, 8, 'boss')],
    props, doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: Object.keys(waits).map(Number), arena: null,
  }));
  const r2 = (q: number): number => Math.round(q * 100) / 100;
  let long = 0;
  MIDDLE.forEach((p, i) => { if (i) long += Math.hypot(p[0] - MIDDLE[i - 1][0], p[1] - MIDDLE[i - 1][1]); });
  const B = blocks();
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({
    w, h, hg: HG, block: BLOCK, blocks: B, spots: SPOTS, way: MIDDLE.map((p) => p.map(r2)), way_long: r2(long), waits, beams: BEAMS.map(([u, v, r, k]) => [...from(u, v).map(r2), r, k ?? 1]),
    skies: SKIES.map(([u, v, r, k]) => [...from(u, v).map(r2), r, k ?? 1]), word: from(...LAID[LAYING].word).map(r2),
    fall: FALL, falls: falls.map((f) => ({ lip: f.lip.map(r2), to: f.to.map(r2), half: f.half })),
    arches: ARCHES.map(([u, v, half], k) => ({ at: from(u, v).map(r2), half, ...JSON.parse(fs.readFileSync(`${OUT}/a_${k}.json`, 'utf8')) })),
    // (kept clear at the hall's far side, for the way home)
    home: from(HALL.u + 5.2, HALL.v - 1.6).map(r2), hall: { x: SPOTS.hall[0], y: SPOTS.hall[1], r: HALL.r }, spirit: { ax: SPIRIT.ax, ay: SPIRIT.ay, lamp: LAMP },
    edge: Array.from({ length: w * h }, () => -50), sand: [], tone: 1, soft: [], crests: [], pans: [], gates: [],
  }));
  // THE CHESTS: the game's own, in flood-dark wood and brass
  const wood = ['#2a1a2c', '#4a2c38', '#6e4440', '#93644e', '#b98a62'] as never, brass = ['#4a3320', '#7a5528', '#b5822e', '#e0b040', '#ffe08a'] as never;
  const look = { a: 0.42, b: 0.27, rim: 14, rise: 8, wood, lid: wood, metal: brass, stone: null, planks: [7] };
  const both = new Px(112, 64);
  both.blit(trunk(56, 64, 28, 48, look as never, false), 0, 0);
  both.blit(trunk(56, 64, 28, 48, look as never, true), 56, 0);
  fs.writeFileSync(`${OUT}/chest.png`, encodePng(112, 64, new Uint8Array(both.d.buffer)));
  console.log(`data: ${walk.reduce((a, b) => a + b, 0)} tiles to walk on (${shut} penned, closed), the way ${Math.round(long)} long, ${B.length} blocks, ${monsters.length} monsters in ${PACKS.length} packs, ${props.length} chests, ${BEAMS.length} shafts`);
}

if ((all && !LAYING) || args.includes('--spirit')) fs.writeFileSync(`${OUT}/spirit.png`, encodePng(SPIRIT.w, SPIRIT.h, spirit()));
if (all || args.includes('--ground')) {
  const t0 = Date.now();
  const kept = new Set(blocks().map(([x, y]) => `g_${x}_${y}.png`));
  for (const f of fs.readdirSync(OUT)) if (/^g_-?\d+_-?\d+\.png$/.test(f) && !kept.has(f)) fs.rmSync(`${OUT}/${f}`), fs.rmSync(`${OUT}/${f}.import`, { force: true });
  await Promise.all(Array.from({ length: HANDS }, (_, i) => new Promise<void>((ok, no) => {
    spawn('npx', ['tsx', 'tools/godot_canyon.ts', '--hand', String(i), ...(args.includes('--rough') ? ['--rough'] : []), ...(HALL_ONLY ? ['--hall'] : [])], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${i}: ${c}`)) : ok()));
  })));
  console.log(`ground: ${kept.size} blocks in ${Math.round((Date.now() - t0) / 1000)} s`);
}
// (after the rock: it tells where the arches' pictures lie)
if (all || args.includes('--data')) data();
