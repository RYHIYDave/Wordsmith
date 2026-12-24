// THE OPEN DUNES' SIX ATTACKS, THEIR POINTS FOR THE FORCE CARD, taken from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4), and
// THE FEET: that no foot on the floor moves over it, in any frame of any move.
//   node --import tsx tools/desert_force.ts            writes docs/art/attacks/{desert,canyon}/<kind>/force.json, prints the feet
//   node tools/force_card.mjs --body docs/art/attacks/desert/*/force.json
// Game px, (0, 0) the floor point under it at the move's first frame, y down; read facing you, turned right (yaw 45).
import fs from 'node:fs';
import { DESERT } from '../src/art/desert_looks';
import type { Kind, Move } from '../src/art/desert_looks';
import { CANYON } from '../src/art/canyon_looks';
import { Fig } from '../src/art/desert_kit';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3, c: readonly [number, number]): [number, number] => { const q = project(g.W([p[0] + c[0], p[1] + c[1], p[2]]), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
const HOW: Record<string, { cls: string; kind?: string; ends: 'through' | 'buried'; what: string; wall?: boolean }> = {
  jackal: { cls: 'NEW', kind: 'leap', ends: 'through', what: 'the leap: its jaws at his throat, on over him' },
  devil: { cls: 'NEW', kind: 'sweep', ends: 'through', what: 'the sweep: straight through him; its weapon the front of its mouth' },
  grub: { cls: 'NEW', kind: 'bite', ends: 'buried', what: 'the bite up out of the sand; its weapon the middle of its jaws' },
  raider: { cls: 'MONSTER', ends: 'through', what: "the cut at full reach; its weapon the sword's point" },
  archer: { cls: 'NEW', kind: 'shot', ends: 'through', what: "the shot; its weapon the arrow's nock on the string, home at the loose" },
  snake: { cls: 'MONSTER', ends: 'buried', what: 'the strike out of its crack; its weapon its jaws' },
  // (his mark is the wall, not the hero: the target is the wall's face where his right fist goes into it)
  golem: { cls: 'MONSTER', ends: 'buried', what: 'a forearm into each wall; its weapon his right fist', wall: true },
  giant: { cls: 'MONSTER', ends: 'buried', what: "the pillar brought down; its weapon the middle of the pillar's great end" },
};
for (const [name, k0] of [...Object.entries(DESERT), ...Object.entries(CANYON).filter(([n]) => n in HOW)]) {
  const place = name in CANYON ? 'canyon' : 'desert';
  const K = k0 as unknown as Kind<unknown>;
  const c = K.clips.attack;
  const how = HOW[name];
  const carry = (f: number): readonly [number, number] => c.carry?.(f) ?? [0, 0];
  const n = Array.from({ length: c.frames }, (_, f) => f);
  const weapon = n.map((f) => at(K.weapon(c.pose(f)), carry(f)));
  const chest = n.map((f) => at(K.chest(c.pose(f)), carry(f)));
  const hit = c.hit as number;
  const w = K.weapon(c.pose(hit));
  const dist = w[0] + carry(hit)[0];
  // (the hero, 31 tall, dead ahead where the blow lands: the point of his middle line nearest it)
  const foot = at([dist, 0, 0], [0, 0]);
  const target = how.wall ? weapon[hit] : [foot[0], r2(Math.max(foot[1] - 31, Math.min(foot[1], weapon[hit][1])))];
  const dir = `docs/art/attacks/${place}/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({
    move: `the ${place === 'canyon' ? "slot canyon's" : "open dunes'"} ${name}, ${how.what}`, class: how.cls, ...(how.kind ? { kind: how.kind, whose: 'enemy' } : {}), made: 'new',
    view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/desert_force.ts', H: r2(K.tall(K.clips.stand.pose(0)) / 2), struckH: 31, gameHitFrame: hit,
    beats: { start: 0, contact: hit, end: c.frames - 1 }, endsOn: how.ends, weapon, chest, target,
    notes: { game: 'not in the game yet: gameHitFrame is the frame it will land on; the show (part 2) has no numbers yet', reach: `${r2(dist / 39.19)} tiles` },
  }));
  if (!K.feet) continue;
  for (const m of Object.keys(K.clips) as Move[]) {
    const clip = K.clips[m];
    let worst = 0;
    let where = -1;
    let off = 0;
    const N = clip.loop ? clip.frames + 1 : clip.frames;
    const feet = Array.from({ length: N }, (_, f) => { const F = K.feet!(clip.pose(f)); const cc = clip.carry?.(f) ?? [0, 0]; return { ...F, at: F.at.map((p) => [p[0] + cc[0], p[1] + cc[1], p[2]]) }; });
    for (let f = 1; f < N; f++) feet[f].at.forEach((p, i) => {
      const q = feet[f - 1].at[i];
      const on = (u: number): boolean => u <= feet[f].down + 0.6;
      if (on(p[2]) && on(q[2])) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > worst) { worst = d; where = f; } }
      if (p[2] < feet[f].down - 0.3) off = Math.max(off, feet[f].down - p[2]);
    });
    console.log(`feet ${name} ${m}: furthest a foot on the floor moves in a frame ${r2(worst)}${worst > 0.6 ? ` at ${where}  SLIDES` : ''}${off ? `; under the floor ${r2(off)}` : ''}`);
  }
}
