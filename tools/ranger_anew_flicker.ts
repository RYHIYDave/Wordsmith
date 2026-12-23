// THE RANGER PAINTED ANEW: DOES A TONE STAND STILL? Every list of his in the fight, a side at a time, frame after frame, today's painter
// and the new one, by two measures:
//   BLINKS: a dot of him that is one brightness, another for a single frame (40 of 255 or more away), then the first again (within 8):
//           how many in ten thousand of his dots a frame. Both painters.
//   JUMPS (the new one only): a part of him (a boot, the cap, a sleeve: 12 dots or more) whose middle has moved less than half a dot
//           between two frames and whose mean brightness has changed by more than 20 of 255 (about two thirds of a tone).
//   node --import tsx tools/ranger_anew_flicker.ts <side> [<side> ...]
import { RANGER_ANEW } from '../src/art/ranger_anew';
import type { Drawn7 } from '../src/art/anew_solid';
import { paintRuMove } from '../src/art/ranger_up_art';
import type { RuSide } from '../src/art/ranger_up';
import { RU_MOVES } from '../src/art/ranger_up_moves';

declare const process: { argv: string[] };
const LISTS: [string, number, number][] = [['rstand', 0, 2.4], ['rtown', 0, 2.4], ['rrun', 0, 25 / 60], ['shot', 0, 26 / 30], ['volley', 0, 32 / 30], ['roll', 0, 0.68], ['rreel', 0, 7 / 30], ['rlurch', 0, 7 / 30], ['rfall', 0, 46 / 30]];
for (const side of process.argv.slice(2) as RuSide[]) for (const [m, from, to] of LISTS) {
  const fps = m === 'rrun' ? 60 : 30, n = Math.round((to - from) * fps);
  const said: string[] = [];
  for (const on of [false, true]) {
    RANGER_ANEW.on = on;
    const L: Float32Array[] = [], D: Drawn7[] = [];
    for (let i = 0; i < n; i++) {
      const f = paintRuMove(RU_MOVES[m], from + i / fps, side), d = f.px.d, l = new Float32Array(d.length / 4);
      for (let k = 0; k < l.length; k++) l[k] = d[k * 4 + 3] > 200 ? 0.299 * d[k * 4] + 0.587 * d[k * 4 + 1] + 0.114 * d[k * 4 + 2] : -1;
      L.push(l);
      if (on) D.push(f.drawn as unknown as Drawn7);
    }
    let blinks = 0, dots = 0;
    for (let i = 1; i + 1 < n; i++) for (let k = 0; k < L[i].length; k++) {
      if (L[i][k] < 0 || L[i - 1][k] < 0 || L[i + 1][k] < 0) continue;
      dots++;
      if (Math.abs(L[i - 1][k] - L[i + 1][k]) < 8 && Math.abs(L[i][k] - L[i - 1][k]) > 40) blinks++;
    }
    said.push(((blinks / Math.max(1, dots)) * 1e4).toFixed(0));
    if (!on) continue;
    let jumps = 0, worst = 0, at = '';
    const sum = (d: Drawn7, l: Float32Array): Map<number, number[]> => {
      const o = new Map<number, number[]>();
      for (let k = 0; k < d.piece.length; k++) if (d.stuff[k] >= 0 && d.stuff[k] < 1000) {
        const s = o.get(d.piece[k]) ?? [0, 0, 0, 0];
        s[0]++; s[1] += k % 176; s[2] += Math.floor(k / 176); s[3] += l[k];
        o.set(d.piece[k], s);
      }
      return o;
    };
    let was = sum(D[0], L[0]);
    for (let i = 1; i < n; i++) {
      const now = sum(D[i], L[i]);
      for (const [g, b] of now) {
        const a = was.get(g);
        if (!a || a[0] < 12 || b[0] < 12 || Math.hypot(a[1] / a[0] - b[1] / b[0], a[2] / a[0] - b[2] / b[0]) > 0.5) continue;
        const j = Math.abs(a[3] / a[0] - b[3] / b[0]);
        if (j > 20) jumps++;
        if (j > worst) { worst = j; at = `part ${D[i].names[g]} frame ${i}`; }
      }
      was = now;
    }
    said.push(`${jumps} jumps, the most ${worst.toFixed(0)} of 255 (${at})`);
  }
  console.log(`${side} ${m}: blinks today ${said[0]}, new ${said[1]}; ${said[2]}`);
}
