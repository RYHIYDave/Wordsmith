// THE DROWNED EYE'S NEW FIGHT, DRAWN: its moments, one picture each (tools/eye_fight_drawn.py lays them out). Nothing of this is in the game.
//   python3 tools/eye_fight_drawn.py prep <dir>       the hall's plates and the hero's pictures, as plain dots
//   node --import tsx tools/eye_fight_drawn.ts <dir> [--only=a,b] [--step=2 for a quick look] [--shapes]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { add3, axes, headOf, out, paint, type EyeAt, type HeadAt, type ManAt, type Bite, type Plate, type SceneAt, type ThingAt, type Sprite, type TubeAt, type V, h3, tubeM as M } from '../src/art/eye_eats';
import { paintInside } from '../src/art/eye_inside';
import { encodePng } from './png.mjs';

const dir = process.argv[2], arg = (n: string): string | undefined => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const only = arg('only')?.split(','), step = Number(arg('step') ?? 1), shapes = process.argv.includes('--shapes');
const J = JSON.parse(readFileSync(`${dir}/prep/prep.json`, 'utf8')) as { hero: Record<string, { w: number; h: number; ax: number; ay: number }>; plate?: { w: number; h: number; x: number; y: number; k: number } };
const plate: Plate | null = J.plate ? { ...J.plate, dark: readFileSync(`${dir}/prep/dark.rgb`), lit: readFileSync(`${dir}/prep/lit.rgb`) } : null;
const hero = (n: string | number, p: V, tint = 1): { s: Sprite; p: V; tint: number } => ({ s: { ...J.hero[n], d: readFileSync(`${dir}/prep/hero_${n}.rgba`) }, p, tint });

const UPR = axes([0, 1, 0], [0, 0, 1]);
const lean = (x: number, z: number, yaw = 0): [V, V, V] => axes([x, 1, z], [Math.sin(yaw), 0, Math.cos(yaw)]);
/** A tentacle through places; `r` thick at its root. */
const arm = (pts: V[], r: number, seed: number, under: V = [0, -1, 0], o: Partial<TubeAt> = {}): TubeAt => ({ pts, r: [r, r * 0.86, r * 0.66, r * 0.4, r * 0.12], m: M.arm, seed, under, n: 40, ...o });
const tongue = (pts: V[], r = 30): TubeAt => ({ pts, r: [r * 1.25, r, r * 0.8, r * 0.72, r * 0.8], m: M.tongue, seed: 5, under: [0, 0, 1], n: 36 });
/** Slime (or water) in ropes: from a place to a place, over a height. */
const ropes = (a: V, b: V, over: number, n: number, r: number, seed: number, wide = 26, m: number = M.goo): TubeAt[] => Array.from({ length: n }, (_, i) => { const q = (k: number): number => (h3(i, k, seed) - 0.5) * 2 * wide, u0 = 0.18 * h3(i, 9, seed), u1 = 1 - 0.3 * h3(i, 8, seed), at = (u: number): V => [a[0] + (b[0] - a[0]) * u + q(1) * u, a[1] + (b[1] - a[1]) * u + over * 4 * u * (1 - u) + q(2) * Math.sin(u * 3), a[2] + (b[2] - a[2]) * u + q(3) * u], w = r * (0.35 + 0.9 * h3(i, 6, seed)); return { pts: [0, 0.25, 0.5, 0.75, 1].map((u) => at(u0 + (u1 - u0) * u)), r: [w * 1.2, w, w * 0.55, w * 0.8, w * 0.12], m, seed: seed + i, n: 26 }; });
/** Threads of slime from tooth to tooth across the split. */
function strings(h: HeadAt, n: number, seed: number): [V, V, number][] {
  const q = headOf(h), o: [V, V, number][] = [];
  for (let i = 0; i < n; i++) { const v = 26 + 190 * h3(i, 1, seed), v2 = v + (h3(i, 2, seed) - 0.5) * 50, w = (h3(i, 3, seed) > 0.4 ? 1 : -1) * 96 * (1 - (v / 300) ** 2.1); const a = q.half(0, [-14, v, w]), b = q.half(1, [-14, v2, w * 0.95]); o.push([a, b, (12 + 34 * h3(i, 4, seed)) * (h.k ?? 1)]); }
  return o;
}
const SC: Record<string, () => SceneAt> = {};
const big = { w: 1190, h: 500, k: 1.25 }, close = { w: 1190, h: 500, k: 1.5 }, three = { w: 790, h: 400, k: 1 };

// WHO HE IS
const seaLamp = (x: number, z: number, wide = 330, k = 1, y = -80): { p: V; r: number; k: number; sea: number } => ({ p: [x, y, z], r: 190, k, sea: wide });
/** Him, laid open at the stone's edge, his eye up out of him. `eye`: where; `mid`: how the tongue goes there. */
function open(p: V, ax: [V, V, V], o: { open?: [number, number]; k?: number; eye: V; look: V; slit?: number; roll?: number; way?: V[]; fire?: number; seed?: number; lids?: number; face?: number; r?: number }): Pick<SceneAt, 'heads' | 'tubes' | 'eyes' | 'strings'> {
  const h: HeadAt = { p, ax, open: o.open ?? [54, 49], fire: o.fire ?? 1.05, eyes: 64, k: o.k ?? 1.2, seed: o.seed ?? 3, face: o.face ?? 34 }, e = o.eye, a = add3(p, ax[1], 6);
  const way = o.way ?? [add3(a, [-34, 74, 34]), add3([(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2], [40, 0, 0]), add3(e, [-34, -58, -30])];
  return { heads: [h], strings: strings(h, 15, 4), tubes: [tongue([a, ...way, add3(e, [0, -6, -22])], o.r ?? 32)], eyes: [{ p: e, look: o.look, slit: o.slit ?? 4.5, lids: o.lids ?? 1, roll: o.roll }] };
}
const join = (...s: Partial<SceneAt>[]): Partial<SceneAt> => { const o: Record<string, unknown> = {}; for (const q of s) for (const [k, v] of Object.entries(q)) o[k] = Array.isArray(v) && Array.isArray(o[k]) && k !== 'mid' ? [...(o[k] as unknown[]), ...v] : v; return o as Partial<SceneAt>; };
const scene = (base: { w: number; h: number; k: number }, mid: V, ...s: Partial<SceneAt>[]): SceneAt => ({ ...base, mid, stone: {}, ...join(...s) });
SC.look_shut = () => scene(three, [0, 126, -120], { heads: [{ p: [-70, -26, -300], ax: lean(0.03, 0.05), open: [1.5, 1.5], fire: 0.4, eyes: 64, k: 1.1 }], lamps: [seaLamp(-70, -250)], tubes: [arm([[-330, -80, -240], [-335, 10, -230], [-300, 60, -215], [-262, 52, -190], [-270, 26, -180]], 24, 4, [1, 0, 0])], heroes: [hero('stand', [150, 0, 40])], waves: [{ x: -70, z: -290, r: 190, k: 0.6 }] });
SC.look_split = () => scene(three, [0, 116, -120], open([0, -26, -310], lean(0, 0.1), { eye: [14, 262, -200], look: [0.15, 0.3, 1] }), { tubes: [arm([[330, -80, -190], [350, 20, -200], [318, 100, -190], [262, 96, -170], [270, 58, -160]], 24, 8, [-1, 0, 0])], lamps: [seaLamp(0, -250, 430)], heroes: [hero('stand', [120, 0, 40])], waves: [{ x: 0, z: -300, r: 270, k: 0.6 }] });


// 1 THE TENTACLE
const ARM_UP: V[] = [[360, -90, -60], [392, 40, -62], [366, 170, -58], [300, 290, -50], [206, 356, -34], [120, 330, -14], [92, 280, 0]];
SC.arm1 = () => scene(three, [30, 116, -30], { tubes: [arm(ARM_UP, 40, 2, [-1, -0.4, 0.2])], lamps: [seaLamp(330, -190, 330, 1)], heroes: [hero('stand2', [30, 0, 60])], waves: [{ x: 360, z: -60, r: 62, k: 0.8 }, { x: 360, z: -60, r: 96, k: 0.6 }], shades: [[[330, 0, -20], [-250, 0, 96], 30]] });
SC.arm2 = () => scene(three, [30, 60, 0], { tubes: [arm([[420, -80, -90], [396, 30, -60], [330, 58, -30], [230, 30, 6], [90, 26, 40], [-60, 24, 66], [-210, 16, 92], [-262, 26, 78]], 40, 2, [0, -1, 0.1])], lamps: [seaLamp(420, -170, 330, 1)], heroes: [hero('chop', [10, 0, 132])], drops: [{ p: [40, 34, 78], r: 60, n: 60, seed: 3, c: 'raw' }, { p: [-150, 20, 96], r: 80, n: 40, seed: 5, c: 'stone' }, { p: [230, 20, 50], r: 90, n: 50, seed: 8, c: 'stone' }], spray: [{ p: [390, -24, -60], rx: 60, rz: 40, up: 90, n: 60, seed: 2 }] });
const LOG: TubeAt = arm([[250, 30, -10], [160, 27, 22], [40, 25, 50], [-80, 23, 74], [-190, 16, 92], [-240, 30, 84], [-226, 44, 70]], 36, 2, [0, -1, 0.2], { torn: true });
SC.arm3 = () => scene(three, [0, 96, -20], { tubes: [LOG, arm([[-150, -90, -330], [-168, 60, -320], [-150, 190, -250], [-110, 230, -140], [-76, 170, -40], [-62, 92, 30], [-52, 66, 62], [-46, 58, 92]], 38, 6, [0.2, -0.5, 1])], lamps: [seaLamp(-120, -330, 330, 1)], heroes: [hero('kneel', [-40, 0, 138])], drops: [{ p: [-52, 66, 60], r: 50, n: 46, seed: 5, c: 'raw' }, { p: [262, 30, -8], r: 34, n: 26, seed: 7, c: 'slime' }], waves: [{ x: -150, z: -330, r: 60, k: 0.7 }] });

// 2 THE BITE: what he takes is gone from then on
const B1: Bite = { x: 180, z: -132, rx: 114, rz: 128 }, B2: Bite = { x: -214, z: -136, rx: 106, rz: 118 }, B3: Bite = { x: 250, z: 140, rx: 128, rz: 104 }, B4: Bite = { x: -290, z: 112, rx: 104, rz: 110 };
SC.bite1 = () => scene(big, [40, 70, -30], { stone: { hop: { x: 180, z: -104, r: 118, up: 34, seed: 4 } }, lamps: [{ p: [180, -96, -104], r: 120, k: 1.7, sea: 200 }], heroes: [hero('runL', [16, 0, 30])], drops: [{ p: [180, 26, -100], r: 110, n: 70, seed: 6, c: 'water', up: 0.4 }], waves: [{ x: 200, z: -230, r: 110, k: 0.6 }] });
SC.bite2 = () => scene(big, [70, 126, -60], { stone: { bites: [B1] }, heads: [{ p: [180, -76, -110], ax: lean(0.02, 0.1), open: [27, 25], face: 24, fire: 1.3, eyes: 64, k: 1.24 }], things: [{ kind: 'chunk', p: [180, 44, -100], ax: axes([0.1, 1, 0.12], [0, 0, 1]), r: 84, seed: 3, from: [160, -96] }], lamps: [seaLamp(180, -104, 250, 1)], heroes: [hero('fly', [-20, 52, 40])], spray: [{ p: [180, -20, -104], rx: 142, rz: 116, up: 130, n: 90, seed: 4, out: 0.5, a0: -0.7, a1: 0.7 }, { p: [180, -10, -104], rx: 142, rz: 116, up: 130, n: 90, seed: 5, out: 0.5, a0: 2.44, a1: 3.84 }], drops: [{ p: [180, 90, -40], r: 190, n: 34, seed: 6, c: 'stone' }, { p: [180, 120, -40], r: 200, n: 120, seed: 9, c: 'water' }] });
const AIR: HeadAt = { p: [110, 168, -100], ax: lean(-0.34, 0.08), base: 0.6, open: [13, 13], face: 60, fire: 1.0, eyes: 70, k: 0.92, neck: [[124, 128, -100], [186, 70, -104], [232, -10, -112], [214, -110, -116], [170, -220, -110]], neckR: [62, 56, 62, 72, 80] };
SC.bite3 = () => scene({ ...big, h: 500, k: 1 }, [30, 186, -60], { stone: { bites: [B1] }, heads: [AIR], things: [{ kind: 'chunk', p: [62, 304, -74], ax: axes([-0.34, 1, 0.24], [0, 0, 1]), r: 98, seed: 3, from: [160, -96] }], strings: strings(AIR, 9, 8), lamps: [seaLamp(190, -104, 260, 1.1)], heroes: [hero('back', [-90, 0, 60])], spray: [{ p: [200, -20, -110], rx: 96, rz: 74, up: 104, n: 170, seed: 7, out: 0.7 }], drops: [{ p: [160, 200, -20], r: 170, n: 30, seed: 6, c: 'stone' }, { p: [170, 120, -20], r: 230, n: 150, seed: 9, c: 'water' }] });
SC.bite4 = () => scene({ ...big, k: 2 }, [120, -14, -74], { stone: { bites: [B1] }, lamps: [seaLamp(330, -330, 230, 0.9)], heroes: [hero('back', [64, 0, -4])], drops: [{ p: [200, 4, 20], r: 70, n: 9, seed: 6, c: 'stone', up: 0.1 }], waves: [{ x: 190, z: -140, r: 40, k: 0.7 }, { x: 190, z: -140, r: 68, k: 0.6 }] });

// 3 HE SPITS OUT WHAT HE DOES NOT LIKE
const WAGON: ThingAt = { kind: 'wagon', p: [110, 24, 96], ax: axes([0.24, 1, 0.1], [0.4, 0, 1]), seed: 2 }, MAST: ThingAt = { kind: 'mast', p: [196, 14, 130], ax: axes([0, 1, 0.1], [0.5, 0, 1]), seed: 5 };
SC.spit1 = () => scene(three, [-60, 96, -110], { stone: { bites: [B1] }, heads: [{ p: [-270, -20, -300], ax: lean(0.06, 0.1, 0.35), open: [7, 7], face: 30, fire: 0.9, eyes: 60, k: 1.0 }], things: [{ kind: 'mast', p: [-262, 170, -214], ax: axes([0.1, 1, 0.2], [0.05, 0, 1]), seed: 5, k: 0.86 }], lamps: [seaLamp(-270, -270, 330)], heroes: [hero('stand', [60, 0, 60])], waves: [{ x: -270, z: -290, r: 160, k: 0.6 }] });
const flying = (p: V, ax: [V, V, V]): Partial<SceneAt> => ({ things: [{ kind: 'wagon', p, ax, seed: 2 }], men: [{ p: add3(p, [-30, 10, 6]), seed: 4, arms: [1, 0.9], ax: axes([-0.7, 0.5, 0.2], [0, 0, 1]) }, { p: add3(p, [34, -34, 10]), seed: 6, arms: [1, 1], ax: axes([0.5, 0.8, 0.1], [0, 0, 1]) }] });
SC.spit2 = () => { const h: HeadAt = { p: [-290, -26, -290], ax: lean(0.2, 0.34, 0.3), open: [48, 40], fire: 1.3, eyes: 60, k: 1.0 }; const F: V = [80, 236, -20]; return scene({ ...three, k: 0.86 }, [-70, 120, -60], { stone: { bites: [B1] }, heads: [h], strings: strings(h, 8, 4), lamps: [seaLamp(-290, -270, 330)], heroes: [hero('runL', [40, 0, 120])], shades: [[[60, 0, 84], [170, 0, 104], 46]], tubes: [...ropes([-266, 70, -236], [44, 224, -30], 62, 9, 11, 4, 30), ...ropes([-240, 90, -220], [-20, 150, -60], 40, 5, 6, 14, 40)] }, flying(F, axes([0.45, 0.8, 0.3], [0.2, -0.3, 1]))); };
SC.spit3 = () => scene(three, [30, 76, 0], { stone: { bites: [B1] }, things: [WAGON, { kind: 'plank', p: [20, 6, 150], ax: axes([0, 1, 0], [0.7, 0, 0.7]) }, { kind: 'plank', p: [216, 30, 60], ax: axes([0.8, 0.6, 0.1], [0, 0, 1]) }], men: [{ p: [6, 0, 120], seed: 4, arms: [0.8, 0.4], face: -0.6 }, { p: [196, 0, 128], seed: 7, arms: [0.3, 0.9], face: -0.9 }], lamps: [seaLamp(-330, -200, 330)], heroes: [hero('flyL', [-70, 26, 110])], drops: [{ p: [110, 34, 110], r: 120, n: 70, seed: 4, c: 'slime' }, { p: [110, 20, 120], r: 130, n: 50, seed: 7, c: 'stone' }], tubes: [...ropes([90, 40, 90], [40, 2, 130], 10, 3, 9, 5, 20), ...ropes([140, 40, 100], [196, 2, 140], 12, 3, 9, 8, 20), ...ropes([110, 30, 120], [110, 2, 168], 6, 3, 9, 11, 30), ...ropes([70, 3, 150], [160, 3, 160], 0, 3, 8, 17, 18)] });

// 4 HIS JAWS JAM
const lie = (yaw = 0): [V, V, V] => axes([Math.sin(yaw) * 0.8, 0.62, 0.8], [0, 0.8, -0.62].map((v, i) => (i === 0 ? 0 : -v)) as V);
const JAM: HeadAt = { p: [196, -36, -40], ax: axes([-0.2, 0.78, 0.6], [-0.1, -0.6, 0.78]), open: [47, 46], face: 40, fire: 1.35, eyes: 64, k: 1.16 };
SC.jam1 = () => { const h = JAM; return scene({ ...big, h: 480 }, [70, 96, 10], { stone: { bites: [B1, B2, B3] }, heads: [h], strings: strings(h, 12, 3), things: [{ kind: 'mast', p: [186, 128, 74], ax: axes([-0.28, 1, 0.15], [0.06, 0, 1]), k: 1.15, seed: 5 }], tubes: [tongue([[190, 10, -10], [150, 60, 40], [232, 92, 20], [262, 170, 10], [240, 226, 20]], 28)], eyes: [{ p: [232, 236, 34], look: [-0.4, 0.3, 1], slit: 7, roll: 0.3 }], lamps: [seaLamp(230, 0, 330)], heroes: [hero('back', [-96, 0, 130])], men: [{ p: [-190, 0, 20], seed: 4, face: 0.4 }], drops: [{ p: [186, 130, 90], r: 130, n: 60, seed: 4, c: 'stone' }, { p: [186, 130, 90], r: 150, n: 90, seed: 14, c: 'slime' }], spray: [{ p: [220, -20, 90], rx: 150, rz: 80, up: 70, n: 110, seed: 5, out: 0.7 }] }); };
SC.jam2 = () => { const h = JAM; return scene({ ...close, h: 480 }, [150, 84, 30], { stone: { bites: [B1, B2, B3] }, heads: [h], strings: strings(h, 12, 3), things: [{ kind: 'mast', p: [186, 178, 60], ax: axes([-0.12, 1, 0.15], [0.06, 0, 1]), k: 1.12, seed: 5 }], tubes: [tongue([[200, 10, -10], [262, 50, 20], [280, 100, 50], [236, 112, 84], [206, 84, 100]], 28)], eyes: [{ p: [196, 74, 112], look: [-0.7, 0.25, 0.8], slit: 11, roll: -0.25 }], lamps: [seaLamp(230, 0, 330)], heroes: [hero('lunge', [92, 16, 134])], drops: [{ p: [160, 70, 140], r: 50, n: 70, seed: 4, c: 'raw' }, { p: [186, 150, 90], r: 150, n: 60, seed: 14, c: 'slime' }] }); };

// 5 THE EYE LOOKS
const AT: Partial<SceneAt> = { stone: { bites: [B1, B2, B3] } };
const REST = [-10, -26, -318] as V;
SC.eye1 = () => scene({ ...three, k: 0.8 }, [0, 166, -90], AT, open(REST, lean(0, 0.06), { k: 1.0, eye: [-66, 350, -70], look: [0.42, 0.16, 0.9], slit: 1.5, way: [[-50, 60, -270], [40, 140, -230], [-20, 230, -220], [30, 318, -190], [-20, 372, -120]], r: 27 }), { lamps: [seaLamp(-10, -270, 380)], heroes: [hero('up', [30, 0, 110])], shades: [[[-10, 0, 90], [60, 0, 106], 44]], waves: [{ x: 0, z: -300, r: 230, k: 0.5 }] });
SC.eye2 = () => scene({ ...three, k: 0.92 }, [0, 122, -60], AT, open(REST, lean(0, 0.06), { k: 1.0, eye: [44, 46, 104], look: [0.62, 0.02, 0.78], slit: 1.5, roll: -0.5, way: [[-50, 70, -270], [60, 170, -230], [-10, 270, -190], [-70, 300, -110], [-66, 220, -20], [0, 116, 60]], r: 27 }), { lamps: [seaLamp(-10, -270, 380)], heroes: [hero('leap', [118, 26, 128])], drops: [{ p: [28, 20, 116], r: 90, n: 60, seed: 4, c: 'stone' }] });
SC.eye3 = () => scene({ ...three, k: 0.92 }, [0, 108, -40], { stone: { bites: [B1, B2, B3], hop: { x: 28, z: 108, r: 58, up: 16, seed: 9 } } }, open(REST, lean(0, 0.06), { k: 1.0, eye: [28, 16, 106], look: [0.5, 0.3, 0.8], slit: 10, lids: 1, roll: 0.42, way: [[-50, 70, -270], [30, 170, -230], [-30, 240, -170], [-40, 210, -80], [10, 120, 20], [24, 60, 78]], r: 27 }), { lamps: [seaLamp(-10, -270, 380)], heroes: [hero('strikeL', [112, 0, 124])], drops: [{ p: [66, 50, 118], r: 44, n: 60, seed: 4, c: 'raw' }] });

// 6 BOTH ARMS RAKE (his own second drawing)
const SIDE: HeadAt = { p: [-452, 44, -20], ax: axes([1, 0.04, 0.1], [0, 0.66, 0.75]), open: [42, 40], face: 30, fire: 1.3, eyes: 60, k: 1.12, seed: 6, wrecks: true };
const far = (x: number): TubeAt => arm([[-400, -60, -250], [-250, 14, -262], [-40, 24, -236], [x - 60, 34, -190], [x + 40, 36, -110], [x + 20, 24, -30], [x - 50, 16, 0], [x - 96, 20, -24]], 34, 3, [0, -0.4, 1]);
const nearA = (x: number): TubeAt => arm([[-400, -60, 262], [-250, 6, 268], [-90, 18, 250], [x - 60, 28, 224], [x + 34, 32, 160], [x + 20, 22, 96], [x - 40, 16, 74], [x - 84, 18, 92]], 32, 9, [0, -0.4, -1]);
const ate = { stone: { bites: [B1, B2, B3] } };
SC.rake1 = () => scene({ ...three, k: 0.86 }, [-90, 60, 0], ate, { heads: [SIDE], strings: strings(SIDE, 9, 5), tubes: [far(230), nearA(210)], things: [{ ...WAGON, p: [60, 24, 40] }, { kind: 'ram', p: [40, 14, 150], ax: axes([0, 1, 0], [0.2, 0, 1]) }], lamps: [seaLamp(-440, 0, 380)], heroes: [hero('back', [-60, 0, 70])], men: [{ p: [120, 0, 120], seed: 4, face: -1.2 }] });
SC.rake2 = () => scene({ ...three, k: 0.86 }, [-90, 60, 0], ate, { heads: [SIDE], strings: strings(SIDE, 9, 5), tubes: [far(60), nearA(20)], things: [{ ...WAGON, p: [-110, 30, 20], ax: axes([-0.5, 0.86, 0.1], [0.4, 0, 1]) }, { kind: 'ram', p: [-190, 16, 110], ax: axes([0, 1, 0], [-0.3, 0, 1]) }], lamps: [seaLamp(-440, 0, 380)], heroes: [hero('high', [30, 74, 96])], men: [{ p: [-60, 6, 120], seed: 4, face: -1.2, arms: [1, 1], ax: axes([-0.6, 0.8, 0], [0, 0, 1]) }], drops: [{ p: [-40, 14, 70], r: 150, n: 70, seed: 3, c: 'stone', up: 0.3 }] });
SC.rake3 = () => scene({ ...three, k: 1 }, [-190, 66, 10], { stone: { bites: [B1, B2, B3] } }, { heads: [SIDE], strings: strings(SIDE, 7, 5), things: [{ kind: 'mast', p: [-262, 66, 6], ax: axes([1, 0.1, 0.05], [-0.25, 0.62, 0.72]), k: 0.98, seed: 5 }], tubes: [tongue([[-430, 0, 0], [-360, 40, 40], [-290, 26, 88], [-236, 26, 100]], 26), nearA(-60)], eyes: [{ p: [-200, 28, 108], look: [0.55, 0.3, 0.8], slit: 11 }], lamps: [seaLamp(-440, 0, 380)], heroes: [hero('lungeL', [-104, 0, 112])], drops: [{ p: [-160, 44, 110], r: 40, n: 60, seed: 4, c: 'raw' }] });

// 7 HE DRINKS THE SWAMP
const LEFT = { bites: [B1, B2, B3, B4] };
const coil = (pts: V[], r: number, seed: number, eyes: number): TubeAt => ({ pts, r: [r, r * 1.08, r * 1.02, r], m: M.hide, seed, eyes, n: 44 });
const COILS: TubeAt[] = [
  coil([[-760, -190, 60], [-520, -150, 230], [-250, -178, 318], [20, -190, 330], [280, -160, 300], [470, -120, 160], [520, -90, -60], [420, -80, -270], [200, -90, -370]], 60, 2, 150),
  coil([[-640, -160, -330], [-430, -70, -300], [-390, -40, -120], [-400, -80, 60], [-300, -150, 200], [-120, -190, 190], [60, -200, 210], [220, -200, 160]], 52, 5, 120),
  coil([[760, -200, 330], [560, -190, 380], [330, -205, 400], [120, -214, 430], [-160, -210, 440], [-420, -205, 400], [-700, -190, 350]], 56, 8, 130),
];
const ARMY: ManAt[] = Array.from({ length: 40 }, (_, i) => { const g = i % 4, u = h3(i, 1, 5), v = h3(i, 2, 5), p: V = g === 0 ? [-690 + 200 * u, -232, 90 + 90 * v] : g === 1 ? [540 + 160 * u, -232, -40 + 200 * v] : g === 2 ? [-250 + 560 * u, -232, 246 + 26 * v] : [-560 + 1160 * u, -232, 366 + 30 * v]; return { p, seed: 3 + i, face: (h3(i, 3, 5) - 0.5) * 1.6, arms: [h3(i, 4, 5), h3(i, 5, 5)], k: 1.6 }; });
SC.drink1 = () => { const h: HeadAt = { p: [-20, 14, -410], ax: lean(0.03, 0.2), open: [40, 38], fire: 1.5, eyes: 64, k: 1.0, neck: [[-20, -10, -410], [60, -60, -430], [180, -90, -400], [260, -110, -330]], neckR: [80, 70, 64, 62] }; return scene({ ...big, h: 560, k: 0.72 }, [0, 46, 40], { water: null, mud: -240, stone: { ...LEFT, pillars: true }, heads: [h], strings: strings(h, 8, 3), tubes: [...COILS, ...ropes([-640, -210, -200], [-60, 120, -390], 70, 9, 17, 3, 60, M.flow), ...ropes([640, -210, -260], [30, 120, -400], 70, 9, 17, 23, 60, M.flow)], men: ARMY, things: [WAGON, { kind: 'ram', p: [-520, -214, 120], ax: axes([0.2, 1, 0], [0.4, 0, 1]) }], heroes: [hero('back', [0, 0, 60])], lamps: [{ p: [-60, -150, 60], r: 230, k: 1.1 }, { p: [480, -150, 260], r: 170, k: 0.55 }, { p: [-520, -120, 330], r: 170, k: 0.55 }], drops: [{ p: [-60, 190, -380], r: 170, n: 60, seed: 3, c: 'water' }] }); };
SC.drink2 = () => scene({ ...big, h: 560, k: 1.12 }, [0, 74, 10], { stone: LEFT, things: [{ ...WAGON, p: [-10, 40, 76], ax: axes([-0.12, 1, 0.1], [0.3, 0, 1]) }], wave: { z: -110, high: 200, x0: -560, x1: 620 }, men: [{ p: [-190, 60, -84], seed: 4, arms: [1, 1], k: 1.5 }, { p: [190, 86, -74], seed: 7, arms: [0.9, 1], k: 1.5 }, { p: [330, 40, -84], seed: 13, arms: [1, 0.7], k: 1.5 }], lamps: [seaLamp(60, -260, 520, 1.2, 30)], heroes: [hero('high', [-24, 52, 90])], spray: [{ p: [0, 150, -60], rx: 520, rz: 10, up: 60, n: 150, seed: 5, out: 0.12, a0: 0, a1: 6.28 }], drops: [{ p: [0, 170, -20], r: 420, n: 130, seed: 5, c: 'water', up: 0.12 }, { p: [0, 0, 0], r: 330, n: 90, seed: 6, c: 'water', up: 0.1 }] });

// ACT THREE
const ISLE: Bite = { x: 0, z: 20, rx: 150, rz: 112 };
const ALL: HeadAt = { p: [0, -150, -70], ax: lean(0, 0.12), open: [45, 43], face: 26, fire: 0.9, eyes: 90, k: 1.75, wrecks: true, seed: 3 };
SC.all1 = () => scene({ ...three, k: 0.82 }, [0, 96, -60], { stone: { isle: ISLE }, heads: [ALL], strings: strings(ALL, 9, 6), lamps: [seaLamp(0, 20, 420, 1.2)], heroes: [hero('back', [0, 0, 40])], things: [{ ...WAGON, p: [70, 24, 40] }], waves: [{ x: 0, z: 20, r: 330, k: 0.7 }] });
SC.all2 = () => { const h: HeadAt = { ...ALL, p: [0, -170, -60], open: [19, 18], face: 62, fire: 0.8, k: 1.8, wrecks: false }; return scene({ ...three, k: 0.76 }, [0, 120, -40], { stone: { isle: ISLE }, heads: [h], strings: strings(h, 12, 6), lamps: [seaLamp(0, 20, 420, 1.2), { p: [0, 90, 70], r: 90, k: 0.5 }], heroes: [hero('up', [0, 0, 60])], drips: 2, waves: [{ x: 0, z: 20, r: 290, k: 0.7 }] }); };
SC.belly = () => {
  const k = three.k * 0.86, W = Math.ceil(three.w / k), Hh = Math.ceil(400 / k), ax = W / 2, ay = 262 + (Hh - 500) / 2 + 14, room = paintInside({ bile: 9, gullet: 0.9, day: 1, men: [], t: 1 } as never, W, Hh, ax, ay), y0 = 9;
  const e: V = [-66, 128, 36];
  return { ...three, k, mid: [0, (Hh / 2 - ay) * -1 / 0.8660254, 0] as V, stone: null, water: null, cut: y0, back: { d: room.d, w: W, h: Hh }, things: [{ kind: 'chunk', p: [104, 26, 66], ax: axes([0.16, 1, 0.1], [0, 0, 1]), r: 74, seed: 3, from: [200, -90] }, { kind: 'chunk', p: [-140, 24, 60], ax: axes([-0.2, 1, 0.16], [0, 0, 1]), r: 66, seed: 6, from: [-200, -100] }, { kind: 'chunk', p: [-10, 20, -70], ax: axes([0.05, 1, 0.3], [0, 0, 1]), r: 62, seed: 9, from: [220, 90] }, { kind: 'wagon', p: [230, 36, -30], ax: axes([0.5, 0.9, 0.2], [0.5, 0, 1]), seed: 2 }, { kind: 'mast', p: [-250, 46, -30], ax: axes([0.5, 0.86, 0], [0.3, 0, 1]), seed: 5 }], tubes: [tongue([[24, 190, -200], [30, 170, -150], [-40, 190, -90], [-90, 176, -30], [-74, 140, 10]], 22)], eyes: [{ p: e, look: [0.62, 0.05, 0.78], slit: 2, k: 0.9 }], lamps: [{ p: [0, 40, 120], r: 260, k: 0.55 }], heroes: [hero('strikeL', [112, 30, 74])], men: [{ p: [-150, 26, 74], seed: 4, face: 1.2 }, { p: [20, 16, -50], seed: 7, face: 0.6 }] };
};

// HIS END
const LAST = { stone: { isle: ISLE } };
SC.end1 = () => { const q = open([-10, -26, -270], lean(0, 0.06), { eye: [10, 300, -150], look: [0.05, 0.42, 0.9], slit: 0, way: [[-50, 60, -240], [44, 130, -220], [-10, 220, -200]], fire: 1.3, k: 1.1 }); q.eyes![0].burst = 1; const C: V = [10, 306, -116]; return scene({ ...three, k: 0.86 }, [0, 142, -90], LAST, q, { tubes: Array.from({ length: 11 }, (_, i) => { const a = -0.6 + (i / 10) * 4.3 + (h3(i, 1, 3) - 0.5) * 0.3, l = 90 + 120 * h3(i, 2, 3); return ropes(add3(C, [Math.cos(a) * 14, Math.sin(a) * 9, 0]), add3(C, [Math.cos(a) * l, Math.sin(a) * l * 0.7 - 30, 30 + 50 * h3(i, 4, 3)]), 26, 1, 9, 40 + i, 6, i % 3 === 0 ? M.raw : M.goo)[0]; }), lamps: [seaLamp(0, -230, 420), { p: [10, 306, -70], r: 80, k: 1.2 }], heroes: [hero('cut', [-60, 40, 20])], drops: [{ p: C, r: 170, n: 90, seed: 4, c: 'raw' }, { p: C, r: 190, n: 70, seed: 8, c: 'slime' }] }); };
SC.end2 = () => { const h: HeadAt = { p: [-10, -40, -270], ax: lean(0, 0.06), open: [66, 62], fire: 0.55, eyes: 40, k: 1.12, melt: 0.62 }; return scene(three, [0, 74, -100], LAST, { heads: [h], strings: strings(h, 6, 4), tubes: [tongue([[0, -10, -260], [-60, 40, -210], [-120, 30, -150], [-150, -10, -110], [-160, -50, -90]], 26)], lamps: [seaLamp(0, -230, 330, 0.55)], heroes: [hero('back', [20, 0, 30])], drips: 5, waves: [{ x: 0, z: -260, r: 330, k: 0.7 }] }); };
SC.end3 = () => scene(three, [0, 40, -40], LAST, { lamps: [seaLamp(0, -190, 90, 0.4)], heroes: [hero('stand', [0, 0, 30])], waves: [{ x: 0, z: -200, r: 60, k: 0.6 }, { x: 0, z: -200, r: 120, k: 0.5 }], dusk: 1.1 });
void lie; void MAST; void AT;

// --- all of it ---
mkdirSync(`${dir}/pan`, { recursive: true });
const names = Object.keys(SC).filter((n) => !only || only.includes(n));
if (process.argv.includes('--here')) for (const n of names) {
  const t = Date.now(), s = SC[n](), p = paint({ ...s, shape: shapes }, plate, step);
  writeFileSync(`${dir}/pan/${n}${shapes ? '.shape' : ''}.png`, encodePng(p.w, p.h, new Uint8Array(p.d.buffer))); console.log(n, ((Date.now() - t) / 1000).toFixed(1));
} else {
  const q = [...names]; const next = (): void => { const n = q.shift(); if (!n) return; spawn(process.execPath, [...process.execArgv, process.argv[1], dir, `--only=${n}`, `--step=${step}`, '--here', ...(shapes ? ['--shapes'] : [])], { stdio: 'inherit' }).on('exit', next); };
  for (let i = 0; i < 4; i++) next();
}
void existsSync; void add3; void out; void UPR;
export type { EyeAt, ManAt };
