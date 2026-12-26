// WHERE THE HAIR OF THE CENSOR'S BRUSH IS IN THE HALL while he swings it, from his sculpt (src/art/censor_anew_moves.ts):  npx tsx tools/censor_swing_bake.ts
// What stands there is struck by it (godot/scripts/act2/censor_sculptures.gd _swept): no stroke of his passes a bust as if it was not there. Only the quick part of each move, a
// hundred and twenty times a second: [seconds, the hair's root, its tip], each three: tiles ahead of him, to his left, up. Written to godot/assets/fx/censor_swing.json.
// AND THE INK THAT HAS LEFT IT, `ink`: picture by picture as it is drawn, [seconds, then three numbers a place]: only what is thick enough to be seen and low enough to touch a bust.
import { writeFileSync } from 'node:fs';
import { brushAt } from '../src/art/censor_anew';
import { CA_LISTS, CA_MORE, CA_MOVES, frameOf } from '../src/art/censor_anew_moves';
import { TILE3 } from '../src/art/new_mobs3';
import type { V3 } from '../src/art/skeleton';

const QUICK = 11, HIGH = 2.7, PER = 120, out: Record<string, number[][]> = {};
for (const list of [...CA_LISTS, ...CA_MORE]) {
  if (['idle', 'walk', 'reel', 'die', 'row', 'ride', 'lean'].includes(list)) continue;
  const m = CA_MOVES[list], at = (t: number): V3[] => {
    const p = frameOf(m, t * m.fps).p, b = brushAt(p), a = ((p.turn ?? 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    return [b.base, b.tip].map((v) => [(v[0] * c - v[1] * s) / TILE3, (v[0] * s + v[1] * c) / TILE3, v[2] / TILE3] as V3);
  };
  const row: number[][] = [];
  let was = at(0);
  for (let i = 1; i <= m.long * PER; i++) {
    const now = at(i / PER), go = Math.hypot(now[1][0] - was[1][0], now[1][1] - was[1][1]) * PER;
    if (go > QUICK && Math.min(now[0][2], now[1][2]) < HIGH) row.push([+(i / PER).toFixed(3), ...now.flat().map((v) => +v.toFixed(2))]);
    was = now;
  }
  if (row.length) out[list] = row;
}
const SEEN = 1.2, LOW = 2.3, APART = 0.16, ink: Record<string, number[][]> = {};
for (const list of Object.keys(out)) {
  const m = CA_MOVES[list], rows: number[][] = [];
  for (let i = 0; i < m.n; i++) {
    const { p, x } = frameOf(m, i), a = ((p.turn ?? 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), had: V3[] = [];
    // (a place of a strand by itself is not drawn: src/art/censor_anew.ts solidOf)
    for (const q of [...x.rope, ...(x.strands ?? []).flatMap((S) => S.filter((_, j) => (S[j - 1]?.r ?? 0) > 0.2 || (S[j + 1]?.r ?? 0) > 0.2))]) {
      const v: V3 = [(q.p[0] * c - q.p[1] * s) / TILE3, (q.p[0] * s + q.p[1] * c) / TILE3, q.p[2] / TILE3];
      if (q.r > SEEN && v[2] < LOW && !had.some((o) => Math.hypot(o[0] - v[0], o[1] - v[1], o[2] - v[2]) < APART)) had.push(v);
    }
    if (had.length) rows.push([+(i / m.fps).toFixed(3), ...had.flat().map((v) => +v.toFixed(2))]);
  }
  if (rows.length) ink[list] = rows;
}
writeFileSync('godot/assets/fx/censor_swing.json', JSON.stringify({ ...out, ink }));
for (const [k, v] of Object.entries(ink)) console.log('ink of', k, v.length, 'pictures from', v[0][0], 'to', v[v.length - 1][0], 's,', v.reduce((n, r) => n + (r.length - 1) / 3, 0), 'places');
for (const [k, v] of Object.entries(out)) console.log(k, v.length, 'from', v[0][0], 'to', v[v.length - 1][0], 's; out to', Math.max(...v.map((q) => Math.hypot(q[4], q[5]))).toFixed(2), 'tiles; low', Math.min(...v.map((q) => Math.min(q[3], q[6]))).toFixed(2), 'high', Math.max(...v.map((q) => Math.min(q[3], q[6]))).toFixed(2));
