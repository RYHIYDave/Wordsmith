// WHAT THE WARPED WORDSMITH'S WORDS MAKE, AS THINGS (drawn 23 Dec 2026, tools/wsboss_look_drawn.ts): Power's hammer, Flame's stones, Frost's ice, Poison's thorns, Blight's trees, the
// iron in the storm's ball; and the colours of his shade. Solids under one light (art/anew_solid.ts). Baked by tools/wsboss_look_bake.ts; drawn by godot/scripts/act3/ws_anew_paint.gd.
export { SMOKE7, WISP7 } from './wsboss_anew';
import { IRON7, LAMP5, WORD7, at3, sq, HOT7 } from './wsboss_anew';
import type { Word } from './wsboss_anew_moves';
import { Solid7, along, ramp7 } from './anew_solid';
import type { RGB } from './anew_solid';
import { hash } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const TAU = Math.PI * 2;
export const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e); return (hash(i, j, s) * (1 - A) + hash(i + 1, j, s) * A) * (1 - E) + (hash(i, j + 1, s) * (1 - A) + hash(i + 1, j + 1, s) * A) * E; };
export const flat = (b: Solid7, r: readonly RGB[], tone: number): number => b.stuff({ ramp: r, gain: 0, lift: (tone + 0.5) / 6.9 - 0.42, takes: 0, glows: true });
export const lampOf = (w: Word | 'fire'): readonly RGB[] => (w === 'fire' ? LAMP5 : [0, 1, 2, 3, 5].map((i) => WORD7[w][i]));
export const HEAT7 = ramp7('#0c0610', '#2c0a14', '#6c1414', '#c43410', '#ff7a1c', '#ffc050', '#fff2c0');
export const ROCK7 = ramp7('#0a0812', '#15111f', '#241e30', '#3a3244', '#564c60', '#7e7286', '#b8acb8');
export const ICE7 = ramp7('#2e5488', '#4676ac', '#689cca', '#90bee0', '#b6daee', '#daf0f8', '#ffffff');
export const ROT7 = ramp7('#07070d', '#0f0e18', '#1a1722', '#2a2430', '#413a40', '#665c54', '#a89c80');
export const SAC7 = ramp7('#16300a', '#2e5a10', '#5a8e18', '#94c626', '#c6e63e', '#e8f88a', '#fcffd8');


// --- THINGS ------------------------------------------------------------------------------------------------------------------------------------------------
/** POWER'S HAMMER: an iron head with a struck face at either end, bound twice, split and glowing in the splits; a haft wrapped in leather. `h` the way its face looks, `up` along the haft. */
export function great(b: Solid7, head: V3, up: V3, face: V3, heat: number, k = 1, haft = 92, ramp: readonly RGB[] = HEAT7): void {
  const h = sq(face, up), x = cross(up, h), S = ramp.map((_, i) => flat(b, ramp, i));
  const crack = (u: number, v: number): number => { const q = Math.abs(noise(u * 5 + v * 3, v * 9, 61) - 0.5) + 0.5 * Math.abs(noise(u * 11, v * 17 + u * 6, 63) - 0.5); return q; };
  const iron = b.stuff({ ramp: IRON7, gain: 1.6, lift: 0.0, gloss: 0.9, shine: 1, edge: true, takes: 1, whole: 5, paint: (u, v) => { const q = crack(u, v); return q < 0.05 * heat ? [S[5], 5] : q < 0.09 * heat ? [S[3], 3] : q < 0.12 * heat ? -1 : 0; } });
  const band = b.stuff({ ramp: IRON7, gain: 1.7, lift: 0.16, gloss: 0.88, shine: 1, edge: true, takes: 1 }), hide = b.stuff({ ramp: ramp7('#0c0610', '#1c0e14', '#34181a', '#522824', '#764032', '#a06448', '#d0986c'), gain: 1.4, lift: 0.05, takes: 1, paint: (u) => (Math.floor(u * 15) % 2 ? -1 : 0) });
  const faceM = b.stuff({ ramp, gain: 0.5, lift: -0.2 + 0.5 * heat, takes: 0, glows: true, paint: (u, v) => (noise(u * 6, v * 14, 66) > 0.72 ? -2 : 0) });
  const O = (o: number, w: number, d: number): V3[] => [[1, 0.6], [0.6, 1], [-0.6, 1], [-1, 0.6], [-1, -0.6], [-0.6, -1], [0.6, -1], [1, -0.6]].map(([p, q]) => at3(at3(at3(head, h, o * k), up, p * w * k), x, q * d * k));
  b.loft('ghaft', hide, along([{ p: at3(head, up, -haft * k), x: 3.6 * k, y: 3.6 * k }, { p: at3(head, up, -10 * k), x: 3.0 * k, y: 3.0 * k }], h, 8), { cap: [true, true] });
  b.loft('gcap', band, along([{ p: at3(head, up, -(haft + 5) * k), x: 4.6 * k, y: 4.6 * k }, { p: at3(head, up, -(haft - 3) * k), x: 5.0 * k, y: 5.0 * k }], h, 8), { cap: [true, true] });
  b.loft('ghead', iron, [O(-30, 14, 15), O(-26, 17, 18), O(-19, 17, 18), O(-15, 12.5, 13.5), O(15, 12.5, 13.5), O(19, 17, 18), O(26, 17, 18), O(30, 14, 15)], { dk: (i, j) => (i === 2 || i === 4 ? -0.1 : 0) + (j % 2 ? -0.05 : 0.04) });
  b.loft('gface', faceM, [O(30, 14, 15), O(31.5, 12, 13)], { cap: [false, true] }); b.loft('gback', band, [O(-30, 14, 15), O(-31.5, 12, 13)], { cap: [false, true] });
  for (const o of [-6.5, 6.5]) b.loft(`gband${o}`, band, [O(o - 2.6, 14, 15), O(o + 2.6, 14, 15)], { cap: [true, true] });
  b.block('gwedge', band, at3(head, up, 14 * k), mul(up, 2.6 * k), mul(h, 4 * k), mul(x, 4 * k));
  b.bulb = { at: at3(head, h, 44 * k), r: 56 * k, k: 0.6 + 0.9 * heat, ramp: ramp === HEAT7 ? LAMP5 : [1, 2, 3, 4, 5].map((i) => ramp[i]), skip: /^gface/ };
}
/** A STONE: a broken lump; `hot`: how much of it burns in its splits (the side `to` hotter). */
export function stone(b: Solid7, c: V3, r: number, seed: number, ramp: readonly RGB[], hot: number, to: V3, fire: readonly RGB[] = HEAT7, spin = 0): void {
  const cs = Math.cos(spin), sn = Math.sin(spin), tn = (v: V3): V3 => [v[0] * cs - v[2] * sn, v[1], v[0] * sn + v[2] * cs];
  const S = fire.map((_, i) => flat(b, fire, i));
  const m = b.stuff({ ramp, gain: 1.6, lift: 0.02, edge: true, takes: 1, whole: 4, paint: hot > 0 ? (_u, _v, _t, p) => { const d = sub(p, c), k = (d[0] * to[0] + d[1] * to[1] + d[2] * to[2]) / r, q = Math.abs(noise(d[0] / r * 3.2 + 9 + seed, d[2] / r * 3.2 + d[1] / r * 2 + 9, 71 + seed) - 0.5), w = hot * (0.045 + 0.15 * Math.max(0, k) ** 2); return q < w * 0.5 ? [S[6], 6] : q < w ? [S[4], 4] : q < w * 1.4 ? [S[2], 2] : 0; } : undefined });
  const rings: V3[][] = [];
  for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 5, q = Math.max(0.05, Math.cos(a)); rings.push(Array.from({ length: 7 }, (_, j) => { const e = ((j + 0.5 * (i % 2)) / 7) * TAU, w = r * (0.74 + 0.5 * hash(i, j, 80 + seed)); return add(c, tn([Math.cos(e) * q * w, Math.sin(e) * q * w, Math.sin(a) * w * 0.92])); })); }
  b.loft('stone' + seed, m, rings, { dk: (i, j) => 0.12 * (hash(i, j, 90 + seed) - 0.5) });
}
/** ONE CRYSTAL: six sided, its point off the middle, a pale core. */
export function crystal(b: Solid7, m: number, name: string, p: V3, way: V3, h: number, w: number, seed: number): void {
  const u = norm(way), x = sq([1, 0.2, 0], u), y = cross(u, x), t0 = seed * 1.7, R = (z: number, k: number, off = 0): V3[] => Array.from({ length: 6 }, (_, j) => { const a = t0 + (j / 6) * TAU, q = w * k * (0.8 + 0.4 * hash(j, seed, 33)); return at3(at3(at3(p, u, z), x, Math.cos(a) * q + off), y, Math.sin(a) * q); });
  b.loft(name, m, [R(-2, 0.86), R(h * 0.62, 1.0), R(h * 0.82, 0.62, w * 0.25), R(h, 0.02, w * 0.4)], { dk: (i, j) => 0.2 * (hash(j, seed, 34) - 0.45) + (i === 1 ? 0.1 : 0) });
}
/** ICE GROWN OUT OF THE FLOOR, all of it leaning the way it came; light in its roots. `ramp`: whose ice. */
export function ice(b: Solid7, n: number, wide: number, tall: number, lean: V3, seed: number, ramp: readonly RGB[] = ICE7, lamp: readonly RGB[] = ['#1c3c88', '#3c78c8', '#7cc0f0', '#c4ecff', '#ffffff'].map((c) => ramp7(c)[0])): void {
  const m = b.stuff({ ramp, gain: 1.55, lift: 0.02, gloss: 0.86, shine: 2, edge: true, takes: 1, whole: 3 });
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, q = Math.sqrt(i / n) * wide, big = 1 - 0.62 * (q / wide), h = tall * big * (0.72 + 0.45 * hash(i, seed, 35)), p: V3 = [Math.cos(a) * q, Math.sin(a) * q * 0.8, 0], o = norm([p[0] / wide * 0.5, p[1] / wide * 0.5, 1]);
    crystal(b, m, `ice${i}`, p, add(o, lean), h, (3.2 + tall * 0.075) * (0.7 + 0.5 * big), i + seed * 13);
  }
  b.bulb = { at: [0, 0, 5], r: tall * 0.85, k: 1.15, ramp: lamp, skip: /^ice/ };
}
/** A SPORE TRAP: a swollen sac in a ring of thorns laid open like a snare; `open` 1 set, 0 snapped shut over it. */
export function trap(b: Solid7, open: number, swell: number, k = 1): void {
  const th = b.stuff({ ramp: ROT7, gain: 1.6, lift: -0.02, edge: true, takes: 1 }), S = SAC7.map((_, i) => flat(b, SAC7, i));
  const sac = b.stuff({ ramp: SAC7, gain: 1.3, lift: 0.0, takes: 0, glows: true, paint: (u, v, tone) => { const q = Math.abs(noise(u * 5, v * 9, 44) - 0.5); return q < 0.07 ? [S[6], 6] : tone > 2 && hash(Math.floor(u * 9), Math.floor(v * 13), 45) < 0.12 ? -2 : 0; } });
  const r = (9 + 5 * swell) * k; b.ball('sac', sac, [0, 0, r * 0.55], [r, 0, 0], [0, r, 0], [0, 0, r * (0.72 + 0.35 * swell)], 6, 11);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.15 * Math.sin(i * 5), d: V3 = [Math.cos(a), Math.sin(a), 0], L = (25 + 9 * hash(i, 3, 46)) * k, up = 0.35 + 0.9 * (1 - open);
    const p0 = mul(d, 7 * k), p1 = at3(mul(d, 17 * k), [0, 0, 1], 5 * k), p2 = at3(mul(d, (15 + L * 0.55 * open) * k ** 0), [0, 0, 1], L * 0.62 * up + 6), p3 = at3(mul(d, (13 + L * 0.62 * open - 9 * (1 - open))), [0, 0, 1], L * up + 12);
    b.loft(`thorn${i}`, th, along([{ p: p0, x: 5 * k, y: 6.5 * k }, { p: p1, x: 4.8 * k, y: 7.2 * k }, { p: p2, x: 2.8 * k, y: 4.6 * k }, { p: p3, x: 0.2, y: 0.2 }], [0, 0, 1], 5), { cap: [true, true] });
  }
  b.bulb = { at: [0, 0, 12 * k], r: 21 * k, k: 0.75, ramp: lampOf('poison'), skip: /^sac/ };
}
/** BLIGHT'S TREE: a fist of root heaved up through the floor: a leaning trunk twisted out of strands, broken arms, sores that shine. */
export function tree(b: Solid7, h: number, lean: number, seed: number): void {
  const S = SAC7.map((_, i) => flat(b, SAC7, i)), bark = b.stuff({ ramp: ROT7, gain: 1.7, lift: 0.02, edge: true, takes: 1, whole: 4, paint: (u, v) => { const q = Math.abs(noise(u * 9, v * 5 + seed, 51) - 0.5); return q < 0.018 ? [S[5], 5] : q < 0.034 ? [S[3], 3] : noise(u * 14, v * 11, 52) < 0.3 ? -1 : 0; } });
  const at = (u: number, a: number, w: number): V3 => [lean * h * u * u + Math.cos(a + u * 4) * w, Math.sin(a + u * 4) * w, h * u];
  for (let s = 0; s < 4; s++) { const a = (s / 4) * TAU + seed; b.loft(`trunk${s}`, bark, along([0, 0.2, 0.42, 0.66, 0.86].map((u) => { const w = h * (0.105 * (1 - u) + 0.03); return { p: at(u, a, h * 0.1 * (1.15 - u)), x: w, y: w }; }), [1, 0, 0], 7), { cap: [true, true] }); }
  for (let i = 0; i < 6; i++) { const u = 0.42 + 0.09 * i, a = i * 2.4 + seed, p = at(u, a, 0), d: V3 = norm([Math.cos(a), Math.sin(a), 0.55]), L = h * (0.78 - 0.07 * i), e = add(p, mul(d, L * 0.55)), f = add(e, mul(norm([d[0] * 0.5, d[1] * 0.5, 1.2]), L * 0.5)), w = h * 0.05; b.loft(`limb${i}`, bark, along([{ p, x: w, y: w }, { p: e, x: w * 0.8, y: w * 0.8 }, { p: f, x: 0.3, y: 0.3 }], [0, 0, 1], 6), { cap: [true, true] }); if (i % 2 === 0) { const sac = b.stuff({ ramp: SAC7, gain: 1.2, lift: 0.05, takes: 0, glows: true }); b.ball(`sore${i}`, sac, add(e, [0, 0, -h * 0.05]), [h * 0.07, 0, 0], [0, h * 0.07, 0], [0, 0, h * 0.09], 5, 8); } }
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + seed, d: V3 = [Math.cos(a), Math.sin(a), 0], w = h * 0.075; b.loft(`foot${i}`, bark, along([{ p: at3(mul(d, h * 0.08), [0, 0, 1], h * 0.16), x: w, y: w }, { p: at3(mul(d, h * 0.26), [0, 0, 1], h * 0.05), x: w * 0.8, y: w * 0.8 }, { p: mul(d, h * 0.44), x: 0.3, y: 0.3 }], [0, 0, 1], 6), {}); }
  b.bulb = { at: [h * 0.3, h * 0.3, h * 0.1], r: h * 0.5, k: 1.2, ramp: lampOf('poison') };
}
/** WHAT TURNS IN THE ORB: a split ingot of black iron, white in its splits. */
export function core(b: Solid7, r: number, turn = 0): void {
  const S = WORD7.lightning.map((_, i) => flat(b, WORD7.lightning, i)), m = b.stuff({ ramp: IRON7, gain: 1.6, lift: 0.05, edge: true, takes: 1, paint: (u, v) => (Math.abs(noise(u * 4, v * 8, 57) - 0.5) < 0.07 ? [S[6], 6] : 0) });
  const f = norm([0.85 * Math.cos(turn), 0.4 * Math.sin(turn * 0.5 + 0.7), 0.85 * Math.sin(turn)] as V3), l = sq([0.1, 1, 0.3], f), u = cross(f, l); b.block('core', m, [0, 0, 0], mul(f, r), mul(l, r * 0.42), mul(u, r * 0.5)); b.block('core2', m, mul(l, r * 0.5), mul(norm(add(f, u)), r * 0.4), mul(l, r * 0.7), mul(norm(sub(u, f)), r * 0.3));
  b.bulb = { at: [r, r, r], r: r * 2, k: 1.4, ramp: lampOf('lightning') };
}

/** The ice he breaks up out of the floor: grey blue, blue black in the shade, one pale edge. */
export const SLAB7 = ramp7('#3a628e', '#5586b4', '#79a9d0', '#9fc8e4', '#c2e0f0', '#e0f2f9', '#ffffff');
/** FROST'S SLAB: one great broken PLATE of ice, flat, thick at its edge, a few cracks through it, thrown up on its end at its own slant (`seed`), `h` tall; one or two smaller plates against its foot at quite other
 * slants, and a few blocks. No leaf, no tooth, no row. `s`: the way it leans. */
export function slab(b: Solid7, h: number, s: number, seed: number): void {
  const S = SLAB7.map((_, i) => flat(b, SLAB7, i));
  const m = b.stuff({ ramp: SLAB7, gain: 1.6, lift: -0.02, gloss: 0.93, shine: 1, edge: true, takes: 0.7, whole: 5, paint: (u, v) => { const q = Math.abs(((u * 0.7 + v * 2 + seed * 0.37) % 1) - 0.5 + 0.1 * (noise(u * 7, v * 9 + seed, 71) - 0.5)); return q < 0.008 ? [S[5], 5] : 0; } });
  const plate = (name: string, x: number, y: number, H: number, W: number, d: number, lean: number, turn: number, k: number): void => {
    // (its corners, across and up: broad in the middle, its top broken off in two steps)
    const j = (n: number): number => hash(n, k, 73) - 0.5, C: [number, number][] = [[-0.36 + 0.1 * j(1), -0.06], [0.4 + 0.1 * j(2), -0.06], [0.56 + 0.14 * j(3), 0.4 + 0.2 * j(4)], [0.4 + 0.12 * j(5), 0.78 + 0.1 * j(6)], [0.1 + 0.12 * j(7), 0.74 + 0.14 * j(8)], [-0.06 + 0.14 * j(9), 1.0], [-0.42 + 0.14 * j(10), 0.84 + 0.1 * j(11)], [-0.58 + 0.1 * j(12), 0.36 + 0.2 * j(13)]];
    const c = Math.cos(turn), n = Math.sin(turn), up: V3 = norm([Math.sin(lean) * s, 0.12, Math.cos(lean)]), ax: V3 = norm(sq([c, n, 0], up)), nn = cross(ax, up), P = (a: number, z: number, o: number): V3 => at3(at3([x * s, y, 0], ax, a * s * W), up, z * H, nn, o);
    const F = C.map(([a, z], i) => P(a, z, d * (0.42 + 0.16 * j(20 + i)))), B = C.map(([a, z], i) => P(a, z, -d * (0.42 + 0.16 * j(40 + i))));
    b.loft(name, m, [B, F], { dk: (_i, q) => (q % 2 ? -0.12 : -0.02) });
    // (each face three or four flat pieces round a point that stands out of it)
    for (const [R, o, sd] of [[F, 1, 1], [B, -1, -1]] as const) { const q = P(-0.05 + 0.2 * j(60), 0.42 + 0.16 * j(61), o * d * 0.78); for (let i = 0; i < 8; i++) { const a = R[i], e = R[(i + 1) % 8]; b.tri(name, m, q, sd > 0 ? a : e, sd > 0 ? e : a, 0.16 * (hash(i >> 1, k + 5, 74) - 0.5) + (sd > 0 ? 0.05 : -0.1)); } }
  };
  const L = [[0.42, 0.35], [-0.2, -0.55], [0.72, 0.15], [0.12, 0.8], [0.55, -0.25], [-0.35, 0.3]][seed % 6];
  plate('slabA', 0, 0, h * 1.04, h * 0.46, h * 0.1 + 3, L[0], L[1], seed);
  plate('slabB', -h * 0.24, h * 0.14, h * 0.5, h * 0.36, h * 0.08 + 3, L[0] > 0.3 ? -0.55 : 0.6, L[1] + 0.9, seed + 11);
  if (h > 60) plate('slabC', h * 0.3, h * 0.2, h * 0.26, h * 0.34, h * 0.07 + 3, 1.05, L[1] - 0.6, seed + 23);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed, q = h * (0.3 + 0.16 * hash(i, seed, 75)), z = h * (0.03 + 0.035 * hash(i, seed, 76)) + 2, t = i * 1.1; b.block(`lump${i}`, m, [Math.cos(a) * q, Math.sin(a) * q * 0.8 + h * 0.1, z * 0.6], [Math.cos(t) * z * 1.5, Math.sin(t) * z * 1.5, z * 0.3], [-Math.sin(t) * z, Math.cos(t) * z, 0], [-z * 0.2, 0, z], 0.1 * (i % 2)); }
  b.bulb = { at: [0, h * 0.35, h * 0.04], r: h * 0.35, k: 0.8, ramp: ['#142a48', '#24506e', '#4a84a4', '#8cbcd0', '#d8eef2'].map((c) => ramp7(c)[0]) };
}

/** POWER'S HAMMER AS HE PICKED IT (endless_boss.ts paintPowerHammer, its shape and its measure against the hero: the head 1.7 times as broad and 1.5 times as high as he is tall): a great block of the word's red,
 * a riveted iron band near each end, his pink burning in the cracks down its faces, dark iron striking faces with a hot heart; a short thick haft straight up, and a pommel. Its foot at 0; `heat` how it burns. */
export const RED7 = ramp7('#2a0710', '#560d1c', '#8c1626', '#bd2430', '#e0403e', '#f8725c', '#ffc09c');
export const BAND7 = ramp7('#100a14', '#231824', '#3b2a38', '#574250', '#7a626c', '#a68e90', '#dcc8c0');
export function crusher(b: Solid7, heat: number): void {
  const HL = 40, HD = 21, HH = 26, C: V3 = [0, 0, HH], S = HOT7.map((_, i) => flat(b, HOT7, i)), along_ = (p: V3): number => p[0] / HL, up_ = (p: V3): number => (p[2] - HH) / HH, deep_ = (p: V3): number => p[1] / HD;
  // (three short cracks, apart from one another, each with its corners)
  const line = (a: number, c: number, s: number): number => Math.min(...([[-0.38, 0.30, -0.35], [0.06, -0.28, 0.4], [0.40, 0.34, 0.3]] as const).map(([x, y, tilt], i) => { const u = a - x; if (Math.abs(u) > 0.17) return 9; const z = (((u * 3.4 + s + i * 0.4) % 1) + 1) % 1; return Math.abs(c - y - tilt * u - 0.26 * (Math.abs(z - 0.5) * 2 - 0.5)) * 0.7; }));
  const red = b.stuff({ ramp: RED7, gain: 1.5, lift: 0.06, edge: true, takes: 0.5, whole: 4, paint: (_u, _v, tone, p) => { const a = along_(p), top = Math.abs(up_(p)) > 0.93, c = top ? deep_(p) : up_(p), q = line(a, c, top ? 4 : deep_(p) > 0 ? 1.3 : 2.6); if (q < 0.035) return [S[heat > 0.6 ? 6 : 5], 5]; if (q < 0.10) return [S[3], 3]; if (q < 0.14) return -2; return noise(p[0] * 0.11 + 7, p[2] * 0.09 + p[1] * 0.13, 193) > 0.7 && tone > 1 ? -1 : 0; } });
  const iron = b.stuff({ ramp: BAND7, gain: 1.4, lift: -0.16, edge: true, gloss: 0.94, shine: 1, takes: 0.4, paint: (_u, _v, tone, p) => { const c = Math.abs(up_(p)) > 0.96 ? deep_(p) * HD : (p[2] - HH), r = ((c % 13) + 13) % 13, d = Math.hypot(r - 6.5, Math.abs(Math.abs(p[0]) - HL * 0.76)); return d < 2.0 ? 2 : d < 3.1 && tone > 0 ? -2 : 0; } });
  const face = b.stuff({ ramp: BAND7, gain: 1.2, lift: 0.24, edge: true, takes: 0.5, paint: (_u, _v, _t, p) => { const r = Math.hypot(deep_(p), up_(p)); return r < 0.2 ? [S[6], 6] : r < 0.36 ? [S[4], 4] : r < 0.46 ? -2 : 0; } });
  const hide = b.stuff({ ramp: ramp7('#1a0a10', '#341420', '#54202a', '#7a3230', '#a05040', '#c87c5c', '#f0b890'), gain: 1.4, lift: 0.04, takes: 0.6, paint: (u) => (Math.floor(u * 9) % 2 ? -1 : 0) });
  const O = (x: number, d: number, h: number, c: number): V3[] => ([[1, 1 - c], [1 - c, 1], [-1 + c, 1], [-1, 1 - c], [-1, -1 + c], [-1 + c, -1], [1 - c, -1], [1, -1 + c]] as const).map(([p, q]) => [x, C[1] + q * d, C[2] + p * h] as V3);
  b.loft('chead', red, [O(-HL, HD - 3, HH - 3, 0.14), O(-HL + 3, HD, HH, 0.12), O(HL - 3, HD, HH, 0.12), O(HL, HD - 3, HH - 3, 0.14)], {});
  for (const q of [-1, 1]) { b.loft(`cband${q}`, iron, [O(q * HL * 0.66, HD + 1.6, HH + 1.4, 0.12), O(q * HL * 0.86, HD + 1.6, HH + 1.4, 0.12)], { cap: [true, true] }); b.loft(`cface${q}`, face, [O(q * HL, HD - 3, HH - 3, 0.14), O(q * (HL + 1.5), HD - 5, HH - 5, 0.16)], { cap: [false, true] }); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (let i = 0; i < 4; i++) b.ball(`crivet${x}${y}${i}`, iron, [x * HL * 0.76, y * (HD + 1.8), 7 + i * 12.6], [2.7, 0, 0], [0, 2.0, 0], [0, 0, 2.7], 4, 7);
  b.loft('ccollar', iron, along([{ p: [0, 0, HH * 2 - 1], x: 13, y: 13 }, { p: [0, 0, HH * 2 + 7], x: 11, y: 11 }], [1, 0, 0], 10), { cap: [true, true] });
  b.loft('chaft', hide, along([{ p: [0, 0, HH * 2 + 4], x: 8.5, y: 8.5 }, { p: [0, 0, HH * 2 + 46], x: 7.5, y: 7.5 }], [1, 0, 0], 10), { cap: [true, true] });
  b.ball('cpommel', iron, [0, 0, HH * 2 + 51], [11, 0, 0], [0, 11, 0], [0, 0, 9.5], 6, 10);
}
