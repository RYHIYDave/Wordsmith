// The Fleshmancer's heart in the open, its layers (src/art/fleshmancer_open.ts), each a picture round the hall's middle: npx tsx tools/flesh_open_look.ts <out dir> [name,name]
import { mkdirSync, writeFileSync } from 'node:fs';
import { WARM } from '../src/art/fleshmancer_anew';
import { HEART_LIGHT, heart, heartStuffs } from '../src/art/fleshmancer_heart';
import { GREAT, STANDS, WAYS, emptied, forkWay, wayOf, openFloor, openStuffs, reared, ru, vessel } from '../src/art/fleshmancer_open';
import { through } from '../src/art/fleshmancer_fight';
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
  const st = stage(EIGHT_VIEW.toward, C.ax, C.ay, C), dr = paint7(b, st, [], C.w, C.h, null, null, undefined, light), p = dr.px, bk = st.back;
  // (under the floor nothing is seen)
  if (!n.startsWith('heart')) for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) { const k = y * C.w + x; if (!p.d[k * 4 + 3]) continue; const own = dr.stuff[k] >= 0 ? k : dr.stuff[k - 1] >= 0 ? k - 1 : k - C.w, z = bk[2][0] * ((own % C.w) + 0.5 - C.ax) + bk[2][1] * (Math.floor(own / C.w) + 0.5 - C.ay) + bk[2][2] * dr.z[own]; if (z < -0.3) p.d[k * 4 + 3] = 0; }
  writeFileSync(`${out}/${n}.png`, encodePng(C.w, C.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)));
  writeFileSync(`${out}/${n}_sh.png`, encodePng(C.w, C.h, shade(b, stage(EIGHT_VIEW.toward, C.ax, C.ay, C).at as never, C)));
};
const H = (b: Solid7, s: number, c: number, h: number, z = STANDS, y = 0, x = 0): void => heart(b, heartStuffs(b), [x, y, z], GREAT, s, c, h, true);
put('heart_rest', (b) => H(b, 0.3, 0, 0.2), HEART_LIGHT);
put('heart_full', (b) => H(b, 1.4, 0, 0.55), HEART_LIGHT);
put('heart_clench', (b) => H(b, 0, 1.1, 1), HEART_LIGHT);
put('floor_rest', (b) => openFloor(b, openStuffs(b), null));
put('floor_beat', (b) => openFloor(b, openStuffs(b), 6.6));
put('floor_grey', (b) => openFloor(b, openStuffs(b, 0.66), null, { flat: 0.8 }));
put('floor_first', (b) => openFloor(b, openStuffs(b), 2.6, { reach: 11 }));
put('floor_still', (b) => openFloor(b, openStuffs(b, 0.45), null, { flat: 0.4 }));
// (the torn one: standing, and lying)
const LOOSE = { foot: ru(-6.05, -2.2), to: ru(-9.6, -7.4), high: 226, r: 20 }, DOWN = { foot: ru(-2.5, -1.6), to: ru(-7.9, -7.0), high: 205, r: 20 };
const up = (b: Solid7) => reared(b, openStuffs(b), LOOSE.foot, LOOSE.to, false, LOOSE.high, LOOSE.r), lies = (b: Solid7) => reared(b, openStuffs(b), DOWN.foot, DOWN.to, true, DOWN.high, DOWN.r);
{ // (where they run, and where the torn one stands and lies, in the picture's dots from the heart's place: for whoever lays the picture together)
  const st = stage(EIGHT_VIEW.toward, 0, 0, C), at = (p: V3): number[] => (st.at as unknown as (p: V3) => number[])(p).slice(0, 2).map((v) => Math.round(v * 10) / 10), A = up(new Solid7()), B = lies(new Solid7());
  writeFileSync(`${out}/ways.json`, JSON.stringify(WAYS.map((w) => ({ way: wayOf(w).map(at), deep: wayOf(w, true).map(at), r: [w.r0, w.r1], ends: (w.forks ?? []).map(([u, S, L, r], q) => { const P = wayOf(w), Z = forkWay(P, Math.round(u * (P.length - 1)), S, L, (w.r0 + w.r1) / 2); return { at: at(Z[Z.length - 1]), r, cut: !!w.cut?.[q] }; }) }))));
  writeFileSync(`${out}/rear.json`, JSON.stringify({ foot: at(LOOSE.foot), to: at(LOOSE.to), end: at(A.end), wet: A.wet.map(at), lies: at(DOWN.foot), falls: at(DOWN.to), down: at(B.end), wetl: B.wet.map(at) }));
}
put('floor_loose', (b) => openFloor(b, openStuffs(b), null, { skip: 0 }));
put('reared', (b) => { up(b); });
put('felled', (b) => { lies(b); });
// (its shade before it falls: the same body lying where it will come down)
put('fallen', (b) => { vessel(b, openStuffs(b), 'v', { P: through([LOOSE.foot, ru(-6.6, -3.6), ru(-8.0, -4.8), ru(-8.5, -6.3), LOOSE.to].map((p) => [p[0], p[1], 2] as V3), 80), R: (i) => 25 - 0.12 * i + (i > 70 ? 0.7 * (i - 70) : 0), st: 'art', seed: 4 }); });
// (it leans, dragged toward the eye and to the left; and at the end it is an empty bag)
const lean = (a: number, y0: number, x0: number) => ([x, y, z]: V3): V3 => { const c = Math.cos(a), q = Math.sin(a), Y = y * c - (z - 10) * q; return [x + x0 + z * 0.12, Y + y0, y * q * 0.8 + (z - 10) * c + 10]; };
put('heart_pulled', (b) => H(b, 0.8, 0, 0.5), HEART_LIGHT, lean(0.36, -44, 24));
put('heart_sack', (b) => emptied(b), [-0.86, 0.42, 0.42]); // (lit from the left: there his staff stands)
put('heart_still', (b) => H(b, 1.2, 0, 0.1), HEART_LIGHT, undefined, 0.35);
