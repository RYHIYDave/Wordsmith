// THE PYRAMID'S BLOWS, THEIR POINTS FOR THE FORCE CARD, out of the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4); and THE FEET: that no
// foot on the floor moves over it. (The swarm's card is written by the check that runs it: it is moved by its rules, not by frames.)
//   node --import tsx tools/tomb_force.ts [kind ...]      then   node tools/force_card.mjs --body docs/art/attacks/pyramid/<name>/force.json
import fs from 'node:fs';
import { TOMB } from '../src/art/tomb_looks';
import type { TombKind } from '../src/art/tomb_looks';
import { Fig } from '../src/art/desert_kit';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3, c: readonly [number, number]): [number, number] => { const q = project(g.W([p[0] + c[0], p[1] + c[1], p[2]]), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
interface How { name: string; kind: string; move: string; cls: string; new?: string; ends: 'through' | 'buried'; what: string; end?: number; start?: number; floor?: boolean }
const HOW: How[] = [
  { name: 'mummy', kind: 'mummy_bare', move: 'attack', cls: 'NEW', new: 'grab', ends: 'buried', what: 'the last two steps: both hands on him; its weapon the middle between its hands' },
  { name: 'cobra', kind: 'cobra', move: 'attack', cls: 'MONSTER', ends: 'buried', what: 'the strike in one line; its weapon its jaws' },
  { name: 'cobra_spit', kind: 'cobra', move: 'spit', cls: 'NEW', new: 'spit', ends: 'through', what: 'the spit; its weapon its jaws, at the fan let go' },
  { name: 'priest', kind: 'priest', move: 'attack', cls: 'NEW', new: 'sign', ends: 'buried', what: "the staff's foot driven down as the sign takes; its weapon the staff's foot", floor: true },
  { name: 'guardian', kind: 'guardian', move: 'attack', cls: 'MONSTER', ends: 'buried', what: 'the flat hand; its weapon the middle of its palm' },
  { name: 'guardian_drum', kind: 'guardian', move: 'drum', cls: 'NEW', new: 'bowl', ends: 'through', what: "the pillar's drum bowled down the hall; its weapon the drum, at the letting go", floor: true },
];
const only = process.argv.slice(2);
for (const h of HOW) {
  if (!TOMB[h.kind] || (only.length && !only.includes(h.kind))) continue;
  const K = TOMB[h.kind] as unknown as TombKind<unknown>;
  const c = K.clips[h.move];
  const carry = (f: number): readonly [number, number] => c.carry?.(f) ?? [0, 0];
  const n = Array.from({ length: c.frames }, (_, f) => f);
  const weaponOf = (f: number): V3 => (K.weapons?.[h.move] ?? K.weapon!)(c.pose(f));
  const weapon = n.map((f) => at(weaponOf(f), carry(f)));
  const chest = n.map((f) => at(K.chest!(c.pose(f)), carry(f)));
  const hit = c.hit as number;
  const w = weaponOf(hit);
  const dist = w[0] + carry(hit)[0];
  const foot = at([dist, 0, 0], [0, 0]);
  const target = h.floor ? weapon[hit] : [foot[0], r2(Math.max(foot[1] - 31, Math.min(foot[1], weapon[hit][1])))];
  const dir = `docs/art/attacks/pyramid/${h.name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({
    move: `the pyramid's ${h.name.split('_')[0]}, ${h.what}`, class: h.cls, ...(h.new ? { kind: h.new, whose: 'enemy' } : {}), made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/tomb_force.ts',
    H: r2(K.tall! / 2), struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: c.frames - 1 }, endsOn: h.ends, weapon, chest, target,
    notes: { game: 'not in the game yet: gameHitFrame is the frame it will land on; the show (part 2) has no numbers yet', reach: `${r2(dist / 39.19)} tiles` },
  }));
}
// THE FEET
const done = new Set<unknown>();
for (const [name, k0] of Object.entries(TOMB)) {
  const K = k0 as unknown as TombKind<unknown>;
  if (!K.feet || done.has(K.clips.walk) || (only.length && !only.includes(name))) continue;
  done.add(K.clips.walk);
  const down = K.down ?? 2.4;
  const line: string[] = [];
  for (const [m, clip] of Object.entries(K.clips)) {
    let [worst, where, under] = [0, -1, 0];
    const N = clip.loop ? clip.frames + 1 : clip.frames;
    const feet = Array.from({ length: N }, (_, f) => { const cc = clip.carry?.(f) ?? [0, 0]; return K.feet!(clip.pose(f)).map((p): V3 => [p[0] + cc[0], p[1] + cc[1], p[2]]); });
    for (let f = 1; f < N; f++) feet[f].forEach((p, i) => {
      const q = feet[f - 1][i];
      if (p[2] <= down + 0.6 && q[2] <= down + 0.6) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > worst) { worst = d; where = f; } }
      if (p[2] < down - 0.3) under = Math.max(under, down - p[2]);
    });
    line.push(`${m} ${r2(worst)}${worst > 0.8 ? ` SLIDES at ${where}` : ''}${under ? ` under ${r2(under)}` : ''}`);
  }
  console.log(`feet ${name}: ${line.join('; ')}`);
}
