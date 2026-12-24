// are others' pictures as they were? prints a hash per figure
import zlib from 'node:zlib';
const root = process.argv[2];
const m = async (f: string): Promise<any> => import(`${root}/src/art/${f}.ts`);
const pick = (n: number): number[] => [0, Math.floor(n / 4), Math.floor(n / 2), n - 1];
const P = await m('palace_small'), G = await m('palace_soldiers_all'), C = await m('city_two_small'), F = await m('city_small');
const go = (w: string, L: any, d: (w: string, l: string, f: number, s: number) => any): void => { const o: string[] = []; for (const [l, c] of Object.entries<any>(L)) { let h = 0; for (const f of pick(c.frames)) h = zlib.crc32(d(w, l, f, 0).px.d, h); o.push(`${l}:${h}`); } console.log(w, o.join(' ')); };
for (const w of ['knight']) go(w, G.listsOf(w), G.drawList); for (const w of ['orderly','keeper']) go(w, C.listsOfTwo(w), C.drawTwo);
