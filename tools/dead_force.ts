// THE PRISON'S DEAD, THEIR BLOWS' POINTS FOR THE FORCE CARD, from the bones' own joints (docs/art/ATTACK_STANDARD.md 4.4), and their feet.
//   node --import tsx tools/dead_force.ts     writes docs/art/attacks/prison/<blow>/force.json, prints how far a foot on the floor slides
//   node tools/force_card.mjs --body docs/art/attacks/prison/*/force.json
// Game px, (0, 0) the floor point under him at the move's first frame, y down; read facing you, turned right (side 0).
import fs from 'node:fs';
import { BIG, LONG, REACH, STANDS, bowman, solve } from '../src/art/dead_bones';
import type { Pose, Who } from '../src/art/dead_bones';
import { at, shot } from '../src/art/dead_solid';
import type { V3 } from '../src/art/dead_solid';
import { CLIPS } from '../src/art/dead_moves';
const r2 = (v: number): number => Math.round(v * 100) / 100;
const px = (p: V3): [number, number] => { const q = shot(p, 0); return [r2(q[0] / 2), r2(q[1] / 2)]; };
const BLOWS: { dir: string; who: Who; move: string; cls: string; kind?: string; ends: 'through' | 'buried'; what: string }[] = [
  { dir: 'skeleton_heave', who: 'skeleton', move: 'attack', cls: 'MONSTER', ends: 'buried', what: "the skeleton's heave, over the shoulder and into the floor; its weapon the sword's point" },
  { dir: 'skeleton_sweep', who: 'skeleton', move: 'sweep', cls: 'MONSTER', ends: 'through', what: "the skeleton's backhand, wide and through him; its weapon the sword's point" },
  { dir: 'archer_shot', who: 'archer', move: 'attack', cls: 'NEW', kind: 'shot', ends: 'through', what: "the bone archer's shot; its weapon the arrow's nock: on his back, on the string, home at the loose" },
  { dir: 'champion_cleave', who: 'champion', move: 'attack', cls: 'MONSTER', ends: 'buried', what: "the champion's cleave, both hands, into the floor; its weapon the great sword's point" },
  { dir: 'boneward_thrust', who: 'boneward', move: 'attack', cls: 'NEW', kind: 'thrust', ends: 'buried', what: "the boneward's thrust, through where his shield was; its weapon the spear's point" },
  { dir: 'boneward_bash', who: 'boneward', move: 'bash', cls: 'NEW', kind: 'shield', ends: 'buried', what: "the boneward's bash, up through the boards; its weapon the shield's middle" },
  { dir: 'boneward_throw', who: 'boneward', move: 'throw', cls: 'NEW', kind: 'throw', ends: 'through', what: "the boneward's throw; its weapon the fist the spear leaves" },
  { dir: 'marksman_shot', who: 'marksman', move: 'attack', cls: 'NEW', kind: 'shot', ends: 'through', what: "the marksman's shot; its weapon the arrow's nock: on his back, on the string, home at the loose" },
  { dir: 'marksman_pierce', who: 'marksman', move: 'pierce', cls: 'NEW', kind: 'shot', ends: 'through', what: "the marksman's great shot, on one knee; its weapon the arrow's nock" },
];
for (const B of BLOWS) {
  const Z = BIG[B.who], hold = CLIPS[B.who][B.move].hold ?? ((): number => 1), big = (p: V3): V3 => [p[0] * Z, p[1] * Z, p[2] * Z];
  const c = CLIPS[B.who][B.move], hit = c.hit!, n = Array.from({ length: c.frames }, (_, f) => f);
  const pose = (f: number): Pose => c.pose!(f - (f % hold(f)));
  const weapon = n.map((f) => { const F = solve(pose(f), B.who); return px(big(B.move === 'bash' ? F.shield.o : B.move === 'throw' ? at(F.foreR, [0, 0, LONG.armFore + 2]) : bowman(B.who) ? (f < hit ? at(F.foreR, [0, 0, LONG.armFore + 2]) : at(F.arms, [-5.6, 0, 0])) : at(F.arms, [0, 0, REACH[B.who]]))); });
  const chest = n.map((f) => px(big(at(solve(pose(f), B.who).chest, [0, 0, 8]))));
  const S = solve(STANDS[B.who], B.who), H = r2(Math.max(...[-6, -3, 0, 3, 6].map((x) => at(S.skull, [x, 0, 13.1])[2])) * Z / 2);
  const tip = big(at(solve(pose(hit), B.who).arms, [0, 0, REACH[B.who]]));
  // (the hero, 31 tall, dead ahead at the end of its reach: 1.25 tiles; the point of his middle line nearest the blow)
  const foot = px([Math.min({ champion: 71, boneward: 75 }[B.who as string] ?? 49, tip[0]), 0, 0]);
  const target = B.cls === 'NEW' && B.move !== 'attack' || bowman(B.who) ? weapon[hit] : [foot[0], r2(Math.max(foot[1] - 31, Math.min(foot[1], weapon[hit][1])))];
  const dir = `docs/art/attacks/prison/${B.dir}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/force.json`, JSON.stringify({ move: B.what, class: B.cls, ...(B.kind ? { kind: B.kind, whose: 'enemy' } : {}), made: 'new', view: 'facing you, turned right (side 0)', points: 'from the bones: tools/dead_force.ts',
    H, struckH: 31, gameHitFrame: hit, beats: { start: 0, contact: hit, end: c.frames - 1 }, endsOn: B.ends, weapon, chest, target, notes: { game: 'behind DEAD_ANEW, off; lands on the frame the game strikes (monster.gd: its wind-up 0.4 s, the archer 0.55 s, the champion 0.8 s, the boneward 0.7, 0.55 and 0.75 s, the marksman 0.7 and 1.6 s)' } }));
}
// THE FEET: walked at the game's pace, how far a foot that bears him moves over the floor in a frame
for (const [who, speed] of [['skeleton', 3], ['archer', 2.8], ['champion', 1.6], ['boneward', 1.5], ['marksman', 1.8]] as const) for (const m of ['walk', 'run']) {
  if (!CLIPS[who][m]) continue;
  const c = CLIPS[who][m], go = (speed * 39.19) / 30 / BIG[who];
  let worst = 0, least = 99;
  for (const s of ['footR', 'footL'] as const) for (let f = 0; f < c.frames; f++) {
    const a = c.pose!(f)[s], b = c.pose!(f + 1)[s];
    least = Math.min(least, a[2]);
    if (Math.abs(a[2] - LONG.ankle) < 0.05 && Math.abs(b[2] - LONG.ankle) < 0.05) worst = Math.max(worst, Math.abs(b[0] + go - a[0]));
  }
  console.log(`feet ${who} ${m}: a foot that bears him slides at most ${r2(worst)} dots a frame; its ankle never under ${r2(least)}`);
}
