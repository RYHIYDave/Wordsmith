// THE GUNSLINGER, MEASURED, every picture of every list: does a wand or a forearm lie in him, his legs, his head or his hat (December's own measure, spellslinger.ts clipsOf); does a wand go
// under the floor; is a wrist turned further than it goes; does a foot go under the floor, or slide while it stands; is a leg stretched out straight.
//   node --import tsx tools/heroes6_spellslinger_check.ts [list ..]
import { SS_B, measureSl } from '../src/art/heroes6/spellslinger';
import type { V3 } from '../src/art/skeleton';
import { LISTS, QUICK } from '../src/art/heroes6/spellslinger_lists';
import { RUN_CARRY } from '../src/dev/brawler_moves';
declare const process: { argv: string[] };
const only = process.argv.slice(2), len = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
let all = 0, seen = 0;
for (const l of LISTS) {
  if (only.length && !only.includes(l.name)) continue;
  const said = new Map<string, string[]>(), say = (k: string, i: number, v: number): void => { said.set(k, [...(said.get(k) ?? []), `${i}(${v.toFixed(1)})`]); };
  let was: ReturnType<typeof measureSl>['s'] | null = null;
  const go = l.stride ? (l.stride * 39.19) / l.n : l.name === 'reload_run' ? RUN_CARRY / 30 / QUICK : 0;
  for (let i = 0; i < l.n; i++) {
    const m = l.at(i), f = measureSl(m), s = f.s;
    seen++;
    for (const [k, v] of f.clips) if (v > 0.8) say(k, i, v);
    f.tips.forEach((t, h) => { if (t[2] < 0) say(`wand ${'LR'[h]} under the floor`, i, t[2]); });
    f.wrists.forEach((w, h) => { if (w > 62.5) say(`wrist ${'LR'[h]}`, i, w); });
    for (const S of ['L', 'R'] as const) {
      const toe = s[`toe${S}`], heel = s[`heel${S}`], low = Math.min(toe[2], heel[2]);
      if (low < -0.6) say(`foot ${S} under the floor`, i, low);
      if (len(s[`hip${S}`], s[`ankle${S}`]) > 0.998 * (SS_B.thigh + SS_B.shank)) say(`leg ${S} out straight`, i, 1);
      // (one that turns on the ball of his foot, and one who is carried in a roll, are left out)
      if (was && !m.turn && l.name !== 'roll') {
        const still = (p: V3, q: V3): number => (p[2] < 0.05 && q[2] < 0.05 ? Math.hypot(p[0] + go - q[0], p[1] - q[1]) : -1), d = [still(toe, was[`toe${S}`]), still(heel, was[`heel${S}`])].filter((v) => v >= 0);
        if (d.length && Math.min(...d) > 0.4) say(`foot ${S} slides`, i, Math.min(...d));
      }
    }
    was = s;
  }
  for (const v of said.values()) all += v.length;
  console.log(`${l.name} (${l.n}): ${said.size ? '' : 'clean'}`);
  for (const [k, v] of said) console.log(`   ${k}: ${v.length > 14 ? `${v.slice(0, 14).join(' ')} … ${v.length}` : v.join(' ')}`);
}
console.log(`GUNSLINGER CHECK DONE: ${seen} pictures, ${all} to look at`);
