// THE FORCE OF THE PAIR'S GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpts' own points, seen from its side:
//   npx tsx tools/pair_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { TILE3 } from '../src/art/new_mobs3';
import { MOVES_OF, framesOf } from '../src/art/pair_anew_moves';
import { tipsOfClaw } from '../src/art/scraper_anew';
import type { SaPose } from '../src/art/scraper_anew';
import { pointOf } from '../src/art/quill_anew';
import type { QaPose } from '../src/art/quill_anew';
import { worldOf as qaWorld } from '../src/art/quill';
import { worldOf } from '../src/art/scraper';
import { lerp3, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3): number[] => { const q = project(p, 'turn45' as never); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const claw = (k: number) => (P: SaPose): V3 => { const [a, b] = tipsOfClaw(P, k); return worldOf(P, lerp3(a, b, 0.5)); };
const eyes = (P: SaPose): V3 => worldOf(P, [31, 0, 24]), chest = (P: SaPose): V3 => worldOf(P, [10, 0, 4]);
const sa = (list: string): SaPose[] => framesOf('sa', list).map((f) => f.P as SaPose), ql = (list: string): QaPose[] => framesOf('ql', list).map((f) => f.P as QaPose);
const card = (name: string, move: string, H: number, F: readonly unknown[], hit: number, weapon: number[][], body: number[][], more: object = {}): void => {
  writeFileSync(`${out}/${name}.json`, JSON.stringify({ move, class: 'BOSS', made: 'mend', replaces: {}, view: 'facing the right of the screen (its side `side`)', points: 'from the sculpt: tools/pair_anew_force.ts',
    H: +H.toFixed(2), struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end: F.length - 1 }, endsOn: 'buried', target: weapon[hit], weapon, chest: body, ...more }));
};
{
  const top = eyes(sa('idle')[0])[2];
  for (const [name, list, hit, move, of] of [['scour', 'scour', 30, "the Scraper's scour", claw(0)], ['sheet', 'strip', 30, "the Scraper's shears brought down on the sheet", claw(0)], ['snap', 'attack', 15, "the Scraper's claw snap", claw(0)]] as const) {
    const F = sa(list);
    card(name, move, top, F, hit, F.map((P) => xy(of(P))), F.map((P) => xy(chest(P))), list === 'scour' ? { endsOn: 'through' } : {});
  }
}
{
  for (const [name, k] of [['snipl', 0], ['snipr', 1]] as const) {
    const F = sa(name);
    card(name, `the Scraper's ${name}`, eyes(sa('idle')[0])[2], F, 13, F.map((P) => xy(claw(k)(P))), F.map((P) => xy(chest(P))));
  }
}
{
  const F = ql('attack'), H = 114;
  card('stab', "the Quill's stab", H, F, 18, F.map((P) => xy(pointOf(P))), F.map((P) => xy(qaWorld(P, [13, 0, 7]))));
}
void TILE3; void MOVES_OF;
