// HIS SIZE AND HIS LIGHT BESIDE NOVEMBER'S, every move of his at its greatest moments, in the hero's heights (58 dots), out of both painters:  npx tsx tools/wsboss_sizes.ts <out.json>
import { writeFileSync } from 'node:fs';
import { paintMob, skeletonAt } from '../src/art/new_mobs3';
import { SHADE_CANVAS, WS_CANVAS, paintShade, wsMob } from '../src/art/endless_boss';
import { paintWn } from '../src/art/wsboss_anew';
import { paintShade2 } from '../src/art/wsboss_shade';
import { WN_MOVES, frameOf } from '../src/art/wsboss_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import type { Px } from '../src/engine/px';
const HERO = 58, mob = wsMob(), num: number[] = [];
const seen = (px: Px, cx: number, ay: number): Record<string, number> => {
  let top = 1e9, low = -1e9, l = 1e9, r = -1e9, n = 0; const L: number[] = [], rows = new Map<number, number>();
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) { const k = (y * px.w + x) * 4; if (px.d[k + 3] < 120) continue; n++; rows.set(y, (rows.get(y) ?? 0) + 1); l = Math.min(l, x); r = Math.max(r, x); L.push(0.3 * px.d[k] + 0.59 * px.d[k + 1] + 0.11 * px.d[k + 2]); }
  // (the staff alone does not count for his height: the first row that is broad)
  for (const [y, c] of rows) { low = Math.max(low, y); if (c >= 9) top = Math.min(top, y); }
  const all = Math.min(...rows.keys()); L.sort((a, b) => a - b); void cx; void num;
  const q = (p: number): number => Math.round(L[Math.floor(p * (L.length - 1))]);
  return { high: +((ay - all) / HERO).toFixed(2), body: +((low - top) / HERO).toFixed(2), wide: +((r - l + 1) / HERO).toFixed(2), area: +(n / (HERO * HERO)).toFixed(2), middle: q(0.5), light: q(0.9), pale: Math.round((100 * L.filter((v) => v > 150).length) / L.length) };
};
const out: Record<string, unknown> = {};
// [November's list, its second; today's list, its second]
const T: [string, string, number, string, number][] = [['stands', 'stand', 0.4, 'idle', 0.4], ['charge, wound up', 'charge', 0.95, 'charge', 0.95], ['charge, flat out', 'charge', 1.4, 'charge', 1.4], ['charge, the skid', 'charge', 2.0, 'charge', 2.0], ['gore, thrown up', 'gore', 0.8, 'gore', 0.8],
  ['stomp, reared', 'stomp', 0.95, 'stomp', 0.95], ['stomp, down', 'stomp', 1.1, 'stomp', 1.1], ['power', 'power', 1.2, 'power', 1.2], ['flame', 'flame', 1.0, 'flame', 1.0], ['frost', 'frost', 0.8, 'frost', 0.8], ['lightning', 'lightning', 0.9, 'lightning', 0.9], ['poison', 'poison', 0.9, 'poison', 0.9],
  ['winded', 'winded', 1.0, 'winded', 1.0], ['the boar down', 'fall', 2.0, 'fall', 2.0], ['on foot', 'foot', 0.5, 'foot', 0.5], ['the slam wound up', 'eruption', 1.0, 'hailstorm', 2.05], ['the slam', 'eruption', 1.3, 'hailstorm', 2.3], ['spent', 'spent', 1.0, 'spent', 1.0]];
for (const [name, a, ta, b, tb] of T) for (const v of ['front', 'back'] as const) {
  try {
    const o = paintMob(mob, a, ta, v), m = WN_MOVES[b], n = paintWn(frameOf(m, Math.min(m.n - 1, Math.round(tb * m.fps))), EIGHT_VIEW[v]);
    out[`${name}, ${v}`] = { november: seen(o.px, 0, WS_CANVAS.ay), today: seen(n.px, 0, n.ay) };
  } catch (e) { out[`${name}, ${v}`] = String(e).slice(0, 90); }
}
for (const [name, mv, t] of [['his shade', 'foot', 0.6], ['his shade, calling', 'meld', 0.9], ['his shade, the slam', 'meld', 2.6]] as const) {
  const p = paintShade(skeletonAt(mob, mv === 'foot' ? 'foot' : 'eruption', mv === 'foot' ? 0.6 : t > 2 ? 1.2 : 0.6), t, 'front', 1), n = paintShade2(mv, t, EIGHT_VIEW.front);
  out[name] = { november: seen(p.px, 0, SHADE_CANVAS.ay), today: seen(n.px, 0, n.ay) };
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(out)) { const q = v as { november: Record<string, number>; today: Record<string, number> }; console.log(k.padEnd(26), q.november ? `Nov high ${q.november.high} body ${q.november.body} wide ${q.november.wide} area ${q.november.area} mid ${q.november.middle} p90 ${q.november.light} pale ${q.november.pale}%  | today ${q.today.high} ${q.today.body} ${q.today.wide} ${q.today.area} mid ${q.today.middle} p90 ${q.today.light} pale ${q.today.pale}%` : v); }
