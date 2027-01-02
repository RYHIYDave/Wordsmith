// DOES THE GUN'S MOUTH COME UP TO HIS FACE?  npx tsx tools/first/cannoneer_horn.ts [move] [from] [to]      The owner's dispatcher, 2 Jan 2027: the mouth of the gun rising beside his cheek reads as a horn he blows.
// For every picture after the flash, from each of the eight sides, in dots of the picture: how far the top of the mouth stands over his breastbone (`b`; less than nothing: under it) and how near the mouth's rim
// comes to his face's (`f`; less than nothing: one over the other). From behind him (away, back, backL) what is before him stands higher in the picture however low it is: there the same is told of him as he stands.
import { CF_SIDES, CF_SPIN } from '../../src/art/first/cannoneer_dummy';
import { CF_GUN, gunAt } from '../../src/art/first/cannoneer_bones';
import { CF_BLOWS, posed } from '../../src/art/first/cannoneer_moves';
import { add, lerp3, mul } from '../../src/art/skeleton';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
const [mv = 'tap1', a = '0', b = '20'] = process.argv.slice(2), m = CF_BLOWS[mv], worst: Record<string, [number, number]> = {};
console.log('      ' + CF_SIDES.map((s) => s.padStart(12)).join('') + '      (b over the breastbone, f from the face)      z: mouth, breastbone');
for (let f = Number(a); f <= Number(b); f++) {
  const { s, gun } = posed(m, f), mouth = gunAt(gun, CF_GUN.mouth), bone = add(lerp3(s.ribs, s.neck, 0.5), mul(s.chest[0], 11)), row = CF_SIDES.map((sd) => {
    const st = turnedStage(stage('front', 0, 0), CF_SPIN[sd]), M = st.at(mouth), B = st.at(bone), H = st.at(s.head), over = B[1] - (M[1] - 8.5), face = Math.hypot(M[0] - H[0], M[1] - H[1]) - 9.6 - 7;
    if (f > (m.hit ?? 0)) { const w = (worst[sd] ??= [-99, 99]); w[0] = Math.max(w[0], over); w[1] = Math.min(w[1], face); }
    return `${over.toFixed(0)} ${face.toFixed(0)}`.padStart(12);
  });
  console.log(String(f).padStart(4) + '  ' + row.join('') + `      ${mouth[2].toFixed(0)}, ${bone[2].toFixed(0)}`);
}
console.log('worst ' + CF_SIDES.map((s) => (worst[s] ? `${worst[s][0].toFixed(0)} ${worst[s][1].toFixed(0)}` : '').padStart(12)).join(''));
