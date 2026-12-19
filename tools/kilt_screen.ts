// THE MENDED HIDE ON THE PICTURE (the dispatcher's look at 0db5fea1: an end tongue standing apart beside his hip or leg, background
// between it and him). Each frame of each side painted twice, with the hide's tongues and without; the tongues' own pixels are those
// only the first has. A row of a tongue is APART where, in that row, it has background on both sides of it and his body (the second
// picture) only on one side or none: it stands outside his outline, beside him, not on him. A frame is flagged where some tongue is
// apart over MIN rows or more. A finder of frames: the eye decides.
import fs from 'node:fs';
import { brPainted } from '../src/art/brute2_art';
import { BR_CLIPS, CH_CLIPS, GD_CLIPS } from '../src/art/brute2_moves';
import { KILT_MEND, KILT_PROBE } from '../src/art/brute2_sculpt';

const WHO = { guard: GD_CLIPS, brute: BR_CLIPS, chief: CH_CLIPS } as const;
const MIN = Number(process.env.MIN ?? 2);
const onlyWho = process.env.WHO?.split(',');
const onlyList = process.env.ONLY?.split(',');
const out: string[] = [];
const sum: Record<string, number> = {};
for (const [who, clips] of Object.entries(WHO)) {
  if (onlyWho && !onlyWho.includes(who)) continue;
  KILT_MEND.on = who !== 'guard';
  const W = who === 'guard' ? 'guard' : who === 'chief';
  let flagged = 0;
  let unmeasured = 0;
  for (const [name, c] of Object.entries(clips)) {
    if (onlyList && !onlyList.includes(name)) continue;
    const n = c.loop ? Math.round(c.long * c.fps) : Math.floor(c.long * c.fps + 1e-6) + 1;
    for (let i = 0; i < n; i++) for (let v = 0; v < 4; v++) {
      const A = brPainted(name, i, v, W as never).px;
      KILT_PROBE.on = true;
      let B;
      try {
        B = brPainted(name, i, v, W as never).px;
      } finally {
        KILT_PROBE.on = false;
      }
      const a = (x: number, y: number): boolean => x >= 0 && x < A.w && A.d[(y * A.w + x) * 4 + 3] > 0;
      const b = (x: number, y: number): boolean => x >= 0 && x < B.w && B.d[(y * B.w + x) * 4 + 3] > 0;
      // (toppled, he lies a little otherwise with the hide and without, so the two do not lie over each other: not measured here,
      // looked at by eye)
      let onlyB = 0;
      for (let k = 3; k < B.d.length; k += 4) if (B.d[k] && !A.d[k]) onlyB++;
      if (onlyB > 150) { unmeasured++; continue; }
      let rows = 0;
      let at = '';
      for (let y = 0; y < A.h; y++) {
        let x = 0;
        while (x < A.w) {
          if (!(a(x, y) && !b(x, y))) { x++; continue; }
          let e = x;
          while (e < A.w && a(e, y) && !b(e, y)) e++;
          // (a run of tongue only, from x to e-1, with A's own outline counted in it; background beside it on both sides?)
          const bgL = !a(x - 1, y), bgR = !a(e, y);
          let bodyL = false, bodyR = false;
          for (let s = x - 1; s >= 0; s--) if (b(s, y)) { bodyL = true; break; }
          for (let s = e; s < A.w; s++) if (b(s, y)) { bodyR = true; break; }
          if (bgL && bgR && e - x >= 2 && !(bodyL && bodyR)) { rows++; if (!at) at = `${x},${y}`; }
          x = e;
        }
      }
      if (rows >= MIN) { flagged++; out.push(`${who} ${name} ${i + 1} side ${v}: ${rows} rows apart (first at ${at})`); }
    }
  }
  sum[who] = flagged;
  out.push(`== ${who}: frame-sides with a tongue apart ${flagged}; not measured (toppled, by eye) ${unmeasured}`);
}
fs.writeFileSync(process.argv[2] ?? '/dev/stdout', out.join('\n') + '\n');
console.log(`KILT SCREEN: ${Object.entries(sum).map(([k, v]) => `${k} ${v}`).join(', ')}`);
