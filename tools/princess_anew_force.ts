// THE FORCE OF HER GREAT BLOWS (docs/art/ATTACK_STANDARD.md), from the sculpt's own points, the new body's and today's, the same way:
//   npx tsx tools/princess_anew_force.ts <out dir>     then: node tools/force_card.mjs --body <out dir>/<blow>.json      (<blow>_today.json: today's)
import { mkdirSync, writeFileSync } from 'node:fs';
import { PW_MOVES, bonesAt, steedOf } from '../src/art/princess_anew_moves';
import { steedMarks } from '../src/art/princess_anew_steed';
import { PRINCESS, lashVine } from '../src/art/princess_moves';
import { PRINCESS_BODY, PRINCESS_REST } from '../src/art/princess';
import { riderAt, steedPoseAt } from '../src/art/princess_ride';
import { steedPoints } from '../src/art/spectral_steed';
import { project, solve } from '../src/art/skeleton';
// (the leap: the game's own carry is in it, four tiles and a half while it is in the air)
import type { Posed, Skeleton, V3 } from '../src/art/skeleton';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const xy = (p: V3, v: string): number[] => { const q = project(p, v as never); return [q[0], q[1]].map((n) => +n.toFixed(2)); };
const oldLash = (t: number): { s: Skeleton; q: Posed } => { const q = { ...PRINCESS_REST, ...PRINCESS.attack.motion.keys[Math.round(t * 30)].pose } as unknown as Posed; return { s: solve(PRINCESS_BODY, q), q }; };
const oldRide = (t: number): Skeleton => solve(PRINCESS_BODY, { ...PRINCESS_REST, ...riderAt('rideLeap', t) } as unknown as Posed);
for (const [name, hit, end, move, view] of [['lash', 24, 36, "the Princess's nettle vine", 'turn45'], ['leap', 26, 30, "the steed's forehooves", 'turn45'], ['snare', 25, 36, "the Princess's two hands, dashed down", 'turn45'], ['eleven', 29, 40, "the Princess's two arms, flung", 'turn45']] as const) for (const old of [false, true]) {
  const at = (i: number): { w: V3; c: V3; head: number } => {
    const t = i / 30;
    if (name === 'lash') { if (old) { const { s, q } = oldLash(t), v = lashVine(s, (q as unknown as { draw?: number }).draw ?? 0, t); return { w: v[Math.round(v.length * 0.3)], c: s.neck, head: s.head[2] }; } const s = bonesAt(PW_MOVES.attack, t), v = PW_MOVES.attack.whip!(s, t).v; return { w: v[Math.round(v.length * 0.3)], c: s.neck, head: s.head[2] }; }
    if (name === 'snare' || name === 'eleven') { const q = { ...PRINCESS_REST, ...PRINCESS.more![name].motion.keys[i].pose } as unknown as Posed, s = old ? solve(PRINCESS_BODY, q) : bonesAt(PW_MOVES[name], t); return { w: s.handR, c: s.neck, head: s.head[2] }; }
    const far = 4.5 * 39.19 * Math.max(0, Math.min(1, (t - 0.36) / (26 / 30 - 0.36))), go = (v: V3): V3 => [v[0] + far, v[1], v[2]];
    if (old) { const p = steedPoints(steedPoseAt('rideLeap', t)), s = oldRide(t); return { w: go(p.hoof0), c: go(p.chest), head: s.head[2] }; }
    const p = steedMarks(steedOf('rideLeap', t)), s = bonesAt(PW_MOVES.rideLeap, t); return { w: go(p.hoof0), c: go(p.chest), head: s.head[2] };
  };
  const fr = Array.from({ length: end + 1 }, (_, i) => at(i)), top = Math.round(fr[0].head + (old ? 9 : 14));
  writeFileSync(`${out}/${name}${old ? '_today' : ''}.json`, JSON.stringify({ move: move + (old ? ' (today)' : ''), class: 'BOSS', made: 'mend', replaces: {}, view, points: 'from the sculpt: tools/princess_anew_force.ts', H: top, struckH: 58, gameHitFrame: hit, beats: { start: 0, contact: hit, end }, endsOn: name === 'lash' ? 'through' : 'buried', target: xy(fr[hit].w, view), weapon: fr.map((f) => xy(f.w, view)), chest: fr.map((f) => xy(f.c, view)) }));
}
