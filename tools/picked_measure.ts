// A MONSTER MEASURED IN MOTION, every picture of every move (docs/audit/2026-12-24). THE GOLEM: at the foot. THE CHAMPION: do both feet stand, does
// the sword keep clear of helm, cape and legs, is the helm nowhere wider than his shoulders, do the pieces of his end lie on the floor. Lengths: dots.
//   node --import tsx tools/picked_measure.ts [champion | golem | firepot | minifm | orderly | bookwarden | xbow]
import { CHAMPION_CLIPS, championMoment, figureAt, paintChampion } from '../src/art/champion_picked';
import { GOLEM_CLIPS, golemAt, golemDown, golemMoment, paintGolem } from '../src/art/golem_picked';
import { heldRag } from '../src/art/action_f4_fx';
import { placesOf } from '../src/art/hauled';
import type { Part } from '../src/art/dead_bones';
import { FIREPOT_CLIPS, firepotAt, firepotMoment } from '../src/art/firepot_picked';
import { MINI_CLIPS, clearOfCowl, miniMoment, minifm } from '../src/art/minifm_picked';
import { ORDERLY_CLIPS, malletAt, orderly, orderlyMoment } from '../src/art/orderly_picked';
import { WARDEN_CLIPS, flailAt, warden, wardenMoment } from '../src/art/bookwarden_picked';
import { WB_PACE } from '../src/art/bookwardens_moves';
import { XBOW_CLIPS, crossbowman, xbowMoment } from '../src/art/xbow_picked';
import { CB_BODY, PAVISE } from '../src/art/keep_crossbowmen';
import { CB_PACE, paviseAtMove } from '../src/art/keep_crossbowmen_moves';
import { GURNEY_ORDERLY } from '../src/art/action_f11_orderly';
import { OD_DIES } from '../src/art/orderlies_moves';
import { POTS_DIES, slungPot } from '../src/art/act1_cultists';
import { spawn } from 'node:child_process';
import { SIDES } from '../src/art/dead_solid';
import type { Figure } from '../src/art/picked_solid';
import { add, cross, dot, len, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

let wrong = 0;
const line = (ok: boolean, t: string): void => { if (!ok) wrong++; console.log(`${ok ? '  ok  ' : '  NO  '}${t}`); };
/** The points of his parts named so, at a moment. */
const points = (o: Figure, part: RegExp, piece?: RegExp): V3[] => o.tris.filter((t) => part.test(o.pieces[t.s].part) && (!piece || piece.test(o.pieces[t.s].group)) && !o.pieces[t.s].air).flatMap((t) => t.p);
/** Whether the straight line a to b goes through a flat of `part`. */
function pierced(o: Figure, part: RegExp, a: V3, b: V3, slack = 0): number {
  const d = sub(b, a), L = len(d), w = mul(d, 1 / L), lo = [0, 1, 2].map((i) => Math.min(a[i], b[i])), hi = [0, 1, 2].map((i) => Math.max(a[i], b[i])), of = o.pieces.map((g) => part.test(g.part) && !g.air);
  let hits = 0;
  for (const t of o.tris) {
    if (!of[t.s]) continue;
    const g = o.pieces[t.s], [p, q0, r] = t.p;
    if ([0, 1, 2].some((i) => (p[i] < lo[i] && q0[i] < lo[i] && r[i] < lo[i]) || (p[i] > hi[i] && q0[i] > hi[i] && r[i] > hi[i]))) continue;
    const e1 = sub(t.p[1], t.p[0]), e2 = sub(t.p[2], t.p[0]), h = cross(w, e2), k = dot(e1, h);
    if (Math.abs(k) < 1e-9) continue;
    const s = sub(a, t.p[0]), u = dot(s, h) / k, q = cross(s, e1), v = dot(w, q) / k, z = dot(e2, q) / k;
    if (u < 0 || v < 0 || u + v > 1 || z < slack || z > L - slack) continue;
    if (g.paint && t.u) { const U = t.u, i = 1 - u - v, m = g.paint(U[0] * i + U[2] * u + U[4] * v, U[1] * i + U[3] * u + U[5] * v, false); if (m && m.gone) continue; }
    hits++;
  }
  return hits;
}
function champion(): void {
for (const [name, c] of Object.entries(CHAMPION_CLIPS)) {
  const of = name === 'down' ? 'dying' : c.of, last = name === 'die' ? 33 : c.frames;
  let low = 1e9, high = -1e9, slip = 0, was: { L?: V3; R?: V3 } = {};
  const cut: Record<string, string[]> = { helm: [], cape: [], leg: [] };
  const speed = name === 'walk' ? (1.6 * (32 / Math.sqrt(2 / 3))) / c.fps : 0;
  for (let f = 0; f < last; f++) {
    const t = c.at(f), m = championMoment(of, t), o = figureAt(of, t, 0), s = m.s;
    let nearest = 1e9;
    for (const n of ['L', 'R'] as const) {
      const z = Math.min(...points(o, new RegExp(`^foot${n}$`)).map((p) => p[2])), heel = n === 'L' ? s.heelL : s.heelR;
      low = Math.min(low, z); nearest = Math.min(nearest, z);
      if (heel[2] < 0.05 && was[n]) slip = Math.max(slip, len([heel[0] - was[n]![0] + speed, heel[1] - was[n]![1], 0]));
      was[n] = heel[2] < 0.05 ? heel : undefined;
    }
    high = Math.max(high, nearest);
    // (the blade's middle and both its edges)
    const p = s.point, a = add(s.handR, mul(p, 2.4)), b = add(s.handR, mul(p, 31)), side = norm(cross(p, cross(s.across, p)));
    for (const e of [-2.2, 0, 2.2]) {
      const A = add(a, mul(side, e)), Z = add(b, mul(side, e * 0.6));
      if (pierced(o, /^helm$/, A, Z)) cut.helm.push(`${f}`);
      if (pierced(o, /^cape$/, A, Z)) cut.cape.push(`${f}`);
      if (pierced(o, /^(leg|shin)/, A, Z)) cut.leg.push(`${f}`);
    }
  }
  line(low > -0.6 && high < 0.8, `${name}: the lower foot is at the floor in every picture (lowest ${low.toFixed(2)}, highest of the lower one ${high.toFixed(2)})`);
  if (name === 'idle' || name === 'walk') line(slip < 0.35, `${name}: a foot that is down stays (it slips ${slip.toFixed(2)} dots a picture at most)`);
  for (const k of ['helm', 'cape', 'leg']) line(!cut[k].length, `${name}: the blade never goes through ${k === 'leg' ? 'a leg' : `the ${k}`}${cut[k].length ? ` (pictures ${[...new Set(cut[k])].join(', ')})` : ''}`);
}
for (let v = 0; v < 4; v++) {
  const o = figureAt('stand', 0, v), a = ((v: number) => [[0.707, 0.707], [0.707, -0.707], [-0.707, 0.707], [-0.707, -0.707]][v])(v), l = [[0.707, -0.707], [-0.707, -0.707], [0.707, 0.707], [-0.707, 0.707]][v];
  const wide = (r: RegExp, g?: RegExp): number => { const x = points(o, r, g).map((p) => (p[0] * a[0] + p[1] * l[0]) * 1.1547); return Math.max(...x) - Math.min(...x); };
  const h = wide(/^helm$/, /^helm$/), s = wide(/^plate/);
  line(h < s, `side ${v}: his helm is ${h.toFixed(1)} dots wide, his shoulders ${s.toFixed(1)}`);
}
{
  const o = figureAt('stand', 0, 0);
  void o;
  const end = paintChampion.lying();
  for (const [part, z] of end) line(z > -0.7 && z < 1, `his end: ${part} lies, its lowest place ${z.toFixed(2)} over the floor`);
}
}
/** THE GOLEM: do his feet stand; does his club, his arm, what he hauls up go through nothing of him; is his fire always inside his ribs; do no two skulls over
 * it, nor one in its middle, look at whoever looks at him, from any side (a fire under two eyes is a face); do the pieces of his end lie on the floor. */
function golem(only = ''): void {
  const H = Math.sqrt(3) / 2;
  for (const [name, c] of Object.entries(GOLEM_CLIPS)) {
    if (c.sides || (only && name !== only)) continue;
    let low = 1e9, high = -1e9, slip = 0, was: { L?: V3; R?: V3 } = {}, out = 0;
    const cut: Record<string, string[]> = {}, faces: string[] = [], speed = name === 'walk' ? (1.3 * (32 / Math.sqrt(2 / 3))) / c.fps : 0;
    const hit = (what: string, f: number): void => { (cut[what] ??= []).push(`${f}`); };
    for (let f = 0; f < c.frames; f++) {
      const t = c.at(f);
      if (c.of === 'dying' && t > 0.6) break;
      const o = c.of === 'down' ? golemDown(t, 0) : golemAt(c.of, t, 0), m = golemMoment(c.of === 'down' ? 'dying' : c.of, t), s = m.s;
      let nearest = 1e9;
      for (const n of ['L', 'R'] as const) {
        const z = Math.min(...points(o, new RegExp(`^foot${n}$`)).map((p) => p[2])), heel = n === 'L' ? s.heelL : s.heelR;
        low = Math.min(low, z); nearest = Math.min(nearest, z);
        if (heel[2] < 0.05 && was[n]) slip = Math.max(slip, len([heel[0] - was[n]![0] + speed, heel[1] - was[n]![1], 0]));
        was[n] = heel[2] < 0.05 ? heel : undefined;
      }
      high = Math.max(high, nearest);
      // (the club: its middle, and four lines along its outside)
      const w = norm(sub(s.handL, s.elbowL)), e1 = norm(cross(w, Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(w, e1);
      for (const [a, b] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]]) {
        const q = add(mul(e1, a), mul(e2, b)), A = add(add(s.handL, mul(w, 2)), q), Z = add(add(s.handL, mul(w, 14)), q);
        if (pierced(o, /^(trunk|belly|hips|ridge|rk|sk)/, A, Z)) hit('the club goes through his body', f);
        if (pierced(o, /^(thigh|shin)/, A, Z)) hit('the club goes through a leg', f);
        if (pierced(o, /^(farmR|fist)/, A, Z)) hit('the club goes through his other arm', f);
      }
      for (const [n, el, hand] of [['left', s.elbowL, s.handL], ['right', s.elbowR, s.handR]] as const) if (pierced(o, /^(trunk|belly|hips|thigh|shin)/, el, hand)) hit(`his ${n} forearm goes through him`, f);
      // (the one he holds: each of its flats' middles against all of him but the arm that holds it)
      const rag = name === 'throw' ? heldRag(t) : null;
      if (rag) {
        const F = placesOf(rag), long: [Part, number][] = [['armL', 10], ['armR', 10], ['foreL', 13], ['foreR', 13], ['thighL', 11.6], ['thighR', 11.6], ['shinL', 11.6], ['shinR', 11.6], ['chest', 12], ['skull', 10]];
        for (const [k, l] of long) {
          const A = F[k].o, Z = add(A, mul(F[k].z, l));
          if (pierced(o, /^(trunk|belly|hips|thigh|shin|club|foot|farmL|rk|sk)/, A, Z)) hit(`the dead one's ${k} goes through him`, f);
          if (t >= 0.8 && Math.min(A[2], Z[2]) < 1) hit(`the dead one's ${k} hangs into the floor`, f);
        }
      }
      // (the fire: how far of his ribs' round, across, its furthest place stands, one at the ribs)
      const [cf, cl, cu] = s.chest;
      const rows = new Map<number, V3[]>();
      points(o, /^trunk$/, /^rib/).forEach((p, i) => { if (i % 5) return; const r = sub(p, s.neck), z = Math.round(dot(r, cu)); for (let k = z - 2; k <= z + 7; k++) (rows.get(k) ?? rows.set(k, []).get(k)!).push(r); });
      for (const [i, p] of points(o, /^trunk$/, /^fire$/).entries()) {
        if (i % 11) continue;
        const q = sub(p, s.neck), z = dot(q, cu), row = rows.get(Math.round(z)) ?? [];
        if (!row.length) { if (z > 2) out = Math.max(out, 9); continue; }
        const x = dot(q, cf), y = dot(q, cl), fore = Math.max(...row.filter((r) => Math.abs(dot(r, cl) - y) < 6).map((r) => dot(r, cf)), -99), wide = Math.max(...row.map((r) => Math.abs(dot(r, cl))));
        // (over the topmost ribs, where only their ends at his back are: within the ribs' round under them)
        out = Math.max(out, x - (fore > 0 ? fore : 9), Math.abs(y) - wide);
      }
      // (a face: from each side)
      for (let v = 0; v < 4; v++) {
        const S = SIDES[v], eye: V3 = [S.f[1] * H, S.l[1] * H, 0.5], X = (p: V3): number => (p[0] * S.f[0] + p[1] * S.l[0]) * 1.1547, Y = (p: V3): number => (p[0] * S.f[1] + p[1] * S.l[1]) * 0.57735 - p[2];
        if (dot(cf, eye) < 0) continue;
        const fire = add(add(s.ribs, mul(cu, 2)), mul(cf, 8)), over = o.skulls.filter((k) => /^(sk|rk)/.test(k.part) && dot(k.f, eye) > 0.72 && Y(k.p) < Y(fire) && !hidden(o, k.p, k.f, eye, k.r)).map((k) => [X(k.p) - X(fire), Y(k.p), k.part] as const);
        if (over.some((k) => Math.abs(k[0]) < 5)) faces.push(`${f} side ${v} ${over.find((k) => Math.abs(k[0]) < 5)![2]}`);
        if (over.some((a) => over.some((b) => a[0] < 0 && b[0] > 0 && b[0] - a[0] < 24 && Math.abs(a[1] - b[1]) < 6))) faces.push(`${f} side ${v} two`);
      }
    }
    line(low > -0.6 && high < 0.9, `${name}: the lower foot is at the floor in every picture (lowest ${low.toFixed(2)}, highest of the lower one ${high.toFixed(2)})`);
    if (name !== 'die' && name !== 'down') line(slip < 0.45, `${name}: a foot that is down stays (it slips ${slip.toFixed(2)} dots a picture at most)`);
    line(!Object.keys(cut).length, `${name}: nothing of him goes through him${Object.entries(cut).map(([k, v]) => `; ${k} (pictures ${[...new Set(v)].join(', ')})`).join('')}`);
    line(out < 0.6, `${name}: the fire keeps behind his ribs (${out.toFixed(2)} dots before them at most)`);
    line(!faces.length, `${name}: no face over the fire, from any side${faces.length ? ` (${faces.slice(0, 12).join('; ')}${faces.length > 12 ? '; ...' : ''})` : ''}`);
  }
  if (!only || only === 'die') for (const [part, z] of paintGolem.lying()) line(z > -0.8 && z < 1.2, `his end: ${part} lies, its lowest place ${z.toFixed(2)} over the floor`);
}
/** THE FIREPOT THROWER: do his feet stand; do his pot, its cords, his arms and his frame go through nothing of him. */
function firepotIn(): void {
  for (const [name, c] of Object.entries(FIREPOT_CLIPS)) {
    if (name === 'doze' || name === 'wake' || name === 'fly') continue;
    let low = 1e9, high = -1e9, slip = 0, was: { L?: V3; R?: V3 } = {};
    const cut: Record<string, string[]> = {}, speed = name === 'walk' ? (1.1 * (32 / Math.sqrt(2 / 3))) / c.fps : 0, hit = (w: string, f: number): void => { (cut[w] ??= []).push(`${f}`); };
    for (let f = 0; f < c.frames; f++) {
      const t = c.at(f), o = firepotAt(c.of, t, 0), m = firepotMoment(c.of, t), s = m.s, down = c.of === 'dying' && t > POTS_DIES.knees;
      let nearest = 1e9;
      for (const n of ['L', 'R'] as const) {
        const z = Math.min(...points(o, new RegExp(`^foot${n}$`)).map((p) => p[2])), heel = n === 'L' ? s.heelL : s.heelR;
        nearest = Math.min(nearest, z); low = Math.min(low, z);
        if (!down && heel[2] < 0.05 && was[n]) slip = Math.max(slip, len([heel[0] - was[n]![0] + speed, heel[1] - was[n]![1], 0]));
        was[n] = heel[2] < 0.05 ? heel : undefined;
      }
      if (!down) high = Math.max(high, nearest);
      if (!m.bare && !down) {
        const p = add(slungPot(s, m) as V3, mul(s.chest[1], c.of === 'dying' ? -2.6 * Math.max(0, Math.min(1, (t - 0.06) / 0.1)) : 0)), w = norm(sub(p, s.handR)), e1 = norm(cross(w, Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(w, e1);
        for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
          const q = add(mul(e1, a), mul(e2, b)), A = add(add(p, mul(w, -2.6)), q), Z = add(add(p, mul(w, 2.4)), q);
          for (const [part, what] of [[/^robe$/, 'his robe'], [/^(leg|foot)/, 'a leg'], [/^cowl$/, 'his cowl'], [/^(rack|pot)/, 'his frame']] as const) if (pierced(o, part, A, Z)) hit(`the lit pot goes through ${what}`, f);
        }
        if (pierced(o, /^(cowl|rack|pot|leg)/, add(s.handR, mul(w, 2)), p)) hit('its cords go through him', f);
      }
      for (const [n, el, hand] of [['left', s.elbowL, s.handL], ['right', s.elbowR, s.handR]] as const) if (!down && pierced(o, /^(cowl|rack|pot|leg)/, el, hand)) hit(`his ${n} forearm goes through him`, f);
      const face = s.face, at = add(add(s.head, face[0]), face[2]);
      for (const y of [-4, 0, 4]) if (pierced(o, /^(rack|pot)/, add(at, mul(face[1], y)), add(add(at, mul(face[1], y)), mul(face[0], 5)))) hit('his frame goes through his cowl', f);
    }
    line(low > -0.6 && (c.of === 'dying' || high < 0.9), `${name}: his feet are at the floor (lowest ${low.toFixed(2)}, highest of the lower one ${high.toFixed(2)})`);
    if (c.of !== 'dying') line(slip < 0.45, `${name}: a foot that is down stays (it slips ${slip.toFixed(2)} dots a picture at most)`);
    line(!Object.keys(cut).length, `${name}: nothing of him goes through him${Object.entries(cut).map(([k, v]) => `; ${k} (pictures ${[...new Set(v)].join(', ')})`).join('')}`);
  }
}
/** THE MINI FLESHMANCER: is he off the floor in every picture till he burns down; do his bare arms and claws go through nothing of him. */
function mini(): void {
  for (const [name, c] of Object.entries(MINI_CLIPS)) {
    let low = 1e9;
    const cut: Record<string, string[]> = {}, hit = (w: string, f: number): void => { (cut[w] ??= []).push(`${f}`); };
    for (let f = 0; f < c.n; f++) {
      const t = c.at(f);
      if (c.of === 'dying' && t > 0.45) break;
      const m = clearOfCowl(miniMoment(c.of, t), c.of), o = minifm(miniMoment(c.of, t), 0, c.of), s = m.s;
      low = Math.min(low, ...points(o, /^robe$/).map((p) => p[2]));
      for (const [n, el, hand] of [['left', s.elbowL, s.handL], ['right', s.elbowR, s.handR]] as const) {
        const w = norm(sub(hand, el)), a = add(el, mul(w, 1.6)), z = add(hand, mul(w, 3));
        for (const [part, what] of [[/^robe$/, 'his robe'], [/^cowl$/, 'his cowl'], [/^mantle$/, 'his mantle']] as const) if (pierced(o, part, a, z)) hit(`his ${n} arm goes through ${what}`, f);
      }
    }
    line(low > 0.5, `${name}: he floats (the lowest of his robe ${low.toFixed(1)} dots over the floor)`);
    line(!Object.keys(cut).length, `${name}: nothing of him goes through him${Object.entries(cut).map(([k, v]) => `; ${k} (pictures ${[...new Set(v)].join(', ')})`).join('')}`);
  }
}
/** THE ORDERLY: do his feet stand; do his mallet, its haft and his arms go through nothing of him; does the mallet lie at his end. */
function orderlyIn(): void {
  for (const [name, c] of Object.entries(ORDERLY_CLIPS)) {
    if (name === 'doze' || name === 'wake' || name === 'fly') continue;
    let low = 1e9, high = -1e9, slip = 0, under = 1e9, was: { L?: V3; R?: V3 } = {};
    const cut: Record<string, string[]> = {}, speed = name === 'walk' ? (GURNEY_ORDERLY.pace * (32 / Math.sqrt(2 / 3))) / c.fps : 0, hit = (w: string, f: number): void => { (cut[w] ??= []).push(`${f}`); };
    for (let f = 0; f < c.frames; f++) {
      const t = c.at(f), o = orderly(c.of, t, 0), m = orderlyMoment(c.of, t), s = m.s, k = malletAt(c.of, t, m), down = c.of === 'dying' && t > OD_DIES.over;
      let nearest = 1e9;
      for (const n of ['L', 'R'] as const) {
        const z = Math.min(...points(o, new RegExp(`^foot${n}$`)).map((p) => p[2])), heel = n === 'L' ? s.heelL : s.heelR;
        nearest = Math.min(nearest, z); low = Math.min(low, z);
        if (!down && heel[2] < 0.05 && was[n]) slip = Math.max(slip, len([heel[0] - was[n]![0] + speed, heel[1] - was[n]![1], 0]));
        was[n] = heel[2] < 0.05 ? heel : undefined;
      }
      if (!down) high = Math.max(high, nearest);
      under = Math.min(under, ...points(o, /^mallet$/).map((p) => p[2]));
      for (const [part, what] of [[/^(coat|apron)$/, 'his coat'], [/^head$/, 'his head'], [/^(leg|foot)/, 'a leg'], [/^arm/, 'a sleeve']] as const) {
        // (its knob laid against the cloth by under two dots is a touch)
        if (pierced(o, part, add(k.butt, mul(k.p, 2)), k.neck)) hit(`the haft goes through ${what}`, f);
        if (pierced(o, part, add(k.head, mul(k.a, -7)), add(k.head, mul(k.a, 7)))) hit(`the mallet's head goes through ${what}`, f);
      }
      if (!down) for (const [n, el, hand] of [['left', s.elbowL, s.handL], ['right', s.elbowR, s.handR]] as const) for (const [part, what] of [[/^(coat|apron)$/, 'his coat'], [/^head$/, 'his head'], [/^leg/, 'a leg']] as const) if (pierced(o, part, el, add(hand, mul(norm(sub(hand, el)), -1)))) hit(`his ${n} forearm goes through ${what}`, f);
    }
    line(low > -0.6 && (c.of === 'dying' || high < 0.9), `${name}: his feet are at the floor (lowest ${low.toFixed(2)}, highest of the lower one ${high.toFixed(2)})`);
    if (c.of !== 'dying') line(slip < 0.45, `${name}: a foot that is down stays (it slips ${slip.toFixed(2)} dots a picture at most)`);
    line(under > -1.6, `${name}: the mallet is not under the floor, but for the stone it breaks (its lowest ${under.toFixed(2)})`);
    line(!Object.keys(cut).length, `${name}: nothing of him goes through him${Object.entries(cut).map(([k, v]) => `; ${k} (pictures ${[...new Set(v)].join(', ')})`).join('')}`);
  }
}
/** THE BOOKWARDEN: do his feet stand; do his arms, his haft, its chain and the marble head go through nothing of him; how far that head stands from his own at the top of the slam. */
function wardenIn(): void {
  for (const [name, c] of Object.entries(WARDEN_CLIPS)) {
    if (name === 'doze' || name === 'wake' || name === 'fly') continue;
    let low = 1e9, high = -1e9, slip = 0, under = 1e9, was: { L?: V3; R?: V3 } = {};
    const cut: Record<string, string[]> = {}, speed = name === 'walk' ? (WB_PACE * (32 / Math.sqrt(2 / 3))) / c.fps : 0, hit = (w: string, f: number): void => { (cut[w] ??= []).push(`${f}`); };
    for (let f = 0; f < c.frames; f++) {
      const t = c.at(f), o = warden(c.of, t, 0), m = wardenMoment(c.of, t), s = m.s, k = flailAt(c.of, t, m), down = c.of === 'dying' && t > 0.7;
      let nearest = 1e9;
      for (const n of ['L', 'R'] as const) {
        const z = Math.min(...points(o, new RegExp(`^foot${n}$`)).map((p) => p[2])), heel = n === 'L' ? s.heelL : s.heelR;
        nearest = Math.min(nearest, z); low = Math.min(low, z);
        if (!down && heel[2] < 0.05 && was[n]) slip = Math.max(slip, len([heel[0] - was[n]![0] + speed, heel[1] - was[n]![1], 0]));
        was[n] = heel[2] < 0.05 ? heel : undefined;
      }
      if (!down) high = Math.max(high, nearest);
      under = Math.min(under, ...points(o, /^bust$/).map((p) => p[2]));
      const w = norm(sub(k.end, k.butt));
      for (const [part, what] of [[/^(coat|tabard)$/, 'his coat'], [/^head$/, 'his head'], [/^(leg|foot)/, 'a leg'], [/^(arm|fore)L/, 'his left arm'], [/^armR/, 'his right arm']] as const) {
        if (pierced(o, part, k.held ? add(k.butt, mul(w, 1.5)) : k.butt, k.end)) hit(`the haft goes through ${what}`, f);
        if (pierced(o, part, k.chain[0], k.chain[k.chain.length - 1])) hit(`the chain goes through ${what}`, f);
        for (const [i, a, b] of [[0, -4, 5], [1, -4.5, 4.5], [2, -6, 7]] as const) if (pierced(o, part, add(k.head, mul(k.F[i], a)), add(k.head, mul(k.F[i], b)))) { hit(`the marble head goes through ${what}`, f); break; }
      }
      if (!down) for (const [n, el, hand] of [['left', s.elbowL, s.handL], ['right', s.elbowR, s.handR]] as const) for (const [part, what] of [[/^(coat|tabard)$/, 'his coat'], [/^head$/, 'his head'], [/^leg/, 'a leg']] as const) if (pierced(o, part, el, add(hand, mul(norm(sub(hand, el)), -1)))) hit(`his ${n} forearm goes through ${what}`, f);
    }
    line(low > -0.6 && (c.of === 'dying' || high < 0.9), `${name}: his feet are at the floor (lowest ${low.toFixed(2)}, highest of the lower one ${high.toFixed(2)})`);
    if (c.of !== 'dying') line(slip < 0.45, `${name}: a foot that is down stays (it slips ${slip.toFixed(2)} dots a picture at most)`);
    line(under > -2, `${name}: the marble head is not under the floor, but for the stone it breaks (its lowest ${under.toFixed(2)})`);
    line(!Object.keys(cut).length, `${name}: nothing of him goes through him${Object.entries(cut).map(([k, v]) => `; ${k} (pictures ${[...new Set(v)].join(', ')})`).join('')}`);
  }
  for (const t of [0.5, 0.6, 0.7]) {
    const far = [0, 1, 2, 3].map((v) => {
      const o = warden('attack', t, v), S = SIDES[v], on = (p: V3): [number, number] => [(p[0] * S.f[0] + p[1] * S.l[0]) * 1.1547, (p[0] * S.f[1] + p[1] * S.l[1]) * 0.57735 - p[2]], a = points(o, /^bust$/).map(on), b = points(o, /^head$/).map(on);
      let d = 1e9;
      for (let i = 0; i < a.length; i += 5) for (let j = 0; j < b.length; j += 5) d = Math.min(d, Math.hypot(a[i][0] - b[j][0], a[i][1] - b[j][1]));
      return d;
    });
    line(Math.min(...far) >= 5, `the slam, held, ${t} s: the marble head stands clear of his own by ${far.map((d) => d.toFixed(0)).join(', ')} dots, side by side of the four`);
  }
}
/** THE CROSSBOWMAN: do his feet stand; do his bow (its stock, both arms of its prod, its stirrup), his forearms and his shield go through nothing; do his arms reach what they hold. */
function xbowIn(only?: string): void {
  for (const [name, c] of Object.entries(XBOW_CLIPS)) {
    if (name === 'doze' || name === 'wake' || name === 'fly' || (only && only !== name)) continue;
    let low = 1e9, high = -1e9, slip = 0, under = 1e9, reach = 0, was: { L?: V3; R?: V3 } = {};
    const cut: Record<string, string[]> = {}, speed = name === 'walk' ? (CB_PACE * (32 / Math.sqrt(2 / 3))) / c.fps : 0, hit = (w: string, f: number): void => { (cut[w] ??= []).push(`${f}`); };
    for (let f = 0; f < c.frames; f++) {
      const t = c.at(f), o = crossbowman(c.of, t, 0), { m, h } = xbowMoment(c.of, t), s = m.s, b = h.bow, down = c.of === 'dying';
      let nearest = 1e9;
      for (const n of ['L', 'R'] as const) {
        const z = Math.min(...points(o, new RegExp(`^foot${n}$`)).map((p) => p[2])), heel = n === 'L' ? s.heelL : s.heelR;
        nearest = Math.min(nearest, z); low = Math.min(low, z);
        if (!down && heel[2] < 0.05 && was[n]) slip = Math.max(slip, len([heel[0] - was[n]![0] + speed, heel[1] - was[n]![1], 0]));
        was[n] = heel[2] < 0.05 ? heel : undefined;
      }
      if (!down) { high = Math.max(high, nearest); reach = Math.max(reach, len(sub(s.handL, s.shoulderL)), len(sub(s.handR, s.shoulderR))); }
      under = Math.min(under, ...points(o, /^(bow|shield)$/).map((p) => p[2]));
      for (const [part, what] of [[/^shield$/, 'his shield'], [/^helm$/, 'his helm'], [/^head$/, 'his head'], [/^leg/, 'a leg'], [/^(jack|tabard)$/, 'his coat']] as const) {
        for (const [a, z, of] of [[b.butt, b.nose, 'the stock'], [b.prodC, b.tips[0], 'the prod'], [b.prodC, b.tips[1], 'the prod']] as const) if (pierced(o, part, a, z)) hit(`${of} goes through ${what}`, f);
        // (from the elbow's own bend to the wrist)
        if (!down) for (const [n, el, hand] of [['left', s.elbowL, s.handL], ['right', s.elbowR, s.handR]] as const) if (pierced(o, part, add(el, mul(norm(sub(hand, el)), 1)), add(hand, mul(norm(sub(hand, el)), -1.5)))) hit(`his ${n} forearm goes through ${what}`, f);
      }
      // (the shield's two edges and its middle, up and down)
      const p = paviseAtMove(c.of, t, s);
      for (const k of [-1, 0, 1]) for (const [part, what] of [[/^(head|helm)$/, 'his head'], [/^(leg|foot)/, 'a leg'], [/^(jack|tabard)$/, 'his coat']] as const) if (pierced(o, part, add(p.c, add(mul(p.across, k * (PAVISE.w - 1)), mul(p.up, -PAVISE.h + 1))), add(p.c, add(mul(p.across, k * (PAVISE.w - 1)), mul(p.up, PAVISE.h - 4))))) hit(`the shield goes through ${what}`, f);
    }
    line(low > -0.6 && (c.of === 'dying' || high < 0.9), `${name}: his feet are at the floor (lowest ${low.toFixed(2)}, highest of the lower one ${high.toFixed(2)})`);
    if (c.of !== 'dying') line(slip < 0.45, `${name}: a foot that is down stays (it slips ${slip.toFixed(2)} dots a picture at most)`);
    if (c.of !== 'dying') line(reach < CB_BODY.upperArm + CB_BODY.foreArm + 0.4, `${name}: his arms reach what they hold (${reach.toFixed(1)} dots at most, they are ${(CB_BODY.upperArm + CB_BODY.foreArm).toFixed(1)} long)`);
    line(under > -1.2, `${name}: bow and shield are not under the floor (their lowest ${under.toFixed(2)})`);
    line(!Object.keys(cut).length, `${name}: nothing goes through anything${Object.entries(cut).map(([k, v]) => `; ${k} (pictures ${[...new Set(v)].join(', ')})`).join('')}`);
  }
}
/** Whether something of him stands before a skull's sockets, seen along `eye`. */
function hidden(o: Figure, p: V3, f: V3, eye: V3, r: number): boolean {
  const a = add(add(p, mul(f, r * 1.05)), mul(eye, 0.6));
  return pierced(o, /./, a, add(a, mul(eye, 60))) > 0;
}
const [who, one] = process.argv.slice(2);
// (the golem's moves side by side, each by a process of its own)
if (who === 'golem' && !one) await Promise.all(Object.keys(GOLEM_CLIPS).filter((n) => !GOLEM_CLIPS[n].sides).map((n) => new Promise<void>((ok) => {
  let said = '';
  const p = spawn(process.execPath, ['--import', 'tsx', process.argv[1], 'golem', n]);
  p.stdout.on('data', (d) => { said += d; });
  p.stderr.on('data', (d) => { said += d; });
  p.on('exit', (e) => { const w = /PICKED MEASURE: (\d+) wrong/.exec(said); wrong += e || !w ? 1 : Number(w[1]); console.log(said.replace(/PICKED MEASURE.*\n/, '').trimEnd()); ok(); });
})));
else if (who === 'golem') golem(one);
else if (who === 'firepot') firepotIn();
else if (who === 'minifm') mini();
else if (who === 'orderly') orderlyIn();
else if (who === 'bookwarden') wardenIn();
else if (who === 'xbow') xbowIn(one);
else champion();
console.log(`PICKED MEASURE: ${wrong} wrong`);
