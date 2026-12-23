// THE TURNKEY PAINTED ANEW, WHAT HE THROWS:  npx tsx tools/turnkey_anew_fx_bake.ts
// Makes godot/assets/cellrow/irons_anew_fly.png (a turn of their spin, a strip), irons_anew_lie.png, irons_anew_ankles.png, and irons_anew.json: the
// same shackles and chain as on his hook and in his hand (src/art/turnkey_anew.ts), at the figures' own dots, shown at one times (turnkey_anew.gd).
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { STEEL, TA_K, at3, chain, shackle, smaller } from '../src/art/turnkey_anew';
import { stage } from '../src/art/skin';
import { add, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const C = { w: 128, h: 80, ax: 64, ay: 48 }, SPIN = 16, STEPS = 4, DIR = 'godot/assets/cellrow';
function paint(make: (b: Solid7, m: number) => void): Px {
  const b = new Solid7(), m = b.stuff({ ramp: STEEL, gain: 1.6, lift: 0.06, least: 1, gloss: 0.88, shine: 1, bold: 1.8 });
  make(b, m);
  return paint7(b, smaller(stage('front', C.ax, C.ay, C)), [], C.w, C.h, null).px;
}
function strip(file: string, ps: Px[]): void {
  const W = C.w * ps.length, d = Buffer.alloc(W * C.h * 4);
  ps.forEach((p, i) => { for (let y = 0; y < C.h; y++) Buffer.from(p.d.buffer, p.d.byteOffset + y * C.w * 4, C.w * 4).copy(d, (y * W + i * C.w) * 4); });
  writeFileSync(`${DIR}/${file}.png`, encodePng(W, C.h, d));
}
const Z = 8;
strip('irons_anew_fly', Array.from({ length: SPIN }, (_, i) => paint((b, m) => {
  // (end over end round their chain's middle, as a bolas goes, the chain bowed back)
  const a = (i / SPIN) * Math.PI * 2, d: V3 = [Math.cos(a), Math.sin(a), 0], q: V3 = [Math.sin(a), -Math.cos(a), 0], R = 22;
  const at = (k: number): V3 => at3([0, 0, Z], d, k * R, q, k * (1 - k * k) * 7);
  chain(b, 'c', m, Array.from({ length: 13 }, (_v, j) => at(j / 6 - 1)), [0, 0, 1]);
  for (const S of [1, -1]) { const e = at(S), w = norm(sub(e, at(S * 0.85))), c = at3(e, w, 5.2); shackle(b, `s${S}`, m, c, norm(add([0, 0, 1], [q[0] * 0.5 * S, q[1] * 0.5 * S, 0])), norm(sub(e, c))); }
})));
strip('irons_anew_lie', [paint((b, m) => {
  const pts = Array.from({ length: 15 }, (_, j): V3 => { const f = j / 14; return [13 - 25 * f + Math.sin(f * 6.3) * 7, 16 - 33 * f, 1.0]; });
  chain(b, 'c', m, pts, [0, 0, 1]);
  shackle(b, 'a', m, [17, 21, 1.6], norm([0.25, -0.15, 1]), norm([-0.5, -0.6, 0]));
  shackle(b, 'b', m, [-15, -22, 1.6], norm([-0.2, 0.2, 1]), norm([0.4, 0.8, 0]));
})]);
strip('irons_anew_ankles', Array.from({ length: STEPS }, (_, i) => paint((b, m) => {
  const s = Math.sin((i / STEPS) * Math.PI * 2), A = 6.8 / TA_K, W = 1.8 / TA_K, p: V3 = [A + W * s, A - W * s, 5], q: V3 = [-A - W * s, -A + W * s, 5];
  chain(b, 'c', m, Array.from({ length: 11 }, (_v, j): V3 => { const f = j / 10, h = Math.sin(Math.PI * f); return [p[0] + (q[0] - p[0]) * f + 9 * h, p[1] + (q[1] - p[1]) * f + 5 * h, Math.max(1, 5 - 5 * h)]; }), [0, 0, 1], 3.0, 1.1);
  shackle(b, 'a', m, p, [0, 0, 1], norm([0.9, 0.2, 0]), 5.2);
  shackle(b, 'b', m, q, [0, 0, 1], norm([0.9, 0.5, 0]), 5.2);
})));
writeFileSync(`${DIR}/irons_anew.json`, `${JSON.stringify({ canvas: C, spin_frames: SPIN, spin_turns: 4, ankle_frames: STEPS }, null, 1)}\n`);
