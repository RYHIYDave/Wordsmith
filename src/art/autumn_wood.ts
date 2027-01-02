// THE HOLLOW WOOD IN AUTUMN: floor 9 made anew (behind `--autumnwood=1`, off). An old wood late in the year: red and gold leaves on the ground, thick
// old trees, hollow trunks lying around. The same map as the pinewood's (pinewood_anew.ts lays it), another dress: its own colours, its own ground,
// its own light, its own trees. Baked by tools/godot_solid.ts (`autumn`), drawn by godot/scripts/autumn_wood.gd.
//   THE GROUND is dark earth and moss; the leaves lie over it in DRIFTS (`leaves`): thick against roots, trunks and banks, on the side away from the wind,
//     thin on the way. A drift is one calm colour; its edge is made of leaves; a leaf by itself is rare.
//   THE TREES stand at the place's edge, a tile and more thick, their crowns over the wood behind them, never over open ground. Behind them the wood goes on,
//     row by row darker and cooler.
//   THE LIGHT is low, from the upper left: long shades of trunks over the leaves; under the crowns a cool shade with a few round coins of sun in it.
import * as A from './solid/world';
import { isFloor } from './solid/world';
import type { Layout, RGB, Skin } from './solid/world';
import { capsule, h2, noise } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';
import * as P from './pinewood_anew';
import { BARK, EARTH, FERN, FIRE, HEART, HIDE, MOSS, PALE, RIVER, RUN, RUND, STONE, WOOD, ab, allowed, far, fr, hy, mn, mx, put } from './pinewood_anew';
import type { Land9, Put } from './pinewood_anew';
import { basket, gateLeaf, keg, round, stakes, strongbox, turned } from './pinewood_things';

const { S } = A;
/** What the low light goes through: the thin crowns, and the wood behind the first row (else that row stood black in its shade). */
const glassy = (f: F3, m: Put['m'], box: number[], stand: boolean, d: number, v: F3): void => { A.add({ f, m, box, stand, d, v, clear: true }); };
/** (only for a look at one spot: what stands further off than a screen is left out) */
export const LOOKING: { at: number[] | null } = { at: null };
const away = (x: number, y: number): boolean => { const a = LOOKING.at; return !!a && (ab(x - y - a[0] + a[1]) > 27 || ab(x + y - a[0] - a[1]) > 34); };
/** The stuffs that are new here, on the numbers of what this wood has not (needles, dead grass, the cult's cloth, the camp's light). */
export const GREEN = 0, GOLD = 1, RUST = 2, REDC = 4, GOLDC = 5, FARC = 6, BARKF = 8, CAP = 17, WINE = 22, WINEC = 25, FARG = 26, FARW = 27;
const hex = (s: string): RGB[] => s.split(' ').map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB);
/** Nine tones a stuff, dark to light: the shade is blue and green, the light warm. On the open ground the sun falls on tone 6. */
const RAMPS: RGB[][] = [
  /* 0 thin grass, moss */ hex('141c2c 1c2836 283842 34484a 425a50 526c56 64805c 7c946a a8b08a'),
  /* 1 gold leaves */ hex('241c30 362838 4c363e 624642 785640 8e683e a67c40 c0964a e2c07c'),
  /* 2 rust: brown leaves, last year's */ hex('1e1628 2e2030 422c36 56383a 68443a 7a523c 8e6440 a87e4a cca86c'),
  /* 3 earth */ hex('181426 241c32 32283c 423444 52424a 625050 74605a 8e766a b0988a'),
  /* 4 red crown */ hex('180e2a 281234 3e163c 581c40 742440 902e40 aa3e40 c05546 dc865c'),
  /* 5 gold crown */ hex('1e1a30 30283a 48393e 644e3e 80623a 9c7838 b48c3e c8a04a deba6a'),
  /* 6 the crowns far in */ hex('101a30 16243c 1e3248 284252 34525c 426264 54746a 6c866e 8e9e76'),
  /* 7 bark */ hex('18121f 241a2e 382636 503640 6a4a48 865e50 a4785e c49874 e4c096'),
  /* 8 bark, far in */ hex('121830 1a223c 243048 304054 3e505e 4e6068 647672 80907e a2ac90'),
  /* 9 wood */ hex('1c182c 2a2238 3a2e40 4e3e48 64504e 7a6256 947860 b29472 d6bc94'),
  /* 10 stone */ hex('1a1c2e 26283c 363a4c 4a4e5c 60646c 787c7c 94968c b0b09c d2ceb4'),
  /* 11 moss */ hex('141c2a 1c2a32 26383a 324a42 405c48 506e4c 648252 829862 b0b484'),
  /* 12 bracken gone bronze */ hex('1c1828 2c2430 42343a 5a463c 745a3c 90723e ac8c46 c8a85a e4cc88'),
  /* 13, 14 running water by its beat, in the sun and in the shade: deep green blue, the low sun in it as gold */
  hex('2c5a66 285460 244e5a 214856 24505e 2c5c68 3a6e76 b4b48c 5c8888'),
  hex('1f4256 1c3e52 1a3a4d 183648 1b3c50 22485a 2c5868 5c8084 38666e'),
  /* 15 bone */ hex('2a263e 3e3850 585062 746a72 908680 aca28e c8be a0 e0d8bc f6f0dc'.replace('c8be a0', 'c8bea0')),
  /* 16 hide */ hex('24182a 362434 4c323a 66443e 825842 9e704c ba8c5e d4ac7c ecd0a8'),
  /* 17 the caps of mushrooms */ hex('241624 3a2030 562e38 74403e 945640 b07048 ca8e58 e0b078 f4d6a8'),
  /* 18 iron */ hex('141428 1e1e36 2a2b46 3a3a58 4e4e6a 66667c 868692 b0b0b0 e0ded4'),
  /* 19 fire */ hex('602828 8e3e28 be5c2a e28032 f8a446 ffc466 ffde92 fff0c0 fffce8'),
  /* 20 brass */ hex('2c1e28 422e2e 5e4232 7c5a34 9c763a ba9244 d4b058 ecd07c fceeb4'),
  /* 21 pale: caps' stalks, shelf fungus */ hex('302a3c 48404e 645a60 82766e a09280 bcac92 d4c4a6 e8dabc faf2da'),
  /* 22 wine leaves */ hex('1c1026 2a1430 3a1836 4c1c3a 5e223c 70293e 84343f 9c4644 c47460'),
  /* 23 berry */ hex('14142e 1c1c3e 262650 323462 42464e 565c88 70789c 949cb6 c4cad4'),
  /* 24 a hollow trunk's inside */ hex('0c0a18 100d20 16122a 1e1832 28203a 362c40 4a3c48 645254 887266'),
  /* 25 wine crown */ hex('160c28 240e34 38123c 501840 6a2042 862c44 a03e44 bc5e4c dc8e68'),
  /* 26, 27 the crowns far in that have turned: dull bronze, dull wine, both gone cool */
  hex('181a30 222639 323644 464748 5b584b 726a4c 8a7c50 a4925c c2b07c'),
  hex('1a1230 27183c 382144 4a2b49 5f364b 76434d 8e5452 a86c5e c48e78'),
];
const STEADY = [FIRE, RUND, FARC, FARG, FARW, BARKF, BARK, WOOD, REDC, GOLDC, WINEC, HEART, PALE, CAP];
const mixed = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((q) => Math.round(mx(0, mn(255, a[q] + (b[q] - a[q]) * k)))) as RGB;
/** Under the crowns: what was lit falls back into a cool shade, each stuff still its own. */
const roofed = (m: number, t: number): RGB => {
  const R = RAMPS[m];
  if (STEADY.includes(m)) return R[t];
  if (m === RUN) return RAMPS[RUND][t];
  const u = t <= 3 ? t * 0.95 : 2.85 + (t - 3) * 0.46, i = Math.floor(u), c = mixed(R[i], R[mn(8, i + 1)], u - i);
  const o = [c[0] * 0.8, c[1] * 0.98 + 4, mn(255, c[2] * 1.06 + 10)].map(Math.round) as RGB;
  // (the wine leaves' shade is brown and cool, not violet)
  return m === WINE ? mixed(o, [52, 50, 62], 0.34) : m === MOSS || m === GREEN ? [Math.round(c[0] * 0.82), Math.round(c[1] * 0.92), Math.round(c[2] * 0.96 + 6)] : o;
};
export const hours = (): Record<string, RGB[]> => Object.fromEntries(['roofed', 'nightly', 'evening'].map((k) => { const o: RGB[] = [[0, 0, 0]]; RAMPS.forEach((_, m) => { for (let t = 0; t < 9; t++) o[A.rowOf(m) + t] = k === 'roofed' ? roofed(m, t) : RAMPS[m][t]; }); return [k, o]; }));

/** THE LIGHT: low, from the upper left. (autumn_wood.gd has the same.) */
/** (its bank is no ruled line) */
const shore = (s: number, side: number): number => RIVER + 0.2 * (noise(s * 0.7, side > 0 ? 3 : 9, 97) - 0.5) + 0.08 * (noise(s * 2.6, side > 0 ? 5 : 2, 98) - 0.5);
export const SUN: [number, number] = [1.18, -0.62];
const smooth = (a: number, b: number, v: number): number => { const t = mn(1, mx(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// --- the leaves ---
/** What the leaves lie against: where, how far they reach round it, how thick, and of which colour they are (0 wine, 1 gold; NaN as the ground there has them). */
let heaps: number[][] = [], hcells: number[][][] = [];
/** HOW FAR IN THE OPEN a place is: tiles to the nearest shut ground that is not the river (soft between the tiles); on shut ground 0. */
let OPEN = new Float32Array(0);
const DEEPEST = 9;
function opened(): void {
  const { W, H } = A, shut = (i: number, j: number): boolean => i < 0 || j < 0 || i >= W || j >= H || (!isFloor(i, j) && P.riverNear(i + 0.5, j + 0.5)[0] > 1.5);
  OPEN = new Float32Array(W * H);
  // (only what has at least three more like it beside it is the wood's edge: a boulder or a stump out in the open is none)
  const edge = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (shut(i, j)) { let n = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (shut(i + a, j + b)) n++; if (n > 9) edge[j * W + i] = 1; }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (edge[j * W + i]) continue;
    let d = DEEPEST;
    for (let b = -DEEPEST; b <= DEEPEST; b++) for (let a = -DEEPEST; a <= DEEPEST; a++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < W && q < H && edge[q * W + p]) { const e = hy(a, b); if (e < d) d = e; } }
    OPEN[j * W + i] = d;
  }
}
const openAt = (x: number, y: number): number => {
  const a = mn(A.W - 1.001, mx(0, x - 0.5)), b = mn(A.H - 1.001, mx(0, y - 0.5)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, q = (p: number, r: number): number => OPEN[r * A.W + p];
  return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
};
const heap = (x: number, y: number, r: number, k: number, c = NaN): void => { heaps.push([x, y, r, k, c]); };
/** Wine or gold: which trees' leaves lie here (over 0.5 the gold ones'). */
const hue = (x: number, y: number): number => noise(x * 0.17 + 40.3, y * 0.17 + 0.6, 104) * 0.8 + 0.12;
/** Where the wind has blown them to: to the lower right. */
const LEE = 0.35;
function sorted(): void {
  hcells = [];
  for (const q of heaps) for (let j = Math.floor(q[1] - q[2] - 1); j <= q[1] + q[2] + 1; j++) for (let i = Math.floor(q[0] - q[2] - 1); i <= q[0] + q[2] + 1; i++) if (i >= 0 && j >= 0 && i < A.W) (hcells[j * A.W + i] ??= []).push(q);
}
const L = { h: 0, c: 0, o: 0 };
const n4 = (x: number, y: number): number => noise(x * 1.1 + 2, y * 1.1, 107);
/** How thick the leaves lie at a place (over 0.5 they cover the ground), and their colour. */
function leaves(x: number, y: number): void {
  // WHERE ONE FIGHTS IT IS CALM: out in the open the drifts are old gold, large and few; the wine red ones lie at the wood's edge, by its roots, and here and there
  // along a bank. `o`: 0 at the edge to 1 well out in the open.
  const n2 = noise(x * 0.4, y * 0.4 + 9, 102), n3 = noise(x * 1.2, y * 1.2, 103), far1 = openAt(x, y), f = far(x, y), o = smooth(1.6, 4.6, far1 + (n2 - 0.5) * 2.6);
  const n1 = noise(x * 0.15 + 5, y * 0.15, 101) * (1 - o) + noise(x * 0.125 + 7.3, y * 0.125 + 2, 105) * o;
  let h = n1 * 0.74 + n2 * (0.3 - 0.14 * o) + 0.135 * o + (n3 - 0.5) * 0.09 + 0.02, w = 0;
  let c = hue(x, y) + (n2 - 0.5) * 0.2;
  // (the trees' own leaves, thick under them: a band that winds, two to four tiles deep)
  h += 0.34 * (1 - smooth(0.6, 3.4, far1 + (n2 - 0.5) * 2.0));
  // (thin where one walks; none in the water, a rim of them along its banks)
  h -= 0.12 * (1 - smooth(0.5, 2.6, P.wayNear(x, y) + (n2 - 0.5) * 1.2));
  const r = P.riverNear(x, y)[0] - RIVER, bank = smooth(0.1, 0.55, r) * (1 - smooth(0.8, 1.7, r));
  if (r < 1.7) h += 0.2 * bank - 0.35 * (1 - smooth(0, 0.3, r));
  // (the wood's own edge: thick)
  if (f > 0) h += mn(0.3, f * 0.16);
  for (const q of hcells[Math.floor(y) * A.W + Math.floor(x)] ?? []) {
    const a = x - q[0], b = y - q[1], l = (a - b * 0.4) * 0.93, d = hy(a, b) / (q[2] * (1 + LEE * (l > 0 ? 1 : -0.4) * mn(1, ab(l)))) + (n3 - 0.5) * 0.34;
    if (d < 1) { const k = q[3] * (1 - d * d); h += k; if (!Number.isNaN(q[4])) { const e = mn(1, (1 - d) * 1.6); w = mx(w, e); c = c * (1 - e * 0.7) + (q[4] ? 0.8 : 0.2) * e * 0.7; } }
  }
  // (out in the open every drift is gold)
  L.h = h; L.c = c + (1 - c) * mx(0, o * 1.2 - 0.9 * bank * (hue(x + 31, y) < 0.5 ? 1 : 0)); L.o = o;
}
/** A leaf's shape on the ground: how far a dot (u, v), from its middle, is inside it, in dots; `t` which way it lies. */
const leaf = (u: number, v: number, t: number, r: number): boolean => { const c = Math.cos(t), s = Math.sin(t), a = u * c + v * 1.8 * s, b = -u * s + v * 1.8 * c, q = 1 - (a / r) ** 2; return q > 0 && ab(b) < r * 0.62 * Math.sqrt(q) * (a > 0 ? 1.0 - 0.5 * (a / r) : 1); };

/** The river, running by its colours alone (pinewood_anew.ts `running`), calmer: broad slow bands; here and there a leaf rides on it. */
function running(d: number, w: number, s: number, px: number, py: number, edge: number): void {
  const sun = A.sees(px, py, 0, 0, 0, 1), band = Math.floor(w / 0.17 + 40 + 0.9 * Math.sin(s * 0.7) + 0.4 * Math.sin(s * 1.9 + 1)), own = h2(band, 3, 91), slow = noise(s * 0.3, band * 3.1, 92) * 0.12;
  // (leaves caught along its sides)
  const g = noise(px * 1.6, py * 1.6, 93);
  if (d > edge - 0.2 * g * g - 0.02) { S.m = noise(px * 0.9, py * 0.9, 94) > 0.5 ? GOLD : WINE; S.v = -1.6 + (noise(px * 7, py * 7, 95) > 0.5 ? 0.9 : 0); return; }
  S.m = sun ? RUN : RUND;
  S.glow = Math.floor(fr(own * 0.16 + slow + 1.3 * noise(s * 0.45, w * 1.8, 96) + (s - 0.6 * ab(w)) / 3.4) * 9);
}
/** A few blades of grass from one root, where moss is; few. */
function tuft(X: number, Y: number, moss: number): void {
  const cx = Math.floor(X / 26), cy = Math.floor(Y / 17);
  // (in families, never one beside the next all over)
  if (moss < 0.44 || h2(cx, cy, 35) < (noise(cx * 0.34 + 3, cy * 0.5, 38) > 0.6 ? 0.5 : 0.95)) return;
  const u = X - cx * 26 - 8 - 9 * h2(cx, cy, 36), v = Y - cy * 17 - 13;
  for (let b = 0; b < 5; b++) { const e = u - (b - 2) * 2 - (b - 2) * -v * 0.36, tall = 5 + 5 * h2(cx + b, cy, 37); if (v <= 0 && v > -tall && ab(e) < 1.0) { S.m = MOSS; S.v = b < 2 ? 0.9 : b === 2 ? 0.2 : -1.0; return; } }
  if (v > -2 && v < 2 && u > -2 && u < 9) S.v -= 0.9;
}
function floorSkin(px: number, py: number, i: number, j: number): void {
  const R = P.riverNear(px, py), f = far(px, py);
  const edge = shore(R[2], R[1]);
  if (R[0] < edge) { running(R[0], R[1], R[2], px, py, edge); return; }
  const n1 = noise(px * 0.24, py * 0.24, 25), n2 = noise(px * 0.7, py * 0.7, 26), n3 = noise(px * 2.3, py * 2.3, 27);
  const e = R[0] - edge;
  if (e < 0.05 + n3 * 0.2) { const c = Math.floor(R[2] / 0.42), st = h2(c, R[1] > 0 ? 1 : 2, 24); S.m = st > 0.52 ? STONE : EARTH; S.v = (st > 0.52 ? -0.6 : -1.7) - (fr(R[2] / 0.42) < 0.14 ? 0.9 : 0); return; }
  // (a dot's own place on the screen's grid, in steps of a leaf)
  const X = (px - py) * 32, Y = (px + py) * 16, deep = mn(1.5, mx(0, f - 1.5) * 0.3);
  // EVERYTHING A DRIFT DOES IT DOES LEAF BY LEAF: the topmost leaf over a dot is asked, at its own middle, whether it lies there, of which colour and in which light
  // it is. So a drift's edge, and each step of light in it, is made of leaves, and inside a step it is calm.
  leaves(px, py);
  const h0 = L.h;
  if (h0 > 0.4) {
    const cx = Math.floor(X / 8), cy = Math.floor(Y / 5.5);
    let near = 9, u = X, v = Y, mark = 0.5, turn = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const p = cx + a, q = cy + b, o = h2(p, q, 43), u1 = (p + 0.15 + 0.7 * h2(p, q, 41)) * 8, v1 = (q + 0.15 + 0.7 * h2(p, q, 42)) * 5.5;
      if (o < near && leaf(X - u1, Y - v1, h2(p, q, 44) * 6.28, 6.4)) (near = o), (u = u1), (v = v1), (mark = h2(p, q, 46)), (turn = h2(p, q, 49));
    }
    const ax = (u / 32 + v / 16) / 2, ay = (v / 16 - u / 32) / 2;
    leaves(ax, ay);
    const lh = L.h, lc = L.c, calm = L.o;
    if (lh > 0.5 - (turn > 0.95 ? 0.06 : 0)) {
      // (its own swell: lit where it rises to the light, darker where it falls away; one that lies alone or on the edge is the brighter for it)
      leaves(ax - 0.2, ay + 0.12);
      const up = (lh - L.h) * 5.0, m3 = noise(ax * 1.1, ay * 1.1 + 4, 48), big = noise(ax * 0.5 + 3, ay * 0.5, 47) * 0.8 + m3 * 0.2;
      S.m = (lc + (turn - 0.5) * 0.1 > 0.5) !== (turn > 0.975 && ab(lc - 0.5) < 0.2) ? GOLD : WINE;
      S.v = (big > 0.6 ? 0.25 : big > 0.38 - 0.06 * calm ? -0.55 : -1.35) + mx(-1.0, mn(0.8, up)) * (1 - 0.3 * calm) - 0.2 * calm - deep - (S.m === WINE ? 0.55 : 0.12); // (deep enough that a pale wolf, a red mark and he himself stand out from it)
      // (among the gold, in large calm shapes, last year's brown ones; a few of each lie over the other's edge)
      if (S.m === GOLD) { const old = noise(ax * 0.3 + 17, ay * 0.3 + 3, 106) * 0.8 + n4(ax, ay) * 0.2 + (turn - 0.5) * 0.07; if (old > 0.56) { S.m = RUST; S.v += 0.1; } }
      // (in groups here and there a leaf one can name: a tone from the rest)
      if (mark > (m3 > 0.54 + 0.16 * calm ? 0.74 : 0.955)) S.v += 0.95; else if (mark < (m3 < 0.44 - 0.16 * calm ? 0.22 : 0.03)) S.v -= 0.9;
      return;
    }
  }
  // WHERE NONE LIE: dark earth, and moss in large soft shapes over it; a drift throws its own small shade on what lies right of it
  leaves(px - 0.09, py + 0.03);
  const lee = L.h > 0.52 ? -1.1 : 0, moss = n1 * 0.7 + n2 * 0.3 + (n3 - 0.5) * 0.1 - (P.wayNear(px, py) < 0.9 + n2 * 0.6 ? 0.22 : 0) - 0.035 * L.o;
  const big = noise(px * 0.8 + 11, py * 0.8, 34) + (n3 - 0.5) * 0.14;
  if (moss > 0.5) { S.m = moss > 0.62 ? MOSS : GREEN; S.v = (big > 0.6 ? -0.25 : big > 0.36 ? -0.8 : -1.35) - (moss > 0.62 ? 0.8 : 0.25) - deep + lee; }
  else { S.m = EARTH; S.v = (big > 0.6 ? -0.35 : big > 0.36 ? -0.8 : -1.35) - deep + lee + (moss > 0.475 ? -0.6 : 0); }
  { const cx = Math.floor(X / 34), cy = Math.floor(Y / 22), u = X - cx * 34 - 8 - 18 * h2(cx, cy, 72), v = Y - cy * 22 - 6 - 10 * h2(cx, cy, 73), k = 3 + 3 * h2(cx, cy, 74); if (moss < 0.49 && h2(cx, cy, 71) > (noise(cx * 0.4, cy * 0.5 + 8, 75) > 0.62 ? 0.55 : 0.96)) { if (hy(u, v * 1.7) < k) { S.m = STONE; S.v = (v < -0.5 && u < 1.5 ? 0.2 : -1.1); return; } if (hy(u - 2, (v - 1.6) * 1.7) < k) S.v -= 1.2; } }
  tuft(X, Y, moss);
}
const SKIN: Skin = { water: RUN, mist: RUND, floor: floorSkin, stone: () => {}, worked: [EARTH, EARTH], other: () => {}, ripple: () => 0, sky: () => 4, crisp: true, fine: true };

// --- the trees ---
/** Bark in large planes: long plates that run up the trunk, each a step from the next, a deep seam between them, broken here and there. */
const plates = (an: number, z: number, s: number, n = 7): number => {
  const w = an * (n / 6.2832) + 0.35 * Math.sin(z * 1.3 + s) + 20, c = Math.floor(w), f = fr(w), k = z * 0.85 + h2(c, s, 1) * 3, e = fr(k);
  return f < 0.13 ? -1.5 : f > 0.8 ? 0.45 : (h2(c, Math.floor(k), s) - 0.5) * 0.9 - (e < 0.06 ? 0.9 : 0);
};
type Bough = number[]; // ax ay az bx by bz ra rb
const bough = (x: number, y: number, z: number, B: Bough[]): number => { let e = 9; for (const q of B) { const d = capsule(x, y, z, [q[0], q[1], q[2]], [q[3], q[4], q[5]], q[6], q[7]); if (d < e) e = d; } return e; };
const boxOf = (B: Bough[]): number[] => { const o = [99, 99, 99, -99, -99, -99]; for (const q of B) for (const k of [0, 3]) for (let a = 0; a < 3; a++) { const r = k ? q[7] : q[6]; o[a] = mn(o[a], q[k + a] - r); o[3 + a] = mx(o[3 + a], q[k + a] + r); } o[2] = mx(0, o[2]); return o; };
const crownOf = (x: number, y: number, s: number): number => { const g = hue(x, y) + (h2(s, 71) - 0.5) * 0.4; return g > 0.52 ? GOLDC : g > 0.3 ? REDC : WINEC; };
/** The roots of an old tree, over the ground: broad at the trunk, winding, thinner as they go; two of them fork. */
function roots(X: number, Y: number, r: number, s: number, n = 6, long = 1): Bough[] {
  const B: Bough[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + (h2(i, s, 11) - 0.5) * 0.7, l = r * (0.8 + 0.9 * h2(i, s, 12)) * long, w = (h2(i, s, 13) - 0.5) * 1.1, p = [X + Math.cos(a) * r * 0.72, Y + Math.sin(a) * r * 0.72], q = [p[0] + Math.cos(a + w * 0.4) * l * 0.6, p[1] + Math.sin(a + w * 0.4) * l * 0.6], e = [q[0] + Math.cos(a + w) * l * 0.8, q[1] + Math.sin(a + w) * l * 0.8];
    B.push([p[0], p[1], 0.34 * r + 0.1, q[0], q[1], 0.07, r * 0.3, r * 0.17], [q[0], q[1], 0.07, e[0], e[1], -0.05, r * 0.17, 0.04]);
    if (i % 3 === 0) B.push([q[0], q[1], 0.06, q[0] + Math.cos(a - w - 0.7) * l * 0.55, q[1] + Math.sin(a - w - 0.7) * l * 0.55, -0.04, r * 0.15, 0.04]);
  }
  return B;
}
/** The leaf of a crown over a dot of the picture: a number of its own (`h`), and of the bunch it hangs in (`b`). */
const HANGS = { X: NaN, Y: NaN, h: 0, b: 0 };
function hanging(x: number, y: number, z: number): void {
  const X = Math.floor((x - y) * 32), Y = Math.floor((x + y) * 16 - z * A.ZPX);
  if (X === HANGS.X && Y === HANGS.Y) return;
  HANGS.X = X; HANGS.Y = Y;
  const cx = Math.floor(X / 7), cy = Math.floor(Y / 5);
  let near = 9, h = 0, u = X, v = Y;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = cx + a, q = cy + b, o = h2(p, q, 143), u1 = (p + 0.15 + 0.7 * h2(p, q, 141)) * 7, v1 = (q + 0.15 + 0.7 * h2(p, q, 142)) * 5; if (o < near && leaf(X - u1, Y - v1, 0.5 + h2(p, q, 144) * 1.5, 6.6)) (near = o), (h = h2(p, q, 145)), (u = u1), (v = v1); }
  HANGS.h = near > 8 ? 0 : h; HANGS.b = noise(u / 19, v / 11, 146);
}
/** AN OLD TREE: a trunk a tile and more across, its foot spread out into roots, bark in planes, moss on its shady side; at `fork` it parts into great
 *  boughs, and over them hangs its crown in sprays, one over another, each edge cut in leaves, thin enough that boughs and sky show between them. */
export function oldTree(X: number, Y: number, r: number, h: number, s: number, o: { through?: boolean; dim?: number; crown?: number; bark?: number; stand?: boolean; thin?: number; d?: number; bare?: boolean } = {}): void {
  const dim = o.dim ?? 0, bm = o.bark ?? BARK, cm = o.crown ?? crownOf(X, Y, s), stand = !!o.stand, d = o.d ?? X + Y, lx = (h2(s, 1) - 0.5) * 0.16, ly = (h2(s, 2) - 0.5) * 0.16, fork = h * (0.42 + 0.08 * h2(s, 3));
  const at = (z: number): number[] => [X + lx * z + 0.05 * Math.sin(z * 1.6 + s), Y + ly * z + 0.05 * Math.cos(z * 1.4 + s)];
  const R = roots(X, Y, r, s), top = at(fork), B: Bough[] = [], tips: number[][] = [];
  const n = 4 + (r > 0.5 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + h2(s, 4) * 6 + (h2(i, s, 5) - 0.5) * 0.6, out = (0.7 + 0.5 * h2(i, s, 6)) * (0.6 + r * 1.1), up = h - fork, m = [top[0] + Math.cos(a) * out * 0.55, top[1] + Math.sin(a) * out * 0.55, fork + up * (0.32 + 0.1 * h2(i, s, 7))], e = [top[0] + Math.cos(a + 0.3) * out * 1.25, top[1] + Math.sin(a + 0.3) * out * 1.25, fork + up * (0.62 + 0.2 * h2(i, s, 8))];
    B.push([top[0], top[1], fork - 0.25, ...m, r * 0.52, r * 0.32], [...m, ...e, r * 0.32, r * 0.12], [...m, m[0] + Math.cos(a - 0.7) * out * 0.6, m[1] + Math.sin(a - 0.7) * out * 0.6, m[2] + up * 0.3, r * 0.22, r * 0.07]);
    tips.push(m, e, [m[0] + Math.cos(a - 0.7) * out * 0.6, m[1] + Math.sin(a - 0.7) * out * 0.6, m[2] + up * 0.3]);
  }
  const trunk = (x: number, y: number, z: number): number => {
    if (z > fork + 0.2) return 9;
    const c = at(z), a = x - c[0], b = y - c[1], q = hy(a, b);
    if (q > r * 2.4) return q - r * 1.8;
    const an = Math.atan2(b, a), foot = mx(0, 0.8 - z);
    return mx(q - r * (1.0 - 0.2 * z / fork) - foot * foot * r * 0.6 * (0.5 + 0.5 * Math.sin(an * 5 + s)) - 0.035 * Math.sin(an * 7 + z * 0.6 + s), z - fork - 0.2);
  };
  const all = [...R, ...B], b = boxOf(all);
  const mossy = (x: number, y: number, z: number): boolean => bm === BARK && z < 1.5 && noise(x * 1.5 + 7, y * 1.5 + z * 0.9, s) + ((x - X) - (y - Y)) * 0.18 / r - z * 0.2 > 0.5;
  const stuff = (x, y, z) => (mossy(x, y, z) ? MOSS : bm), skin: F3 = (x, y, z) => { const c = at(mn(z, fork)), m = mossy(x, y, z); return (m ? (noise(x * 3, y * 3 + z * 2, 5) - 0.5) * 1.2 - 0.3 : plates(Math.atan2(y - c[1], x - c[0]), z, s, r > 0.45 ? 9 : 7)) - dim; };
  // (the trunk and its roots throw a shade; its boughs none: their forks lay on the ground like claws. The trunk's own grows
  // thin where the leader goes up into the crown)
  (o.through ? glassy : put)((x, y, z) => mn(trunk(x, y, z), z < 0.9 ? bough(x, y, z, R) : 9) * 0.84, stuff, [mn(b[0], X - r * 1.9), mn(b[1], Y - r * 1.9), 0, mx(b[3], X + r * 1.9), mx(b[4], Y + r * 1.9), mx(b[5], fork + 0.3)], stand, d, skin);
  if (!o.through) { const t = at(h * 0.8), q = [[top[0], top[1], fork - 0.2, t[0], t[1], h * 0.8, r * 0.78, r * 0.12]]; A.add({ f: (x, y, z) => bough(x, y, z, q) * 0.9, m: bm, box: boxOf(q), stand: false, d, ghost: true }); }
  { const q = boxOf(B); glassy((x, y, z) => (z > fork - 1 ? bough(x, y, z, B) : 9) * 0.84, stuff, q, stand, d + 0.005, skin); }
  if (o.bare) return;
  // the crown
  const Q = tips.map((t, i) => { const k = 0.72 + 0.4 * h2(i, s, 21); return { x: t[0] + (h2(i, s, 22) - 0.5) * 0.4, y: t[1] + (h2(i, s, 23) - 0.5) * 0.4, z: t[2] + 0.14 + 0.2 * h2(i, s, 24), a: k * (0.55 + r * 0.7), b: k * (0.2 + r * 0.24), v: (h2(i, s, 25) - 0.5) * 1.0, t: h2(i, s, 26) * 6 }; }).filter((_, i) => h2(i, s, 27) > (o.thin ?? 0.12));
  Q.push({ x: top[0], y: top[1], z: h - 0.35, a: 0.62 + r * 0.6, b: 0.3 + r * 0.2, v: 0.2, t: 1 });
  const c = [99, 99, 99, -99, -99, -99]; for (const q of Q) { c[0] = mn(c[0], q.x - q.a * 1.25); c[1] = mn(c[1], q.y - q.a * 1.25); c[2] = mn(c[2], q.z - q.b * 1.5 - 0.35); c[3] = mx(c[3], q.x + q.a * 1.25); c[4] = mx(c[4], q.y + q.a * 1.25); c[5] = mx(c[5], q.z + q.b * 1.4); }
  let who = 0;
  const spray = (x: number, y: number, z: number): number => {
    let e = 9;
    for (let i = 0; i < Q.length; i++) {
      // (a spray: flat, lower at its rim, its rim in points)
      const q = Q[i], u = x - q.x, v = y - q.y, l = hy(u, v) / q.a; if (l > 1.5) { e = mn(e, (l - 1.2) * q.a); continue; }
      const an = Math.atan2(v, u), w = z - q.z + 0.34 * l * l * q.b * 2.2, g = hy(l * (1 + 0.16 * Math.sin(an * 5 + q.t) + 0.08 * Math.sin(an * 11 + q.t * 2)), w / q.b) - 1, k = g * q.b;
      if (k < e) (e = k), (who = i);
    }
    return e;
  };
  glassy((x, y, z) => { const e = spray(x, y, z); if (e > 0.6) return (e - 0.3) * 0.7; hanging(x, y, z); return (e + mx(-0.09, (0.5 - HANGS.b) * 0.5) + (0.4 - HANGS.h) * 0.1) * 0.7; }, cm, c, stand, d + 0.02, (x, y, z) => {
    spray(x, y, z); hanging(x, y, z); const q = Q[who];
    return q.v * 0.7 + (z - q.z) / q.b * 0.5 + (HANGS.b > 0.58 ? 0.6 : HANGS.b < 0.4 ? -0.8 : 0) + (HANGS.h > 0.82 ? 0.7 : HANGS.h < 0.18 ? -0.6 : 0) - 0.5 - dim;
  });
}
/** Of which colour a crown far in is: whole stands of them have turned, others are still cool green. */
const turnedFar = (x: number, y: number, s: number): number => { const g = noise(x * 0.13 + 9, y * 0.13 + 4, 108) + (h2(s, 73) - 0.5) * 0.36; return g > 0.6 ? FARG : g < 0.42 ? FARW : FARC; };
/** A tree far in: a trunk that goes up out of sight, a dark crown over it. */
function farTree(X: number, Y: number, r: number, h: number, s: number, dim: number): void { oldTree(X, Y, r, h, s, { dim, bark: BARKF, crown: turnedFar(X, Y, s), thin: 0.25, through: true }); }

// --- what lies and stands about ---
/** Shelves of fungus on bark: flat half rounds, one over another. `n` the way out of the bark. */
const shelf = (x: number, y: number, z: number, X: number, Y: number, Z: number, nx: number, ny: number, r: number): number => { const a = x - X, b = y - Y, u = a * nx + b * ny, w = -a * ny + b * nx; return mx(hy(u, w) - r, ab(z - Z + u * 0.12) - 0.045 - 0.05 * (1 - hy(u, w) / r), -u - 0.05); };
/** A HOLLOW TRUNK THAT LIES: thick as a man is high at the hip, open at its near end, dark inside; its lip is torn, a bough's stub on it, moss along its
 *  back, shelves of fungus on the side away from the light. From (X, Y) its mouth, `t` the way it goes back from there. */
export function hollowLog(X: number, Y: number, t: number, len: number, r: number, s: number, stand = true): void {
  const V = turned(X, Y, t), zc = r * 0.9, wall = r * 0.2, ux = Math.cos(t), uy = Math.sin(t);
  const lip = (an: number): number => r * (0.16 + 0.16 * Math.sin(an * 2 + s) + 0.26 * ab(fr(an * 1.43 + h2(s, 1)) - 0.5) + 0.07 * Math.sin(an * 9));
  const stub = [[len * 0.55, r * 0.3, zc + r * 0.6], [len * 0.55 + 0.35, r * 0.75, zc + r * 1.75]], stub2 = [[len * 0.8, -r * 0.5, zc + r * 0.5], [len * 0.8 + 0.2, -r * 1.5, zc + r * 1.0]];
  const f: F3 = (u, w, z) => {
    const c = zc + 0.03 * Math.sin(u * 2 + s), q = hy(w, z - c), an = Math.atan2(z - c, w), rr = r * (1.06 - 0.16 * (u / len)) + 0.03 * Math.sin(an * 5 + u * 0.8 + s) + 0.02 * Math.sin(u * 5 + an * 2);
    const out = mx(q - rr, lip(an) - u, u - len + 0.12 * Math.sin(an * 4 + s)), bore = mx(q - rr + wall, u - len * 0.82);
    return mx(mn(out, capsule(u, w, z, stub[0], stub[1], r * 0.26, r * 0.15), capsule(u, w, z, stub2[0], stub2[1], r * 0.2, r * 0.1)), -bore) * 0.86;
  };
  const inside = (u: number, w: number, z: number): boolean => hy(w, z - zc) < r * (1.06 - 0.16 * (u / len)) - wall + 0.035 && u < len * 0.85;
  const end = (u: number, w: number, z: number): boolean => u < lip(Math.atan2(z - zc, w)) + 0.1;
  const x0 = mn(X, X + ux * len) - r * 1.4 - 0.3, x1 = mx(X, X + ux * len) + r * 1.4 + 0.3, y0 = mn(Y, Y + uy * len) - r * 1.4 - 0.3, y1 = mx(Y, Y + uy * len) + r * 1.4 + 0.3;
  put(V(f), V((u, w, z) => (inside(u, w, z) ? HEART : end(u, w, z) ? WOOD : z > zc + r * 0.35 && noise(u * 1.1 + 3, w * 1.6, s) > 0.4 ? MOSS : BARK)), [x0, y0, 0, x1, y1, zc + r * 2.1], stand, X + Y + (ux + uy) * len * 0.5, V((u, w, z) => {
    if (inside(u, w, z)) return -2.6 - mn(1.6, u * 1.4);
    if (end(u, w, z)) return hy(w, z - zc) < r * 0.93 ? 0.7 : -0.1;
    const m = z > zc + r * 0.35 && noise(u * 1.1 + 3, w * 1.6, s) > 0.4, an = Math.atan2(z - zc, w);
    if (m) return (noise(u * 2.4, w * 3, 4) - 0.5) * 1.6 + 0.4;
    const c = Math.floor(an * 1.45 + 9), e = fr(an * 1.45 + 9), k = u * 0.7 + h2(c, s) * 4;
    return e < 0.13 ? -1.4 : fr(k) < 0.05 ? -1.0 : (h2(c, Math.floor(k), s) - 0.5) * 0.8 + (e > 0.8 ? 0.4 : 0);
  }));
  // (shelves of fungus: on its near flank, a little under its broadest)
  const side = uy * 0.7 - ux * 0.7 > 0 ? -1 : 1, nx = -uy * side, ny = ux * side;
  for (let i = 0; i < 4; i++) { const u = len * (0.32 + 0.13 * i) + 0.1 * h2(i, s, 31), Z = zc + r * (0.1 + 0.42 * h2(i, s, 32)), q = Math.sqrt(mx(0.05, r * r - (Z - zc) ** 2)), a = X + ux * u + nx * q, b = Y + uy * u + ny * q, k = r * (0.24 + 0.14 * h2(i, s, 33)); put((x, y, z) => shelf(x, y, z, a, b, Z, nx, ny, k) * 0.9, PALE, [a - k, b - k, Z - 0.2, a + k, b + k, Z + 0.2], stand, X + Y + (ux + uy) * len * 0.5 + 0.03, (x, y) => (hy(x - a, y - b) > k * 0.72 ? 0.3 : -0.9)); }
  for (let u = 0.4; u < len; u += 0.7) heap(X + ux * u + 0.15, Y + uy * u + 0.1, r * 2.3, 0.42);
}
/** A SPLIT TRUNK THAT STILL STANDS: a broad old shell, open down its front from the top almost to the ground, dark inside, its rim in long torn splinters. */
export function splitTrunk(X: number, Y: number, r: number, h: number, s: number, stand = true): void {
  const F = Math.SQRT1_2, R = roots(X, Y, r, s, 7, 0.9), b = boxOf(R);
  const g = (x: number, y: number): number => ((x - X) - (y - Y)) * F, k = (x: number, y: number): number => ((x - X) + (y - Y)) * F;
  const rad = (an: number, z: number): number => r * (1.04 - 0.1 * z / h) + mx(0, 0.7 - z) ** 2 * r * 0.8 * (0.5 + 0.5 * Math.sin(an * 5 + s)) + 0.03 * Math.sin(an * 7 + z);
  const rim = (an: number): number => h * (0.72 + 0.2 * Math.sin(an + 1.1 + s) + 0.13 * ab(fr(an * 1.3 + 0.2) - 0.5) * 2 + 0.05 * Math.sin(an * 9));
  const cleft = (x: number, y: number, z: number): number => mx(ab(g(x, y) - 0.06 * Math.sin(z * 3)) - r * (0.16 + 0.42 * smooth(0.2, 1, z / h)) , -k(x, y), 0.32 - z);
  const f: F3 = (x, y, z) => { const a = x - X, c = y - Y, q = hy(a, c), an = Math.atan2(c, a), rr = rad(an, z); return mn(mx(q - rr, z - rim(an), -mx(q - rr + r * 0.26, 0.12 - z), -cleft(x, y, z)), z < 0.8 ? bough(x, y, z, R) : 9) * 0.8; };
  const inn = (x: number, y: number, z: number): boolean => { const a = x - X, c = y - Y; return hy(a, c) < rad(Math.atan2(c, a), z) - r * 0.26 + 0.04 && z > 0.1; };
  put(f, (x, y, z) => (inn(x, y, z) ? HEART : z > rim(Math.atan2(y - Y, x - X)) - 0.12 || cleft(x, y, z) < 0.05 ? WOOD : z < 1.0 && noise(x * 1.7, y * 1.7 + z, s) + g(x, y) * 0.3 - z * 0.15 > 0.46 ? MOSS : BARK), [mn(b[0], X - r * 1.8), mn(b[1], Y - r * 1.8), 0, mx(b[3], X + r * 1.8), mx(b[4], Y + r * 1.8), h * 1.15], stand, X + Y, (x, y, z) => (inn(x, y, z) ? -2.4 + z * 0.4 : plates(Math.atan2(y - Y, x - X), z, s, 9)));
  heap(X, Y, r * 3.6, 0.5);
}
/** An old stump, broad, its rings weathered, its roots still over the ground. */
export function stump(X: number, Y: number, r: number, s: number, stand = true): void {
  const R = roots(X, Y, r, s, 6, 0.8), b = boxOf(R), h = r * 0.95, tilt = (h2(s, 5) - 0.5) * 0.3, top = (x: number, y: number): number => h + tilt * (x - X) + 0.12 * (y - Y) + 0.03 * Math.sin((x + y) * 9);
  put((x, y, z) => { const a = x - X, c = y - Y, q = hy(a, c), an = Math.atan2(c, a); return mn(mx(q - r * (1.0 + mx(0, 0.4 - z) * 0.7 * (0.6 + 0.4 * Math.sin(an * 5 + s))) - 0.02 * Math.sin(an * 7), z - top(x, y)), bough(x, y, z, R)) * 0.84; },
    (x, y, z) => (z > top(x, y) - 0.035 && hy(x - X, y - Y) < r * 0.86 ? (hy(x - X - r * 0.1, y - Y) < r * 0.24 ? HEART : WOOD) : z > top(x, y) - 0.16 && noise(x * 2.2, y * 2.2, s) > 0.45 ? MOSS : BARK),
    [mn(b[0], X - r * 1.4), mn(b[1], Y - r * 1.4), 0, mx(b[3], X + r * 1.4), mx(b[4], Y + r * 1.4), h + r * 0.3], stand, X + Y, (x, y, z) => (z > top(x, y) - 0.035 && hy(x - X, y - Y) < r * 0.86 ? (fr(hy(x - X - r * 0.1, y - Y) * 9 / (r * 2)) < 0.28 ? -1.1 : -0.1) - (hy(x - X - r * 0.1, y - Y) < r * 0.24 ? 1.5 : 0) : plates(Math.atan2(y - Y, x - X), z * 2, s, 8)));
  heap(X, Y, r * 2.8, 0.42);
}
/** Mushrooms: a family on one spot, large and small, their caps bell and plate, brown, a pale rim. */
export function mushrooms(X: number, Y: number, s: number, n = 6, k = 1): void {
  for (let i = 0; i < n; i++) {
    const a = X + (h2(i, s, 1) - 0.5) * 0.62 * k, b = Y + (h2(i, s, 2) - 0.5) * 0.62 * k, h = (0.13 + 0.17 * h2(i, s, 3)) * k, r = (0.085 + 0.085 * h2(i, s, 4)) * k, lx = (h2(i, s, 5) - 0.5) * 0.3;
    put((x, y, z) => { const p = x - a - lx * z, q = y - b, l = hy(p, q); return mn(mx(l - 0.03 * k - 0.02 * mx(0, 0.06 - z), z - h), mx(z - h - r * 0.62 * (1 - (l / r) ** 2) - 0.01, h - r * 0.25 - z + l * 0.1, l - r)) * 0.8; }, (_x, _y, z) => (z > h - r * 0.22 ? CAP : PALE), [a - r - 0.06, b - r - 0.06, 0, a + r + 0.06, b + r + 0.06, h + r * 0.7], false, a + b, (x, y, z) => (z > h - r * 0.22 ? (hy(x - a - lx * z, y - b) > r * 0.8 ? 0.9 : 0.1) : -0.2));
  }
}
/** Bracken: fronds that arch out of one root and hang at their tips. */
export function bracken(X: number, Y: number, k: number, s: number, stand = false): void {
  const n = 9, LOW = 7;
  // (two rounds of fronds, the lower ones broad and flat to the ground; each frond cut in leaflets that shorten to its tip)
  const at = (x: number, y: number, up: boolean): number[] => { const a = x - X, b = y - Y, q = hy(a, b) / k, m = up ? LOW : n, w = (Math.atan2(b, a) + s * (up ? 1 : 1.7)) * (m / 6.2832) + 40, c = Math.floor(w), long = (up ? 0.5 : 0.66) * (0.78 + 0.3 * h2(c, s, 5)), side = ab(fr(w) - 0.5) * 2, t = q / long; return [q, side, t, c]; };
  const frond = (x: number, y: number, z: number, up: boolean): number => { const [q, side, t] = at(x, y, up); if (t > 1.1) return mx(0.02, (q - 0.42) * 0.4) * k; const cut = 0.42 + 0.58 * ab(fr(t * (up ? 4.5 : 6.5) + side * 0.5) - 0.5) * 2, half = (0.92 - 0.72 * t) * cut, arch = up ? 0.2 + 0.42 * Math.sin(mn(1.2, t) * 1.75) : 0.05 + 0.2 * Math.sin(mn(1.1, t) * 2.1); return mx(ab(z / k - arch + side * 0.06) - 0.03, (side - half) * mx(0.08, q) * 0.42, (t - 1) * 0.5) * k * 0.62; };
  put((x, y, z) => mn(frond(x, y, z, false), frond(x, y, z, true)), (h2(s, 9) > 0.55 ? FERN : MOSS), [X - 0.76 * k, Y - 0.76 * k, 0, X + 0.76 * k, Y + 0.76 * k, 0.72 * k], stand, X + Y,
    (x, y, z) => { const up = z / k > 0.22, [, side, t, c] = at(x, y, up); return (up ? 0.1 : -0.9) + (side < 0.1 ? -0.8 : 0) + (t > 0.72 ? 0.5 : t < 0.25 ? -0.9 : 0) + (h2(c, s, 7) - 0.5) * 0.7; });
}
/** One great bough that came down in a storm: thick where it broke off, bowed, forked; leaves heaped against it. */
export function brush(X: number, Y: number, s: number, stand = true): void {
  const t = (h2(s, 1) < 0.5 ? 0.35 : -1.1) + (h2(s, 2) - 0.5) * 0.7, c = Math.cos(t), n = Math.sin(t), B: Bough[] = [];
  const to = (u: number, w: number, z: number): number[] => [X + c * u - n * w, Y + n * u + c * w, z];
  const limb = (a: number[], b: number[], ra: number, rb: number): void => { B.push([...to(a[0], a[1], a[2]), ...to(b[0], b[1], b[2]), ra, rb]); };
  limb([-0.75, 0.05, 0.15], [-0.15, -0.08, 0.2], 0.17, 0.14); limb([-0.15, -0.08, 0.2], [0.42, 0.08, 0.16], 0.14, 0.1); limb([0.42, 0.08, 0.16], [0.95, 0.36, 0.1], 0.1, 0.04);
  limb([-0.1, -0.08, 0.2], [0.3, -0.42, 0.42], 0.09, 0.055); limb([0.3, -0.42, 0.42], [0.72, -0.55, 0.36], 0.055, 0.025); limb([0.3, -0.42, 0.42], [0.42, -0.62, 0.66], 0.045, 0.02); limb([0.35, 0.06, 0.18], [0.7, 0.0, 0.46], 0.06, 0.02); limb([-0.45, 0, 0.2], [-0.5, 0.18, 0.5], 0.06, 0.035);
  const b = boxOf(B);
  put((x, y, z) => bough(x, y, z, B) * 0.9, (x, y, z) => (z > 0.25 && noise(x * 2.4, y * 2.4, s) > 0.5 ? MOSS : BARK), [b[0], b[1], 0, b[3], b[4], b[5]], stand, X + Y, (x, y, z) => (fr((x + y) * 2 + z * 3) < 0.12 ? -0.8 : 0.1));
  heap(X, Y, 1.4, 0.5);
}
/** A boulder with moss on its back, sunk in the ground. */
export function boulder(X: number, Y: number, k: number, s: number, stand = true): void {
  const t = h2(s, 1) * 3, c = Math.cos(t), q = Math.sin(t);
  const f: F3 = (x, y, z) => { const a = ((x - X) * c + (y - Y) * q) / k, b = (-(x - X) * q + (y - Y) * c) / k, u = z / k + 0.12, e = (hy(a / 0.6, b / 0.48, u / 0.56) - 1) * 0.46; return mx(e + 0.05 * Math.sin(a * 7 + s) * Math.sin(b * 6 + u * 5), (a * 0.45 + u * 0.88) - 0.47, (b * 0.8 + u * 0.55) - 0.47, (-a * 0.88 + u * 0.38 - b * 0.2) - 0.49, (a * 0.8 - b * 0.4 + u * 0.4) - 0.5) * k * 0.84; };
  put(f, (x, y, z) => (z > k * 0.26 && noise(x * 1.8 + 3, y * 1.8, s) + z / k * 0.4 > 0.72 ? MOSS : STONE), [X - 0.7 * k, Y - 0.7 * k, 0, X + 0.7 * k, Y + 0.7 * k, 0.56 * k], stand, X + Y, (x, y, z) => (noise(x * 1.7 + z, y * 1.7, s) - 0.5) * 0.8 - 0.3);
  heap(X, Y, k * 1.3, 0.3);
}
/** THE OLD ONE OVER THE STREAM: a great trunk that fell across it long ago, hollow, its roots torn up with the ground in them; moss along its back. */
function overStream(ax: number, ay: number, bx: number, by: number, r: number, s: number): void {
  const l = hy(bx - ax, by - ay), t = Math.atan2(by - ay, bx - ax), V = turned(ax, ay, t), c = Math.cos(t), n = Math.sin(t);
  const R: number[][][] = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4 + s, q = 0.75 + 0.3 * h2(i, s, 3), e = q + 0.45 + 0.5 * h2(i, s, 4); return [[-0.05, Math.cos(a) * 0.35, 0.95 + Math.sin(a) * 0.35], [-0.2 - 0.2 * h2(i, s, 5), Math.cos(a) * q, 0.95 + Math.sin(a) * q], [-0.05 - 0.5 * h2(i, s, 6), Math.cos(a + 0.4) * e, 0.95 + Math.sin(a + 0.4) * e]]; });
  const rr = (u: number): number => r * (1.08 - (0.3 * u) / l), lip = (an: number): number => l - 0.15 - 0.22 * ab(Math.sin(an * 1.5 + s)) - 0.08 * Math.sin(an * 5), z0 = 0.05;
  const zc = (u: number): number => z0 + rr(u) + 0.06 * Math.sin(u);
  const inside = (u: number, w: number, z: number): boolean => hy(w, z - zc(u)) < rr(u) * 0.74 + 0.03 && u > l * 0.5;
  put(V((u, w, z) => { const an = Math.atan2(z - zc(u), w), q = hy(w, z - zc(u)), g = rr(u) + 0.03 * Math.sin(an * 6 + u * 0.7 + s); let e = mx(q - g, -u - 0.1, u - lip(an), -mx(q - rr(u) * 0.74, l * 0.5 - u)); e = mn(e, capsule(u, w, z, [l * 0.6, r * 0.4, zc(l * 0.6) + r * 0.6], [l * 0.6 + 0.4, r * 0.9, zc(l * 0.6) + r * 1.9], r * 0.22, r * 0.12), capsule(u, w, z, [l * 0.35, -r * 0.2, zc(1) + r * 0.7], [l * 0.35 + 0.25, -r * 0.6, zc(1) + r * 1.7], r * 0.2, r * 0.1)); return e * 0.86; }),
    V((u, w, z) => (inside(u, w, z) ? HEART : u > lip(Math.atan2(z - zc(u), w)) - 0.05 ? WOOD : z > zc(u) + r * 0.3 && noise(u * 0.9 + 3, w * 1.6, s) > 0.36 ? MOSS : BARK)), [mn(ax, bx) - r - 0.9, mn(ay, by) - r - 0.9, 0, mx(ax, bx) + r + 0.9, mx(ay, by) + r + 0.9, r * 3.4], false, undefined, V((u, w, z) => {
      if (inside(u, w, z)) return -2.6;
      if (z > zc(u) + r * 0.3 && noise(u * 0.9 + 3, w * 1.6, s) > 0.36) return (noise(u * 2.2, w * 3, 4) - 0.5) * 1.1 - 0.2;
      const an = Math.atan2(z - zc(u), w), k = Math.floor(an * 1.5 + 9), e = fr(an * 1.5 + 9), q = u * 0.55 + h2(k, s) * 4;
      return e < 0.13 ? -1.4 : fr(q) < 0.04 ? -1.0 : (h2(k, Math.floor(q), s) - 0.5) * 0.8 + (e > 0.8 ? 0.4 : 0);
    }));
  const roots9 = (u: number, w: number, z: number): number => { let e = 9; for (const q of R) e = mn(e, capsule(u, w, z, q[0], q[1], 0.12, 0.085), capsule(u, w, z, q[1], q[2], 0.085, 0.025)); return e; };
  put(V((u, w, z) => { const an = Math.atan2(z - 0.95, w); return mn(mx(ab(u + 0.1) - 0.2 - 0.1 * Math.sin(an * 5 + s), hy(w, z - 0.95) - 1.0 - 0.16 * Math.sin(an * 4 + s) - 0.08 * Math.sin(an * 9), -z), roots9(u, w, z)) * 0.8; }), (x, y, z) => { const u = (x - ax) * c + (y - ay) * n, w = -(x - ax) * n + (y - ay) * c; return roots9(u, w, z) < 0.03 ? BARK : noise(x * 4, z * 4, s) > 0.74 ? STONE : EARTH; }, [ax - 1.9, ay - 1.9, 0, ax + 1.9, ay + 1.9, 2.7], false, ax + ay, (x, y, z) => (noise((x - y) * 2.4, z * 2.4, s) - 0.5) * 1.4 - 0.2);
  for (let u = 0; u < l; u += 0.8) heap(ax + c * u, ay + n * u, 1.5, 0.35);
}

/** A LITTLE BRIDGE of split logs over two trunks, no two of a length, moss at their ends, leaves blown on it; its rails boughs as they grew, on forked posts. */
function logBridge(b: Land9['bridges'][number]): void {
  const V = turned(b.x, b.y, b.ang), len = b.len / 2 + 0.6, W = b.wide / 2 + 0.06, R = len + W, st = 0.215;
  const up = (u: number): number => 0.16 * mx(0, 1 - (u / len) ** 2), long = (k: number): number => W + 0.2 * (h2(k, 1, 5) - 0.4), skew = (k: number): number => (h2(k, 6, 5) - 0.5) * 0.1;
  const at = (u: number, w: number): number => { const k = Math.floor((u - w * 0.05) / st); return k; };
  const litter = (x: number, y: number): boolean => { const X = (x - y) * 32, Y = (x + y) * 16, cx = Math.floor(X / 8), cy = Math.floor(Y / 5.5); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const i = cx + p, j = cy + q; if (h2(i, j, 61) < 0.2 + 0.5 * mx(0, noise(x * 1.3, y * 1.3, 62) - 0.5) && leaf(X - (i + 0.2 + 0.6 * h2(i, j, 63)) * 8, Y - (j + 0.2 + 0.6 * h2(i, j, 64)) * 5.5, h2(i, j, 65) * 6.28, 5.4)) return true; } return false; };
  put(V((u, w, z) => { const k = at(u, w), e = (u - w * 0.05) - (k + 0.5) * st, h = up(u) + 0.02 * (h2(k, 7) - 0.5); return mn(mx(hy(e * 0.9, (z - h + 0.02) * 1.25) - st * 0.5, ab(w - skew(k)) - long(k), ab(u) - len), mx(hy(ab(w) - W + 0.24, z + 0.05 - up(u)) - 0.11, ab(u) - len - 0.2)) * 0.82; }),
    (x, y, z) => { const c = Math.cos(b.ang), n = Math.sin(b.ang), u = (x - b.x) * c + (y - b.y) * n, w = -(x - b.x) * n + (y - b.y) * c, k = at(u, w); return z > up(u) && litter(x, y) ? (hue(b.x, b.y) + h2(Math.floor((x - y) * 4), Math.floor((x + y) * 3), 66) * 0.5 - 0.25 > 0.5 ? GOLD : WINE) : ab(w - skew(k)) > long(k) - 0.03 ? WOOD : ab(w) > W - 0.3 * h2(k, 8) && h2(k, 9) > 0.5 ? MOSS : z < up(u) - 0.02 ? BARK : WOOD; },
    [b.x - R, b.y - R, -0.2, b.x + R, b.y + R, 0.34], false, b.x + b.y, V((u, w) => { const k = at(u, w); return (h2(k, 2, 5) - 0.5) * 1.1 - 0.75 + (fr(w * 1.7 + h2(k, 3) * 3) < 0.06 ? -0.8 : 0); }));
  for (const s of [-1, 1]) {
    const c = Math.cos(b.ang), n = Math.sin(b.ang), X = b.x - n * s * (W + 0.02), Y = b.y + c * s * (W + 0.02), g0 = s * (W + 0.02);
    put(V((u, w, z) => { const g = w - g0; let e = 9; for (const [p, h, t] of [[-len * 0.88, 0.7, 0.05], [0.05, 0.82, -0.04], [len * 0.86, 0.66, 0.06]]) e = mn(e, capsule(u, g, z, [p, 0, -0.1], [p + t, 0, h], 0.062, 0.05), capsule(u, g, z, [p + t * 0.8, 0, h - 0.12], [p + t + 0.1, 0, h + 0.1], 0.04, 0.03)); return mn(e, capsule(u, g, z, [-len - 0.15, 0.02, 0.5], [-0.1, 0, 0.66], 0.045, 0.05), capsule(u, g, z, [-0.1, 0, 0.66], [len + 0.2, -0.02, 0.52], 0.05, 0.036)) * 0.9; }), (_x, _y, z) => (z < 0.2 ? MOSS : BARK), [X - len - 0.3, Y - len - 0.3, 0, X + len + 0.3, Y + len + 0.3, 1.0], true, X + Y + (s > 0 ? 0.1 : -0.6), V((u) => (fr(u * 1.3) < 0.1 ? -0.7 : 0.1)));
  }
}

/** THE WAY ON, SHUT: roots as thick as an arm that have grown over it from both sides, each in a bow into the ground on the other; `k` 0 shut to 1 open: they sink. */
function rooted(X: number, Y: number, alongX: boolean, k: number): Put[] {
  const Q: number[][] = [], up = 1 - 0.96 * k;
  for (let i = 0; i < 9; i++) {
    const s = i & 1 ? 1 : -1, a = s * (1.3 - 0.1 * h2(i, 7, 201)), b = -s * (0.25 + 0.95 * h2(i, 7, 202)), j = (h2(i, 7, 203) - 0.5) * 0.8, j2 = (h2(i, 7, 204) - 0.5) * 0.8, top = (0.45 + 0.13 * i + 0.25 * h2(i, 7, 205)) * up, r = 0.15 + 0.06 * h2(i, 7, 206), m = a + (b - a) * 0.34, n = a + (b - a) * 0.72;
    Q.push([a, j, -0.1, m, j * 0.7 + j2 * 0.3, top, r * 1.25, r], [m, j * 0.7 + j2 * 0.3, top, n, j2 * 0.8, top * 0.82, r, r * 0.8], [n, j2 * 0.8, top * 0.82, b, j2, -0.1, r * 0.8, r * 0.5]);
  }
  const turn = (x: number, y: number): number[] => (alongX ? [x - X, y - Y] : [y - Y, x - X]);
  return [{ f: (x, y, z) => { const [u, w] = turn(x, y); return bough(u, w, z, Q) * 0.88; }, m: (x, y, z) => (z > 0.5 && noise(x * 2.2, y * 2.2 + z, 9) > 0.56 ? MOSS : BARK), v: (x, y, z) => (fr((x + y) * 2.2 + z * 3) < 0.16 ? -0.8 : 0.1), stand: true, d: X + Y, box: round(X, Y, 1.6, 2.1) }];
}

// --- the wood ---
/** How thick the roof of leaves is over a place, 0 none to 1 no coin of sun gets through. */
function roof(x: number, y: number): number {
  let w = 9;
  const f = far(x, y);
  if (!f) for (let r = 0.75; r <= 7 && w === 9; r += 0.75) for (let k = 0; k < 14; k++) { const a = k * 0.4488, i = Math.floor(x + Math.cos(a) * r), j = Math.floor(y + Math.sin(a) * r); if (!isFloor(i, j) && far(i + 0.5, j + 0.5) > 0.4 && P.riverNear(i + 0.5, j + 0.5)[0] > 1.6) { w = r; break; } }
  const n = (noise(x * 0.23, y * 0.23, 12) - 0.5) * 0.4;
  if (f > 0.5) return mn(0.96, 0.66 + f * 0.09 + n * 0.4);
  // (out in the open a crown far over it dims a piece of the ground here and there)
  return mx(0, 0.9 - w * 0.26 + n);
}
export function regions(): string {
  const a = new Uint8Array(A.W * A.H * 4);
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) if (A.kindAt(i, j)) a[(j * A.W + i) * 4] = roof(i + 0.5, j + 0.5) * 255;
  let o = '';
  for (let k = 0; k < a.length; k += 8192) o += String.fromCharCode(...a.subarray(k, k + 8192));
  return btoa(o);
}
/** THE COINS OF SUN that come through the crowns: round, soft at their rims, few and of three sizes; a picture that closes on itself. */
export const CW = 640, CH = 320;
let COIN: Uint8Array | null = null;
export function coins(x: number, y: number): number {
  if (!COIN) {
    COIN = new Uint8Array(CW * CH);
    for (let n = 0; n < 210; n++) {
      const cl = n % 5, a = Math.floor(n / 5), cx = h2(a, 1, 51) * CW + (cl ? (h2(n, 2, 51) - 0.5) * 84 : 0), cy = h2(a, 3, 51) * CH + (cl ? (h2(n, 4, 51) - 0.5) * 44 : 0), r = cl ? 5 + 8 * h2(n, 5, 51) : 15 + 12 * h2(n, 5, 51), k = 0.8 + 0.2 * h2(n, 6, 51);
      for (let j = Math.floor(cy - r * 0.6 - 1); j <= cy + r * 0.6 + 1; j++) for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
        const u = (i - cx) / r, v = (j - cy) / (r * 0.52), an = Math.atan2(v, u), d = hy(u, v) * (1 + 0.04 * Math.sin(an * 3 + n)), at = (((j % CH) + CH) % CH) * CW + (((i % CW) + CW) % CW), f = mx(0, 1 - d * d) * k;
        if (f * 255 > COIN[at]) COIN[at] = f * 255;
      }
    }
  }
  return COIN[y * CW + x];
}

const solidAt = new Set<string>();
/** (the first laying's own, set by hand for the picture he said yes to) */
const LOGS = [[58.3, 51.1, -Math.PI / 2 - 0.55, 3.0, 0.62, 4], [73.2, 40.9, -0.35, 2.8, 0.52, 9]], SPLITS = [[61.6, 45.2, 0.5, 2.7, 3]], OVER = [65.65, 43.95];
type Great = { over: number[] | null; logs: number[][]; splits: number[][] };
/** THE GREAT ONES THAT LIE AND STAND AT THE WOOD'S EDGE, for every laying: one trunk over the stream, hollow ones well apart, a few split ones; each only where it is
 *  on shut ground whole, clear of the others, and hides no ground one walks on. */
function greatOnes(layout: Layout, land: Land9, clear: (x: number, y: number, r: number) => boolean, wet: (x: number, y: number, r: number) => boolean): Great {
  const first = layout.w === 187 && layout.h === 142, G: Great = { over: first ? OVER : null, logs: first ? [...LOGS] : [], splits: first ? [...SPLITS] : [] };
  if (!first) {
    let best = 9;
    for (let q = 1; q < land.river.length; q++) for (let k = 0; k < 1; k += 0.1) {
      const x = land.river[q - 1][0] + (land.river[q][0] - land.river[q - 1][0]) * k, y = land.river[q - 1][1] + (land.river[q][1] - land.river[q - 1][1]) * k, f = far(x, y);
      if (f <= 0 || f >= best || [-1, -0.6, 0, 0.6, 1].some((e) => { const a = x + e * 1.95, b = y - e * 1.95; return isFloor(Math.floor(a), Math.floor(b)) || allowed(a, b, 0.5) < (e === -1 ? 2.9 : 2.0); })) continue;
      best = f; G.over = [x, y];
    }
  }
  const at: number[][] = [];
  for (let j = 3; j < A.H - 3; j++) for (let i = 3; i < A.W - 3; i++) { const f = far(i + 0.5, j + 0.5); if (f > 0.2 && f < 1.7 && !isFloor(i, j) && A.kindAt(i, j)) at.push([h2(i, j, 191), i + 0.2 + 0.6 * h2(i, j, 192), j + 0.2 + 0.6 * h2(i, j, 193), i * 31 + j]); }
  at.sort((a, b) => a[0] - b[0]);
  const apart = (x: number, y: number, d: number): boolean => [...G.logs, ...G.splits, ...(G.over ? [G.over] : [])].every((q) => hy(q[0] - x, q[1] - y) > d);
  for (const [, x, y, s] of at) {
    if (G.logs.length >= 7) break;
    const t = [-Math.PI / 2 - 0.55, -0.35, -Math.PI / 2 + 0.2, -Math.PI + 0.5][s % 4], l = 2.5 + 0.7 * h2(s, 194), r = 0.5 + 0.12 * h2(s, 195), c = Math.cos(t), n = Math.sin(t);
    if (!apart(x, y, 11)) continue;
    let ok = true;
    for (let u = -0.2; u <= l + 0.2 && ok; u += 0.45) { const a = x + c * u, b = y + n * u; ok = !wet(a, b, r + 0.4) && clear(a, b, r + 0.1) && allowed(a, b, r) > r * 3.1 && [-1, 0, 1].every((w) => !isFloor(Math.floor(a - n * r * w), Math.floor(b + c * r * w))); }
    if (ok) G.logs.push([x, y, t, l, r, s % 97]);
  }
  for (const [, x, y, s] of [...at].reverse()) {
    if (G.splits.length >= 5) break;
    if (apart(x, y, 9) && clear(x, y, 1.0) && !wet(x, y, 1.1) && allowed(x, y, 0.8) > 3.4) G.splits.push([x, y, 0.44 + 0.1 * h2(s, 196), 2.4 + 0.5 * h2(s, 197), s % 89]);
  }
  return G;
}
/** How far before the open ground it stands as we look (the crowns along the lower edge of a picture): those are a step darker, so that the eye stays on the ground. */
const before = (x: number, y: number): boolean => { for (let s = 1; s < 15; s += 1) if (isFloor(Math.floor(x - s * 0.9), Math.floor(y - s * 0.9))) return true; return false; };
/** The wood, tree by tree: old ones along the open ground's far edge, the wood behind them; toward us only what hides nothing. */
function wood(layout: Layout, T: { things: any[]; land: Land9 }): void {
  const { W, H } = A, W9 = layout as any, taken: number[][] = [], land = T.land;
  const clear = (x: number, y: number, r: number): boolean => taken.every((q) => hy(q[0] - x, q[1] - y) > r + q[2]), wet = (x: number, y: number, r: number): boolean => P.riverNear(x, y)[0] < RIVER + r;
  taken.push([land.exit.x, land.exit.y, 2.0], [land.holds[0].gx, land.holds[0].gy - 1, 3.2]);
  for (const b of land.bridges) taken.push([b.x, b.y, 1.8]);
  for (const p of W9.props) taken.push([p.x, p.y, 0.7]);
  const G = greatOnes(layout, land, clear, wet);
  // the great trunk over the stream, where the stream comes out of the wood
  if (G.over) { const [x, y] = G.over; overStream(x - 1.95, y + 1.95, x + 1.95, y - 1.95, 0.52, 8); for (let k = 0; k <= 5; k++) taken.push([x - 1.95 + k * 0.78, y + 1.95 - k * 0.78, 1.0]); }
  // HOLLOW TRUNKS, great ones: their mouths at the open ground's edge, the rest of them back in the wood, so that they shut no way
  for (const [x, y, t, l, r, s] of G.logs) { for (let u = 0; u <= l; u += 0.6) taken.push([x + Math.cos(t) * u, y + Math.sin(t) * u, r + 0.25]); if (!away(x, y)) { hollowLog(x, y, t, l, r, s); mushrooms(x + 0.2, y + 0.75, s, 5, 1.1); } }
  for (const [x, y, r, h, s] of G.splits) { taken.push([x, y, r + 0.7]); if (!away(x, y)) splitTrunk(x, y, r, h, s); }
  // each tile that is shut has a thing on it
  const shut: number[][] = [];
  for (let j = 0; j < layout.h; j++) for (let i = 0; i < layout.w; i++) if (layout.tiles[j * layout.w + i] === 1 && !layout.walk[j * layout.w + i] && A.kindAt(i, j) && !solidAt.has(`${i},${j}`) && !P.onBridge(i, j) && !wet(i + 0.5, j + 0.5, 0.35)) shut.push([i + 0.5, j + 0.5]);
  for (const [x, y] of shut) {
    if (away(x, y)) continue;
    if (!clear(x, y, 0.1)) continue;
    const s = Math.round(x * 131 + y * 17), q = h2(s, 81), up = allowed(x, y, 0.9);
    if (far(x - 0.8, y - 0.8) > 0 && up > 3 && clear(x, y, 0.5)) { oldTree(x, y, 0.42 + 0.14 * h2(s, 82), 6.2, s); heap(x, y, 2.0, 0.5); taken.push([x, y, 1.0]); continue; }
    if (q < 0.26) { stump(x, y, 0.4 + 0.14 * h2(s, 82), s); if (h2(s, 84) < 0.35) mushrooms(x + 0.55, y + 0.35, s, 5); } else if (q < 0.5) boulder(x, y, 0.95 + 0.4 * h2(s, 82), s); else if (q < 0.62 && clear(x - 0.7, y - 0.7, 0.9)) { hollowLog(x + (h2(s, 83) < 0.5 ? 0.6 : 0.1), y + (h2(s, 83) < 0.5 ? 0.1 : 0.6), h2(s, 83) < 0.5 ? Math.PI + 0.2 : -Math.PI / 2 - 0.2, 1.5, 0.36, s); taken.push([x - 0.6, y, 0.8], [x, y - 0.6, 0.8]); } else if (q < 0.8) { bracken(x, y, 1.15 + 0.2 * h2(s, 82), s, true); if (h2(s, 84) < 0.5) bracken(x + 0.35, y - 0.4, 0.85, s + 1, true); } else brush(x, y, s);
    taken.push([x, y, 0.75]);
  }
  // THE FIRST ROW: old ones, thick, well apart from one another; between them one looks into the wood
  const rim: number[][] = [];
  for (let j = 2; j < H - 3; j++) for (let i = 2; i < W - 3; i++) { const x = i + 0.5 + (h2(i, j, 61) - 0.5) * 0.6, y = j + 0.5 + (h2(i, j, 62) - 0.5) * 0.6, f = far(x, y); if (A.kindAt(i, j) && !isFloor(i, j) && f > 0.35 && f < 2.1) rim.push([h2(i, j, 63) + f * 0.25, x, y]); }
  rim.sort((a, b) => a[0] - b[0]);
  const old: number[][] = [];
  for (const [, x, y] of rim) {
    if (away(x, y)) continue;
    const s = Math.round(x * 71 + y * 1013), up = allowed(x, y, 1.0), lord = hy(x - P.HALL[0], y - P.HALL[1]) < 17, r = 0.5 + 0.26 * h2(s, 64) + (lord ? 0.1 : 0);
    if (wet(x, y, r + 0.5) || !clear(x, y, r + 0.25) || old.some((q) => hy(q[0] - x, q[1] - y) < 3.0 + 1.1 * h2(s, 65))) continue;
    if (up > 5) { oldTree(x, y, r, 6.4 + 0.6 * h2(s, 66), s, lord && h2(s, 69) < 0.6 ? { crown: WINEC } : {}); // (round the Stag's clearing the oldest, most of them deep red)
      heap(x + 0.3, y + 0.2, 2.6, 0.55); if (h2(s, 67) > 0.6) mushrooms(x + r * 1.5, y - r * 0.2, s, 6, 1.1); }
    else if (up > 1.7) splitTrunk(x, y, 0.4, mn(up * 0.8, 2.4), s, false);
    else if (up > 0.5) { if (h2(s, 68) < 0.5) stump(x, y, 0.4, s, false); else boulder(x, y, mn(1.3, up * 1.6), s, false); } else continue;
    old.push([x, y]); taken.push([x, y, r + 0.2]);
  }
  // BEHIND THEM the wood goes on, row by row darker and cooler
  for (let q = 0; q * 1.9 < H; q++) for (let p = 0; p * 1.9 < W; p++) {
    const s = p * 71 + q * 1013, x = (p + 0.5 * (q & 1) + 0.1 + 0.8 * h2(s, 1)) * 1.9, y = (q + 0.1 + 0.8 * h2(s, 2)) * 1.9, f = far(x, y);
    if (away(x, y) || f < 0.6 || f > 26 || !A.kindAt(Math.floor(x), Math.floor(y)) || wet(x, y, 0.7) || !clear(x, y, 0.6)) continue;
    const up = allowed(x, y, 0.9), dim = mn(1.2, mx(0, f - 3) * 0.2);
    if (up > 5) { if (h2(s, 8) < 0.2) continue; if (f < 2.7) { const w = h2(s, 3); if (w < 0.42) bracken(x, y, 0.95 + 0.4 * h2(s, 4), s); else if (w < 0.56) boulder(x, y, 0.9 + 0.5 * h2(s, 4), s, false); else if (w < 0.7) stump(x, y, 0.34 + 0.16 * h2(s, 4), s, false); else if (w < 0.8) brush(x, y, s, false); continue; } if (f < 5) oldTree(x, y, 0.28 + 0.24 * h2(s, 5), 6.2 + 0.7 * h2(s, 6), s, { dim: 1.0 + dim + (before(x, y) ? 0.5 : 0), bark: BARKF, thin: 0.3, through: true }); else farTree(x, y, 0.2 + 0.26 * h2(s, 5), 6.2 + 0.8 * h2(s, 6), s, dim - 0.2 + (before(x, y) ? 0.5 : 0)); }
    else if (up > 1.1 && h2(s, 3) < 0.7) bracken(x, y, mn(1.3, up), s); else if (up > 0.55 && h2(s, 3) < 0.5) bracken(x, y, 0.8, s);
  }
}

/** The floor laid. */
export function layAutumn(layout: Layout, T: { things: any[]; land: Land9 }): Laid {
  P.ground(layout, T as any, { ramps: RAMPS, steady: STEADY, skin: SKIN, light: [SUN[0], SUN[1], 7.4, -0.6, 7.0] });
  heaps = []; solidAt.clear(); opened();
  const L9 = layout as any, land = T.land, E = land.exit, alongX = String(L9.ways.a1.dir).startsWith('y'), h = land.holds[0];
  for (const p of L9.props) solidAt.add(`${p.tx},${p.ty}`);
  for (const b of land.bridges) logBridge(b);
  wood(layout, T);
  const movers: Mover[] = [], M = (kind: string, i: number, x: number, y: number, steps: (Put[] | null)[]): void => { movers.push({ kind, i, x, y, steps }); };
  for (const p of L9.props) { M('prop', p.i, p.x, p.y, p.kind === 'chest' ? [strongbox(p.x, p.y, false), strongbox(p.x, p.y, true)] : p.kind === 'urn' ? [basket(p.x, p.y, false), basket(p.x, p.y, true)] : [keg(p.x, p.y, false), keg(p.x, p.y, true)]); heap(p.x + 0.35, p.y + 0.05, 0.75, 0.2); }
  L9.hazards.forEach((q: any, i: number) => M('trap', i, q.x + q.w / 2, q.y + q.h / 2, Array.from({ length: 7 }, (_, k) => stakes(q, k))));
  M('hold0', 0, h.gx, h.gy, [gateLeaf(h.gx, h.gy, false), gateLeaf(h.gx, h.gy, true)]);
  M('onward', 0, E.x, E.y, Array.from({ length: 7 }, (_, k) => rooted(E.x, E.y, alongX, k / 6)));
  sorted();
  A.seal();
  return { movers, more: { hours: hours(), region: regions(), rw: A.W, rh: A.H, flows: [A.rowOf(RUN), A.rowOf(RUND)], river: land.river.map((q) => q.map((v) => Math.round(v * 100) / 100)), eyes: [], beam: [0, 0], glade: P.GLADE, camp: P.CAMP, hall: P.HALL, fire: [0, 0], camps: [], pulls: [], herd: [0, 0] } };
}
export { HIDE, round };
