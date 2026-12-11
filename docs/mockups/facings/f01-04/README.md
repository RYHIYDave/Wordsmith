# Floors 1 to 4 (the Crypt), the town and the practice room, from every side

The art rulebook's Monsters 9: every monster painted for real from four sides, every boss from all eight, each the figure truly
turned round, never another side's picture flipped. Behind the switch FACINGS (godot/scripts/facings.gd, off): nothing changes in the
game until he says yes to these pictures.

## How they are turned

Every figure done here is a monster on the bones (art/new_mobs3.ts `Mob`): sculpted in three dimensions, so a side is painted by
turning it before the game's camera (art/mob_turned.ts: `frontL` and `rearL` of art/skeleton.ts `project` for the four; the front
turned by art/sides_more.ts MORE_TURN for a boss's other four). What is in its right hand stays in its right, what hangs on its left
stays on its left, and the light stays on the upper left. Its front and back are exactly as today (checked frame by frame against the
bake before: none differs). Every move is painted on every side: stand, walk, attack, reel, its other moves and its death. A side that
faces left has its floor point mirrored on its canvas, so what reaches out before it has the room it has facing right.

## The sheets

`<figure>.png` (the game's size) and `<figure>_3x.png`: one column a side in the game's order (4: front, back, frontL, backL; 8:
front, back, toward, frontL, sideL, backL, away, side), one row a moment (standing; wound up; the blow; just after it). Bosses also
have `<figure>_turn.mp4`: 1920 x 1080, turning through all eight while standing, then one attack from three sides. Made by
`node node_modules/tsx/dist/cli.mjs tools/facings_sheet_f01.ts <figure>[,...] [folder] [--film]`.

| Figure | Where first | Sides | |
|---|---|---|---|
| shade (frost shade) | floor 2 | 4 | done |
| boneward (shield wall) | floor 3 | 4 | done |
| champion | floor 1 | 4 | done |
| marksman | floor 1 | 4 | done |
| dagger (dagger cultist, frenzy) | floor 4 | 4 | done |
| headsman | floor 2 boss | 8 | done |
| chained, chained1, chained2 (the Chained One, his three states) | floor 3 boss | 8 | done |
| stoker | floor 3 side boss | 8 | done |
| amalgam (the Ossuary Amalgamation) | floor 4 boss | 8 | done |
| minifm (the lesser fleshmancer) | floor 4 | 8 | done |
| breachfm (the lesser fleshmancer at the breach) | floor 4 | 8 | baked by tools/godot_bake_breach_figs.ts fm |
| irons8, turnkey8 | floor 2 | 8 | already eight (cell row) |
| archer | floor 1 | 4 | done: drawn in 2D, its rig's swap (art/turned.ts paintTurned), as the skeleton's |
| cultist, priest (high priest) | floors 2 and 3 | 4 | done: drawn in 2D, their rig's SWAP (art/monster_cultist.ts) through paintTurned |
| skeleton | floor 1 | 4 | done on the engine branch (the worked example) |
| warden | floor 1 boss | 2 | NOT DONE: see below |
| guardian | floor 1 | 2 | NOT DONE: the brute's rig, being redrawn by another chat |

## Not done, and why

The Warden, floor 1's boss, is painted flat in two dimensions (art/monster_warden.ts, a kit rig). A 2D rig can be turned to face
left (its weapon swapped to the other arm, painted lit from the upper right, then turned over: what the archer and the cultists
have here), but not to the four other sides a boss needs (straight down the screen, straight up it, and the two profiles): those are
new drawings of him, not a turn. Left at two for the art lane to draw from those sides, or to sculpt him on the bones.

The guardian (floor 1's red brute) is the brute's own rig, which another chat is redrawing now: left to it.

The front and back the game has of every figure here are unchanged: for the baked ones, every frame of sides 0 and 1 compared with
the bake before, none differs.
