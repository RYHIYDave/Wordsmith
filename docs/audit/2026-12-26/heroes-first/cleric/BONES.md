# The Cleric drawn large: what her partner needs to pose her

- `src/art/first/cleric_bones.ts`: `CF_BODY` (her lengths, 72 dots sole to crown), `CF_REST` (how she stands in a fight: every blow begins and ends there), `CF_FLAIL` (haft, chain, head), `CF_SHIELD`,
  `haftOf(s)` (butt and cap of the haft), `chainOf(cap, head)` (the links), `Weight` (the head left to itself on its chain: swings, is thrown, held off the floor), `shieldAt(s, az, el, roll)`.
- `src/art/first/cleric_bare.ts`: `paintBare(skeleton, side, { head, shield, blow, veil })`: a jointed figure from any of the eight sides (white: her right arm and leg, warm: her left).
- `tools/first/cleric_shapes.ts <out.png> 3 gate frontL,front,backL,back`: a sheet of it. `LEFT HAND: the shield, RIGHT HAND: the flail`, always.
- The haft points the way `wAz`, `wEl` say (degrees to her left of ahead; above level); her hands are placed on her own floor (`rightHand(x, y, z, az, el)`, `leftHand(x, y, z)`).
- The head of the flail is 25 dots across its spikes, 15 without them; the cap of the haft to the head's middle is 33.4 when the chain is taut; the haft's cap is 21 from the fist.
- Cloth (habit, veil) follows by itself: it is stepped through a move once (`art/first/cleric_cloth.ts`). Only the bones, the flail's head and the shield are yours to say.
