// THE SCENES THEMSELVES, painted with art/pyramid_scenes.ts: a boat on the river; the harvest and the marsh; a heart weighed; music; the hunt;
// envoys and their gifts; the embalmers; the building of the pyramid; the pharaoh over his people. And THE GUARDS who step down from the walls, no two of
// one rank alike.

import { PAINT } from './pyramid';
import { BLACK, GREY, INK, Painter, STONE, TAN, WOOD, Wall, headKey, headOf, placed, rnd, unfinished, whole } from './pyramid_scenes';
import type { Dots, Head, Man, Scene } from './pyramid_scenes';

type P2 = readonly [number, number];
const C = PAINT;
const F = C.fair;
const WALK: Man['feet'] = [[-10, 0], [9, 0]], STAND: Man['feet'] = [[-4, 0], [4, 0]];
/** (a reed, a stalk with its flower) */
const reeds = (p: Painter, x: number, y: number, n: number, h: number, seed: number): void => {
  for (let i = 0; i < n; i++) {
    const a = x + i * 5 + rnd(i, seed, 1) * 3, t = h * (0.7 + 0.45 * rnd(i, seed, 2)), b = a + (rnd(i, seed, 3) - 0.5) * 7;
    p.string([[a, y], [b, y + t]], C.green, 1.8);
    p.poly([[b - 1, y + t], [b - 5, y + t + 7], [b, y + t + 5], [b + 5, y + t + 7], [b + 1, y + t]], rnd(i, seed, 4) < 0.3 ? C.lapis : C.green);
  }
};
const water = (p: Painter, x0: number, x1: number, h: number): void => {
  p.box(x0, 0, x1 - x0, h, C.lapis);
  for (let j = 0; j * 6 + 4 < h; j++) for (let x = x0 + 3 + (j % 2) * 6; x < x1 - 9; x += 12) p.string([[x, j * 6 + 4], [x + 3, j * 6 + 6], [x + 6, j * 6 + 4]], '#7f9ade', 1.1);
};
const fish = (p: Painter, x: number, y: number, f: 1 | -1, c: string): void => { p.poly([[x - 6 * f, y], [x - 10 * f, y + 3], [x - 10 * f, y - 3]], c); p.oval(x, y, 6, 3, c); p.set(Math.round(x + 3 * f), Math.round(y), INK); };
const flying = (p: Painter, x: number, y: number, f: 1 | -1, c: string, up = true): void => {
  p.poly([[x - 7 * f, y], [x - 12 * f, y + 2], [x - 11 * f, y - 3]], C.ochre);
  p.oval(x, y, 7, 3, c);
  p.poly(up ? [[x - 3 * f, y + 1], [x - 8 * f, y + 11], [x + 3 * f, y + 2]] : [[x - 3 * f, y - 1], [x - 9 * f, y - 8], [x + 3 * f, y - 2]], C.white);
};
const jug = (p: Painter, x: number, y: number, w: number, h: number, c: string, b: string): void => {
  p.poly([[x - w * 0.3, y], [x + w * 0.3, y], [x + w * 0.5, y + h * 0.55], [x + w * 0.24, y + h * 0.82], [x + w * 0.3, y + h], [x - w * 0.3, y + h], [x - w * 0.24, y + h * 0.82], [x - w * 0.5, y + h * 0.55]], c);
  p.box(Math.round(x - w * 0.44), Math.round(y + h * 0.45), Math.round(w * 0.88), Math.max(2, Math.round(h * 0.16)), b, null);
};
/** (signs in a column that nobody can read: strokes and marks of colour, none of them a letter) */
const column = (p: Painter, x: number, y0: number, y1: number, seed: number): void => {
  p.box(x, y0, 13, y1 - y0, C.white);
  for (let y = y1 - 10, i = 0; y > y0 + 1; y -= 10, i++) {
    const q = Math.floor(rnd(i, seed, 11) * 6), c = [C.lapis, C.ochre, C.green, C.line][Math.floor(rnd(i, seed, 12) * 4)];
    if (q === 0) p.oval(x + 6.5, y + 4, 3, 3, c, null);
    else if (q === 1) for (const a of [0, 3, 6]) p.box(x + 3 + a, y + 1, 1, 6, c, null);
    else if (q === 2) p.string([[x + 3, y + 3], [x + 5, y + 5], [x + 7, y + 3], [x + 10, y + 5]], c, 1.3);
    else if (q === 3) p.poly([[x + 3, y + 1], [x + 10, y + 1], [x + 8, y + 7]], c, null);
    else if (q === 4) { p.box(x + 3, y + 1, 7, 2, c, null); p.box(x + 5, y + 3, 2, 4, c, null); }
    else p.string([[x + 3, y + 1], [x + 4, y + 6], [x + 9, y + 6], [x + 9, y + 3]], c, 1.3);
  }
};

/** 1. THE BOAT: six at the oars, a steersman, a lookout, a lady under the awning; a crocodile in the water beneath. */
export function boat(): Scene {
  const p = new Painter(), W = 330;
  water(p, 0, W, 19);
  fish(p, 60, 8, 1, C.ochre); fish(p, 250, 10, -1, C.gold); fish(p, 274, 5, -1, C.white);
  reeds(p, 306, 17, 5, 34, 5);
  // (the hull, up at both ends)
  p.poly([[18, 52], [24, 56], [30, 50], [44, 31], [240, 31], [268, 48], [278, 66], [285, 64], [276, 40], [252, 16], [52, 16], [26, 34]], C.green);
  p.poly([[50, 27], [246, 27], [250, 22], [54, 22]], C.gold);
  p.poly([[282, 62], [274, 70], [284, 80], [293, 68]], C.lapis);
  // the awning, and the lady in it
  p.box(142, 72, 52, 5, C.ochre); p.box(142, 77, 52, 4, C.gold);
  for (const x of [144, 188]) p.box(x, 30, 3, 42, C.lapis);
  p.box(158, 31, 18, 11, C.gold);
  p.man({ x: 168, y: 31, k: 0.62, f: -1, skin: F, hip: [0, 18], neck: [-1, 44], feet: [[17, 0], [20, 0]], hands: [[16, 24], [18, 38]], robe: C.white, long: 40, collar: C.green, head: { size: 's', skin: F, band: C.ochre, top: 'lotus' }, way: 4 });
  p.look(166, 81, -1, { beast: 'cat' }, 'eyes');
  p.poly([[164, 81], [176, 81], [178, 86], [172, 90], [165, 88]], '#d08a3c'); p.string([[177, 83], [184, 82], [186, 87]], '#d08a3c', 2.4);
  // the six, each his own man
  const crew: [number, number, Partial<Man> & { head: Head }][] = [
    [66, 1, { head: { wig: 'short', band: C.ochre }, way: 1 }], [88, -3, { head: { wig: 'bald' }, sash: C.lapis }], [112, 3, { head: { wig: 'tail', band: C.green, beard: true }, way: 3 }],
    [208, -2, { skin: '#b4623a', head: { wig: 'cap', band: C.lapis, skin: '#b4623a' }, way: 2 }], [228, 2, { head: { wig: 'short', hair: GREY, band: C.gold, beard: true }, way: 'shy' }], [246, -4, { head: { wig: 'wrap', band: C.white }, way: 5 }],
  ];
  crew.forEach(([x, lean, more], i) => p.man({ x, y: 29, k: 0.56, f: -1, hip: [0, 10], neck: [lean, 34], feet: [[15, 0], [18, 0]], hands: [[14 + lean, 20], [17 + lean, 22]], kilt: [C.white, C.ochre, C.white, C.gold, C.white, C.lapis][i], collar: '', ...more }, (at, l) => { if (l) { const a = at([17 + lean, 24]); p.string([a, [a[0] - 14 - (i % 3) * 3, 5]], WOOD, 2.6); p.poly([[a[0] - 13 - (i % 3) * 3, 11], [a[0] - 19 - (i % 3) * 3, 2], [a[0] - 13 - (i % 3) * 3, 1]], WOOD); } }));
  // he who steers, standing high; and he who looks ahead, a pole in his hands
  p.man({ x: 268, y: 46, k: 0.6, f: -1, feet: STAND, hands: [[10, 48], [14, 40]], kilt: C.white, belt: C.lapis, collar: C.gold, head: { wig: 'long', band: C.lapis }, way: 0 }, (at, l) => { if (!l) p.string([at([12, 52]), [288, 8]], WOOD, 3.2); });
  p.man({ x: 42, y: 34, k: 0.6, f: -1, feet: [[-7, 0], [8, 6]], neck: [3, 69], hands: [[16, 62], [12, 40]], kilt: C.ochre, belt: C.gold, collar: '', head: { wig: 'short', band: C.white }, way: 6 }, (at, l) => { if (!l) p.string([at([18, 86]), at([13, 6])], WOOD, 2.2); });
  p.look(112, 2, 1, { beast: 'croc' }, 'last');
  p.limb([[100, 6], [84, 5], [70, 8]], 6, 3, '#3f8a58');
  flying(p, 96, 92, 1, C.lapis); flying(p, 118, 102, 1, C.green, false); flying(p, 226, 98, 1, C.gold);
  return p.scene('boat', W);
}

/** 2. HARVEST, AND THE MARSH over it: reapers, she who binds, a child with a goose; a man with a throwing stick after the birds. */
export function harvest(): Scene {
  const p = new Painter(), W = 330;
  // below: the corn
  for (let i = 0; i < 34; i++) { const x = 4 + i * 3.4, h = 30 + rnd(i, 1, 21) * 7; p.string([[x, 0], [x + 1, h]], '#c88034', 1.4); p.oval(x + 1, h + 3, 1.8, 4, C.gold, null); }
  p.man({ x: 134, k: 0.56, f: -1, hip: [0, 40], neck: [13, 60], feet: [[-9, 0], [11, 0]], hands: [[30, 36], [28, 28]], kilt: C.white, collar: '', head: { wig: 'short', band: C.ochre }, way: 1 }, (at, l) => { if (l) p.limb([at([30, 30]), at([37, 38]), at([45, 32])], 2, 2, C.gold); });
  p.man({ x: 168, k: 0.52, f: -1, skin: '#b4623a', hip: [0, 42], neck: [6, 66], feet: WALK, hands: [[20, 70], [22, 54]], kilt: C.green, collar: '', head: { wig: 'wrap', band: C.white, skin: '#b4623a' }, way: 'shy' }, (at, l) => { if (!l) { p.limb([at([20, 40]), at([26, 88])], 7, 9, C.gold); p.box(at([26, 62])[0] - 1, at([24, 62])[1], 7, 3, C.ochre, null); } });
  p.man({ x: 206, k: 0.54, f: 1, skin: F, hip: [0, 34], neck: [15, 52], feet: [[-10, 0], [6, 0]], hands: [[26, 14], [30, 18]], robe: C.white, long: 34, collar: C.ochre, head: { skin: F, wig: 'tail', band: C.lapis }, way: 3 }, (at, l) => { if (!l) { p.limb([[214, 3], [238, 6]], 9, 9, C.gold); p.box(224, 0, 3, 10, C.ochre, null); } });
  p.man({ x: 254, k: 0.36, f: -1, feet: WALK, hands: [[12, 34], [-8, 40]], kilt: C.lapis, collar: '', head: { wig: 'tail', band: C.lapis }, way: 0 });
  p.beast(276, 0, 0.42, -1, C.white, [[[0, 18], [2, 0]], [[6, 18], [8, 0]]], [[-18, 20], [0, 12], [16, 16], [20, 28], [4, 32], [-12, 30], [-26, 34]], [[14, 24], [24, 46], [30, 48]]);
  p.look(262, 19, -1, { beast: 'bird', tint: C.white }, 2);
  jug(p, 300, 0, 20, 24, C.ochre, C.white); jug(p, 318, 0, 16, 30, C.gold, C.lapis);
  // above: the marsh
  p.ground(0, W, 54, C.green);
  water(p, 0, 0, 0);
  reeds(p, 8, 54, 16, 28, 7); reeds(p, 92, 54, 6, 18, 9);
  for (const [x, y, c, u] of [[34, 102, C.lapis, true], [62, 107, C.ochre, false], [88, 98, C.gold, true], [112, 105, C.green, true], [16, 93, C.gold, false]] as [number, number, string, boolean][]) flying(p, x, y, -1, c, u);
  p.poly([[132, 60], [140, 56], [262, 56], [276, 66], [280, 64], [268, 54], [136, 54]], C.gold);
  p.man({ x: 170, y: 57, k: 0.5, f: -1, feet: [[-13, 0], [14, 0]], neck: [3, 69], hands: [[22, 74], [-14, 88]], elbows: [1, -1], kilt: C.white, belt: C.gold, collar: C.lapis, head: { wig: 'long', band: C.gold }, way: 4 }, (at, l) => { if (l) p.limb([at([-14, 88]), at([-6, 98]), at([-14, 106])], 3, 3, WOOD); });
  p.man({ x: 204, y: 57, k: 0.42, f: -1, skin: F, feet: STAND, hands: [[14, 60], [8, 40]], robe: C.ochre, long: 38, collar: C.gold, head: { skin: F, wig: 'long', band: C.green, top: 'lotus' }, way: 'eyes' });
  p.look(230, 72, -1, { beast: 'cat' }, 'last');
  p.beast(240, 57, 0.5, -1, '#d08a3c', [[[-12, 16], [-13, 0]], [[8, 16], [10, 0]], [[12, 32], [18, 28]]], [[-14, 14], [10, 12], [18, 24], [14, 34], [-2, 26], [-14, 24]], [[-14, 20], [-26, 24], [-30, 38]]);
  flying(p, 224, 69, -1, C.lapis, false);
  reeds(p, 290, 54, 7, 30, 13);
  return p.scene('harvest', W);
}

/** 3. A HEART IS WEIGHED: the great scales, jackal and falcon, the one who writes, the beast who waits; the judges in a row above. */
export function weighing(): Scene {
  const p = new Painter(), W = 320;
  // the scales
  p.box(150, 0, 8, 66, C.ochre); p.poly([[142, 0], [166, 0], [162, 6], [146, 6]], C.gold); p.oval(154, 69, 6, 5, C.gold);
  p.box(108, 61, 92, 4, C.gold);
  for (const [x, y] of [[112, 26], [196, 30]] as P2[]) { p.string([[x, 61], [x - 11, y + 2]]); p.string([[x, 61], [x + 11, y + 2]]); p.poly([[x - 14, y + 3], [x + 14, y + 3], [x + 8, y - 3], [x - 8, y - 3]], C.gold); }
  jug(p, 112, 29, 13, 17, '#8a3324', C.ochre);
  p.poly([[194, 33], [191, 46], [195, 57], [200, 47], [198, 33]], C.white); p.string([[195, 33], [195, 55]]);
  // the jackal on one knee, his hand to the string
  p.man({ x: 138, k: 0.72, f: 1, hip: [0, 24], neck: [5, 49], feet: [[-17, 0], [9, 0]], hands: [[22, 52], [18, 30]], kilt: C.gold, belt: C.lapis, collar: C.lapis, head: { beast: 'jackal' }, way: 2 });
  // the one whose heart it is, led by the falcon
  p.man({ x: 34, k: 0.7, f: 1, feet: WALK, hands: [[16, 44], [8, 60]], robe: C.white, long: 34, collar: C.green, head: { size: 'm', wig: 'long', band: C.white, beard: true }, way: 0 });
  p.man({ x: 70, k: 0.76, f: 1, feet: WALK, hands: [[-15, 42], [19, 62]], kilt: C.lapis, belt: C.gold, collar: C.gold, head: { beast: 'falcon' }, way: 4 }, (at, l) => { if (l) p.string([at([19, 84]), at([19, 8])], C.gold, 2.4); });
  // the beast
  p.beast(222, 0, 0.8, -1, C.fair, [[[10, 34], [14, 18], [12, 2]], [[-10, 12], [2, 8], [6, 2]]], [[16, 22], [18, 46], [6, 52], [-10, 30], [-20, 12], [-14, 2], [2, 4]], [[-18, 6], [-26, 4], [-30, 14]], '#b98a4a');
  for (let i = 0; i < 6; i++) p.set(222 - 4 + i * 3, 22 + (i % 3) * 6, C.line);
  p.look(212, 36, -1, { beast: 'beast' }, 'last');
  // the ibis, writing
  p.man({ x: 254, k: 0.74, f: -1, feet: WALK, hands: [[18, 58], [17, 66]], kilt: C.white, belt: C.ochre, collar: C.lapis, long: 34, head: { beast: 'ibis' }, way: 'shy' }, (at, l) => { if (!l) p.poly([at([14, 52]), at([27, 56]), at([25, 74]), at([12, 70])], C.white); else p.string([at([17, 66]), at([22, 74])], C.ochre, 2); });
  // he who sits over it all, in white, on his seat
  p.box(286, 0, 24, 24, C.lapis); p.box(289, 3, 8, 8, C.gold); p.box(305, 24, 5, 16, C.lapis);
  p.man({ x: 294, k: 0.8, f: -1, skin: C.green, hip: [0, 32], neck: [0, 58], feet: [[17, 0], [21, 0]], hands: [[13, 48], [16, 52]], robe: C.white, long: 42, collar: C.ochre, head: { size: 'm', wig: 'cap', band: C.white, skin: '#3f9a70', beard: true, top: 'plume2' }, way: 5 }, (at, l) => { if (l) { p.limb([at([10, 40]), at([22, 70]), at([28, 66])], 2.4, 2.4, C.gold); } });
  // the judges
  p.ground(0, 208, 84, C.ochre);
  const J: [Head, Man['way']][] = [[{ wig: 'long', band: C.ochre }, 1], [{ wig: 'bald' }, 'never'], [{ beast: 'ape' }, 3], [{ wig: 'long', skin: F, band: C.green, top: 'lotus' }, 'eyes'], [{ wig: 'cap', band: C.lapis, beard: true }, 'never'], [{ beast: 'lion' }, 6], [{ wig: 'short', hair: GREY, band: C.gold, beard: true }, 2]];
  J.forEach(([h, way], i) => { const x = 14 + i * 29; p.poly([[x - 8, 84], [x + 8, 84], [x + 7, 93], [x + 4, 99], [x - 4, 99], [x - 9, 91]], [C.white, C.lapis, C.gold, C.white, C.green, C.white, C.ochre][i]); p.look(x, 97, 1, h, way ?? 'never'); });
  return p.scene('weighing', W);
}

/** 4. MUSIC: harp, lute, pipes, two who clap, one who bends over backward; a table of fruit; an ape who has got at it. */
export function music(): Scene {
  const p = new Painter(), W = 310;
  // the harpist, down on one knee
  p.poly([[14, 5], [26, 0], [32, 10], [28, 58], [23, 80], [17, 80], [21, 56], [21, 16]], C.gold);
  p.poly([[17, 80], [24, 80], [26, 88], [20, 91], [14, 86]], C.lapis);
  p.man({ x: 54, k: 0.78, f: -1, skin: F, hip: [0, 24], neck: [2, 49], feet: [[-18, 0], [10, 0]], hands: [[24, 46], [20, 30]], robe: C.white, long: 30, collar: C.ochre, head: { size: 'm', skin: F, wig: 'long', band: C.gold, top: 'cone' }, way: 1 }, (_at, l) => { if (!l) for (let i = 0; i < 6; i++) p.string([[22 + i * 0.6, 72 - i * 9], [42 + (i % 2), 38 - i * 5]], C.line, 1); });
  // pipes, standing
  p.man({ x: 92, k: 0.84, f: -1, skin: F, feet: STAND, hands: [[21, 60], [25, 56]], robe: C.lapis, long: 41, belt: C.gold, collar: C.gold, head: { size: 'm', skin: F, wig: 'tail', band: C.ochre }, way: 'never' }, (at, l) => { if (l) for (const s of [0, 5]) p.string([at([9, 76]), at([33, 50 + s])], WOOD, 2); });
  // she who bends over backward till her hair is on the ground
  p.limb([[122, 4], [128, 24], [146, 38]], 8, 7, F); p.limb([[130, 4], [135, 24], [148, 38]], 8, 7, F);
  p.poly([[116, 0], [127, 0], [127, 5], [122, 5]], F); p.poly([[124, 0], [135, 0], [135, 5], [130, 5]], F);
  p.poly([[137, 30], [152, 28], [166, 36], [160, 48], [144, 46]], C.ochre);
  p.limb([[158, 41], [174, 36], [180, 28]], 12, 9, F);
  p.limb([[176, 32], [190, 26], [190, 3]], 4.6, 3.6, F); p.limb([[172, 33], [182, 18], [180, 3]], 4.6, 3.6, F);
  p.heads.push({ x: 180, y: 12, f: -1, head: { skin: F, wig: 'short', band: C.green }, way: 3 });
  // the lute, walking
  p.man({ x: 216, k: 0.86, f: -1, feet: WALK, hands: [[8, 54], [28, 64]], kilt: C.white, belt: C.green, collar: C.lapis, sash: C.ochre, head: { size: 'm', wig: 'bald' }, way: 'shy' }, (at, l) => { if (l) { p.oval(...at([4, 52]), 9, 6, C.ochre); p.string([at([8, 54]), at([38, 68])], WOOD, 3); } });
  // two on the ground, clapping: a mother and her child, who pulls at her sleeve
  p.man({ x: 256, k: 0.6, f: -1, skin: F, hip: [0, 10], neck: [1, 36], feet: [[17, 0], [21, 0]], hands: [[18, 38], [19, 34]], robe: C.green, long: 40, collar: C.gold, head: { skin: F, band: C.white, wig: 'long', top: 'lotus' }, way: 5 });
  p.man({ x: 274, k: 0.36, f: -1, feet: STAND, hands: [[10, 40], [6, 30]], kilt: C.ochre, collar: '', head: { wig: 'tail', band: C.ochre }, way: 0 });
  // the table; and who is under it
  p.box(284, 24, 24, 4, WOOD); for (const x of [286, 303]) p.box(x, 0, 3, 24, WOOD);
  for (const [x, y, c] of [[289, 31, C.ochre], [296, 31, C.green], [303, 31, C.ochre], [292, 37, C.gold], [299, 37, C.lapis]] as [number, number, string][]) p.oval(x, y, 4, 3.6, c);
  p.beast(296, 0, 0.42, -1, '#7c6b58', [[[4, 14], [10, 0]], [[-8, 12], [-2, 0]]], [[-14, 4], [8, 6], [12, 26], [2, 30], [-14, 16]], [[-14, 6], [-24, 4], [-28, 14]]);
  p.look(291, 11, -1, { beast: 'ape' }, 'last');
  // (garlands over them)
  for (let i = 0; i < 7; i++) { const x = 6 + i * 44; p.limb([[x, 104], [x + 12, 97], [x + 26, 97], [x + 38, 104]], 3, 3, C.green, null); for (const [a, b] of [[8, 98], [19, 96], [30, 98]] as P2[]) p.oval(x + a, b, 3, 3, i % 2 ? C.lapis : C.ochre); }
  return p.scene('music', W);
}

/** 5. THE HUNT: the pharaoh's chariot, two horses in one stride, three lions, dogs, a gazelle, the hills' edge. */
export function hunt(): Scene {
  const p = new Painter(), W = 380;
  for (let i = 0; i < 9; i++) p.poly([[i * 44 - 6, 0], [i * 44 + 16, 7 + (i * 5) % 9], [i * 44 + 40, 0]], TAN);
  // the lions: one hit and turning, one in flight, one down
  p.beast(66, 26, 0.92, 1, C.fair, [[[18, 14], [32, 8], [42, 16]], [[-18, 14], [-30, 4], [-40, 10]], [[14, 12], [24, 0], [34, 2]], [[-14, 12], [-26, -4], [-34, -6]]], [[-24, 10], [18, 6], [28, 18], [20, 28], [-20, 26], [-28, 20]], [[-24, 22], [-40, 34], [-50, 28]], '#cf9444');
  p.look(100, 42, 1, { beast: 'lion' }, 3);
  p.string([[52, 66], [62, 46]], WOOD, 2.2); p.poly([[49, 74], [48, 66], [55, 66]], C.ochre);
  p.beast(58, 68, 0.62, -1, C.fair, [[[18, 14], [32, 12], [44, 18]], [[-18, 14], [-32, 10], [-44, 16]]], [[-24, 10], [18, 8], [28, 18], [20, 28], [-20, 26], [-28, 20]], [[-24, 22], [-42, 30], [-50, 22]]);
  p.look(38, 80, -1, { beast: 'lion', tint: '#d99a48' }, 'shy');
  p.beast(150, 3, 0.8, 1, '#cf9444', [[[20, 6], [36, 2]], [[-20, 6], [-34, 1]]], [[-24, 0], [22, -1], [28, 10], [16, 18], [-18, 17], [-28, 10]], [[-24, 6], [-40, 2], [-48, 6]]);
  p.look(180, 3, 1, { beast: 'lion', tint: '#c88a3c' }, 'never');
  p.string([[140, 32], [146, 14]], WOOD, 2.2); p.string([[156, 34], [154, 15]], WOOD, 2.2);
  // a gazelle, away over their heads
  p.beast(128, 66, 0.6, -1, '#d08a3c', [[[16, 16], [30, 22]], [[-14, 16], [-28, 24]], [[14, 14], [26, 14]], [[-16, 14], [-30, 16]]], [[-20, 12], [16, 10], [30, 30], [22, 28], [12, 24], [-20, 24]], [[-20, 22], [-26, 26]]);
  p.poly([[106, 82], [111, 88], [116, 86], [115, 80]], '#d08a3c'); p.string([[113, 87], [118, 97], [115, 100]], INK, 1.8); p.set(110, 85, INK);
  // the horses: one behind the other, a neck's difference
  for (const [dx, dy, c, m] of [[-9, 4, '#8a4a22', C.line], [0, 0, C.white, C.ochre]] as [number, number, string, string][]) {
    const x = 226 + dx, y = 6 + dy;
    p.beast(x, y, 1, -1, c, [[[22, 28], [38, 30], [36, 16]], [[-24, 28], [-36, 16], [-50, 14]], [[20, 26], [40, 20], [50, 10]], [[-22, 26], [-32, 10], [-46, 2]]], [[-30, 22], [18, 20], [30, 26], [44, 60], [34, 68], [22, 48], [-20, 46], [-32, 38]], [[-30, 42], [-42, 48], [-54, 36]]);
    p.poly([[x - 32, y + 70], [x - 40, y + 70], [x - 58, y + 54], [x - 56, y + 48], [x - 50, y + 48], [x - 40, y + 56]], c);
    p.poly([[x - 32, y + 70], [x - 24, y + 64], [x - 18, y + 44], [x - 26, y + 46], [x - 34, y + 62]], m);
    for (const [q, r] of [[[x - 38, y + 68], C.ochre], [[x - 36, y + 68], C.lapis]] as [P2, string][]) p.poly([[q[0] - 1, q[1]], [q[0] - 5, q[1] + 17], [q[0], q[1] + 20], [q[0] + 4, q[1] + 3]], r);
    p.set(Math.round(x - 45), Math.round(y + 60), INK); p.set(Math.round(x - 44), Math.round(y + 60), INK); p.set(Math.round(x - 45), Math.round(y + 61), C.white);
    p.poly([[x - 6, y + 47], [x + 16, y + 46], [x + 14, y + 22], [x - 2, y + 22]], dx ? C.green : C.lapis);
  }
  // the car
  p.string([[262, 30], [296, 22]], WOOD, 4);
  p.poly([[288, 18], [332, 18], [330, 24], [300, 27], [292, 50], [286, 50]], C.gold);
  p.man({ x: 312, y: 20, k: 0.92, f: -1, feet: [[-8, 0], [8, 0]], neck: [2, 69], hands: [[34, 70], [-3, 72]], elbows: [1, -1], kilt: C.white, belt: C.gold, collar: C.lapis, sash: C.gold, long: 20, head: { size: 'l', wig: 'king', beard: true }, way: 'last', headAt: [1, 67] }, (at, l) => { if (!l) { p.limb([at([24, 98]), at([35, 86]), at([38, 70]), at([35, 54]), at([24, 42])], 3.4, 3.4, C.ochre); p.string([at([25, 97]), at([-2, 72]), at([25, 43])]); p.string([at([-2, 72]), at([44, 70])], WOOD, 2.2); } });
  p.poly([[288, 18], [296, 18], [298, 44], [288, 48]], C.gold); p.box(290, 24, 5, 14, C.lapis, null);
  p.oval(316, 15, 15, 15, C.ochre); p.oval(316, 15, 11, 11, C.plaster); for (let i = 0; i < 3; i++) { const a = i * 1.047 + 0.3; p.string([[316 - Math.cos(a) * 12, 15 - Math.sin(a) * 12], [316 + Math.cos(a) * 12, 15 + Math.sin(a) * 12]], C.line, 2.4); } p.oval(316, 15, 3.4, 3.4, C.gold);
  // he who runs behind with the fan; the dog
  p.man({ x: 356, k: 0.64, f: -1, feet: [[-17, 3], [15, 0]], neck: [5, 68], hands: [[17, 58], [14, 48]], kilt: C.white, collar: C.green, head: { wig: 'short', band: C.ochre }, way: 1 }, (at, l) => { if (!l) { p.string([at([14, 40]), at([20, 118])], WOOD, 2.2); p.poly([at([14, 118]), at([26, 118]), at([34, 138]), at([20, 146]), at([6, 138])], C.lapis); } });
  p.beast(264, 1, 0.5, -1, BLACK, [[[16, 16], [32, 12]], [[-16, 16], [-30, 8]], [[14, 14], [26, 6]], [[-14, 14], [-26, 2]]], [[-18, 14], [16, 12], [26, 26], [20, 28], [-16, 22]], [[-18, 20], [-28, 30]]);
  p.poly([[248, 13], [238, 13], [240, 17], [249, 21]], BLACK); p.set(243, 16, C.gold);
  return p.scene('hunt', W);
}

/** 6. THE GIFT BEARERS: envoys of far lands before the pharaoh: a giraffe, a leopard, two baboons, an incense tree in its basket, a jar two men
 * can hardly lift; and a child who has the giraffe by the tail. */
export function envoys(): Scene {
  const p = new Painter(), W = 300;
  // he who is given it all, on his seat
  p.box(6, 0, 28, 28, C.lapis); p.box(10, 5, 9, 9, C.gold); p.box(4, 28, 5, 18, C.lapis);
  p.man({ x: 25, k: 0.86, f: 1, hip: [0, 34], neck: [0, 59], feet: [[17, 0], [21, 0]], hands: [[18, 50], [13, 38]], kilt: C.white, long: 36, belt: C.gold, collar: C.lapis, head: { size: 'l', wig: 'king', beard: true }, way: 'last' }, (at, l) => { if (!l) p.string([at([18, 74]), at([18, 6])], C.gold, 2.6); });
  // the first of them, the giraffe's lead loose in his hand
  p.man({ x: 66, k: 0.72, f: -1, neck: [2, 69], feet: [[-6, 0], [6, 0]], hands: [[18, 62], [-11, 58]], elbows: [1, -1], robe: C.green, long: 37, belt: C.gold, collar: C.gold, sash: C.white, head: { size: 'm', wig: 'wrap', band: C.ochre, beard: true }, way: 1 }, (at, l) => { if (l) { p.oval(...at([19, 66]), 5, 4, C.gold); } });
  p.string([[74, 42], [84, 56], [88, 84]], WOOD, 1.4);
  p.beast(112, 0, 1, -1, F, [[[12, 40], [13, 20], [12, 0]], [[-14, 38], [-16, 20], [-13, 0]], [[8, 40], [6, 20], [7, 0]], [[-17, 38], [-22, 20], [-20, 0]]], [[-21, 34], [10, 36], [17, 46], [24, 90], [15, 90], [6, 60], [-20, 52]], [[-20, 50], [-26, 40], [-27, 28]], '#cf9444');
  for (const [x, y, a, b] of [[101, 48, 4, 3], [110, 45, 4, 3], [120, 46, 4, 4], [105, 40, 3, 2], [115, 39, 4, 2], [127, 42, 3, 3], [99, 58, 3, 3], [96, 67, 3, 3], [94, 76, 2.4, 3], [92, 84, 2, 2.4]] as [number, number, number, number][]) p.oval(x, y, a, b, '#a8562a', null);
  p.look(90, 89, -1, { beast: 'giraffe' }, 3);
  // the child, both hands to the tail
  p.man({ x: 153, k: 0.4, f: -1, hip: [-3, 42], neck: [-6, 66], feet: [[4, 0], [-6, 0]], hands: [[30, 72], [28, 66]], kilt: C.ochre, collar: C.gold, head: { wig: 'tail', band: C.green }, way: 2 });
  // below: the leopard and the one who walks with it, a hand on its back; two and their jar
  p.beast(188, 0, 0.62, -1, C.gold, [[[18, 22], [22, 0]], [[-18, 22], [-24, 0]], [[13, 22], [10, 0]], [[-22, 22], [-16, 0]]], [[-26, 20], [18, 18], [27, 28], [22, 38], [-22, 36], [-28, 30]], [[-26, 34], [-38, 26], [-46, 36]], '#cf9444');
  for (const [x, y] of [[176, 18], [181, 14], [186, 19], [191, 15], [196, 19], [201, 15], [183, 21], [198, 22]] as P2[]) p.oval(x, y, 1.6, 1.4, C.line, null);
  p.look(171, 19, -1, { beast: 'leopard' }, 5);
  p.man({ x: 216, k: 0.55, f: -1, skin: '#b4623a', feet: WALK, hands: [[24, 40], [10, 50]], kilt: C.lapis, belt: C.white, collar: C.green, sash: C.ochre, head: { skin: '#b4623a', wig: 'short', band: C.gold }, way: 'shy' });
  p.poly([[251, 3], [264, 3], [272, 24], [266, 41], [268, 47], [247, 47], [249, 41], [243, 24]], C.ochre); p.box(246, 25, 24, 6, C.gold, null); p.box(247, 17, 22, 3, C.lapis, null);
  p.man({ x: 240, k: 0.55, f: 1, hip: [-4, 38], neck: [2, 62], feet: [[-14, 0], [7, 0]], hands: [[15, 16], [12, 44]], kilt: C.white, collar: '', head: { wig: 'cap', band: C.lapis }, way: 'never' });
  p.man({ x: 279, k: 0.57, f: -1, hip: [-4, 38], neck: [1, 62], feet: [[-15, 0], [6, 0]], hands: [[16, 14], [13, 46]], kilt: C.green, belt: C.gold, collar: '', head: { wig: 'bald', beard: true }, way: 4 });
  // above: the tree, its basket on two poles; the keeper, one ape on his shoulders and one at his heel
  p.ground(144, W, 56, C.ochre);
  p.string([[158, 76], [218, 76]], WOOD, 2.6);
  p.string([[188, 82], [187, 94]], WOOD, 3);
  for (const [x, y, a] of [[179, 95, 8], [196, 96, 8], [187, 102, 10]] as [number, number, number][]) p.oval(x, y, a, a * 0.7, C.green);
  for (const [x, y] of [[178, 96], [186, 104], [195, 98], [190, 98]] as P2[]) p.oval(x, y, 1.4, 1.4, C.gold, null);
  p.poly([[180, 70], [196, 70], [199, 83], [177, 83]], C.gold); p.string([[179, 77], [198, 77]], C.line, 1); p.string([[184, 71], [182, 82]], C.line, 1); p.string([[192, 71], [194, 82]], C.line, 1);
  p.man({ x: 161, y: 56, k: 0.47, f: -1, feet: WALK, hands: [[8, 46], [2, 46]], robe: C.white, long: 34, belt: C.lapis, collar: C.ochre, head: { wig: 'long', band: C.white }, way: 6 });
  p.man({ x: 216, y: 56, k: 0.47, f: -1, feet: [[-7, 0], [10, 0]], hands: [[8, 46], [4, 46]], kilt: C.ochre, long: 26, belt: C.gold, collar: C.lapis, head: { wig: 'short', hair: GREY, band: C.green, beard: true }, way: 'never' });
  p.man({ x: 252, y: 56, k: 0.46, f: -1, feet: WALK, hands: [[14, 52], [-10, 50]], elbows: [1, -1], kilt: C.gold, belt: C.lapis, collar: C.white, pelt: true, head: { wig: 'tail', band: C.ochre }, way: 'eyes' });
  p.poly([[256, 88], [264, 86], [269, 95], [266, 102], [259, 100]], '#7c6b58'); p.string([[266, 90], [272, 84], [270, 78]], '#7c6b58', 1.8);
  // (it looks back at the other: so that all see it turn)
  p.look(262, 101, 1, { beast: 'ape' }, 0);
  p.beast(284, 56, 0.44, -1, '#7c6b58', [[[10, 18], [13, 0]], [[-10, 14], [-13, 0]]], [[-16, 12], [10, 14], [17, 26], [8, 34], [-14, 24]], [[-14, 20], [-24, 28], [-28, 18]]);
  p.look(275, 67, -1, { beast: 'ape', tint: '#b98a5a' }, 1);
  return p.scene('envoys', W);
}

/** 7. THE EMBALMERS: one lies wrapped on the lion bed; the jackal bends over him; under it four jars whose lids are heads. */
export function embalmers(): Scene {
  const p = new Painter(), W = 290;
  // the bed
  for (const [x, a] of [[86, -1], [184, 1]] as P2[]) p.limb([[x, 38], [x + a * 3, 20], [x + a * 1, 0]], 7, 5, C.gold);
  p.poly([[76, 38], [196, 38], [198, 46], [76, 46]], C.gold); p.limb([[196, 42], [208, 48], [206, 62], [200, 64]], 3.4, 3, C.gold);
  p.look(73, 46, -1, { beast: 'lion', tint: C.gold }, 'last');
  // he who lies there
  p.poly([[96, 47], [186, 47], [190, 60], [184, 58], [178, 54], [140, 60], [112, 62], [98, 58]], C.white);
  for (let i = 0; i < 9; i++) p.string([[110 + i * 8, 48], [114 + i * 8, 59 - Math.max(0, i - 4)]], '#cdb48c', 1.2);
  for (const x of [122, 150]) p.string([[x, 48], [x + 2, 59]], C.ochre, 2);
  p.poly([[86, 47], [100, 47], [104, 60], [98, 66], [86, 66], [82, 56]], C.lapis); p.poly([[84, 52], [94, 52], [97, 64], [86, 66]], C.gold); p.string([[86, 62], [92, 63]], INK, 1.6); p.string([[86, 57], [89, 57]], '#8a3324', 1.4);
  // the jackal over him, and the two who hand him things
  p.man({ x: 146, y: 6, k: 0.92, f: -1, neck: [7, 68], feet: STAND, hands: [[24, 58], [18, 56]], kilt: C.white, belt: C.gold, collar: C.gold, head: { beast: 'jackal', band: C.lapis }, way: 3 });
  // (his legs are behind the bed)
  p.poly([[76, 38], [196, 38], [198, 46], [76, 46]], C.gold);
  p.poly([[112, 47], [178, 47], [178, 54], [140, 60], [112, 62]], C.white); for (let i = 0; i < 8; i++) p.string([[114 + i * 8, 48], [118 + i * 8, 59 - Math.max(0, i - 3)]], '#cdb48c', 1.2); p.string([[122, 48], [124, 60]], C.ochre, 2); p.string([[150, 48], [152, 58]], C.ochre, 2);
  p.man({ x: 222, k: 0.74, f: -1, feet: WALK, hands: [[18, 56], [19, 50]], kilt: C.white, belt: C.lapis, collar: '', head: { size: 'm', wig: 'bald' }, way: 1 }, (at, l) => { if (l) jug(p, ...at([20, 52]), 13, 17, C.green, C.gold); });
  p.man({ x: 252, k: 0.68, f: -1, hip: [0, 42], neck: [8, 64], feet: STAND, hands: [[20, 30], [16, 28]], kilt: C.ochre, pelt: true, collar: C.gold, head: { size: 'm', wig: 'short', band: C.green, hair: GREY }, way: 'shy' }, (at, l) => { if (l) { p.oval(...at([19, 27]), 5, 5, C.white); p.string([at([22, 24]), [at([22, 24])[0] - 3, 3], [at([22, 24])[0] + 6, 1]], C.white, 2.4); } });
  // the jars under the bed; they look too
  const J: [string | null, string][] = [[null, C.white], ['ape', C.ochre], ['jackal', C.white], ['falcon', C.lapis]];
  J.forEach(([b, c], i) => { const x = 103 + i * 21; p.poly([[x - 5, 0], [x + 5, 0], [x + 8, 12], [x + 6, 19], [x - 6, 19], [x - 8, 12]], c === C.white ? '#f6dfae' : c); p.box(x - 6, 8, 12, 3, C.green, null); });
  p.look(103, 19, -1, { wig: 'short', band: C.lapis }, 'eyes'); p.look(124, 20, 1, { beast: 'ape' }, 5); p.look(145, 19, -1, { beast: 'bird', tint: BLACK }, 'never'); p.look(166, 19, 1, { beast: 'bird', tint: C.gold }, 4);
  // she who mourns, arms up, and the one beside her with a hand on her
  p.man({ x: 36, k: 0.66, f: 1, skin: F, hip: [0, 20], neck: [2, 45], feet: [[-17, 0], [8, 0]], hands: [[16, 72], [19, 60]], robe: C.lapis, long: 38, belt: C.white, collar: C.white, head: { size: 'm', skin: F, wig: 'long', band: C.white }, way: 0 });
  p.man({ x: 14, k: 0.7, f: 1, skin: F, feet: STAND, hands: [[16, 48], [3, 42]], robe: C.white, long: 41, collar: C.ochre, head: { size: 'm', skin: F, wig: 'wrap', band: C.white }, way: 2 });
  p.look(272, 11, -1, { beast: 'cat', tint: BLACK }, 'eyes'); p.poly([[268, 0], [284, 0], [283, 8], [278, 14], [270, 13]], BLACK); p.string([[283, 2], [288, 3], [288, 11]], BLACK, 2.4);
  column(p, 44, 74, 110, 21); column(p, 60, 74, 110, 24); column(p, 212, 74, 110, 27);
  return p.scene('embalmers', W);
}

/** 8. THE BUILDING OF THE PYRAMID: half of it stands; the sledge with a great stone face on it, five on the rope, one with water, one who claps. */
export function building(): Scene {
  const p = new Painter(), W = 390;
  // the pyramid, course on course, and a ramp up its side with those upon it
  for (let i = 0; i < 8; i++) { const x0 = 4 + i * 8, x1 = 150 - i * 6; if (i < 7) for (let x = x0 + (i % 2) * 6, n = 0; x < x1 - 5; x += 13, n++) if (!(i > 5 && x > 84)) p.box(x, 30 + i * 8, Math.min(13, x1 - x), 8, rnd(i, n, 31) < 0.2 ? C.gold : i < 2 ? TAN : C.white); }
  p.poly([[60, 0], [186, 0], [150, 30], [4, 30], [4, 23], [130, 23], [150, 8]], STONE);
  p.string([[8, 26], [140, 26]], C.line, 1); p.string([[72, 4], [160, 4]], C.line, 1);
  const up = (x: number, y: number, f: 1 | -1, c: string, head: Head, way: Man['way'], block = true): void => p.man({ x, y, k: 0.38, f, neck: [6, 68], feet: WALK, hands: [[17, 58], [16, 50]], kilt: c, collar: '', head, way }, (at, l) => { if (l && block) p.box(Math.round(at([22, 0])[0]) - 5, Math.round(at([0, 46])[1]), 10, 8, C.white); });
  up(30, 31, 1, C.ochre, { wig: 'short', band: C.white }, 2); up(120, 31, -1, C.lapis, { wig: 'bald' }, 'never', false);
  up(74, 71, -1, C.white, { wig: 'cap', band: C.ochre }, 5); up(50, 63, 1, C.green, { wig: 'tail', band: C.gold }, 'shy', false);
  p.string([[94, 102], [94, 79]], WOOD, 2.6); p.string([[94, 102], [122, 94]], WOOD, 2.4); p.string([[121, 94], [121, 76]], C.line, 1); p.box(115, 67, 12, 9, C.gold);
  // the rope and the five
  p.string([[186, 36], [330, 26]], WOOD, 2.4);
  const T: [number, number, Partial<Man> & { head: Head }][] = [
    [204, 9, { head: { wig: 'short', band: C.lapis }, kilt: C.white, way: 1 }], [226, 5, { head: { wig: 'bald', beard: true }, kilt: C.ochre, way: 'never' }], [249, 12, { skin: '#b4623a', head: { skin: '#b4623a', wig: 'wrap', band: C.gold }, kilt: C.white, way: 3 }],
    [271, 7, { head: { wig: 'tail', band: C.ochre }, kilt: C.green, way: 'eyes' }], [294, 14, { head: { wig: 'short', hair: GREY, band: C.green }, kilt: C.gold, way: 6 }],
  ];
  T.forEach(([x, lean, m], i) => p.man({ x, k: 0.6, f: -1, hip: [2, 40 - (i % 2) * 3], neck: [2 + lean, 63 - (i % 2) * 4], feet: [[-20 + (i % 3) * 4, 0], [9 + (i % 2) * 5, 0]], hands: i % 2 ? [[14, 52], [-10, 50]] : [[20, 54], [-6, 48]], elbows: [1, -1], collar: '', ...m }));
  // the sledge; the face upon it, wrapped in ropes, and it looks as well
  p.poly([[316, 6], [326, 2], [386, 2], [388, 8], [324, 8], [318, 14]], WOOD);
  p.poly([[330, 9], [380, 9], [384, 34], [378, 58], [336, 58], [326, 34]], STONE); p.poly([[336, 40], [328, 34], [328, 14], [336, 12]], C.lapis);
  p.box(328, 24, 56, 3, WOOD, null); p.string([[352, 10], [350, 58]], WOOD, 2.4);
  p.look(357, 50, -1, { size: 'l', wig: 'king', skin: STONE }, 'last');
  // water before it; he who beats the time, up on the stone
  p.man({ x: 316, k: 0.44, f: 1, hip: [0, 40], neck: [7, 62], feet: STAND, hands: [[17, 36], [16, 30]], kilt: C.lapis, collar: '', head: { wig: 'cap', band: C.white }, way: 0 }, (at, l) => { if (l) { jug(p, at([18, 30])[0], at([18, 26])[1], 8, 9, C.ochre, C.gold); p.string([at([22, 26]), [at([26, 0])[0], 3]], C.lapis, 1.8); } });
  p.man({ x: 212, y: 60, k: 0.48, f: 1, feet: STAND, hands: [[15, 66], [17, 58]], kilt: C.white, belt: C.ochre, long: 34, collar: C.lapis, head: { wig: 'long', band: C.gold }, way: 4 });
  p.ground(190, 300, 60, C.ochre); p.man({ x: 246, y: 60, k: 0.46, f: 1, hip: [0, 12], neck: [2, 38], feet: [[16, 0], [20, 0]], hands: [[18, 26], [17, 34]], kilt: C.white, collar: '', head: { wig: 'short', hair: GREY, band: C.lapis }, way: 'shy' }, (at, l) => { if (l) p.poly([at([10, 18]), at([28, 20]), at([26, 26]), at([10, 24])], C.white); });
  jug(p, 272, 60, 13, 18, C.gold, C.ochre); jug(p, 288, 60, 11, 14, C.lapis, C.white);
  return p.scene('building', W);
}

/** 9. THE PHARAOH, twice as tall as all others, and his people before him in two rows. HIS HEAD TURNS LAST. */
export function pharaoh(): Scene {
  const p = new Painter(), W = 320;
  // he
  p.man({ x: 262, k: 1.02, f: -1, feet: WALK, neck: [0, 69], hands: [[33, 62], [14, 46]], kilt: C.white, long: 21, belt: C.gold, collar: C.lapis, head: { size: 'l', wig: 'king', beard: true }, way: 'last', headAt: [0, 68] }, (at, l) => {
    if (!l) { p.limb([at([33, 94]), at([33, 1])], 3, 3, C.gold); p.oval(...at([33, 96]), 5, 5, C.lapis); }
    else { p.poly([at([-4, 46]), at([7, 46]), at([12, 20]), at([4, 18])], C.gold); for (const u of [40, 33, 26]) p.string([at([-2 + (46 - u) * 0.24, u]), at([8 + (46 - u) * 0.18, u])], C.lapis, 2); p.limb([at([16, 48]), at([4, 76]), at([-1, 72])], 2.6, 2.6, C.ochre); }
  });
  // the fan over him, and she who holds it; his beast beneath
  p.man({ x: 306, k: 0.58, f: -1, skin: F, feet: STAND, hands: [[14, 62], [13, 48]], robe: C.ochre, long: 41, collar: C.gold, head: { skin: F, wig: 'long', band: C.lapis }, way: 5 }, (at, l) => { if (!l) { p.string([at([12, 36]), at([20, 146])], WOOD, 2.4); p.poly([at([14, 142]), at([26, 142]), at([42, 166]), at([20, 182]), at([-2, 166])], C.green); for (const a of [6, 20, 34]) p.string([at([20, 144]), at([a, 172])], C.gold, 1.4); } });
  // the lower row, on the ground: gifts
  p.man({ x: 26, k: 0.52, f: 1, feet: WALK, hands: [[17, 66], [12, 66]], kilt: C.white, belt: C.lapis, collar: C.green, head: { wig: 'short', band: C.ochre }, way: 1 }, (at, l) => { if (l) p.box(Math.round(at([15, 0])[0]) - 9, 36, 15, 9, C.gold); });
  p.beast(66, 0, 0.62, 1, C.white, [[[16, 24], [16, 0]], [[-20, 24], [-24, 0]], [[10, 24], [6, 0]], [[-24, 24], [-18, 0]]], [[-28, 22], [22, 18], [30, 34], [24, 44], [-24, 44], [-30, 36]], [[-28, 42], [-36, 24], [-34, 10]]);
  p.poly([[54, 26], [66, 27], [64, 16], [56, 14]], '#8a4a22'); p.poly([[76, 22], [80, 14], [72, 13]], '#8a4a22');
  p.poly([[82, 26], [94, 25], [101, 17], [97, 12], [86, 14]], C.white); p.limb([[88, 26], [84, 36], [90, 40]], 2, 1.6, C.gold); p.limb([[93, 26], [98, 36], [94, 41]], 2, 1.6, C.gold); p.set(93, 20, INK); p.set(94, 20, INK);
  p.man({ x: 110, k: 0.54, f: 1, skin: '#b4623a', feet: WALK, neck: [3, 69], hands: [[-14, 40], [16, 60]], kilt: C.ochre, collar: '', head: { skin: '#b4623a', wig: 'wrap', band: C.white }, way: 'shy' }, (at, l) => { if (!l) p.string([at([-14, 40]), [99, 16]], WOOD, 1.6); });
  p.man({ x: 142, k: 0.56, f: 1, skin: F, feet: STAND, hands: [[16, 54], [17, 48]], robe: C.lapis, long: 41, belt: C.gold, collar: C.gold, head: { skin: F, wig: 'long', band: C.ochre, top: 'cone' }, way: 3 }, (at, l) => { if (l) { p.box(Math.round(at([13, 0])[0]), 29, 15, 3, WOOD); for (const a of [2, 7, 12]) p.oval(at([13, 0])[0] + a, 35, 3, 3, a === 7 ? C.green : C.ochre); } });
  p.man({ x: 124, k: 0.32, f: 1, feet: STAND, hands: [[6, 36], [4, 34]], kilt: C.gold, collar: '', head: { wig: 'tail', band: C.lapis }, way: 0 });
  // two on their knees before him, one who has dared to look up
  p.man({ x: 182, k: 0.56, f: 1, hip: [0, 18], neck: [20, 26], feet: [[-10, 0], [-4, 0]], knees: [1, 1], hands: [[36, 2], [34, 2]], kilt: C.white, collar: C.green, head: { wig: 'short', band: C.green }, way: 'never', headAt: [24, 18] });
  // the upper row: they who write, they who bow, one asleep
  p.ground(0, 206, 57, C.lapis);
  const R: [number, number, Partial<Man> & { head: Head }][] = [
    [20, 0.48, { skin: F, robe: C.white, long: 40, hands: [[15, 74], [18, 66]], head: { skin: F, wig: 'long', band: C.green, top: 'lotus' }, way: 'eyes' }],
    [48, 0.52, { hands: [[16, 56], [6, 40]], kilt: C.lapis, sash: C.gold, head: { wig: 'cap', band: C.ochre, beard: true }, way: 4 }],
    [76, 0.5, { hands: [[17, 52], [16, 60]], kilt: C.white, long: 38, pelt: true, head: { wig: 'bald' }, way: 2 }],
    [134, 0.52, { neck: [10, 64], hands: [[17, 34], [14, 30]], kilt: C.ochre, long: 32, collar: C.white, head: { wig: 'short', hair: GREY, band: C.white, beard: true }, way: 'never' }],
    [164, 0.5, { skin: F, robe: C.green, long: 41, hands: [[14, 60], [16, 66]], head: { skin: F, wig: 'tail', band: C.gold }, way: 6 }],
    [192, 0.54, { neck: [6, 67], hands: [[18, 52], [16, 46]], kilt: C.white, belt: C.lapis, head: { wig: 'long', band: C.ochre }, way: 'shy' }],
  ];
  R.forEach(([x, k, m]) => p.man({ x, y: 57, k, f: 1, feet: STAND, hands: [[8, 42], [6, 40]], ...m }));
  p.box(98, 57, 14, 10, C.gold); p.man({ x: 104, y: 57, k: 0.46, f: -1, hip: [0, 24], neck: [5, 46], feet: [[15, 0], [18, 0]], hands: [[15, 24], [17, 22]], kilt: C.white, collar: C.ochre, head: { wig: 'short', band: C.lapis }, way: 'never' });
  p.look(216, 12, -1, { beast: 'cat' }, 'eyes'); p.beast(226, 0, 0.5, -1, '#d08a3c', [[[10, 20], [12, 0]], [[-12, 8], [0, 2]]], [[14, 6], [14, 26], [4, 28], [-10, 16], [-16, 4], [-8, 0], [6, 2]], [[-14, 4], [-26, 4], [-28, 14]]);
  // (the child has her by the skirt, and pulls)
  const pull = (x: number, y: number): Dots => { const w = new Wall(); w.limb([[127, 20], [131, y + 3], [x, y]], 2.8, 2.6, C.skin); return w.d; };
  return { ...p.scene('pharaoh', W), tug: { d: [pull(137, 17), pull(134, 14)], before: 3 } };
}

/** 10. THOSE WHO WAIT by the last door, all sizes, all of one mind. (Theirs are the heads already turned.) */
export function waiting(): Scene {
  const p = new Painter(), W = 146;
  p.man({ x: 20, k: 0.92, f: 1, feet: STAND, hands: [[5, 42], [18, 60]], kilt: C.white, long: 36, belt: C.gold, collar: C.lapis, sash: C.ochre, head: { size: 'l', wig: 'bald' }, way: 0 }, (at, l) => { if (!l) p.string([at([18, 90]), at([18, 1])], WOOD, 2.6); });
  p.man({ x: 52, k: 0.72, f: 1, skin: F, feet: STAND, hands: [[14, 56], [10, 44]], robe: C.green, long: 41, belt: C.gold, collar: C.gold, head: { size: 'm', skin: F, wig: 'long', band: C.gold, top: 'lotus' }, way: 0 });
  p.man({ x: 74, k: 0.4, f: 1, feet: STAND, hands: [[-10, 44], [6, 40]], kilt: C.ochre, collar: '', head: { wig: 'tail', band: C.white }, way: 0 });
  p.man({ x: 100, k: 0.84, f: 1, feet: WALK, hands: [[17, 62], [16, 52]], kilt: C.gold, belt: C.lapis, collar: C.ochre, head: { size: 'm', wig: 'short', hair: GREY, band: C.lapis, beard: true }, way: 0 }, (at, l) => { if (l) jug(p, ...at([18, 60]), 13, 18, C.lapis, C.gold); });
  p.beast(132, 0, 0.62, 1, BLACK, [[[10, 20], [12, 0]], [[-12, 8], [0, 2]]], [[14, 6], [14, 26], [4, 28], [-10, 16], [-16, 4], [-8, 0], [6, 2]], [[-14, 4], [-22, 8], [-22, 18]]);
  p.look(140, 15, 1, { beast: 'jackal', band: C.gold }, 0);
  return p.scene('waiting', W);
}
/** 11 to 14. FOR THE GOLD ROOM, two low, two high: gifts; the lioness and the sun; the night boat; the beasts that keep the hours. */
export function gifts(): Scene {
  const p = new Painter(), W = 178;
  p.man({ x: 24, k: 0.94, f: -1, feet: WALK, hands: [[19, 62], [16, 50]], kilt: C.lapis, belt: C.gold, collar: C.ochre, head: { beast: 'falcon', band: C.ochre }, way: 0 }, (at, l) => { if (l) p.oval(...at([19, 72]), 7, 7, C.gold); });
  p.man({ x: 66, k: 0.6, f: -1, hip: [0, 22], neck: [6, 46], feet: [[-17, 0], [8, 0]], hands: [[21, 50], [23, 44]], kilt: C.white, collar: C.green, head: { wig: 'cap', band: C.green, beard: true }, way: 0 }, (at, l) => { if (l) jug(p, ...at([23, 48]), 10, 12, C.gold, C.lapis); });
  p.man({ x: 104, k: 0.86, f: -1, skin: F, feet: STAND, hands: [[13, 74], [18, 66]], robe: C.white, long: 41, belt: C.ochre, collar: C.lapis, head: { size: 'm', skin: F, wig: 'long', band: C.ochre, top: 'sun' }, way: 0 });
  p.man({ x: 134, k: 0.5, f: -1, feet: WALK, hands: [[14, 52], [13, 44]], kilt: C.ochre, collar: '', head: { wig: 'bald' }, way: 0 }, (at, l) => { if (l) p.box(Math.round(at([24, 0])[0]), 24, 12, 8, C.gold); });
  p.man({ x: 160, k: 0.8, f: -1, feet: WALK, hands: [[17, 48], [-8, 44]], kilt: C.green, belt: C.white, collar: C.gold, pelt: true, head: { size: 'm', wig: 'short', band: C.white }, way: 0 }, (at, l) => { if (l) { p.poly([at([15, 48]), at([20, 48]), at([22, 30]), at([18, 24]), at([14, 32])], C.lapis); } });
  return p.scene('gifts', W);
}
export function lioness(): Scene {
  const p = new Painter(), W = 172;
  p.man({ x: 38, k: 0.9, f: 1, skin: F, hip: [0, 32], neck: [0, 58], feet: [[17, 0], [21, 0]], hands: [[17, 40], [16, 56]], robe: C.ochre, long: 42, belt: C.gold, collar: C.lapis, head: { beast: 'lion' }, way: 0 }, (at, l) => { if (!l) { p.box(16, 0, 28, 27, C.lapis); p.box(20, 5, 9, 9, C.gold); } else p.string([at([16, 74]), at([16, 6])], C.green, 2.6); });
  p.oval(38, 79, 9, 9, C.ochre); p.oval(38, 79, 6, 6, C.gold, null);
  p.man({ x: 92, k: 0.74, f: -1, skin: F, feet: STAND, hands: [[17, 58], [18, 50]], robe: C.green, long: 41, belt: C.white, collar: C.gold, head: { size: 'm', skin: F, wig: 'tail', band: C.gold, top: 'cone' }, way: 0 }, (at, l) => { if (l) reeds(p, at([20, 0])[0] - 5, at([0, 52])[1], 3, 14, 41); });
  p.man({ x: 122, k: 0.46, f: -1, feet: STAND, hands: [[12, 50], [10, 40]], kilt: C.lapis, collar: '', head: { wig: 'cap', band: C.ochre }, way: 0 });
  p.man({ x: 150, k: 0.88, f: -1, feet: WALK, hands: [[15, 54], [-14, 66]], elbows: [1, -1], kilt: C.white, belt: C.lapis, collar: C.ochre, long: 38, head: { size: 'l', wig: 'short', band: C.lapis, beard: true }, way: 0 }, (at, l) => { if (!l) { p.string([at([-14, 60]), at([-18, 100])], WOOD, 2.6); p.poly([at([-24, 98]), at([-12, 98]), at([-8, 112]), at([-18, 118]), at([-28, 112])], C.green); } });
  p.look(66, 11, 1, { beast: 'cat', tint: C.gold }, 0); p.poly([[58, 0], [72, 0], [71, 8], [66, 14], [59, 10]], C.gold);
  return p.scene('lioness', W);
}
export function nightboat(): Scene {
  const p = new Painter(), W = 180;
  p.box(0, 0, W, 104, '#2e2f70');
  for (let i = 0; i < 26; i++) { const x = 6 + rnd(i, 1, 61) * 168, y = 26 + rnd(i, 2, 61) * 72; p.string([[x - 2, y], [x + 2, y]], C.gold, 1.2); p.string([[x, y - 2], [x, y + 2]], C.gold, 1.2); }
  water(p, 0, W, 14);
  p.poly([[8, 44], [16, 46], [24, 27], [152, 27], [164, 48], [172, 46], [160, 13], [22, 13]], C.gold); p.poly([[28, 24], [150, 24], [153, 20], [26, 20]], C.ochre, null);
  p.oval(90, 74, 17, 17, C.ochre); p.oval(90, 74, 12, 12, C.gold, null);
  p.man({ x: 90, y: 25, k: 0.62, f: -1, feet: STAND, hands: [[11, 60], [15, 50]], kilt: C.white, belt: C.gold, collar: C.lapis, head: { beast: 'ibis' }, way: 0 });
  p.man({ x: 44, y: 25, k: 0.5, f: -1, feet: STAND, hands: [[16, 60], [16, 44]], kilt: C.ochre, collar: C.gold, head: { wig: 'long', band: C.gold }, way: 0 }, (at, l) => { if (!l) p.string([at([16, 90]), at([14, -30])], WOOD, 2.2); });
  p.man({ x: 134, y: 25, k: 0.54, f: -1, skin: F, feet: STAND, hands: [[14, 66], [17, 58]], robe: C.green, long: 41, collar: C.white, head: { skin: F, wig: 'long', band: C.white, top: 'lotus' }, way: 0 });
  return p.scene('nightboat', W);
}
export function hours(): Scene {
  const p = new Painter(), W = 176;
  p.ground(0, W, 50, C.ochre);
  p.beast(36, 0, 0.8, -1, C.fair, [[[18, 24], [20, 0]], [[-20, 24], [-24, 0]], [[12, 24], [10, 0]], [[-24, 24], [-18, 0]]], [[-28, 20], [22, 18], [28, 32], [20, 42], [-24, 38], [-30, 30]], [[-28, 36], [-40, 44], [-36, 54]], '#b98a4a');
  p.look(12, 26, -1, { beast: 'lion' }, 0);
  p.beast(104, 0, 0.74, -1, '#3f8a58', [[[20, 12], [26, 0]], [[-20, 12], [-14, 0]]], [[-26, 8], [24, 8], [28, 16], [18, 22], [-22, 22], [-30, 15]], [[-26, 14], [-46, 6]]);
  p.look(75, 7, -1, { beast: 'croc' }, 0);
  p.man({ x: 152, k: 0.46, f: -1, feet: WALK, hands: [[15, 60], [13, 48]], kilt: C.white, collar: C.lapis, head: { wig: 'wrap', band: C.gold }, way: 0 });
  p.beast(24, 50, 0.7, -1, BLACK, [[[12, 22], [16, 0]], [[-12, 8], [4, 2]]], [[16, 6], [16, 28], [4, 30], [-12, 16], [-18, 4], [-8, 0], [6, 2]], [[-16, 4], [-24, 2]]);
  p.look(16, 69, -1, { beast: 'jackal', band: C.ochre }, 0);
  p.beast(74, 50, 0.6, -1, '#7c6b58', [[[4, 14], [14, 0]], [[-8, 12], [-2, 0]]], [[-14, 2], [8, 4], [14, 28], [2, 34], [-16, 18]], [[-14, 4], [-26, 6]]);
  p.look(68, 68, -1, { beast: 'ape' }, 0);
  p.poly([[112, 50], [122, 50], [126, 66], [118, 78], [108, 72]], C.lapis); p.poly([[122, 50], [132, 46], [126, 64]], C.ochre); p.look(114, 76, -1, { beast: 'bird', tint: '#8a5a2c' }, 0);
  p.beast(156, 50, 0.6, -1, '#d08a3c', [[[10, 20], [12, 0]], [[-12, 8], [0, 2]]], [[14, 6], [14, 26], [4, 28], [-10, 16], [-16, 4], [-8, 0], [6, 2]], [[-14, 4], [-24, 6], [-26, 18]]);
  p.look(148, 65, -1, { beast: 'cat' }, 0);
  return p.scene('hours', W);
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE GUARDS of the walls: sixteen, and the four archers (`low`, his bow hanging; else drawn). Pink in their eyes: they are awake.

const PINK = '#ff4f8a';
export const GUARDS = 16;
type Arms = 'spear' | 'axe' | 'standard' | 'horn' | 'sword' | 'mace' | 'drum' | 'two' | 'staff' | 'sling';
export function guard(i: number): Scene {
  const p = new Painter();
  const A: [number, Arms, Partial<Man>, Head, (0 | 1 | 2 | 3)?][] = [
    [1.0, 'spear', { kilt: C.white, belt: C.ochre, collar: C.lapis }, { wig: 'long', band: C.ochre }, 1],
    [0.9, 'axe', { kilt: C.lapis, belt: C.gold, collar: '' }, { wig: 'bald', beard: true }],
    [0.96, 'standard', { kilt: C.white, long: 38, collar: C.gold, sash: C.green }, { wig: 'short', band: C.green }],
    [1.03, 'spear', { kilt: C.ochre, belt: C.white, collar: C.gold }, { wig: 'cap', band: C.lapis }, 2],
    [0.88, 'horn', { kilt: C.white, belt: C.lapis, collar: C.ochre }, { wig: 'tail', band: C.white, top: 'feather' }],
    [0.98, 'sword', { kilt: C.green, belt: C.gold, collar: C.lapis, skin: '#b4623a' }, { wig: 'wrap', band: C.white, skin: '#b4623a' }, 3],
    [0.93, 'two', { kilt: C.white, belt: C.green, collar: '', pelt: true }, { wig: 'short', hair: GREY, band: C.ochre, beard: true }],
    [1.0, 'mace', { kilt: C.gold, belt: C.lapis, collar: C.ochre }, { wig: 'long', band: C.lapis, top: 'plume2' }, 1],
    [0.86, 'drum', { kilt: C.ochre, collar: C.lapis }, { wig: 'short', band: C.gold }],
    [1.02, 'spear', { kilt: C.white, belt: C.gold, collar: C.green, long: 26 }, { wig: 'tail', band: C.lapis, beard: true }, 3],
    [0.95, 'staff', { robe: C.white, long: 40, belt: C.lapis, collar: C.gold }, { wig: 'long', hair: GREY, band: C.gold }],
    [0.91, 'sling', { kilt: C.lapis, belt: C.white, collar: '', sash: C.ochre }, { wig: 'cap', band: C.ochre }],
    [1.0, 'axe', { kilt: C.white, belt: C.ochre, collar: C.gold, skin: '#b4623a' }, { wig: 'long', band: C.white, skin: '#b4623a' }, 2],
    [0.89, 'spear', { kilt: C.green, belt: C.white, collar: C.ochre }, { wig: 'bald' }, 1],
    [1.02, 'sword', { kilt: C.white, belt: C.lapis, collar: C.lapis, pelt: true }, { wig: 'cap', band: C.green, beard: true }],
    [0.94, 'two', { kilt: C.ochre, belt: C.gold, collar: C.white }, { wig: 'tail', band: C.ochre, top: 'feather' }, 2],
  ];
  const [k, arms, more, head, shield] = A[i % GUARDS];
  const wide = 7 + (i * 5) % 4;
  const hold: Man['hands'] = arms === 'spear' ? [[17, 52], [-18, 56]] : arms === 'axe' ? [[14, 44], [-13, 76]] : arms === 'standard' ? [[17, 62], [15, 48]] : arms === 'horn' ? [[24, 74], [20, 72]] : arms === 'sword' ? [[15, 50], [-16, 48]] : arms === 'two' ? [[16, 60], [-15, 58]] : arms === 'mace' ? [[15, 50], [-9, 84]] : arms === 'drum' ? [[14, 44], [16, 54]] : arms === 'staff' ? [[19, 56], [-6, 44]] : [[15, 48], [-14, 60]];
  p.man({ x: 0, k, f: -1, feet: [[-wide - 1, 0], [wide, 0]], hands: hold, elbows: arms === 'axe' || arms === 'mace' ? [1, -1] : [1, arms === 'spear' || arms === 'two' || arms === 'sword' || arms === 'sling' ? -1 : 1], ...more, head: { size: 'l', iris: PINK, ...head }, way: 1 } as Man, (at, l) => {
    const pole = (x: number, lo: number, hi: number, c: string): void => { p.string([at([x, lo]), at([x, hi])], WOOD, 2.6); p.poly([at([x - 4, hi - 2]), at([x, hi + 13]), at([x + 4, hi - 2])], c); };
    if (l === 0) {
      if (arms === 'spear') pole(-18, 12, 94, C.gold);
      if (arms === 'two') { pole(-13, 8, 90, C.gold); pole(-19, 14, 98, C.ochre); }
      if (arms === 'axe') { p.string([at([-10, 58]), at([-17, 102])], WOOD, 2.8); p.poly([at([-15, 88]), at([-28, 86]), at([-31, 97]), at([-27, 106]), at([-17, 102])], C.gold); }
      if (arms === 'mace') { p.string([at([-8, 76]), at([-13, 100])], WOOD, 2.8); p.oval(...at([-14, 102]), 6, 7, C.white); }
      if (arms === 'sling') { p.string([at([-14, 60]), at([-24, 40]), at([-20, 24]), at([-13, 40])], C.line, 1.6); p.oval(...at([-20, 25]), 3, 3, GREY); }
      if (arms === 'standard') { p.string([at([17, 6]), at([17, 100])], WOOD, 2.8); p.box(Math.round(at([17, 0])[0]) - 9, 95, 18, 4, C.gold); p.poly([at([24, 104]), at([20, 115]), at([13, 115]), at([10, 104])], C.lapis); p.poly([at([24, 111]), at([28, 109]), at([23, 107])], C.gold); }
    } else {
      if (arms === 'horn') p.poly([at([12, 77]), at([30, 73]), at([40, 80]), at([40, 66]), at([30, 70]), at([12, 74])], C.gold);
      if (arms === 'sword') { p.string([at([-16, 48]), at([-22, 40]), at([-28, 28]), at([-24, 18])], C.gold, 3); }
      if (arms === 'drum') { p.poly([at([6, 38]), at([23, 38]), at([20, 56]), at([9, 56])], C.white); p.string([at([9, 40]), at([12, 55]), at([16, 40]), at([19, 55])], C.ochre, 1.4); }
      if (arms === 'staff') p.string([at([19, 78]), at([19, 1])], C.ochre, 2.8);
      if (shield) {
        const sh: P2[] = shield === 2 ? [[8, 26], [26, 26], [28, 44], [26, 62], [8, 62], [6, 44]] : [[10, 22], [26, 22], [26, 57], [23, 66], [18, 69], [13, 66], [10, 57]];
        const mid = at([shield === 2 ? 17 : 18, 44]);
        p.poly(sh.map(at), shield === 1 ? C.ochre : shield === 2 ? C.gold : C.lapis);
        p.poly(sh.map(([a, b]) => at([mid[0] === 0 ? a : 17.5 + (a - 17.5) * 0.66, 44 + (b - 44) * 0.8])), shield === 1 ? C.white : shield === 2 ? C.green : TAN);
        if (shield === 3) for (const [a, b] of [[15, 52], [20, 44], [16, 34]] as P2[]) p.oval(...at([a, b]), 2.4, 3, '#8a4a22', null); else p.oval(mid[0], mid[1], 4, 5, shield === 1 ? C.ochre : C.white);
      }
    }
  });
  return p.scene(`guard${i}`, 0);
}
export function archer(i: number, low: boolean): Scene {
  const p = new Painter();
  const [kilt, belt, collar, head] = ([[C.white, C.green, C.ochre, { wig: 'long', band: C.green }], [C.lapis, C.gold, '', { wig: 'cap', band: C.ochre, beard: true }], [C.ochre, C.white, C.gold, { wig: 'tail', band: C.gold, top: 'feather' }], [C.white, C.lapis, C.green, { wig: 'bald' }]] as [string, string, string, Head][])[i % 4];
  p.man({ x: 0, k: [1, 0.94, 1.02, 0.9][i % 4], f: -1, feet: [[-9, 0], [10, 0]], hands: low ? [[17, 44], [-4, 44]] : [[31, 71], [-4, 72]], elbows: [1, low ? 1 : -1], kilt, belt, collar, sash: i === 1 ? C.white : undefined, head: { size: 'l', iris: PINK, ...head }, way: 1 }, (at, l) => {
    if (low && l === 0) { p.limb([at([10, 70]), at([22, 58]), at([25, 42]), at([22, 26]), at([10, 16])], 3, 3, C.gold); p.string([at([10, 69]), at([10, 17])]); }
    if (!low && l === 1) { p.limb([at([20, 98]), at([31, 86]), at([34, 70]), at([31, 54]), at([20, 42])], 3, 3, C.gold); p.string([at([20, 97]), at([-4, 71]), at([20, 43])]); p.string([at([-4, 72]), at([37, 71])], WOOD, 2.2); p.poly([at([36, 76]), at([43, 71]), at([36, 66])], PINK, null); }
  });
  return p.scene(`${low ? 'bow' : 'draw'}${i}`, 0);
}

export const SCENES: Record<string, () => Scene> = {
  boat, harvest, weighing, music, hunt, envoys, embalmers, building, pharaoh, waiting, gifts, lioness, nightboat, hours,
  building_begun: () => unfinished(building(), 0.42), boat_begun: () => unfinished(boat(), 0.3), harvest_begun: () => unfinished(harvest(), 0.36),
};
/** THE WHITE SHAPE one leaves behind it: bare plaster, cracked round. */
export function ghostOf(s: Scene): Dots {
  const all = whole(s), w = new Wall(), at = [...all.keys()].map((q) => placed(q));
  const has = new Set(at.map(([x, y]) => `${x},${y}`)), is = (x: number, y: number): boolean => has.has(`${x},${y}`);
  for (const [x, y] of at) {
    w.set(x, y, !is(x - 1, y) || !is(x, y + 1) ? '#7a5048' : !is(x + 1, y) || !is(x, y - 1) ? '#ffffff' : rnd(x >> 3, y >> 3, 121) > 0.8 ? '#efe4d2' : '#fffdf4');
    for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [0, -1], [-1, 1], [1, -1]]) if (!is(x + a, y + b)) w.set(x + a, y + b, '#43283a');
  }
  for (let i = 0; i < 9; i++) {
    let a = rnd(i, 1, 122) * 6.28, x = Math.cos(a) * 14, y = 50 + Math.sin(a) * 34;
    for (let n = 0; n < 26; n++) { a += (rnd(i, n, 123) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a); if (y > 0 && !is(Math.floor(x), Math.floor(y))) w.set(Math.floor(x), Math.floor(y), '#6b4640'); }
  }
  return w.d;
}
export { Wall, headKey, headOf };
export type { Dots };
