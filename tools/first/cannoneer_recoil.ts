// WHAT THE SHOT DOES TO HIM, MEASURED (his two shots have no wind-up, at the owner's word, so the recoil carries the force): from the picture of the flash on, in shares of his height, in the game's own view of
// him facing due east, as the force cards measure (tools/first/cannoneer_force.ts). The strike's place is taken by the recoil's first tenth of a second.
//   npx tsx tools/first/cannoneer_recoil.ts [moves file]
import { CF_GUN, gunAt } from '../../src/art/first/cannoneer_bones';
import type { CfMove, CfPosed } from '../../src/art/first/cannoneer_bones';
import { add, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
const M = (await import(process.argv[2] ?? '../../src/art/first/cannoneer_moves')) as { CF_BLOWS: Record<string, CfMove>; posed: (m: CfMove, f: number) => CfPosed };
const st = turnedStage(stage('front', 0, 0), 45), H = 77, at = (p: V3): [number, number] => st.at(p) as [number, number], off = (a: number[], b: number[]): number => Math.hypot(...a.map((v, i) => v - b[i])), az = (v: V3): number => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
for (const id of ['tap1', 'tap2']) {
  const m = M.CF_BLOWS[id], h = m.hit as number, P = Array.from({ length: m.n + 1 }, (_, f) => M.posed(m, f)), mouth = P.map((p) => at(gunAt(p.gun, CF_GUN.mouth))), chest = P.map((p) => at(mul(add(p.s.ribs, p.s.neck), 0.5))), sole = mouth.map((_, f) => (f ? off(mouth[f], mouth[f - 1]) / H : 0));
  const sum = (a: number, b: number): number => sole.slice(a + 1, b + 1).reduce((x, y) => x + y, 0), far = (a: number, b: number): number => { let k = 0; for (let i = a; i <= b; i++) for (let j = i; j <= b; j++) k = Math.max(k, off(chest[i], chest[j]) / H); return k; };
  const turn = (g: (p: CfPosed) => V3): number[] => { const o = [az(g(P[0]))]; for (let f = 1; f < P.length; f++) { let a = az(g(P[f])); while (a - o[f - 1] > 180) a -= 360; while (a - o[f - 1] < -180) a += 360; o.push(a); } return o; };
  const hips = turn((p) => p.s.hips[0]), top = turn((p) => p.s.chest[0]), gun = turn((p) => p.gun.u), head = turn((p) => p.s.face[0]), t = (a: number[]): string => { const w = a.slice(h).map((v) => v - a[h]), most = w.reduce((x, v) => (Math.abs(v) > Math.abs(x) ? v : x), 0), half = w.findIndex((v) => Math.abs(v) >= Math.abs(most) / 2); return `${most.toFixed(0)} (half of it ${half} pictures after the flash)`; };
  console.log(`${id}: flash in picture ${h} of ${m.n}
  BEFORE IT   gun's mouth ${sum(0, h - 1).toFixed(2)}  chest ${far(0, h - 1).toFixed(2)}  hips ${(hips[h - 1] - hips[0]).toFixed(0)} deg, chest ${(top[h - 1] - top[0]).toFixed(0)}, gun ${(gun[h - 1] - gun[0]).toFixed(0)}
  AFTER IT    gun's mouth in the 3 pictures after it ${sum(h, h + 3).toFixed(2)}, its fastest ${Math.max(...sole.slice(h + 1)).toFixed(2)} in picture ${sole.indexOf(Math.max(...sole.slice(h + 1)))}, till it rests (12 pictures) ${sum(h, h + 12).toFixed(2)}; the chest goes ${far(h, h + 12).toFixed(2)}
  TURNED      gun ${t(gun)}, hips ${t(hips)}, chest ${t(top)}, head ${t(head)}`);
}
