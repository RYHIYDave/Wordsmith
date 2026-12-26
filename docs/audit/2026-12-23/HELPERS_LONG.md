> THE LONG PAGE. Since 26 December 2026 the short one, HELPERS.md beside this file, comes first and counts; here stand all sections 0 to 49 with every example.

# Helpers: read this whole page first

One helper, one job, one branch. Your brief says what to make; this page says how, and it is the same for everyone. Where the two
differ, the brief wins.

## 0. READ THIS FIRST: HIS RULEBOOK LEADS, THE THEME DECIDES (the owner, 24 December, 11:15 to 12:34)

The art rulebook is `docs/art/RULEBOOK.md`. It is his and it stands above this page: read its Pillars, Colour, Heroes, Monsters, Places before you paint. Where this page says something else, the rulebook is right.

His words of today, newest first. Of a golem I had ordered with violet rock, a glowing belly, rust and bright green: "I like the shape.  The color is bad.  You're losing the vision and path and forcing things that I've said I've liked into places they shouldn't be.  Trust yourself, make things thematic, follow the rules."  Of a boss's teeth: "The quality, the actual detail of the drawing has dropped significantly.  Just look at the teeth.  One of them is a triangle and a square.  That's it.  Come on, you're cutting corners on quality and it shows".  And "Definitely not flatter".

1. **ASK FIRST: WHO IS HE, WHERE DOES HE LIVE, WHAT IS HE MADE OF?** Three lines on paper before the first dot. Everything else follows from them: shape, stuff, colour, what he does with his hands. A quarry golem is a piece of that quarry which got up. A swamp thing is mud, algae and drowned wood. A palace guard is silver and cloth of that palace.
2. **HIS COLOURS ARE HIS PLACE'S.** Take the inks of the floor he lives on (its painter in src/art, the table RAMPS) and of the stuff he is made of, light and shade as they fall there. He stands out by his shape, by a clearer light and shade than the floor has, and by the one-pixel pink edge; not by foreign colours.
3. **WHAT THE OWNER LOVED IN ONE THING IS NO RECIPE FOR THE NEXT.** No violet stone because the worm is violet, no fire in the belly because the Stoker has a furnace, no second blue light from behind, no rust, no crystals, unless this one's own story asks for it. The Stoker is the measure of how WELL a thing is made, not of what it is made of.
4. **GLOWS ARE RESERVED** (rulebook, Colour 3): on an enemy only eyes, runes and enemy fire glow, hot pink burning to gold. A real fire is orange, and only where there is a real fire. Nothing on a monster glows cyan.
5. **NO PART IS A PLAIN SHAPE.** Go over the figure part by part, enlarged, and ask of each: what is drawn here? A tooth swells where it leaves the gum, it curves, it has a ridge and a hollow flank, a stained root, a crack. A cut stone has drill marks along one edge, a broken face, knocked-off corners. A plank has grain, a nail, a split end. No two alike.
6. **NEVER FLATTER.** Large forms turn from light into a real dark through as many steps as they need, in clean patches, crisp, no soft gradient, no smooth computer-render shine.
7. **BOLD FIRST** (rulebook, Pillar 2): half shut eyes see one clear figure in three or four patches. Then the drawing goes on top. Both.
8. **THE TESTS:** (a) set him into a picture of his own floor, in its light and in its shade: does he look as if he had always been there? (b) cut six places of 40 by 40 dots out of him, eight times enlarged: does each one still tell what it is?
9. **TWO THAT CAME OUT RIGHT TODAY, look at them:** the Drowned Eye in the inks and the two lights of his own swamp, with the owner's yes (docs/audit/2026-12-24/eye-look/approved.jpg on this branch); the quarry golem, a hill of the quarry's own stone, turf and pine (art/golem-right 458f6010b, docs/audit/2026-12-24/golem-right/moves.jpg; its shape has the owner's yes).

## 1. The game

- Wordsmith is a phone action RPG in Godot 4.7.2: `godot/`. `src/`, `tools/` and `tests/` are TypeScript: the painters and the data
  tools. Every monster, boss, place and effect is painted by code in `src/art` and baked into files Godot loads. The browser game that
  code once was is retired: change nothing in it for its own sake.
- The rules: `docs/gameplay/RULEBOOK.md`, `docs/art/RULEBOOK.md`, `docs/art/ATTACK_STANDARD.md`. You follow them; you never change them.
- `docs/handoff.md`, `docs/NEXT_VERSION.md` and `docs/DESIGN_NOTES.md` are old (November). Trust the code.

## 2. How you work

- Alone: no helper agents, no workflows. No message to anyone. No pull request. NO PAID GENERATION of any kind (ElevenLabs or any
  other): sounds come from the game's own files.
- Few steps: several commands in one call, output cut short, one contact sheet instead of many pictures. Reading is dear: search for
  the lines you need, do not open whole files.
- FIRST CALL, both in the background: `npm install --no-package-lock` (`npm ci` cannot run here) and
  `godot --headless --path godot --import` (ten to eighteen minutes on a fresh machine). Read while they run.
- Push to your own branch only, and often: the machine can be taken away at any time. Code in commits of its own, pictures and films
  in others (films never go into the release). Each message at most five lines, except the report.
- ONE version of anything: no "three strengths", no variants to pick from, unless the brief asks for two.
- The same thing failing twice: stop, push what there is, say so. No third try.
- If the brief says something that turns out not to be so in the code, say it in the report with the file and the line, and do what
  the brief means rather than what it says.
- A step ends with a push and with YOUR TURN ENDED. The report is the message of the last commit, ten lines or more, its first line
  as the brief says: what each picture shows; what you decided and why; the checks with their own printed last lines; what is still
  weak; what you did not check; the names of the switches; the files the next person must know; the time you took.

## 3. Running it

- A check or a picture run (`--only=` names the check; the list is in `godot/scripts/main.gd`):
  `timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=<check> --shots=<ABSOLUTE dir> --phone=1266x585 --touch=1`
- A film with sound: the same with `--write-movie <file>.avi` before the `--`, then ffmpeg to mp4 (1266 x 584). A boss's entrance:
  `tools/boss_intro_film.sh <kind> <out dir>`.
- `WS_LAYING=<name>` picks one of a floor's layings (`godot/assets/newfloor/layouts.json`), for checks and films only.
- `npx tsc --noEmit -p tsconfig.json` has old errors of its own: yours must add none. Tests: `node --import tsx --test
  tests/<file>.test.ts`, only the files your work touches. NEVER the whole suite. Test what your change is about, and stop once it is
  known to work.
- ANYTHING NEW IS BEHIND A SWITCH THAT IS OFF: `static var NAME := false`, and `--name=1` read in `main.gd` beside the others. With the
  switch off the game must be the same as before.

## 4. THE GATE: hold every picture against this before you push it

1. ONE SECOND. Would a stranger, shown it for one second on a phone, say what it is and what is happening? And what ELSE could they
   take it for? Nothing works at or near the hips: it has been taken for something it was not.
2. "As big and wild and kinetic and weighty as possible": a notch too high rather than a notch too low. The body does the move: feet,
   hips, back, shoulder, then the arm, the weapon last and furthest. A freeze, a kick of the camera and a flash do not save a weak move.
   A mend never makes a move smaller.
3. The big thing in the big moment is seen broad, lit and whole: never edge on, never cut off by its picture's own edge, never dark on
   dark, never lost behind a bright light.
4. Work and weight take their time; only the blow is quick.
5. NOTHING PASSES THROUGH ANYTHING: cloth, legs, arms, hair, boots, shields, walls. Every hand is on the end of a wrist and closed round
   what it holds; no wrist turns round on itself; every foot stands on the floor, not under it, not over it, not sliding.
6. A body holds things as a body would. Nothing is turned to the camera only so that it can be seen. What his own body would hide in
   life is not a fault.
7. Seen before and sent back: arms held level (a crucifix); hands hanging low (an ape); a head that wobbles on its neck; a lump on a
   back; a lean seen from the front (it folds him up: turn him to the side); a weapon that waggles while he runs.
8. A monster has four true facings and a boss eight, each painted; nothing is mirrored so that a weapon changes hands.
9. What glows on a friend is cyan. Pink and gold glows are the enemy's.
10. Look at the fast moments FRAME BY FRAME, and at everything in the picture: the edges, the screen's own buttons and bars, what stands
    behind, what is drawn over what.
11. A picture for the owner shows what the phone shows: `--phone=1266x585 --touch=1`, the real camera, the real light.
12. Would you bet on a yes? If not, mend it once, then say what is still weak. Never send a piece you would not bet on as if it were done.

## 5. The phone

- No picture over 4,096 dots a side. Memory counts: nothing painted twice, short loops, what is only seen once gets a picture of its
  own and not a place in every frame of something else. Say in the report what your work adds, in pictures and megabytes.
- It has to run at 60 frames a second on a middling Android phone: no light, shader or particle count without a thought for that.

## 6. Never

- Never commit `package-lock.json`, `node_modules`, a stray `.uid` file (a new script's own `.uid` is fine), or a film in a code commit.
- The repository is PUBLIC: nothing about the owner, the money, the plans or this way of working goes into it. Quote only words that
  already stand in the repository. What a brief marks PRIVATE stays out of files, commits and names.
- Never skip or switch off a test to get green. Never touch another boss's scene or fight. `BOSS_INTROS_ON_RETRY` stays false.
- Never merge into `main` or push to it. Never open a pull request.

## 7. For a boss's entrance: what the stage already does

- Three are made and on this branch: the Headsman (`boss_cines/headsman.gd`), the Chained One (`chained.gd`) and the Carrion Queen
  (`queen.gd`, behind her own switch). The Queen's is the best model of a boss WITHOUT a gate, and the bar for the great moment: broad,
  lit, edge to edge, held for most of a second.
- Keys that are there (the header of `boss_cine.gd` says each in a line): `switch` (your scene's own static var, off), `meet` (no gate:
  the scene begins at so many tiles), `walk` (the hero walks to a mark), `cam` (the camera is yours), `open` and `flips` (for the check),
  `no_ring`, `hero_out`, `tall`, `line_at`, `breath`. Use them before you add one. A new key: small, plain, off by default, one line in
  the header.
- Give your scene a `switch` of its own from the first commit, so that it can lie in the game unseen until it is wanted.
- Where the boss stands and what stands between him and the camera comes FIRST, in every live laying of his floor.
- The pictures: count what a scene adds in memory (width x height x 4 of every sheet). 40 to 65 MB is where the three are; let it go as
  the fight begins. More than that needs a reason in the report.
- No two scenes share an idea, and most of them do not strike the hero. Taken: the axe honed and held to the light; pillars pulled down;
  the shadow and the landing; bones that pour together; the thread and the man who sits up; a choir of echoes round a bowl; the wood that
  walks; the water that looks for you; the shout nobody hears; the herald yanked back by his tail and the
  rat made of rats; the eye in the lens and the theatre that claps; the name struck out; out through the mask's eyes; she who is behind
  you only in the glass; the grey that is wings; the thing on the King's chest; the shirt that fits; the hero drawn in ink and scratched
  out; your word bent on the saddle; the old battlefield that walks.
- The great moment needs something that tells his SIZE: the hero small in the same picture. A light inside a body must light something
  outside it. Nothing (slabs, dust, a line of text, a name) stands before a face. A giant is never cut off by the picture's edge.
- The hero's life bar and the thumb's ring during scenes, his safety, and one size for the spoken line on the glass are being made once for
  all scenes on the branch fix/scene-safe: leave them alone.

- THE ENTRANCE MUST NOT MAKE THE BOSS OF THE FIGHT LOOK SMALL. The owner, on finished films, 22 Dec: “It’s very cool but it makes the
  actual boss look inadequate lol”; “Again very very cool but the boss is now lackluster”; “Nah it’s too big you’re ruining the boss as
  is”. The boss of the scene IS the boss of the fight: the same size, the same look, the same power. The camera may come close; the boss
  may not grow. TEST: the great moment beside the tenth second of his fight, both at the phone's size: would anyone be let down?
- ONE thing happens, in the hall, understood at first sight (“It’s just a little strange”): no chain of close-ups, no picture in a picture.
- Every joined entrance is on `feat/all-entrances`: start from its newest commit; keys and rules in docs/audit/2026-12-23/entrances/ALL.md and
  the last section of HOW_TO_ADD.md (`cam`, `meet`, `walks`, `line_gap`, `no_line`, `no_sound`, `hero_seen`, `gate_at`, `pair`, `head_at`).
- The hero's life bar and the thumb's mark are away in every scene (boss_cine.gd HERO_BAR_OFF, on by the owner's yes of 22 Dec); nothing can
  hurt him while a scene plays (scene_safe.gd). A tool or weapon keeps ONE size and ONE shape through its whole swing, and the body swings it.

## 8. What was sent back lately, so that it is not made again

- Water as arches or blocks with white caps: water is one long front, low and fast, with the sky or the rock lying in it. Foam is broken
  dots, never a white outline.
- Wind, light and speed as hard white lines or clean white circles: use dust in the ground's colours, torn edges, things that really fly.
- Fire or smoke as round beads on a string: torn tongues, different sizes, each with its own way.
- Eyes with whites and clean rings laid on a wing or a wall like stickers: a pattern is made of what it lies on (scales, feathers, stone).
- Many small figures of one tone that run together into a heap: near ones large, far ones small, gaps between, one or two clear against
  the ground.
- A face that could be taken for a mockery of any people (dark face, white-rimmed mouth, big teeth, turban; hooked nose; and so on):
  never, in any creature. Whoever is human has his face wrapped or shown with respect; a spirit's face is made of what it is made of.
- A spoken line too small to read, because the camera stood far off.
- A brown or grey shadow for something that is wet, hot or alive: it takes its colour from its light.
- A mend that makes a move smaller.
- Fire as round white popcorn; the trail of a fist or a blade as a smooth neon ribbon: torn sheets, two or three tones, gone in frames.
- A hole in rock drawn as a flat black shape standing on the floor; fallen rock as thirty clean equal bricks: broken edges, a few big
  slabs, the inside of the rock lit.
- Long cloth reared up like tentacles with something drooping from the end: cloth lies, slides, whips and falls.
- A figure alone on an empty dark ground that could be anywhere: give it the place it lives in and light on its face.
- Pink discs as eyes on white cheeks (a doll's blush). Cloth in one clean plastic colour.
- Fires, dust or props taller than the hero in front of him in a fight: low in the middle, high at the edges.
- A burst at a blow as a comic star with clean rays: two frames, torn, and it throws things that lie there.
- The boss at work far away and tiny as the scene begins: start close on what he is doing, then pull back.
- A light inside a body as a ring with a bright dot or a slit in the middle: it becomes an EYE. The same for a mouth drawn as a flat star
  with a bullseye: a mouth is a throat, leaves curled at different depths, the middle black.
- An animal on thin insect's legs: haunches, hocks, hooves or paws first, then the rest.
- Light as smooth smears, a clean ellipse or a thin even beam: blades in the game's dots with dark bars between, wide where they land.
- Gold or fire running along clean lines like a circuit board: poured metal, forking, thinner, dry in places.
- A giant's slam that looks as if he had fallen on hands and knees: one knee, one broad palm, the face up at the hero.
- A great rear or lunge seen from the front: it folds into a lump. Turn him to the side or nearly so.
- Something shown to the hero held low at the hips, the body stooped over it: at arm's length, shoulder height.
- Painted people on a wall with round white eyes in nearly black faces: painted as the old painters did it, the eye long, the skin red brown.
- A flood's front as white foam balls: a rolling mat of torn wood, reeds and stones. Water that stops at the hall's edge like a plate.
- A boss whose life stands still under blows: at the mark he rears up at once.
- A picture of somebody destroyed before the player has seen who it is: the face stays whole till last.
- Both of a pair, or a boss and his name, at the middle of the picture where no other scene has it: the name stands low, as everywhere.
- A boss changing sides in one frame as his fight takes over: the scene ends on the side the fight begins with.
- Cracks in a floor as a black scribble, a furrow like a tyre's track, a sound frozen like a sound recorder's picture: a crack has depth,
  edges and pieces that tilt; a furrow swells and falls in; a voice is grown of ice.
- The boss's own storm of cloth, dust or wings in front of the hero for more than a blink: low before him, high behind him.
- A field of great things (wrecks, bones, ruins) set out in rows like a shop window: clusters, big ones near, gaps, some half buried.
- A great claw or fist on a thin stalk: the arm that carries it is as heavy as what it carries.
- Evening light turned lemon green: gold to red, blue in the shade. A horse on four posts: shoulder, knee, hock, fetlock, hoof.
- Something thrown (a pillow, a stone, a plate) as a clean light ellipse: corners, a torn seam, it turns over as it flies.
- A frame that jumps because the old picture of a figure is swapped for the new one and back: one figure through the whole scene.
- HOW IT IS SEEN IN TIME: enlarge the great moment two to four times before you push. Most of the faults above looked fine small.
- A push of films only, after a report, carries the result in its own first line too.
- A boss turned round, front to back, from one cut to the next while the hall stays the same. A cut where the size changes one frame before
  the place does (frames of empty floor). A name so long that it runs from edge to edge: leave out the words he carries.
- A brush, club or blade that is small in the hand, huge in the swing and small again: he saw it at once (“It’s a little wonky on the swing of
  the brush”).
- An army that reads as soldiers of a real people (tall felt caps, spiked helms and curved sabres together): nobody's real army is the enemy.
- Steam or smoke cut from the same sharp tongues as fire: it reads as ice. Rolling, soft-edged heaps, lighter at the top, gone upward.
- Men behind one slab of ice with a flat top read as men in a crate: each shield its own edge and boss, legs under it.

## 9. THE BAR HAS MOVED (23 Dec): the salt worm

The owner has seen the salt worm, the last boss of the desert, and says it looks so good that it makes the rest of the game look bad. From now on every NEW figure, boss, monster or great thing is held against him.
Look at him before you paint: c8690076324a48ac28a3dad2145983b95cf01262:docs/audit/2026-12-23/salt/open.png and burst.png; src/art/salt_worm.ts there says how he is painted; briefs/hero-anew.md beside this
page, "The bar", says in seven points what makes him good. In one breath: ONE light, and it is obeyed (a third of the figure is really dark); he throws sharp shadows on himself; seven tones a material, and the COLOUR
turns as it darkens; every material answers light in its own way; flat pieces with edges, no balloons and no tubes; hardly any ink; big shapes first.
A figure that is flat, plastic, tube-limbed, ringed in dark ink, or a thin jointed puppet does not pass, however well it moves.

And from his newest answers: a boss must be a BODY that does things itself (a small sitting figure with things waving round it: “Nope that’s bad”); wall pictures repeated over and over, all doing the same, are “Very repetitive”;
no paper, pages, books, letters or library anywhere in the look of things; a weapon that jumps from one way of being held to another without the movement between is seen at once.

SENT BACK IN THE NIGHT TO 23 DEC, so that it is not made again:
- A cowl, hood or cap that STANDS UP IN A POINT over a robe reads as a real hate group's hood, or as a gnome's or a witch's hat. Never, in no frame: the point is short, heavy cloth and always hangs (tools/cult_peak.ts on art/prison-cult looks through every frame).
- A smooth, long, white mask with holes is a film's ghost; a small white thing at the feet is a trinket; a half-round shield with hoops is a barrel; a wing or a far limb seen on its edge is a pole growing out of the head; a trunk, neck or tail with even rings is a hose.
- What is held must be SEEN to be held: the handle on both sides of the grip, the hand closed round it.
- At one times the FACE is read first: eyes and teeth large and whole, the brow cut back in the views the player mostly sees, the darkest place of the figure round them.
- In a place: green brass lying in a floor is a rug; a heap of broken white blocks under chains is no tomb; far buildings that dissolve into single dots are noise; shadows at even distances are a printed pattern. No two floors have the same light: their light is what they are known by.
- Captions in a film stand at the TOP, off the game's buttons.
- An explosion or a ring with an empty wedge in it. Organ pipes of unordered heights are logs, bamboo or gun barrels: the ORDER of the heights makes the organ. Sound shown as flames: sound in dust stands in clean ridges with bare ground between.
- The fallen as bright as the living, or as solid black scribbles: within a second two tones darker and colder, the enemy's pink edge gone, never black.
- What the owner chose about a face is a fact (a moustache is no beard, dark eyes are dark): look for it at one times.
- A keep, tower or town like a fairy tale's (thin blue spires with cones): this is a prison, a mountain, a ruin.
- A giant whose head is out of the picture while he strikes: the camera goes with him (further off, or up toward him), his face stays in.
- A film committed while it is still being written cannot be opened: play it back once before you push it.
- HOW DEADLY. A hero has one life now and may rise once a floor. A boss of floors 1 to 20: with the two hands of how_deadly.md (feat/one-life, docs/audit/2026-12-23/one-life/), six heroes, two fights each, the middling one falls in at most 1 of 12, the one who never
  dodges in at most 3 of 12 and never twice in a fight. A boss after floor 20: a good hand falls in at most 1 of 6, a careless one in at least 3 of 6. No single blow over 30% (after floor 20: 45%). Never by less life, or by smaller or slower moves: by clear warnings and by pauses.
- THE OUTLINE FIRST. Tall pipes, horns or spikes splayed over a narrow robe read as a HAND sticking out of the ground, five of them as its fingers. For every new figure: fill it with ONE flat colour, eight sides, at one times, and ask what it is before you paint it.
- A headdress, helmet or crown that is only a cap from behind, the neck bare under it: what is on a head is drawn from all eight sides.
- Dust and stones that stay: a carpet of outlined lumps in which boss and hero sink. Dust is back within half a second, a dozen stones a blow, none in front of a figure, no dark outline round them. Smoke as a heap of black balls with toothed rims: one torn shape, rags, thinning from its tail inward.
- Fire under a grate as a honeycomb of many-cornered cells is lava or dried mud: coal is lumps, dark crust, a few white-hot seams. A floor of one plain violet grey is no material; blotches on stone are camouflage cloth.
- A great hanging thing (a chandelier) that hides a fight: it thins to a third as soon as somebody is behind it. A shadow with barbs reads as roots or cracks.
- A place painted again keeps what the owner once picked it for (floor 4: its walls of bones, its lit niches). A skull as a pale blob with flat discs for eyes is a cartoon: deep relief, dark holes, a torn jaw.
- The enemy's pink as a bright line through the middle of a fight's ground: no warning can be read beside it.
- A boss who is whirled round to a front side in the frame he dies. A life bar or a word sign lying on a boss's face: his true height goes into the table of tops.
- With a new place switched on, the floor's traps and its waypoint must still be made (main.gd makes them only if the look's data has "traps" and "waypoint").
- A FIGURE PAINTED AGAIN KEEPS ITS HEIGHT AND ITS AGE. A short round hood over a pale robe was a child in a red cape; a cage a third bigger on a deeply bowed body was a lanky lad with a lantern on his head. A BIG HEAD MAKES A SMALL MAN: size goes into the legs, the back and the shoulders, never into the head. A bowed giant still looms: the hump of his shoulders is his highest point, his head hangs before his breast.
- Nobody the hero fights may read as a child, nor be called a boy, a kid or a child in a name, a check or a comment: grown proportions, a long neck, a small head. (The stores ask about it.)
- A hero, a boss or a crowd that is the brightest and the darkest thing at once: one black lump on one side of a figure reads as a hole in it. Iron's and leather's dark is a cold blue or violet tone with an edge of light, never black.
- You push only to the branch you were made with. A second ready commit goes in as the second parent of a commit on that same branch, never as a new branch.
- LATER THE SAME NIGHT: a coat with a wasp's waist over a closed skirt is a lady's ball gown; a coat split into two wide halves with a pale hem at the shin is a pair of cropped trousers. A smooth red ball of a hood on a thin neck, seen from behind, is a comic's masked hero; a hood's hanging peak with a thick root is an elephant's trunk. White strands on a white scalp are hair, no crown (a dark circlet and few, large splinters are one). A comb with a fringe of thin teeth is a handbag. A round gold mask with an open black grin is a pumpkin; a fat plume is a fox's brush. Dashed boxes and dotted fans on the floor are a plan, not a warning: a boss's warnings are made of his own trade (a surgeon's thread that sews itself into the boards, a floor that turns to glass, a window's light).
- What the owner has already passed in a boss (a death, a line, a face) stays, whatever a brief says: look it up at the head of src/art/<boss>.ts and in docs/DESIGN_NOTES.md, and say so if the brief forgot it.
- A black figure in a black room is a mask that floats: the place must put a light behind him.
- Too many lanterns in a mine are noon in a desert: pools of light with dark between them are what makes a deep place.
- A film is cut from ONE run: from two it shows two names of one boss and two lives.
- A `.gdignore` in a place's folder keeps it out of an exported game whole.
- Burning, chill and poison lay a coloured box over any figure whose pictures are one byte a dot, unless the mend of art/physician-anew (fx_figures.gd, fx_words7.gd) is in: see your figure burn once.
- MORNING OF 23 DEC: broad leaves standing round a head are a cabbage; a skirt that ends in leaves at the knee is a leaf skirt. A crown is a ring of thin, bare, dark stems with few points going UP, about a head and a half wide.
- A coat whose shaded side falls to black makes a black man with one red sleeve: a coloured cloth stays its colour in the shade (red to wine to plum). A heap of white and gold splinters on a chest takes the eye off the face. Two white discs for eyes stare. Pale boots lit by a lantern are bare feet.
- Cloth in flight: one long wave runs through the whole sheet and its hem is torn; posed straight out with a square hem it is a board. A banner laid flat along a lane is a carpet: it falls crooked, in folds, with its rod across one end. A wave's edge as a string of light dots is popcorn.
- Two moves with the same crown-and-slam at two speeds read as ONE move.
- A field of many small things all of one size (a hundred sprouts and flecks along eleven lanes) is a vegetable garden, and boss and hero are lost in it: few and big, the ground itself changes, what has struck is gone at once.
- A boss's death in the dark corner of his own room is not seen: the light goes to him, everything else goes dark.
- A film for the owner shows the phone's WHOLE picture (1266x584, --touch=1 --phone=1266x585): never a piece cut out of a wider one (buttons and map cut off), no life bar over the hero in an entrance (HERO_BAR_OFF on while filming).
- WHAT PASSED AT FIRST SIGHT, and why: the outline made first in one flat colour; one material that answers light like nothing else in the game (waxed cloth, chipped blue enamel, broken glass); warnings made of the boss's own trade (thread through boards, the red window's light on the floor, the floor turning to glass, the crown's own shadow); the story in the body (an old king bowed under the thing on his back); monsters that are hidden as something harmless among real harmless things (crabs among moss cushions); a tree that comes down across everybody with its shade first; a floor whose great thing says at one second who its boss is (a hall of marble heads, each face struck out with one black stroke).
- THE LIGHT IS WHAT MOVES A PLACE: windows' slabs that swing at the stroke of a clock, a wave of dark that runs down a hall when a crank is turned, lanterns that swing. One such thing a floor, slow, never behind a warning.
- THE SCALE (the owner, 23 Dec: “Something happened to the scale.  All the levels assets and block length got bigger.”): paving, wall blocks, pillars, doors, steps, niches, statues and every prop of a new place keep TODAY'S size against the hero (58 dots; a tile 64 by 32): a wall's block 9 to 11 dots high and 20 to 32 across, a paving stone half a tile, at most one. Only the floor's ONE great thing may be large. "Big shapes" means light and shadow, never the stones. The whole rule, its measure in the painters' numbers, a worked example and the proof asked for: docs/audit/2026-12-23/scale/THE_SCALE.md. EVERY look picture of a place is held against today's for the size of its stones first.
- LATER THE SAME DAY: a bright floor needs a good third of each screen in shade (dots under 110), middle value 110 to 150, long hard shadows; "noon" over white stone washes it out. Pale blue panes on a ground read as sheets of glass. Far cliffs need three depths, each paler and simpler. A great thing must never outsize the boss it announces.
- A wolf that is white, smooth and high on long thin legs is a greyhound. A big animal from behind or in front is nearly half as broad as it is long, its legs apart with light between them, or it is a post. A monster fine when enlarged and a scribble in a crowd of twenty: one clear shape, little black inside. A row of small animals along a wall is a printed border.
- THE DEAD MUST NOT LOOK LIKE THE LIVING: what is dead is flatter, paler and fewer (two or three pieces each, half way to the ground's colour), lies 1.5 s and sinks in half a second, at most about forty on the screen. A pepper of small black and white dots is dirt on the glass.
- Even rows of lit niches on an outer wall are the windows of a big house at night. The soft rim of the see-through window over a bright floor is a warm smudge: break it in the picture's own dots. Old flat paint left in a new place lies there like a tarpaulin. A see-through ribbon of one strength over a floor is laid on the picture.
- Two thin rags of a sleeve are knives or a claw; grey hair in facets with a roll at the ear is a judge's wig; a wisp of breath on a standing man is a cigarette.
- After a giant's entrance today's small boss must never follow in a film. In a war of two sides at most four stand at the hero at once. A boss's call stands ABOVE the signs of his words. A film's hero is played: he comes in from five or six tiles, steps out, stands off when things fly, never stands waiting. The drops lie over a boss's death: hold them back in the film and say so.

## 10. THE OWNER ON THE FIRST WHOLE FIGHT OF THE GREAT REPAINT (the Stoker, 23 Dec, late morning): IT HOLDS FOR EVERY BOSS

His words: “He moans way too much.  And he should have a metallic voice.  His swipe and the fire don’t start and move in the same direction.  And these animations aren’t as cool as I thought they would be.  He’s too slow.  And he only has two moves?”

1. BODY AND EFFECT ARE ONE MOTION. Fire, dust, claw marks, ink, light begin where the blade begins, in the same picture, and run with its edge: never ahead of it, never against it, never all at once.
   THE CAUSE THAT TIME: a figure painted from its true sides swings with its own right arm whichever way it faces, but in two of the four ways the rules still counted and marked it turned over, as in the days of mirrored pictures.
   The mend is LEFT AND RIGHT, commit 73f72c3ef9ccb56950475453eb49dc9cd0cccbd8 (its only parent is 72fd99b79d188b263d8a9ab0dac1c7d662820dc4). A branch made on feat/bosses-join does not have it: `git merge 73f72c3ef9ccb56950475453eb49dc9cd0cccbd8`.
   One conflict is known, act3/gking.gd: keep `1 if Anew.GKING_ANEW else hand_of(true, m.face, m.art)`. facings.gd TRUE_HAND stays on. Then:
   - every place in your own files that asks which hand a figure is drawn with asks Facings.hand(art, face) or Facings.truly(art), as the mend's other files do;
   - `--only=leftright --kinds=<your kinds>` (its head says how): no WRONG;
   - look at every sided move yourself, from four facings at least, ten pictures a second round the blow: blade and fire side by side.
2. THE VOICE IS RARE, AND IT IS OF HIS STUFF. One cry as he comes, one in his greatest blow or at half his life, one as he dies. Struck, he does not cry out: the blow rings on what he is made of (iron, stone, wood, chitin). A cry of pain at most three times in a fight, as each quarter of his life goes. A falling "ohhh" is a moan; an iron thing clangs, shrieks and whistles.
3. COOL. Before you film, hold each attack against his standing words: “as big and wild and kinetic and weighty as possible.  I’d rather it be a notch too high than a notch too low.” The whole body goes: feet leave the ground or tear along it, the back bends and whips, the weapon goes all the way round and drags the body after it. If nobody would show the move to a friend, it is not finished.
4. NO STANDING ABOUT. The wind-up is the slow part, the blow is quick, and the next thing begins while the last one is still settling. A boss who walks like a mower is boring.
5. BETTER THREE WILD MOVES THAN FIVE TAME ONES. Asked whether the Stoker should have five moves or fewer, his pick: “Fewer moves, but wilder”. Nobody adds moves to fill a number; each one must be big, wild and unlike the others at a glance. A boss with only two gets a third, the wildest. A film shows them all, none three times in a row.
6. THE REPORT CARRIES A TABLE: move | what the whole body does | how often in the film | seconds from its start to the blow | seconds until the next thing begins; and his walk against the hero's run, in tiles a second. The fight's rules, times and moves you do not change on your own: where they are too few or too slow, write in one line each what you would add or quicken; the owner is asked.
7. A mark on a breast in a disc is a badge. A round back of one blue with green patches is a globe. A head at or over the picture's upper edge, or under its own name's bar, is a head nobody sees. A body cut off by a straight line where a rock begins is broken: it goes behind the rock's own edge.
8. FLOORS, his words on the quarry: “I like the look, but some of the shadowed areas don’t look like they should be shaded.  And some of the floor textures are strange.  The dark L shapes are jarring”. Shade lies on walkable ground only where its thrower stands on the same phone screen, touches it, and is plainly taller than the ground it darkens; the rim of a drop throws none. No shallow sunk beds: they are read as dark L shapes. The paving is one clear laying: slabs of three sizes in rows, joints that meet in a T, neighbours one tone apart, no torn patches, no hatching across the joints, no wandering lines.
9. A CHANGE OF HOLD IS A CHANGE OF GRIP. His words on the Warden: “He has to switch from his downward grip if he’s going to drag his hammer behind him”. The other hand takes the weight, the hand opens, turns over and closes again, and one sees it.

## 11. A new look, not new paint; and what swings leaves its own path (the owner, 23 Dec, midday)

1. Of a boss painted anew with the body he had: "It's fine, but it's just a repaint. I'd like an updated look". So from now on every boss and
   hero painted anew gets a look of his own FROM THE OUTLINE UP: put his flat black outline beside today's; if they are the same shape,
   it is a repaint and goes back before it is shown. What stays is who he is and what the owner has once picked for him. Of the same
   boss's moves: "His moves need an update as well. I like them, but the visuals are lackluster": the moves' sights are made as big as the
   new body, while what they do stays.
2. Of a hero's new moves: "Again, the swipe doesn't follow the sword". Whoever swings anything: the swipe, the fire, the ink, the claws'
   tear is THE SHEET THE BLADE ITSELF SWEEPS, made from the blade's root and tip in every picture: it starts where the blade starts, runs the
   way it runs, leans as it leans, lies before or behind the body where the blade does, and ends where it ends. Never a ready-made
   crescent laid on the floor before him. The blade's path goes out with the pictures as numbers. (The heroes' own swipes are being made so on
   art/attacks-anew; do not touch fx.gd `_swing` yourselves.)

## 12. THE FOUR BIG BOSSES, and a body that hits (the owner, 23 Dec, 13:20 to 14:45)

His words, of the Censor painted anew: "I like his look but he needs much better moves and movement. Hes a big boss but has never fit the bill. He needs to
be a level above a normal boss. Same with the swamp eye, the fleshmancer, and the moth." Of the Moth's film: "It's good but I don't know what it's doing in the
fight? I see it throwing out other moths, but I don't know what the rest has to do with a moth." And then: "It doesn't need to do what I need it to be more
than like an amorphous blob that fires out along a block, a big rectangle of hitbox. You know what I mean?"

FOR EVERY BOSS from now on:
1. EVERY MOVE IS SOMETHING THIS CREATURE DOES. Show ten pictures of it, small and without sound, to somebody who has never seen the boss: he must be able to say what it is doing and why
   a moth, a wolf, a jailer would do that. If the answer is "it makes a shape on the floor", the move is out.
2. THE BODY HITS. A wing, a leg, a head, a tail, a tool in its hand, comes at the hero and strikes him where it is. What hurts has the shape and the place of what comes: the wing's sweep, the six feet,
   the length of the neck. No body that hangs in the middle and "fires" strips, rectangles and discs of floor. Things thrown are things he had.
3. THE WARNING IS THE BODY'S OWN WIND-UP and its shadow falling where it will strike, in the limb's own shape; the floor's mark only helps.
4. HE MOVES. After every second attack he is somewhere else; he crosses the hall, turns, climbs, lands; never a minute on one spot.

A LEVEL ABOVE, for the four who end every five floors (Fleshmancer 5, Drowned Eye 10, Censor 15, Moth 20):
5. THREE ACTS, and with each of them his body and the hall change for good; the hall at the end is not the hall of the beginning.
6. AT LEAST EIGHT MOVES (three in the first act, two or three new ones in each of the next), all of them unlike each other at a glance.
7. IN EVERY ACT ONE MOMENT one tells a friend about, that no other boss of this game has.
8. He uses the whole hall and the whole height of the picture. 90 to 150 seconds with a middling hand, and no longer from more life: from what he does.
9. An end that is a scene of its own, 4 to 6 seconds, out of what he is.
10. Plan first, drawn: the acts and the moves as pictures over the hall with the hero in them (as the Turnkey's three moves were); the owner sees that before anything is built.

## 13. THE STOKER IS THE BAR (the owner, 23 Dec, 14:51 and 14:57)

He saw the Stoker's second film and wrote: "That new stoker design is what I'm looking for in the whole roster of bosses. Those animations are looking really good."
Asked why, he said it himself: "I love the stoker because he's thematic, and his animations are very cool. They are visually appealing and strategically interesting. It's not because he has a
stomach that opens. The warden should do warden [things]."

THE THREE TESTS, his own, for every boss of this game, the finished ones too:
A. THEMATIC. Everything he does is what such a one would do. A stoker shovels coal, runs like an engine, blows off steam. A warden locks up, patrols, searches, lets out. Write down ten things yours would do in
   his life before the hero came in; the moves come from that list and from nowhere else.
B. VERY COOL TO LOOK AT. The whole body in every move, weight first and then speed; dragged round by his own swing, falling, sitting, shaking his head; what he does lights the hall and stays in it for a while.
C. STRATEGICALLY INTERESTING. Every move sets the player a small question with a clever answer, better than "step out of the mark": bait it, use it against him, get behind it, make him pay. The Stoker runs into
   the wall if you stand before it, and sits there dazed. Say for each move in one line: WHAT THE PLAYER WORKS OUT.

Look at him BEFORE you go on, frame by frame, and lay your own beside him:
git fetch origin art/stoker-anew
git show ebc159a8e3cf629fadf71bf2e1f5f6258ba0dda8:docs/audit/2026-12-23/stoker-anew/he_fights2.mp4 > <your scratch>/stoker.mp4
git show ebc159a8e3cf629fadf71bf2e1f5f6258ba0dda8:docs/audit/2026-12-23/stoker-anew/look.png > <your scratch>/stoker_look.png      (his painter: src/art/stoker_anew*.ts at the same commit)

What we see in him besides, to be found again in your boss's own way (never his fire, his shovel or his stove):
1. WHERE HIS OWN STORY GIVES HIM A LIGHT (a stoker his fire, a gaoler his lantern, the Drowned Eye his eye) it lights hall, floor and hero and changes with what he does. Who has none gets none: the hall's own light falls on him.
2. He pays for his great blows: stuck, winded, bent over himself for a second: a piece of acting, and the hero's chance.
3. The warning is his own stuff where it will fall: his shadow that grows, stone that cracks open, dust that jumps, a line he scratches. No dots, no dashes, no flat pink field, no glow that is not his.
4. He is quick: 2.8 tiles a second at a walk, a rush faster than the hero, 0.2 to 0.4 s between two moves.
5. His voice is rare and made for him. His end is a scene.

AND THE ONE THING HE WANTED CHANGED IN HIM: "He needs just a shovel slam. That fire spin happens too often." So for every boss:
6. ONE PLAIN EVERYDAY BLOW, quick to read, about half of all he does; the great moves are events: never the same one again within 14 seconds.

NOBODY DRAGS A WEAPON BEHIND HIM ANY MORE (the owner, 14:55, of the Warden's hammer: "let's just put to bed the dragging club trope so we don't have to worry about wrists anymore"): no boss, no monster, no hero.
Heavy things are carried on the shoulder or in both hands before the body, held as a man holds them, from every side.

STAGING OF A FIGHT'S FILM: the hero stands beside the boss, not between him and the camera; the film shows both from the side for most of the time. Loot falls only when the boss is gone. A struck boss flashes where the
blade lands, a third of him at most. Films for the owner: under 12 MB, 50 to 75 seconds.

## 14. HOW A FIGHT SOUNDS (the owner, 23 Dec, 15:34, of the Stag's whole film)

"He's good but the fight sounds like a bag of bolts being thrown on the floor."
None of us can hear. So a fight's sound is LISTED and MEASURED every time, before its film goes out.
What the bolts were: one borrowed file, the creak of an iron cage (f2_gibbet), taken for creaking wood, 40 times in 63 seconds: 37% of the energy of all effects, two thirds of
everything above 2,000 Hz. Besides it six slams in half a second for a raking hoof, and a clatter at the start of every move. 8.3 sounds a second in all, 3.1 of them his.

1. A SOUND IS WHAT THE THING IS MADE OF: wood for wood, wet cloth for wet cloth, metal only for metal. Before you borrow a file look up what it was made for (its name, the line that first played it).
2. The hero's own steps, swings and blows are about 3.6 a second in every fight, and stay. So a boss has at most 1.2 a second over the whole fight and all his helpers together 0.6; and there are
   moments in which he is not heard at all.
3. ONE ACT, ONE SOUND. Never three files at the same instant for one blow. Raking, scraping, trembling, spinning: one sound for the whole of it, not one for each stroke.
4. GREAT BLOWS ARE DEEP: more than half of their energy under 250 Hz (explode, monster_die_2, slam_1 played low). Bright files (centre above 2,500 Hz: shatter, atkBones, atkBite, crit_2,
   f2_gibbet, step_water_4) only where glass, bone or teeth are to be heard, and never two of them within a quarter of a second.
5. monster.gd plays ATK.get(kind, "atkBones") as an attack begins: a kind WITHOUT an entry rattles like loose bones at every move. Give yours an entry of its own, or an empty one.
6. Twelve effects play at once, no more: every new one beyond that cuts another short. Look for it in the list.
7. A wrong sound is worse than none.

WITH EVERY FIGHT'S FILM: sounds.json beside it ({t, name, file, pitch, db, who}); in the report one line: his sounds a second, his helpers', the five most often, and what
docs/audit/2026-12-23/sound/film_sound.py says of the film's sound track (centre at most about 1,000 Hz, at least 40% under 250 Hz, at most 10% above 3,000 Hz, -16 to -18.5 dB; the Stoker: 870, 50%, 7%).
WHAT THE GAME HAS NOT GOT: write it down in plain words, what is heard, how long, how deep ("one giant hoof in soft soil, half a second, very deep"). The main chat has it made. No helper generates anything.

## 15. THE FIGHT DRAWN FIRST; AND A WALK IS CALM

Five fights in a row were shown to the owner as DRAWINGS before a line of them was built (the Moth, the Drowned Eye's third act, the Censor, the Warden, Scraper and Quill): five times yes at first sight.
Films of finished fights came back again and again. So every boss's fight is drawn first. How such a page looks:
1. One page or two, 2400 wide, not over 3000 tall. A light ground, dark words. Each move is one row: three or four moments side by side, out of his live painter, over his own hall as the game shows it, the
   hero in it at his true size and beside him, not in front; what the move does to the hall (light, cracks, fire, ice) painted in.
2. Over each row: the move's name in two or three words and one plain line of what happens. "What you work out:" one line, the clever answer. "To build:" small, middling or large, and what of it is new.
   Under each picture one line of at most twelve words. Everything for someone who PLAYS: no numbers, no file names, no percent.
3. In the order of the fight. Where the hall or his body changes, a dark bar with one line. His end is the last row.
4. The same moves as BLACK SHAPES in a picture of their own (shapes.png), for us: what he does must be plain without light, colour or words.
5. Where the owner has not passed his new look yet: a strip at the top, today's figure and the new one, both large, on the same floor.
Look at one before you begin: git fetch origin art/wsboss-anew; git show 6f2aa1a8d475ddee9b38ebbcd2a79e05d8dbe6cf:docs/audit/2026-12-23/wsboss-anew/fight_drawn.png
(and the Moth's: art/moth-anew 451ec0aaad376211d54225350dc054d7d98ae5c5; the Censor's: art/censor-anew 9c393d4760b4c54f1f87d90f242888732cede604; the Warden's: art/warden-redraw aae732246bc89da872af8f726f22b0d9a3485aaa).

A WALK IS CALM (the owner, 15:22, of the Carrion Queen): "I don't like the walking animation, it's too much movement, really jerky in the wings." So: few things move, each of them larger and slower; what is
folded stays folded and still; the head stands still between two steps; long steps from the hip. Look at eight pictures of one step side by side: if you cannot say at once which two things move, it is too much.

## 16. A MOVE MUST BE ABLE TO HIT; AND THE ONE WHO SHOOTS FROM AFAR (23 Dec, evening)

The owner, of the Chained One's hook as it is today: "I have never been hit by that chain ever in the entire time that I've been playing this game." And of his drawn post: what keeps one from simply standing outside the circle and shooting?

- FOR EVERY BOSS, PER MOVE, a line in the report: how often used, how often it hit, for the middling hand and for the one who never dodges. A move that hits the middling hand less than once in eight, or the never-dodging one less than twice in
  three, is a show and no move. Then change its SHAPE or its AIM, never its harm: a sweep in place of a point; aimed ahead of the way the hero runs; it closes the way out instead of striking where he stood; less time from its first sign to
  the blow (0.5 to 0.8 s for the everyday one, 0.8 to 1.2 s for a great one).
- NOTHING IS AIMED AT THE SPOT WHERE THE HERO STOOD more than 0.7 s before, unless it follows him or holds him there.
- THE ONE WHO KEEPS HIS DISTANCE. For every boss there must be an answer to: what happens to a Ranger who stays six tiles off for five seconds? At least one move reaches him there, soon, and wants something from him (a swipe over it, a
  pillar, a way in). Play it once with the Ranger and once with the Mage who do just that, and write down how often they were hit.
- The numbers for how hard a boss is (section 10 and your order) stay as they are: more moves that hit, each a little less hard.

## 17. THE TALE BEHIND A BOSS IS FOR US, NOT FOR THE PLAYER (23 Dec, evening)

The owner, of the Princess's shirts of nettles: "Whatever this fairy tale is with the shirt and the swans I don't care what it is. I like the swans, she can fight with swans".

- Nobody who plays has read the book. A move, a thing in a hand, a figure that must be explained by a tale is out, however pretty it is drawn. What stays is what one SEES: swans, a horse, a great bell, a long needle.
- The test for every move and for every entrance: tell it in one sentence to somebody who knows neither the tale nor the game ("she throws her swans at you, and they fly back to her"). If the sentence needs "because in the story", the move goes.
- One idea carries a fight, and it is one a child sees: the flock is her spear, her shield and her wings.

## 18. A MONSTER IS NOT A MAN; AND A YES TO A PICTURE IS NO YES TO THE THING IN MOTION (23 Dec, evening)

The owner, of the swamp eye's new standing body, once he saw it fight: "I hate the standing body ... He should not be humanoid in any way", and: "I like how I made him, the mouth that opens and the tongue with the eye. You just did a bad job
reimagining the fight."

- WHAT MAKES A MONSTER A MAN: a trunk that stands upright, shoulders, two limbs that hang at its sides alike (hands on the hips), a head on top, a belly in front, and that it stands there and waits. Draw it black at 100 dots: if one can see a
  person, it goes back. Limbs come from anywhere, uneven in number and height, each busy with something else.
- IT DOES NOT STAND THERE between its moves: it lies, dives, coils, circles, chews, looks.
- WHERE HE HAS DRAWN A CREATURE HIMSELF (docs/ref/), its idea stays. New are paint, movement, size and what it does.
- OLD MOVES IN A NEW BODY ARE NO NEW FIGHT. A fight is thought anew from one idea that a child sees ("he eats the floor you stand on"), and drawn first.

## 19. ALL OF IT, OR IT IS NOT FINISHED (23 Dec, about 19:08)

The owner, of the bone monster's film: "I like it but if you're going to update the visuals of one part of something you're going to have to update all of it. The skull and the bone piles don't match the new boss". The monster was new; the bones he came
together out of were the old painting.

- Whatever is painted anew, EVERYTHING THAT BELONGS TO IT is painted anew with it: what he comes out of, what he throws and breaks, his helpers, what lies there after a blow, his remains, his marks on the floor, the great things in his hall that he uses.
- With every "HE FIGHTS" stands a TABLE of all pictures seen in his scene and his fight: thing | where from | old or new. Old ones in anything that is his: not finished. A new list of colours over an old picture is old.
- For places: chests, traps, the waypoint, altars, levers, heaps, carts, signs, doors, torches, whatever stands on a new floor is painted like the floor. Name in every report what is still old on it.
- The same thing shown twice (a bone in the heap and the same bone in his arm) is the same painting, the same size, the same light.

## 20. ONE HAND DREW THEM ALL (the owner, 23 Dec, on the swamp eye's drawn pages)

His words: “It’s good.  I like the idea of the fight.  I just think you can do better on the art.  There’s something off, something about the textures maybe.  He’s in some weird uncanny valley like he’s drawn too different than everything else”

What was off (picture: eye-fight/beside_the_others.jpg, the eye beside the Stoker, the Warden, the Moth and the Stag, all with his yes): smooth round forms that shade off like rubber; wet white glints; round bubbles and googly eyes stuck on like baubles; big patches of candy green and plum like camouflage; an orange mouth like lava. (What I made of it, "dry, dark, flat", was wrong: section 0.)

So, for everything painted from now on:
1. **The line-up.** Before a look is handed in: one picture with the new figure beside the Stoker, the Moth, the Stag and the Warden, at one size, on the same ground (their pictures: the branches art/stoker-anew, art/moth-anew, art/stag-anew, art/warden-redraw). A stranger must believe that one hand drew all five. If the new one stands out by his PAINT, he goes back.
2. (struck on 24 December: see section 0)
3. (struck on 24 December: see section 0)
4. A smooth, marched painter (distance fields with soft shading) is fine to FIND a form; what is handed in is drawn in pieces.


## 21 A heavy thing is heavy; a chain is iron; no hall is barren (the owner, 23 December, of the Chained One's whole new fight)

His words: "The chain looks really bad.  I think that's the same problem with the sunken eye.  Also he pulls it out of the ground and it has no weight, it just floats near him.  And his area is so barren."
- EVERYTHING HE HOLDS IS PART OF HIM: chain, stone, lantern, bell, key are painted by the same hand as his body (section 20) and stand in the line-up with him. A chain is dark iron in flat pieces with edges, links by turns broadside and edge-on, never fat even rings with a shine; it sags, coils on the floor, drags, scrapes, and goes taut with a jerk. The Warden's chains passed (art/warden-redraw 205a5dd13).
- WEIGHT IS SEEN IN THE BODY, before and after the blow: the chain goes taut first, then arms, back and knees go down; he leans away from what he swings; it scrapes and throws dust before it leaves the floor; slow up, quick down; it lands and STAYS lying where it fell till he hauls it again. A heavy thing that hangs in the air beside its bearer is a fault, in every picture. Go through your film one frame at a time and ask of each: what holds this up?
- THE HALL TELLS WHO LIVES THERE. Before a film of a fight goes to the owner, look at the hall without anybody in it: could one tell whose it is? Things of his along the walls, behind columns, overhead, on the floor where nobody fights; one great thing in the middle or none; nothing that hides a blow. An empty floor with four bare walls goes back.
- THE LOOK THAT GOT HIS YES (24 December): the Drowned Eye in the inks and the two lights of his own swamp: docs/audit/2026-12-24/eye-look/approved.jpg on this branch; the tools that painted it: tools/eye3d. (His PAINT stays the measure; since 25 December his SHAPE is that of docs/audit/2026-12-24/eye-build/he_fights.mp4 on bb7432379: docs/audit/2026-12-25/swamp-eye/BRIEF.md.)


## 22 HIS RULEBOOK ON BOSSES: a fight is long from what one dodges, never from more life (found again 24 December)

docs/gameplay/RULEBOOK.md, "Bosses: long fights from what you dodge, not from more life", is the owner's own rule. "While you are dodging and running you are not striking, so each of a boss's phases is harder than the last, with something always coming at you, and by its last phase there is something everywhere; its life is not raised to make a fight last." And: "A boss's life is set by what he is, never raised just to drag a fight out."
- So a new fight that is too short is made longer by MORE TO DODGE and less waiting between moves, act by act, not by a bigger number. How much life a new boss has is told in the report beside the boss of the live game (how many times his), never quietly.
- Where the heroes of today are so strong that he falls before one has seen his moves, say so with the seconds; the owner decides.

## 23 A film for the owner is staged like the game at its best (24 December)

Fifteen melds on pale empty sand, the foes standing like pins: cyan, white and frost were eaten by the light, and it looked poor though every blow was good. So: dark or coloured ground where attacks are shown; walls, torches, things in the picture; foes that come on, fifteen or more, and fall; no two seconds of nothing; a cut on the great blow.

## 24 One must SEE the hero (24 December, the first films of all twelve heroes)

Twelve pale skeletons stood on top of each hero all the time: the thrown shield, the hundred fists, the knives could not be found though each was well drawn. So, in every film that shows a hero (or a boss with helpers):
- foes come from ONE side in waves of six to eight with a second of empty ground between; never more than two within a tile of him as he strikes; he stands free, in front of nothing; whoever is struck falls and flies the way the blow went, so that every blow opens a gap one can see; the wind-up of a great move is seen whole, and after it half a second of empty ground.
- colours apart: pale foes (bones) eat white and cyan blows; dark red or violet ones show them.
- the test: twenty pictures at ONE times the phone's size; in fifteen of them a stranger can say where he is and what he is doing.
And in the drawing of blows:
- a light on a struck body follows the BODY's outline inside its own frame, never the frame's border (white right-angled bars stood over every foe);
- a trail is ONE torn sheet, broad at the weapon, tattered behind: no bundle of strokes (reads as straw, a broom, a comb), no straight cut at its end, no square corners in a round swing, no thin dashed arcs, no clean white hoops round a blast.

## 25. FACES AND HOODS; WHAT A PAGE SHOWS, THE GAME SHOWS (24 Dec)

- Before any figure is called done, enlarge its HEAD four to ten times, from every side, AND look at it at one times. Never: a dark face with a red or a white mouth (a dark face over a red scarf counts); a white pointed head from any side (a swept white wig, a cone, a cap), still less with a white mask or two slits under it; a white grin in a black face; a turban on any of these. Two flat black sockets joined by the brow are sunglasses. If your own order makes such a thing, say so and do the other way.
- A round pool of pink light on a floor reads as a warning. Light on a floor is violet or the lamp's own colour, and torn.
- THE PAGE IS THE PROMISE. The owner says yes to a hero or a boss by his drawn page. Whatever the page shows (the beam, the wake of the great arrow, the floor that breaks, the foes that are thrown) must be in the game, not only the body. A bake is finished when page and game stand side by side and the game is not the lesser one.
- A held picture must never be one from BEFORE a blow shown again after it: run tools/city_two_order.py over what you bake.

## 26. What the owner sent back on the morning of 24 December, and what it teaches
- MUDDY. "Super muddy, and has lost all her poise and flare" (the Necromancer); "again, too muddy" (the swamp eye). Muddy is: many middling dark tones of nearly one colour side by side (a gown of thirty feathers in five blues; brown roots on brown water beside olive moss). The cure: FEW LARGE SHAPES. On every figure one very dark zone, one middling, one bright, and they lie apart. (How many tones: section 0.) The strongest contrast stands at head and weapon. TEST: make the picture four times smaller, then grey: three or four clear patches must be left that one can name.
- HIS EARLIER PICK IS THE MEASURE. For whatever he has once picked or praised, his picture and yours side by side at one size before anything is sent. What made it (tall, narrow, proud; a nun; a face) must be there again.
- FACES. Four of six new heroes: "his face is weird", "the mask looks weird", "why doesn't she have a face". At this size a face is: a brow line; two eyes of one dark and one light dot each; a nose, one lit edge with its shadow; one dark line of a mouth; a jaw with a shadow under it; four tones of skin. Never white dots for eyes, a bare high brow, a lump for a beard, a face that changes its markings. Eight times enlarged, all sides, beside the Mage's and the Brawler's.
- WHAT ONE MUST READ IS LARGE. "On phone it will be impossible to see the hat brim lights"; "There is absolutely no way you can read the furnace in the flail on a phone". Nothing smaller than about eight dots may carry a meaning. A count goes over the head or is as large as the weapon.
- A THING IS ITS PLAIN WELL-KNOWN SELF, FULL SIZE: a powder keg is a real barrel, a flail is a ball on a chain, a revolver's count is a revolver's cylinder.
- NOTHING PASSES THROUGH A FLOOR'S EDGE, A PLATFORM, A WALL: "he clips through the platform constantly". Whatever comes out of water or a hole is hidden by what stands before it and lies ON what it lies on, in every single frame.
- A LIGHT BELONGS TO ITS THING and moves with it in the same frame.
- WHAT HE SUCKS IN, BREATHES OUT, PULLS OR PUSHES must be seen going there: the stuff itself streams, bends and thins, from where it was to where it goes.

## 27. THE FORWARD RULE (the owner, 24 December; the third time he says it)
(Stances he has picked himself stay as they are, the Warrior's rear stance above all: section 34.1.)
His words, to the Necromancer drawn as a queen: "Why are the weapons always splayed out to the side.  The point of the scythe should be facing the same way she's facing.  Same for all the heroes.  Things stick out for no reason.  Follow the plane on the body so they're facing and interaction forward". Earlier: "I think you put things at weird angles so that the player will be able to see them clearly but it's not natural."; "His right hand pistol sticks out to the side instead of forward".
- A figure FACES one way: head, chest, both hands, the weapon and what it does all go THAT way. The weapon is held in front of the body or close along it, its business end toward the enemy: a scythe upright before the shoulder with its POINT FORWARD; a sword's point, a dagger's edge, a wand's bowl, a gun's mouth, a shield's face forward; a staff upright, close, a little ahead of the foot; a flail's ball hanging in front of the knee.
- Never spread a thing out to the side, tilt a blade broadside to the camera or lift an arm away from the body so that it can be SEEN better. If from some side the weapon is thin or half hidden, that is how it is seen from there. What makes it readable is its size, its light edge, its movement.
- MEASURED, in the figure's own frame (F = where it faces, R = its right side), for stand, run, town lists, every waiting or aiming pose, and the first and last picture of every blow: both hands in front of the chest's plane or beside the hip, never behind it; a hand at most half a shoulder's breadth outside its shoulder; the weapon's point within 30 degrees of F on the floor (hanging or upright weapons: the blade or head turned toward F); an elbow never further out than the hand unless it bends to strike. In a blow the wind-up may go back over the shoulder, but the blow itself lands in front, F within 30 degrees, and he looks where it lands.
- Moves whose nature is a circle (a whirl, a spin) are free while they turn; they begin and end forward.
- Look at all eight sides beside each other: in each of them one must be able to say at once where the figure looks AND where the weapon points, and it is the same way.

## 28. ROOM TO FIGHT, AND NOT JUST SHAPES (the owner, 24 December, by mid morning)
- Of the Headsman's yard: "It looks better but he can't move it's way too cluttered and confined". A boss's hall is FULL ALONG ITS WALLS AND FREE IN THE MIDDLE: at least 16 by 13 tiles for one who darts, a free circle of 11 tiles across, nothing one cannot walk through further than two tiles from a wall (but for the one or two things the fight itself plays with, and those can be broken or lured into). What falls or is thrown lies four seconds at most. "No hall is barren" (21) speaks of walls, light and floor, not of things standing in the way.
- Of the ordinary monsters in their new paint: "Some of them are good, some are just shapes, follow the art rules". His rule since October: "Everything drawn should not just look like shapes.  That's the rule". A figure is just shapes when it is a cone with a head, a barrel with legs, a sheet with two eyes, a pile of flat pieces with no body under it. Every figure, however small, has: a SKELETON one can follow (skull, neck, shoulders, elbows, hips, knees, feet that carry), HANDS that hold, a FACE or a head one can name, a MATERIAL one can name on every part (cloth that hangs and folds, leather with an edge, iron with a dent, bone with a joint), an ATTITUDE that tells what he does for a living, and ONE thing nobody else has. Test: cover the colours, look at the outline alone, then at the inside alone: from both one must be able to say what it is.
- "The one sword is too close to the warrior": a new hero, move or monster is held beside all we have before it is shown; what plays or looks like another one is not shown.
- A light on the floor is a plain patch with few straight sides: no fingers, no lobes (the quarry's sun read as a giant hand, twice).

## 29. SMALL FIGURES, 40 TO 90 DOTS: SOMEBODY MADE THIS (the owner, 24 December, late morning)
His words, of everything of the last night: "I feel like the stuff coming out is dropping in quality", and asked where: the monsters, the heroes, the boss fights. He is right, and the reason is plain once they stand side by side: docs/audit/2026-12-24/line-up/good_and_shapes.jpg (four times enlarged, out of the running game). Look at it before you draw one dot.
- WHAT THE GOOD ONES HAVE, ALL OF THEM (High Priest, Keybearer, Gardener, Queen's Guard, Watchman):
  1. THE OUTLINE ALONE NAMES THEM: a hooked staff, a straw hat and shears, a crown of glass, a halberd.
  2. A HEAD WITH A FACE, lit, where one looks first: skin, bone, a mask with eyes; never a dark hole in a bucket.
  3. NO PART IS A BARE BALL, BOX, STICK OR CONE. Every surface larger than about 8 by 8 dots shows what was done to it: cloth hangs from somewhere in four to seven folds and its hem is notched; iron has a rim, a rivet, a dent; stone has layers, chips off its edges, cracks that follow the layers; wood has grain and a split; hide has a seam, a scar, a tuft. A limb has a thick end, a thin end and a joint one can point at. A shoulder is the muscle or the cloth that runs from the neck over into the arm: never a ball set on it.
  4. EDGES THAT TELL: a one-dot light line where an edge is turned to the light, a one-dot dark line under everything that lies over something else (belt on cloth, sleeve on hand, cape on coat).
  5. HANDS WITH FINGERS round what they hold.
  6. THREE OR FOUR MATERIALS that differ in colour AND in lightness; the strongest contrast at head and hands. Not everything of one brown.
  7. IT LEANS: weight on one leg, a bent back, a cocked head. Nobody stands like a pin.
- HOW: the solid (src/art/anew_solid.ts and its kin) gives form and light, and that is only HALF the work. On top comes what is DRAWN: eyes, brow, mouth, seams, straps, buckles, folds, chips, trims, laid on the body in the body's own places so that they turn and move with it. A mark is two dots at least, or a line of three; what cannot be kept steady from picture to picture is left out.
- This does not undo section 26: large shapes first. Half shut the eyes: three or four patches. Open them: somebody made this. "At most three tones" there meant the PATCHES one sees with half shut eyes; a material has as many tones as it needs, in the inks of its own place, in light and in shade.
- THE SHEET FOR ME, before anything moves: (a) eight sides, four times enlarged; (b) the outline alone; (c) at one time on two floors of the game beside the hero; (d) old, now and new beside three of the good ones above and beside the Stoker (his bar); (e) the head eight times enlarged from three sides. Write under it which is the weakest part. If you would not bet on "that is as good as the Queen's Guard", do it once more before you send it.

## 30. ONE MUST SEE THE BOSS (24 December, late morning: thirteen new boss fights laid beside the Stoker)
Four are as good as he is (Fleshmancer, Warped Wordsmith, Princess, Scraper and Quill), five nearly, four go back, and three of those four for ONE reason: at the phone's size one does not find the boss. The Stoker is a fire in a black hall. The Mist Wolf is grey-blue in grey-blue fog, the Queen of glass is violet in a violet hall, the Turnkey is black in a dark room. Good drawing that nobody sees is not good.
- A boss is the BRIGHTEST or the DARKEST large thing in his hall. He is found by LIGHT and by his outline, never by a colour that does not belong there (section 0: his colours are his place's; the quarry golem is the quarry's own stone and one finds him at once). Test: a still at one time, made four times smaller and grey: cover the name and the bar; is he found in half a second? Measure: his body's middle lightness and the floor's round him are at least 50 of 255 apart, in every act and after every change of the light.
- The hall's light finds him: he stands where it falls (a window, a torn cloud, the sun over a wall), his lit side full, his shade side drawn too and never one black hole. Only where his own story gives him a lamp or a fire does he carry one; then it moves when he moves.
- THE FLOOR KEEPS ITS STONES: joints, marks and dust are seen in light and in shade; never one flat sheet of colour when a cloud or a light passes over it. A shadow shows WHAT THROWS IT: no ruler-straight dark band, frame or L, no white sheet of sun with four straight edges.
- NOT TOO MUCH ON HIM (the Troll Chieftain from behind is a haystack): one large thing on his head or back, one material that rules (his skin, his iron, his cloth: at least half of what one sees), the face free and lit. What does not help one to say who he is comes off.
- The near wall of his hall is cut low: no blank band of wall over a third of the picture.

## 31. NOTHING LEANS ON AIR (the owner, 24 December, of the third town's stills)
His words: "Yes, but the stranger is leaning against air and that needs to be changed.  Please catch those types of things". The stranger's pose was drawn for a wall; put on an open deck he leaned on nothing, and neither the helper nor I saw it. So, before ANY picture leaves you, go over every person and every thing in it, one by one, and ask: WHAT HOLDS THIS UP?
- Who leans touches what he leans on, with back or shoulder, from every side he is seen; who sits has a seat as high as his hips; a hand that rests, rests on something; what is held lies in a closed hand; feet stand on the ground and the shadow begins at the feet.
- What hangs has a hook, a beam, a chain that goes all the way up; a ladder reaches from floor to floor; a stair leads somewhere; a crane's rope ends at its load; a light has a lamp, smoke a chimney, water a source and a drain; a door has a way to it.
- A figure or thing used again in ANOTHER place is looked at again there: is its wall, its table, its ground still where it was drawn for?
- In a fight: what flew has come down or gone; who was thrown lies on the floor, not over it; what broke leaves pieces; a boss who rises from something leaves the place he rose from.

## 32. WHAT HE HAS PICKED IS NOT REDRAWN (the owner, 24 December, 13:35)
He laid his December Gunslinger before us and asked: "What is wrong with this picture? Why are we changing this?" We had drawn him anew twice, and worse. So:
- Before you touch any figure, look for HIS PICK of it: docs/mockups/heroes6_art/*_pick.png, docs/mockups/heroes6_idles, docs/ref, the head of the old painter. If there is one, that figure IS the figure: same face, same clothes, same colours, same marks. You make it move, you mend what he named, and nothing else.
- Proof, not opinion: your standing figure laid on his picture, and the number of dots that differ. If a dot differs, say which word of his asked for it.

## 33. BEFORE YOU WRITE "DONE" (the owner, 24 December, 13:38)
His words: "I just want quality stuff that I don't have to keep sending back to get fixed over and over and over again. Please just do it right."
Take the time it needs. Rather one thing, late and right, than three that come back. Before you report:
1. THE GREAT MOMENTS AS FLAT SHAPES. The top of every wind-up and the blow itself, eight sides, filled with ONE dark colour, at the game's own size. Ask: what is it? If the answer is not at once "this creature doing this", change the pose, not the paint. (A stone ape stood up with a round boulder over his head: it read as a baby with a giant bald skull; with both fists up: as a rabbit.) Arms go up AND out, so that the floor is seen between arm and head; hands are large; the face stays in the light.
2. STOP YOUR FILM AT THIRTY PLACES, three times enlarged, and of every patch ask: what is this, what is it made of, what throws it? No pane of pale colour over the floor, no round shade that nothing throws, no stain like a rug, no crack like a twig, no stone the place does not have.
3. LOOK AT IT AS HE WILL: once through at the phone's size without stopping. What is the first thing your eye falls on? It must be the hero or the one he fights.
4. What you would not bet on goes back to your own table. Say in the report what you sent back to yourself.

## 34. WHAT THE AFTERNOON OF 24 DECEMBER TAUGHT (where an older section says otherwise, this one counts)
1. HIS NEWEST YES IS THE DESIGN, and what the live game draws today is his newest yes. Ten small enemies were drawn again from 9 to 12 December, each with his yes: fog wolf, rubbling, cave bat, eyespawn, bog leech, inkling, dust devil, brute (`<kind>4` sheets, `src/art/<kind>2_*.ts`), the red troll, and the crawler as a GIANT CENTIPEDE (`src/art/centipede.ts`). December goes before October. The six old heroes' stances are his as well: the Warrior's REAR STANCE and his run (7 November: "Rear stance is what I'm referring to", both hands low at the right hip, the blade trailing down and back; "Just make him move like he used to."), the Ranger's lowered bow, the Mage's staff held forward in both hands, the Tinkerer's wrench on her shoulder, the Brawler's guard. Section 27 does not touch them.
2. ORDINARY MONSTERS ARE PAINTED, NOT DESIGNED: briefs/monsters-as-picked.md.
3. THE HEAD IS THE PICK'S. At the phone's size the head is read first. Hood, hollow, eyes, mask, helm keep the pick's size, shape, place and brightness; the paint grows richer round them. No face where the pick has none. A hood is a cowl that stands off the head round a black hollow; a cloth lying close round a visible face is a headscarf, a person of today. A nun's white wimple goes round the whole face, brow, both cheeks and under the chin. Eyes: two, apart, as large as the pick's, never run together into one V. Proof: his pick's head and yours side by side, seven times enlarged, from every side.
4. A WEAPON IS HELD AS ONE REALLY HOLDS IT, SEEN FROM EVERY SIDE. His words this day: "he's not holding his wands like pistols when he's facing front, they're rotated for no reason"; "And his sword is held weird". A closed fist round the grip, thumb and fingers where they belong, the wrist bent no further than a wrist bends. A pistol's grip hangs DOWN under its barrel from every side. A sword low at the hip shows fist, guard and pommel, the blade rising forward. A long gun has the breech at the hip, both hands on it, the mouth forward. Measured from the solid in every picture of every list (to copy: `tools/heroes6_spellslinger_pistol.ts` at 603dd213e; the Gladiator's hold and hold.txt at 7ad3afef6) AND looked at four times enlarged from all eight sides.
5. THE EVERYDAY STAND IS NATURAL, his arms at his own sides. A show pose (crossed arms, a flourish) is a rare idle that comes when he has been left alone for a while; never the rest, never the run.
6. WHAT WOULD A CHILD SAY IT IS? Ask it of every figure, standing, walking and at the top of every blow, of its flat outline, of water, cracks, trails and heaps. Turned down so far: a stone man with brow, nose and underjaw on planted arms = a bulldog (a golem has NO FACE at all, his word: "They don't need a face at all"); a coat in a turn that stands out all round as one ring = a ballet skirt (it is torn tails that trail behind the turn; in a roll it wraps round him); one white curve of water under two eyes = a toad's grin; an arm with black zigzags along both its sides = a centipede; two equal round lobes with a cleft = a bare behind; a heap of tongue with an eye on it = a snail; a hall seen from outside, black with a green rind = half a melon; two joined eye slits = a robot's visor; a gun held across the belly = a drum.
7. WATER. Thrown water is a BODY: a thick torn wall or crown at its foot, lit from the left, tearing into lumps, only the last of it drops, one dot wide, that fly outward in arcs; up in 0.2 s, hangs 0.1, down in 0.4. Never thin upright strands rooted at their foot (= tufts of frosty grass). A WAVE is one long bow with a hollow face, dark at its foot and thin, pale yellow-green under the lip, lines of water running UP the face, the lip thrown forward, foam only at lip and foot, spray blown back. Never a dark ridge with ten peaks and white dripping down it (= snowy rocks, icing). Water off a body runs down in streams that follow the form.
8. A FLOOR BREAKS ALONG ITS OWN JOINTS and only when the thing has landed; never a black star of lines (= a spider).
9. A BLOW'S TRAIL is thin and torn and gone in three pictures; never a clean white sickle. Wet or heavy cloth is heavy folds with a thin broken shine, never one soft bright patch (= satin, plastic).
10. A GREAT POSE is checked from the four sides the game shows (front, back, frontL, backL): two feet on the ground, no ring of arms with a hole larger than the head.
11. FOR HEROES his rulebook leads: "bold shapes, few small marks", clean bodies. Section 29 is for monsters.
12. PEOPLE OF THE CITY AND THE PALACE are drained and grey, the breath rolling grey out of the mouth: briefs/hushed-faces.md, one head for all of them, `src/art/hushed_head.ts`. Never a red cloth over a mouth, never round white eyes in a dark face.
13. FILMS: no buttons, no quest line, no place's name, no floor map; the first second shows the figure whole and near.

## 35. WHAT THE EVENING OF 24 DECEMBER TAUGHT (where an older section says otherwise, this one counts)
1. THE DRAWN PAGE IS THE PROMISE. A boss's page (docs/audit/2026-12-23/<boss>/fight_drawn*.png) has the owner's yes. Hold it beside the running game, picture by picture: what the page shows and the game does not is missing, what the game shows and the page does not is wrong. Before you call something on it a fault, read what is written under it. For the older bosses his answers stand in docs/mockups/*/README.md: make a table of them first (pattern: docs/audit/2026-12-24/wsboss-as-picked/his_answers.md on art/wsboss-as-picked). Then lay the pick's outline over yours, four sides: nine tenths covered, both ways.
2. LIGHT ENOUGH, OR HE IS THE LIGHT. The fights the owner likes have a ground of middle lightness 78 to 127 with a tenth of the picture over 135, or they are black and the boss burns (the Stoker). The way between fails: everything middling dark (briefs/dark-halls.md has the numbers).
3. LIQUID (this takes the place of 34.7): the measure is "Rising 1" on docs/audit/2026-12-24/eye-painted/water_1_him.jpg (61fc90e01, art/eye-painted): a surface with height, fine lines along its flow, light on the crests only, deep tone in the hollows, no plain patch. Water a body throws up is water that RUNS OFF the body; round what rises run rings of light, outward. NO FOAM as lumps, patches, hedges or crowns: it became popcorn, icing, cauliflower, a fur collar, three times over. Goo, amber, ink, blood of a machine: the same means, thicker, never four flat tones with a hard outline.
4. A LINE OF FIRE IS ONE LINE: joined at its foot, its flames of three clearly different sizes, never one flame stamped eight times (= fir trees). BREATH, FROST, STEAM, DUST: torn streaks along their way with gaps, narrow where they start and widening, always LIGHTER than the ground they are seen on; never puffs, never a chain of sausages. SMOKE AND FOG have a light and a dark side. LIGHTNING is a thin hard core with branches that thin out, no pipe, no star of legs under a man's feet.
5. BURNT GROUND is grey ash with a few embers and is gone in half a second. A hole in a floor has lit broken edges and something in it. Never black lanes, stars or patches round a figure (= a spider), never a dark hole with a brown middle (= an eye).
6. WOOL, FUR, HAIR hang as ONE mass of locks close in tone, lightest along the back; never white strips on black (= bandages, ribs, a zebra). A CHEST is many flat ribs in two parallel rows along a spine; three arched pairs are a spider, two cords straight up its feelers.
7. A SHADE OF ENERGY is the man's own figure, upright and whole, dark, with only hair, hands, eyes and one edge burning; no tufts, no spikes, nothing frayed (= a shrimp).
8. A KNIFE HELD BLADE DOWN lies back along the under side of the forearm, foreshortened from the front; never two sticks beside the shins. FROM BEHIND a shroud or cloak is cloth with folds from shoulder to hip, a hood has folds and a slumped point: never a bare back with shorts, never a ball.
9. ARMOUR IS MATT: at most two hard lights on a figure of black plate; no row of bright rings round a belly, no stack of pale sleeves (= tyres).
10. FORBIDDEN SIGNS. Old signs are used today by groups of the far right, and none of them may be seen on anything, not even by chance: an upright with two raised arms (three arms up) alone or in a ring; a zigzag with a bar across it; a cross in a circle; a hooked cross, or strokes that run together into one; two bolts side by side; a diamond with two legs; a sun wheel with bent spokes. Turn every rune, seal, badge, window and star you draw and look at it alone, enlarged. A plain bolt, an upright with two short arms slanting down to one side, five straight spokes are free.
11. IN A GREAT MOMENT the hero stays seen: what opens, bursts or flies goes behind him or breaks round him, thin at its ends, gone in a quarter of a second. Nobody barks and no line of game text stands over a boss's end until it has played.
12. THE FILMS THAT GOT HIS YES THIS DAY were short, near, bare and calm: the figure large and whole in the first two seconds, foes spread out, one thing after another (tools/nun_film.sh, tools/gladiator_hold_film.sh, tools/two_holds_film.sh).

## 36. WHAT THE NIGHT OF 24 DECEMBER TAUGHT (where an older section says otherwise, this one counts)
1. BEFORE YOU WRITE "HE FIGHTS" lay the pick over your film, move by move: four pictures of the picked film or page above, four of yours of the same moments below, at the phone's size. EVERY MOVE SHOWS AT LEAST AS MUCH OF THE SAME THING AS THE PICK, only painted richer: as many fissures, as high a cloud, as full a gale. A move that got smaller, thinner or emptier goes back to your own table.
2. A FLOOR THAT BREAKS IS THIS FLOOR. Cut the flags out of the hall's own floor picture (same colour, same stains, same size), give each its thickness, lift and tip them; cracks run along the joints; two seconds later it lies whole again. A ring that runs outward is a WAVE THROUGH THE PAVING: ring after ring of flags jumps a few dots and falls back. Never plain black or grey plates with an orange edge, never a ring of black chips.
3. NOTHING LEAVES THE FLOOR IT STANDS ON. Ice, mist, flames, water, puddles, light end at the hall's rim or wall, or pour over it and fall. Never a sheet hanging over the outside of a wall.
4. ONE MUST SEE THE WAY THROUGH. Burning, frozen or poisoned spots are apart from each other with clean paving between; a safe strip or a calm ring is seen at once, and the hero in it whole. Ask: could I play here?
5. SNOW THAT COMES DOWN is a front as high as a man and a half with a tumbling crest and blue shade under it, behind it a stream of long torn drifts; few stones, sunk to the half, each with a wake. Never stones on a cloud, never ice wedges lying about (= fish heads). A GALE is torn streaks that all run one way; never thin white hoops (= rings on water). A STORM CLOUD is heaped in unequal towers, dark below, lit from inside; never a flat band. HAIL is seen FALLING, with its shadow first; never crystals standing about like plants.
6. A GAS CLOUD creeps over the paving in two or three torn see-through veils, knee high; never a round leafy heap (= a bush). GOO ON A WALL comes out of the joints as broad torn sheets with a thick lower lip; never strings with a round drop at the end (= tadpoles). GOO ON THE MOVE is one lobe that becomes a knee-high roll with a thick lip; never many ropes with lines along them (= hair, a straw skirt).
7. CRACKS WITH FIRE IN THEM are a fan or a row that starts where the blow fell; never a star round a point with burning ends (= a burning spider).
8. RINGS ON WATER are three or four thin broken lines of the water's own dashes, lit where light falls on them; never one broad soft band (= a halo, a spell). THROWN WATER goes on falling in its own paint; never tall sheets with holes in them (= kelp, green hills).
9. A CUT VESSEL is open: a dark hole with a torn pale rim, each of another size; the light runs along it, never in rings across it (= a shrimp's tail), never a tube with a round knob.
10. A SIGN OR LIGHT WRITTEN IN THE AIR stands a head's width beside a figure, never before its face (= a mask, a robot's head). A spoken line stands clear of staffs, rings and weapons, from every side.
11. WHAT TURNS TO ASH LEAVES ASH: its own shape in grey, the wind takes it; its shade goes with it. No round soft black patch may stay behind.
12. ONE CREATURE HAS ONE COLOUR: in its entrance, in its fight and in its end, whatever the scene's light.
13. THE HERO OF A FILM strikes in steel or cyan, with a plain weapon and no word on it: no yellow squares, no green shapes over the boss.
14. AN ENEMY'S FIRE is fire like the approved one, in his colours; never tall thin pink blades (= reeds).

## 37. WHAT THE NIGHT OF 25 DECEMBER TAUGHT (where an older section says otherwise, this one counts)
Two fights to look at beside your own: A = the final boss, `docs/audit/2026-12-24/wsboss-as-picked/he_fights_2.mp4` at 44c6665ad (art/wsboss-as-picked); B = the swamp eye, `docs/audit/2026-12-24/eye-painted/he_fights.mp4` at b365a4eba and `mends.jpg` at b5264b0ae (art/eye-painted). The seconds below are the good moments in them.
1. SIZE, NUMBER AND SHAPE ARE TAKEN FROM THE PICK'S OWN PAINTER, not from memory. The pick's README or tool names the code that drew it (for the final boss `tools/endless_boss_film.ts`, `src/art/endless_boss.ts`). Before you paint, measure the pick: how many times as high as the hero, how many pieces, how far across the hall. Write those numbers beside yours in the report. Then a page of stills with the pick beside it, and only then a film. A page of small stills hides that a thing is too small: at least one still a move shows the whole screen.
2. GAS LIES LOW: a flood to the knee, a third to a half see-through, two or three tones that lie close together, its upper edge thin wisps that curl over and tear off. Light and dark dots side by side are leaves. A CLOUD THAT STANDS is five to seven large smooth lobes of clearly different sizes, more than twice as wide as high; when it goes up, it goes up WHOLE as one rolling ball of fire, with black smoke rolling off its top.
3. A BEAM is dead straight from its mouth to what stops it and widens a little. Fire: a roaring jet with tongues running forward along it. Ice: a white core, a blue edge, frost blown off it. (A, 61 to 70 s, is right in its light on the cloud, wrong in its bend.)
4. A GREAT BOLT is white-hot, jagged, forks three to five times, stands for an instant and strikes the same place again. One wavy line without a fork is a pipe.
5. A STORM CLOUD HANGS, above the tallest figure, its belly dark and lit from inside, and what it brings falls out of that belly. Never a cloud standing on the floor's rim (= rocks).
6. SNOW ON THE MOVE is one white river: streaks along its way, masses, black boulders sunk in it. It goes as a whole; no line is left lying (= whipped cream). The gale at 105 to 111 s in A is right.
7. A SICK FLOOR is the paving itself: it turns flag by flag along its joints, lightning jumps from flag to flag, what has burnt out is safe to stand on. Never plants or ropes laid over it (= noodles).
8. WATER (B, mends.jpg rows 1 to 5, is the measure from now on): the strokes lie ALONG the wave's body, light only high up, thin bright broken lines at the lip; wreckage of the place is carried in it; it breaks in one leading tongue and shorter ones after it. Over a floor it is a low dark roll with a broken line of light; behind it only see-through streaks lying flat. THERE IS NO FOAM, nowhere, not a little.
9. ONE BODY, ONE HIDE. Take the best piece of him in your own film as the measure and bring every other piece up to it (for the eye: the arm at 32.0 s in B, then rows 8 to 11 of mends.jpg: moss torn on the back, one row of suckers that follows the bow and grows smaller to the tip). The moment that swallows, crushes or kills is never plainer than the figure standing still. Soft light and dark patches on a hide are camouflage cloth.
10. NO TWO STATES HALF SEE-THROUGH OVER EACH OTHER. Between two states there is a picture of the way: a fold that lifts the floor as it runs, a lid that sinks.
11. AN EYE STAYS AN EYE, also when it is broken: white left and right of the hole, a torn ring of the iris round it (B, 75.8 s), and when he is dead the lids are shut. A slit across the whole width is a mouth.
12. A THING LYING IN A LIQUID keeps its own outline; the liquid goes round it with a small ring. Never a pool that bites a piece out of a stone.
13. A FACE between hair and beard keeps its light: brow, eyes, nose, two tones apart from the hair.
14. A WARNING is seen at one time on a phone: at least as large as the hero's head, two tones lighter than its ground.
15. A GREAT END IS ONE THING and nothing else: the light runs out through the floor's joints as one ring, the small signs blink out one after another, what he held topples and lies still. No petals (= a flower), no coloured crumbs (= sushi), nothing left hanging.
16. STAGING. The hero is hunted: he moves out from under what threatens him and is never seen standing six seconds under a deadly thing. The boss's great moments are seen from the front or the side, in the middle third of the hall; one charge goes ACROSS the picture. No second and a half without anything happening, but for the pause in which he is tired and may be struck. No life bar, no number, no button, no word of ours in a film; the boss's name and lines only.
17. WHAT IS NEW IN A FIGHT HAS ITS OWN SOUND in the film: look in docs/audit/2026-12-2x/sounds/<boss>/HOW.md on claude/happy-shannon-jfjx0w before you film; write down the moments that have none.

## 38. The night of 25 December, part two (what the last eight films taught)

TWO FILMS HOLD UP WHOLE (neither has the owner's yes yet; the swamp eye's film stood here as a third: he has refused it on 25 December, "getting worse": there the monster had grown smaller and paler from version to version. LAY EVERY NEW VERSION BESIDE ALL EARLIER ONES, not only beside the last): the final boss `docs/audit/2026-12-24/wsboss-as-picked/he_fights_3.mp4` on 4628dc1835abc782195da67002f66492daa7f293, the Fleshmancer on 74a3498689f88b3751a3dc767f20fb1a0f5a941c.

1. COUNT AND MEASURE THE DRAWN PAGE before you build a move, in hero's heights: how many stitches, how long a cut, how wide a river, how far it runs out of the picture. "The hall is cut in two" goes from one edge of the floor to the other. A small copy of a great drawing is not that move.
2. WATER OVER A FLOOR is one broad river, or two; never parallel stripes (= a striped carpet). How it is made: `docs/audit/2026-12-25/eye-painted/WATER.md` on art/eye-painted. Its edge is never straight for longer than a tile, it goes round what stands in it, it carries things, and when it goes it ends exactly where the dry ground begins.
3. A POISON CLOUD STANDS: five modelled lobes, higher than the hero, its edge half see-through. (An earlier line of ours, "low and flat", was wrong.) No puddle with upright threads (= weeds). Fog that pours out of somebody is a tall torn column of lobes in three sizes, never a flat two-tone ribbon (= a scarf).
4. LIGHTNING: ten to twelve sharp uneven kinks, a hard narrow rim in his colour, many fine branches, out of a cloud whose belly lights up. No soft bends (= a neon tube), no arcs of one thickness (= a line chart).
5. A GREAT BELL is seen from the side with its mouth to the ground, gold side toward us, the clapper swinging; never straight into its mouth (= a black disc in a gold ring).
6. SAND, DUST, EARTH THROWN UP: a thick root out of a lit ring, the head rolls over in lobes of three sizes; three different ones, turned both ways. Not one fan twenty times (= folded paper).
7. WHO IS INSIDE SOMETHING DARK (bell, belly, cage) is drawn whole and lit by his own light; the way out is a crack that grows.
8. A CLOTH OR CARPET has one colour in three reds and a narrow border; no salmon and cream (= bacon).
9. AN EYE THAT BREAKS: the iris tears in fibres round one round dark hole, one drop runs over; half shut, the lower half stays a round bowl; shut, a smooth lid over a ball, the line bowed down, threads as lashes.
10. NOTHING IS CUT BY A STRAIGHT EDGE: every effect's sheet has room round it. A dry world, a snow field, a flood never ends at a ruler's line.
11. A HERO'S RING IS THE BIGGEST SHAPE IN THE PICTURE: in a boss's film he strikes with his everyday swing, his whirl once or twice at most. And he must stand out from the floor: the Warrior nearly everywhere, the Ranger on sand, never the dark blue Cleric on blue stone.
12. THE FIGHT STANDS IN THE MIDDLE of its hall and the hero leads it back there: near rock, near corn, near wall never fill more than a fifth of the picture. The film is bare (`--barefilm=1`): no name, no life bar, no number, no button, no map, nothing laid over an end.
13. ONE PICTURE A SECOND HIDES THE FAULTS. Look at whole frames at full size and at five pictures of every stretch: that is where water ends in a ruler's line, a block stands in an eye, a sheet is cut.
14. LOUDNESS OF A FILM: about -17 LUFS (`ebur128`), its highest peak under -1 dB.

## 39. The morning of 25 December (what the films of the Rat King, the Crier, the Cantor and the pair taught)

THE RAT KING WHOLE IS A MEASURE TOO: `docs/audit/2026-12-25/ratking/he_fights_3.mp4` on 809d3c7d5d2460ebde23336d7988710b206dae06 (art/ratking-anew): two real rivers that carry a third of him away, and the best last picture so far. The best fog so far is the column at the Crier's end (tools/crier_hush.py on art/clean-films).

1. A LAST PICTURE IS BUILT, NOT LEFT OVER: read the last row of his drawn page. The Rat King: the hall's lamps sink one after the other in hard steps from the far wall to the near one, only what is his still shines with its own round of light on the stones, one thing moves, it goes, two seconds still; then the lamps come back so that a player finds what was dropped. No empty floor for four seconds, no old light of the floor's quest over it: what the quest does waits till after.
2. LIGHTS THAT RISE OR FLY are small painted flames (a gold edge, a light heart, two or three dots behind), never stacks of pale squares with square tails (= cubes of cheese).
3. A MOVE IS AS LARGE AS ON THE PAGE, ALSO WHEN AN EARLIER FILM OF IT WAS PRAISED: a cut goes from one edge of the floor to the other, a hem has as many stitches as drawn, a sewn shadow lies whole under its stitches, a wall of sand is a quarter higher than the hero and stands in thick lobed plumes with clear gaps, not a low torn rim (= a paper crown).
4. WHAT HANGS IN THE HALL HANGS ON SOMETHING, and nothing of the place is candy pink: pink light is the enemy's. Look at all four edges of every picture, not only at the fight.
5. A HERO IN A DARK MOVE IS NOT 60 DOTS IN A BLACK SCREEN: the camera comes nearer by a third while he is in it.
6. A NET, A SHEET, A CLOTH is never shown before another cloth of the same colour; a dark river is never shown on dark stones without its light edge.
7. THE BLACK SCUFF of a hero's landing reads as a spider: film with the plain roll (`--swipehold=1`) or with the new attacks on.

## 40. EVERY BOSS IS FOUGHT TWICE: ONCE UP CLOSE, ONCE FROM FAR (the owner, 25 December, after the Rat King's film)

"It's good.  I like it.  I'd like you to run each boss with a ranged character as well."
From now on each boss fight is checked, measured and filmed twice: with a hero who fights up close, and with a RANGED one who really keeps away. Both films go to him.
1. WHO: the Ranger, the Mage, the Gunslinger or the Cannoneer: measure with two of them, film the one who stands out best against that floor (the Ranger in green on sand and corn, the Gunslinger or the Mage on dark stone). In the new paint where there is one.
2. HOW HE IS PLAYED: 6 to 8 tiles away as long as he can; he shoots whenever the way is clear, runs when the boss comes near, rolls out of what is thrown at him, never walks in to stand beside the boss. (The film hero of the melee run is another run, not this one with a bow.)
3. WHAT IS LOOKED AT:
   - each move, one by one: what does it do to a hero at 7 tiles? A move that cannot touch him, does not come nearer and does not make him move is no answer: change whom it picks, its shape or its reach on the floor, never its harm. The page's own answer to distance leads, where it has one.
   - the boss never walks after him in vain for more than four seconds, never stands about, never runs against a pillar or a wall;
   - BOTH ARE IN THE PICTURE: hero and boss, whole; where the boss would be out of it for more than a second the camera goes back, or he comes;
   - shots are stopped only by what one sees standing there; no spot in the hall where nothing ever reaches him;
   - the fight's length (about a minute, the four great ones up to two), falls and worst blow by how_deadly.md, for both runs side by side.
4. THE REPORT says for each move: reaches him (how often of how many), brings the boss nearer, makes him move, or does nothing.

## 41. NO RED SHAPES IN THE NEW BOSS FIGHTS, SO THE SIGN MUST BE UNMISSABLE (the owner, 25 December)

He asked: "Are the red hitboxes and stuff coming after the fights are done?" and then "Or are you building them so we don't need the hitboxes?" The answer he got: yes, that is how they are built; each boss shows where he will hit with something of his own (section 13, point 3). But he had not noticed those signs in the films: they are too quiet. From now on, for every move that strikes a place on the floor:
1. The sign covers the place that will be struck, all of it and nothing more. Who stands outside it is safe. Measured: the strike's own numbers against the sign's dots.
2. It is there for the whole wind-up, and it GROWS: faint, then clear, then burning in the last quarter.
3. It is seen at one time on a phone, by somebody who does not know the boss: larger than the hero's head, two tones lighter or darker than its ground, its rim the enemy's pink, gold at the very last. In light and in shade.
4. The report shows, for each such move, one still at half its warning at the phone's size: anybody can put a finger on the place that will be hit.
What strikes with the body alone (a claw, a sword's round) needs no sign on the floor if the wind-up shows how far it will go; the shadow of the limb falls there first.
Ordinary monsters keep the game's red field.

## 42. WHAT "KILLER WORK" WAS (the owner, 25 December, to the swamp eye coming up)

Film: `docs/audit/2026-12-25/swamp-eye/2_he_comes_up.mp4` on art/swamp-eye, 15 seconds. His words: "Great job.  Killer work." Look at it whole before you stage a great moment of any boss. What it does:
1. IT HOLDS BACK, THEN SHOWS, one thing at a time: still water; a glow somewhere in it; the glow comes nearer; in the glow the line of a pupil; it sinks, and for two seconds there is nothing; the body, shut; then it opens, and only now one sees what the light was. Each step is one thing and stands long enough to be understood.
2. THE LIGHT IS HIS and falls on what lies before him: at the end the stone in front of him is gold. It never shows through stone.
3. HE IS CUT CLEAN by water and stone in every single picture: "I want you to really be careful of the water and the platform clipping with the body and tentacles".
4. HE IS BIG. The camera goes back until he is in the picture whole, arms and all; the hero stays in it, small.
5. THE PLACE KEEPS STILL, so that he is the only thing that moves.
And of a whole move he had called very cool: "What is applicable to the fight when the swamp is drained?  Cause if it doesn't do anything then let's just skip that." A move that does nothing in the fight goes, however beautiful. Before you draw one, write down what it makes the player do.

## 43. THE PAGE IS THE PROMISE, ALSO FOR SKIN AND COLOUR

The Fleshmancer's drawn page, which has the owner's yes, shows arms of pink flesh; the game's had become brown boards tied with straps, and through three rounds of moves nobody had laid the two beside each other. So for every boss, once per round: cut the figure out of the page with his yes, cut the same moment out of the game, both at one size, side by side: skin, cloth, metal, head, colours. What has become wood, stone, plastic or paper that was flesh, cloth, bone or iron goes back.

## 44. A SIGN IS SOMETHING THAT HAPPENS IN THE ROOM, NOT A SHAPE DRAWN ON THE FLOOR (25 December)

Five bosses at once came back with the same fault: the exact outline of the blow, filled with something of the boss's own (ink, mirror, light, boards), and a pink line drawn round it: a pill, an ellipse, a
lane with clean edges. That is the red hitbox in new clothes. The owner was told that these fights are built so that no such shapes are needed. So:

- NO LINE ROUND ANYTHING, no pill, no ellipse, no box with clean edges.
- The sign is the boss's thing at work on the room BEFORE the blow: boards bend up and their nails jump; ink beads out of the stone; a window's light swings across; rime creeps from square to square; a shade
  grows; dust trickles out of the joints; the fog draws back.
- ITS EDGE IS THAT THING'S OWN EDGE: single drops, splintered board ends, single shards, torn light. Uneven, broken, never a curve.
- The pink and at the last quarter the gold go INTO the thing: the rims of the drops, the joints between the boards, the edges of the shards.
- It grows or runs from the boss toward where the blow will land, so that the eye goes with it, and it is at its strongest the moment before the blow.
- It covers at least 90 of 100 of what is struck. A little beside it does no harm. Where the two disagree the picture is right: the blow is made to fit the thing one sees.
- From far away too: a blow that finds the hero eight tiles off has its sign where it lands, not only at the boss.
- The boss's own body is the first sign: his whole wind-up says which blow it is.

THE TEST: take boss and hero out of the still. Does one see a shape somebody drew, or something going on in the room?

What right looks like (the Turnkey, art/turnkey-page db88f1224, docs/audit/2026-12-25/turnkey-page/signs.jpg): his own lantern draws in on the stones he will strike, and the shade of his key with its teeth creeps over them; the shades of his chains run over the stones ahead of the chains; the bars rattle in their holes before they shoot. Each sign is made of what HE has in his hands, falls on what the ROOM is made of, and would be there if nobody were playing.
What still goes wrong most: a tidy parallelogram (fray it: half-lying blades, a stone further out, a stone left out); the same little thing in rows (turf with grass heads in rows is a cabbage patch); a pattern of even lines (fog as even waves is water).

THE TOOL FOR STONES: godot/scripts/room_signs.gd (branch art/ranged-runs, feaf53079, switch --roomsigns=1; pictures docs/audit/2026-12-25/ranged-runs/signs-in-the-room/). It takes the floor as it stands on the screen and lets that floor's own stones sink, tilt, hop and split, light in the joints, wind, grit, the thing's own shade. Use it before you make one of your own, so that all bosses speak one language.

## 45. WHERE THE BOSSES LIVE NOW (25 December)

One level has one boss, no miniboss beside him and no quest. The Stoker is the boss of the black iron prison; the Chained One gets a shore of wrecked ships; the Troll Chieftain the trolls' old city in the jungle; the Mist Wolf a frozen lake; the Turnkey rests. The way into every level is the portal, a wheel of rune stones in the town (branch art/portal, 27e7df130, docs/audit/2026-12-25/portal/): it has the owner's yes, and it is the measure for every THING that is painted from now on, as the Stoker is for the bosses: somebody really built it, out of real pieces, each with its own wear, and there is a joke in it.

## 46. HEROES ARE ONE FAMILY BY THE BRUSH (the owner, 25 December; where an older section says otherwise, this one counts)

"She doesn't really match the art style of the rest of the game.  And the skeletons aren't really up to par" (the Necromancer, sent back four times). "The spellslinger also sticks out in the line up of heroes.  His art style is closer to the old than the new" (the Gunslinger, whose design he had loved). The Cannoneer, the Gladiator, the Cleric and the Assassin are the measure; the Gunslinger painted again (dc7f5e0db) and the new Necromancer (1e26d590c) have his yes since.

1. THE BRUSH, NOT THE BUILD. A hero may be tall or squat, thin or broad; what must be alike is how he is painted: large calm planes, each stuff in three to five clear tones a good step apart, a dark line only where one form lies over another. No specks, no stripes, no thin strokes, no filigree, no netting, no smooth ramp of nine tones.
2. IT CAN BE COUNTED. `docs/audit/2026-12-25/tools/patches.py` (branch claude/happy-shannon-jfjx0w), on 1:1 cut-outs:

   | standing, front / back | dots of one colour together | in patches of 12 and more | neighbours of another colour |
   |---|---|---|---|
   | Cannoneer | 6.2 / 6.5 | 63 / 62 % | 38 / 38 % |
   | Gladiator | 4.7 / 4.4 | 50 / 51 % | 45 / 47 % |
   | Cleric | 5.1 / 6.7 | 51 / 62 % | 43 / 34 % |
   | Assassin | 6.3 / 6.5 | 65 / 62 % | 38 / 34 % |

   Aim: 5 and more together, at most 45 % of another colour, in EVERY move, not only standing. A number proves nothing by itself: a grey sack has the best one. It only tells on specks.
3. LOOK AT HIM BESIDE THREE OTHERS, five times enlarged and at one time, before anybody else sees him, from the front AND from behind.
4. "UPDATED" MEANS A NEW DRAWING, never new colours on the old one. Three rounds of colours on the old Necromancer were three rounds lost. Whoever has seen a drawing that was turned down draws it again: do not open it.
5. The bosses add one thing: the hard light. Almost white planes against near black, colour in the shade.
6. What stands beside a hero is held to the same measure: helpers, dead, turrets, golems, the weapon, the fire.

## 47. THE THREE-WORD TEST, AND WHAT ELSE THE NIGHT OF 25 DECEMBER TAUGHT ABOUT FIGHTS (where an older section says otherwise, this one counts)

Two fights that had passed every check came back within an hour. The pair: "Honestly, I have no idea what’s going on that entire fight.  The sheer over the screen is really bad." The wolf: "The wall of fog with the three wolves are bad.  The ice reflection doesn’t work at the end.  He spends 75% of the fight on his back and the paws upside down look off". And of both: "Most of the wind and fog isn't great either". So, before beauty:

1. THE THREE-WORD TEST. One picture every two seconds, at the phone's size, no sound, shown to somebody who knows nothing. Can he say of each in three words what happens? "He smashes." "She dives." "He's got me." No tale, no physics to work out, no trick one has to be told. A move that needs a sentence goes.
2. NOTHING IS EVER LAID OVER THE WHOLE PICTURE: no sheet, no veil, no squall, no wall of fog, no tint. Mist lies low, never over the hero's chest, on a third of the picture at most. When a hall goes dark for a moment, the boss and the hero stay lit.
3. THE BOSS IS SEEN, whole and on his feet, at least 80 of 100 of the time. Hidden, away or lying: count it, write it in the report. Lying helpless at most 8 to 10 of 100; all openings together at most 25 to 30. Never the same opening twice running.
4. AN ANIMAL FALLS ON ITS SIDE, never on its back with its paws up. No faint copies of the boss, no mirror pictures of him, no three of him.
5. FOG, WIND, SAND, DUST, SMOKE HAVE FORM like everything else: torn banks with a crisp, stepped, moonlit rim, three clear tones, gaps one can look through; they come from somewhere and go somewhere. Not a smooth white smear, not foam, popcorn, cauliflower, not a quilt of rings.
6. A STROKE THAT MEETS A STANDING THING HITS IT: "some of the swipes just flow right over the busts lol they aren’t there". It breaks it, bends round it, stops at it, or stays short of it.
7. A WEAPON NEVER LEAVES THE HAND BY A TRICK: "I don’t like how he drops and picks up his horn". It never falls and pops up in the other hand, never vanishes from the ground. Thrown and caught, one sees it fly and sees the hand close. Best of all, he keeps hold of it.
8. WHOEVER IS CALLED UP BESIDE A THING MUST BE ABLE TO WALK AWAY FROM IT: "Weird patient guy in the background is stuck on the bed the whole time". Every foe that is set down gets a free tile and a free way.
9. A MELD IS SEEN BEING MADE: "a little more to show the melds coming together in his attack". What passed: two signs, two hands, three blows, each blow changes the thing, and the third is the word they both shout (art/final-boss-far 3199d3db4).
10. A TRAIL IS MADE OF WHAT THE THING IS: tongues of flame, needles of ice, sparks, drops, straw. Two smooth coloured bands are a rainbow.
11. A SIGN THAT GROWS stands whole at 60 of 100 of the warning.
12. A FILM SHOWS THE TRUE FIGHT: the hero's and the boss's real life, about a minute; never led by hand unless the report says so.
13. NOTHING READS AS LETTERS OR NUMBERS by accident; an upright post with a beam across is a cross; small glints with four points are crosses.
14. What lies broken is broken out of its own stuff, never a black hole; no flat black crack lines (a spider), no flat red blood discs (pills), no furrows in rows (a ploughed field).
15. NO MODERN HARDWARE: no missiles, tubes, bulbs, screws with slots.

GOOD SIGNS, as examples of section 44: grass that goes over like a wave; flags that leap ahead of him, flags that bow aside; gold in wet ink; rain that stands still; a crown's own shade that sinks; boards that bend up; window light that swings across; joints that pop like stitches.

## 48. What came back in the night of 26 December

- THE OWNER'S YES STANDS ABOVE EVERY RULE OF THIS PAGE. If a rule here, or an order of mine, would change a picture he has said yes to, leave the
  picture as it is and tell me. (The portal's carved signs were made into filled shapes because some could be read as letters; near, they looked
  like blots of ink. They went back.)
- MIST, SAND, SMOKE OVER A FLOOR need three steps: the floor, one or two steps paler the mist, black in front of it the figure. Mist as dark as the
  floor it lies on is a ledge of rock. It never lies still: its rim rolls slowly. Its foot thins out in broken strips, no dark line under it.
- A CRACK is a dark slit with one lit edge, broad where the blow fell, thinner and thinner as it runs, forking at sharp angles, flat in the floor's
  perspective, a few splinters at its start. An even light line is bent wire; a line that comes round to itself is a lasso.
- WHAT IS HEAVY LEAVES ITS TRAIL ON THE FLOOR, not in the air. Ribbons behind a flying marble head make it a shuttlecock. Heavy comes in bounces, each
  lower, each with its own mark on the ground, and turns over so that one sees every side of it.
- THROWN INK, WATER, OIL: broad and wet where it leaves, combed, torn into threads and drops at its old end, on a true round curve. A band of one
  breadth with corners, or with a line round it, is a hose.
- CLAWS: four broad cuts close together, curved, thick in the middle, and what they cut flies. Thin parallel lines are a comb.
- WHO LIES THERE lies with his head in sight, breathing. A dark body whose head is hidden is a rug.
- ONE FIGHT, ONE WAVE: the front of a shout, the ring of a blow, the wave of the last note are the same wave drawn once and well, in pieces and sizes.
- SMALL PALE THINGS STREWN ABOUT (bones, sticks) are aeroplanes, crosses and letters at the phone's size. Few, large, half buried, at the rim.
- ONE FLAT COLOUR IS NO GROUND. Three calm tones in large shapes, a lighter rim where the light falls in; and what the boss does leaves its marks in it.
- WHAT BREAKS breaks into few, large pieces one can count and name: half a face, a crown, a hand. Crumbs in a heap are sugar.
- AN ORDER THAT TURNS UP A SECOND FAULT BEHIND THE FIRST: mend it everywhere, as the "nobody stuck" work did (docs/audit/2026-12-26/nobody-stuck/):
  one patient on one bed was the owner's note; the crowds of every floor had it.

## 49. The small hours of 26 December: bones, faces, beaches, maps

- A SKELETON IS NIGHT BETWEEN BONES: ribs, waist, forearm, shin, one looks through all of them. A limb closed from shoulder to finger is a sleeve.
  His face: a brow ridge down toward the nose, hollow cheeks, a jaw with teeth, the light one or two dots deep in the black of the socket. An egg
  with two large eyes is a little alien, and sweet.
- WHERE A THING SITS ON A BODY: nothing with a face, nothing long and nothing that hangs, between the legs. Look at the front view once with that one
  question alone.
- A THING HELD IS NAMED FROM THE FRONT TOO: a straight rod with a dark cap is a marker pen, a smooth cone an ice cream. A claw is tied on sideways;
  a shield is broad, carried before the chest, has a ridge and a chipped rim, and the leg under it stands free.
- A POINTED COWL ends in a short stiff tip that stands and leans back. A long end that hangs is a nightcap; with a beard, a gnome.
- RUNES ON CLOTH bend with the cloth, go round its edge and light it a little. Flat ones are stickers.
- A GESTURE is read without the line. One raised palm is hello, or stop. A shrug is two low palms and shoulders at the ears. The sleeve lies with the
  arm; a bare wrist out of a black oval is a flower in a pot.
- A STAIR: one sees that one climbs, step over step, lit edges, worn hollow in the middle. Paved courts with low walls between them are courts.
- A FOREST'S ROOF, A SEA, A MEADOW from afar: large shapes of three sizes, light on some of them. Never one even carpet.
- A BEACH: no flat black scrawl where somebody lay (a stick man), no round flat sandbank with a hard rim (a cut potato), no even oval of equal stones (a
  circle nobody built), no torn pale patches all over (camouflage cloth). Off a wreck fall sand in sheets, water in threads, wood in pieces, never a
  cloud of small pale squares (a fault in the picture).
- A HORDE IS SEVERAL AT ONCE FROM SEVERAL SIDES. One foe after another for seventeen seconds is a row of duels, whatever each of them can do.
- YOUR SOUNDS MAY BE THERE ALREADY: before you take a film look into docs/audit/<day>/sounds/ on the branch claude/happy-shannon-jfjx0w. They are made
  ahead of you from the names and times in your script; a film without them is taken twice.
- MEASURES FROM TONIGHT (the main chat's look, the owner has not seen them yet): the map of the Broken Tusk (art/jungle-way 83a73b272), the wordsmith's
  face (art/talk-faces b1f89f990).
