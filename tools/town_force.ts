// THE OASIS TOWN'S FOUR (and the raider on foot): THEIR BEST BLOWS' POINTS FOR THE FORCE CARD, taken from the sculpts' own joints
// (docs/art/ATTACK_STANDARD.md 4.4; as tools/desert_force.ts does), and THE FEET: that no foot on the floor moves over it.
//   node --import tsx tools/town_force.ts        writes docs/art/attacks/town/<kind>/force.json, prints the feet
//   node tools/force_card.mjs --body docs/art/attacks/town/*/force.json
import fs from 'node:fs';
import { TOWN, clipOf } from '../src/art/town_looks';
import { Fig, TILE3 } from '../src/art/desert_kit';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3, c: readonly [number, number]): [number, number] => { const q = project(g.W([p[0] + c[0], p[1] + c[1], p[2]]), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
const HOW: Record<string, { cls: string; kind?: string; ends: 'through' | 'buried'; what: string; own?: boolean }> = {
  imp: { cls: 'NEW', kind: 'throw', ends: 'through', what: 'the ember torn out of its own mouth and thrown; its weapon its right fist' },
  lizard: { cls: 'NEW', kind: 'bite', ends: 'through', what: 'the bite, thrown forward off all four feet; its weapon the end of its jaws' },
  guard: { cls: 'NEW', kind: 'thrust', ends: 'buried', what: "the thrust after two stamps; its weapon the spear's point" },
  camel: { cls: 'MONSTER', ends: 'through', what: "the hook brought down from over the rider's head at the gallop; its weapon the hook", own: true },
  rider: { cls: 'MONSTER', ends: 'through', what: 'on foot: the hook all the way round; its weapon the hook' },
};
for (const [name, how] of Object.entries(HOW)) {
  const K = TOWN[name];
  const c = clipOf(name, 'attack');
  // (the camel's own running is taken off: the blow is measured as the rider strikes it, not as the beast carries it)
  const carry = (f: number): readonly [number, number] => (how.own ? [0, 0] : c.carry?.(f) ?? [0, 0]);
  const n = Array.from({ length: c.frames }, (_, f) => f);
  const weapon = n.map((f) => at(K.weapon(c.pose(f)), carry(f)));
  const chest = n.map((f) => at(K.chest(c.pose(f)), carry(f)));
  const hit = c.hit as number;
  const w = K.weapon(c.pose(hit));
  const dist = w[0] + carry(hit)[0];
  const foot = at([dist, how.own ? w[1] : 0, 0], [0, 0]);
  const target = name === 'imp' ? weapon[hit] : [foot[0], r2(Math.max(foot[1] - 31, Math.min(foot[1], weapon[hit][1])))];
  const dir = `docs/art/attacks/town/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  // (the camel raider's height for the card is the RIDER's: it is his arm and his pole that strike)
  const H = name === 'camel' ? TOWN.rider.tall : K.tall;
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({
    move: `the oasis town's ${name}, ${how.what}`, class: how.cls, ...(how.kind ? { kind: how.kind, whose: 'enemy' } : {}), made: 'new',
    view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/town_force.ts', H: r2(H / 2), struckH: 31, gameHitFrame: hit,
    beats: { start: 0, contact: hit, end: c.frames - 1 }, endsOn: how.ends, weapon, chest, target,
    notes: { game: 'not in the game yet: gameHitFrame is the frame it will land on', reach: `${r2(dist / TILE3)} tiles` },
  }));
}
for (const [name, K] of Object.entries(TOWN)) {
  if (!K.feet) continue;
  const out: string[] = [];
  for (const [m, clip] of Object.entries({ ...K.clips, ...K.more })) {
    if (m === 'die' || m === 'rise' || m === 'fly') continue;
    let worst = 0;
    let where = -1;
    let off = 0;
    const N = clip.loop ? clip.frames + 1 : clip.frames;
    const feet = Array.from({ length: N }, (_, f) => { const F = K.feet!(clip.pose(f)); const cc = clip.carry?.(f) ?? [0, 0]; return { ...F, at: F.at.map((p) => [p[0] + cc[0], p[1] + cc[1], p[2]]) }; });
    for (let f = 1; f < N; f++) feet[f].at.forEach((p, i) => {
      const q = feet[f - 1].at[i];
      const on = (u: number): boolean => u <= feet[f].down + 0.6;
      if (on(p[2]) && on(q[2])) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > worst) { worst = d; where = f; } }
      if (p[2] < feet[f].down - 0.4) off = Math.max(off, feet[f].down - p[2]);
    });
    out.push(`${m} ${r2(worst)}${worst > 0.7 ? `@${where} SLIDES` : ''}${off ? ` UNDER ${r2(off)}` : ''}`);
  }
  console.log(`feet ${name}: ${out.join(', ')}`);
}
