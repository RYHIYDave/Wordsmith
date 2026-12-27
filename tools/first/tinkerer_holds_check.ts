// THE THREE HOLDS, MEASURED: does the wrench go through her anywhere, are both hands where they should be, is it off the floor, do the loops close?
//   node --import tsx tools/first/tinkerer_holds_check.ts [A,B,C] [quiet: only what is wrong]
import { solve } from '../../src/art/skeleton';
import type { Bones, Posed } from '../../src/art/skeleton';
import { TF_BODY as B, TF_PACK, TF_WRENCH as W, onPack } from '../../src/art/first/tinkerer_bones';
import { HOLDS, holdRun, holdStand } from '../../src/art/first/tinkerer_holds';
import type { Hold } from '../../src/art/first/tinkerer_holds';
import { add, at3, cross, len, lerp3, mul, norm, sub } from '../../src/art/first/tinkerer_paint';
import type { V3 } from '../../src/art/first/tinkerer_paint';
import { pipeWay } from '../../src/art/first/tinkerer';
/** How near two sticks come to each other. */
const near = (a: V3, b: V3, c: V3, d: V3): number => { let m = 1e9; for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) m = Math.min(m, len(sub(lerp3(a, b, i / 14), lerp3(c, d, j / 14)))); return m; };
export function clears(q: Bones, slide: number, tail: readonly (readonly V3[])[] = []): Record<string, number> {
  const s = solve(B, q as Posed), p = s.point, ac = s.across, e = (x: number, y: number): V3 => at3(at3(s.handR, p, x - slide), ac, y), out: Record<string, number> = {};
  // (the wrench: its shaft behind the fist, before it; the head's two edges; [from, to, half as thick])
  const wrench: [string, V3, V3, number][] = [['ring', e(W.butt - 3.7, 0), e(slide - 4, 0), 2.6], ['shaft', e(slide + 4, 0), e(W.neck, 0), 2.6], ['head', e(W.neck + 5, 6.4), e(W.jaws, 5.4), 2], ['head', e(W.neck + 5, -6.4), e(W.jaws, -5.4), 2], ['head', e(W.neck, 0), e(W.jaws - 8, 0), 2]];
  const u = s.upper, hub = onPack(s, TF_PACK.hub), pw = pipeWay(s), her: [string, V3, V3, number][] = [
    ['thigh R', s.hipR, s.kneeR, 4.6], ['shin R', s.kneeR, s.ankleR, 4], ['foot R', add(s.heelR, [0, 0, 2]), add(s.toeR, [0, 0, 2]), 3.2], ['thigh L', s.hipL, s.kneeL, 4.6], ['shin L', s.kneeL, s.ankleL, 4], ['foot L', add(s.heelL, [0, 0, 2]), add(s.toeL, [0, 0, 2]), 3.2],
    ['hips', s.pelvis, s.waist, 5.4], ['chest', at3(s.neck, u[2], -9), at3(s.neck, u[2], -4), 5.2], ['shoulder R', s.shoulderR, s.shoulderR, 3.3], ['shoulder L', s.shoulderL, s.shoulderL, 3.3], ['upper arm L', s.shoulderL, s.elbowL, 3.3], ['forearm L', s.elbowL, s.handL, 3], ['neck', s.neck, s.skull, 2], ['head', s.head, s.head, 6.2],
    ['boiler', at3(onPack(s, TF_PACK.c), u[2], -5), at3(onPack(s, TF_PACK.c), u[2], 5), 6], ['hub', hub, hub, 2.5]];
  // (the wheel as it is drawn: twenty degrees askew, its front edge out from her)
  const D = Math.PI / 180, ax = norm(at3(mul(u[1], Math.cos(20 * D)), u[0], -Math.sin(20 * D))), ex = cross(u[2], ax), rim = (k: number): V3 => at3(at3(hub, ex, -Math.cos(k) * TF_PACK.wheel * 0.9), u[2], Math.sin(k) * TF_PACK.wheel * 0.9), wheel: [string, V3, V3, number][] = Array.from({ length: 24 }, (_, i) => ['wheel', rim((i * Math.PI) / 12), rim(((i + 1) * Math.PI) / 12), 1.4]);
  her.push(...wheel);
  for (let i = 0; i + 1 < pw.length; i++) her.push(['pipe', pw[i], pw[i + 1], 2.2]);
  for (const t of tail) for (let i = 1; i < t.length; i++) her.push(['tail', t[i - 1], t[i], 1.6]);
  for (const [wn, a, b, r] of wrench) for (const [hn, c, d, t] of her) { const g = near(a, b, c, d) - r - t, k = `${wn} / ${hn}`; out[k] = Math.min(out[k] ?? 1e9, g); }
  out['upper arm R / chest'] = near(s.shoulderR, s.elbowR, s.pelvis, at3(s.neck, u[2], -4)) - 5 - 2.4; out['hand L / chest'] = near(s.handL, s.handL, s.pelvis, s.neck) - 7;
  // (her arms: each piece against her trunk, her engine and the other arm; the fist against the hip it lies on)
  for (const [S, sh, el, ha] of [['L', s.shoulderL, s.elbowL, s.handL], ['R', s.shoulderR, s.elbowR, s.handR]] as [string, V3, V3, V3][]) {
    const wr = lerp3(el, ha, 0.78), arm: [string, V3, V3, number][] = [['upper arm', lerp3(sh, el, 0.35), el, 2.4], ['forearm', el, wr, 2.1], ['fist', ha, ha, 2.9]];
    for (const [n, a, b, r] of arm) for (const [hn, c, d, t] of her) { if (!/^(hips|chest|head|neck|boiler|hub|wheel|pipe|thigh)/.test(hn) || (n === 'upper arm' && hn === 'chest')) continue; const g = near(a, b, c, d) - r - t, k = `${n} ${S} on ${hn}`; out[k] = Math.min(out[k] ?? 1e9, g); }
  }
  out['lowest'] = Math.min(e(W.jaws, 5)[2], e(W.jaws, -5)[2], e(W.neck + 7, 8)[2], e(W.neck + 7, -8)[2], e(W.butt - 3.7, 0)[2]) - 1.6;
  const wantR: V3 = q.rhIn === 2 ? [q.rhx, q.rhy, q.rhz] : at3(s.shoulderR, s.chest[0], q.rhx, s.chest[1], q.rhy, s.chest[2], q.rhz), wantL: V3 = q.lhIn === 2 ? [q.lhx, q.lhy, q.lhz] : at3(s.shoulderL, s.chest[0], q.lhx, s.chest[1], q.lhy, s.chest[2], q.lhz);
  out['right hand off'] = len(sub(s.handR, wantR)); out['left hand off'] = len(sub(s.handL, wantL));
  const fa = sub(s.handR, s.elbowR); out['wrist (degrees between shaft and forearm)'] = (Math.acos(Math.min(1, Math.abs((fa[0] * p[0] + fa[1] * p[1] + fa[2] * p[2]) / len(fa)))) * 180) / Math.PI;
  out['feet under the floor'] = Math.min(s.heelL[2], s.toeL[2], s.heelR[2], s.toeR[2]); void mul;
  return out;
}
if (process.argv[1]?.endsWith('tinkerer_holds_check.ts')) for (const n of (process.argv[2] ?? 'A,B,C').split(',')) for (const mv of ['stand', 'run'] as const) {
  const h: Hold = HOLDS[n as keyof typeof HOLDS], beats = (mv === 'stand' ? holdStand : holdRun)(h, 24), w: Record<string, number> = {};
  let last = 0, most = 0, lie0 = 1e9, lie1 = -1e9, eng = 1e9;
  beats.forEach((b, i) => { const c = clears(h[mv](i / 24), h.slide, b.mane.filter((l) => l.sheaf > 2).map((l) => l.p)); lie0 = Math.min(lie0, c['shaft / shoulder R']); lie1 = Math.max(lie1, c['shaft / shoulder R']); for (const [k, v] of Object.entries(c)) if (/ \/ (boiler|hub|wheel|pipe)$/.test(k)) eng = Math.min(eng, v);
    for (const [k, v] of Object.entries(c)) w[k] = / off$/.test(k) ? Math.max(w[k] ?? 0, v) : Math.min(w[k] ?? 1e9, v);
    const tips = (a: typeof b): V3[] => a.mane.map((l) => l.p[l.p.length - 1]), t0 = tips(beats[(i + 23) % 24]), step = Math.max(...tips(b).map((p, j) => len(sub(p, t0[j])))); if (i === 0) last = step; else most = Math.max(most, step); });
  console.log(`${n} ${mv}: ${Object.entries(w).filter(([k, v]) => (/off$/.test(k) ? v > 0.3 : /^(lowest|wrist|feet)/.test(k) || v < 0.6)).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}; shaft off the right shoulder ${lie0.toFixed(1)} to ${lie1.toFixed(1)}, engine ${eng.toFixed(1)}; hair, last step to first ${last.toFixed(2)}, largest other ${most.toFixed(2)}`);
}
