# SKINS TWO (job 2 of the wave of 2 January 2027): the unique weapons of the Gladiator, the Cannoneer, the Necromancer, and the Demon's claws
Branch art/skins-two, on art/necromancer-two-mends 4914f1cca (main ac576246a is in it). NOTHING IS BAKED and nothing in `godot/` is changed: the sheet waits for the dispatcher's look and the owner's word.

- THE SHEET: sheet.png (all), gladiator.png, cannoneer.png, necromancer.png, demon.png. "alone" is the weapon by itself, drawn from the same shape as the one in the hand: the bag's picture is to show the same thing.
- PAINTED BY: `src/art/first/gladiator_skins.ts`, `cannoneer_skins.ts`, `raven_skins.ts`; the Demon's in `src/art/demon_anew.ts` (`DEMON_WORN`). Each hero's own painter takes the weapon's name (`skin`, `worn`). Without one he is painted
  dot for dot as before: `tools/first/skins_two_same.ts`, 15 pictures, the same in both trees.
- LOOK AGAIN: `bash tools/first/skins_two_sheet.sh <work> <out> [hero ...]` (a minute for all); one weapon from any side and in any move: `tools/first/skins_two.ts`.
- HANDS, BLOWS, REACH are as they were. Where his hands lie on gun and scythe through every move: `tools/first/skins_two_hands.ts` (the scythe: never nearer than 30 to the blade; the gun: 16 to 36 along it, mostly 28).
- THE DEMON: his three named pairs were told only by colour on the new figure. Now each has a thing of its own at wrists and horns, in the inks of his blades, plates and straps, so the game's own colours of their kind (`more.kinds`) go on it too.

- THE GLADIATOR'S AND THE CANNONEER'S TEN ARE DRAWN AFTER THE BAG'S PICTURES (the dispatcher's word of 19:06 UTC; uniques_built/sheet_gladiator_cannoneer.png on feat/uniques-last-three, looked at as of f8cd36d5d), with the three
  changes ordered there taken in: Bear Hug an iron bear's head, Swivel Gun on an iron fork with a grooved ring, Ninepins one plain black ball. My own first ten are in 3991bd089. The Necromancer's six go first, the bag follows them.

## Weak
- BEAR HUG: from the side the head is small and its laid-back ears can be taken for hair; from before it is a fanged head.
- SWIVEL GUN: the ring under the fork is seen edge on; it can be taken for a foot or a handle. UPROAR: at the game's size the lion is a spiky lump of gold; its eyes and fangs are two or three dots.
- BIG MOUTH has no barrel lid in its mouth as the bag's picture has: it would lie before the light of each shot. TO THE DEATH's shackle has three spikes on its outer side, not a ring of them (that was a cog).
- NINEPINS and GHOST SHIP stand 16 to 19 dots over the gun: the likeliest to touch his chest, beard or arm in some move.
- LEAKY KEG: the falling powder can be taken for a thin chain in a still. OLD GUARD: the skulls are about nine dots each.
- What hangs (net, shackle, cloth, powder, rags) is worked out from one picture to the next; not yet seen moving.
- NOT LOOKED AT: whether any of it goes through body or floor in every move and from all eight sides. To be measured before the bake.

## Next, after the word
1. Clipping through all moves and sides, and mends. 2. The lean way as the Ranger's bows (`tools/first/ranger_bow.ts`: only the dots that differ from his plain pictures), one weapon first, its MB measured against the aim of 2 MB; the Gladiator has
two bodies (shield, two swords) and the sword in his belt. 3. `godot/scripts/skins.gd` OF_UNIQUE, the heroes' scripts in `godot/scripts/first`, the card and the bag; the scythe in the air (`raven_air.ts flying`) needs each scythe too. 4. `tools/pack_pictures.py --names`.
