// THE DRUMMER, the floor's boss: an old war elephant that beats its own drum. As big as a house, hung with ice and iron; a watch tower of
// black timber on its back, long empty; one tusk broken off and bound; before its breast, on chains, a drum as big as a cart, and it
// strikes it with its own trunk, whose end is shod in iron. Nobody's flag on it and nobody's temple. Pictures only (tools/snow_look.ts).
// In its own lengths: 100 to the shoulder; `k` makes it the picture's size.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Hit } from '../dev/sculpt';
import { Fig, TAU, crack, dot3, hash, lerp3, mod, seg, shadeOf } from './snow_kit';
import type { Canvas } from './snow_kit';
import { HIDE, ICE, LYING, WOOD, iced } from './snow_army';
import type { Shot } from './snow_army';

export const DRUMMER_CANVAS: Canvas = { w: 760, h: 620, ax: 380, ay: 470 };
const SKIN: Ramp = ['#1a1630', '#312a48', '#51465e', '#7c6c78', '#ae9a98'];
const IRON: Ramp = ['#14142a', '#282a48', '#464a6c', '#7a7c9c', '#c8c4d4'];
const TUSK: Ramp = ['#4a3850', '#846a70', '#bca08e', '#e8d0ac', '#fff2d4'];
const DRUM: Ramp = ['#4c2c3c', '#845048', '#bc8464', '#e6bc8c', '#fff0ca'];
const BLACKWOOD: Ramp = ['#120c18', '#261a26', '#42302e', '#664c3e', '#957258'];
const ROPE: Ramp = ['#2a1c24', '#4e3632', '#7c5a46', '#ac8662', '#d8b88c'];

/** `beat`: how far its drum's skin is driven in by the blow just landed (0 at rest to 1). */
export function drummer(yaw: number, k: number, beat = 1, C: Canvas = DRUMMER_CANVAS): Shot & { drum: V3 } {
  const g = new Fig(yaw, undefined, k);
  const ice = 0.85;
  const M = (r: Ramp, own?: (h: Hit) => string | null, crust = 1, more = {}): number => g.sc.mat({ ramp: r, paint: iced(r, ice, 71, own, crust, 3.4 * k), ...more });
  const skin = M(SKIN, (h) => {
    const q = g.own(h);
    // (an old hide: cracked in plates, ringed down the trunk, slack in folds at the joints)
    if (h.prim.tag === 'trunk') return mod(q[2] * 0.75 - q[0] * 0.5, 4.2) < 1.0 ? shadeOf(SKIN, h.tone - 1) : null;
    if (h.prim.tag === 'leg' && mod(q[2] + Math.sin(q[0] * 0.5) * 1.2, 7.5) < 0.9) return shadeOf(SKIN, h.tone - 1);
    return crack([q[0], q[1], q[2] * 1.3], 8.5) < 0.5 ? shadeOf(SKIN, h.tone - 1) : null;
  }, 0.95, { crease: 0.4 });
  const ear = M(SKIN, (h) => { const q = g.own(h); return crack([q[0] * 0.5, q[1] * 0.5, q[2] * 1.2], 9) < 0.5 ? shadeOf(SKIN, h.tone - 1) : null; }, 1.05);
  const iron = M(IRON, (h) => { const q = g.own(h); return mod(q[0] + 1, 7) < 1.3 && mod(q[2], 7) < 1.3 ? shadeOf(IRON, h.tone + 1.4) : null; }, 0.75);
  const chain = M(IRON, undefined, 0.7, { crease: 0 });
  const tusk = M(TUSK, undefined, 0.6);
  const wood = M(BLACKWOOD, (h) => { const q = g.own(h); return mod(q[1] * 0.7 + q[0] * 0.7, 6.5) < 0.8 ? shadeOf(BLACKWOOD, h.tone - 1) : null; }, 1.05);
  const beam = M(WOOD, undefined, 1.05);
  const rope = M(ROPE, (h) => (mod(h.p[2] / k * 1.6 + h.p[0] / k, 2.4) < 0.8 ? shadeOf(ROPE, h.tone - 1) : null), 0.7);
  const hide = M(HIDE, undefined, 1.1);
  const clear = g.sc.mat({ ramp: ICE, crease: 0.1, paint: (h) => (h.n[2] > 0.75 ? shadeOf(LYING, h.tone) : null) });
  const burn = g.sc.mat({ ramp: FLAME, crease: 0, paint: () => FLAME[3] });
  const dark = g.sc.mat({ ramp: ['#0e0818', '#0e0818', '#1a1026', '#241630', '#301e3a'], crease: 0 });
  const drip = (at: V3, long: number, w = 1): void => { if (long > 1.5) g.cone(clear, 'drip', at, add(at, [0, 0, -long]), w, 0.15, 0.4); };
  const ellAt = (m: number, piece: string, c: V3, r: V3, blend: number, tag?: string, s = seg([0, 0, 0], 0, 0, 0)): void => g.ell(m, piece, c, r, blend, tag, s);

  // THE TRUNK OF IT: high shoulders, the back falling away behind, ribs, a belly slung low
  ellAt(skin, 'body', [-8, 0, 68], [42, 27, 28], 8);
  ellAt(skin, 'body', [24, 0, 74], [23, 26, 27], 9);
  ellAt(skin, 'body', [-42, 0, 66], [20, 24, 27], 9);
  ellAt(skin, 'body', [-6, 0, 52], [30, 22, 17], 8);
  for (let i = 0; i < 7; i++) ellAt(skin, 'spine', [26 - i * 12, 0, 99 - i * 1.4 - (i > 4 ? (i - 4) * 3.4 : 0)], [6, 3.4, 3.6], 3);
  g.rod(skin, 'tail', [[-60, 0, 76], [-68, 0, 62], [-70, 2, 44], [-67, 3, 32]], [4, 2.6, 1.8, 1.4], 2);
  g.rod(hide, 'tuft', [[-67, 3, 34], [-68, 3, 26], [-66, 4, 19]], [2.2, 3, 0.4], 1);
  // THE LEGS, columns with an elbow and a wrist in them; one fore foot planted out before it as the blow falls
  const feet: readonly (readonly [V3, V3, V3, V3, boolean])[] = [
    [[24, 17, 62], [24, 19, 42], [31, 20, 21], [32, 20, 5], true], [[24, -17, 62], [19, -19, 42], [22, -19, 21], [20, -19, 5], true],
    [[-42, 15, 60], [-34, 18, 38], [-46, 18, 19], [-43, 18, 5], false], [[-42, -15, 60], [-40, -17, 38], [-54, -17, 19], [-52, -17, 5], false],
  ];
  feet.forEach(([a, b, c, d, fore], i) => {
    const m = 'leg' + i;
    g.cone(skin, m, a, b, fore ? 14 : 16.5, fore ? 10.6 : 11, 6, 'leg');
    g.cone(skin, m, b, c, fore ? 10.6 : 11, 8.4, 4, 'leg');
    g.cone(skin, m, c, d, 8.4, 9.6, 3, 'leg');
    g.ell(skin, m, [d[0] + 1.5, d[1], 3.4], [11.6, 10.8, 4.4], 2, 'leg');
    for (let n = -2; n <= 2; n++) g.ell(tusk, 'nail' + i, [d[0] + 1.5 + Math.cos(n * 0.45) * 11, d[1] + Math.sin(n * 0.45) * 10.4, 3.2], [2.0, 2.4, 2.8], 0.2);
    // (an iron cuff, its broken chain)
    if (i !== 1) { for (let n = 0; n < 14; n++) { const t = (n / 14) * TAU; g.box(iron, 'cuff' + i, [lerp3(c, d, 0.35)[0] + Math.cos(t) * 9.7, d[1] + Math.sin(t) * 9.7, 15], [2.3, 2.3, 3.4], 0.8, 0.4); } }
    for (let n = 0; n < 4; n++) drip([b[0] + (hash(n, i, 2) - 0.5) * 16, b[1] + (b[1] > 0 ? 8 : -8), 36 - n * 2], 6 + hash(n, i, 3) * 10, 1.4);
  });
  // THE HEAD, driven down into the blow
  const H = seg([44, 0, 86], 9, 0, 0);
  g.cone(skin, 'body', [26, 0, 82], [54, 0, 88], 24, 18, 8, undefined, H);
  g.ell(skin, 'head', [62, 0, 91], [17, 16.5, 21], 6, undefined, H);
  for (const s of [1, -1]) {
    g.ell(skin, 'head', [59, s * 7, 106], [11, 8.4, 9], 4, undefined, H);
    g.ell(skin, 'head', [68, s * 11, 82], [10, 7, 11], 4, undefined, H);
    g.ell(skin, 'browr' + s, [74, s * 12.2, 95.5], [5.2, 3.2, 2.6], 1.5, undefined, H);
    g.ell(dark, 'sock' + s, [74.2, s * 13.2, 91.6], [4.8, 2.6, 3.5], 0.1, undefined, H);
    g.ell(burn, 'eye' + s, [75.4, s * 14.2, 91.5], [3.3, 1.9, 2.0], 0.05, undefined, H);
    // THE EARS: great torn sheets, half lifted, ice along their hems
    const root: V3[] = [[52, s * 15, 106], [50, s * 17, 94], [51, s * 16, 80], [54, s * 14, 71]];
    const mid: V3[] = [[40, s * 33, 111], [37, s * 37, 95], [40, s * 34, 77], [47, s * 26, 63]];
    const out: V3[] = [[32, s * 44, 104], [25, s * 51, 88], [31, s * 46, 66], [42, s * 34, 50]];
    for (let i = 0; i < 3; i++) for (const [A, B] of [[root, mid], [mid, out]] as const) {
      if (B === out && i === 1 && s > 0) { // (a bite long gone out of it)
        g.tri(ear, 'ear' + s, A[i], B[i], lerp3(A[i], A[i + 1], 0.45), 1.5, 1.2, undefined, H);
        g.tri(ear, 'ear' + s, A[i + 1], B[i + 1], lerp3(A[i], A[i + 1], 0.6), 1.5, 1.2, undefined, H);
        continue;
      }
      g.tri(ear, 'ear' + s, A[i], B[i], B[i + 1], 1.7, 1.2, undefined, H);
      g.tri(ear, 'ear' + s, A[i], B[i + 1], A[i + 1], 1.7, 1.2, undefined, H);
    }
    for (let i = 0; i < 7; i++) drip(H.to(lerp3(out[1 + (i % 2)], out[2 + (i % 2)], hash(i, 1, 9))), 5 + hash(i, s, 4) * 13, 1.3);
  }
  // (iron over its brow, riveted, split down the middle by an old blow)
  g.box(iron, 'brow', [77.4, 0.2, 100], [1.9, 9.5, 12.5], 1.6, 0.4, undefined, H);
  g.box(iron, 'brow', [71, 0, 113.4], [7, 8.4, 2.0], 1.6, 1, undefined, H);
  g.cone(iron, 'horn', H.to([79, 0, 109]), H.to([92, 0, 121]), 3.2, 0.5, 0.6);
  // TUSKS: the far one whole, a great hook; the near one snapped short and bound with iron and rope
  g.rod(tusk, 'tuskR', ([[74, -10, 77], [90, -16, 64], [108, -22, 61], [124, -24, 70], [131, -23, 86]] as V3[]).map((p) => H.to(p)), [5, 4.7, 4.0, 2.7, 0.5], 1);
  const tb = ([[71, 11, 81], [76, 15.5, 78], [80, 19, 76]] as V3[]).map((p) => H.to(p));
  g.rod(tusk, 'tuskL', tb, [5.2, 5, 4.6], 1);
  for (let i = 0; i < 4; i++) g.cone(tusk, 'snap' + i, add(tb[2], [0, (i - 1.5) * 2, (i % 2) * 3 - 1.5]), add(tb[2], [4 + hash(i, 1, 6) * 7, (i - 1.5) * 2.4, (i % 2) * 4 - 2]), 2.2, 0.3, 0.6);
  for (const [t, m] of [[0.2, iron], [0.55, rope], [0.7, rope], [0.92, iron]] as const) { const p = lerp3(tb[1], tb[2], t), w = norm(sub(tb[2], tb[1])); g.cone(m, 'bind' + t, add(p, mul(w, -1.5)), add(p, mul(w, 1.5)), 6.1, 6.1, 0.2); }

  // THE DRUM, hung before its breast: a great barrel of staves, hooped; its skin looks out and up
  const dc: V3 = [61, 0, 41];
  const ax = norm([1, 0, 0.42]);
  const y: V3 = [0, 1, 0];
  const z = norm(cross(ax, y));
  const R = 27;
  const at = (u: number, a: number, r: number): V3 => add(add(dc, mul(ax, u)), add(mul(y, Math.cos(a) * r), mul(z, Math.sin(a) * r)));
  const stave = M(BLACKWOOD, (h) => { const q = sub(g.own(h), dc); const a = Math.atan2(dot3(q, z), dot3(q, y)); return mod(a * 5.7, 1) < 0.13 ? BLACKWOOD[0] : null; }, 0.8);
  const N = 26;
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; g.cone(stave, 'drum', at(-13, a, R - 4.5), at(11, a, R - 2.5), 4, 4, 0.8); }
  for (const u of [-12, 11.5]) for (let i = 0; i < N; i++) g.cone(iron, 'hoop' + u, at(u, (i / N) * TAU, u > 0 ? R + 1 : R - 1), at(u, ((i + 1) / N) * TAU, u > 0 ? R + 1 : R - 1), 2.7, 2.7, 0.4);
  // (its skin, patched and stained, driven in where the blow landed)
  const head = g.sc.mat({ ramp: DRUM, crease: 0.1, paint: (h) => {
    const q = sub(g.own(h), dc), a = dot3(q, y), b = dot3(q, z), r = Math.hypot(a, b);
    const n = hash(Math.floor(a / 5), Math.floor(b / 5), 8);
    const far = Math.hypot(a + 8, b), fold = mod(Math.atan2(b, a + 8) * 2.4, 1);
    if (beat > 0 && far > 9 && far < 24 && fold < 0.16) return shadeOf(DRUM, h.tone - 1.3);
    if (r < 13 + n * 2 && r > 10.5 + n * 2) return shadeOf(DRUM, h.tone - 1.2);
    return Math.abs(a - 9 - Math.sin(b * 0.5)) < 0.7 && b > -4 ? DRUM[0] : r > 22 ? shadeOf(DRUM, h.tone - 1) : n > 0.86 ? shadeOf(DRUM, h.tone - 0.8) : null;
  } });
  // (IT GIVES UNDER THE BLOW: driven in to a hollow where the shoe went into it, its folds run from there to the rim)
  const HOLLOW: V3 = add(add(dc, mul(ax, 15)), mul(y, -8));
  g.ellOn(head, 'skin', add(dc, mul(ax, 8.2)), mul(y, R - 0.6), mul(z, R - 0.6), mul(ax, 6.6), 0.3);
  if (beat > 0) { const V = (q: V3): V3 => mul(add(add(mul(g.F, q[0]), mul(g.L, q[1])), [0, 0, q[2]]), k); g.sc.ell(head, 'skin', g.W(HOLLOW), [V(mul(y, 17)), V(mul(z, 17)), V(mul(ax, 1 + 5 * beat))], 2 * k, { carve: true }); }
  for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU, b = ((i + 0.5) / 13) * TAU; g.rod(rope, 'lace', [at(12, a, R + 3), at(-11, b, R + 1.5), at(12, ((i + 1) / 13) * TAU, R + 3)], [0.9, 0.9, 0.9], 0.1); }
  // (the chains it hangs by, over the shoulders)
  for (const s of [1, -1]) {
    const a = at(-6, s > 0 ? -0.75 : Math.PI + 0.75, R + 2), b: V3 = [20, s * 25, 92];
    for (let i = 0; i < 11; i++) { const p = lerp3(a, b, i / 11), q = lerp3(a, b, (i + 0.8) / 11); g.cone(chain, 'chain' + s + (i % 2), add(p, [0, s * 2.5, -Math.sin((i / 11) * Math.PI) * 4]), add(q, [0, s * 2.5, -Math.sin((i / 11) * Math.PI) * 4]), i % 2 ? 2.0 : 2.7, i % 2 ? 2.0 : 2.7, 0.1); }
  }
  for (let i = 0; i < 9; i++) drip(at(-10 + i * 2.4, Math.PI / 2 + (i % 2 ? 0.3 : -0.3) * (z[2] > 0 ? -1 : 1) + (z[2] > 0 ? Math.PI : 0), R + 1), 5 + hash(i, 2, 5) * 11, 1.4);

  // THE TRUNK, thrown up and out and brought down like a flail: its end, shod in iron, on the skin
  const hit = add(add(dc, mul(ax, 15 - beat * 4.5)), mul(y, -8));
  const root = H.to([79, 0, 85]);
  const P: V3[] = [];
  const c1 = add(root, [32, -2, 58]), c2 = add(hit, [66, -4, 58]);
  for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t; P.push(add(add(mul(root, u * u * u), mul(c1, 3 * u * u * t)), add(mul(c2, 3 * u * t * t), mul(add(hit, mul(ax, 10)), t * t * t)))); }
  g.cone(skin, 'head', H.to([70, 0, 84]), P[1], 11.5, 9.8, 4, 'trunk');
  g.rod(skin, 'trunk', P, P.map((_, i) => 10 - i * 0.36), 2.4, 'trunk');
  const last = norm(sub(hit, P[13]));
  g.cone(iron, 'shoe', add(hit, mul(last, -12)), add(hit, mul(last, -1)), 6.6, 8.2, 0.6);
  g.ell(iron, 'shoe', add(hit, mul(last, 0)), [6.6, 9, 9], 1.5);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const o = add(mul(y, Math.cos(a)), mul(norm(cross(last, y)), Math.sin(a))); g.cone(iron, 'stud' + i, add(add(hit, mul(last, -5)), mul(o, 7)), add(add(hit, mul(last, -5)), mul(o, 11.5)), 1.9, 0.6, 0.2); }
  for (const i of [4, 7, 10]) g.cone(iron, 'tring' + i, lerp3(P[i], P[i + 1], 0.15), lerp3(P[i], P[i + 1], 0.75), 10.4 - i * 0.36, 10.2 - i * 0.36, 0.2);

  // ICE AND IRON on its flanks: plates of armour, and slabs of ice grown over them
  for (const s of [1, -1]) {
    for (const [f, u, w, h] of [[24, 80, 11, 10], [2, 78, 10, 12], [-20, 76, 10, 11], [-42, 74, 9, 10], [13, 60, 9, 8], [-9, 58, 9, 8]] as const) {
      const out = 26 - Math.abs(f + 4) * 0.05 - Math.max(0, 66 - u) * 0.25;
      g.boxOn(iron, 'plate' + f + s, [f, s * out, u], [w, 0, 1.4], [0, s * 1.8, 0.8], [-1, s * -(u > 70 ? 2.6 : -2), h], 1.2, 0.4);
    }
    for (const [f, u, r] of [[-31, 84, 13], [9, 90, 12], [-10, 68, 9], [34, 70, 9]] as const) {
      const n = norm([0, s, 0.45]);
      // (grown on it in lumps, each run into the next, broken at its edge)
      for (let i = 0; i < 9; i++) { const a = hash(f, i, 31) * TAU, q = r * Math.sqrt(hash(f, i, 32)) * 0.9; g.ellOn(clear, 'slab' + f + s, add([f + Math.cos(a) * q, s * 24.5, u + Math.sin(a) * q * 0.7], mul(n, 1.5)), [r * (0.3 + hash(i, f, 33) * 0.25), 0, (hash(i, f, 34) - 0.5) * 5], mul(n, 2.4 + hash(i, f, 35) * 1.6), [1, -s * r * 0.12, r * 0.3], 1.6); }
      for (let i = 0; i < 3; i++) drip([f - r * 0.6 + i * r * 0.55, s * 28, u - r * 0.6], 7 + hash(f, i, 5) * 13, 1.7);
    }
  }
  for (let i = 0; i < 12; i++) drip([-38 + i * 5.4, (i % 3) * 9 - 8, 39], 6 + hash(i, 1, 7) * 15, 1.9);

  // THE TOWER: black timber, leaning, its top smashed; hides hung in it; nobody has stood in it for a long time
  const T = seg([-10, 0, 96], -4, 5, 0);
  const post = (a: V3, b: V3, r: number, m = wood): void => g.cone(m, 'post', T.to(a), T.to(b), r, r * 0.88, 0.3);
  g.box(hide, 'pad', [-10, 0, 97], [27, 21, 3], 2.4, 0.6, undefined, T);
  g.box(wood, 'floor', [-10, 0, 102], [24, 19, 2.2], 0.8, 0.4, undefined, T);
  const tops = [[14, 19, 146], [14, -19, 138], [-34, 19, 128], [-34, -19, 143]] as const;
  for (const [f, l, u] of tops) { post([f, l * 0.95, 100], [f * 0.9 - 1, l * 0.82, u], 2.9, beam); g.cone(beam, 'post', T.to([f * 0.9 - 1, l * 0.82, u - 1]), T.to([f * 0.9 + 1.5, l * 0.82, u + 5]), 2.2, 0.3, 0.4); }
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { if (s > 0 && i === 3) continue; const top = 119 + hash(i, s, 12) * 8 - (i === 2 && s > 0 ? 6 : 0); g.box(wood, 'wall' + s, [-30 + i * 8, s * 17.6, (102 + top) / 2], [3.7, 1.5, (top - 102) / 2], 0.6, 0.2, undefined, T); }
  for (let i = 0; i < 5; i++) { const top = 118 + hash(i, 4, 12) * 7; g.box(wood, 'front', [13.2, -15 + i * 7.5, (102 + top) / 2], [1.5, 3.4, (top - 102) / 2], 0.6, 0.2, undefined, T); }
  for (const s of [1, -1]) { post([-34, s * 18.4, 113], [15, s * 18.4, 114], 1.8, iron); }
  post([14.6, -18, 113], [14.6, 18, 114], 1.8, iron);
  post([13, 16, 136], [-32, 16, 127], 2.0, beam); post([12, -16, 134], [-32, -16, 139], 2.0, beam); post([12, -17, 134], [12, 17, 137], 2.0, beam);
  // (half a roof of hides, the rest torn away)
  g.tri(hide, 'roof', [13, 16, 138], [13, -17, 136], [-14, 2, 148], 1.1, 0.4, undefined, T);
  g.tri(hide, 'roof', [13, -17, 136], [-32, -17, 141], [-14, 2, 148], 1.1, 0.4, undefined, T);
  for (let i = 0; i < 8; i++) drip(T.to([13 - i * 0.4, 15 - i * 4.4, 136]), 4 + hash(i, 1, 13) * 9, 1.1);
  for (const s of [1, -1]) for (const f of [6, -28]) g.rod(rope, 'girth' + f, [T.to([f, s * 19, 102]), [f, s * 27, 80], [f, s * 22.4, 52], [f, 0, 34.4]], [1.5, 1.5, 1.5, 1.5], 0.3);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
  return { d, g, mouth: hit, tip: hit, drum: hit };
}
