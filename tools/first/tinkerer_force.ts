// THE TINKERER'S THREE BLOWS MEASURED for tools/force_card.mjs: the middle of her wrench's jaws and the middle of her chest, picture by picture, facing the right
// of the screen, from her own joints.   npx tsx tools/first/tinkerer_force.ts <dir>    then: node tools/force_card.mjs --body <dir>/<blow>.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { BLOWS, headOf, stateAt } from '../../src/art/first/tinkerer_moves';
import { TF_BODY } from '../../src/art/first/tinkerer_bones';
import { camera } from '../../src/art/first/tinkerer_paint';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const dir = process.argv[2], cam = camera(45, 0, 0, 1, 1), at = (p: V3): [number, number] => { const [x, y] = cam.at(p); return [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; };
mkdirSync(dir, { recursive: true });
for (const b of Object.values(BLOWS)) {
  const weapon: [number, number][] = [], chest: [number, number][] = [];
  for (let i = 0; i < b.n; i++) { const { s } = stateAt(b, i); weapon.push(at(headOf(s))); chest.push(at(lerp3(s.ribs, s.neck, 0.5))); }
  const old = { strikePath: 0.45, strikePeak: 0.35, bodyRange: 0.2, windupPath: 0.4 };
  writeFileSync(`${dir}/${b.name}.json`, JSON.stringify({ move: `The Tinkerer drawn large, ${b.name}: the turret knocked away with the wrench`, class: 'QUICK', made: 'new', view: 'facing the right of the screen (`side`)', points: 'from the sculpt: tools/first/tinkerer_force.ts',
    H: TF_BODY.tall, struckH: 14, gameHitFrame: b.hit, beats: { start: 0, contact: b.hit, end: b.n - 1 }, endsOn: 'through', weapon, chest, target: at(b.meet), notes: { old, target: 'the turret in the air, where the wrench takes it' } }, null, 1));
}
