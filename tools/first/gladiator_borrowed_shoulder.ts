// HIS SHOULDER BEFORE HIS FACE, MEASURED ON THE PICTURE (the owner, 1 January 2027: “I mean the first frame of that video the shoulder is too far in his face”). His helm and his shoulders are laid on each of his eight sides,
// a dot a dot, nearest in front, and it is counted: FACE: dots of the helmet's opening (what is dark in it, the bars, the nose bar, the eyes) a shoulder's ball stands before (may be 0; from behind, where less than six dots of it are seen at the edge, it is not counted); JAW: how many dots up from the jaw's lowest, in
// any column, it stands before cheek or chin (two dots side by side at least; may be 2, or what it is in his live stand from that side); TOP: how many dots over the jaw's lowest the ball's top is where it is seen right before his face, hiding it or not
// (from the five sides that see his face, on the side of the head he looks to, within 14 dots of its middle, the shoulder itself further forward than his head by 2; may be as high as the ball is in his live stand from that side, hidden there or not). The ball: `delt`, and on the right the bronze guard with its collar over it.
//   npx tsx tools/first/gladiator_borrowed_shoulder.ts [list or part of a name ...] [live] [worst=10] [each] [angles]      (none: every borrowed list; live: of his own; each: a line a list; angles: the chest's turn, its most, by picture)
import { GfLoose, paintGladiator } from '../../src/art/first/gladiator';
import type { Loose } from '../../src/art/first/gladiator';
import { GF_SIDES } from '../../src/art/first/gladiator_bones';
import type { GfPosed, GfSide } from '../../src/art/first/gladiator_bones';
import { gfPosed } from '../../src/art/first/gladiator_bones';
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { GF_RUN, GF_STAND } from '../../src/art/first/gladiator_gait';
import { poseAt } from '../../src/art/first/gladiator_keys';
import type { Move } from '../../src/art/first/gladiator_keys';
import { MOVES } from '../../src/art/first/gladiator_moves';
import { camera } from '../../src/art/first/gladiator_paint';
import type { Form } from '../../src/art/first/gladiator_paint';
import { dot } from '../../src/art/skeleton';
import { BORROWED } from './gladiator_borrowed_him';
export const SIDES = ['front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward'] as readonly GfSide[];
const W = 44, H = 52, FACE = /^(night|bars|nose|eye[LR])$/, JAW = /^(cheek[LR]|chin)$/, HELM = /^(night|bars|nose|eye[LR]|cheek[LR]|chin|brow|bowl|nape)$/, BALL = { L: /^deltL$/, R: /^(deltR|guard|guardlame|guardlip|collar)$/ } as const, CAMS = Object.fromEntries(SIDES.map((s) => [s, camera(GF_SIDES[s], 0, 0, W, H)]));
/** The parts of `f` that `want` names, a dot a dot round `c`: what is nearest and how near. */
function lay(f: Form, side: GfSide, c: readonly number[], want: RegExp): { z: Float32Array; part: Int16Array } {
  const cam = CAMS[side], [cx, cy] = cam.at(c as never), z = new Float32Array(W * H).fill(-1e9), part = new Int16Array(W * H).fill(-1), on = f.names.map((n) => want.test(n)), P = f.P, ox = W / 2 - Math.round(cx), oy = H / 2 - Math.round(cy);
  for (let t = 0; t < f.part.length; t++) {
    if (!on[f.part[t]]) continue;
    const v = [0, 1, 2].map((i) => [P[t * 9 + i * 3], P[t * 9 + i * 3 + 1], P[t * 9 + i * 3 + 2]] as never), [A, B, C] = v.map((p) => cam.at(p)), n = v.map((p) => cam.near(p)), den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-6) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) + oy - 0.5)); y <= Math.min(H - 1, Math.floor(Math.max(A[1], B[1], C[1]) + oy - 0.5)); y++) for (let x = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) + ox - 0.5)); x <= Math.min(W - 1, Math.floor(Math.max(A[0], B[0], C[0]) + ox - 0.5)); x++) {
      const px = x + 0.5 - ox, py = y + 0.5 - oy, u = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / den, w = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / den; if (u < -1e-6 || w < -1e-6 || u + w > 1 + 1e-6) continue;
      const d = n[0] * u + n[1] * w + n[2] * (1 - u - w), i = y * W + x; if (d > z[i]) { z[i] = d; part[i] = f.part[t]; }
    }
  }
  return { z, part };
}
let HANGS: Loose | undefined;
export interface Seen { side: GfSide; /** as which side he is seen from there, if he is turned on the spot */ as: GfSide; S: 'L' | 'R'; face: number; open: number; jaw: number; top: number }
export function seen(p: GfPosed, all = false): Seen[] {
  const f = paintGladiator(p, 'front', { canvas: { w: 2, h: 2, ax: 0, ay: 0 }, no: ['swords', 'shield', 'arena'], loose: (HANGS ??= new GfLoose(p).now()) }).form, out: Seen[] = [], az = Math.atan2(p.s.face[0][1], p.s.face[0][0]) * 57.2958, asOf = (o: GfSide): GfSide => SIDES.reduce((a, b) => { const d = (x: GfSide): number => Math.abs(((GF_SIDES[o] + az - GF_SIDES[x] + 900) % 360) - 180); return d(b) < d(a) - 1e-6 ? b : a; });
  for (const side of SIDES) {
    const h = lay(f, side, p.s.head, HELM), N = f.names, low = Array.from({ length: W }, (_, x) => { for (let y = H - 1; y >= 0; y--) { const q = h.part[y * W + x]; if (q >= 0 && JAW.test(N[q])) return y; } return -1; }); const low1 = Math.max(...low), cam = CAMS[side], look = dot(p.s.face[0], cam.right), ahead = (x: number): boolean => { const d = x + 0.5 - W / 2; return dot(p.s.face[0], cam.eye) > -0.1 && (Math.abs(look) > 0.3 ? d * Math.sign(look) > 0 && Math.abs(d) < 14 : Math.abs(d) < 6); }; let open = 0; for (const q of h.part) if (q >= 0 && FACE.test(N[q])) open++;
    for (const S of ['L', 'R'] as const) { const b = lay(f, side, p.s.head, BALL[S]); const rows = new Uint8Array(H), fore = all || dot([0, 1, 2].map((i) => (S === 'L' ? p.s.shoulderL : p.s.shoulderR)[i] - p.s.head[i]) as never, p.s.face[0]) > 2; let face = 0, jaw = 0, top = 0; const jaws = new Uint8Array(H); for (let i = 0; i < W * H; i++) { const q = h.part[i]; if (fore && low1 >= 0 && b.part[i] >= 0 && (all || (b.z[i] > h.z[i] && ahead(i % W)))) rows[Math.floor(i / W)]++; if (q < 0 || b.z[i] <= h.z[i]) continue; if (FACE.test(N[q])) face++; else if (JAW.test(N[q])) jaws[low[i % W] - Math.floor(i / W) + 1]++; } for (let y = 0; y < H; y++) if (jaws[y] > 1) jaw = y; const y = rows.findIndex((v) => v > 2); if (y >= 0) top = Math.max(0, low1 - y + 1); if (open < 6) face = 0; out.push({ side, as: asOf(side), S, face, open, jaw, top }); }
  }
  return out;
}
export const chestTurn = (p: GfPosed): number => { const a = (v: readonly number[]): number => Math.atan2(v[1], v[0]) * 57.2958; return ((a(p.s.upper[0]) - a(p.s.face[0]) + 540) % 360) - 180; };
/** What his live stand, which has the owner's yes, has from each side. */
let HOME: Seen[] | null = null; export const home = (): Seen[] => (HOME ??= Array.from({ length: 12 }, (_, i) => seen(gfPosed(GF_STAND.at(i * 8)), true)).reduce((a, b) => a.map((v, i) => ({ ...v, face: Math.max(v.face, b[i].face), jaw: Math.max(v.jaw, b[i].jaw), top: Math.max(v.top, b[i].top) }))));
/** How much too much: dots of the face beyond the live stand's, and dots of jaw beyond two or the live stand's, and of height before the face beyond four or the live stand's. */
export const over = (v: readonly Seen[]): { face: number; jaw: number; top: number; at: Seen }[] => v.map((s) => { const h = home().find((o) => o.S === s.S && o.side === s.as) as Seen; return { face: Math.max(0, s.face - h.face), jaw: Math.max(0, s.jaw - Math.max(2, h.jaw)), top: Math.max(0, s.top - Math.max(4, h.top)), at: s }; });
/** All of it in one number. */
export const sum = (o: { face: number; jaw: number; top: number }): number => o.face + o.jaw + o.top;
if (process.argv[1]?.endsWith('gladiator_borrowed_shoulder.ts')) {
  const args = process.argv.slice(2), live = args.includes('live'), n = Number(args.find((a) => a.startsWith('worst='))?.slice(6) ?? 10), names = args.filter((a) => !/^(live|each|angles)$|=/.test(a)), ALL: Record<string, Move> = live ? { ...MOVES, ...CROWD, stand: { keys: [], rest: GF_STAND.at(0) as never, n: 96, loop: true, bones: (f) => GF_STAND.at(f) as never }, run: { keys: [], rest: GF_RUN.at(0) as never, n: GF_RUN.n, loop: true, bones: (f) => GF_RUN.at(f) as never } } : BORROWED;
  console.log(`the live stand: ${home().filter((s) => s.face || s.jaw || s.top).map((s) => `${s.S} ${s.side} face ${s.face}, jaw ${s.jaw}, top ${s.top}`).join('; ') || 'nothing'}`);
  const rows: { list: string; f: number; turn: number; face: number; jaw: number; top: number; at: Seen }[] = [];
  for (const [k, m] of Object.entries(ALL)) {
    if (!live && k.startsWith('two_') && !names.includes(k)) continue; // (with two swords the bones are the same)
    if (names.length && !names.includes(k) && !names.some((a) => a.endsWith('*') && k.includes(a.slice(0, -1)))) continue;
    let bad = 0, most = [0, 0], turns: number[] = []; const F: number[] = [];
    for (let f = 0; f <= (m.loop ? m.n - 1 : m.n); f++) { const p = poseAt(m, f), o = over(seen(p)), t = chestTurn(p); turns.push(Math.round(t)); if (Math.abs(t) > Math.abs(most[0])) most = [t, f]; if (o.some((v) => sum(v))) { bad++; F.push(f); } const w = o.reduce((a, b) => (sum(b) > sum(a) ? b : a)); rows.push({ list: k, f, turn: t, ...w }); }
    if (args.includes('each')) console.log(`${k}: ${bad} of ${m.loop ? m.n : m.n + 1} pictures over${bad ? ` (${F.reduce<string[]>((a, v, i) => { if (i && F[i - 1] === v - 1) a[a.length - 1] = `${a[a.length - 1].split('-')[0]}-${v}`; else a.push(`${v}`); return a; }, []).join(' ')})` : ''}; the chest at most ${Math.round(most[0])} aside (${most[1]})${args.includes('angles') ? `\n  ${turns.join(' ')}` : ''}`);
  }
  rows.sort((a, b) => sum(b) - sum(a));
  for (const r of rows.slice(0, n)) console.log(`  ${`${r.list} ${r.f}`.padEnd(22)} ${r.at.S === 'L' ? 'left ' : 'right'} shoulder from ${r.at.side.padEnd(6)}: face ${String(r.at.face).padStart(3)} of ${r.at.open} dots, jaw ${r.at.jaw} up, top ${r.at.top} up; ${sum(r) ? `OVER by ${r.face}, ${r.jaw}, ${r.top}` : 'fits'}; chest ${Math.round(r.turn)} aside`);
  console.log(`${rows.filter((r) => sum(r)).length} of ${rows.length} pictures over`);
}
