// THE HOLLOW STAG PAINTED ANEW IN HIS ENTRANCE (tools/stag_anew_scene_bake.ts; godot/scripts/boss_cines/stag.gd, class Painted). The scene is the one he has: its times,
// his way out of the split tree, every hoof's spot (art/stag_rear_move.ts figureAt); he alone is painted again, by his fight's own painter: the boss of the scene IS
// the boss of the fight. In the tree the ribs lie shut; THE GREAT EYE OPENS AS HE REARS, and that is the light that falls on the hero; at the end he stands as his
// fight's first picture has him.
import { Px } from '../engine/px';
import { along } from './anew_solid';
import { hash } from './kit';
import { BULL_CANVAS, LEFT, RIGHT, STAND, bullBones, cat, clamp, mixn, paintBull, sm } from './stag_bull';
import type { Bones, Bull } from './stag_bull';
import { mixBull, poseAt, runLoose } from './stag_bull_moves';
import type { Solid7 } from './anew_solid';
import type { Rear } from './stag_rear';
import { R, drawnAt, figureAt, reared, rootAt } from './stag_rear_move';
import { CANVAS, PROJ, T, treeRoot } from './stag_scene_move';
import { EIGHT_VIEW } from './facings_turn';
import { viewOf } from './hollow_stag';
import { add, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = 180 / Math.PI;
/** The scene's floor dots to his own lengths, along the ground (up they are the same). */
const G = Math.sqrt(3) / 2;
const st = (a: number, b: number, t: number): number => sm((t - a) / (b - a));
const ang = (x: number, y: number): number => Math.atan2(y, x) * D;
const near = (a: number): number => ((a + 540) % 360) - 180;

/** (his haunches as the scene's figure has them, standing: how high) */
let RUMP = 0;
export interface SceneBull extends Bull { eyes: number; at: V3 }
/** HIS POSE at `t` seconds of the scene, along himself; and his place. He is twice the scene's own figure: every hoof stands on its spot there, moved out by as much as he is longer. */
export function scenePose(t: number): SceneBull {
  RUMP ||= figureAt(T.end).rump[1];
  const S: Rear = figureAt(t), r = rootAt(t), k = S.tilt ?? 0.16, up = reared(t);
  const lean = ang(S.withers[0] - S.rump[0], S.withers[1] - S.rump[1]), pitch = -(lean - 4);
  const flat = (p: readonly number[]): V3 => [p[0] * G, -p[2] * G, p[1] - (k - 0.5) * p[2]];
  const feet: V3[] = [], fold: number[] = [];
  [S.foreNear, S.foreFar, S.hindNear, S.hindFar].forEach((L, i) => {
    const tip = flat(L[L.length - 1]), j = flat(L[i < 2 ? 1 : 2]), rest = i < 2 ? ang(21, -2.2) : ang(23.5, -6.2);
    feet.push([tip[0] + (i < 2 ? 8 : -40), tip[1] * 1.9, Math.max(0, tip[2] - 1) * (i < 2 ? 1.5 : 1.2)]);
    fold.push(near(ang(j[2] - tip[2], j[0] - tip[0]) - rest) * 0.8);
  });
  const neckUp = ang(S.poll[0] - S.withers[0], S.poll[1] - S.withers[1]), nose = ang(S.nose[0] - S.poll[0], S.nose[1] - S.poll[1]);
  const wake = st(R.go - 0.05, R.up - 0.06, t), jolt = t > T.hit ? Math.exp(-(t - T.hit) * 6) : 0, coil = st(R.gather, R.go, t) * (1 - st(R.go, R.go + 0.2, t)), bend = 16 * coil - 15 * up + 20 * jolt;
  const P0: Bull = {
    ...STAND, x: 0, z: 0, pitch, roll: ((S.sway?.[0] ?? 0) - (S.sway?.[1] ?? 0)) * 0.6, bend, twist: 0, neck: [clamp(-33 - (neckUp - 58) - pitch - bend / 2, -50, 34), 0], reach: 1 + 0.1 * up,
    head: [-clamp(ang(Math.max(6, S.nose[0] - S.poll[0]), S.nose[2] - S.poll[2]), -30, 30) * 0.6 - 24 * up, clamp(-17 - nose - pitch - bend / 2, -40, 60), S.crownRoll ?? 0],
    feet, fold, lid: 1 - wake, glow: 0.2 + 2.0 * wake - 0.8 * st(T.low, T.end, t), jaw: (S.jaw ?? 0) * 1.1, spread: 0.9 * up - 0.3 * coil, white: 0,
  };
  const h = bullBones(P0).W([-58, 0, 60]), P: Bull = { ...P0, x: S.rump[0] * G - 30 - h[0], z: 60 * (S.rump[1] / RUMP) - h[2] }, more = { eyes: S.eyes ?? 0, at: [r.x * G, -r.near * G, 0] as V3 };
  // (in the tree he holds his head up in the top of the split, his crown its boughs; and brings it down as it opens)
  const hid = 1 - st(T.open - 0.1, T.falls[1] - 0.2, t);
  if (hid > 0) {
    const Q: Bull = { ...P, neck: [mixn(P.neck[0], -62, hid), 0], head: [0, mixn(P.head[1], 34, hid), P.head[2]] }, a = bullBones(Q).H.at, look = viewOf(EIGHT_VIEW.side).at, o = look([0, 0, 0]), kx = look([1, 0, 0])[0] - o[0], kz = o[1] - look([0, 0, 1])[1], [rx, ry] = drawnAt(r), [tx, ty] = PROJ(treeRoot('r').x, treeRoot('r').y), dx = ((tx + 4 - rx) / kx - a[0]) * hid;
    return { ...Q, x: Q.x + dx, z: Q.z + ((ry - ty + 84) / kz - a[2]) * hid, feet: Q.feet.map((f): V3 => [f[0] + dx, f[1], f[2]]), ...more };
  }
  // (and he stands as his fight begins)
  const q = st(T.stand + 0.05, T.end - 0.02, t);
  return { ...(q <= 0 ? P : mixBull(P, poseAt('idle', 0), q)), ...more };
}

/** The boughs of the split tree that still grow on his antlers, before they break off one by one. */
function boughs(b: Solid7, m: Record<string, number>, B: Bones, n: number): void {
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1, C = s > 0 ? LEFT : RIGHT, g = C[(i * 3) % C.length], h = (j: number): number => hash(i, j, 111), a = cat(g.p, 0.3 + 0.6 * h(7)), d: V3 = norm([h(1) - 0.5, s * (0.2 + 0.7 * h(2)), 0.35 + 0.6 * h(3)]), L = 24 + 18 * h(4);
    const q = [a, add(a, mul(d, L * 0.5)), add(a, add(mul(d, L), [6 * (h(5) - 0.5), 6 * (h(6) - 0.5), 5]))].map((p) => B.H.q(p as V3));
    b.loft(`twig${i}`, m.horn, along(q.map((p, j) => ({ p, x: [2.2, 1.7, 0.7][j], y: [2.1, 1.6, 0.7][j] })), B.H.f, 5), { cap: [true, true] });
  }
}
const tree = PROJ(treeRoot('r').x, treeRoot('r').y), TREE_NEAR = tree[1] * 2, NIGHT = [16, 12, 34];
let CH: { times: number[]; at: ReturnType<typeof runLoose> } | null = null;
/** HIM as the scene has him at `t`; `times`: every moment it is asked for (what hangs from him is stepped through them all). Behind the tree what of it is before him is
 * cut out of him; still in its dark, only what the split shows (art/stag_rear_move.ts himAt's own rules). */
export function himAnew(t: number, times: number[], treeNow: Px | null): { px: Px; ax: number; ay: number } {
  CH ??= { times, at: runLoose((q) => bullBones(scenePose(Math.max(0, q))), (q) => scenePose(Math.max(0, q)).at[0], -1.2, times) };
  const L = CH.at[CH.times.indexOf(t)], P: SceneBull = { ...scenePose(t), hang: L.hang, swing: L.swing }, S = figureAt(t), C = BULL_CANVAS, plain = (S.plain ?? 0) > 0.5;
  const d = paintBull(P, EIGHT_VIEW.side, [0.95, 0.35], false, { rim: !plain, floor: t > R.go && t < T.end + 1, more: S.boughs ? (b, m, B) => boughs(b, m, B, S.boughs!) : undefined }), px = d.px, B = d.B;
  const dark = clamp(S.dark ?? 0);
  if (dark > 0.02) for (let k = 0; k < px.d.length; k += 4) { const s = d.stuff[k / 4]; if (px.d[k + 3] && s !== d.m.eye) for (let c = 0; c < 3; c++) px.d[k + c] = Math.round(mixn(px.d[k + c], NIGHT[c], dark * (s === d.m.wood ? 0.3 : s === d.m.face || s === d.m.horn || s === d.m.pale ? 0.7 : 0.86))); }
  if (treeNow && t <= T.falls[1] + 0.3) {
    const r = rootAt(t), [rx, ry] = drawnAt(r), split = st(T.open - 0.02, T.open + 0.45, t), e = d.st.eye, eh = norm([e[0], e[1], 0]), bk = d.st.back;
    for (let Y = 0; Y < px.h; Y++) for (let X = 0; X < px.w; X++) {
      const i = Y * px.w + X;
      if (!px.d[i * 4 + 3]) continue;
      const tx = Math.floor(X - C.ax + rx + CANVAS.ax), ty = Math.floor(Y - C.ay + ry + CANVAS.ay);
      const wood = tx >= 0 && ty >= 0 && tx < treeNow.w && ty < treeNow.h && treeNow.d[(ty * treeNow.w + tx) * 4 + 3] > 0;
      let z = 0;
      if (Number.isFinite(d.z[i])) { const sx = X + 0.5 - C.ax, sy = Y + 0.5 - C.ay; z = dot([bk[0][0] * sx + bk[0][1] * sy + bk[0][2] * d.z[i], bk[1][0] * sx + bk[1][1] * sy + bk[1][2] * d.z[i], 0], eh) / G; }
      if (wood && r.near + z <= TREE_NEAR + 4) { px.d[i * 4 + 3] = 0; continue; }
      if (split < 1 && ![d.m.horn, d.m.beard, d.m.leaf].includes(d.stuff[i])) {
        const q = (CANVAS.ay + tree[1] - ty) / 104, wide = q > 1 ? 22 : 5 + 17 * clamp((q - 0.2) / 0.8) ** 0.6;
        // (as it opens, more and more of him to either side of it)
        if (!(q > 0.2 && Math.abs(tx - CANVAS.ax - tree[0]) < wide) && Math.abs(tx - CANVAS.ax - tree[0]) > 230 * split ** 1.5 + 12 * hash(X >> 3, Y >> 2, 112) - 8) px.d[i * 4 + 3] = 0;
      }
    }
  }
  // (two eyes in the split's dark: lights in his sockets, as wide open as the lids are)
  const e = S.eyes ?? 0;
  if (e > 0.05) for (const q of [1, -1]) {
    const [x, y] = d.st.at(B.H.p([8, q * 7.6, 5.2])), h = Math.max(1, Math.round(3 * e));
    for (let j = 0; j < h; j++) for (let i = -2; i <= 2; i++) { if (h > 1 && Math.abs(i) === 2 && j === 0) continue; const k = ((Math.round(y) - (h >> 1) + j) * px.w + Math.round(x) + i) * 4, c = Math.abs(i) < 1 ? [255, 246, 200] : Math.abs(i) < 2 ? [255, 196, 92] : [200, 96, 44]; for (let n = 0; n < 3; n++) px.d[k + n] = c[n]; px.d[k + 3] = 255; }
  }
  return { px, ax: C.ax, ay: C.ay };
}
