// THE WALLS CUT IN BLOCKS (src/art/solid/hewn.ts) held to the map, a laying in some ten seconds: npx tsx tools/check_hewn.ts <place> <laying>
//   The floor lies under every spot of the walk, nothing of the land stands on it; the floor goes past it by 0.36 at most (0.3, and a cut tile's
//   corner); no land stands higher than what lies behind it may be hidden.
import { PLACES } from './solid_places';
import * as A from '../src/art/solid/world';
import * as G from '../src/art/solid/land';
import { masonsAt } from '../src/art/quarry_anew';
const [place, name] = process.argv.slice(2);
PLACES[place].lay(name);
let spots = 0, bare = 0, stood = 0, past = 0, most = 0, high = 0, land = 0, over = 0;
for (let y = 1 / 16; y < A.H; y += 1 / 8) for (let x = 1 / 16; x < A.W; x += 1 / 8) {
  const d = G.fromFloor(x, y);
  if (A.isFloor(Math.floor(x), Math.floor(y))) {
    spots++;
    if (G.near(x, y, -0.03) > 0) bare++;
    if (G.near(x, y, 0.06) < 0) stood++;
  } else if (d > 0 && d < 3) {
    // (ground at the floor's own height that is no floor)
    if (G.near(x, y, -0.03) < 0 && G.near(x, y, 0.06) > 0) { most = Math.max(most, d); if (d > 0.36) past++; }
  }
  if (d > 0 && d < 90) { const h = G.heightAt(x, y); if (h > 0.5) { land++; const o = h - G.highest(G.sight(x, y, -1, 16)); if (o > 0) { high++; over = Math.max(over, o); } } }
}
console.log(`HEWN ${name}: ${spots} spots of floor, ${bare} with none under them, ${stood} with land on them; past it by ${most.toFixed(2)} at most (${past} spots over 0.36); of ${land} spots of cliff ${high} too high, by ${over.toFixed(2)} at most`);
if (place === 'quarry') console.log(`  the masons' things: ${masonsAt.map(([x, y, k]) => `${['ladder', 'scaffold', 'wedges', 'foot-holes', 'rope'][k]} ${x.toFixed(1)},${y.toFixed(1)}`).join('; ')}`);
