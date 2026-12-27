// THE CLERIC IN HER BLOWS, WHOLE: her pose (cleric_moves.ts), her habit and veil following her through the move (cleric_habit.ts), the flail's head that burns, what flies from it
// (cleric_fx.ts), given to her painter. A blow that follows another takes its cloth over as that one left it.
import { paintCleric } from './cleric';
import type { ClericFrame } from './cleric';
import type { CfSide } from './cleric_bare';
import { CF_FLAIL } from './cleric_bones';
import { CF_LIGHT, layBlow } from './cleric_fx';
import { BREEZE, Follows, drape } from './cleric_habit';
import type { Cloth } from './cleric_habit';
import { FR, MOVES, poseOf } from './cleric_moves';
import { clamp } from './cleric_flail';
import type { Move, Pose } from './cleric_flail';
import { Form, paint } from './cleric_paint';
import type { Stuff } from './cleric_paint';
import { Px } from '../../engine/px';
import { add, cross, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

/** The blow each one comes out of, and the picture of it that is this one's first. */
const OUT_OF: Record<string, [string, number]> = { tap2: ['tap1', 13], tap3: ['tap2', 13] };
const hung = new Map<string, Cloth[]>();
/** What she feels of the air at picture `f`: the breeze, and what she runs into as she is torn forward. Wound up, her arm is behind her, where her veil would fly: there the air is still and it hangs. */
function airAt(m: Move, f: number): V3 {
  const at = (g: number): V3 => poseOf(m, Math.max(0, g) * FR).s.neck, v = mul(sub(at(f), at(f - 0.5)), 2 / FR), still = m.name === 'tap2' ? 0 : clamp((f - 1) / 1.5) * clamp(6.4 - f);
  return add(mul(BREEZE, 1 - 0.85 * still), mul([Math.max(-60, v[0]), v[1], 0], -0.42 * (1 - still)));
}
/** Her cloth in every picture of a move. */
export function clothOf(m: Move): Cloth[] {
  const was = hung.get(m.name);
  if (was) return was;
  const o = OUT_OF[m.name];
  let from: Follows | undefined;
  if (o) { const b = MOVES[o[0]], N = 4; from = new Follows(poseOf(b, 0).s, BREEZE); for (let f = 0; f < o[1]; f++) for (let i = 1; i <= N; i++) from.step(poseOf(b, (f + i / N) * FR).s, airAt(b, f + i / N), ((f + i / N) / b.frames) * 1.2, FR / N); }
  const out = drape((f) => poseOf(m, f * FR).s, m.frames, { wind: (f) => airAt(m, f), beats: 1.2, ...(from ? { from } : {}) });
  hung.set(m.name, out);
  return out;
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
/** THE LIGHT LAID OVER HER, dot by dot by its depth: behind her and before her as it is, seen through her shield where that is before it. No line goes round light, neither the heroes' dark one nor her cyan one.
 *  `over`: what flies before her goes there, not on her: a layer of its own in the game (tools/first/bake.ts). */
function lit(fr: ClericFrame, f: Form, over: Px | null): void {
  const { px, drawn, cam, shield } = fr, W = px.w, d = px.d, fx = paint(f, cam, { rim: null }), pane = shield ? cam.near(shield.c) : -Infinity;
  const depth = (i: number): number => {
    if (drawn.part[i] >= 0) return drawn.z[i];
    if (!d[i * 4 + 3]) return -Infinity;
    // (her edge of light is as near as what it goes round; else it is the shield)
    const by = Math.max(...[i - 1, i + 1, i - W, i + W].map((j) => (drawn.part[j] >= 0 ? drawn.z[j] : -Infinity)));
    return by > -Infinity ? by : pane;
  };
  for (let i = W; i < W * (px.h - 1); i++) {
    if (fx.part[i] < 0) continue;
    const a = d[i * 4 + 3] / 255, k = i * 4;
    if (a > 0 && depth(i) > fx.z[i] + 0.5) { if (a < 1) { for (let e = 0; e < 3; e++) d[k + e] = Math.round(d[k + e] * a + fx.px.d[k + e] * (1 - a)); d[k + 3] = 255; } continue; }
    const to = over ? over.d : d;
    for (let e = 0; e < 4; e++) to[k + e] = fx.px.d[k + e];
  }
}
/** NO CRUMBS IN HER VEIL: a few dots of something else that show through the middle of it, for one picture, are the veil. */
function mended(fr: ClericFrame): void {
  const { px, drawn } = fr, W = px.w, veil = drawn.names.indexOf('veil'), seen = new Uint8Array(W * px.h), by = [-1, 1, -W, W];
  if (veil < 0) return;
  for (let s = W; s < W * (px.h - 1); s++) {
    if (seen[s] || drawn.part[s] < 0 || drawn.part[s] === veil) continue;
    const all = [s]; let inside = true; seen[s] = 1;
    for (let q = 0; q < all.length; q++) for (const b of by) { const j = all[q] + b; if (drawn.part[j] === veil || seen[j]) continue; if (drawn.part[j] < 0) { inside = false; continue; } seen[j] = 1; all.push(j); }
    if (!inside || all.length > CRUMB) continue;
    // (and the dark line that went round it)
    const dark = (j: number): boolean => px.d[j * 4] + px.d[j * 4 + 1] + px.d[j * 4 + 2] < 110, fill = new Set(all);
    for (const j of all) for (const b of by) if (dark(j + b)) fill.add(j + b);
    for (let left = [...fill]; left.length;) {
      const next = left.filter((j) => { const n = by.map((b) => j + b).find((k) => !fill.has(k) && drawn.part[k] === veil); if (n === undefined) return true; for (let e = 0; e < 4; e++) px.d[j * 4 + e] = px.d[n * 4 + e]; fill.delete(j); drawn.part[j] = veil; return false; });
      if (next.length === left.length) break;
      left = next;
    }
  }
}
const CRUMB = 26;
/** She at picture `i` of a blow, from one side: painted. */
export function blowFrame(m: Move, i: number, side: CfSide, o: { bare?: boolean; /** what flies before her, apart */ over?: Px } = {}): ClericFrame {
  const p = poseOf(m, i * FR), turn = 17 * i;
  const light = new Form(), fr = paintCleric(p.s, side, {
    cloth: clothOf(m)[Math.min(m.frames - 1, i)], head: p.iron, turn, shield: p.pane.s > 0.7 ? p.shield : null, bright: 0.75 + 0.7 * p.pane.flare, there: clamp(p.pane.s), grown: 1 + p.pane.grown, open: p.both > 0.4 ? 0 : 1, both: p.both > 0.5,
    with: (f, cam) => { if (o.bare) return; const at = f.lamps.length; layHot(light, p, turn); layBlow(light, m.name, i, cam.eye, cam); f.lamps.splice(at, 0, ...light.lamps); },
  });
  mended(fr);
  if (!o.bare) lit(fr, light, o.over ?? null);
  return fr;
}
export { MOVES };
