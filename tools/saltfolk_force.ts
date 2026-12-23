// THE SALT FLAT'S BLOWS, THEIR POINTS FOR THE FORCE CARD, from the sculpts' own joints (docs/art/ATTACK_STANDARD.md 4.4; as tools/desert_force.ts):
//   node --import tsx tools/saltfolk_force.ts ; node tools/force_card.mjs --body docs/art/attacks/salt/*/force.json
// And THE FEET: that no foot of the crab's or the cultist's on the floor moves over it while it walks.
import fs from 'node:fs';
import { SALTFOLK } from '../src/art/saltfolk_looks';
import type { Kind } from '../src/art/desert_looks';
import type { Clip } from '../src/art/desert_kit';
import { Fig } from '../src/art/desert_kit';
import { wcJaws, wcPost } from '../src/art/saltfolk_cultist';
import { project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const g = new Fig(45);
const r2 = (v: number): number => Math.round(v * 100) / 100;
const at = (p: V3): [number, number] => { const q = project(g.W(p), 'front'); return [r2(q[0] / 2), r2(q[1] / 2)]; };
type Any = Kind<unknown>;
const J = (f: unknown): ((p: unknown) => V3) => f as (p: unknown) => V3;
/** what: the kind, the list, its weapon, its class, how it ends, whether its mark is the floor and not him. */
const BLOWS: Record<string, { of: string; list: string; weapon?: (p: unknown) => V3; cls: string; kind?: string; ends: 'through' | 'buried'; what: string; floor?: boolean; start?: number }> = {
  worm_leap: { of: 'worm', list: 'attack', cls: 'NEW', kind: 'leap', ends: 'through', what: 'the leap at his throat and on over him; its weapon its jaws' },
  crab_hammer: { of: 'crab', list: 'attack', cls: 'MONSTER', ends: 'buried', what: "the claw brought down on the salt before him; its weapon the claw's middle" },
  cultist_gaff: { of: 'cultist', list: 'attack', weapon: undefined, cls: 'MONSTER', ends: 'buried', what: "the gaff brought over and down; its weapon the hook's point" },
  cultist_post: { of: 'cultist', list: 'boom', weapon: J(wcPost), cls: 'MONSTER', ends: 'buried', what: "the post driven on the floor; its weapon the post's foot; its mark is the floor, not him", floor: true },
  cultist_worm: { of: 'cultist', list: 'maw', weapon: J(wcJaws), cls: 'MONSTER', ends: 'buried', what: 'the worm out of him, its whole length; its weapon its jaws', start: 29 },
};
for (const [name, b] of Object.entries(BLOWS)) {
  const K = SALTFOLK[b.of] as unknown as Any;
  const c = (K.clips[b.list as 'attack'] ?? K.more?.[b.list]) as Clip<unknown>;
  const s = b.start ?? 0;
  const poses = Array.from({ length: c.frames - s }, (_, f) => c.pose(f + s));
  const weapon = poses.map((p) => at((b.weapon ?? K.weapon)(p)));
  const hit = (c.hit as number) - s;
  const w = (b.weapon ?? K.weapon)(poses[hit]);
  const foot = at([w[0], 0, 0]);
  const dir = `docs/art/attacks/salt/${name}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({
    move: `the salt flat's ${b.of}, ${b.what}`, class: b.cls, ...(b.kind ? { kind: b.kind, whose: 'enemy' } : {}), made: 'new', view: 'facing you, turned right (yaw 45)', points: 'from the sculpt: tools/saltfolk_force.ts',
    H: r2(K.tall(K.clips.stand.pose(0)) / 2), struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: poses.length - 1 }, endsOn: b.ends,
    weapon, chest: poses.map((p) => at(K.chest(p))), target: b.floor ? weapon[hit] : [foot[0], r2(Math.max(foot[1] - 31, Math.min(foot[1], weapon[hit][1])))],
    notes: { game: 'not in the game yet: gameHitFrame is the frame it will land on; the show (part 2) has no numbers yet', reach: `${r2(w[0] / 39.19)} tiles`, from: s ? `frame ${s} of its list, where it is out and begins to draw back` : 'frame 0' },
  }));
}
