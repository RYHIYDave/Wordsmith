// THE WARRIOR DRAWN LARGE, MEASURED, every picture of his stand, his run, his two moves in town, his roll, being struck and his fall: do both hands hold the hilt, does a foot that stands slide, does his point stay off the floor,
// does the great sword come through him, does his coat come through the sword, does he lie on the floor and not in it.      npx tsx tools/first/warrior_check.ts      (his lengths: 1 is a dot of the picture upright)
import { add, cross, dot, len, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { WF_BODY as B, WF_SWORD, onHisBack, paintFirst, swordOf } from '../../src/art/warrior_first';
import { WF_MOVES, aroundAt, drape, skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';

/** The least distance of two lengths of line. */
const near = (a: V3, b: V3, c: V3, d: V3): number => { let m = 1e9; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 30; j++) { const u = i / 60, v = j / 30; m = Math.min(m, Math.hypot(...[0, 1, 2].map((x) => a[x] + (b[x] - a[x]) * u - c[x] - (d[x] - c[x]) * v))); } return m; };
let wrong = 0;
const say = (ok: boolean, what: string): void => { if (!ok) wrong++; console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`); };
/** In which pictures his left hand is off the grip, and which feet stand in which (roll: on the floor's measure, he is carried over it). */
const FREE: Record<string, readonly [number, number]> = { roll: [1, 6], struck_b: [1, 8], fall: [31, 74] }, STANDS: Record<string, { L?: readonly [number, number]; R?: readonly [number, number] }> = { stand: { L: [0, 59], R: [0, 59] }, town: { L: [0, 89], R: [0, 89] }, roll: { L: [7, 12], R: [6, 12] }, struck_f: { L: [8, 12], R: [0, 12] }, struck_b: { L: [0, 12] }, fall: { L: [11, 34], R: [12, 34] } };
const NAMES = ['stand', 'run', 'town', 'townrun', 'roll', 'struck_f', 'struck_b', 'fall'] as const, ONLY = process.argv[2]?.split(',');
for (const name of NAMES) {
  if (ONLY && !ONLY.includes(name)) continue;
  const m = WF_MOVES[name] as WfMove, coat = drape(m), free = FREE[name], stands = STANDS[name];
  let hand = 0, low = 99, slide = 0, leg = 99, through = 0, deep = 99, where = '';
  const at1: number[] = [], over: Record<string, number[][]> = {};
  const was: Record<string, V3> = {};
  for (let f = 0; f < m.n; f++) {
    const s = skeletonAt(m, f, m.fps), a1 = aroundAt(m, f, coat), own = m.away ? onHisBack(s) : a1.stands ? { ...a1.stands, tip: add(a1.stands.guard, mul(a1.stands.point, WF_SWORD.blade)) } : { ...swordOf(s), point: s.point, across: s.across }, w = own, t = own.point, e = own.across, n = norm(cross(t, e));
    if (!m.away && !(free && f >= free[0] && f <= free[1])) { const v = sub(s.handL, s.handR), al = dot(v, s.point); hand = Math.max(hand, len(sub(v, mul(s.point, al))), Math.abs(al + 8.2)); }
    if (name !== 'fall' || f < 14) low = Math.min(low, w.tip[2]);
    const gone = m.way?.(f) ?? 0;
    if (stands) for (const [k, a0] of [['L', s.ankleL], ['R', s.ankleR]] as const) { const q = stands[k], a: V3 = [a0[0] + gone, a0[1], a0[2]]; if (!q || f < q[0] || f > q[1]) continue; if (was[k]) slide = Math.max(slide, Math.hypot(a[0] - was[k][0], a[1] - was[k][1])); was[k] = a; (over[k] ??= []).push([a[0], a[1], Math.min(k === 'L' ? s.heelL[2] : s.heelR[2], k === 'L' ? s.toeL[2] : s.toeR[2])]); }
    // (what is left between the blade's middle and the plate of thigh, knee and shin)
    for (const [a, b, r] of [[s.hipR, s.kneeR, B.legR[0] + 1.5], [s.kneeR, s.kneeR, (B.legR[1] + 2.5) * 1.1], [s.kneeR, s.ankleR, B.legR[1] + 1.1], [s.hipL, s.kneeL, B.legR[0] + 1.5], [s.kneeL, s.kneeL, (B.legR[1] + 2.5) * 1.1], [s.kneeL, s.ankleL, B.legR[1] + 1.1]] as const) leg = Math.min(leg, near(w.guard, w.tip, a, b) - r);
    // (and trunk, head, left arm; and how deep the lowest of him lies)
    for (const [a, b, r] of [[s.pelvis, s.neck, B.ribDeep + 2], [s.head, s.head, 7], [s.shoulderL, s.elbowL, B.armR[0]], [s.elbowL, s.handL, B.armR[1]]] as const) if (!m.away && !(a === s.elbowL)) leg = Math.min(leg, near(w.guard, w.tip, a, b) - r);
    if (name === 'roll' || name === 'fall') {
      const { form } = paintFirst(s, 'front', a1);
      let z = 99;
      for (let i = 0; i < form.part.length; i++) if (!/^(flap|coat|end|edge|groove|spine|cross|block|grip|pommel)/.test(form.names[form.part[i]])) for (let k = 0; k < 3; k++) z = Math.min(z, form.P[i * 9 + k * 3 + 2]);
      if (z < deep) { deep = z; where = `picture ${f}`; }
    }
    // (each strand of the coat between two rows: does it go through the blade's plane inside the blade)
    let hit = false;
    for (const rows of coat[f % coat.length]) for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[0].length; j++) {
      const a = sub(rows[i][j], w.guard), b = sub(rows[i + 1][j], w.guard), da = dot(a, n), db = dot(b, n);
      if (da * db > 0) continue;
      const u = da / (da - db || 1e-9), p: V3 = [0, 1, 2].map((x) => a[x] + (b[x] - a[x]) * u) as unknown as V3, al = dot(p, t);
      if (al > 0 && al < WF_SWORD.blade && Math.abs(dot(p, e)) < WF_SWORD.wide) hit = true;
    }
    if (hit) { through++; at1.push(f); }
  }
  if (!m.away) say(hand < 0.6, `${name}: the left hand off the hilt by ${hand.toFixed(2)} at most`);
  say(low > 2, `${name}: the point no lower than ${low.toFixed(1)}`);
  if (stands) say(slide < 0.75, `${name}: a standing foot moves by ${slide.toFixed(2)} at most from one picture to the next`);
  // (and over the whole of a move that only stands and breathes: so little from picture to picture is a wandering foot all the same)
  if (name === 'stand' || name === 'town') {
    const span = (k: number): number => Math.max(...Object.values(over).map((v) => Math.max(...v.map((q) => q[k])) - Math.min(...v.map((q) => q[k])))), high = Math.max(...Object.values(over).flat().map((q) => q[2]));
    say(Math.max(span(0), span(1), high) < 0.3, `${name}: over the whole breath a sole wanders ${Math.max(span(0), span(1)).toFixed(2)} and lifts ${high.toFixed(2)} at most`);
  }
  say(leg > 0, `${name}: between the blade and what he wears ${leg.toFixed(1)} at the least`);
  if (name === 'roll' || name === 'fall') say(deep > -1.7, `${name}: the lowest of him ${deep.toFixed(1)} (${where})`);
  say(through === 0, `${name}: the coat comes through the blade in ${through} of ${m.n} pictures${at1.length ? ` (${at1.join(", ")})` : ""}`);
}
console.log(`WARRIORCHECK DONE ${wrong} wrong`);
