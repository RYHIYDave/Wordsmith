# A HERO PAINTED ANEW, AT THE LEVEL OF THE SALT WORM (one hero a helper: your prompt says which)

## Why
The owner has seen the salt worm, the last boss of the desert. He says it looks so good that it makes the rest of the game look bad. Asked in effect where to
begin, his words were: “Try the weakest looking class characters”. The six playable heroes were laid side by side: the three free ones are the weakest, the
Ranger first, then the Mage, then the Warrior: flat plastic in two or three tones, ringed in dark ink, standing next to a creature with real light on it.

## The bar: look at it before anything else
    git fetch origin art/desert-salt-fight
    git show c8690076324a48ac28a3dad2145983b95cf01262:docs/audit/2026-12-23/salt/open.png > <your scratch folder>/open.png      (and burst.png, look.png)
    git show c8690076324a48ac28a3dad2145983b95cf01262:src/art/salt_worm.ts      (its head says how he is painted; `band`, `ramp` are in salt_flat.ts)
Enlarge a few pieces of him, 40 by 76 dots each (as big as a hero), six times: one from his plates, one from his crystals, one from the rim of his open mouth.
That is the test for this job: any such piece of him has a light side and a deep dark side, an edge of light, something throwing a shadow on something else, and
you can say what it is made of. A hero's 40 by 76 dots must hold as much. He is painted at the SAME grain as the heroes, so it is not a matter of finer dots.

What makes him good, in plain words:
1. ONE LIGHT, from the upper left, and it is obeyed: whole planes turn away from it into the dark. The dark side is really dark (a third of the figure at least).
2. HE THROWS SHADOWS ON HIMSELF, with a sharp edge.
3. SEVEN TONES A MATERIAL, AND THE COLOUR TURNS AS IT DARKENS: warm, pale light; shadows going to violet and indigo; none is only a darker or lighter version of
   its neighbour. Pure, loud colour stands in a small middle part, not over the whole surface.
4. EVERY MATERIAL ANSWERS LIGHT IN ITS OWN WAY: glaze, flesh, crystal, horn. You would know them in black and white.
5. FLAT PIECES WITH EDGES, not balloons: a plane, an edge, the next plane. Small chips and nicks where things are used.
6. HARDLY ANY INK. The shape is made by light against dark. A dark line stands only in a real gap.
7. BIG SHAPES FIRST: from across the room one still sees at once what he is.

## What stays: his own words
- “I don’t want them to lose the aesthetic or the flavor that they currently have” (6 Nov, of the first three heroes). It is the same person, in the same
  things, in the same family of colours, known at first sight by somebody who has played them for two months.
- NOTHING IS RE-POSED. When a stance was once changed for the length of a leg he said: “Just please do it right, I don’t want to have to correct every single one
  of these because we made a minuscule change to the leg length”; and of a changed run: “all that time and you screwed up his run.  why is he high stepping with
  his knees up?” The bones, the lengths, the stance, the run, every move, every frame's time and where hands and weapon are: today's, exactly.
- The hero's height, the head a third bigger than life, two picture dots to a game pixel, eight sides each truly turned, never mirrored.
- The one-dot edge of the friend's cyan round the whole figure, and the cyan glow of what glows today; nothing pink or gold may glow on a hero.
- The gameplay read: at the phone's size, in a crowd, on a dark floor and on a light one, he is found at once. Bold shapes; the detail serves the light.

## What changes: everything about how the hero is painted
A true solid over the same bones, painted by a NEW painter of its own (src/art/<hero>_anew.ts) that takes exactly what today's painter takes (the posed skeleton, the
side, what trails behind) and gives back exactly what it gives (its anchors, lights, tails, the weapon's points), so that later every list of the hero can be baked
through it without touching a move. Today's painters: ranger_up.ts paintRangerUp, mage_up.ts paintMageUp, warrior_up.ts paintWarriorUp; the tool under them:
src/dev/sculpt.ts. Take from them what helps; do not start from their colours or their five tones. A switch in it, off.
- CLOTHES ARE CLOTHES: cut, sewn, with thickness at the hem, hanging from where they are fastened, pulled where they are belted, three to five big folds that follow
  the pose, not speckle. Leather with a worn, lighter edge and a dark crease at ankle and elbow. Felt that dents. Steel in planes, with one hard glint and the
  colours of what is round it. Wood with a grain and a grip bound in cord. Straps go round and are buckled. No limb is a tube, no shoulder a ball.
- THE FACE is the first thing seen: brow, nose, cheekbone, jaw in light and shadow; the hat's or helm's shadow falls on it with a sharp edge; eyes that look
  somewhere, one or two dots each. No mask of a face, no white bars for eyes.
- HANDS with a thumb and knuckles that close round the weapon.
- FEET: a boot with heel, instep and toe from every side, also from in front (today a foot seen from in front ends in a spike).
- THE WEAPON'S LIGHT FALLS ON ITS BEARER: a little cyan on the nearer planes of glove, chin, chest, softly stepped, never a haze.
- HIS OWN SHADOWS: head on shoulder, arm on chest, cloak on legs.
- INK ONLY IN GAPS. On the lit side no dark line between two parts. (The rulebook: “No black outlines”: a thin seam of deep indigo where one part ends in front of
  another.)
- A LITTLE LIFE: where a thing has been used it is worn; a mend, a nick, one thing in the belt. Few, well placed. No trinkets heaped up.

## Each hero, and what is weak today (seen at nine times the size)
THE RANGER. The Feather-cap Scout the owner picked: a wide soft teal cap with a long glowing feather (the game hangs the feather itself: tails), a bare face with a
brown moustache (“10 for ranger but a brown mustache”), a pink neckerchief, a green laced jerkin whose skirt is cut into points, green sleeves, leather bracers and
gloves, dark hose, tall soft boots with turned cuffs, a short teal cloak, a quiver of glowing fletchings, a long indigo bow with a cyan string. Lean, light on his
feet: he “needs to be to stay quiet in the forest”. WEAK: the cap is a flat bean bag; two white bars for eyes and no face round them; the sleeves neon green tubes;
the jerkin without a fold; the cloak a flat sheet; boots of rubber; the bow a bent strip. Let him look like a man who sleeps outdoors: wool, waxed leather, felt.
THE MAGE. The battle mage: “its going to be the battle mage i can already tell”: a tall pointed purple hat whose tip has fallen over backward, a wide brim, the band
of light round it; her face bare and in the light, her eyes DARK, no glow in them; pink hair in two braids brought forward from behind her ears (their ends are the
game's); a ragged teal cape; a purple bodice closed on a line of light, a short robe with a hem of light, a broad belt with a cyan buckle and a pouch; steel on her
forearms, plum gloves; dark hose, tall plum boots with a cuff; an indigo staff with a long crystal over a cross-bar of steel. She is wild, only just in control.
WEAK: the hat a smooth plastic cone; the face a brown patch with two dots; the braids pink lumps; the robe speckle instead of folds; the boots tubes; the staff
a flat strip; the crystal, the brightest thing in the picture, lights nothing. A woman's face, young, sharp, not a doll's; and not the face of the others.
THE WARRIOR. The Scarf Knight: a hounskull bascinet drawn up to a point, the beaked visor with its breathing holes, an eye in each slit (“Yes, ship it” after three
tries: keep its form to the dot, paint it better), an aventail of mail, a red tabard over mail with its skirt cut into points, a dark red scarf (its two ends are the game's), layered steel on
shoulders, elbows, forearms, knees and shins, plum gloves and belt with a cyan buckle, pointed steel shoes, a great sword whose blade glows cyan. Broad and heavy.
WEAK: the shoulders are balls, the arms and shins tubes of lilac plastic, the tabard flat strips, the mail not to be seen. Steel that has been hit: planes,
ridges, rivets, dents, dark leather under it, dirt at the hem.

## This step: STILLS, one version only
All in docs/audit/2026-12-23/heroes/ :
1. <hero>_anew.png: TODAY above, NEW below, his eight sides in his standing guard, six times enlarged, the same plain dark ground; and at the right one of each
   at twelve times. Words on it: TODAY, NEW. Nothing else.
2. <hero>_moves.png: ten moments of his own moves, NEW only, six times: two of the run, his tap from wind-up to follow-through (three), his hold (two), struck, the
   roll or swipe, the last picture of the fall. They show that the painter holds in any pose, not only standing.
3. <hero>_phone.png: from the running game at the phone's size (1266 x 585, touch), TODAY left and NEW right, the same moment: on floor 1 in a crowd, and on a light
   floor (6 or 7). For this only the lists these moments need are baked into a copy of his files, laid in behind the switch.
Look at them yourself at one, two and six times, beside the worm's pieces, by section 4 and 8 of the helpers' page. Then ask: if he stood beside the worm, would one
still say he comes from another, cheaper game? If yes, it is not done. If the painting is right and the DESIGN is what holds him back (a shape, a colour), say so in
the report in three lines at most, and what you would change; do not change it.
Not one speck of noise as a stand-in for cloth. Not darker and muddier: a hero is brighter than the floor. Not smooth: hard steps between tones, dithering only where two
tones meet on a big soft surface.

## The report
The message of your last commit, its first line exactly "<HERO> ANEW: STILLS" (THE RANGER ANEW: STILLS). In it: what was done, what is still weak, how long one frame
takes to paint, what a whole bake of him would be (frames, minutes, megabytes on disk and in memory, against today's), and WHAT ELSE HANGS ON HIS PAINTER: the class cards,
the doll in the inventory, his unique weapons' and skins' own pictures (godot/assets/heroes, godot/assets/looks), the arrival's scene, the store's pictures: a list, nothing changed.
Then end your turn; the answer comes as a message. No whole bake before that.
