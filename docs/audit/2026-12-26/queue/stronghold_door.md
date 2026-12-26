# THE STRONGHOLD'S DOOR (branch feat/stronghold-door)

From main 9f51fe8c56096ba0f98e361ef02693893c93e8e1. Set up as docs/audit/2026-12-23/HELPERS.md says; docs/art/RULEBOOK.md leads.
The owner is playing and sends notes; he wants this soon. Work straight: one version, no polish loops, no whole suite.
His words tonight: “Need a little tool tip questy thing when you run into a stronghold for the first time.  And I know the door opens to the strong hold but can we
get a visual representation of that?  Like a pink glow emanating from the door and the "stronghold" label appears”

WHERE: godot/scripts/act1/holds.gd (levels 6 to 10: the altar, the seal, the doorway, the hall of five waves; read its head), the gatehouses as they are painted in
the levels anew (quarry_anew.gd, ledge_anew.gd, canyon_anew.gd, the Hollow Wood's, fen_anew.gd; state `hold<n>`), cult_hall.gd, guide.gd (the small lines that say what
to do next, as "Talk to the WORDSMITH" in town). The quest that taught the stronghold (The Muster Roll) is gone since there are no quests any more: nobody tells a new
player what the altar before that door is for.

## A. ONE SEES THE DOOR OPEN
As he gives his runes: the seal cracks and burns away; the leaves swing inward, heavy, dust out of the hinges; and PINK LIGHT comes out of the doorway: first a line down
the middle, then, as the leaves part, a widening fan on the ground before the door, on the jambs and the steps, with a little low mist creeping out at the foot. It stays as
long as the door stands open and breathes a little. Pink is the enemy's light: it says "in there is the cult".
- The light has the doorway as its source and falls the way light falls out of a door: on the ground, on what stands in it, on the hero and the monsters that cross it
  (as the levels' own lamps do: solid_place.gd). Nothing laid over the picture, no round blob, no smooth haze; crisp stepped edges as everywhere.
- Inside one sees the first stones of the hallway in that light, then the dark.
- How each level's gatehouse is built decides how its leaves move: all five are done, none is skipped. If one has no leaves (a mouth, a hatch), it opens in its own way.
- THE LABEL: "STRONGHOLD" comes up over the door as it opens, in the letters of the town's labels (WORDSMITH, MYSTIC), pink, and is there whenever he is near the open door.
- A sound for it by script, deep, short, no credits. If a level's gatehouse is already open when he comes back out, light and label simply stand.

## B. THE FIRST TIME
A small hint in the guide's own form, once in a player's life (kept beside the saves, not in the run), the first time he comes within about eight tiles of a stronghold:
- shut door:   STRONGHOLD  /  "The cult sealed this door. Burn a rune on the altar and it opens."   (with the guide's own mark at the altar)
- at the altar: "Every monster in there gets the runes you burn. Burn more, win more runedust."
- door open:   "Walk in. Five waves, then the runedust is yours."
Each line goes when its step is done; all of it is over once he has beaten one. No spare rune in his bag: "Come back with a spare rune." instead of the first sentence's
second half. Check every number and promise in these lines against the rules in holds.gd and mend the line, not the rule. Calm: no banner, no pause, nothing that stops the fight.
Letters one size, no text shrunk to fit, nothing over the play bar or the map.

## Checks
In the running game at the phone's size: all five gatehouses shut, opening (six pictures), open, he in the light; the altar by finger (tools/test_page_finger.py's way): rune laid,
door opened, walked in, out again; a hero without a spare rune; the hint comes once, never again; a save made and loaded with the door open. Every script loads.

## Report
A commit message, first line "THE STRONGHOLD'S DOOR: READY", eight lines or more: sha, a page with the five doors shut and open, a film of 12 to 15 s of one opening with the
hero walking in, under 8 MB, both under docs/audit/2026-12-26/stronghold/; what was checked with numbers; what nobody checked. I look at it before he does.
Push only to your own branch, never to main; commit in small letters at least hourly. No paid generation. No model names, nothing about the owner's person in commits.
