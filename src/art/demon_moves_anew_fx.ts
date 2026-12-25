// WHAT THE DEMON'S CLAWS LEAVE IN THE AIR (art/demon_moves_anew.ts), one tone of eight a dot, as the attacks' own fire (art/attacks-anew-2 KIT.md): THE SHEET EACH TALON ITSELF
// SWEEPS, made from where its tip was: it begins where the talon began, runs the way it ran, lies before or behind him where the talon did, and tears from its tail. In the game the
// attack kit lays it from the same path (tools/demon_moves_bake.ts writes it out); here it is painted for the pages.
import { SEEN } from './skin';
import { norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Drawn } from '../dev/sculpt';
import type { DemonMoveAnew } from './demon_moves_anew';

export type Tips = (m: DemonMoveAnew, t: number) => { L: V3[]; R: V3[]; hands: { L: V3; R: V3 } };
const hash = (x: number, y: number, s: number): number => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x: number, y: number, s: number): number => {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(X, Y, s) * (1 - a) + hash(X + 1, Y, s) * a) * (1 - b) + (hash(X, Y + 1, s) * (1 - a) + hash(X + 1, Y + 1, s) * a) * b;
};
/**
 * The sheets at picture `f`, of the claws `which`, from picture `from` on; `wide` how broad one is, `tear` how torn (0 to 1). Laid on the picture of him `d` (its own size): 0 none, 1 white hot to 6 dark.
 */
export function talonSheets(m: DemonMoveAnew, d: Drawn, f: number, turn: number, tips: Tips, o: { which: readonly ('L' | 'R')[]; from: number; to?: number; wide: number; tear: number; room?: number }): { tone: Uint8Array; w: number; h: number; dx: number; dy: number } {
  const room = o.room ?? 90, w = d.px.w + room * 2, h = d.px.h + room * 2, tone = new Uint8Array(w * h), near = new Float32Array(w * h).fill(-1e9);
  const A = (turn * Math.PI) / 180, spin = (p: V3): V3 => [p[0] * Math.cos(A) - p[1] * Math.sin(A), p[0] * Math.sin(A) + p[1] * Math.cos(A), p[2]];
  const end = Math.min(f, o.to ?? f), N = Math.max(8, Math.round((end - o.from) * 26));
  const path = Array.from({ length: N + 1 }, (_, i) => tips(m, (o.from + ((end - o.from) * i) / N) / m.fps));
  for (const side of o.which) for (let c = 0; c < 4; c++) for (let i = 0; i < N; i++) {
    const p0 = path[i][side][c], p1 = path[i + 1][side][c];
    if (!p0 || !p1) continue;
    const h0 = path[i].hands[side], h1 = path[i + 1].hands[side], u = (i + 0.5) / N;
    // (thin at its tail, broadest a little behind the talon)
    const W = o.wide * Math.pow(Math.sin(Math.PI * Math.min(0.94, 0.06 + u * 0.86)), 0.8) * (0.8 + 0.2 * (c % 2 ? 1 : 0.6));
    const in0 = norm(sub(h0, p0)), in1 = norm(sub(h1, p1));
    const S0 = d.st.at(spin(p0)), S1 = d.st.at(spin(p1)), far = Math.hypot(S1[0] - S0[0], S1[1] - S0[1]);
    const na = Math.max(2, Math.ceil(far * 1.4)), nv = Math.max(2, Math.ceil(W * SEEN * 1.5));
    for (let a = 0; a < na; a++) for (let v = 0; v <= nv; v++) {
      const k = a / na, q = v / nv, U = (i + k) / N;
      const e: V3 = [p0[0] + (p1[0] - p0[0]) * k + (in0[0] + (in1[0] - in0[0]) * k) * W * q, p0[1] + (p1[1] - p0[1]) * k + (in0[1] + (in1[1] - in0[1]) * k) * W * q, p0[2] + (p1[2] - p0[2]) * k + (in0[2] + (in1[2] - in0[2]) * k) * W * q];
      const s = d.st.at(spin(e)), z = d.st.near(spin(e)), x = Math.floor(s[0]) + room, y = Math.floor(s[1]) + room;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      // (torn along its way: long slits, more of them toward its tail and its inner side)
      const n = noise(U * 30 + c * 9, q * 3.2 + c * 5, 3) * 0.6 + noise(U * 74, q * 7 + c * 3, 8) * 0.4, whole = 1.12 - o.tear * (1 - U) * 1.15 - q * 0.42;
      if (n > whole) continue;
      const kk = y * w + x, bx = x - room, by = y - room;
      if (z < near[kk]) continue;
      if (bx >= 0 && by >= 0 && bx < d.px.w && by < d.px.h && d.z[by * d.px.w + bx] > z + 2) continue;
      const heat = U * 0.95 + (1 - q) * 0.5 - (n - 0.5) * 0.5 - 0.12;
      near[kk] = z;
      tone[kk] = heat > 1.12 ? 1 : heat > 0.94 ? 2 : heat > 0.72 ? 3 : heat > 0.5 ? 4 : heat > 0.3 ? 5 : 6;
    }
  }
  return { tone, w, h, dx: -room, dy: -room };
}
