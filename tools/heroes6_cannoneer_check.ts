// THE CANNONEER checked on his bones, picture by picture: the gun through his trunk, head, legs or arms; a hand off what it holds; anything of him under the
// floor; a foot that slides while it stands; the gun's mouth jumping between two pictures.   npx tsx tools/heroes6_cannoneer_check.ts [move ...]
import { CN_BUILD, GUN, buildCannoneer, gunAt, trunkSecs } from '../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../src/art/heroes6/cannoneer_rig';
import type { CnPosed } from '../src/art/heroes6/cannoneer_rig';
import { CN_MOVES, CN_REST, GOES, WALKS } from '../src/art/heroes6/cannoneer_moves';
import { add, dot, len, lerp3, mul, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const near = (p: V3, a: V3, b: V3): number => { const v = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), v) / Math.max(1e-6, dot(v, v)))); return len(sub(p, add(a, mul(v, t)))); };
let faults = 0, pics = 0;
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CN_MOVES);
for (const nm of names) {
  const m = CN_MOVES[nm], say: Record<string, string[]> = {}, bad = (k: string, f: number, v: number): void => { faults++; (say[k] ??= []).push(`${f}:${v.toFixed(1)}`); };
  let was: CnPosed | null = null;
  const end = m.keys[m.keys.length - 1].f, N = m.loop ? end - 1 : m.n;
  for (let f = 0; f <= N; f++) {
    pics++;
    const p = poseCannoneer(m, CN_REST, f), { s, gun } = p, secs = trunkSecs(s), least: Record<string, number> = {};
    const less = (k: string, v: number): void => { least[k] = Math.min(least[k] ?? 0, v); };
    for (let u = 4; u <= GUN.mouth; u += 1.5) {
      const c = gunAt(gun, u), r = u < 5 ? 3.2 : u < 7 ? 5 : u < 11 ? 6 : u < 29 ? 5.2 : 6.4;
      for (let i = 0; i + 1 < secs.length; i++) for (const k of [0, 0.5]) {
        const o = { c: lerp3(secs[i].c, secs[i + 1].c, k), fr: secs[i].fr + (secs[i + 1].fr - secs[i].fr) * k, bk: secs[i].bk, w: secs[i].w + (secs[i + 1].w - secs[i].w) * k }, d = sub(c, o.c), h = [secs[i].f[1] * secs[i].l[2] - secs[i].f[2] * secs[i].l[1], secs[i].f[2] * secs[i].l[0] - secs[i].f[0] * secs[i].l[2], secs[i].f[0] * secs[i].l[1] - secs[i].f[1] * secs[i].l[0]] as V3;
        if (Math.abs(dot(d, h)) > 2.2) continue;
        const x = dot(d, secs[i].f), y = dot(d, secs[i].l), e = Math.pow(Math.pow(Math.abs(x) / (x > 0 ? o.fr : o.bk), 2.5) + Math.pow(Math.abs(y) / o.w, 2.5), 0.4), far = Math.hypot(x, y);
        less('trunk', far - far / Math.max(e, 1e-6) - r);
      }
      less('head', near(c, s.head, add(s.head, mul(s.face[2], -2))) - r - 4.6);
      for (const [k, a, b, q] of [['thighL', s.hipL, s.kneeL, 6.4], ['thighR', s.hipR, s.kneeR, 6.4], ['shinL', s.kneeL, s.ankleL, 5], ['shinR', s.kneeR, s.ankleR, 5], ['armL', s.shoulderL, s.elbowL, 4.0], ['armR', s.shoulderR, s.elbowR, 4.0], ['foreL', s.elbowL, lerp3(s.elbowL, s.handL, 0.7), 3.2], ['foreR', s.elbowR, lerp3(s.elbowR, s.handR, 0.7), 3.2]] as const) less(k, near(c, a, b) - r - q);
    }
    for (const [k, v] of Object.entries(least)) if (v < -1.6) bad(`gun in ${k}`, f, -v);
    if (p.miss > 1.2) bad('hand off', f, p.miss);
    let low = 0, what = '';
    const b = buildCannoneer({ ...p, worn: 3 - p.less }), parts = b.parts();
    for (const t of b.tris) for (const q of t.p) if (q[2] < low) { low = q[2]; what = parts[t.g]; }
    if (low < -1.2) bad(`under the floor (${what})`, f, -low);
    if (was && !['roll', 'big_go', 'fall'].includes(nm)) {
      if (['L', 'R'].some((k) => (p.q as unknown as Record<string, number>)[k === 'L' ? 'lfx' : 'rfx'] === undefined)) continue;
      const go = nm === 'run' || nm === 'town_walk' ? GOES : /^big_(walk|lift|take)/.test(nm) ? GOES * WALKS : 0;
      for (const [k, now, old] of [['L', s.toeL, was.s.toeL], ['R', s.toeR, was.s.toeR]] as const) if (now[2] < 0.4 && old[2] < 0.4) { const d = Math.hypot(now[0] - old[0] + go, now[1] - old[1]); if (d > 1.6) bad(`foot ${k} slides`, f, d); }
      if (nm.startsWith('stand') || nm.startsWith('town') || nm === 'run') { const d = len(sub(gunAt(gun, GUN.mouth), gunAt(was.gun, GUN.mouth))); if (d > 7) bad('mouth jumps', f, d); }
    }
    was = p;
  }
  console.log(`${nm} (${N + 1}): ${Object.keys(say).length ? '' : 'clean'}`);
  for (const [k, v] of Object.entries(say)) console.log(`   ${k}: ${v.length} of ${N + 1}  ${v.slice(0, 14).join(' ')}`);
}
void CN_BUILD;
console.log(`CANNONEER CHECK: ${names.length} moves, ${pics} pictures, ${faults} faults`);
