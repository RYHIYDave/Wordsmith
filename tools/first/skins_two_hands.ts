// WHERE THE HANDS LIE ON WHAT THEY HOLD, through every move: so that a unique weapon keeps its telling thing clear of them.   npx tsx tools/first/skins_two_hands.ts
import { paintWithoutCanvas } from '../../tests/helpers';
import { CF_MOVES } from '../../src/art/first/cannoneer_stands';
import { CF_BLOWS, posed } from '../../src/art/first/cannoneer_moves';
import { MOVES, boneAt } from '../../src/art/first/raven_moves';
import { dot, len, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
paintWithoutCanvas();
const bins = { L: new Map<number, number>(), R: new Map<number, number>() };
for (const m of [...Object.values(CF_MOVES), ...Object.values(CF_BLOWS)]) for (let f = 0; f < m.n; f += 2) { const { s, gun } = posed(m, f); for (const [k, h] of [['L', s.handL], ['R', s.handR]] as const) { const d = sub(h as V3, gun.p), x = dot(d, gun.u), r = len(sub(d, [gun.u[0] * x, gun.u[1] * x, gun.u[2] * x])); if (r < 16) { const b = Math.round(x / 4) * 4; bins[k].set(b, (bins[k].get(b) ?? 0) + 1); } } }
for (const k of ['L', 'R'] as const) console.log('gun, hand', k, [...bins[k]].sort((a, b) => a[0] - b[0]).map(([x, n]) => `${x}:${n}`).join(' '));
const near: string[] = [];
for (const [n, m] of Object.entries(MOVES)) { let a = 99, b = 99; for (let i = 0; i < m.frames; i++) { const q = boneAt(n, i).q; if (q.ron > 0.3) a = Math.min(a, q.rs); if (q.lon > 0.3) b = Math.min(b, q.ls); } if (a < 30 || b < 30) near.push(`${n} R${a.toFixed(0)} L${b.toFixed(0)}`); }
console.log('scythe, hands nearer than 30 to the blade:', near.join('; ') || 'none');
