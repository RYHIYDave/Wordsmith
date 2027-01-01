// THE SPELLSLINGER'S LISTS FOR THE GAME (tools/first/bake.ts; godot/scripts/first/spellslinger.gd shows them). He is painted by art/first/gunslinger.ts, his moves are art/first/gunslinger_moves.ts
// and gunslinger_more.ts; the fire of his wands lies over him in pictures of its own. Of his own besides: `tap4` to `tap6`, `big_on` (the Dance's eight beats; its `more.beats` say where either
// wand looks on each), and the cylinder over his head, `cyl6` and `cyl7` (so many chambers; picture `lit * of * 5 + fifths of a chamber it has turned`).
import { WAND, paintGunslinger, whirled } from '../../src/art/first/gunslinger';
import { GF_BODY as B, GF_CANVAS as C, wandsOf } from '../../src/art/first/gunslinger_bones';
import type { GfSide, Wand } from '../../src/art/first/gunslinger_bones';
import { CYL, paintCylinder } from '../../src/art/first/gunslinger_cylinder';
import { FLASH_N, flash, whirl } from '../../src/art/first/gunslinger_flash';
import { BEATS } from '../../src/art/first/gunslinger_moves';
import type { GfMove } from '../../src/art/first/gunslinger_moves';
import { GF_ALL } from '../../src/art/first/gunslinger_more';
import { play } from '../../src/art/first/gunslinger_ways';
import type { Shown } from '../../src/art/first/gunslinger_ways';
import type { GfFrame } from '../../src/art/first/gunslinger';
import { RUN_FAR } from '../../src/art/first/gunslinger_ways';
import { lerp3, solve } from '../../src/art/skeleton';
import type { Posed, V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Room, Shot } from './bake';

const TILE = 39.19, shown = new Map<string, Shown[]>(), of = (m: GfMove): Shown[] => { let l = shown.get(m.name); if (!l) shown.set(m.name, (l = play(m))); return l; };
const shot = (d: Uint8ClampedArray, part?: ArrayLike<number>): Shot => ({ w: C.w, h: C.h, d, ax: C.ax, ay: C.ay, ...(part ? { part } : {}) });
let last: { key: string; f: GfFrame } | null = null;
const him = (m: GfMove, side: GfSide, i: number): GfFrame => { const key = `${m.name} ${side} ${i}`; if (last?.key !== key) { const s = of(m)[i]; last = { key, f: paintGunslinger(s.s, s.q, side, { hang: s.hang, spin: m.spin?.(i / m.fps) }) }; } return last.f; };
/** His wands at any moment of a move, whirled as they are. */
const wandsAt = (m: GfMove, t: number): { r: Wand; l: Wand } => { const q = m.pose(t), w = wandsOf(solve(B, q as Posed), q), sp = m.spin?.(t) ?? [0, 0]; return { r: whirled(w.r, sp[0]), l: whirled(w.l, sp[1]) }; };
function list(m: GfMove, more: Partial<FirstList> = {}): FirstList {
  const fires = m.shots ?? [], many = m.loop ? m.n : 0;
  const over = (side: GfSide, i: number): Shot | null => {
    const d = new Uint8ClampedArray(C.w * C.h * 4); let any = false;
    for (const s of fires) { const k = many ? (i - s.f + many) % many : i - s.f; if (k < 0 || k >= FLASH_N) continue; any = true; const f = him(m, side, i), w = wandsAt(m, s.f / m.fps); // (light that has left him stays where it was let go, whatever his hand does then)
      for (const h of ['r', 'l'] as const) if (s.hand === h || s.hand === 'both') flash(d, f.drawn, f.cam, w[h], k, s.big ?? false, s.f * 3 + (h === 'l' ? 1.3 : 0)); }
    if (m.spin) {
      const sp = (t: number): number => m.spin!(t)[0], t = i / m.fps, v = sp(t) - sp(t - 1 / m.fps);
      if (v > 14) { any = true; const f = him(m, side, i); for (const h of ['r', 'l'] as const) whirl(d, f.drawn, f.cam, Array.from({ length: 13 }, (_, k) => { const w = wandsAt(m, t - (k / 12) * (Math.min(150, v * 1.6) / v) / m.fps)[h], [x, y] = f.cam.at(w.mouth); return [x, y, f.cam.near(w.mouth)] as const; })); }
    }
    return any ? shot(d) : null;
  };
  return {
    n: m.n, fps: m.fps, ...(m.hit === undefined ? {} : { hit: m.hit }),
    shot: (side, i) => { const { drawn } = him(m, side as GfSide, i); return shot(drawn.px.d, drawn.part); },
    ...(fires.length || m.spin ? { over } : {}),
    room: (i): Room => { const s = of(m)[i].s, w = wandsAt(m, i / m.fps); return { head: s.head, feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], tip: w.r.mouth, tip2: w.l.mouth, root: w.r.over }; },
    ...more,
  };
}
const drum = (chambers: number): FirstList => ({ n: (chambers + 1) * chambers * 5, shot: (_side, i) => {
  const round = chambers * 5, lit = Math.floor(i / round), turn = (i % round) / 5, whole = Math.floor(turn), p = paintCylinder(Array.from({ length: chambers }, (_, k) => ((k + whole) % chambers + chambers) % chambers < lit), turn).px;
  void whole; return { w: CYL.w, h: CYL.h, d: p.d, ax: CYL.ax, ay: CYL.ay }; } });
const at15 = (m: GfMove): GfMove => ({ ...m, n: Math.round((m.n * 15) / m.fps), fps: 15 });
const A = GF_ALL;
export const HERO: FirstHero = {
  hero: 'spellslinger', tall: 72,
  lists: {
    stand: list(at15(A.stand), { steady: 2 }), glide: list(at15(A.glide), { stride: 40 / TILE }), run: list(A.run, { stride: RUN_FAR / TILE }), town_stand: list(at15(A.town), { steady: 2 }), town_run: list(A.town_run, { stride: RUN_FAR / TILE }),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((k) => [`tap${k}`, list(A[`tap${k}`], { blow: { way: [1, 0], shove: 0 } })])),
    reload: list(A.reload), reload_run: list({ ...A.reload_run, n: 37, fps: 20, hit: 30 }), hold: list(A.hold), hold_on: list(A.hold_on), hold_end: list(A.hold_end), roll: list(A.roll), struck_f: list(A.struck_f), struck_b: list(A.struck_b), fall: list(A.fall),
    big_in: list(A.big_in), big_on: list({ ...A.big_on, shots: BEATS.map((_, i) => ({ f: i * 6, hand: 'both' as const })) }), big_end: list(A.big_end), cyl6: drum(6), cyl7: drum(7),
  },
  // (his wands by the pair he carries: bleached bone, horn, a hunter's spine, and the rare ones pale as moonlight; what of them stands in the picture is found by these five tones)
  more: { wand: WAND.map((c) => `${c}ff`), looks: [WAND, ['#1a1838', '#3a3a68', '#6468a0', '#a4aedc', '#e0e6ff'], ['#3a2430', '#7a5040', '#a87248', '#dcae70', '#f8dca4'], ['#1a4a6a', '#3e8ea8', '#74ccd8', '#b4f4f0', '#eafffc']],
    beats: BEATS.map((b) => [b.rAz, b.lAz]) },
};
