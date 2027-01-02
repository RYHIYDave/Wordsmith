// THE SPELLSLINGER'S LISTS FOR THE GAME (tools/first/bake.ts; godot/scripts/first/spellslinger.gd shows them). He is painted by art/first/gunslinger.ts, his moves are art/first/gunslinger_moves.ts
// and gunslinger_more.ts; the light that opens round his wands' points lies over him in pictures of its own (the thread that goes from there the game draws, to whom it strikes). Of his own besides: `tap4` to `tap6`, `big_on` (the Dance's eight beats; its `more.beats` say where either
// wand looks on each), and the cylinder over his head, `cyl6` and `cyl7` (so many chambers; picture `lit * of * 5 + fifths of a chamber it has turned`).
import { WAND, paintGunslinger, whirled } from '../../src/art/first/gunslinger';
import { GF_BODY as B, GF_CANVAS as C, wandsOf } from '../../src/art/first/gunslinger_bones';
import type { GfSide, Wand } from '../../src/art/first/gunslinger_bones';
import { CYL, paintCylinder } from '../../src/art/first/gunslinger_cylinder';
import { FLASH_N, flash, whirl } from '../../src/art/first/gunslinger_flash';
import type { WandName } from '../../src/art/first/gunslinger_named';
import { BEATS } from '../../src/art/first/gunslinger_moves';
import type { GfMove } from '../../src/art/first/gunslinger_moves';
import { GF_ALL } from '../../src/art/first/gunslinger_more';
import { SCARF_AT } from '../../src/art/first/gunslinger_hang';
import { BOB, half } from '../../src/art/first/gunslinger_onrun';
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
/** (what runs round on a wand: one light's place on in each round of a loop, so that the loop closes) */
const roundOf = (m: GfMove, i: number): number => (m.loop ? i / m.n : (i / m.fps) * 1.25);
const him = (m: GfMove, side: GfSide, i: number, arm?: WandName): GfFrame => { const key = `${m.name} ${side} ${i} ${arm ?? ''}`; if (last?.key !== key) { const s = of(m)[i]; last = { key, f: paintGunslinger(s.s, s.q, side, { hang: m.name.startsWith('legs') ? s.hang.map((h, k) => (k === SCARF_AT ? h.map((row) => row.map((p): V3 => [p[0] * 0.1, p[1] * 0.1, 70 + p[2] * 0.1])) : h)) : s.hang, spin: m.spin?.(i / m.fps), ...(arm ? { arm, round: roundOf(m, i) } : {}) }) }; } return last.f; };
/** His wands at any moment of a move, whirled as they are. */
const wandsAt = (m: GfMove, t: number): { r: Wand; l: Wand } => { const q = m.pose(t), w = wandsOf(solve(B, q as Posed), q), sp = m.spin?.(t) ?? [0, 0]; return { r: whirled(w.r, sp[0]), l: whirled(w.l, sp[1]) }; };
function list(m: GfMove, more: Partial<FirstList> = {}, arm?: WandName): FirstList {
  const fires = m.shots ?? [], many = m.loop ? m.n : 0;
  const over = (side: GfSide, i: number): Shot | null => {
    const d = new Uint8ClampedArray(C.w * C.h * 4); let any = false;
    for (const s of fires) { const k = many ? (i - s.f + many) % many : i - s.f; if (k < 0 || k >= FLASH_N) continue; any = true; const f = him(m, side, i, arm), w = wandsAt(m, s.f / m.fps); // (light that has left him stays where it was let go, whatever his hand does then)
for (const ws of s.hand !== 'both' ? [[w[s.hand]]] : s.big ? [[w.r, w.l]] : [[w.r], [w.l]]) flash(d, f.drawn, f.cam, ws, k, s.f * 3 + (ws[0] === w.l ? 1.3 : 0), process.env.THREAD === '1'); } // (one ring round both only at the sixth; in the Dance each wand looks another way and has its own)
    if (m.spin) {
      const sp = (t: number): number => m.spin!(t)[0], t = i / m.fps, v = sp(t) - sp(t - 1 / m.fps);
      if (v > 14) { any = true; const f = him(m, side, i, arm); for (const h of ['r', 'l'] as const) whirl(d, f.drawn, Array.from({ length: 15 }, (_, k) => { const w = wandsAt(m, t - ((k / 14) * (Math.min(120, v * 1.5) / v)) / m.fps)[h]; return { tip: f.cam.at(w.mouth), low: f.cam.at(lerp3(w.mouth, w.hand, 0.17)), near: f.cam.near(w.mouth) }; })); }
    }
    return any ? shot(d) : null;
  };
  return {
    n: m.n, fps: m.fps, ...(m.hit === undefined ? {} : { hit: m.hit }),
    shot: (side, i) => { const { drawn } = him(m, side as GfSide, i, arm); return /^(legs|top_)/.test(m.name) ? shot(half(drawn, m.name.startsWith('legs'))) : shot(drawn.px.d, drawn.part); },
    ...(fires.length || m.spin ? { over } : {}),
    room: (i): Room => { const s = of(m)[i].s, w = wandsAt(m, i / m.fps); return { head: s.head, feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], tip: w.r.mouth, tip2: w.l.mouth, root: w.r.over }; },
    ...more,
  };
}
const drum = (chambers: number): FirstList => ({ n: (chambers + 1) * chambers * 5, shot: (_side, i) => {
  const round = chambers * 5, lit = Math.floor(i / round), turn = (i % round) / 5, whole = Math.floor(turn), p = paintCylinder(Array.from({ length: chambers }, (_, k) => ((k + whole) % chambers + chambers) % chambers < lit), turn).px;
  void whole; return { w: CYL.w, h: CYL.h, d: p.d, ax: CYL.ax, ay: CYL.ay }; } });
/** A move at `fps` pictures a second in place of its own: what hardly moves, or is over in a blink, needs no thirty (his sheets are held in memory whole). */
const at = (m: GfMove, fps: number): GfMove => ({ ...m, n: Math.round((m.n * fps) / m.fps), fps, ...(m.hit === undefined ? {} : { hit: Math.round((m.hit * fps) / m.fps) }) });
const A = GF_ALL;
/** His moves as the game plays them: how many pictures, how many a second. */
export const PLAYED: Record<string, GfMove> = { stand: at(A.stand, 10), glide: at(A.glide, 16), run: A.run, town_stand: at(A.town, 8), town_run: A.town_run, tap1: A.tap1, tap2: A.tap2, tap3: A.tap3, tap4: A.tap4, tap5: A.tap5, tap6: A.tap6, reload: at(A.reload, 18), legs0: A.legs0, legs1: A.legs1, legs3: A.legs3, top_r: A.top_r, top_l: A.top_l, top_both: A.top_both, top_fan: A.top_fan, top_reload: at(A.top_reload, 18),
  hold: A.hold, hold_on: A.hold_on, hold_end: at(A.hold_end, 18), roll: A.roll, struck_f: at(A.struck_f, 18), struck_b: at(A.struck_b, 18), fall: at(A.fall, 15), big_in: A.big_in, big_on: A.big_on, big_end: at(A.big_end, 18) };
const MORE: Record<string, Partial<FirstList>> = { stand: { steady: 2 }, glide: { stride: 40 / TILE }, run: { stride: RUN_FAR / TILE }, town_stand: { steady: 1 }, town_run: { stride: RUN_FAR / TILE }, legs0: { stride: RUN_FAR / TILE }, legs1: { stride: RUN_FAR / TILE }, legs3: { stride: RUN_FAR / TILE } };
/** One of his lists with a unique pair in his hands. */
export const listWith = (n: string, arm?: WandName): FirstList => list(PLAYED[n], MORE[n] ?? {}, arm);
export const HERO: FirstHero = {
  hero: 'spellslinger', tall: 72,
  // (held: he stands, runs, his six, the legs and the upper halves he shoots in as he runs, his roll, struck, the cylinder over his head; the reload, the fan, the Dance, the fall, the town come when they are shown)
  hot: /^(stand|run|tap\d|legs\d|top_(r|l|both)|roll|struck_[fb]|cyl\d)$/,
  lists: { ...Object.fromEntries(Object.entries(PLAYED).map(([n, m]) => [n, list(m, n.startsWith('tap') ? { blow: { way: [1, 0], shove: 0 } } : { ...MORE[n], ...(/^(legs|top_)/.test(n) ? { apart: true } : {}) })])), cyl6: drum(6), cyl7: drum(7) },
  // (his wands by the pair he carries: bleached bone, horn, a hunter's spine, and the rare ones pale as moonlight; what of them stands in the picture is found by these five tones)
  more: { wand: WAND.map((c) => `${c}ff`), looks: [WAND, ['#1a1838', '#3a3a68', '#6468a0', '#a4aedc', '#e0e6ff'], ['#3a2430', '#7a5040', '#a87248', '#dcae70', '#f8dca4'], ['#1a4a6a', '#3e8ea8', '#74ccd8', '#b4f4f0', '#eafffc']],
    bob: BOB, beats: BEATS.map((b) => [b.rAz, b.lAz]) },
};
