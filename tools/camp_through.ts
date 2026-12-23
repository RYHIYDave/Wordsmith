// NOTHING PASSES THROUGH ANYTHING, by a sum (tools/jungle_look.ts, tools/camp_folk_force.ts): along each haft, blade and hook, how many places lie inside the
// man's own body, head, hips or thighs; and how far his lower sole is from the floor.
import type { Solid7 } from '../src/art/anew_solid';
export function pierced(b: Solid7, tool = /^(haft|axe|bit|claw|clawt|spike|sock)$/): { bad: number; where: string; sole: number } {
  type T = (typeof b.tris)[number];
  const names = b.partNames(), of = (r: RegExp): T[] => b.tris.filter((t) => r.test(names[t.g])), solid = ['body', 'head', 'skull', 'thighR', 'thighL', 'hips'].map((k) => [k, of(new RegExp(`^${k}$`))] as const);
  // (inside: an odd number of its sides straight above)
  const inside = (p: readonly number[], L: T[]): boolean => L.filter(({ p: [A, B, D] }) => { const d = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]); if (Math.abs(d) < 1e-9) return false; const x = p[0] - A[0], y = p[1] - A[1], u = (x * (D[1] - A[1]) - (D[0] - A[0]) * y) / d, v = ((B[0] - A[0]) * y - x * (B[1] - A[1])) / d; return u >= 0 && v >= 0 && u + v <= 1 && A[2] + (B[2] - A[2]) * u + (D[2] - A[2]) * v > p[2]; }).length % 2 === 1;
  let bad = 0; const where = new Map<string, number>();
  for (const t of of(tool)) for (let i = 0; i <= 12; i++) { const k = i / 12, p = [0, 1, 2].map((j) => t.p[0][j] * (1 - k) + t.p[1][j] * k); for (const [w, L] of solid) if (inside(p, L)) { bad++; const n = `${names[t.g]} in ${w}`; where.set(n, (where.get(n) ?? 0) + 1); break; } }
  const sole = Math.abs(Math.min(...of(/^(foot|toe)[RL]$/).flatMap((t) => t.p.map((p) => p[2]))));
  return { bad, where: [...where].map(([k, v]) => `${k} ${v}`).join(', '), sole };
}
