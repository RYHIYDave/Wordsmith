// THE CLERIC IN HER BLOWS, WHOLE: her pose (cleric_moves.ts), her habit and veil stepped through the move once (cleric.ts, cleric_cloth.ts), the flail's head that burns, what flies from it
// (cleric_fx.ts), given to her painter. A blow that follows another takes its cloth over as that one left it.
import { BREEZE, clothNow, hungAt, paintCleric } from './cleric';
import type { ClericFrame, Cloth } from './cleric';
import type { CfSide } from './cleric_bare';
import { CF_FLAIL } from './cleric_bones';
import { CF_LIGHT, layBlow } from './cleric_fx';
import { FR, MOVES, STAND, poseOf } from './cleric_moves';
import { clamp } from './cleric_flail';
import type { Move, Pose } from './cleric_flail';
import type { Form, Stuff } from './cleric_paint';
import { add, cross, mul, norm } from '../skeleton';
import type { V3 } from '../skeleton';
import type { Hung } from './cleric_cloth';

const DT = 1 / 240, PER = 8;
/** Her veil never falls before her face: a wind of its own from there, and a little weight (dots a second); it never stands up over her like a hat. */
const VEIL_BACK = 170, VEIL_DOWN = 70;
/** The blow each one comes out of, and the picture of it that is this one's first. */
const OUT_OF: Record<string, [string, number]> = { tap2: ['tap1', 13], tap3: ['tap2', 13] };
const hung = new Map<string, Cloth[]>();
/** ... and what of it has swung past her cheeks is laid back beside them. */
function behind(veil: Hung, p: Pose, was: Pose, home: number): void {
  // (torn forward it follows her; it never runs on past her: what it has more of her own way than she has is taken off it)
  const q = (veil as unknown as { q: [number, number, number][] }).q, go = [0, 1, 2].map((e) => p.s.head[e] - was.s.head[e]);
  const f = p.s.face[0], l = p.s.face[1], C = veil.of.cols;
  for (let k = C; k < veil.p.length; k++) {
    const a = veil.p[k], b = q[k], over = (a[0] - b[0] - go[0]) * p.s.face[0][0] + (a[1] - b[1] - go[1]) * p.s.face[0][1];
    if (over > 0) { b[0] += p.s.face[0][0] * over; b[1] += p.s.face[0][1] * over; }
    const d = (a[0] - p.s.head[0]) * f[0] + (a[1] - p.s.head[1]) * f[1] + (a[2] - p.s.head[2]) * f[2] + 1.5 * Math.min(4, Math.floor(k / C) - 1);
    if (d > 0) for (let e = 0; e < 3; e++) a[e] -= f[e] * d * 0.5;
    // (coming home it is drawn in behind her again, not left out at her side)
    const side = (a[0] - p.s.head[0]) * l[0] + (a[1] - p.s.head[1]) * l[1] + (a[2] - p.s.head[2]) * l[2], out = Math.sign(side) * Math.max(0, Math.abs(side) - 9);
    for (let e = 0; e < 3; e++) a[e] -= l[e] * out * 0.05 * home;
    // (the farther down it is, the lower: a hand over her crown at the most)
    const top = p.s.head[2] + 15 - 1.2 * Math.floor(k / C);
    if (a[2] > top) a[2] -= (a[2] - top) * 0.3;
  }
}
/** Her cloth in every picture of a move. */
export function drape(m: Move): Cloth[] {
  const was = hung.get(m.name);
  if (was) return was;
  const at = (u: number): Pose => { const o = OUT_OF[m.name]; return u >= 0 || m.loop ? poseOf(m, u) : o ? poseOf(MOVES[o[0]], o[1] * FR + u) : poseOf(m, 0); };
  // (what went before: a whole blow, or she standing)
  const lead = OUT_OF[m.name] ? 11 : m.loop ? 30 : 0, from = -lead * FR, H = hungAt(at(from).s), out: Cloth[] = [], wind = (u: number): V3 => mul(BREEZE, 0.85 + 0.2 * Math.sin(u * Math.PI * 2));
  for (let f = -lead; f < m.frames; f++) {
    if (f >= 0) out.push(H.map((h) => h.rows()));
    for (let k = 1; k <= PER; k++) { const u = (f + k / PER) * FR, p = at(u), now = clothNow(p.s, wind(u)); if (!m.loop) { const home = clamp((f + k / PER - 11) / 3); // (wound up, her arm is behind her, where her veil would fly: there it hangs down her back)
        const hangs = m.name !== 'tap2' ? clamp((f + k / PER - 1) / 1.5) * clamp(6.6 - (f + k / PER)) : 0;
        now[2] = { ...now[2], wind: add(add(mul(now[2].wind, (0.9 - 0.2 * home) * (1 - 0.8 * hangs)), mul(p.s.face[0], -VEIL_BACK * (1 + 1.6 * home) * (1 - 0.9 * hangs))), add(mul(p.s.face[1], m.name === 'tap1' ? 420 * hangs : 0), [0, 0, -VEIL_DOWN - 260 * home - 620 * hangs])) };
        // (and it goes round her arms and the haft, not over her fists)
        now[2] = { ...now[2], rods: [...now[2].rods, { a: p.s.elbowR, b: p.s.handR, ra: 5, rb: 6 }, { a: p.s.elbowL, b: p.s.handL, ra: 5, rb: 6 }, { a: p.s.handR, b: p.tip, ra: 6, rb: 4 }] };
        // (the habit is heavy wool)
        for (const n of [0, 1]) now[n] = { ...now[n], wind: add(now[n].wind, [0, 0, -190]) }; } H.forEach((h, i) => h.step(now[i], DT)); if (!m.loop) heavy(H, p); behind(H[2], p, at(u - DT), m.loop ? 0 : clamp((f + k / PER - 12) / 3)); }
  }
  hung.set(m.name, out);
  return out;
}
/** ... and her habit never flies up over her belt. */
function heavy(H: readonly Hung[], p: Pose): void {
  for (const n of [0, 1]) for (let k = H[n].of.cols; k < H[n].p.length; k++) { const a = H[n].p[k], top = p.s.pelvis[2] + 5 - 1.5 * Math.floor(k / H[n].of.cols); if (a[2] > top) a[2] -= (a[2] - top) * 0.35; }
}
/** THE HEAD BURNS: its iron and its spikes in her light, the hotter the whiter. */
function layHot(f: Form, p: Pose, turn: number): void {
  // (as it strikes its light has gone out of it: a dark iron head in the middle of the burst)
  const k = clamp((p.heat - 1.2) / 1.6);
  if (k <= 0.05) return;
  const s: Stuff = { tones: CF_LIGHT, shade: (d) => 0.9 + 1.5 * k + 2.0 * d.nl, glows: true, whole: 4 }, r = CF_FLAIL.iron + 0.5, up = p.up, x = norm(cross(up, [0.3, 0.8, 0.2])), y = cross(up, x);
  f.begin('hot', s); f.ball(p.iron, mul(x, r), mul(y, r), mul(up, r), 8, 14);
  for (let i = 0; i < 11; i++) {
    const a = ((i < 5 ? i * 72 + 8 : i * 72 + 44) + turn) * (Math.PI / 180), el = ((i < 5 ? 18 : i < 10 ? -38 : -90) * Math.PI) / 180, q = add(add(mul(x, Math.cos(a) * Math.cos(el)), mul(y, Math.sin(a) * Math.cos(el))), mul(up, Math.sin(el)));
    f.begin(`hotspike${i}`, s); f.tube([add(p.iron, mul(q, 5)), add(p.iron, mul(q, CF_FLAIL.spikes + 0.8))], [3.3, 0.4], [0.2, 0.3, 1], 5);
  }
  f.lamps.push({ a: p.iron, b: p.iron, r: 26 + 14 * k, k: 0.9 * k });
}
/** She at picture `i` of a move, from one side: painted. */
export function blowFrame(m: Move, i: number, side: CfSide, o: { bare?: boolean } = {}): ClericFrame {
  const p = poseOf(m, i * FR), turn = 17 * i;
  return paintCleric(p.s, side, {
    cloth: drape(m)[Math.min(m.frames - 1, i)], head: p.iron, turn, shield: p.pane.s > 0.7 ? p.shield : null, bright: 0.75 + 0.7 * p.pane.flare, there: clamp(p.pane.s), grown: 1 + p.pane.grown, open: p.both > 0.4 ? 0 : 1,
    with: (f, cam) => { if (o.bare) return; layHot(f, p, turn); layBlow(f, m.name, i, cam.eye); },
  });
}
export { MOVES, STAND };
