// THE CLERIC'S BLOWS AS THE JOINTED FIGURE.   npx tsx tools/first/cleric_wirelook.ts <out.png> <times> <move:side:frames> ...    FLAT=1: black shapes.  W, H, DX, DY: a cell and where she stands in it
import { MOVES, poseOf, B, FR } from '../../src/art/first/cleric_moves';
import { wire } from './cleric_wire';
import { cell, sheet } from './cleric_poses';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
const [out, k, ...rows] = process.argv.slice(2), E = process.env, W = Number(E.W ?? 250), H = Number(E.H ?? 180), DX = Number(E.DX ?? W / 2), DY = Number(E.DY ?? 60), flat = !!E.FLAT;
sheet(out, Number(k), rows.map((r) => {
  const [m, sd, fs] = r.split(':'), l = fs.includes('-') ? (([a, b]): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i))(fs.split('-').map(Number)) : fs.split(',').map(Number);
  return l.map((f) => cell(wire(poseOf(MOVES[m], f * FR), B, sd as 'side', flat), W, H, DX, DY, flat ? [206, 202, 194] : [44, 42, 66]));
}), W, H);
