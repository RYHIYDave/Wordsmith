# THE WORDSMITH'S FACE

## The job in one sentence
In the town the wordsmith speaks in a panel at the foot of the screen (`godot/scripts/talk_panel.gd`); his picture in it is the town's
small figure four times enlarged, coarse, a face nobody can read. Paint him a bust of his own that PLAYS his lines.

## Why
The owner, 25 December: “I'd like the wordsmith to really gamify the explanation of what to do.  Change the gate to a portal, you go
through the portal and do any of these random levels.  Really tongue in cheek.” And of the portal: “It's really nice.  Just make sure
everything else doesn't suck standing next to it”. His 47 lines are chosen by the owner one by one (`godot/assets/story/town_talk.json`
on feat/portal-run). They are deadpan: a calm old man who has sent a great many heroes in there, sells it as good news, has money on it,
and never laughs at his own joke. The joke falls on the last words; there his face does ONE small thing. That small thing is this job.

## He is the same man
The owner's yes of 8 October: `docs/mockups/wordsmith/README.md`, `docs/mockups/app_icon/wordsmith_bust_1024.png`,
`docs/mockups/townsfolk/README.md` and its pictures; and as he stands in the town painted anew (`--townanew=1`, the painter is
`src/art/smith3.ts` and the town's anew painters). Teal cowl, up; teal mantle; night-blue robe; a long white beard and heavy white
brows; eyes that burn cyan; runes along the cowl's edge and one on his brow. No staff, no hat, no glasses. Ancient and mighty, a little
stooped, dry. NOT a gnome, not Santa, not a monk, not a wizard out of a film, nobody real. His cowl is wide and open and its point hangs
BACK: it never stands up as a cone. His eyes burn, but they have a LOOK: a brighter middle, so that one sees at the phone's size where he
looks; no round white startled eyes. If a hand comes in, it is a man's hand: palm, thumb, four fingers, a wrist (HELPERS on hands).

## How it is painted
The style of the new heroes (HELPERS 46, with the table of numbers and `docs/audit/2026-12-25/tools/patches.py`): large calm planes, each
stuff in three to five clear tones a good step apart, a dark line only where one form lies over another, no specks, no stripes, no thin
strokes; the beard in five to eight broad locks, not in hairs. Light from the upper left, a cool night; the portal's cyan as a rim from
the side where the wheel stands. As fine as the town behind the panel (measure how large a dot of the town is on the phone and take the
same), never coarser than the panel's letters. Head and shoulders fill his window (162 by 180 of the panel's units); the cowl may stand
over the window's upper edge if that looks better: try it. A dark, quiet ground behind him, his ring of stones as two or three shapes at
most.

## Six looks
Each a painting of its own, not one face with other eyes; each readable in one glance at the phone's size:
1. STRAIGHT AT YOU: calm, brows level. His everyday face.
2. ONE BROW UP: head a little to the side. (“Great, it just opened up. Again.”)
3. THE SIDELONG LOOK: his eyes go to the portal and stay there a moment too long. (“so you might want to stand back a little.”)
4. THE SHRUG: one open hand comes up beside the beard, shoulder and brow go with it. (“If you don't, you live there now. Briefly.”)
5. HE SIZES YOU UP: eyes from your head down to your boots. (“After that, I'm selling your boots.”)
6. PLEASED WITH HIMSELF: eyes two narrow slits, the beard lifts a little at one corner. Never a grin, never teeth. (“Every fifth level is
   a BIG boss. Same idea, more screaming.”)

## First only the picture, then stop
One page, 2000 wide, for the owner, no more words on it than the names of the looks:
- above: the panel as it will stand on the phone (1266 by 585, whole screen, the town and the wheel behind it), once as it is today and
  once with the new bust, the same line;
- below: the six looks in the panel with the line of each, and under each the bust three times enlarged.
Look at it yourself first at the phone's size, one look after another, covering the text: can one tell the six apart? Would you laugh a
little at number 4? Then seven times enlarged: is it a face one likes to look at, nothing weird about eyes, nose, mouth, hand?
Commit the pictures and the painter with the first line **THE WORDSMITH'S FACE: SIX LOOKS**, then end your turn and wait: the owner
sees it before any more is made.
(What comes after his yes, so that you build for it now: the way into and out of each look, blinking, beard and moustache moving while the
line comes, still when it is out; which look belongs to which line stands in town_talk.json beside the line; then the armourer, the
mystic and the stranger in the same way.)

## Where things are, and whose
Base: feat/portal-run f40bed3e17f80282e4ae0f26e021f189cb6be000. Another helper works on that branch now (talk_panel.gd, town_talk.gd,
town_talk.json): your painter, bake and faces are files of your own (`src/art/talk_faces.ts`, `godot/scripts/talk_faces.gd`,
`godot/assets/talk/`), and in talk_panel.gd you change only `_show_him`, a few lines behind a switch TALK_FACES that is off.
All his looks together under 1 MB. To see the panel in the running game: `godot/scripts/check_portal_run.gd` and
`tools/portal_whole.sh` on that branch show how the town with the wheel and the first talk are started.

## Rules
docs/art/RULEBOOK.md stands above everything. HELPERS.md: 0 to 5, 36 to 47. No words, letters or signs on him that are real runes of any
group; his runes are the game's own (`src/art/` rune shapes of the Lexicon). Nothing that names the owner goes into the repository.
