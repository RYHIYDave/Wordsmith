// THE CLERIC AS A JOINTED FIGURE: capsules, a rough habit, a rough veil, her flail and her pane; to pose her blows on before she is painted. `flat`: one black shape.
import { Px } from '../../src/engine/px';
import { stage, hull } from '../../src/art/skin';
import type { Stage } from '../../src/art/skin';
import { turnedStage, WU_SPIN } from '../../src/art/warrior_up';
import type { WuSide } from '../../src/art/warrior_up';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { Build, V3 } from '../../src/art/skeleton';
import { clamp, HEAD } from '../../src/art/first/cleric_flail';
import type { Pose } from '../../src/art/first/cleric_flail';
export const CV = { w: 520, h: 380, ax: 260, ay: 260 };
type C = [number, number, number];
const T = { skin: [236, 176, 140] as C, habit: [58, 76, 122] as C, steel: [150, 168, 204] as C, veil: [70, 54, 110] as C, linen: [220, 222, 230] as C, iron: [170, 176, 206] as C, haft: [146, 92, 60] as C, chain: [122, 122, 158] as C, boot: [150, 96, 60] as C, far: [44, 58, 98] as C, pane: [120, 220, 232] as C };
export function wire(p: Pose, B: Build, side: WuSide, flat = false): Px {
  const st: Stage = turnedStage(stage('front', CV.ax, CV.ay, CV), WU_SPIN[side].spin), o = new Px(CV.w, CV.h), Z = new Float32Array(CV.w * CV.h).fill(-1e9), s = p.s;
  const put = (x: number, y: number, z: number, c: C, k = 1): void => {
    if (x < 0 || y < 0 || x >= CV.w || y >= CV.h) return;
    const i = y * CV.w + x; if (z < Z[i]) return; Z[i] = z;
    const q = flat ? [16, 14, 30] : c.map((v) => Math.min(255, Math.round(v * k)));
    o.d[i * 4] = q[0]; o.d[i * 4 + 1] = q[1]; o.d[i * 4 + 2] = q[2]; o.d[i * 4 + 3] = 255;
  };
  const cap = (a: V3, b: V3, ra: number, rb: number, c: C): void => {
    const [ax, ay] = st.at(a), [bx, by] = st.at(b), za = st.near(a), zb = st.near(b), R = Math.max(ra, rb) + 1, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.max(ay, by) + R; y++) for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R; x++) {
      const u = l2 < 1e-6 ? 0 : clamp(((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / l2), ex = x + 0.5 - ax - dx * u, ey = y + 0.5 - ay - dy * u, r = ra + (rb - ra) * u, d = Math.hypot(ex, ey);
      if (d > r) continue;
      const n = (-ex * 0.55 - ey * 0.8) / Math.max(1, r); put(x, y, za + (zb - za) * u + Math.sqrt(r * r - d * d), c, n > 0.25 ? 1.22 : n > -0.35 ? 1 : 0.7);
    }
  };
  const poly = (P: readonly (readonly [number, number])[], z: number, c: C, k = 1): void => {
    const x0 = Math.floor(Math.min(...P.map((q) => q[0]))), x1 = Math.ceil(Math.max(...P.map((q) => q[0]))), y0 = Math.floor(Math.min(...P.map((q) => q[1]))), y1 = Math.ceil(Math.max(...P.map((q) => q[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let on = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y + 0.5 !== P[j][1] > y + 0.5 && x + 0.5 < ((P[j][0] - P[i][0]) * (y + 0.5 - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on;
      if (on) put(x, y, z, c, k);
    }
  };
  // legs, boots
  for (const [S, c] of [['L', T.steel], ['R', T.steel]] as const) {
    cap(s[`hip${S}`], s[`knee${S}`], B.legR[0], B.legR[1], T.habit); cap(s[`knee${S}`], s[`ankle${S}`], B.legR[1] + 0.6, B.legR[2] + 0.6, c); cap(s[`heel${S}`], s[`toe${S}`], 3, 2.6, T.boot); cap(s[`ankle${S}`], s[`toe${S}`], 3.2, 2.2, T.boot);
  }
  // the habit: rows down both legs, one hull from row to row, left behind by the lag
  const hipM = mul(add(s.hipL, s.hipR), 0.5), rows: V3[][] = [];
  const leg = (S: 'L' | 'R', a: number): V3 => (a < 0.5 ? lerp3(s[`hip${S}`], s[`knee${S}`], a * 2) : lerp3(s[`knee${S}`], s[`ankle${S}`], (a - 0.5) * 2));
  for (const k of [0, 0.25, 0.5, 0.75, 0.88]) {
    const row: V3[] = [], l = mul(p.lag, k ** 1.4 * 1.7), r = 4 + 4.6 * k + p.fling * k;
    for (const S of ['L', 'R'] as const) for (let a = 0; a < 8; a++) { const q = leg(S, k), an = (a * Math.PI) / 4; row.push(add(add(q, l), [Math.cos(an) * r, Math.sin(an) * r, 0])); }
    if (k < 0.3) for (let a = 0; a < 8; a++) { const an = (a * Math.PI) / 4; row.push(add(add(hipM, [0, 0, 4 - k * 40]), add(mul(s.hips[0], Math.cos(an) * (B.pelvisDeep + 2)), mul(s.hips[1], Math.sin(an) * (B.pelvisHalf + 2))))); }
    rows.push(row);
  }
  for (let i = 0; i + 1 < rows.length; i++) poly(hull([...rows[i], ...rows[i + 1]].map((q) => st.at(q) as [number, number])) as [number, number][], st.near(add(hipM, [0, 0, -10])) + 6 - i, i % 2 ? T.far : T.habit);
  // trunk
  cap(s.pelvis, s.waist, B.pelvisHalf + 1, B.waistHalf + 1, T.habit); cap(s.waist, s.ribs, B.waistHalf + 1, B.ribHalf + 1, T.steel); cap(s.ribs, s.neck, B.ribHalf + 2, B.ribHalf, T.steel);
  cap(s.shoulderL, s.shoulderL, 7, 7, T.steel); cap(s.shoulderR, s.shoulderR, 7, 7, T.steel);
  for (const S of ['L', 'R'] as const) { cap(s[`shoulder${S}`], s[`elbow${S}`], B.armR[0] + 0.8, B.armR[1] + 0.6, T.habit); cap(s[`elbow${S}`], s[`hand${S}`], B.armR[1] + 0.8, B.armR[2] + 0.4, T.steel); cap(s[`hand${S}`], s[`hand${S}`], 4, 4, T.skin); }
  // head and veil
  cap(s.neck, s.head, 4, 4, T.linen); cap(add(s.head, mul(s.face[0], 1.6)), add(s.head, mul(s.face[2], -2)), B.headR[1] * 1.05, B.headR[1] * 0.9, T.skin);
  const back = add(s.head, add(mul(s.face[0], -2), mul(s.face[2], 1.6))); cap(back, back, B.headR[2] * 1.18, B.headR[2] * 1.18, T.veil);
  let q = back, d: V3 = norm(add(mul(s.face[0], -0.9), [0, 0, -0.6]));
  for (let i = 0; i < 6; i++) { const v = norm(add([0, 0, -1 + 0.02 * len(p.veil)], add(mul(p.veil, 0.17), mul(s.face[0], -0.35)))); d = norm(add(mul(d, 0.45), mul(v, 0.55))); const n = add(q, mul(d, 6)); cap(q, n, 6 + i * 0.7 - (i > 3 ? (i - 3) * 1.8 : 0), 6.6 + i * 0.7 - (i > 2 ? (i - 2) * 1.8 : 0), T.veil); q = n; }
  // the flail
  cap(add(s.handR, mul(p.haft, p.both > 0.3 ? -14 : -5)), p.tip, 1.9, 2.1, T.haft);
  for (let i = 0; i + 1 < p.chain.length; i++) if (flat || i % 2 === 0) cap(p.chain[i], p.chain[i + 1], 1.6, 1.6, T.chain); else cap(p.chain[i], p.chain[i + 1], 0.9, 0.9, T.chain);
  cap(p.iron, p.iron, HEAD, HEAD, T.iron);
  const ax = [p.up, norm(cross(p.up, [0.3, 0.8, 0.2])), norm(cross(p.up, cross(p.up, [0.3, 0.8, 0.2])))] as V3[];
  for (const a of ax) for (const k of [1, -1]) if (!(a === p.up && k === 1)) cap(add(p.iron, mul(a, k * (HEAD - 2))), add(p.iron, mul(a, k * (HEAD + 6))), 3.4, 0.6, T.iron);
  void sub; void dot;
  // the pane
  if (p.pane.s > 0.1) {
    const f = norm([Math.max(0.2, s.handL[0] - s.shoulderL[0]), (s.handL[1] - s.shoulderL[1]) * 0.35, 0]), l: V3 = [-f[1], f[0], 0], h = 14 * p.pane.s * (1 + p.pane.grown), t = 44 * p.pane.s * (1 + p.pane.grown), c = add(s.handL, mul(f, 5));
    const P = ([[-1, 0.42], [0, 0.55], [1, 0.42], [0.9, -0.1], [0, -0.6], [-0.9, -0.1]] as const).map(([u, v]) => { const q3 = add(add(c, mul(l, u * h)), [0, 0, v * t]); return st.at([q3[0], q3[1], Math.max(1, q3[2])]) as [number, number]; });
    poly(P, st.near(c) + 2, T.pane, 0.8 + 0.4 * p.pane.flare);
  }
  return o;
}
