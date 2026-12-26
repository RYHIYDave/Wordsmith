// THE SMALLER OF THE TWO CHOICES: eighteen dots a thing (items_plain.ts says what the letters are).
import { lean, side, slant } from './slant';

export const SWORD = slant(18, (s, t) => {
  const d = Math.abs(t);
  if (s <= 3) return d <= 2 ? side(t, 'rsu') : '';
  if (s <= 9) return d <= 1 ? (s % 4 === 0 ? 'o' : side(t, 'pqo')) : '';
  if (s <= 11) return d <= 1 ? side(t, 'xyz') : d <= 7 ? (s === 11 ? side(t, 'rrs') : side(t, 'ssu')) : '';
  if (s === 12) return t >= -2 && t <= 1 ? 'K' : '';
  return t >= -2 && t <= 1 ? 'ABjD'[t + 2] : '';
});
export const WIND = slant(18, (s, t) => {
  const d = Math.abs(t), arc = 9 + Math.floor((t * t) / 24);
  if (s <= 2) return d <= 2 ? side(t, '123') : '';
  if (s <= 8) return d <= 1 ? side(t, 'lmn') : '';
  if (d <= 8 && s >= arc && s <= arc + (d < 5 ? 2 : 1)) return t < 0 ? (s === arc ? '2' : '1') : s === arc ? '3' : '2';
  if (s < 12) return '';
  const lo = s < 27 ? 2 : (34 - s) * 0.4, hi = s < 15 ? 1 : s < 26 ? 3 : (34 - s) * 0.42;
  if (t < -lo || t > hi) return '';
  if (t === 1 && (s === 17 || s === 21 || s === 25)) return '4';
  return t < 0 ? '1' : t < 2 ? '2' : '3';
});
export const AXE = slant(18, (s, t) => {
  const d = Math.abs(t), k = s - 21, rim = 9.6 - (k * k) / 15;
  if (d <= 1) return s <= 2 ? side(t, 'rsu') : s <= 29 ? (Math.abs(k) === 3 ? 's' : side(t, 'mnn')) : '';
  if (d === 2) return Math.abs(k) <= 2 ? 'w' : '';
  if (Math.abs(k) > 1.6 + (d - 2) * 0.72 || d > rim) return '';
  return t < 0 ? (d > rim - 1.6 ? 'A' : d > 4 ? 'r' : 's') : d > rim - 1.6 ? 'j' : d > 4 ? 's' : 'u';
});
export const HAMMER = slant(18, (s, t) => {
  const d = Math.abs(t), k = s - 21;
  if (k < -3) return s <= 2 ? (d <= 2 ? side(t, 'rsu') : '') : d <= 1 ? (s <= 8 ? side(t, 'pqo') : side(t, 'lmn')) : d >= 7 && d <= 9 && k === -4 ? (t < 0 ? 'C' : 'E') : '';
  if (d >= 7) return d <= 9 && k <= 4 ? (t < 0 ? (k >= 0 ? 'A' : 'B') : k >= 0 ? 'C' : 'D') : '';
  if (k > 3) return '';
  if (d === 6) return 'K';
  if (d + Math.abs(k) <= 2) return side(t, 'xyz');
  return k >= 2 ? 'B' : k >= -1 ? 'C' : 'D';
});
export const BOW = slant(18, (s, t) => {
  const k = Math.abs(s - 17), c = 2 - 11.5 * (1 - (k / 16) ** 2), e = t - c;
  if (k >= 15) return t >= 0 && t <= 3 ? side(t - 1, 'BCD') : '';
  if (Math.abs(e) <= 1.6) return k <= 2 ? side(e, 'lmn', 0.5) : k <= 4 ? side(e, 'BCD', 0.5) : side(e, 'abc', 0.5);
  return t === 3 ? 'i' : '';
});
export const STAFF = slant(18, (s, t) => {
  const d = Math.abs(t);
  if (s <= 2) return d <= 2 ? side(t, 'rsu') : '';
  if (s <= 12) return d <= 1 ? (s >= 5 && s <= 8 ? side(t, 'lmn') : side(t, 'abc')) : '';
  if (s <= 15) return d <= s - 9 ? side(t, 'rsu', 1) : '';
  if (d >= 6 && d <= 7 && s <= 22) return t < 0 ? 'r' : d === 7 ? 'u' : 's';
  if (d >= 5 && d <= 6 && s > 22 && s <= 24) return t < 0 ? 'r' : 's';
  if (s === 16) return d <= 5 ? 'K' : '';
  const w = Math.min((s - 16) * 0.9, (35 - s) * 0.6, 4);
  return d <= w ? (t <= -2 ? 'A' : t <= 0 ? 'i' : t <= 2 ? 'j' : 'h') : '';
});
export const HELM = `
.......EBBE.......
.....CCEBBEDD.....
....CBBEBBEDDE....
...CBABEBBEDDDE...
...CBABEBBEDDDE...
...CBBCEBBEDDDE...
..tttttttttsssss..
..CNNNNNNNNNNNNE..
..BBNNNNNNNNNNEE..
..BCCCDDDDEEEEEE..
..BCCDDDDDEEEEEE..
...CCDDDDDEEEEE...
...CCCDDDDEEEEE...
.PPKCCDDDDEEEKQR..
PPPPKCCDDDEEKQQRRR
PPQQQKCDDDEKQQRRRR
PQQQQQKKDKKQQQRRRR
.QQQQQQQKQQQQRRRR.`;
export const PLUMED = `
.........1111222..
......rrK1111222..
....BBrrsKK111222.
...BABrrsDDK11223.
..BAABrrsDDEK1223.
.BAAABrrsDDEEK223.
.BAABBrrsDDEEK223.
.BBBBBrrsDDEEK223.
rrrrrrrrrssssuK23.
CNNNNNNNNNNNNE.23.
BBNNNNNNNNNNEE.3..
BCCDDDDDEEEEEE....
BCCDDDDDEEEEEE....
.CCCDDDDEEEEE.....
.4KCDDDDEEEEK66...
4444KDDDEEKK5566..
444555KKKK5555666.
.444555555556666..`;
export const HOOD = `
........112.......
......1111123.....
.....111111223....
....11111111223...
...1111122222233..
...111122NNNN233..
..111112NNNNNN23..
..11112NNNNNNNN34.
..11112NNNNNNNN34.
..11112NNNNNNNO34.
..11112NNNNNNOO34.
...11112NNNNOO234.
...111122NNOO2234.
...11111KBCK22334.
..111112KCDK223344
.1111122222333.344
1111.12222.333..44
11....222...33...4`;
export const ARMOR = `
.....CC....DD.....
..BBBCNNNNNNDDDD..
.BBBBKCNNNNDKDDDE.
BBAABKBCNNCDKDDDEE
BAAABKBBCCCDKDDDEE
BAABBKBAABCDKDDEEE
BBBBCKBAABCDKDDEEE
BBBCCKBBBCCDKDEEEE
KKKKKBBBCCCDDKKKKK
.BCDKBBCCCDDEKCDE.
.CCDKBCCCCDDEKDEE.
..CD.CCCCDDDE.DE..
.....mmmrrsnnn....
.....mmmsuunnn....
....PPPQPPQQRQR...
....PPPQPPQQRQRR..
...PPPQQPPPQRQQR..
...PPPQQPPPQRQQRR.`;
export const GLOVE = lean(`
......BC..........
...BCKBCKBC.......
...BCKBCKBDKBD....
...BCKBDKBDKBD....
...CDKCDKCDKDE.BC.
...CDKCDKCDKDEKBCD
..rrrrrrrrrsssKBCD
..BBBBCCCDDDDEKCCD
..BAABCxyCDDDEKCDE
..BABCCyzCDDDEECDE
..BBCCCCDDDDDEEDE.
...CCCCDDDDDEEE...
....llllmmmmnn....
...BBBCCCDDDDE....
..BAABCCCDDDDEE...
..BBBCCCCDDDDEE...
..rrrrrrsssssuu...`, 0.18);
export const BOOT = `
.......ccccccdde..
......cccccccddee.
......cccccccddee.
......cccccccddee.
......cddcddcddee.
.......KKfKKgKKh..
.......fffgggghh..
.......fffgggghh..
.......fffgggghh..
......llmmrsmmnn..
......lmmmsummnn..
.......ffgggghhh..
......fffggggghhh.
....fffffggggghhh.
..rrKfffggggghhhh.
.rrssKgggggghhhhh.
.SSSSSSSSSSTTTTTT.
.SSSSSSS..TTTTTTT.`;
export const BELT = `
......llllllm.....
....lllllmmmmmm...
...llKKKKKKKKmmm..
..llKooooooooKmmm.
..lKoWWWWWWWWoKmm.
.llKoWWWWWWWWoKmmn
.llKKKKKKKKKKKKmnn
.lllm........mmnn.
..lllmm...mmmmnn..
rrrrrrrsKmmmmnn...
rsssssssuKKKKK....
rsNNNNNsuKlllllll.
rsNNNNNsuKllNllNll
rsrrrrrruKllllllll
rsNNNNNsuKmmmmmmm.
rsNNNNNsu.........
rsssssssu.........
.uuuuuuuu.........`;
export const RING = `
......xxxxyy......
.....xAAxxyyy.....
....xAAxxxyyyz....
...rxAxxxxyyyyzs..
...rrxxxyyyyyzzs..
....rrxyyyyyzzs...
.....rryyyyzzs....
.....rrKKKKKsu....
....rrrsssssuuu...
...rrr......suu...
..rrs........suu..
..rr..........su..
..rr..........su..
..rr..........su..
..rrs........suu..
...rrs......suu...
....rrssssssuu....
......ssssuu......`;
export const AMULET = `
rr..............su
rr..............su
.rr............su.
.rr............su.
..rr..........su..
...rr........su...
....rrr....ssu....
.....rrrrssss.....
....rrKKKKKKsu....
...rrKxxxxyyKsu...
..rrKxAAxxyyyKsu..
..rrKxAAxxyyzKsu..
..rrKxxxxyyyzKsu..
..rrKxxxyyyzzKsu..
...rrKxxyyzzKsu...
....rrKxyyzKsu....
.....rrKyzKsu.....
.......rssu.......`;
export const CROWN = `
........12........
...1....12....2...
...1...1122...2...
...12..1122..12...
...12..1122..12...
1..112.1122.112..2
11.112.1122.112.22
112112.1122.112122
112111211221122122
111111111111112222
111111111111122222
.33333333333333333
.2NNNNN222NNNNN33.
.22NNNN222NNNN333.
.222NN22333NN3333.
.2222222333333333.
.11.2222333333.22.
.1...22...33....2.`;
export const SHIELD = `
.rrrrrrrrrssssss..
rrlllmlllmlllmnsu.
rrlllmlllmlllmnsu.
rrlllmlllmlllmnsu.
rrlllmrrrsmllmnsu.
rrlllrrrsssllmnsu.
rrlllrrsssullmnsu.
rrlllrrssuullmnsu.
rrlllrssuuullmnsu.
rrlllmsuuumllmnsu.
.rrllmlllmllmnsu..
.rrllmlllmllmnsu..
..rrlmlllmlmnsu...
...rrmlllmmnsu....
....rrllmmnsu.....
.....rrlmnsu......
......rrssu.......
.......su.........`;
