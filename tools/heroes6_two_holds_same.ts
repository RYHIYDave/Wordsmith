// TWO HOLDS: what differs, dot by dot, between his pictures as they were (another checkout, `<was>`: a folder with that commit's src/) and as they are here.
//   npx tsx tools/heroes6_two_holds_same.ts <was> cannoneer|assassin <side,side,...|all> [list,list]     a line a list: pictures that differ and by how many dots; which pictures are the same
// @ts-ignore - node typings are not part of this project
import { pathToFileURL } from 'node:url';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; cwd(): string };
paintWithoutCanvas();
const [was, who, sides0, only] = process.argv.slice(2);
const load = async (root: string): Promise<any> => { const at = (f: string): Promise<any> => import(pathToFileURL(`${root}/src/art/heroes6/${f}.ts`).href); return { p: await at(who), m: await at(`${who}_moves`), ...(who === 'cannoneer' ? { r: await at('cannoneer_rig') } : {}) }; };
const A = await load(was), B = await load(process.cwd()), moves = who === 'cannoneer' ? B.m.CN_MOVES : B.m.MOVES;
const sides: string[] = sides0 === 'all' ? (who === 'cannoneer' ? B.p.CN_SIDES : B.p.AS_SIDES) : sides0.split(',');
const pic = (M: any, name: string, i: number, side: string): { d: Uint8ClampedArray; rim: (k: number) => boolean } => {
  if (who === 'cannoneer') { const p = M.r.poseCannoneer(M.m.CN_MOVES[name], M.m.CN_REST, i), f = M.p.paintCannoneer({ ...p, worn: 3 - p.less }, side); return { d: f.px.d, rim: () => false }; }
  const { s, q, around } = M.m.frameOf(M.m.MOVES[name], i), f = M.p.paintAssassin(s, q, side, around);
  return { d: f.px.d, rim: () => false };
};
const MASK = [0x4c4660, 0x756f84, 0xa39ca4, 0xcfc8bf, 0xece6d6];
for (const name of only ? only.split(',') : Object.keys(moves)) {
  const m = moves[name], n = who === 'cannoneer' ? (m.loop ? m.n : m.n + 1) : m.frames, same: number[] = [];
  let dots = 0, most = 0, mask = 0, low = 0;
  for (let i = 0; i < n; i++) {
    let here = 0;
    for (const side of sides) {
      const a = pic(A, name, i, side).d, b = pic(B, name, i, side).d, W = who === 'cannoneer' ? 232 : 200;
      let own = 0;
      for (let k = 0; k < a.length; k += 4) if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2] || a[k + 3] !== b[k + 3]) {
        own++;
        if (who === 'assassin' && a[k + 3] && MASK.includes((a[k] << 16) | (a[k + 1] << 8) | a[k + 2])) mask++;
        if (Math.floor(k / 4 / W) > 0) low = Math.max(low, Math.floor(k / 4 / W));
      }
      here += own; most = Math.max(most, own);
    }
    dots += here; if (!here) same.push(i);
  }
  console.log(`${name}: ${n} pictures, ${same.length === n ? '0 dots differ' : `${dots} dots differ, at most ${most} in one${who === 'assassin' ? `, ${mask} of the mask's colours` : ''}; the same: ${same.join(' ') || 'none'}`}`);
}
