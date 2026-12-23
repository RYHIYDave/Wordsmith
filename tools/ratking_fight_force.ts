// THE GIANT RAT KING'S FORCE POINTS, from the sculpt (docs/art/ATTACK_STANDARD.md 4.3, 4.4): npx tsx tools/ratking_fight_force.ts <dir>
// writes force_<move>.json; then node tools/force_card.mjs --body <dir>/force_*.json. The view: facing you, turned right (his side `front`).
import { mkdirSync, writeFileSync } from 'node:fs';
import { stage } from '../src/art/skin';
import { VIEW, about, add } from '../src/art/ratking_parts';
import * as F from '../src/art/ratking_fight';
import * as M from '../src/art/ratking_fight_moves';
import { roll9Along } from '../src/art/ratking_action';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const DIR = process.argv[2];
mkdirSync(DIR, { recursive: true });
const st = stage(VIEW, 0, 0, { w: 2, h: 2 });
const pt = (p: V3): [number, number] => { const q = st.at(add(p, [-20, 0, 0])); return [+q[0].toFixed(2), +q[1].toFixed(2)]; };
const chest = (P: F.FightPose): V3 => P.chest;
const teeth = (P: F.FightPose): V3 => F.headFrame(P)(86, 0, -28);
const H = (() => { const top = pt(F.headFrame(M.idle(0))(0, 0, 25)), foot = pt([M.idle(0).head[0], 0, 0]); return +(foot[1] - top[1]).toFixed(1); })();
const HERO = 31 * 2 * 0.8;
const list = (n: number, f: (t: number) => V3): [number, number][] => Array.from({ length: n }, (_, i) => pt(f(i / 30)));
const near = (w: [number, number], tiles: number): [number, number] => { const foot = pt([tiles * 39.19 + 20, 0, 0]); return [foot[0], Math.max(foot[1] - HERO, Math.min(foot[1], w[1]))]; };
const base = { class: 'BOSS', made: 'new', view: 'facing you, turned right (his side `front`)', points: 'from the sculpt: tools/ratking_fight_force.ts', H, struckH: HERO };
// THE SHOW AND THE GAME'S ANSWER, each where it stands: the hold, the kick and the throw godot/scripts/act2/ratking.gd LANDS (0.1 s; 7; 1.5 of
// a heavy blow's step of 0.6 tiles, 0.9 tiles: 20 game px along a tile's diagonal), given by _lands, _throws, the roll's own and rk_marks.gd _word;
// the bursts the floor's own marks, across (a tile 45 dots along the screen): the wedge torn, the word's burst, the ring at the roll's end, the flung rats.
const tile = 45;
const longest = (from: V3[], to: V3[]): number => Math.max(...from.map((a, i) => { const [p, q] = [pt(a), pt(to[i])]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }));
const hands = (P: F.FightPose): V3[] => P.arms.map(([, h]) => h);
const FX: Record<string, Record<string, unknown>> = {
  // (his claws' tears, from two frames back: tearsInto; three quarters of the way of it is drawn)
  bite: { smear: Math.round(0.72 * longest(hands(M.bite(0.9)), hands(M.bite(29 / 30)))), burst: Math.round(2 * 5.1 * Math.sin((34 * Math.PI) / 180) * tile) },
  // (the word's own streak, 0.16 of its way of 12 tiles: rk_paint.gd word)
  words: { smear: Math.round(0.16 * 12 * tile), burst: Math.round(2 * 2 * tile) },
  // (his ball three times over behind him, a frame apart, his clock twice as fast: ratking_rats.gd TRAIL)
  roll: { smear: Math.round(3 * (13 / 15) * tile), burst: Math.round(2 * 2.6 * tile) },
  // (the burst's picture before, still in the air: TRAIL; from its first picture to its second)
  unknot: { smear: Math.round(longest([M.flungAt(M.FULLER.head, 31 / 30)], [M.flungAt(M.FULLER.head, 32 / 30)])), burst: Math.round(2 * F.FAR) },
};
const put = (name: string, o: Record<string, unknown>): void => writeFileSync(`${DIR}/force_${name}.json`, JSON.stringify({ move: `The giant Rat King: ${name}`, ...base, fx: { ...FX[name], hold: 0.1, kick: 7, thrown: 20, flash: true }, ...o }));
{ const w = list(67, (t) => teeth(M.bite(t))); put('bite', { gameHitFrame: 29, beats: { start: 0, contact: 29, end: 66 }, endsOn: 'buried', weapon: w, chest: list(67, (t) => chest(M.bite(t))), target: near(w[29], 5.1), notes: { weapon: 'the points of his long teeth' } }); }
{ const w = list(79, (t) => F.mouthOf(M.words(t))); put('words', { gameHitFrame: 41, beats: { start: 0, contact: 41, end: 78 }, endsOn: 'buried', weapon: w, chest: list(79, (t) => chest(M.words(t))), target: near(w[41], 3.6), notes: { weapon: 'his mouth, that throws the word' } }); }
{
  // (the front of the ball's rim, where his face is, carried round and along; he is a ball from ROLLED on)
  const C = (t: number): V3 => [roll9Along(t) * 39.19 + 20, 0, F.BALL_R];
  const tooth = (t: number): V3 => { if (t < M.ROLLED) return teeth(M.rollBody(t)); if (t >= M.OPENS) return add(teeth(M.rollBody(t)), [roll9Along(t) * 39.19, 0, 0]); const a = (8 - M.spinAt(t)) * Math.PI / 180; return add(C(t), [Math.cos(a) * F.BALL_R, 0, Math.sin(a) * F.BALL_R]); };
  const w = list(97, tooth);
  put('roll', { gameHitFrame: 41, beats: { start: 0, contact: 41, end: 96 }, endsOn: 'through', weapon: w, chest: list(97, (t) => (t < M.ROLLED ? chest(M.rollBody(t)) : t >= M.OPENS ? add(chest(M.rollBody(t)), [roll9Along(t) * 39.19, 0, 0]) : C(t))), target: near(w[41], 3.6), notes: { weapon: 'the point of the rim where his face is' } });
}
{
  // (the rat at the crown of him, thrown out over the hero: where the burst's pictures have it)
  const top = F.headFrame(M.FULLER)(60, 0, 10);
  const out = (t: number): V3 => { if (t < 1.0) return F.headFrame(M.unknot(t))(60, 0, 10); return M.flungAt(top, t); };
  const w = list(49, out);
  put('unknot', { gameHitFrame: 32, beats: { start: 0, contact: 32, end: 48 }, endsOn: 'through', weapon: w, chest: list(49, (t) => (t < 1 ? chest(M.unknot(t)) : M.flungAt(M.FULLER.chest, t))), target: near(w[32], 3.6), notes: { weapon: 'the rat that was the front of his head' } });
}
void about;
console.log(`H ${H}`);
