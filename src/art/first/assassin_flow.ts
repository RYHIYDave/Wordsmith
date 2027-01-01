// THE ASSASSIN'S CLOAK IN HIS MOVES. Standing and running it is reckoned cloth (assassin_cloth.ts); a blow of one picture cracks such cloth like a whip, and its points curl like fingers.
// Here every strip is laid as it streams: out of its place on the shoulders, along his back as far as his hips, then the way the air takes it: down, and against his own haste; what the top does
// now the foot does a moment after (`LATE`), so a wave runs down it, and it always ends in one clean point. Nothing of it goes through him or under the floor.
//   `Cape`: open 0..1 the cloak thrown open like wings, its edge in his fists, the jade looking ahead;  wrap 0..1 shut all round him;  long: so much of its length;  air: what blows it besides
import { ALONG, LINES, POINTS, ROWS, WHOLE } from './assassin_cloth';
import type { Hang, Rod } from './assassin_cloth';
import { clothNow, edgeOf } from './assassin';
import { AF_BODY as B } from './assassin_bones';
import { add, at3, clamp, dot, len, lerp3, mul, norm, sub } from './assassin_paint';
import type { V3 } from './assassin_paint';
import type { Skeleton } from '../skeleton';

export interface Cape { open?: number; wrap?: number; /** its hem blown up from within, so that the jade is seen */ lift?: number; long?: number; air?: V3; floats?: number; /** (open) how far its foot swings behind him, 1 as far as it goes; below 0 before him */ swing?: number; /** (open) where something has flown into it: how far to his left (1: at that fist), how far down (1: the hem), how hard just now */ caught?: readonly (readonly [number, number, number])[] }
const H = 1 / 120, LATE = 0.0055, D = Math.PI / 180, COLS = POINTS.length * LINES;
/** Along his arm, from the shoulder to beyond the fist. */
const arm = (s: Skeleton, left: boolean, k: number): V3 => { const a = left ? s.shoulderL : s.shoulderR, e = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR; return k < 0.5 ? lerp3(a, e, k * 2) : lerp3(e, h, k * 2 - 1); };
/** SHUT ALL ROUND HIM: where a curtain hangs that lies over all of him, limbs and all: column by column round an upright line through him, never nearer to it than what is inside. */
function curtain(s: Skeleton, rods: readonly Rod[], t: number, c: Cape): V3[][] {
  const dots: [V3, number][] = rods.flatMap((r) => Array.from({ length: 7 }, (_, i) => [lerp3(r.a, r.b, i / 6), r.ra + ((r.rb - r.ra) * i) / 6] as [V3, number])), up0 = s.neck[2] - 1.5, rows: V3[][] = Array.from({ length: ROWS }, () => []), lift = c.lift ?? 0;
  for (let j = 0; j < COLS; j++) {
    const sd = 1 - 2 * ALONG[j], a = (180 - sd * 174) * D, yaw = Math.atan2(s.chest[0][1], s.chest[0][0]), x = Math.cos(a + yaw), y = Math.sin(a + yaw), long = Math.max(8, (up0 - 1.2) * Math.min(1, ([0.84, 1, 0.8, 1, 0.86, 1, 0.78][Math.floor(j / LINES)]) * (c.long ?? 1)));
    let r = 0;
    for (let i = 0; i < ROWS; i++) {
      const k = i / (ROWS - 1), low = clamp((i - 3) / (ROWS - 4)), z = up0 - long * k + lift * 9 * low * low, m = clamp((up0 - z) / Math.max(1, up0 - s.pelvis[2])), cx = s.neck[0] + (s.pelvis[0] - s.neck[0]) * m * 0.7, cy = s.neck[1] + (s.pelvis[1] - s.neck[1]) * m * 0.7;
      let most = i === 0 ? 7 : 8;
      for (const [p, rad] of dots) { const dz = p[2] - z; if (dz < -rad - 2 || dz > 15 + rad) continue; const sideways = Math.abs(-(p[0] - cx) * y + (p[1] - cy) * x); if (sideways < rad + 5) most = Math.max(most, (p[0] - cx) * x + (p[1] - cy) * y + rad + 2); }
      r = i === 0 ? 7.5 : Math.min(r + 7.5, Math.max(r - 1.2, most));
      const ply = ((j % LINES) - 1 === 0 ? 1.1 : -0.6) * low, go = r + ply - 3.5 * low * low * (1 - lift) + lift * 9 * low ** 2 + (c.floats ?? 1) * 1.1 * low * Math.sin(t * 2.6 - i * 0.5 + Math.floor(j / LINES) * 2.1);
      rows[i].push([cx + x * go - 5 * low * low, cy + y * go, z]);
    }
  }
  return rows;
}
/** How far each of its columns is torn at the hem, dots. */
const TORN = [4, 0, 6, 1, 9, 2, 0, 7, 1, 4, 0, 8, 2, 0, 5, 1, 7, 0, 3, 1, 5];
/** THROWN OPEN: ONE BROAD CLOTH between his two fists, behind him. Its upper edge hangs in a bow from each shoulder to the fist; it falls in a few large calm folds nearly to the floor, a little lifted outward,
 *  and only its hem is torn. `beat`: where it is in its slow breath (radians); `swung`: how far it swung so many seconds ago (its foot comes after its top). */
function spread(s: Skeleton, beat: number, now: Cape, swung: (late: number) => number): V3[][] {
  const cf = norm([s.upper[0][0], s.upper[0][1], 0], [1, 0, 0]), rows: V3[][] = Array.from({ length: ROWS }, () => []), mid = lerp3(s.shoulderL, s.shoulderR, 0.5);
  for (let j = 0; j < COLS; j++) {
    const sd = 1 - 2 * ALONG[j], far = clamp((Math.abs(sd) - 0.2) / 0.8), sh = sd > 0 ? s.shoulderL : s.shoulderR, ha = sd > 0 ? s.handL : s.handR, out = norm([ha[0] - mid[0], ha[1] - mid[1], 0], [0, 1, 0]);
    const at: V3 = far > 0 ? lerp3(sh, ha, far) : lerp3(mid, sh, Math.abs(sd) / 0.2), top: V3 = add(add(at, [0, 0, 1.5 - 30 * far * (1 - far)]), mul(cf, -3 - 5 * (1 - far)));
    const hem = 6 + 15 * Math.abs(sd) ** 2.6 + TORN[j] * 1.15 + 1.2 * Math.sin(beat + sd * 2);
    for (let i = 0; i < ROWS; i++) {
      const k = i / (ROWS - 1), low = k ** 0.55, fold = 5.4 * low * Math.sin(ALONG[j] * Math.PI * 2 * 3 + 0.35 * Math.sin(beat - k * 2)) + 1.3 * low * Math.sin(beat - k * 2.4 + sd * 3);
      // (it swings: its foot goes the farthest, and is lifted by it; it billows between; and it gives where a dagger has flown into it)
      const w = swung(k * 0.075), dent = (now.caught ?? []).reduce((v, [x, y, h]) => v + h * Math.exp(-(((sd - x) / 0.3) ** 2) - ((k - y) / 0.3) ** 2), 0);
      const back = -7 * Math.sin(Math.PI * k * 0.8) * (1 - 0.5 * far) * (1 + 0.8 * w) + fold * (1 - 0.35 * Math.abs(w)) - 15 * w * k ** 1.6 - 15 * dent;
      rows[i].push(add(add([top[0], top[1], top[2] + (hem + 7 * Math.abs(w) * k - top[2]) * k + 4 * dent * k], mul(cf, back)), mul(out, far * (11 * k ** 1.3 + 9 * Math.abs(w) * k ** 1.5 + 1.6 * low * Math.sin(beat - k * 2)))));
    }
  }
  return rows;
}
function pushed(p: V3, out: V3, rods: readonly Rod[], more: number): V3 {
  let a = p;
  for (const r of rods) {
    const ab = sub(r.b, r.a), t = Math.max(0, Math.min(1, dot(sub(a, r.a), ab) / (dot(ab, ab) || 1))), c = lerp3(r.a, r.b, t), rad = r.ra + (r.rb - r.ra) * t + more, o = sub(a, c), l = len(o);
    if (l < rad) a = l < 1e-3 ? add(c, mul(out, rad)) : add(c, mul(o, rad / l));
  }
  return a;
}
/** The cloak of `n` pictures, `fps` a second: `at` his bones at a moment (before 0: what he comes out of), `cape` how he wears it, `gone` how far the game has carried him. */
export function flowing(n: number, fps: number, at: (t: number) => Skeleton, cape: (t: number) => Cape, gone: (t: number) => number = () => 0, lap = 0, before = lap ? Math.ceil(0.7 / lap) * lap : 0.7): Hang[] {
  // (what goes round breathes in whole rounds)
  const beat = (f: number): number => (lap ? (Math.PI * 2 * Math.max(1, Math.round((f * lap) / (Math.PI * 2)))) / lap : f);
  const out: Hang[] = [], past: { t: number; w: V3 }[] = [];
  let w: V3 = [-0.45, 0, -1], v: V3 = [0, 0, 0], was = at(-before).neck, g0 = gone(-before);
  const step = (t: number): void => {
    const nk = at(t).neck, g = gone(t), sp: V3 = mul([nk[0] - was[0] + g - g0, nk[1] - was[1], nk[2] - was[2]], 1 / H), q = len(sp), air = cape(t).air ?? [-0.62, 0.1, 0.1], fast = Math.min(1, q / 420);
    was = nk; g0 = g;
    const b = add(add([0, 0, -1 + 0.75 * fast], air), q > 1 ? mul(sp, -Math.min(3.2, q / 150) / q) : [0, 0, 0]), want: V3 = [Math.min(-0.1, b[0]), b[1] * 0.6, Math.min(0.15, b[2])];
    // (it is up in a picture or two, and comes down slowly)
    const K = len(want) > len(w) ? 1500 : 150, C = len(want) > len(w) ? 44 : 20;
    v = add(v, mul(sub(mul(sub(want, w), K), mul(v, C)), H)); w = add(w, mul(v, H)); if (w[0] > 0) w = [0, w[1], w[2]];
    past.push({ t, w });
  };
  const then = (t: number): V3 => { const i = Math.max(0, Math.min(past.length - 1, Math.round((t + before) / H))); return past[i].w; };
  const N = Math.round((before + (n - 1) / fps) / H);
  for (let i = 0; i <= N; i++) step(-before + i * H);
  for (let f = 0; f < n; f++) {
    const t = f / fps, s = at(t), c = cape(t), open = clamp(c.open ?? 0), wrap = clamp(c.wrap ?? 0), now = clothNow(s, [0, 0, 0]), e = edgeOf(s), [cf, cl, cu] = s.upper, spine = norm(sub(s.pelvis, s.neck)), rods = open > 0.3 ? now.rods.slice(0, 7) : now.rods;
    const top: V3[] = [], way: V3[] = [];
    for (let j = 0; j < COLS; j++) {
      const k = ALONG[j], sd = 1 - 2 * k, left = sd > 0, a = (180 - sd * (82 + 88 * wrap)) * D, cc = Math.cos(a), sn = Math.sin(a);
      let p = e.top[j], o = e.out[j];
      if (wrap > 0) { const q = at3(s.neck, cf, cc * (B.ribDeep + 3) + 1, cl, sn * (B.shoulderHalf + 4.5), cu, -2.2 - Math.abs(sn) ** 3 * 1.5); p = lerp3(p, q, wrap); o = norm(at3([0, 0, 0], cf, cc, cl, sn)); }
      if (open > 0) {
        const far = clamp((Math.abs(sd) - 0.22) / 0.78), q = far > 0 ? add(arm(s, left, far * 1.0), at3([0, 0, 0], cu, 0.5, cf, -2.2)) : p;
        p = lerp3(p, q, open);
      }
      top.push(p); way.push(o);
    }
    const rows: V3[][] = [top.slice()];
    for (let i = 1; i < ROWS; i++) {
      const d0 = then(t - i * LATE), row: V3[] = [];
      for (let j = 0; j < COLS; j++) {
        const st = Math.floor(j / LINES), sd = 1 - 2 * ALONG[j], ln = j % LINES, nx = ln === 0 ? Math.max(0, st - 1) : ln === LINES - 1 ? Math.min(POINTS.length - 1, st + 1) : st, L = (((POINTS[st].long * (1 - open / 2) + (POINTS[nx].long * open) / 2) * (c.long ?? 1.12)) * (1 + 0.12 * wrap) * (1 - (ln === 1 ? 0 : 0.14 * open))) / (ROWS - 1), up = rows[i - 1][j], low = clamp((i - 2) / (WHOLE + 1));
        const breath = (c.floats ?? 1) * 0.13 * low * Math.sin(t * beat(2.3 + 0.3 * st) - i * 0.5 + (open > 0 ? ALONG[j] * 12 : st * 1.9));
        // (along his back first; where he is bent low the cloak lies on him and leaves him at his hips)
        let d = norm(d0);
        const lie = (1 - low) * (1 - wrap * 0.6);
        d = norm(add(mul(d, 0.45 + low), mul(add(spine, mul(s.upper[0], -0.16)), 1.15 * lie)));
        d = norm(add(d, add(mul(cl, sd * (0.16 + 0.2 * low) * (1 - wrap)), mul(way[j], 0.05 + breath))));
        if (wrap > 0) { const o = 0.1 + 1.5 * (c.lift ?? 0) * low * low; d = norm(lerp3(d, norm([way[j][0] * o, way[j][1] * o, -1 + 0.5 * (c.lift ?? 0) * low]), wrap * (1 - 0.35 * low * (1 - (c.lift ?? 0))))); }
        if (open > 0) {
          // (a wing: each strip a rib of it, the outer ones flung out and back; the air fills it between)
          const fan = Math.abs(sd) ** 1.2, outw = mul(cl, Math.sign(sd)), rib = norm(add(add(mul(outw, 0.95 * fan), [0, 0, -1 + 0.55 * fan]), mul(s.upper[0], -0.16 - 0.5 * low * (1 - fan * 0.5))));
          d = norm(lerp3(d, norm(add(rib, mul(sub(d0, [-0.3, 0, -1]), 0.3 * low))), open * 0.93));
        }
        let p = add(up, mul(d, L * (1 + open * (0.12 + 0.55 * Math.abs(sd) ** 2))));
        p = pushed(p, way[j], rods, 0.5 + (i < 7 ? 0 : 0.4));
        if (p[2] < 0.9) p = [p[0] + d[0] * L * 0.3, p[1] + d[1] * L * 0.3, 0.9];
        row.push(p);
      }
      rows.push(row);
    }
    if (open > 0) { const q = spread(s, t * beat(2.6) + 0.6, c, (late) => cape(t - late).swing ?? 0); rows.forEach((r, i) => { rows[i] = r.map((p, j) => lerp3(p, q[i][j], open)); }); }
    if (wrap > 0) { const q = curtain(s, now.rods, (t * beat(2.6)) / 2.6, c); out.push(rows.map((r, i) => r.map((p, j) => lerp3(p, q[i][j], wrap)))); continue; }
    out.push(rows);
  }
  return out;
}
