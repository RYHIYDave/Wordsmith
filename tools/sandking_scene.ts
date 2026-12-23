// THE KING'S ENTRANCE BAKED (src/art/sandking_scene.ts, sandking_field.ts): one byte a dot, as his fight's pictures are, each thing with the
// shadow it casts on the sand (the light the dunes are painted in: along (0.965, -0.262) of the screen; the claw's light is behind it).
//   npx tsx tools/sandking_scene.ts <raw dir> <part> <parts>     the pictures (run the parts side by side)
//   npx tsx tools/sandking_scene.ts <raw dir> join <parts> <out dir>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { SK_STAND, paintSandking, skPalette, skStage } from '../src/art/sandking';
import type { SkPose } from '../src/art/sandking';
import { LYING, ROLL, TIP, drifted, rolling, tipping } from '../src/art/sandking_field';
import { DOWN, FROM, FUNNEL, HOLD, LAST_WAY, LIFT, NAMED, RISE, ROUND, SET, SK_SCENE, TO, WAYS, WHOLE } from '../src/art/sandking_scene';
import type { MoreSide } from '../src/art/sides_more';
import type { V3 } from '../src/art/skeleton';
import { indexed, packed, png } from './l8_sheets';
import type { Pic } from './l8_sheets';

const [raw, what, of, out] = process.argv.slice(2);
const PAL = skPalette(true), INDEX = new Map(PAL.map((c, i) => [parseInt(c.slice(1), 16), i + 2]));
const SHADE = 255;
type Can = { w: number; h: number; ax: number; ay: number };
/** Under what is painted, the shadow of every dot of it that stands over the sand: cast `way` (on the screen) for each length it is up. */
function shaded(f: { px: { d: Uint8ClampedArray | Uint8Array; w: number; h: number }; near: Float32Array }, side: MoreSide, can: Can, way: [number, number]): Uint8Array {
  const st = skStage(side, can), e = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).map((v) => st.seen(v));
  // (where on the floor's grid a dot of the picture is: the eye's own three ways, turned about)
  const M = [[e[0][0], e[1][0], e[2][0]], [e[0][1], e[1][1], e[2][1]], [e[0][2], e[1][2], e[2][2]]];
  const [[a, b, c], [d, q, g], [h, i, j]] = M, t = a * (q * j - g * i) - b * (d * j - g * h) + c * (d * i - q * h);
  const Z = [(d * i - q * h) / t, (b * h - a * i) / t, (a * q - b * d) / t];
  const S = new Uint8Array(can.w * can.h);
  for (let y = 0, k = 0; y < can.h; y++) for (let x = 0; x < can.w; x++, k++) {
    if (!f.px.d[k * 4 + 3] || !Number.isFinite(f.near[k])) continue;
    const up = Z[0] * (x + 0.5 - can.ax) + Z[1] * (y + 0.5 - can.ay) + Z[2] * f.near[k];
    if (up < 3) continue;
    const X = Math.round(x + way[0] * up), Y = Math.round(y + up + way[1] * up);
    for (let r = 0; r < 2; r++) for (let n = 0; n < 2; n++) if (X + n >= 0 && X + n < can.w && Y + r >= 0 && Y + r < can.h) S[(Y + r) * can.w + X + n] = 1;
  }
  // (its loose dots closed up)
  const o = new Uint8Array(S);
  for (let y = 1, k; y < can.h - 1; y++) for (let x = 1; x < can.w - 1; x++) { k = y * can.w + x; if (!S[k] && S[k - 1] + S[k + 1] + S[k - can.w] + S[k + can.w] >= 2) o[k] = 1; }
  return o;
}
const DARKER = new Map<number, number>(['#5A4460', '#8C5F68', '#C48F5A', '#E0B26C', '#f0cc8c'].map((c, i, A) => [INDEX.get(parseInt(c.slice(1), 16))!, INDEX.get(parseInt(A[Math.max(0, i - 1)].slice(1), 16))!]));
/** A picture with a shadow under it; `sand`: laid on this sand's picture, whose own dots go a step darker in it. */
function under(p: Pic | null, S: Uint8Array | null, can: Can): Pic {
  const blank: Pic = { x: can.ax, y: can.ay, w: 1, h: 1, d: new Uint8Array(1), lights: [] };
  if (!S) return p ?? blank;
  let x0 = p?.x ?? 1e9, y0 = p?.y ?? 1e9, x1 = p ? p.x + p.w : 0, y1 = p ? p.y + p.h : 0;
  for (let y = 0, k = 0; y < can.h; y++) for (let x = 0; x < can.w; x++, k++) if (S[k]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
  if (x1 <= x0) return blank;
  x0 &= ~1; y0 &= ~1;
  const w = x1 - x0, h = y1 - y0, d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (S[(y + y0) * can.w + x + x0]) d[y * w + x] = SHADE;
  if (p) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const v = p.d[y * p.w + x], k = (y + p.y - y0) * w + x + p.x - x0; if (v) d[k] = d[k] === SHADE && DARKER.has(v) ? DARKER.get(v)! : v; }
  return { x: x0, y: y0, w, h, d, lights: p?.lights ?? [] };
}
const LIGHT: [number, number] = [0.965 * 1.15, -0.262 * 1.15], BEHIND: [number, number] = [-0.12, 0.34];
const still = (draw: SkPose['extra'], drift: [number, number, number, number][] = []): SkPose => ({ ...SK_STAND, z: -900, feet: SK_STAND.feet.map((q): V3 => [q[0], q[1], -900]), alive: false, pour: 0, extra: draw, ...(drift.length ? { ground: drifted(drift), heap: drift.map(([x, y, r]) => ({ c: [x, y, 0] as V3, r: r * 2.4 })) } : {}) });

interface Job { key: string; name: string; n: number; paint: (i: number) => { pic: Pic; can: Can } }
const FIELD: Can = { w: 900, h: 760, ax: 420, ay: 520 };
const JOBS: Job[] = [
  ...SK_SCENE.map((s): Job => ({
    key: s.name, name: s.name, n: s.n, paint: (i) => {
      const P = s.pose(i);
      if (s.layer === 'things') { const f = paintSandking({ ...P, heap: [], sand: undefined, spray: [] }, s.side, s.can, s.him); return { pic: under(indexed(INDEX, f.px), null, s.can), can: s.can }; }
      const f = paintSandking(P, s.side, s.can, s.him), p = indexed(INDEX, f.px);
      if (p) p.lights = f.lights.filter((v) => v.r >= 24);
      if (s.layer === 'ground') {
        // (the shadows of what stands on this sand lie on it)
        const on = SK_SCENE.find((q) => q.name + 'G' === s.name);
        const S = on ? shaded(paintSandking({ ...P, heap: [], sand: undefined, spray: [] }, s.side, s.can, on.him), s.side, s.can, LIGHT) : null;
        return { pic: under(p, S, s.can), can: s.can };
      }
      const g = paintSandking({ ...P, heap: [], sand: undefined, spray: [], pour: 0 }, s.side, s.can, s.him), late = s.name === 'claw' ? 0 : Math.min(1, i / 14);
      const way: [number, number] = [BEHIND[0] + (0.6 - BEHIND[0]) * late, BEHIND[1] + (-0.1 - BEHIND[1]) * late];
      return { pic: under(p, shaded(g, s.side, s.can, way), s.can), can: s.can };
    },
  })),
  ...LYING.map((L): Job => ({ key: 'field', name: L.name, n: 1, paint: () => {
    const f = paintSandking(still(L.draw, L.drift), 'front', FIELD, false), g = paintSandking(still(L.draw), 'front', FIELD, false);
    return { pic: under(indexed(INDEX, f.px), shaded(g, 'front', FIELD, LIGHT), FIELD), can: FIELD };
  } })),
  ...([['roll', ROLL, rolling], ['tip', TIP, tipping]] as const).map(([name, n, draw]): Job => ({ key: 'field', name, n, paint: (i) => { const f = paintSandking(still(draw(i)), 'front', FIELD, false); return { pic: under(indexed(INDEX, f.px), shaded(f, 'front', FIELD, LIGHT), FIELD), can: FIELD }; } })),
];

if (what !== 'join') {
  mkdirSync(raw, { recursive: true });
  let k = 0;
  for (const j of JOBS) for (let i = 0; i < j.n; i++) if (k++ % Number(of) === Number(what)) {
    const { pic, can } = j.paint(i);
    writeFileSync(`${raw}/${j.name}_${i}.bin`, pic.d);
    writeFileSync(`${raw}/${j.name}_${i}.json`, JSON.stringify({ w: pic.w, h: pic.h, ox: pic.x - can.ax, oy: pic.y - can.ay, lights: pic.lights.map((l) => ({ ...l, x: Math.round(l.x - can.ax), y: Math.round(l.y - can.ay) })) }));
  }
} else {
  mkdirSync(out, { recursive: true });
  // (what is on the screen together lies together; the others are taken in as they are wanted)
  const GROUP: Record<string, string> = { field: 'field', still: 'field', stillG: 'field', lift: 'go', liftG: 'go', round: 'go', roundG: 'go', down: 'go', downG: 'go', funnel: 'claw', claw: 'claw', whole: 'whole' };
  const sets: Record<string, number[][]> = {}, lights: Record<string, unknown[]> = {}, sheets: Record<string, string[]> = {};
  let mb = 0;
  const weigh: Record<string, number> = {};
  for (const g of new Set(Object.values(GROUP))) {
    const mine = JOBS.filter((j) => GROUP[j.key] === g).flatMap((j) => Array.from({ length: j.n }, (_, i) => ({ j, i })));
    const metas = mine.map(({ j, i }) => JSON.parse(readFileSync(`${raw}/${j.name}_${i}.json`, 'utf8')));
    const pics = mine.map(({ j, i }, q): Pic => ({ x: 0, y: 0, w: metas[q].w, h: metas[q].h, d: new Uint8Array(readFileSync(`${raw}/${j.name}_${i}.bin`)), lights: [] }));
    const { sheets: S, at } = packed(pics);
    sheets[g] = S.map((z, n) => { writeFileSync(`${out}/${g}-${n}.png`, png(z.w, z.h, z.d, 0)); mb += z.w * z.h / 1e6; weigh[g] = (weigh[g] ?? 0) + z.w * z.h / 1e6; return `${g}-${n}.png`; });
    mine.forEach(({ j, i }, q) => { (sets[j.name] ??= [])[i] = [...at[q], metas[q].w, metas[q].h, metas[q].ox, metas[q].oy]; if (metas[q].lights.length) (lights[j.name] ??= [])[i] = metas[q].lights; });
  }
  const p = new Uint8Array(256 * 4);
  PAL.forEach((c, i) => p.set([1, 3, 5].map((q) => parseInt(c.slice(q, q + 2), 16)).concat([255]), (i + 2) * 4));
  p.set([255, 0x4f, 0x8a, 110], 4);
  p.set([0x46, 0x30, 0x52, 118], SHADE * 4);
  writeFileSync(`${out}/pal.png`, png(256, 1, p, 6));
  const group = Object.fromEntries(JOBS.map((j) => [j.name, GROUP[j.key]]));
  writeFileSync(`${out}/scene.json`, JSON.stringify({ sheets, group, sets, lights, times: { ROUND, FROM, TO, WAYS, LIFT, DOWN, LAST_WAY, FUNNEL, RISE, HOLD, WHOLE, SET, NAMED } }));
  console.log(PAL.length, 'colours;', JOBS.reduce((a, j) => a + j.n, 0), 'pictures;', mb.toFixed(1), 'MB in memory:', JSON.stringify(Object.fromEntries(Object.entries(weigh).map(([k, v]) => [k, +v.toFixed(1)]))));
}
