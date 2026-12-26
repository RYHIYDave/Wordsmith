// THE CITY'S AND THE KEEP'S OWN MEN AS HE PICKED THEM, WHAT THEY SHARE (docs/audit/2026-12-24/briefs/monsters-as-picked.md; orderly_picked.ts): their stuffs and
// colours, a limb, a fist shut round a haft. The skin and the marks of the Hushed are hushed_head.ts's, one hand for all of the city.
import { SIDES } from './dead_solid';
import type { Picture } from './dead_solid';
import { DRAINED, DRAINED_TAN, MARKS } from './hushed_head';
import { Figure, add, cross, dot, len, lerp3, mul, noise, norm, sub } from './picked_solid';
import type { Look, V3 } from './picked_solid';
import { Px } from '../engine/px';

export const enum M { Canvas, Oil, Linen, Gauze, Skin, Arm, Ruddy, Mark, Trouser, Boot, Cord, Iron, Hoop, Ash, Lignum, Dust, Air, Pink, Lacquer, Black, Hem, Brass, Mask, Marble, Cap, Gloss, Jack, Blue, Gold, Steel, Walnut, Plank, Hide, Hush }
const rgb = (s: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as [number, number, number];
/** Seven tones each, the dark first, going to the night's indigo. */
export const CITY_RAMPS: Record<string, readonly string[]> = {
  canvas: ['#20203a', '#3a3c54', '#5a5e70', '#7e838c', '#a0a5a6', '#c0c3be', '#dedfd6'],
  oil: ['#08080f', '#0f1018', '#191b26', '#262a38', '#3e475a', '#6c7e98', '#b0c6dc'],
  linen: ['#34304a', '#56526a', '#807c86', '#aaa59e', '#ccc6b6', '#e6e0ce', '#faf6e8'],
  gauze: ['#3c3852', '#605c72', '#8a8690', '#b0aca8', '#cec9be', '#e4dfd4', '#f6f2ea'],
  skin: DRAINED, arm: DRAINED_TAN, ruddy: ['#4c2c40', '#683c42', '#804b48', '#965a4e', '#ae6e58', '#c48062', '#dca680'],
  mark: [MARKS.deep, MARKS.pink, MARKS.brow, MARKS.bag, MARKS.hollow, MARKS.nose, '#4e4668'],
  trouser: ['#0c0c1a', '#161826', '#222434', '#323648', '#474c60', '#626a7e', '#8a92a4'],
  boot: ['#0b0916', '#181422', '#28212c', '#3c3134', '#584644', '#7a6460', '#a48a80'],
  cord: ['#08080f', '#101018', '#1a1a26', '#282a38', '#3c4052', '#5c6276', '#8a92a6'],
  iron: ['#10122a', '#20243c', '#383e54', '#565e74', '#7c859a', '#aab4c4', '#e4ecf4'],
  hoop: ['#0a0b16', '#14161f', '#22252f', '#343944', '#4e5562', '#78818f', '#bcc6d0'],
  ash: ['#241c2c', '#42322e', '#684c3a', '#8e6e4a', '#b0905e', '#ceb07e', '#eed6a6'],
  lignum: ['#150e1c', '#281a20', '#402a24', '#5a3c2a', '#765234', '#96704a', '#be986c'],
  dust: ['#3a3444', '#5c5460', '#807872', '#a49c88', '#c2baa2', '#dcd4be', '#f2ecdc'],
  air: ['#3a3560', '#565078', '#787090', '#9c92a6', '#c2b6ba', '#e2d8cc', '#fff8ea'],
  pink: ['#7a1058', '#c0206a', '#ff4f8a', '#ff4f8a', '#ff86aa', '#ffc4d2', '#fff4ea'],
  // (the Silent Order's: black lacquer, which has no middle: near black, and then the light on it; its black cloth and grey hem; brass; the blank mask; the hall's marble)
  lacquer: ['#08070f', '#13111c', '#242130', '#3a3648', '#585468', '#8a90aa', '#dce6f4'],
  black: ['#08070e', '#100f18', '#1a1924', '#262530', '#33323e', '#44434f', '#5a5966'],
  hem: ['#1c1b26', '#2e2d38', '#45444f', '#5e5d68', '#787782', '#94939c', '#b4b3ba'],
  brass: ['#281a1c', '#4a3220', '#6e4e26', '#94702e', '#ba943e', '#dcbc62', '#fbeeb0'],
  mask: ['#4c4864', '#746f88', '#a09bae', '#c6c2cc', '#e0dde4', '#f2f0f4', '#ffffff'],
  marble: ['#34304e', '#565270', '#7c788e', '#a29ea8', '#c2beba', '#dedad0', '#f8f4e8'],
  cap: ['#12131c', '#22242e', '#383b48', '#525663', '#6c717d', '#8a909a', '#bcc4cc'],
  gloss: ['#08070f', '#13111c', '#242130', '#3a3648', '#585468', '#8a90aa', '#dce6f4'],
  // (the old king's: the jack's undyed linen, his royal blue, his old gold, cold steel; walnut, bare planks, hide; the grey breath)
  jack: ['#2a2634', '#46424a', '#656056', '#837d6a', '#a09880', '#bbb396', '#d8d0b4'],
  royal: ['#0c1034', '#141e56', '#1e3078', '#2a469c', '#3a5fc0', '#5c84dc', '#9cbcf4'],
  gold: ['#2c1c20', '#543a22', '#806028', '#a88434', '#c8a44a', '#e2c670', '#f8eab0'],
  steel: ['#161a2c', '#2a3044', '#464e62', '#666f82', '#8892a2', '#aab4c2', '#dce4ee'],
  walnut: ['#180e18', '#301c1c', '#4c2e22', '#6a432e', '#885c3c', '#a87c54', '#d0a87c'],
  plank: ['#161018', '#2a2022', '#40322c', '#584638', '#725e48', '#8e785c', '#b09a7a'],
  hide: ['#170e18', '#2c1c1e', '#442c22', '#5e3f2c', '#7a563a', '#98724e', '#c09a70'],
  hush: ['#4a445e', '#5a5272', '#6c6486', '#7c7598', '#9890b4', '#b4aec8', '#d2cedc'],
};
const NAMES = Object.keys(CITY_RAMPS);
/** One byte a dot: 0 nothing, 1 the enemy's edge of light, 2 the seam, then their stuffs by sevens. */
export const CITY_PALETTE: readonly (readonly number[])[] = [[0, 0, 0, 0], [255, 79, 138, 110], [19, 15, 48, 255], ...NAMES.flatMap((n) => CITY_RAMPS[n].map((c) => [...rgb(c), 255]))];
export const CITY_LOOK: Look = {
  stuffs: [
    /* canvas */ { base: 0.27, gain: 0.56 }, /* oil */ { base: 0.13, gain: 0.42, shine: 0.5 }, /* linen */ { base: 0.34, gain: 0.58 }, /* gauze */ { base: 0.36, gain: 0.54 }, /* skin */ { base: 0.24, gain: 0.6 },
    /* arm */ { base: 0.2, gain: 0.62 }, /* ruddy */ { base: 0.24, gain: 0.62 }, /* mark */ { base: 0.5, gain: 0 }, /* trouser */ { base: 0.18, gain: 0.44 }, /* boot */ { base: 0.18, gain: 0.44, shine: 0.16 }, /* cord */ { base: 0.2, gain: 0.4 },
    /* iron */ { base: 0.24, gain: 0.48, shine: 0.3, edge: 0.12 }, /* hoop */ { base: 0.16, gain: 0.46, shine: 0.34, edge: 0.14 }, /* ash */ { base: 0.24, gain: 0.54 }, /* lignum */ { base: 0.2, gain: 0.56, shine: 0.12 },
    /* dust */ { base: 0.5, gain: 0 }, /* air */ { base: 0.5, gain: 0 }, /* pink */ { base: 0.5, gain: 0 },
    /* lacquer: matt */ { base: 0.16, gain: 0.4 }, /* black */ { base: 0.16, gain: 0.44 }, /* hem */ { base: 0.3, gain: 0.44 }, /* brass, dull */ { base: 0.24, gain: 0.42 }, /* mask */ { base: 0.44, gain: 0.5 }, /* marble */ { base: 0.26, gain: 0.6 }, /* cap */ { base: 0.24, gain: 0.48, shine: 0.22, tight: 30 }, /* gloss: the one or two of his plates that take the light */ { base: 0.16, gain: 0.4, shine: 0.62, tight: 60 },
    /* jack */ { base: 0.24, gain: 0.58 }, /* royal blue */ { base: 0.24, gain: 0.52 }, /* old gold */ { base: 0.24, gain: 0.42 }, /* cold steel */ { base: 0.22, gain: 0.46, shine: 0.24, tight: 40 }, /* walnut */ { base: 0.22, gain: 0.54, shine: 0.1 },
    /* planks */ { base: 0.2, gain: 0.5 }, /* hide */ { base: 0.2, gain: 0.52 }, /* breath */ { base: 0.5, gain: 0 },
  ],
  ink: 2, rim: 1, voids: [], unlit: [M.Dust, M.Air, M.Pink, M.Mark, M.Hush], colours: CITY_PALETTE, index: (m, t) => 3 + m * 7 + t,
};
/** A picture of theirs in its colours, on a canvas as the older bakes hold one. */
export function onCityCanvas(p: Picture, w: number, h: number, ax: number, ay: number): Px {
  const o = new Px(w, h);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = CITY_PALETTE[p.d[y * p.w + x]], X = x + p.x + ax, Y = y + p.y + ay; if (c[3] && X >= 0 && Y >= 0 && X < w && Y < h) o.d.set(c, (Y * w + X) * 4); }
  return o;
}
/** Where whoever looks is, from side `v`, in his own ways. */
export const eyeAt = (v: number): V3 => { const S = SIDES[v]; return [S.f[1] * 0.8660254, S.l[1] * 0.8660254, 0.5]; };

/** A FIST SHUT ROUND A HAFT: the back of the hand toward his wrist, four fingers lying side by side round it, the thumb over them from the other side. `at` the haft's middle in
 *  the hand, `axis` along it (toward the thumb), `wrist` where his arm comes from, `r` how thick the haft is. */
export function fist(o: Figure, n: string, at: V3, axis: V3, wrist: V3, r: number, size: number, m: number): void {
  o.part = `hand${n}`;
  const a = norm(axis), raw = sub(wrist, at), x = norm(sub(raw, mul(a, dot(raw, a))), [0, 0, -1]), y = cross(a, x), on = (th: number, k: number, along: number): V3 => add(add(at, mul(a, along)), add(mul(x, Math.cos(th) * k), mul(y, Math.sin(th) * k)));
  const palm = o.piece(m, o.part, {}), R = r + 0.75 * size;
  o.lump(palm, add(at, mul(x, r + 0.75 * size)), [a, y, x], [2.05 * size, 1.55 * size, 1.15 * size], { nu: 14, nv: 8 });
  for (let i = 0; i < 4; i++) {
    const along = (1.5 - i) * 0.98 * size, f = o.piece(m, o.part, { dk: i % 2 ? -0.05 : 0.05, paint: (u) => (Math.abs(u - 2.1 * size) < 0.3 ? { dk: 0.1 } : null) });
    o.tube(f, [0.55, 1.25, 2.05, 2.9, 3.6].map((th) => on(th, R, along)), [0.62, 0.66, 0.6, 0.54, 0.42].map((k) => k * size), { n: 8 });
  }
  const t = o.piece(m, o.part, { dk: 0.08 });
  o.tube(t, [on(-0.5, R, 1.5 * size), on(-1.35, R + 0.25, 1.9 * size), on(-2.2, R + 0.3, 1.2 * size), on(-2.8, R + 0.25, 0.5 * size)], [0.72, 0.68, 0.58, 0.42].map((k) => k * size), { n: 8 });
}
/** A sheet of cloth hung before him: rows of points from its top edge down, `half` how far round him it goes each way there (radians). */
export function hung(o: Figure, s: number, rows: readonly { c: V3; u: V3; v: V3; half: number; out: number }[], how: { n?: number; fold: (a: number, k: number) => number }): void {
  const N = how.n ?? 40, R = rows.map((r, i) => Array.from({ length: N + 1 }, (_, j) => { const w = (j / N) * 2 - 1, a = w * r.half, k = i / (rows.length - 1), d = add(mul(r.u, Math.cos(a)), mul(r.v, Math.sin(a))), l = Math.max(1, len(d)); return add(r.c, mul(d, 1 + (r.out + how.fold(w, k)) / l)); }));
  o.net(s, R.slice().reverse(), (i, j) => [j / N, 1 - i / (rows.length - 1)]);
}
export { lerp3, noise };
