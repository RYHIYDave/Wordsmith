// THE GUNSLINGER COUNTED: does a loop close, does a foot stand where it stands, do his wands stay clear of him, does a picture touch the canvas's edge.
//   node --import tsx tools/first/gunslinger_check.ts <stand|run|town>
import { paintGunslinger } from '../../src/art/first/gunslinger';
import { GF_BODY as B, GF_CANVAS as C, GF_SIDES, wandsOf } from '../../src/art/first/gunslinger_bones';
import { SPEED_LONG } from '../../src/art/first/gunslinger_pace';
import { GF_WAYS, play } from '../../src/art/first/gunslinger_ways';
import { add, dot, len, lerp3, mul, sub, trunkOf } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const name = process.argv[2] as keyof typeof GF_WAYS, w = GF_WAYS[name], all = play(w), n = all.length;
const gap = (a: V3, b: V3): number => len(sub(a, b));
// the way every point goes from one picture to the next, and over the seam
const cloth = all.map((m, i) => Math.max(...m.hang.flatMap((s, a) => s.flatMap((r, b) => r.map((p, c) => gap(p, all[(i + 1) % n].hang[a][b][c]))))));
console.log(`${name}: cloth goes at most ${Math.max(...cloth.slice(0, -1)).toFixed(1)} from picture to picture, ${cloth[n - 1].toFixed(1)} over the seam`);
const joint = all.map((m, i) => { const o = all[(i + 1) % n].s; return Math.max(gap(m.s.handR, o.handR), gap(m.s.handL, o.handL), gap(m.s.head, o.head), gap(m.s.kneeL, o.kneeL), gap(m.s.kneeR, o.kneeR)); });
console.log(`  hands, head, knees at most ${Math.max(...joint.slice(0, -1)).toFixed(1)}, over the seam ${joint[n - 1].toFixed(1)}`);
// feet: the sole's lowest point; and, while it is down, how far it slides on the floor that goes by
const go = name === 'run' ? SPEED_LONG / w.fps : 0; let low = 9, slid = 0, down = 0;
all.forEach((m, i) => { for (const S of ['L', 'R'] as const) { const s = m.s, o = all[(i + 1) % n].s, toe = S === 'L' ? s.toeL : s.toeR, to = S === 'L' ? o.toeL : o.toeR, heel = S === 'L' ? s.heelL : s.heelR; low = Math.min(low, toe[2], heel[2]); if (toe[2] < 0.6 && to[2] < 0.6) { down++; slid = Math.max(slid, Math.abs(to[0] - toe[0] + go), Math.abs(to[1] - toe[1])); } } });
console.log(`  lowest point of a sole ${low.toFixed(2)}; ${down} pictures of a foot down, sliding at most ${slid.toFixed(2)} a picture`);
// wands against trunk, legs and head
let near = 1e9, where = '';
all.forEach((m, i) => { if (m.q.stow) return; const { l, r } = wandsOf(m.s, m.q), T = trunkOf(B, m.s); for (const [k, v] of [['L', l], ['R', r]] as const) for (let x = 2; x <= 25; x++) { const p = add(v.over, mul(v.way, x));
  for (const o of T) { const d = sub(p, o.c), q = Math.hypot(dot(d, o.r[0]) / o.h[0], dot(d, o.r[1]) / o.h[1], dot(d, o.r[2]) / o.h[2]), g = (q - 1) * Math.min(...o.h) - 2; if (g < near) { near = g; where = `${k} by the trunk, picture ${i}`; } }
  for (const [a, b, ra] of [[m.s.hipL, m.s.kneeL, 3.8], [m.s.hipR, m.s.kneeR, 3.8], [m.s.kneeL, m.s.ankleL, 3.4], [m.s.kneeR, m.s.ankleR, 3.4], [m.s.head, m.s.head, 6]] as const) { const e = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), e) / (dot(e, e) || 1))), g = gap(p, lerp3(a, b, t)) - ra - 2; if (g < near) { near = g; where = `${k} by a leg or the head, picture ${i}`; } } } });
if (near < 1e9) console.log(`  a wand's barrel is never nearer than ${near.toFixed(1)} (${where})`);
let edge = 1e9; for (const side of GF_SIDES) for (let i = 0; i < n; i += Math.ceil(n / 8)) { const d = paintGunslinger(all[i].s, all[i].q, side, { hang: all[i].hang }).drawn.px.d; for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (d[(y * C.w + x) * 4 + 3]) edge = Math.min(edge, x, y, C.w - 1 - x, C.h - 1 - y); }
console.log(`  at least ${edge} dots of the canvas free round him`);
