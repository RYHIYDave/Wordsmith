# THE RANGER'S SIX ANIMALS, PAINTED ANEW

Branch `art/ranger-animals`, from the joining of 26 December. Read first: docs/audit/2026-12-23/HELPERS.md on the branch `claude/happy-shannon-jfjx0w`, above all sections 9, 28, 46, 47, 48 and 49.

## Why
The Ranger has his new paint and the owner's yes. His animals (talents: a hawk, a snake or a wolf; a bat, a fox or a tortoise) still have October's: beside him the hawk is a brown
stripe, the wolf a heap of grey balls full of specks, the snake a caterpillar. The owner's rule, in his words: "I like it but if you’re going to update the visuals of one part of something
you’re going to have to update all of it." The Ranger is one of the three free heroes: most players meet these six.

## What stays (his picks of October, locked)
- The six kinds, their colours by nature, their names, what each bite gives (the hawk marks, the snake poisons, the wolf holds, the bat heals, the fox gives speed, the tortoise a shield).
- Their beats: src/art/companions_art_moves.ts (the hawk climbs, mantles its wings, stoops with its talons; the snake draws back into a tight S and strikes; the wolf crouches with its ears
  flat and snaps; the bat hangs, drops and clings; the fox rears and pounces nose first; the tortoise keeps up with him with long lifted strides). godot/assets/companions/companions.json
  has the lists, the lengths, the moment of the bite: they stay as they are, so no rule of the game changes.
- Friend is cyan: the thin cyan edge, the gift in cyan. Nothing pink, nothing gold.
- His words of October: "They’re a little shapey"; "Bird wings and bat wings are not stiff.  They curve while flapping.  And I’d like the snake bite animation to be a bit bigger.  Like a big
  fang bite to really show off the poison"; of the tortoise: "Keep up with me".

## What becomes new: all of the drawing
"Updated" means a NEW DRAWING in the new style, never new colours on the old one. Sculpt each of the six again with what the new heroes are made with (src/art/anew_solid.ts: Solid7, paint7,
ramp7; src/art/ranger_anew.ts for his own greens and leather) and paint them as he is painted: large calm planes, each stuff in three to five clear tones a good step apart, a dark line only
where one form lies over another, hard light from the upper left, shade with a colour in it. NO SPECKS FOR FUR, no single hairs, no scales as noise: fur is three or four big locks with a clean edge
where it matters (ruff, brush, chest). Count with docs/audit/2026-12-25/tools/patches.py: least 5 dots together, at most 45 of 100 neighbours of another colour.

ONE THING PER ANIMAL THAT ONE SEES FIRST, at the phone's size:
- HAWK: a hooked beak under a hard brow and broad, bent wings with five fingers at their tips. Never a flat stripe: from every side one sees the breast or the back AND at least one wing broad. The wing bends in the
  beat: the hand comes after the arm, the tip last.
- SNAKE: thick, two real bends, the head raised and as broad as a fist; black bands as six or seven clean rings, a yellow throat. THE BITE IS THE BIG ONE: the jaws open as wide as its head is long, two long
  fangs, the whole front half shoots out.
- WOLF: a deep chest, a mane that stands up, lean behind, long legs; the head low in front of the shoulders. A lope with a moment when no paw is on the ground.
- BAT: ears as large as its head, wings as sails between three long bones, bent like a hand.
- FOX: the brush as big as its body, black stockings, white chest; light on its feet, never a small wolf.
- TORTOISE: a high dome of seven or eight large plates with a warm heart in each, a stubborn old face, strong forelegs. Never a stone, a helmet or a pie.

Ask of each, also as a flat black shape and from behind: what would a child say it is?

## Sides
Four real drawings each (front left, front right, back left, back right), none mirrored: the light stays at the upper left. Today only two are drawn. In memory at most twice today's, on disk under 0.7 MB together.
Size: the figure on the screen as today or up to a seventh larger; wolf and tortoise the biggest, never higher than his hip.

## What belongs to them
- The six gifts in cyan (mark, venom, jaws, drawn drops, wind, shell): real shapes with a body and a crisp stepped edge, two or three tones; no dust of single dots, no thin lines. Short: under a third of a second.
- Their six icons on the TALENTS page and the picker's cards: if they are the old paint, new ones out of the same sculpts.
- Their shadows.
- A switch `COMPANIONS_ANEW` (off), `--animalsanew=1`; on the test page it goes with the row of the heroes' new paint. The old files stay where they are.

## Steps
1. "ANIMALS: THEY STAND" (a commit whose first line is exactly that, eight lines or more, numbers in it): `docs/audit/2026-12-26/ranger-animals/1_the_six.jpg`: all six beside the new Ranger, five times enlarged, from
   the four sides; `2_in_the_fight.jpg`: two pictures out of the running game at the phone's size, twice enlarged, on two of the new floors (one bright, one dark) in a real crowd of the repainted monsters, the Ranger with two of
   them. Push it, then GO STRAIGHT ON; I answer when I have looked.
2. The lists (stand, go, bite) at 30 pictures a second from four sides, the gifts, the icons.
3. "ANIMALS: DONE": a film of 16 to 20 seconds, the true game at its own speed: he fights a crowd, first with hawk and fox, then with wolf and bat, then with snake and tortoise; every bite seen once clearly; no
   captions, no page, no numbers, the game's own sounds, about -17 LUFS, under 11 MB. And one sheet with a picture of every bite's great moment, five times enlarged.
Checks: the game starts and plays with the switch off exactly as before (picture against picture on one floor) and on without a script error; the six bites land when they landed; frames' cost with two of them.

## What fails
A caterpillar, a stripe, a ball with legs, a sheep, a raccoon, a rug; wings like boards; anything that floats without wings; a tail that passes through a leg; paws that slide on the ground; a second hero in the picture
(they are his helpers: he stays the one the eye finds first).
