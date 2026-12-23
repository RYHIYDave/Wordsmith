// THE FORCE CARDS' POINTS of the Cantor's strike and shout (docs/art/ATTACK_STANDARD.md 4.3, 4.4), from the sculpt: him painted again
// (src/art/cantor_anew_moves.ts) and him as he is live (src/art/cantor.ts), both in his side `front`.
//   npx tsx tools/cantor_force.ts      writes docs/art/attacks/cantor/<strike|shout>/force.json and live_force.json; then tools/force_card.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { CANTOR, CANTOR_BODY, STAFF_LONG, pipesOf, staffOf } from '../src/art/cantor';
import { anewStage, bellAt, pipesAnew } from '../src/art/cantor_anew';
import { CANTOR_NEW, lookOf, momentAnew } from '../src/art/cantor_anew_moves';
import { TILE3, momentOf } from '../src/art/new_mobs3';
import { add, lerp3, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const st = anewStage('front'), [ox, oy] = st.at([0, 0, 0]);
const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [+(x - ox).toFixed(1), +(y - oy).toFixed(1)]; };
const n = Math.round(2.2 * 30) + 1, HIT = 30;
const s0 = momentAnew('stand', 0).s, H = -at(add(s0.head, mul(s0.face[2], CANTOR_BODY.headR[2])))[1];
const sets = {
  strike: { fwd: 2.73, left: -0.29, weapon: (t: number, now: boolean): V3 => {
    if (now) { const m = momentAnew('attack', t), L = lookOf('attack', m), b = bellAt(L, m.s.chest[1]); return add(b.hang, mul(b.down, 6)); }
    const m = momentOf(CANTOR, CANTOR.attack, t), f = staffOf(m.s, m.q);
    return add(f.foot, mul(f.up, STAFF_LONG));
  }, move: 'attack' },
  // (the shout: what lets go is the mouth of his middle pipe. Whom it strikes on the CONTACT frame stands within 1.3 tiles of him: the front begins at
  // 0.59 and has run 0.57 by the frame's end, and strikes 0.15 before it, act1/cantor.gd SHOUT. One tile is taken. From there it rolls on by itself.)
  shout: { fwd: 1.0, left: 0, weapon: (t: number, now: boolean): V3 => {
    if (now) { const m = momentAnew('shout', t); return pipesAnew(m.s, lookOf('shout', m))[4].top; }
    return pipesOf(momentOf(CANTOR, CANTOR.more!.shout, t).s)[4].top;
  }, move: 'shout' },
} as const;
for (const [name, q] of Object.entries(sets)) {
  const of = (now: boolean): Record<string, unknown> => {
    const weapon: [number, number][] = [], chest: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const t = i / 30, mob = now ? CANTOR_NEW : CANTOR, s = momentOf(mob, q.move === 'attack' ? mob.attack : mob.more!.shout, t).s;
      weapon.push(at(q.weapon(t, now)));
      chest.push(at(lerp3(s.ribs, s.neck, 0.5)));
    }
    const foot = at([q.fwd * TILE3, q.left * TILE3, 0]), up = Math.max(-62, Math.min(0, weapon[HIT][1] - foot[1]));
    return { move: `the Cantor's ${name}, ${now ? 'painted again' : 'live today'}`, class: 'BOSS', made: now ? 'redrawn' : 'new', view: 'facing you, turned right (his side `front`)', points: 'from the sculpt: tools/cantor_force.ts', H: +H.toFixed(1), struckH: 62,
      gameHitFrame: HIT, beats: { start: 0, contact: HIT, end: n - 1 }, endsOn: name === 'strike' ? 'buried' : 'through', weapon, chest, target: [foot[0], +(foot[1] + up).toFixed(1)],
      // (the kick and the throw are the game's own, act1/cantor.gd: the kick 5 while CANTOR_ANEW is on, 4 off; the throw as it is)
      fx: { smear: now ? (name === 'strike' ? 140 : 74) : 0, burst: name === 'strike' ? 190 : 380, hold: 0.1, kick: now ? 5 : 4, thrown: name === 'strike' ? 0 : 22, flash: true } };
  };
  const dir = `docs/art/attacks/cantor/${name}`, live = of(false), now = of(true);
  writeFileSync(`${dir}/live_force.json`, JSON.stringify(live));
  const num = JSON.parse(execFileSync('node', ['tools/force_card.mjs', '--numbers', `${dir}/live_force.json`]).toString().split('\n')[0]);
  // (docs/art/ATTACK_STANDARD.md 2.4: what lets go in the shout is a voice; no weapon meets a body)
  if (name === 'shout') now.exceptions = { contactReach: 'a voice strikes at a distance: no weapon to lay on the target (the reach is the fight\'s own); agreed by the main chat, 23 Dec 2026' };
  now.replaces = Object.fromEntries(['strikePath', 'strikePeak', 'bodyRange', 'windupPath', 'smear', 'kick'].map((k) => [k, num[k] ?? num.numbers?.[k] ?? 0]));
  writeFileSync(`${dir}/force.json`, JSON.stringify(now));
}
