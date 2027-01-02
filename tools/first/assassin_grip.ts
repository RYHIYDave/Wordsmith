// HOW EACH DAGGER LIES IN HIS HAND, picture by picture: its angle to the forearm, degrees: 0 it lies back along the arm (at rest, blade down), 90 straight across, 180 straight ahead of the fist; and how far it
// turned since the picture before. No blade may change sides from one picture to the next: most in one picture `MOST`.       npx tsx tools/first/assassin_grip.ts [move ...]
//   (on from one stab to the next too: the last picture of one that another comes out of)
import { MOVES, posed } from '../../src/art/first/assassin_moves';
import { WAYS } from '../../src/art/first/assassin_ways';
import { AF_BODY } from '../../src/art/first/assassin_bones';
import { dot, heading, norm, solve, sub } from '../../src/art/skeleton';
import type { Posed, Skeleton } from '../../src/art/skeleton';
const MOST = 50, only = process.argv.slice(2);
const angles = (s: Skeleton, q: Posed): [number, number] => [[s.handR, s.elbowR, q.wAz, q.wEl], [s.handL, s.elbowL, q.pAz, q.pEl]].map(([h, e, a, l]) => Math.round((Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(e as never, h as never)), heading(a as number, l as number))))) * 180) / Math.PI)) as [number, number];
let wrong = 0;
const tell = (name: string, all: [number, number][], loop = false): void => {
  for (const k of [0, 1] as const) {
    const A = all.map((a) => a[k]), jumps = A.flatMap((v, i) => { const was = i ? A[i - 1] : loop ? A[A.length - 1] : v; return Math.abs(v - was) > MOST ? [`${i}:${was}>${v}`] : []; });
    wrong += jumps.length;
    console.log(`${name.padEnd(11)}${k ? 'left ' : 'right'} ${A.join(' ')}${jumps.length ? `   TOO FAR IN ONE PICTURE ${jumps.join(' ')}` : ''}`);
  }
};
for (const m of Object.values(MOVES)) if (!only.length || only.includes(m.name)) tell(m.name, Array.from({ length: m.frames }, (_, i) => { const p = posed(m, i / m.fps); return angles(p.s, p.q); }), m.loop);
if (!only.length) for (const w of WAYS) if (!w.town) tell(w.name, Array.from({ length: w.frames }, (_, i) => { const q = w.pose(i / w.fps) as Posed; return angles(solve(AF_BODY, q), q); }), w.loop && w.name !== "run_out");
console.log(wrong ? `${wrong} WRONG` : 'every blade turns in the hand, none jumps');
