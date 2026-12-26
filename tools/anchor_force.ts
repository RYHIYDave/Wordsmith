// THE FORCE OF THE CHAINED ONE'S BLOWS WITH THE ANCHOR (docs/art/ATTACK_STANDARD.md), the body alone, from the sculpt's own points, facing us, turned right:
//   npx esbuild tools/anchor_force.ts --bundle --platform=node --format=esm --outfile=<tmp>/afo.mjs && node <tmp>/afo.mjs <out dir>     then: node tools/force_card.mjs --body <out dir>/*.json
// The weapon's point is the anchor's crown. While he holds it that is his picture's own; out on the chain it goes the way the game has it (godot/scripts/shore/anchor_fight.gd _over; its throw).
import { mkdirSync, writeFileSync } from 'node:fs';
import { TILE_U } from '../src/art/anchor_held';
import { MOVES, SLAM, nameOf } from '../src/art/anchor_moves';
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
{
  // (from the end of his last turn: up over him, hung there, hauled down: anchor_fight.gd _slams)
  const m = of('slam'), far = 3.0, hit = SLAM.hit, e0 = (62 * Math.PI) / 180, mid = 1.75 * Math.sin(e0) - 0.62, end: [V3, V3] = [[(far - mid / Math.tan(e0)) * TILE_U, 0, mid * TILE_U], [-Math.cos(e0), 0, Math.sin(e0)]];
  save('slam', 'the anchor hauled down from over his head at the end of his turns', hit, 1.3, (t) => {
    const s = stood(m, Math.min(t, 1.3)), hand = lerp3(s.handL, s.handR, 0.5), over = Math.PI * 0.6; const e = 0; let g = 0, r = 3.05;
    if (t >= hit) return { w: crown(end[0], end[1]), c: chest(s) };
    if (t < SLAM.hangs) { const k = t / SLAM.hangs, q = k * (2 - k); g = Math.PI + (over - Math.PI) * q; r = 4.2 - 1.15 * q; } else if (t < SLAM.hauls) { const k = (t - SLAM.hangs) / (SLAM.hauls - SLAM.hangs); g = over + 0.12 * k * k; } else {
      // (its crown on one great arc about a place before his breast, faster and faster till it is in the ground; the shank along the chain, till the crown bites)
      const k = (t - SLAM.hauls) / (hit - SLAM.hauls), h0 = stood(m, SLAM.hauls), c0 = lerp3(h0.handL, h0.handR, 0.5), a0 = over + 0.12, P = [0.5, 2.6], C0 = [c0[0] / TILE_U + 4.8 * Math.cos(a0) - P[0], c0[2] / TILE_U + 4.8 * Math.sin(a0) - P[1]], b = crown(end[0], end[1]), C1 = [b[0] / TILE_U - P[0], b[2] / TILE_U - P[1]];
      const p0 = Math.atan2(C0[1], C0[0]), p1 = Math.atan2(C1[1], C1[0]), w = k ** 2.7, p = p0 + (p1 - p0) * w, R = Math.hypot(...(C0 as [number, number])) * (1 - w) + Math.hypot(...(C1 as [number, number])) * w, q: V3 = [(P[0] + R * Math.cos(p)) * TILE_U, hand[1] * (1 - k), (P[1] + R * Math.sin(p)) * TILE_U];
      return { w: q, c: chest(s) };
    }
    const [p, u] = mix([[hand[0] + r * Math.cos(g) * TILE_U, hand[1], hand[2] + r * Math.sin(g) * TILE_U], [-Math.cos(g), 0, -Math.sin(g)]], end, e);
    return { w: crown(p, u), c: chest(s) };
  }, [far * TILE_U, 0, -6]); // (the ground it is buried in, a hand deep)
}
console.log(`H ${H.toFixed(1)}`);
