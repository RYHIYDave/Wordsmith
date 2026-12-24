// The pictures of tools/heroes6_gladiator_hold_page.py: npx tsx tools/heroes6_gladiator_hold_page.ts <dir> <the root of the painter's sources: . or an older tree>
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const [dir, root] = process.argv.slice(2), at = (f: string): string => resolve(root, 'src/art/heroes6', f);
const run = async (): Promise<void> => {
  const { G_CANVAS, paintGladiator } = await import(at('gladiator.ts')), { poseAt } = await import(at('gladiator_moves.ts')), { SHIELD, TWO } = await import(at('gladiator_ways.ts')), { looked } = await import('./heroes6_gladiator_hold_seen');
  mkdirSync(dir, { recursive: true });
  for (const [way, M] of [['shield', SHIELD], ['two', TWO]] as const) for (const [n, f] of [['stand', 0], ['run', 0], ['run', 8], ['tap1', 2], ['tap1', 5], ['tap1', 13], ['struck_f', 2]] as const) for (const [i, s] of ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'].entries()) {
    const m = M[n], p = poseAt(m, f, { arms: way }), px = paintGladiator(p, s).px, g = m.guard?.(f);
    if (root === '.' && g && g.r >= 1) looked(p, s as never, px, paintGladiator(p, s, { no: 'blades' }).px, true);
    writeFileSync(`${dir}/${way}_${n}_${f}_${i}.rgba`, Buffer.from(px.d));
    writeFileSync(`${dir}/size`, `${px.w} ${px.h} ${G_CANVAS.ax} ${G_CANVAS.ay}`);
  }
};
void run();
