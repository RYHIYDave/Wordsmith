// THE FORCE OF THE CHAINED ONE'S BLOWS WITH THE ANCHOR (docs/art/ATTACK_STANDARD.md), the body alone, from the sculpt's own points, facing us, turned right:
//   npx esbuild tools/anchor_force.ts --bundle --platform=node --format=esm --outfile=<tmp>/afo.mjs && node <tmp>/afo.mjs <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
// The weapon's point is the anchor's crown. While he holds it that is his picture's own; out on the chain it goes the way the game has it (godot/scripts/shore/anchor_fight.gd _over; its throw).
import { mkdirSync, writeFileSync } from 'node:fs';
import { TILE_U } from '../src/art/anchor_held';
import { MOVES, nameOf } from '../src/art/anchor_moves';
import type { AnMove } from '../src/art/anchor_moves';
import { stood } from '../src/art/chained_anew_moves';
import { add, lerp3, mul, norm, project } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const out = process.argv[2], CROWN = 1.75 * TILE_U, FPS = 30;
mkdirSync(out, { recursive: true });
const of = (l: string): AnMove => MOVES.find((m) => nameOf(m) === l)!, xy = (p: V3): number[] => { const q = project(p, 'front'); return [q[0], q[1]].map((v) => +v.toFixed(2)); };
const H = stood(of('idle'), 0).head[2] + 18, sm = (a: number, b: number, t: number): number => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const crown = (mid: V3, u: V3): V3 => add(mid, mul(norm(u), -CROWN));
const mix = (a: [V3, V3], b: [V3, V3], k: number): [V3, V3] => [lerp3(a[0], b[0], k), lerp3(a[1], b[1], k)];
const STUCK = (far: number): [V3, V3] => { const e = (34 * Math.PI) / 180; return [[far * TILE_U, 0, (1.75 * Math.sin(e) - 0.62) * TILE_U], [-Math.cos(e), 0, Math.sin(e)]]; };
const shoulder = ((): [V3, V3] => { const m = of('idle'), h = m.held!(0, stood(m, 0))!; return [h.mid, h.u]; })();
const save = (name: string, move: string, hit: number, end: number, at: (t: number) => { w: V3; c: V3 }, target: V3): void => {
  const fr = Array.from({ length: Math.round(end * FPS) + 1 }, (_, i) => at(i / FPS)), contact = Math.round(hit * FPS);
  writeFileSync(`${out}/${name}.json`, JSON.stringify({ move, class: 'BOSS', made: 'new', view: 'facing us, turned right (his side `front`)', points: 'from the sculpt: tools/anchor_force.ts', H: +H.toFixed(2), struckH: 52, gameHitFrame: contact,
    beats: { start: 0, contact, end: fr.length - 1 }, endsOn: 'buried', target: xy(target), weapon: fr.map((f) => xy(f.w)), chest: fr.map((f) => xy(f.c)) }));
};
const chest = (s: ReturnType<typeof stood>): V3 => lerp3(s.ribs, s.neck, 0.5);
{
  const m = of('chop'), step = (t: number): number => (t < 0.42 ? 0 : Math.min(1, (t - 0.42) / 0.26) * 1.4 * 0.26 * TILE_U);
  save('chop', 'the anchor held short, one heavy chop', 0.7, 1.75, (t) => { const s = stood(m, t), h = m.held!(t, s)!, go: V3 = [step(t), 0, 0]; return { w: add(crown(h.mid, h.u), go), c: add(chest(s), go) }; }, [4.25 * TILE_U, 0, 0]);
}
{
  const m = of('smash'), far = 5.4, hit = 0.8;
  save('smash', 'the anchor from behind him over his head and down before him', hit, 1.4, (t) => {
    const s = stood(m, Math.min(t, 1.2)), h = m.held!(t, s), hand = lerp3(s.handL, s.handR, 0.5);
    if (h) return { w: crown(h.mid, h.u), c: chest(s) };
    if (t >= hit) { const [p, u] = STUCK(far); return { w: crown(p, u), c: chest(s) }; }
    let g = 0, r = 3.1;
    if (t < 0.42) { g = Math.PI * (0.86 + 0.17 * sm(0.14, 0.42, t)); r = 1.9 + 1.2 * sm(0.14, 0.36, t); } else if (t < 0.66) { const u = (t - 0.42) / 0.24; g = Math.PI * (1.03 - 0.48 * u * u); r = 3.1 - 1.15 * u; } else { const u = (t - 0.66) / (hit - 0.66); g = Math.PI * 0.55 + (-0.12 - Math.PI * 0.55) * u ** 1.35; r = 1.95 + (far - 1.95) * u; }
    const q: [V3, V3] = [[hand[0] + r * Math.cos(g) * TILE_U, hand[1], hand[2] + r * Math.sin(g) * TILE_U], [-Math.cos(g), 0, -Math.sin(g)]], a = mix(shoulder, q, sm(0.14, 0.32, t)), [p, u] = mix(a, STUCK(far), Math.max(0, Math.min(1, (t - 0.7) / (hit - 0.7))) ** 2);
    return { w: crown(p, u), c: chest(s) };
  }, [(far + 1.45) * TILE_U, 0, 2]);
}
console.log(`H ${H.toFixed(1)}`);
