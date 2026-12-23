# THE SWIPE FOLLOWS THE SWORD, and the first look of the attacks anew

Read `HELPERS.md` first (above all sections 8 and 10), then this whole page.

Your start: `art/warrior-moves` de1a23c96d469b1be70707e969097338d5cbf7e3 (the Warrior painted anew with his new moves,
`--warrioranew=1 --warriormoves=1`; its film docs/audit/2026-12-23/heroes/warrior_today_new.mp4 or beside it). Your branch:
`art/attacks-anew`. You push only there.

## What the owner said

Of the film of the Warrior's new moves (23 Dec, about 12:58): "Again, the swipe doesn't follow the sword". An hour before, of
a boss: "His swipe and the fire don't start and move in the same direction." He sees it at once, twice in one day. It is
from now on a rule for everybody who swings anything in this game, and it is the heart of the whole repaint of the attacks.

## Why it is so

`godot/scripts/fx.gd` `_swing` (about line 1299) is told only where the hero stands and which way he looks. It lays one flat
crescent before him, always the same, whatever the cut (`fx_wild.gd` `swing`, `slash`), and strews the words' flames, shards,
venom and sparks along one fixed arc (`a` plus or minus 0.8). The whirl's rings, the lunge, the leap and the slam are laid the
same way. A second, small cyan ribbon is painted into his own pictures; that one does follow the blade, which makes the big
one look all the more wrong: the sword rises, the swipe lies on the floor.

## Part 1: the swipe

1. THE BLADE'S PATH AS NUMBERS. The painter knows the skeleton. For every clip that strikes, every side and every picture, write
   down where the blade's root and its tip are (in picture dots from the figure's foot), and whether it is before or behind his
   body there. A small list beside the clip's own list; one form that every hero, weapon and boss can use later (a sword, an axe's
   head, a hammer's head, a fist, a foot, a claw, a staff's tip). Every weapon of his: sword, axe, hammer, and each of his unique
   weapons by its own length. For TODAY'S paintings too, if the same skeleton makes them (it is the live game's fault as well):
   then the mend can go live before the new paint does.
2. THE SWIPE IS THE SHEET THE BLADE SWEEPS. Between the pictures the path is filled in, so that it is smooth at 60 frames a second
   while the figure has 30. Its front edge is the blade where it is NOW, its tail is where the blade was 0.10 to 0.16 s ago. It
   begins with the blow (not in the wind-up) and ends where the blade ends. It goes behind him where the blade is behind him, and
   before him where it is before him. It leans as the cut leans: the rising cut goes up past his shoulder, the one over his head
   comes down like a wheel, the whirl is a tilted ring at the height of the blade, the leap's chop a tall arc that ends in the
   floor. Three cuts, three wholly different shapes.
3. IT SHOWS HOW FAR HE HITS. Where the rules reach further than the painted sword, the sheet's outer edge flies out to the true
   reach in the blow's two or three pictures: the blade's own line made longer, never a second shape.
4. HOW IT IS PAINTED: flat pieces with hard edges, four or five tones of the friend's cyan: white where the blade is, then pale,
   cyan, deep blue, torn into strips at the tail along the way it went. No smooth glow, no dotted or dashed lines, no equal little
   squares, no white hoops. Big: a notch too much rather than too little. Lines of wind leave it along the way the blade goes at
   that very point. Dust only where the blade passes near the floor.
5. The old crescent, the white dashes and the dotted ring under his feet are not drawn when the new one is.
6. Switch `SWIPE_TRUE` (`--swipetrue=1`), off. What he hits, when, how hard and how far stays as it is to the last number.

REPORT 1, as soon as it can be seen: **"THE SWIPE: STILLS"**: docs/audit/2026-12-23/attacks/swipe.png: the three cuts, the whirl
and the leap, six pictures round each blow, from two sides, today above and new below, large, on an empty floor. Go straight on.

REPORT 2: **"THE SWIPE: DONE"**: swipe.mp4 (about 40 s, 1266x584, sound): today left, new right, on an EMPTY floor, each cut at full
speed and then at half; then 15 s of a real fight with the new one alone. The way of the film stands ready: tools/warrior_two_film.sh.
With a check that measures it: for every weapon, side and blow, how far the sheet's front edge lies from the painted blade (at most
two dots) and that it runs the same way round. Say what the other heroes need for the same (the Brawler's fists and feet, the
Demon's claws, the Tinkerer's wrench, the Mage's staff, the axe and the hammer), as exactly as you can.

## Part 2: fire, the first of the words

All the attacks are to be painted anew in the way of the new bosses. The owner is to see ONE film first; what he says yes to becomes
the way for 31 words and 378 melds. So this must be the best fire he has ever seen in a small game.

1. A STRIKE WITH FLAME (the word before it). Today: a few red feathers. New: the sheet the blade sweeps IS fire. The blade tears a
   sail of flame out of the air: white gold at the edge, orange, red, then dark smoke with a glowing rim; tongues lie back against the
   way the blade goes; it holds for a moment after the blade has passed, rolls over, breaks into three or four big pieces and goes
   out. Embers fly off along the blade's way, not in all directions. For that moment it LIGHTS things: his armour on that side, the
   floor under it, whoever is struck (flat, hard-edged light, not a glow). What it hits burns with the same fire.
   The whirl with it: a wheel of fire that leaves a ring of flames standing. The leap: it comes down with the fire behind it.
2. ONE FIRE MELD: ERUPTION (read godot/scripts/melds.gd and fx_melds3.gd for what it does, and keep that): where he strikes the
   floor cracks along the way of the cut, glows from below, heaves, and bursts: slabs of floor thrown up black against the fire, a
   column that leans the way he struck, falling stones that glow and go dark, a pool of fire with a dark crust that breaks.
3. FIRE THAT IS ALREADY RIGHT to learn from: `art/stoker-anew` (docs/audit/2026-12-23/stoker-anew/keys.png: the shovel's sheet of
   coals, the jet, the flames standing on the floor) and the salt worm's light. Fire is a body with an inside and an edge, no two
   flames alike, never one little flame stamped many times, never popcorn, no smooth glow.
4. The friend's colour stays readable: the blade itself stays cyan, his own edge too; pink and gold glows are the enemy's, so his
   fire is orange and white with dark smoke, and lies on his side of the blow.
5. It is made as A KIT for all that will follow: painted parts with a way to lay them along a path, on a floor, on a body; written
   down in docs/audit/2026-12-23/attacks/KIT.md so that ten helpers can make ice, lightning, venom, blood, stone, steel and smoke with
   it. Its cost measured: pictures in memory (the fire kit at most 6 MB), draw calls in a crowd of twelve struck at once, script time
   a frame. Fifteen struck at once must still be readable: the picture must not become a wall of orange.
6. Switch `FIRE_ANEW` (`--fireanew=1`), off.

REPORT 3: **"FIRE: STILLS"**: fire.png: the strike with Flame on each of the three cuts, the whirl, the leap, Eruption in five moments;
today above, new below. Then WAIT for my word.
REPORT 4: **"FIRE: DONE"**: fire.mp4 (about 45 s, sound): strike with Flame today | new, whirl, leap, Eruption today | new, on an empty
floor at full and half speed; then both in a fight against a pack.

## Look before you report

Ten pictures a second round every blow: does the sheet start where the blade starts, run the way it runs, lean as it leans, end where it
ends, from all eight sides? Would somebody show this to a friend? If not, make it bigger and simpler before you report.
