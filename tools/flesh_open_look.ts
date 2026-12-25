// The Fleshmancer's heart in the open, its layers (src/art/fleshmancer_open.ts), each a picture round the hall's middle: npx tsx tools/flesh_open_look.ts <out dir> [name,name]
import { mkdirSync, writeFileSync } from 'node:fs';
import { WARM } from '../src/art/fleshmancer_anew';
import { HEART_LIGHT, heart, heartStuffs } from '../src/art/fleshmancer_heart';
import { GREAT, STANDS, WAYS, wayOf, openFloor, openStuffs, reared, ru } from '../src/art/fleshmancer_open';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { cross, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { shade } from './flesh_shade';
import { encodePng } from './png.mjs';
const [out, only] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const C = { w: 1400, h: 900, ax: 700, ay: 480 };
const put = (n: string, make: (b: Solid7) => void, light?: V3, bent?: (v: V3) => V3, dead = 0): void => {
  if (only && !only.split(',').includes(n)) return;
  const b = new Solid7(); b.fire = WARM; make(b);
  if (dead) for (const st of b.stuffs) (st as { ramp: unknown }).ramp = st.ramp.map((q) => { const l = q[0] * 0.4 + q[1] * 0.45 + q[2] * 0.15; return [0, 1, 2].map((i) => Math.round((q[i] + (l * [0.96, 0.92, 1.12][i] - q[i]) * 0.86 * dead) * (1 - 0.3 * dead))); }) as never;
  if (bent) for (const t of b.tris) { t.p = t.p.map(bent) as never; const [p, q, r] = t.p as unknown as V3[], n = norm(cross(sub(q, p), sub(r, p)), [0, 0, 1]); t.n = (n[0] * t.n[0] + n[1] * t.n[1] + n[2] * t.n[2] < 0 ? [-n[0], -n[1], -n[2]] : n) as never; }
  const p = paint7(b, stage(EIGHT_VIEW.toward, C.ax, C.ay, C), [], C.w, C.h, null, null, undefined, light).px;
  writeFileSync(`${out}/${n}.png`, encodePng(C.w, C.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)));
  if (!n.startsWith('floor')) writeFileSync(`${out}/${n}_sh.png`, encodePng(C.w, C.h, shade(b, stage(EIGHT_VIEW.toward, C.ax, C.ay, C).at as never, C)));
};
const H = (b: Solid7, s: number, c: number, h: number, z = STANDS, y = 0, x = 0): void => heart(b, heartStuffs(b), [x, y, z], GREAT, s, c, h, true);
put('heart_rest', (b) => H(b, 0.3, 0, 0.2), HEART_LIGHT);
put('heart_full', (b) => H(b, 1.4, 0, 0.55), HEART_LIGHT);
put('heart_clench', (b) => H(b, 0, 1.1, 1), HEART_LIGHT);
put('floor_rest', (b) => openFloor(b, openStuffs(b), null));
put('floor_beat', (b) => openFloor(b, openStuffs(b), 0.42));
put('floor_grey', (b) => openFloor(b, openStuffs(b, 0.9), null, { flat: 1 }));
put('floor_first', (b) => openFloor(b, openStuffs(b), 0.16));
put('floor_still', (b) => openFloor(b, openStuffs(b, 0.45), null, { flat: 0.4 }));
{ // (where they run, and where the torn one stands and lies, in the picture's dots from the heart's place: for whoever lays the picture together)
  const st = stage(EIGHT_VIEW.toward, 0, 0, C), at = (p: V3): number[] => (st.at as unknown as (p: V3) => number[])(p).slice(0, 2).map((v) => Math.round(v * 10) / 10), b = new Solid7(), m = openStuffs(b), A = ru(-5.0, -1.8), B = ru(-9.0, -6.8);
  writeFileSync(`${out}/ways.json`, JSON.stringify(WAYS.map((w) => wayOf(w).map(at)))); writeFileSync(`${out}/rear.json`, JSON.stringify({ foot: at(A), to: at(B), end: at(reared(b, m, A, B, 0, 225, 20).end), lies: at(ru(-2.5, -1.6)), falls: at(ru(-7.9, -7.0)), down: at(reared(b, m, ru(-2.5, -1.6), ru(-7.9, -7.0), 1, 205, 20).end) }));
}
put('floor_loose', (b) => openFloor(b, openStuffs(b), null, { skip: 0 }));
put('reared', (b) => { reared(b, openStuffs(b), ru(-5.0, -1.8), ru(-9.0, -6.8), 0, 225, 20); });
put('felled', (b) => { reared(b, openStuffs(b), ru(-2.5, -1.6), ru(-7.9, -7.0), 1, 205, 20); });
// (it leans, dragged toward the eye and to the left; and at the end it sinks into itself, an empty sack)
const lean = (a: number, y0: number, x0: number) => ([x, y, z]: V3): V3 => { const c = Math.cos(a), q = Math.sin(a), Y = y * c - (z - 10) * q; return [x + x0 + z * 0.12, Y + y0, y * q * 0.8 + (z - 10) * c + 10]; };
put('heart_pulled', (b) => H(b, 0.8, 0, 0.5), HEART_LIGHT, lean(0.36, -44, 24));
const sack = ([x, y, z]: V3): V3 => {
  // (its body: broad, low, in folds; its great vessels fallen over to the side as they were, not pressed flat)
  const h = Math.min(1, Math.max(0, z) / 118), w = 1 + 0.42 * (1 - h) ** 1.5, a = Math.atan2(y, x), fold = 1 + 0.06 * Math.sin(a * 5 + h * 4) * (1 - h), Z0 = 118 * 0.6, up = z - 118;
  if (up <= 0) return [x * w * fold + 6 * h, y * w * fold + 10 * h * h, Math.max(0, z) * 0.6];
  const g = 1.25 * Math.min(1, up / 30), Y = y + 10 - 20, c = Math.cos(g), q = Math.sin(g); return [x + 6 + up * 0.25, 20 + Y * (0.35 + 0.65 * c) + up * q * 0.95, Math.max(3, Z0 + up * c * 0.8 - (Y > 0 ? Y * q * 0.55 : Y * q * 0.12) - 12 * q)];
};
put('heart_sack', (b) => heart(b, heartStuffs(b), [0, 0, STANDS + 8], GREAT, 0.2, 0, 0), [-0.5, 0.75, 0.62], sack, 0.72);
put('heart_still', (b) => H(b, 1.2, 0, 0.1), HEART_LIGHT, undefined, 0.35);
