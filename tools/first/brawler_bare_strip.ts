// A blow of the Brawler, picture by picture, on the bare figure.   npx tsx tools/first/brawler_bare_strip.ts <out.png> <blow> <pictures> [sides in degrees] [times] [black]
import { BARE_CANVAS as C, paintBare } from '../../src/art/first/brawler_bare';
import { BLOWS, at } from '../../src/art/first/brawler_moves';
import { sheet } from './brawler_kit';
const [out, id, pics, sides = '0', times = '2', black = ''] = process.argv.slice(2), b = BLOWS[id], F = pics === 'all' ? Array.from({ length: b.long + 1 }, (_, i) => i) : pics.split(',').map(Number);
const per = 11, one = (spin: number, f: number) => { const p = at(b, f), g = Math.SQRT1_2 * (2 / Math.sqrt(3)), a = (spin * Math.PI) / 180, x = p.place * Math.cos(a), y = p.place * Math.sin(a); return { px: paintBare(p.s, p.q, spin, { black: !!black }).drawn.px, ax: C.ax - Math.round(g * (x + y)), ay: C.ay - Math.round((g / 2) * (x - y)) }; };
const rows = sides.split(',').flatMap((s) => { const r = F.map((f) => one(Number(s), f)), o = []; for (let i = 0; i < r.length; i += per) o.push(r.slice(i, i + per)); return o; });
sheet(out, rows, Number(times), [-70, -130, 122, 56]);
