// THE DEAD ONE THE OSSUARY GOLEM HAULS OUT OF THE FLOOR AND HURLS (golem_picked.ts, `throw`): the prison's own skeleton, the bones of dead_bones.ts to the
// dot, hung on the joints October gave him (action_f4_fx.ts heldRag, flyingRag); in the air, head over heels; and the pieces he bursts into.
import { flyingRag } from './action_f4_fx';
import type { Rag } from './action_f4_fx';
import { HOW, LONG, STAND, build } from './dead_bones';
import type { Part, Places } from './dead_bones';
import { M, RAMPS, Solid, add as plus1, along, at, cross, dot, mul, norm, sub, turned } from './dead_solid';
import type { Fr, Picture } from './dead_solid';
import { CHAMPION_LOOK } from './champion_picked';
import { Figure, paintPicked } from './picked_solid';
import type { Look, V3 } from './picked_solid';

/** The dead's own stuffs after ours in one list (their colours stand before ours in the one palette: dead_solid.ts PALETTE). */
const OWN = Object.keys(CHAMPION_LOOK.stuffs).length;
const TAKES: Partial<Record<M, { base: number; gain: number }>> = { [M.Bone]: { base: 0.36, gain: 0.62 }, [M.Void]: { base: 0.05, gain: 0.1 }, [M.Teal]: { base: 0.2, gain: 0.42 }, [M.Rust]: { base: 0.22, gain: 0.5 }, [M.Mail]: { base: 0.24, gain: 0.5 }, [M.Pink]: { base: 0.5, gain: 0 } };
export const HAUL_LOOK: Look = {
  ...CHAMPION_LOOK,
  stuffs: [...CHAMPION_LOOK.stuffs, ...RAMPS.map((_, m) => TAKES[m as M] ?? { base: 0.3, gain: 0.5 })],
  voids: [...CHAMPION_LOOK.voids, OWN + M.Void],
  unlit: [...(CHAMPION_LOOK.unlit ?? []), OWN + M.Void, OWN + M.Pink],
  // (his rag in its darker tones only: its brightest is too near what glows on a friend)
  index: (m, t) => (m < OWN ? CHAMPION_LOOK.index(m, t) : 2 + (m - OWN) * 7 + (m - OWN === M.Teal ? Math.min(t, 3) : t)),
};

/** One of theirs as one of ours: its flats, their pieces, its small marks. */
function wear(o: Figure, s: Solid, group: (part: string) => string): void {
  const had = new Map<string, number>();
  const piece = (t: { m: M; s: number; k: number }): number => {
    const part = s.names.get(t.s) ?? '', key = `${t.s},${t.m},${t.k.toFixed(2)}`;
    let n = had.get(key);
    if (n === undefined) { o.part = group(part); n = o.piece(OWN + t.m, group(part), { dk: t.k }); had.set(key, n); }
    return n;
  };
  for (const t of s.tris) o.tri(piece(t), t.p.map((p) => [...p]) as unknown as [V3, V3, V3], [0, 0, 0, 0, 0, 0], [t.n, t.n, t.n]);
  const any = o.pieces.length - 1;
  for (const e of s.marks) { const p = o.pieces.findIndex((g) => g.part === group('skull')); o.mark(p < 0 ? any : p, e.p, OWN + e.m, e.tone, { w: e.w, h: e.h, through: e.through, on: e.on === undefined ? undefined : OWN + e.on, eye: e.m === M.Pink ? 1 : undefined }); }
}

/** His bones on October's joints: the root of his neck, the lines of his trunk, the way of each limb. */
export function placesOf(r: Rag): Places {
  const trunk = (o: V3): Fr => ({ o, x: r.cf, y: r.cl, z: r.cu });
  const chest = trunk(plus1(r.neck, r.cu, -13.4)), pelvis = trunk(plus1(chest.o, r.cu, -3.6)), F = { chest, pelvis } as Places;
  const up = norm(r.skullWay), fwd = norm(sub(r.cf, mul(up, dot(r.cf, up))), r.cl);
  F.skull = { o: at(chest, [0.8, 0, 14.4]), x: fwd, y: cross(up, fwd), z: up };
  F.jaw = turned(F.skull, [1.6, 0, 2.6], 12 + 30 * r.gape, 0, 0);
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1, arm = s === 'L' ? r.armL : r.armR, leg = s === 'L' ? r.legL : r.legR;
    const top = at(chest, [0, y * 7.4, 12.4]), el = plus1(top, arm[0], LONG.armUp), hip = at(pelvis, [0, y * LONG.hipOut, -0.6]), kn = plus1(hip, leg[0], LONG.thigh), an = plus1(kn, leg[1], LONG.shin);
    F[`arm${s}`] = along(top, arm[0], r.cf);
    F[`fore${s}`] = along(el, arm[1], r.cf);
    F[`thigh${s}`] = along(hip, leg[0], r.cf);
    F[`shin${s}`] = along(kn, leg[1], r.cf);
    // (a dead foot hangs from its ankle, its toes down)
    const f = norm(plus1(mul(r.cf, 0.62), leg[1], 0.7)), u = norm(sub(mul(leg[1], -1), mul(f, dot(mul(leg[1], -1), f))));
    F[`foot${s}`] = { o: an, x: f, y: cross(u, f), z: u };
  }
  F.arms = F.shield = chest;
  return F;
}
const how = (wind: V3, glow = 1) => HOW(STAND, { noArms: true, wind, glow, dead: false });
/** HIM, hanging on those joints, `wind` the way his rag is blown. */
export function hauled(o: Figure, r: Rag, wind: V3 = [0, 0, 0]): void {
  wear(o, build(placesOf(r), { who: 'skeleton', n: 0 }, how(wind)), (p) => `held${p}`);
}

/** IN THE AIR, `i` of FLUNG of the way round, his front to the eye so that one sees him whole: his middle on the anchor. (Seen the same from everywhere: side 0.) */
export const FLUNG = 16;
const H = Math.SQRT1_2, UP = Math.sqrt(3) / 2, EYE0: V3 = [H * UP, -H * UP, 0.5];
export function flungFrame(i: number): Picture {
  const th = (i / FLUNG) * Math.PI * 2, o = new Figure();
  o.floorCut = false;
  // (built high over the floor, so that nothing of him, his broken shackle's chain, lies down on it; then taken down again)
  const r = flyingRag(i / FLUNG, EYE0), high = 100;
  hauled(o, { ...r, neck: plus1(r.neck, [0, 0, high]) }, [0.5 * Math.sin(th), 0.5 * Math.cos(th), 0]);
  const p = paintPicked(o, 0, HAUL_LOOK);
  return { ...p, y: p.y + high, eyes: p.eyes?.map(([x, y, e]) => [x, y + high, e]) };
}

/** WHAT HE BURSTS INTO, each as it was on him: eight pictures of it turning over in the air (its middle on the anchor), then four of it lying, each another way (the
 * floor under its middle on the anchor; no enemy's edge on what lies). */
export const PIECES = ['skull', 'jaw', 'chest', 'pelvis', 'armR', 'foreL', 'thighR', 'thighL', 'shinR', 'footL', 'rib', 'joint'] as const;
export const TURNS = 8, LAID = 4, EACH = TURNS + LAID;
const straight: Rag = { neck: [0, 0, 60], cf: [1, 0, 0], cl: [0, 1, 0], cu: [0, 0, 1], armL: [[0, 0, -1], [0, 0, -1]], armR: [[0, 0, -1], [0, 0, -1]], legL: [[0, 0, -1], [0, 0, -1]], legR: [[0, 0, -1], [0, 0, -1]], skullWay: [0, 0, 1], gape: 0.2 };
function pieceOf(kind: (typeof PIECES)[number]): Solid {
  if (kind === 'rib' || kind === 'joint') {
    const s = new Solid();
    s.part = kind; s.s = 1;
    if (kind === 'rib') s.rod(Array.from({ length: 8 }, (_, k) => { const a = -1.1 + (2.2 * k) / 7; return [Math.cos(a) * 5 - 4, 0, Math.sin(a) * 6] as V3; }), [0.8, 0.95, 1.05, 1.1, 1.1, 1.05, 0.95, 0.8], M.Bone, 5);
    else for (let i = 0; i < 4; i++) { s.s = i + 1; s.k = i % 2 ? -0.1 : 0.05; s.ball({ o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [0.4 * Math.sin(i), 0, (i - 1.5) * 2.1], [1.3, 1.6, 1.0], M.Bone, 6, 4); }
    return s;
  }
  return build(placesOf(straight), { who: 'skeleton', n: 0 }, { ...how([0, 0, 0], 0), dead: true, only: [kind as Part] });
}
export function pieceFrame(n: number): Picture {
  const kind = PIECES[Math.floor(n / EACH)], i = n % EACH, s = pieceOf(kind), lies = i >= TURNS, seed = PIECES.indexOf(kind), o = new Figure();
  let lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9];
  for (const t of s.tris) for (const p of t.p) { lo = [Math.min(lo[0], p[0]), Math.min(lo[1], p[1]), Math.min(lo[2], p[2])]; hi = [Math.max(hi[0], p[0]), Math.max(hi[1], p[1]), Math.max(hi[2], p[2])]; }
  const mid = mul(plus1(lo, hi), 0.5);
  // (turning about a line near the eye's own, so that one sees it go round; lying: its length along the floor, the skull on its cheek)
  const spin = (v: V3): V3 => {
    if (!lies) return round(round(v, [0, 0, 1], 0.7 + seed), norm(plus1(EYE0, [0.3, 0.25, 0.1])), (i / TURNS) * Math.PI * 2 + seed);
    const flat = kind === 'skull' ? round(v, [1, 0, 0], 1.15) : kind === 'chest' ? round(v, [0, 1, 0], 1.35) : kind === 'jaw' || kind === 'pelvis' ? round(v, [0, 1, 0], 0.5) : round(v, [0, 1, 0], Math.PI / 2);
    return round(flat, [0, 0, 1], ((i - TURNS) / LAID) * Math.PI * 2 + 0.35 + seed);
  };
  let low = 1e9;
  for (const t of s.tris) { t.p = t.p.map((p) => { const q = spin(sub(p, mid)); low = Math.min(low, q[2]); return q; }) as unknown as [V3, V3, V3]; t.n = spin(t.n); }
  for (const e of s.marks) e.p = spin(sub(e.p, mid));
  if (lies) { for (const t of s.tris) t.p = t.p.map((p) => [p[0], p[1], p[2] - low]) as unknown as [V3, V3, V3]; for (const e of s.marks) e.p = [e.p[0], e.p[1], e.p[2] - low]; }
  o.floorCut = false;
  wear(o, s, (p) => p);
  return paintPicked(o, 0, HAUL_LOOK, { rim: !lies });
}
/** Turned about a line through nothing. */
function round(v: V3, k: V3, a: number): V3 { const c = Math.cos(a), n = Math.sin(a); return plus1(plus1(mul(v, c), cross(k, v), n), k, dot(k, v) * (1 - c)); }
