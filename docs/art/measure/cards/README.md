# The measures' points

The points the attack standard's bars were read from (`docs/art/ATTACK_STANDARD.md`, section 4), each a `force.json`
as `tools/force_card.mjs` reads it. They were taken from the sculpts by `tools/force_points.ts` on 19 Dec 2026.
`node tools/force_card.mjs --selftest` reads the six files in this folder every time it runs: the five measures must
pass their own class's card, and the swing that was turned down must fail.

| File | What it is | Class |
|---|---|---|
| `tap.json` | the Warrior's tap swing | `QUICK`: its measure |
| `smash.json` | the Warrior's warhammer Smash, the first blow | `HEAVY`: its measure |
| `wave.json` | the Mage's Wave | `CAST`: its measure |
| `carve.json` | the Foreman's carver's blow | `MONSTER`: its measure |
| `rough3.json` | the Foreman's roughing-out smash, the third sweep | `BOSS`: its measure |
| `censer_swing_turned_down.json` | a hero's censer swing, turned down by the owner as weak on 18 Dec 2026 | must FAIL |

`reference/` holds blows measured the same way that are not bars: the Gladiator's first thrust, the Brawler's three
live punches (a thrust is a `NEW` kind: section 2.3), and the troll brute's leaping slam (a leap: section 10).

Nothing here is changed without the owner's word (section 12). When he turns down another attack as weak, its points
are added here and to the tool's list, and the card must fail it from then on.
