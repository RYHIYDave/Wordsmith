// THE TURNKEY'S THREE MOVES AS STILLS:  npx tsx tools/turnkey_key_scenes.ts <out dir>     then tools/turnkey_key_scenes.py lays them over the running game's floor.
// Each picture in layers, all with his floor point at (AX, AY): `<name>_floor.png` what lies or stands behind the hero, `_him.png`, `_front.png` what stands before the hero.
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { Solid7, paint7, ramp7 } from '../src/art/anew_solid';
import { TK_K, paintTk, shrunk } from '../src/art/turnkey_key';
import { TILE3, TK_MOVES, frameOf } from '../src/art/turnkey_key_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { hash } from '../src/art/kit';
import { stage } from '../src/art/skin';
import { add } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const out = process.argv[2], C = { w: 760, h: 460, ax: 250, ay: 270 }, D = Math.PI / 180;
const save = (name: string, p: Px): void => writeFileSync(`${out}/${name}.png`, encodePng(p.w, p.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.byteLength)));
const STONE = ramp7('#0c1226', '#141e38', '#1e2d4a', '#2b4060', '#40597a', '#66829a', '#a0b8c2');
const IRON = ramp7('#06060f', '#0c0c1a', '#181a2c', '#282e44', '#465268', '#8296a8', '#d8ecf0');
const HOT = ramp7('#5a0c38', '#a0184c', '#e83c5c', '#ff6a50', '#ffa050', '#ffdc84', '#fff8dc');

/** THE LOCK in the floor round `H` (his own lengths): turned `turn` degrees, its bars up by `up` (0 to 1), its gap closed by `shut`. `hot`: the seams' light.
 * `side`: 0 what is behind the hero, 1 what is before him. */
function lock(view: 'front' | 'side' | 'frontL', H: V3, key: V3, turn: number, up: number, shut: number, hot: number, side: 0 | 1): Px {
  const st = shrunk(stage(EIGHT_VIEW[view], C.ax, C.ay, C)), b = new Solid7();
  b.fire = HOT;
  const stone = b.stuff({ ramp: STONE, gain: 1.3, lift: -0.1, whole: 4, edge: true, takes: 1 }), dark = b.stuff({ ramp: ramp7('#050510', '#050510', '#070716', '#090a1c', '#0b0c20', '#0b0c20', '#0b0c20'), takes: 0 });
  const fire = b.stuff({ ramp: HOT, takes: 0, glows: true, bold: 1.2, paint: (u, _v, tn) => Math.round(u) - tn }), iron = b.stuff({ ramp: IRON, gain: 1.6, lift: 0.02, edge: true, bold: 1.5, whole: 2, takes: 1 });
  const P = (r: number, g: number, z: number): V3 => [H[0] + Math.cos(g * D) * r * TILE3, H[1] + Math.sin(g * D) * r * TILE3, z];
  if (side === 0) {
    // (the bed: light where the flags have come apart, brighter the further it has turned)
    const N = 44, bed = (r: number, z: number): V3[] => Array.from({ length: N }, (_, j) => P(r, (j / N) * 360, z));
    b.loft('bed', dark, [bed(1.72, 0.1), bed(0.02, 0.1)]);
    // (torn: here broad, here a hair, here shut)
    const wd = (j: number, r: number): number => { const h = hash(j % N, Math.round(r * 100), 9); return h < 0.16 ? 0 : h * 0.4 + 0.6; };
    const seam = (r0: number, r1x: number, t: number): void => { for (let j = 0; j < N; j++) { const r1 = r0 + (r1x - r0) * Math.min(wd(j, r0), wd(j + 1, r0)); if (r1 - r0 > 0.01) b.quad('seam', fire, P(r0, (j / N) * 360, 0.3), P(r1, (j / N) * 360, 0.3), P(r1, ((j + 1) / N) * 360, 0.3), P(r0, ((j + 1) / N) * 360, 0.3), 0, -1, [t, 0, t, 1]); } };
    const T = 2 + 3 * hot;
    seam(1.61, 1.7, T - 2); seam(1.0, 1.13, T); seam(0.4, 0.52, T);
    const ringOf = (name: string, r0: number, r1: number, n: number, g0: number, z: number): void => {
      for (let i = 0; i < n; i++) {
        const a = g0 + (i / n) * 360 + 2.6 / r1, e = g0 + ((i + 1) / n) * 360 - 2.6 / r1, M = 5, lift = z + ((i * 7) % 3) * 0.7;
        // (each flag's outer edge broken its own way)
        const arc = (r: number, h: number): V3[] => Array.from({ length: M + 1 }, (_, k) => P(r === r1 ? r1 - 0.09 * hash(i * 9 + k, n, 4) : r, a + ((e - a) * k) / M, h));
        b.loft(`${name}${i}`, stone, [arc(r1, 0.2), arc(r1, lift), arc(r0, lift), arc(r0, 0.2)], { open: true, dk: () => ((i * 5) % 4) * 0.035 - 0.04 });
        for (const g of [a, e]) b.quad(`${name}${i}`, stone, P(r0, g, 0.2), P(r1, g, 0.2), P(r1, g, lift), P(r0, g, lift));
        b.quad(`gap${name}${i}`, fire, P(r0, e, 0.35), P(r1, e, 0.35), P(r1, e + 5.2 / r1, 0.35), P(r0, e + 5.2 / r1, 0.35), 0, -1, [T - 1, 0, T - 1, 1]);
      }
    };
    ringOf('o', 1.14, 1.62, 11, turn, 2.6); ringOf('m', 0.53, 1.0, 7, -turn * 1.5, 3.2); ringOf('c', 0.02, 0.4, 3, turn * 2, 2.6);
    // (THE SEAM from his key to the lock: a crack the light runs along)
    const n = 9, way: V3 = [H[0] - key[0], H[1] - key[1], 0], L = Math.hypot(way[0], way[1]), u: V3 = [way[0] / L, way[1] / L, 0], to = Math.min(1, hot * 1.6), S = L - 1.6 * TILE3;
    const at = (i: number): V3 => { const k = i / n, o = (i === 0 || i === n ? 0 : [3, -4, 2, 5, -3, -5, 4, -2][i - 1]); return [key[0] + u[0] * S * k - u[1] * o, key[1] + u[1] * S * k + u[0] * o, 0.4]; };
    for (let i = 0; i < n && i / n < to; i++) { const a = at(i), c = at(i + 1), w = 2.4 - 1.2 * (i / n), q: V3 = [-u[1] * w, u[0] * w, 0]; b.quad('crack', fire, add(a, q), add(c, q), add(c, [-q[0], -q[1], 0]), add(a, [-q[0], -q[1], 0]), 0, -1, [T, 0, T, 1]); }
    b.glows.push({ a: add(H, [0, 0, 3]), b: add(H, [0, 0, 5]), r: 30 * hot, k: 0.6 * hot });
  }
  // THE BARS: out of the outer seam, spiked, a hoop holding them; the gap toward him, its last bars coming round to shut it
  const n = 18, high = 66, gz = 180, open = 62 * (1 - shut);
  const zH = st.near(H);
  const tops: { g: number; p: V3 }[] = [];
  for (let i = 0; i < n; i++) {
    const g = gz + open / 2 + ((360 - open) * (i + 0.5)) / n + turn * 0, late = ((i * 7) % 5) / 5, z = high * Math.max(0, Math.min(1, up * 1.5 - late * 0.5)), p = P(1.38, g, 0), front = st.near(p) > zH;
    if (z < 2) continue;
    if (front === (side === 1)) {
      const w = 1.9, sq = (h: number, r: number): V3[] => [[r, 0], [0, r], [-r, 0], [0, -r]].map(([x, y]) => [p[0] + x, p[1] + y, h] as V3);
      b.loft(`bar${i}`, iron, [sq(0, w), sq(z - 7, w), sq(z - 6, w * 1.7), sq(z, 0.2)], {});
      b.quad(`foot${i}`, fire, P(1.32, g - 4, 0.5), P(1.45, g - 4, 0.5), P(1.45, g + 4, 0.5), P(1.32, g + 4, 0.5), 0, -1, [4, 0, 4, 1]);
    }
    if (up > 0.85) tops.push({ g, p });
  }
  for (let i = 0; i + 1 < tops.length; i++) for (const h of [high * 0.32, high * 0.78]) {
    const a = P(1.38, tops[i].g, h), c = P(1.38, tops[i + 1].g, h);
    if ((st.near([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0]) > zH) === (side === 1)) b.quad(`hoop${h}${i}`, iron, a, c, add(c, [0, 0, 3.4]), add(a, [0, 0, 3.4]), 0.04);
  }
  b.glows.push({ a: add(H, [0, 0, 1]), b: add(H, [0, 0, 3]), r: 34 * hot, k: 0.8 * hot });
  return paint7(b, st, [], C.w, C.h, null).px;
}
for (const [name, mv, i, view] of [['cut_0', 'cut', 21, 'side'], ['cut_1', 'cut', 24, 'side'], ['cut_2', 'cut', 26, 'side'], ['cut_3', 'cut', 34, 'side'],
  ['haul_0', 'haul', 33, 'front'], ['haul_1', 'haul', 39, 'front'], ['haul_2', 'haul', 49, 'front'], ['haul_3', 'haul', 64, 'front'],
  ['lock_0', 'lock', 21, 'side'], ['lock_1', 'lock', 28, 'side'], ['lock_2', 'lock', 43, 'side'], ['lock_3', 'lock', 64, 'side']] as const) {
  const fr = frameOf(TK_MOVES[mv], i), t = i / 30;
  save(`${name}_him`, paintTk(fr, EIGHT_VIEW[view], undefined, undefined, C).px);
  if (mv === 'lock' && i > 22) {
    const H: V3 = [2.9 * TILE3, 0, 0], drove = frameOf(TK_MOVES.lock, 32).key.g, k: V3 = [drove[0], drove[1], 0], q = (a: number, z: number): number => Math.max(0, Math.min(1, (t - a) / (z - a)));
    const say = [32 * q(1.06, 1.5), q(1.34, 1.62), 0.55 * q(1.7, 2.3), 0.25 + 0.75 * q(0.92, 1.5)] as const;
    save(`${name}_floor`, lock('side', H, k, say[0], say[1], say[2], say[3], 0));
    save(`${name}_front`, lock('side', H, k, say[0], say[1], say[2], say[3], 1));
  }
}
void TK_K;
