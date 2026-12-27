// WHAT THE ASSASSIN LEAVES IN THEM AND ON THE FLOOR (heroesfirst): the cut he has gone through somebody with, the nick of his first two blows, the scratch his blade leaves on the stone.
//   THE CUT  a black line with an edge of jade, there at once, as long as three men are broad, a hair at both ends. For a sixth of a second it only stands there: nobody knows it yet. THEN IT OPENS: black gapes,
//            jade and white run along its lips, and it is torn away from its middle outward.
//   Every one lies `way`/12 of a half round from straight across, turning down to the right.
import { Px, rgba } from '../../engine/px';
import { hash } from '../kit';

const C = (h: string): [number, number, number] => rgba(h).slice(0, 3) as unknown as [number, number, number];
const NIGHT = C('#05060f'), DEEP = C('#0c1424'), J = ['#0f665f', '#1a9577', '#34d08e', '#a4f8c0', '#f4fff6'].map(C);
export const WAYS12 = 12;
/** The pictures of the cut: `SHUT` of them it stands, a hair; then it opens. */
export const THROUGH = { w: 216, h: 216, ax: 108, ay: 108, shut: 2, frames: 8 };
const put = (p: Px, x: number, y: number, c: readonly number[]): void => { if (x < 0 || y < 0 || x >= p.w || y >= p.h) return; const i = (y * p.w + x) * 4; p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = 255; };
export function paintThrough(way: number, i: number): Px {
  const p = new Px(THROUGH.w, THROUGH.h), a = (way / WAYS12) * Math.PI, c = Math.cos(a), s = Math.sin(a);
  // [half its length, half its breadth, how much of it is torn away]
  const [half, wide, torn] = ([[74, 2.6, 0], [84, 1.7, 0], [92, 10, 0], [100, 14, 0], [104, 11, 0.2], [106, 8, 0.42], [107, 5, 0.66], [108, 3, 0.84]] as const)[i];
  for (let Y = 0; Y < p.h; Y++) for (let X = 0; X < p.w; X++) {
    const dx = X + 0.5 - p.w / 2, dy = Y + 0.5 - p.h / 2, u = (dx * c + dy * s) / half;
    if (Math.abs(u) >= 1) continue;
    // (a little bowed, as a blade goes; the two lips not alike: one swells before the other)
    const v = -dx * s + dy * c - 3.4 * (0.5 - u * u), swell = (1 - Math.abs(u) ** 1.25) * (1 + 0.16 * Math.sin(u * 7 + way)), up = wide * swell, dn = wide * 0.72 * (1 - Math.abs(u - 0.08) ** 1.35 / 1.1);
    const lip = v < 0 ? up : Math.max(0, dn), d = lip - Math.abs(v);
    if (d < (i < 2 ? -0.4 : 0)) continue;
    const n = Math.floor((u * half + v * 0.8) / 13), near = 1 - Math.abs(u);
    if (torn && (near * 0.75 + hash(n + 50, way, 3) * 0.4 < torn * 0.7 || near > 1 - torn * 0.75 + hash(n + 90, way, 5) * 0.2 )) continue;
    // the edge is light: broadest on the side it was struck from; within it nothing but night
    const edge = i < 2 ? 1.2 : i < 4 ? 2.6 : 2, bright = i === 2 ? 1 : i === 3 ? 0 : -1, t = d < edge ? Math.max(0, Math.min(4, (d < edge * 0.5 ? 2 : 3) + bright + (v < 0 ? 0 : -1) + (near > 0.55 ? 0 : -1) + (i < 2 ? 1 : 0))) : -1;
    put(p, X, Y, t >= 0 ? J[t] : d < edge + 2 ? DEEP : NIGHT);
  }
  return p;
}
/** THE NICK of a plain blow: small, black with a jade lip, over in four pictures. */
export const NICK = { w: 84, h: 84, frames: 4 };
export function paintNick(way: number, i: number): Px {
  const p = new Px(NICK.w, NICK.h), a = (way / WAYS12) * Math.PI, c = Math.cos(a), s = Math.sin(a), [half, wide, torn] = ([[34, 5.4, 0], [39, 4.2, 0], [41, 2.8, 0.4], [42, 1.6, 0.75]] as const)[i];
  for (let Y = 0; Y < p.h; Y++) for (let X = 0; X < p.w; X++) {
    const dx = X + 0.5 - p.w / 2, dy = Y + 0.5 - p.h / 2, u = (dx * c + dy * s) / half;
    if (Math.abs(u) >= 1) continue;
    const v = -dx * s + dy * c - 2.6 * (0.5 - u * u), w = wide * (1 - Math.abs(u) ** 1.3), d = w - Math.abs(v), n = Math.floor((u * half + v) / 8);
    if (d < 0 || (torn && hash(n + 60, way, 9) * 0.6 + (u + 1) * 0.35 < torn)) continue;
    const t = d < 1.8 ? (v < 0 ? (i < 2 ? 4 : 3) : 2) : -1;
    put(p, X, Y, t >= 0 ? J[t] : NIGHT);
  }
  return p;
}
