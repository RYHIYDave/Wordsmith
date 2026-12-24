// THE CHAINED ONE PAINTED ANEW: his frames worked out once and kept (his chains are slow to work out), for the look, the sheets and the bake.
//   framesOf(free, list): every frame of a list, from .cache/chained_anew/<hash of his sources>/, worked out if it is not there.
//   node --import tsx tools/chained_anew_work.ts [free ...]      works them all out, a state to a process
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import type { CoFrame, Free } from '../src/art/chained_anew';
import { caFrame, caMove, caMoves } from '../src/art/chained_anew_moves';
const src = ['src/art/chained_anew_moves.ts', 'src/art/boss_chains.ts'].map((p) => readFileSync(p)).reduce((h, b) => h.update(b), createHash('sha1')).digest('hex').slice(0, 12);
const dir = path.join(tmpdir(), 'chained_anew', src);
const kept = new Map<string, CoFrame[]>();
export function framesOf(free: Free, list: string): CoFrame[] {
  const key = `${free}-${list}`, have = kept.get(key);
  if (have) return have;
  const file = path.join(dir, `${key}.json`);
  let fr: CoFrame[];
  if (existsSync(file)) fr = JSON.parse(readFileSync(file, 'utf8'));
  else { fr = Array.from({ length: caMove(free, list).n }, (_, i) => caFrame(free, list, i)); mkdirSync(dir, { recursive: true }); writeFileSync(file, JSON.stringify(fr)); }
  kept.set(key, fr);
  return fr;
}
export async function workAll(frees: readonly Free[] = [0, 1, 2]): Promise<void> {
  await Promise.all(frees.map((fr) => new Promise<void>((ok, no) => { const c = spawn(process.execPath, ['--import', 'tsx', 'tools/chained_anew_work.ts', `one=${fr}`], { stdio: 'inherit' }); c.on('exit', (e) => (e ? no(new Error(`state ${fr}: ${e}`)) : ok())); })));
}
if (process.argv[1]?.endsWith('chained_anew_work.ts')) {
  const one = process.argv.find((a) => a.startsWith('one='));
  if (one) { const fr = Number(one.slice(4)) as Free, t0 = performance.now(); for (const m of caMoves(fr)) framesOf(fr, m.list); console.log(`state ${fr}: ${Math.round((performance.now() - t0) / 1000)} s`); }
  else { const w = process.argv.slice(2).map(Number) as Free[]; await workAll(w.length ? w : undefined); }
}
