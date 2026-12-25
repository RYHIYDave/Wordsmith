// THE SMALL THINGS: gold, the drop of life, the Ranger's traps, the key and the watch's spring that a quest asks for, the four swans of the royal house.
// They are drawn at the size they have today (`own`), most of them lying on the ground.
import { flask } from './items_anew';
import { frame, poly, ramp7, V } from './items_bench';
import type { P2, Ramp7, Smith, Thing, V3 } from './items_bench';
import { AMBER, BRASS, BRONZE, D, ICE, IRON, LIGHT, STEEL } from './items_inks';

const DARK = '#0e0a22';
/** A point of the ground as the game looks at it: right, away, up. */
const G = (x: number, away: number, up = 0): V3 => V(x, away * 0.5 + up * 0.87, -away * 0.87 + up * 0.5);
/** One coin, lying a little toward the eye: its edge in shade, its face, the light on the far rim of it. */
const coin = (s: Smith, m: number, x: number, y: number, z: number, r = 5): void => {
  const f = frame(0, x, y, z), e = (k: number, dx = 0, dy = 0): P2[] => poly(12, r * k, r * 0.62 * k, dx, dy, 15);
  s.tone(f, m, [...poly(12, r, r * 0.62, 0, 0, 15).slice(0, 6), ...poly(12, r, r * 0.62, 0, -2, 15).slice(6)].concat([[r * 0.97, -1.6]]), 2, 0, `c${x}|${y}`);
  s.tone(f, m, e(1), 5, 0.6, `c${x}|${y}`); s.tone(f, m, e(0.74, 0.3, -0.2), 4, 0.9, `c${x}|${y}`);
};
export function gold(s: Smith, q: number): void {
  const m = s.told(ramp7('#2a1230', '#5a2c28', '#9a5c1c', '#cc9026', '#ecbc3c', '#ffe27c', '#fffbe0'));
  const at: P2[] = [[[-4.6, -1.4], [4.6, -1.4], [0, 2.4]], [[-7, 2], [6.6, 2.4], [0, 6.4], [-4, -1.4], [4.4, -1], [-0.4, 3]], [[-6, 6], [6, 6.4], [-11, 0.6], [11, 0.8], [0.4, 11], [-5.6, 1.6], [5.8, 1.8], [0, 6.2], [-7, -3], [7, -3], [0, -1.6]]][q] as P2[];
  at.forEach(([x, y], i) => coin(s, m, x, y, i * 1.2));
}

/** THE DROP OF LIFE: one red drop, cut like a stone. */
export function orb(s: Smith): void {
  const f = frame(0), m = s.told(ramp7('#30081e', '#6a0c28', '#a81830', '#dc3038', '#f85c50', '#ffa088', '#fff0e4'));
  s.gem(f, m, [[0, 9], [4.4, 3.4], [6.6, -1.6], [5, -6], [0, -8], [-5, -6], [-6.6, -1.6], [-4.4, 3.4]], 2.8, 3);
}

/** A TRAP, set: a round of iron on the ground, eight teeth up, its plate in the element's colour. `q` 1: of bright steel. */
export function trap(s: Smith, q: number, el: Ramp7): void {
  const m = s.metal(q ? STEEL : IRON, { lift: q ? -0.06 : -0.02 }), plate = s.told(el, true), N = 16, R = 13;
  const ring = (nm: string, r0: number, r1: number, h: number): void => s.b.loft(nm, m, Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * 2 * Math.PI, p = (r: number, u: number): V3 => G(Math.cos(a) * r, Math.sin(a) * r, u); return [p(r1, 0), p(r1, h), p(r0, h), p(r0, 0)]; }));
  ring('jaw', R - 2.6, R, 2.4);
  for (let i = 0; i < 8; i++) { const a = (i * 45 + 22.5) * D, c = R - 1.3, p = (da: number, r: number, u: number): V3 => G(Math.cos(a + da) * r, Math.sin(a + da) * r, u); s.b.loft(s.name('tooth'), m, [[p(-0.17, c, 2), p(0, c + 1.6, 2), p(0.17, c, 2), p(0, c - 1.6, 2)], [p(0, c - 1.6, 9), p(0.01, c - 1.6, 9), p(0, c - 1.5, 9), p(0, c - 1.7, 9)]]); }
  s.stack(m, (a, h, c) => G(a, -c, h), [[0, 6.6, 6.6], [2, 6, 6]], 10);
  const top = (r: number, t: number, u: number, x = 0): void => { const c = poly(10, r, r, x, 0); for (let i = 0; i < 10; i++) { const n = c[(i + 1) % 10]; s.b.tri('plate', plate, G(x, 0, u), G(c[i][0], c[i][1], u), G(n[0], n[1], u), 0, -1, [t, 0, t, 0, t, 0]); } };
  top(4.8, 3, 2.4); top(2.8, 5, 2.8, -0.6);
}
export const ELEMENTS: Record<string, Ramp7> = { phys: ramp7('#1a1834', '#2b2856', '#46427f', '#6f6bab', '#9a96cc', '#c8c4e8', '#f4f2ff'), fire: ramp7('#3a0c28', '#6c161c', '#a83214', '#f07020', '#ffa040', '#ffd890', '#fff4d8'), frost: ICE, lightning: ramp7('#3a2c10', '#6a5410', '#a88c14', '#f0d828', '#fff060', '#fffab0', '#ffffff') };

/** THE KEY of the quest, lying on the ground: old brass, its bow three-lobed, a blue stone in it. */
export function questkey(s: Smith): void {
  const f = frame(-8), m = s.metal(BRONZE), hoop = (x: number, y: number, r: number): void => s.b.loft(s.name('bow'), m, Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 2 * Math.PI, p = (d: number, h: number): V3 => f.P(x + Math.cos(a) * (r + d), y + Math.sin(a) * (r + d), h); return [p(1.5, 0), p(0, 2.2), p(-1.4, 0), p(0, -1)]; }));
  hoop(-16, 4.4, 3.4); hoop(-16, -4.4, 3.4); hoop(-9.6, 0, 3);
  s.plate(f, m, [[-7, 2], [19, 1.8], [19, -1.8], [-7, -2]], 1, 2.6, 0);
  s.plate(f, m, [[-5, 3.2], [-2.4, 3.2], [-2.4, -3.2], [-5, -3.2]], 0.8, 3.6, 0);
  s.plate(f, m, [[10.6, -1], [10.6, -7], [13.6, -7], [13.6, -3.6], [15.6, -3.6], [15.6, -7.4], [19, -7.4], [19, -1]], 0.8, 2.8, 0);
  s.gem(f, s.told(LIGHT), poly(6, 2.4, 2.4, -14, 0), 0.9, 1, 2);
}
/** THE SPRING of the quest: a watch's spring of blue steel, wound flat, lying on the ground, its end sprung out. */
export function questspring(s: Smith): void {
  const m = s.metal(ramp7('#101a3c', '#1c2c5a', '#2e4a7c', '#4c74a0', '#7ca6c4', '#b4d4e4', '#f0fcff')), N = 40;
  const at = (i: number): [number, number] => { const t = i / N, a = (20 - t * 800) * D, r = 14 * (1 - t) + 2.4; return [Math.cos(a) * r, Math.sin(a) * r]; };
  s.b.loft('coil', m, Array.from({ length: N + 1 }, (_, i) => { const [x, y] = at(i), l = Math.hypot(x, y), p = (d: number, u: number): V3 => G(x * (1 + d / l), y * (1 + d / l), u); return [p(0.8, 0), p(0.8, 1.6), p(-0.8, 1.6), p(-0.8, 0)]; }), { cap: [true, true] });
  s.b.loft('end', m, [[13.4, 5, 0], [17.4, 5, 0.4], [19, 1.6, 0.4], [16.6, 0.4, 0.4]].map(([x, y, u]) => [G(x, y, u), G(x, y, u + 1.6), G(x + 1.6, y - 0.6, u + 1.6), G(x + 1.6, y - 0.6, u)]), { cap: [true, true] });
  s.stack(s.metal(BRASS), (a, h, c) => G(a, -c, h), [[0, 2.6, 2.6], [4.4, 2.2, 2.2]], 8);
}

/** THE SWAN of the royal house, swimming to the left: one white body with its wing raised, one long bent neck. */
function swan(s: Smith, k: number, x: number, y: number, z: number): void {
  const w = s.mat(ramp7('#2a2450', '#4e4878', '#8680a8', '#bcb6d0', '#dedaea', '#f6f4fc', '#ffffff'), { lift: 0 }), P = (p: readonly P2[]): P2[] => p.map(([a, b]) => [x + a * k, y + b * k] as P2), f = frame(0);
  s.tube(w, [[-2.4, -3.6], [-6, -1.6], [-6.4, 2], [-3.6, 4.4], [-4, 7.6], [-6.4, 8.4]].map(([a, b], i) => [x + a * k, y + b * k, z + 1.4, [1.9, 1.7, 1.5, 1.4, 1.5, 1.7][i] * k]), 6);
  s.plate(f, s.metal(AMBER), P([[-6.4, 9.6], [-10, 6.8], [-6.6, 7]]), 0.3, z + 3.4, z + 1);
  s.plate(f, w, P([[-6, -4.4], [-1, -2.4], [9.6, 1], [8.6, -5], [4, -8], [-2, -8]]), 1.6 * k, z + 3.4, z);
  s.plate(f, w, P([[-2, -3.4], [0, 4], [4.4, 9.4], [6.4, 5], [9.4, 5], [8.4, 1], [10.6, 0], [6.6, -4.6]]), 1.7 * k, z + 5.4, z + 1);
}
const HOUSE: Record<string, [Ramp7, Ramp7]> = {
  princess: [ramp7('#0a1626', '#0f2a30', '#16423c', '#205e4a', '#36845c', '#62b080', '#aee0b8'), ramp7('#2c1230', '#58283c', '#8c4a50', '#b87868', '#dcae96', '#f6dcc8', '#fffaf0')],
  prince: [ramp7('#0a0816', '#141022', '#211a32', '#322846', '#4a3c60', '#6e5e86', '#aa9cc0'), BRASS],
  queen: [ramp7('#160a30', '#28124e', '#401e74', '#5c2e9c', '#7e4cc0', '#a87ee0', '#dcc4f8'), STEEL],
  king: [ramp7('#0a1038', '#121e5c', '#1c3286', '#2c4cb0', '#4a72d4', '#84a6f0', '#ccdcfe'), BRASS],
};
export function crest(s: Smith, who: string): void {
  const [field, rim] = HOUSE[who], f = frame(0), O: P2[] = [[-13.6, 16], [13.6, 16], [13.6, -6], [9.4, -12.6], [0, -17.6], [-9.4, -12.6], [-13.6, -6]];
  s.plate(f, s.metal(rim), O, 1.8, 4, 0);
  s.plate(f, s.mat(field, { lift: -0.42 }), O.map(([x, y]) => [x * 0.8, y * 0.8] as P2), 0.6, 5, 4.2);
  swan(s, 0.94, 1, 0.6, 5.2);
}
export function card(s: Smith, who: string): void {
  const [field, rim] = HOUSE[who], f = frame(0);
  s.plate(f, s.metal(rim), [[-15.4, 10.6], [15.4, 10.6], [15.4, -10.6], [-15.4, -10.6]], 1.5, 3, 0);
  s.plate(f, s.mat(field, { lift: -0.42 }), [[-13, 8.4], [13, 8.4], [13, -8.4], [-13, -8.4]], 0.5, 4, 3.2);
  swan(s, 0.8, 0.6, -0.2, 4.2);
}
/** THE KEY on the glass (the count of keys). */
export function hudkey(s: Smith): void {
  const f = frame(-45, -1.6, 1.6), m = s.metal(BRASS);
  s.b.loft('bow', m, Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI, p = (d: number, h: number): V3 => f.P(-10 + Math.cos(a) * (4.4 + d), Math.sin(a) * (4.4 + d), h); return [p(1.9, 0), p(0, 2.6), p(-1.7, 0), p(0, -1)]; }));
  s.plate(f, m, [[-5, 1.8], [15, 1.8], [15, -1.8], [-5, -1.8]], 1, 2.6, 0);
  s.plate(f, m, [[6.4, 1], [6.4, 7], [9.4, 7], [9.4, 3.4], [11.8, 3.4], [11.8, 7.6], [15, 7.6], [15, 1]], 0.8, 2.8, 0);
}

export const REST: Record<string, Thing> = {
  ...Object.fromEntries([18, 24, 30].map((own, q) => [`gold:${q}`, { own, rim: DARK, build: (s: Smith) => gold(s, q) }])),
  orb: { own: 16, rim: DARK, build: orb },
  ...Object.fromEntries(Object.entries(ELEMENTS).flatMap(([e, r]) => [0, 1].map((q) => [`trap:${e}:${q}`, { own: 31, rim: DARK, build: (s: Smith) => trap(s, q, r) }]))),
  ...Object.fromEntries(Object.keys(HOUSE).flatMap((w) => [[`card:${w}`, { own: 33, rim: DARK, build: (s: Smith) => card(s, w) }], [`crest:${w}`, { own: 36, rim: DARK, build: (s: Smith) => crest(s, w) }]])),
  'quest:key': { own: 41, rim: DARK, build: questkey }, 'quest:spring': { own: 31, rim: DARK, build: questspring },
  // (the flask as the glass shows it, in 32 dots)
  'hud:potion': { own: 30, rim: DARK, build: (s: Smith) => flask(s) },
  key: { own: 30, rim: DARK, build: hudkey },
};
