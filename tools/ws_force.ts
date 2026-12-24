// THE FORCE OF THE WARPED WORDSMITH'S THIRD BLOW (his entrance; docs/art/ATTACK_STANDARD.md 3, 4), from the sculpt, bare:
//   npx tsx tools/ws_force.ts <force.json>; node tools/force_card.mjs --body <force.json>
// Its class is BOSS. The target is the word on his iron. Points in his own lengths, as the side of the scene sees them (30 a second).
import { writeFileSync } from 'node:fs';
import { HEAD, bonesOf, headOfHammer } from '../src/art/wordsmith_entrance';
import { BLOW, blowAt, wordAt } from '../src/art/wordsmith_scene';
import { stage } from '../src/art/skin';
import { WS_BODY } from '../src/art/endless_boss';
import { add, mul, norm, solve, standing, sub } from '../src/art/skeleton';
const st = stage('turn-90' as never, 0, 0, { w: 8, h: 8 });
const pt = (v: readonly [number, number, number]): number[] => [...st.at(v as never)].map((n) => Math.round(n * 100) / 100);
// (the hammer's striking face)
const faceOf = (w: ReturnType<typeof blowAt>): readonly [number, number, number] => {
  const d = norm(w.haft!), f = w.face!;
  return add(headOfHammer(w), mul(norm(sub(f, mul(d, f[0] * d[0] + f[1] * d[1] + f[2] * d[2]))), HEAD[0])) as never;
};
const N = Math.round(BLOW.long * 30);
const ts = Array.from({ length: N + 1 }, (_, i) => BLOW.hit + (i - Math.round(BLOW.hit * 30)) / 30).filter((t) => t >= 0 && t <= BLOW.long);
const contact = ts.findIndex((t) => Math.abs(t - BLOW.hit) < 1e-6);
const s0 = solve(WS_BODY, standing(WS_BODY) as never);
const H = Math.round((s0.head[2] + WS_BODY.headR[2]) * 10) / 10;
writeFileSync(process.argv[2], JSON.stringify({
  move: 'the Warped Wordsmith bends the word: the third blow of his entrance', class: 'BOSS', made: 'new', replaces: {}, view: 'facing you, turned left (turn-90)', points: 'tools/ws_force.ts',
  H, struckH: 14, gameHitFrame: contact, beats: { start: 0, contact, end: ts.length - 1 }, endsOn: 'buried',
  weapon: ts.map((t) => pt(faceOf(blowAt(2, t)))), chest: ts.map((t) => pt(bonesOf(blowAt(2, t)).ribs)), target: pt(wordAt(blowAt(2, BLOW.hit))),
}));
