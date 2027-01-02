// WHERE HIS SHOULDERS ARE: each one's place in his chest's own space (its socket), how far before and beside his head as he looks, and how high the top of its painted ball stands over his chin, in lengths (a dot upright).   npx tsx tools/first/gladiator_borrowed_shoulder.ts
import { BORROWED } from './gladiator_borrowed_him';
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { poseAt } from '../../src/art/first/gladiator_keys';
import { gfPosed, GF_BODY as B } from '../../src/art/first/gladiator_bones';
import { GF_STAND, GF_RUN } from '../../src/art/first/gladiator_gait';
const D = 57.2958, tell = (n: string, p: any): void => { const s = p.s, sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]), dot = (a: number[], b: number[]) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const one = (sh: number[], sg: number): string => { const d = sub(sh, s.neck), own = [dot(d, s.upper[0]), dot(d, s.upper[1]) * sg, dot(d, s.upper[2])], chin = sub(s.head, s.face[2].map((v: number) => v * (B.headR[2] + 1))), h = sub(sh, s.head); return `socket (${own.map((v) => v.toFixed(1)).join(', ')}) before the head ${dot(h, s.face[0]).toFixed(1)}, aside ${Math.abs(dot(h, s.face[1])).toFixed(1)}, ball's top over the chin ${(sh[2] + 6.6 - chin[2]).toFixed(1)}`; };
  console.log(`${n.padEnd(18)} chest ${Math.round(Math.atan2(s.upper[0][1], s.upper[0][0]) * D)} deg | L ${one(s.shoulderL, 1)} | R ${one(s.shoulderR, -1)}`); };
tell('live stand', gfPosed(GF_STAND.at(0))); tell('live run 0', gfPosed(GF_RUN.at(0)));
for (const f of [7, 8, 36, 66, 96]) tell(`live taps ${f}`, poseAt(CROWD.chain, f));
for (const [n, F] of [['trident_stand', [0]], ['trident_chain', [7, 8, 36, 38, 66, 68, 96, 98, 106]], ['chain_stand', [0]], ['net_stand', [0]]] as const) for (const f of F) tell(`${n} ${f}`, poseAt(BORROWED[n], f));
