# The Cleric drawn large: what her partner needs to pose her

- `src/art/first/cleric_bones.ts`: `CF_BODY` (her lengths, 72 dots sole to crown), `CF_REST` (how she stands in a fight: every blow begins and ends there), `CF_FLAIL` (haft, chain, head), `CF_SHIELD`,
  `haftOf(s)` (butt and cap of the haft), `chainOf(cap, head)` (the links), `Weight` (the head left to itself on its chain: swings, is thrown, held off the floor), `shieldAt(s, az, el, roll)`.
- `src/art/first/cleric_bare.ts`: `paintBare(skeleton, side, { head, shield, blow, veil })`: a jointed figure from any of the eight sides (white: her right arm and leg, warm: her left).
- `tools/first/cleric_shapes.ts <out.png> 3 gate frontL,front,backL,back`: a sheet of it. `LEFT HAND: the shield, RIGHT HAND: the flail`, always.
- The haft points the way `wAz`, `wEl` say (degrees to her left of ahead; above level); her hands are placed on her own floor (`rightHand(x, y, z, az, el)`, `leftHand(x, y, z)`).
- The head of the flail is 27 dots across its spikes, 16 without them; the cap of the haft to the head's middle is 33.8 when the chain is taut; the haft's cap is 21 from the fist.
- Cloth (habit, veil) follows by itself: `drape` steps it through a move once (`art/first/cleric_habit.ts`; how it lies is worked out from the bones alone, so it never wraps round her). Only the bones, the flail's head and the shield are yours to say.
- She is painted by `paintCleric(skeleton, side, { cloth, head, shield, ... })` (`art/first/cleric.ts`); standing, running and at ease in town: `art/first/cleric_stand.ts`.
- To look: `tools/first/cleric_look.ts` (her stand), `cleric_strip.ts` (a move as a strip), `cleric_check.ts` (feet, bones, chain, cloth in numbers), `cleric_blink.ts` (do her planes blink), `cleric_cuts.ts` and `cleric_page.py` (cut-outs, the page).
- THE SHIELD IS PUSHED OUT AHEAD, where she looks: the left arm goes straight out before its shoulder, the palm flat behind the pane, the pane square to the way she faces (`shieldAt(s, 0)`), its middle at the
  height of her chest. Never out to her side, never over her head. In town there is none. `cleric_check.ts` measures it (arm at most 15 degrees off the way she looks, the pane at most 5). `3_eight_sides.jpg` shows it.
- No cyan on her face, her band or her wimple: the shield's light does not fall there.
