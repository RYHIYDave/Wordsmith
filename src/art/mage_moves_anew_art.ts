// THE MAGE'S NEW MOVES AS PICTURES: a moment of one, painted, with what the painter wants to know of the moments before it.
import { lightsOut } from './kit';
import { MM_BODY, MM_MOVES, mageAt } from './mage_moves_anew';
import type { MageAt, MageMove } from './mage_moves_anew';
import { MM_CANVAS, STILL, paintMageMoves } from './mage_moves_anew_paint';
import { MAGE_CALM, mageRange, mageSolid, mageTold, paintMageMovesCalm } from './mage_calm';
import { muAgain, muFirst, muStands } from './mage_up_art';
import { litAt } from './calm_light';
import type { Asked, Lit } from './calm_light';
import { steady } from './anew_solid';
import type { Drawn7, Solid7 } from './anew_solid';
import { Px } from '../engine/px';
import { stage } from './skin';
import { WU_SPIN, turnedStage } from './warrior_up';
import type { MmFrame } from './mage_moves_anew_paint';
import type { MuAround, MuFrame, MuSide, StaffSkin } from './mage_up';
import { STAFF_DOWN, STAFF_UP } from './moves3';
import { add, mul } from './skeleton';
import type { V3 } from './skeleton';

const FRAME = 1 / 30;
/** `bare`: no streak behind the staff (it is the game's to draw, along the staff's own way). */
export function mmFrame(m: MageMove, t: number, side: MuSide, staff?: StaffSkin | null, bare = true): MmFrame & { orb: number } {
  if (MAGE_CALM.on) return calmFrame(m, t, side, staff, bare);
  const { s, q, loose, orb, around } = asked(m, t, staff, bare), f = paintMageMoves(s, q, side, MM_BODY, loose, around);
  return { ...f, ...(q.out > 0.01 ? lightsOut(f as never, q.out) as object : {}), orb };
}
/** Her at a moment, and what the painter wants to know of the moments before it. */
function asked(m: MageMove, t: number, staff: StaffSkin | null | undefined, bare: boolean): MageAt & { around: MuAround } {
  const now = mageAt(m, t), trail: [V3, V3][] = [];
  // (a thrust sweeps nothing: only the last of its way out is seen)
  const far = m.name === 'wave2' ? FRAME * 0.42 : FRAME;
  if (!bare) for (let i = 0; i <= 8; i++) {
    const a = mageAt(m, m.round ? t - (far * i) / 8 : Math.max(0, t - (far * i) / 8)), up = STAFF_UP + a.loose.slide;
    trail.push([add(a.s.handR, mul(a.s.point, up * 0.5)), add(a.s.handR, mul(a.s.point, up))]);
  }
  return { ...now, around: { wind: (t / 1.2) % 1, trail: bare ? undefined : trail, ...(staff !== undefined ? { staff } : {}) } };
}

// ---- IN THE PAINT OF THE OTHER TEN (art/mage_calm.ts, behind its switch), lit as art/calm_light.ts says; where a move has the stand's own pose it has the stand's own picture (art/mage_up_art.ts `muFirst`), laid on this canvas ----
const LATELY = new Map<string, MmFrame & { orb: number }>(), nameOf = (staff?: StaffSkin | null): string => (staff === undefined ? 'own' : staff ? staff.id : 'none');
const still = (l: MageAt['loose']): boolean => [l.robe, l.cape, l.tip, l.hair].every((v) => Math.hypot(...v) < 0.05) && Math.abs(l.turn) < 0.5 && [l.out, l.blow, l.tuck, l.crook / 10, l.cock / 10, l.slide, l.dim, l.orb, l.pull].every((v) => Math.abs(v) < 0.01);
/** Whose light a move comes out of or goes over into, besides the stand's: at which moment of its own, which move's, and at which moment of that. */
const LINKS = new Map<MageMove, readonly { at: number; of: MageMove; when: number }[]>([
  [MM_MOVES.wave2, [{ at: -1 / MM_MOVES.wave2.fps, of: MM_MOVES.wave1, when: ((MM_MOVES.wave1.next ?? 1) - 1) / 30 }]], [MM_MOVES.wave3, [{ at: -1 / MM_MOVES.wave3.fps, of: MM_MOVES.wave2, when: ((MM_MOVES.wave2.next ?? 1) - 1) / 30 }]],
  [MM_MOVES.big_in, [{ at: MM_MOVES.big_in.long + 1 / MM_MOVES.big_in.fps, of: MM_MOVES.big_on, when: 0 }]], [MM_MOVES.big_end, [{ at: -1 / MM_MOVES.big_end.fps, of: MM_MOVES.big_on, when: 0 }]],
]);
const RESTS = new WeakMap<MageMove, readonly number[]>();
/** The moments at which her body has a stand's own pose, whatever her clothes still do: where it comes to it and where it leaves it. */
function restsOf(m: MageMove): readonly number[] {
  let v = RESTS.get(m);
  if (!v) {
    const n = Math.round(m.long * m.fps), all = Array.from({ length: n + 1 }, (_, i) => { return muStands(mageAt(m, Math.min(m.long, i / m.fps))); });
    v = all.flatMap((o, i) => (o >= 0 && (i === 0 || i === n || all[i - 1] !== o || all[i + 1] !== o) ? [Math.min(m.long, i / m.fps)] : []));
    RESTS.set(m, v);
  }
  return v;
}
/** What a move asks for its light (art/calm_light.ts). */
function askOf(m: MageMove, side: MuSide, staff: StaffSkin | null | undefined): Asked {
  const F = 1 / m.fps, asks = (held?: StaffSkin | null): Asked => {
    const solid = (u: number, hangs = false): Solid7 => { const p = asked(m, u, held, true); return mageSolid(p.s, p.q, side, MM_BODY, p.around, { loose: hangs ? STILL : p.loose, canvas: MM_CANVAS }); };
    return { key: `anew ${m.name}|${side}|${nameOf(held)}`, end: m.long, round: m.round ? [0, m.long] : null, F, range: mageRange(side, m.name === 'roll_town' ? 1 : 0), solid: (u) => solid(u),
      told: (u, lit) => { const p = asked(m, u, held, true); return mageTold(p.s, p.q, side, MM_BODY, { ...p.around, ...lit }, { loose: p.loose, canvas: MM_CANVAS }); },
      anchors: [...restsOf(m).map((at) => ({ at, lit: (): Lit => ({ amid: [solid(at, true)] }) })), ...(LINKS.get(m) ?? []).map((l) => ({ at: l.at, lit: (): Lit => litAt(askOf(l.of, side, held), l.when) }))] };
  };
  return staff === undefined ? asks() : { ...asks(staff), plain: asks() };
}
function calmFrame(m: MageMove, t: number, side: MuSide, staff: StaffSkin | null | undefined, bare: boolean): MmFrame & { orb: number } {
  const now = mageAt(m, t), n = still(now.loose) ? muStands(now) : -1;
  if (n >= 0) return onHere(muAgain(muFirst(n, side, undefined, staff).f), now, side);
  const F = 1 / m.fps, key = `${m.name}|${side}|${nameOf(staff)}`;
  const a = askOf(m, side, staff);
  const near = [t - F, t, t + F].map((u0) => {
    const u = m.round ? ((u0 % m.long) + m.long) % m.long : Math.max(0, Math.min(m.long, u0)), k = `${key}|${u.toFixed(5)}|${bare}`;
    let f = LATELY.get(k);
    if (!f) {
      const { s, q, loose, orb, around } = asked(m, u, staff, bare), g = paintMageMovesCalm(s, q, side, MM_BODY, loose, MM_CANVAS, { ...around, ...litAt(a, u) });
      f = { ...g, ...(q.out > 0.01 ? lightsOut(g as never, q.out) as object : {}), orb };
      LATELY.set(k, f);
      if (LATELY.size > 6) LATELY.delete(LATELY.keys().next().value as string);
    }
    return f;
  });
  return { ...near[1], lights: near[1].lights.map((l) => ({ ...l })), px: steady(near as unknown as Drawn7[], 1, 1) };
}
/** A picture of the game's own canvas laid on this one, floor point on floor point. */
function onHere(f: MuFrame & { stone?: V3 }, now: MageAt, side: MuSide): MmFrame & { orb: number } {
  const { w, h, ax, ay } = MM_CANVAS, dx = ax - f.ax, dy = ay - f.ay, px = new Px(w, h), z = new Float32Array(w * h).fill(-Infinity), stuff = new Int32Array(w * h).fill(-1), piece = new Int32Array(w * h).fill(-1), d = f.drawn as unknown as Drawn7;
  for (let y = 0; y < f.px.h; y++) for (let x = 0; x < f.px.w; x++) { const i = y * f.px.w + x, X = x + dx, Y = y + dy, k = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; px.d.set(f.px.d.subarray(i * 4, i * 4 + 4), k * 4); z[k] = d.z[i]; stuff[k] = d.stuff[i]; piece[k] = d.piece[i]; }
  const v = turnedStage(stage(WU_SPIN[side].camera, ax, ay, MM_CANVAS), WU_SPIN[side].spin), at = (p: V3): V3 => { const [x, y] = v.at(p); return [x - ax, y - ay, v.near(p) - v.near([0, 0, 0])]; };
  return { px, lights: f.lights.map((l) => ({ ...l, x: l.x + dx, y: l.y + dy })), tails: f.tails!.map((l) => ({ ...l, x: l.x + dx, y: l.y + dy })), ax, ay, head: at(f.stone!), foot: at(add(now.s.handR, mul(now.s.point, now.loose.slide - STAFF_DOWN))), palm: at(now.s.handL), charge: { ...f.charge!, x: f.charge!.x + dx, y: f.charge!.y + dy }, z, stuff, piece, names: d.names, orb: now.orb } as MmFrame & { orb: number };
}
