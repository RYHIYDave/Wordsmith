# Helpers: read this page whole, then your brief

One helper, one job, one branch. This page was made new on 26 December 2026 out of the long one, which stands beside it
(HELPERS_LONG.md, sections 0 to 49, with every example and the owner's words in full; look a section up when your job is that: the
numbers in brackets below are its sections). Where two things differ, this is the order:

1. **What the owner has said yes to.** If a rule, a brief or an order would change a picture he has said yes to, leave the picture and say so.
2. His rulebooks: docs/gameplay/RULEBOOK.md and docs/art/RULEBOOK.md (as they stand on claude/happy-shannon-jfjx0w: nineteen and twenty new rules since 26 December, right after the Pillars, read them first), docs/art/ATTACK_STANDARD.md. You follow them, you never change them.
3. Your brief. 4. This page. 5. The long page.

## 1. The game, and how you work

- Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`), seen from above at a slant; a tile is 64 by 32 dots, the hero 58 dots tall. Every picture is painted by
  code in TypeScript (`src/art`, `tools/`) and baked into files the game loads. The browser game that code once was is retired. An app, not a browser game.
- Alone: no helper agents, no workflows, no messages to anyone, no pull request. NO PAID GENERATION of any kind.
- FIRST CALL, both in the background: `npm install --no-package-lock` and `godot --headless --path godot --import` (ten to eighteen minutes on a fresh machine).
  Read while they run. Several commands in one call, output cut short, one contact sheet instead of many pictures; search for lines, do not open whole files.
- Push to your own branch only, and often: the machine can be taken away at any time. Code in commits of its own; pictures and films in others (films never go into the
  release). Never commit `package-lock.json`, `node_modules`, a stray `.uid`.
- ANYTHING NEW IS BEHIND A SWITCH THAT IS OFF (`static var NAME := false`, read as `--name=1` in main.gd beside the others). Off, the game is as before.
  With the owner's yes it goes in for everybody, without a switch in the menus, and THE OLD THING LEAVES THE BUILD WITH IT: its sheets, sounds, lists (tools/waiting_files.py, the export filters).
- One version of anything, unless the brief asks for more. The same thing failing twice: push what there is and say so, no third try of the same kind.
- If the brief is wrong about the code, say so with file and line, and do what it means. A doubt of yours belongs in the report: helpers have been right against briefs.
- A STEP ENDS WITH A PUSH AND YOUR TURN ENDED. The report is the message of the last commit, ten lines or more, its first line as the brief says: what each picture shows;
  what you decided and why; the checks with their own printed last lines; what is still weak; what you did not check; switches; files to know; memory added; time taken.
- Test what your change is about, and stop once it is known to work. Never the whole suite. Never switch a test off to get green.
- WHATEVER HAS A NEW PANEL, BUTTON OR TALK IS TRIED WITH REAL TOUCHES, never only with a mouse: on 26 December no phone got past the first talk in town, and every check of ours had pressed with a mouse.
  `tools/test_page_finger.py <dir> [hero]`: a new game with nothing but a finger, from NEW GAME to the end of the second talk. It is the first check before every update.
- NOTHING NEW IS BEHIND A SWITCH FOR THE OWNER ANY MORE: since the evening of 26 December everything finished is on (godot/scripts/everything_on.gd, one list). Your own new thing: `--name=1` while you build it; ready, its flag
  goes into that list and what it replaces out of the packs. A check of a fight: say with which hero (level, talents, words) and which hand it was made; a hand that does not know a new fight's signs loses it and proves nothing.
- The repository is PUBLIC: nothing about the owner, money, plans or this way of working goes into it. Quote him only in words that already stand in it.

Running it:
- a check or pictures: `timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=<check> --shots=<ABSOLUTE dir> --phone=1266x585 --touch=1`
- a film: the same with `--write-movie <file>.avi` before the `--`, then ffmpeg to mp4 at 1266 x 584; `--bossclean=1 --barefilm=1` where your base has them; `tools/*_film.sh`
- `npx tsc --noEmit -p tsconfig.json` has old errors: yours add none. `node --import tsx --test tests/<file>.test.ts`, only the files your work touches.

## 2. THE GATE: hold every picture and film against this before you push it as done

1. HAS HE PICKED THIS LOOK ALREADY? His pick and yours side by side at one size. Yours must not be smaller, paler, flatter, emptier or busier.
2. ONE SECOND, AT ONE TIME, THE PHONE'S SIZE. What would a stranger say it is? And what ELSE could a child take it for (section 14)? From the front, from behind, and as one flat black shape.
3. THREE WORDS. One picture every two seconds, no sound: can anybody say in three words what happens? "He smashes." "She dives." A move that needs a sentence goes. [47]
4. DOES ANYTHING PASS THROUGH ANYTHING: cloth, legs, arms, hair, shields, stone, water, a platform's edge? Two feet on the ground, every hand closed round what it holds.
5. Every head seven times enlarged, from every side. What sits or hangs between the legs? Nothing may.
6. Frame by frame through every fast moment. One light, one size, one side, one hand, from the first picture to the last.
7. Is EVERYTHING that belongs to it new too: what he comes out of, throws, breaks, calls; his icons, animals, helpers, remains, the things in his hall? One old thing beside new ones shows at once. [19]
8. Is there room to fight, and can one find boss and hero at any moment?
9. Letters, numbers, crosses, badges by accident? Anything from section 13?
10. Would you bet on his yes? If not, mend it once, then say what is weak. Never call it done if you would not bet on it.

## 3. How a thing looks: for everything

1. WHO IS HE, WHERE DOES HE LIVE, WHAT IS HE MADE OF? Three lines on paper before the first dot. Shape, stuff, colour and what he does follow from them. His colours are his place's.
2. What he loved in one thing is NO recipe for the next: no second furnace in a belly, no second blue light from behind. The measures (section 15) say how WELL, not what.
3. Bold figure first: half shut eyes see three or four large patches. Then the drawing on top. MUDDY is many middling dark tones side by side: one very dark zone, one middling, one bright, apart.
4. NO PART IS A PLAIN SHAPE. Ball, box, cone, stick, tube are not finished: a tooth swells at the gum, a stone has a broken face and drill marks, a plank has grain and a split end, a shoulder runs from the
   neck into the arm. No two alike. A mark is two dots at least. The solid (src/art/anew_solid.ts) gives form and light; that is half the work, the drawn things on it are the other half.
5. NEVER FLATTER. One light from the upper left, and it is obeyed: a third of the figure really dark, sharp shadows thrown on himself, the COLOUR turns as it darkens (never plain black, never brown over all).
   Crisp steps, no soft gradient, no smooth render's shine, no balloon. NO BLACK OUTLINES, BUT ON THE TWELVE HEROES: these all have the same one-dot dark line (#120f2c) round them, inside the cyan light, and where one part ends before another (his pick of the evening of 26 December, shown all twelve both ways: “Yeah A for the lining”; `deepSeams = false` in anew_solid.ts). On everything else none, round nothing and round no part of it: his words of 26 December to a skeleton with a dark seam round every bone: “Nothing should have those black cartoony outlines.  Nothing else in the game has those anymore”. Forms part by LIGHT AND SHADE: the one behind a whole tone darker; where a seam is needed it is the deep tone of its own stuff, never near black. COUNT IT with docs/audit/2026-12-26/tools/outlines.py on the cut-out: line at most 8 of 100, edge at most 60 (bones 27); src/art/picked_solid.ts lays such a seam by itself; round every hero and living monster one dot of light in its side's colour; a soft dark oval under who stands.
6. The stuff is named at first sight: cloth hangs from somewhere in folds, iron has an edge and a dent, bone has joints, wet stone shines, skin is skin (not boards with straps).
7. Glows are kept: cyan is the friend's; pink burning to gold is the enemy's; a real fire is orange. Nothing else glows. A light belongs to its thing and moves with it; it lights what is near.
8. "UPDATED" MEANS A NEW DRAWING, never new colours on the old one: put the flat outlines side by side, if they are the same it is a repaint. Size, age and what he once chose about a face stay.
9. No modern hardware. No books, pages, letters, library. Original designs only.

10. WHAT STANDS ON THE GROUND SITS IN IT: a dark contact line, the same shade every other thing there throws, cracks out from under it if it is heavy. No block floats (“the blocks kinda float which is weird”).
11. ONE STUFF LOOKS THE SAME FROM EVERY SIDE: its light glides as it turns; it never jumps from white to black.
12. Things that differ only in how they look need a reason, or it is kept simple.
13. REIMAGINE = THE SAME IDEA, DRAWN FROM NOTHING. His words, 26 December: “Reimagine means take the idea and redraw it without using the previous attack as a template.” The idea stays what it is (a circle that explodes
    stays a circle that explodes); not one shape, picture, sound or beat of the old one stays. Do not open the old pictures while you draw.

## 4. Heroes: one family by the brush [24 to 27, 46]

- Large calm planes, each stuff in three to five clear tones a good step apart, where one form lies over another a darker tone of its own stuff (on a hero the one-dot dark line of all heroes). No specks, stripes, thin strokes, filigree. COUNT IT with
  docs/audit/2026-12-25/tools/patches.py on 1:1 cut-outs: 5 dots of one colour together or more, at most 45 of 100 neighbours of another colour (Cannoneer 6.2 and 38, Gladiator 4.7 and 45, Cleric 5.1 and 43,
  Assassin 6.3 and 38), in every move. For cloth and faces; a skeleton needs its gaps.
- Tall or squat as his design says; alike is how he is PAINTED. Look at him beside three others, five times enlarged, front and back.
- THE FORWARD RULE: head, chest, both hands, the weapon and what it does all go the way he faces. Nothing is spread to the side or turned to the camera to be seen. In every one of eight sides one can say where he looks and
  where the weapon points, and it is the same way. Whirls are free while they turn.
- A weapon is held as one really holds it, seen from every side. It hangs or rests low and ready; nobody drags it; it stays in the hand and does not pop from one hand to the other. Natural everyday stand: no crossed arms, no waggling, no high knees.
- A face is a brow line, two eyes of one dark and one light dot, a nose with its shadow, a mouth, a jaw. Eight times enlarged beside a finished hero's. What must be read is at least eight dots large; a count goes over the head.
- What swings leaves its own path: the trail is the sheet the blade itself sweeps, made of what the thing is (flame, frost, sparks), never a ready-made crescent, never two smooth coloured bands (a rainbow).
- THE ROLL (his words, 26 Dec: “Roll is pretty short and I don’t want rolling to be faster than. Running.  Talents can change roll into something else I.e. rocket jump for the tinkerer or shadow step for the warlock but
  it’s always roll to start with”): a swipe is the same short plain roll for every hero, no wait, never faster than running; a talent turns it into something bigger with a wait of its own, and while that is not back he just rolls.
- In a hero's film one sees each RULE of the move without words. Every new hero is also tried in a real horde of several kinds. A film shows him moving all the time, foes from several sides, struck foes fly.

## 5. Monsters

- Every one, however small: a skeleton one can follow, hands with fingers, a face or head one can name, three or four stuffs that differ in colour AND lightness, an attitude that says what he does for a living, one thing nobody
  else has. The outline alone names him. It leans; nobody stands like a pin. [29]
- A monster is no man in a suit: no upright trunk with two arms hanging. It does not stand and wait; it lies, circles, chews, looks. [18]
- A NEW LEVEL HAS SIX KINDS: four new, two from the game; three small, two medium, one large. Small ones have one attack, medium two, large two or three; each has a plain one. The bigger the hit, the longer the wait after it.
- Small ones come as a CROWD: several at once from several sides, more than one sees at first; one after another is a row of duels. Whoever is set down has a free tile and a free way (free_place.gd).
- The living look alive and the dead dead: within a second two tones darker and duller, gone after about two; at most forty on the screen.
- Four true facings each, painted; nothing mirrored so that a weapon changes hands. The enemy's thin pink edge.
- A skeleton is night between bones: one looks through ribs, waist, forearm, shin. Hard brow, hollow cheeks, teeth, a dot of light deep in the socket. [49]
- An animal is that animal in its bones and its walk: broad where it is broad, haunches, hocks, paws. It falls on its side. Birds' and bats' wings curve as they beat.

- BONES: the measure are the game's own small skeletons (godot/assets/dead/dead_skeleton_0 to 2, dead_archer_0): thin bones with knobs, gaps one looks through, a round skull with shaded sockets and a hanging jaw,
  brittle crouching stands, five or six tones, no dark seam. Large calm planes are for cloth and faces, not for bones. (Sent back: a square head with cut-out angry eyes and white squares for teeth = a pumpkin lantern.)
- WHAT FIGHTS FOR A HERO is never painted worse than the enemy's thing of the same kind: lay the two side by side at one scale before you push.
- WHO STANDS GUARD STANDS TALL: back straight, shoulders broader than hips, feet a hip's width apart, weight on one leg; no crouch, no pressed-together legs (a mannequin), no arm stretched out like a pointer. His weapon is at
  first sight another stuff than he is: steel in a bone hand, never a rib. Nothing looks stuck on him: a garment hangs from both shoulders and is the same garment from behind; a cloth round a skeleton's hips is no closed tube (shorts).

- WHOEVER FALLS LIES FLAT: head, hip, knees and feet on the ground, a soft shade under all of him, never behind or over his own weapon. Several fallen lie in several painted poses.
- THE SAME CREATURE ON TWO LEVELS GETS TWO COLOURS, each fitting its place (the centipede: green and orange in the jungle, blue and yellow on the mountain).
- EVERY ENEMY CAN BE REACHED by a hero with a sword: nobody attacks from a wall or a tree without coming down.
- LITTLE RED LIFE BARS over every enemy from the first hit until he is dead; a film of a level played shows them.
- A MONSTER MOVES IN REAL PAINTED PICTURES like the others. An old one among new ones is thought up anew; new colours are not enough.

- WHO IS STRUCK IS SEEN TO BE STRUCK: a blade as long as a wagon takes a hero off his feet and throws him the way it goes (hero.gd has the throw); standing there with a paler face is no hit. What cuts a floor leaves a pale scratch
  with chips, no thin black line.

## 6. A boss's look [9 to 13, 20, 30, 43]

- An updated look from the outline up, held against his drawn page: THE PAGE IS THE PROMISE, also for skin and colour, helpers and small things. Cut both out at one size, side by side, once per round.
- One hand drew them all: a line-up with the Stoker, the Moth, the Stag, the Warden at one size on one ground.
- He is FOUND in half a second: the brightest or the darkest large thing in his hall, by light and outline, his middle at least 50 of 255 away from the floor round him, in every act.
- LIGHT ENOUGH, or the boss is the light: middle of the picture 76 to 127, brightest tenth 102 to 186, 1 to 27 of 100 darker than 40 (docs/audit/2026-12-25/tools/dark.py <film>).
- Golems have no face. A big head makes a small man: size goes into legs, back, shoulders. A giant is never cut off by the picture's edge. Eight sides, each painted.

## 7. A boss's fight

DRAWN FIRST, one page: each move a row of three or four moments over his own hall, its name in two or three words, one plain line; the same as black shapes. [15] Then stills, then motion.

THE OWNER'S THREE TESTS: **thematic** (everything he does is what such a one does: write ten things he does all day, the moves come from that list), **very cool to look at**, **strategically interesting** (each move sets a small question
with a clever answer: bait it, use it against him, get behind it). [13]

1. EVERY MOVE IS SOMETHING THIS CREATURE DOES WITH ITS BODY, and it hits him where the body is. Not a thing in the middle that makes shapes on the floor.
2. The whole body in it: weight first and slow, the blow quick, dragged on by his own swing, a second bent over it. A notch too high rather than a notch too low. A mend never makes a move smaller.
3. FEW AND WILD. One plain everyday blow, quick to read, a third to a half of all he does; something great every five to eight seconds; never the same great move or the same opening twice running. Not every blow ends in a slam on the ground.
4. NOTHING LIES OVER THE WHOLE PICTURE: no veil, sheet, squall, wall of fog, tint. When the hall goes dark, boss and hero stay lit, about four seconds at most.
5. HE IS SEEN, whole and on his feet, 80 of 100 of the time; lying helpless at most 8 to 10; all openings together 25 to 30. Count it, write it down. No faint copies, no mirror pictures, no three of him.
6. HE MOVES: after every second attack he is somewhere else; no two seconds of nothing. HIS WALK IS CALM: few things move, large and slow, the head still.
7. EVERY MOVE CAN HIT: the middling hand at least once in eight, the one who never dodges two in three. Never aimed at where the hero stood 0.7 s ago. Warning 0.5 to 0.8 s for the everyday blow, 0.8 to 1.2 s for a great one.
   Measured with the time from the first sign one can SEE. [16]
8. EVERY BOSS IS FOUGHT TWICE, up close and with a hero who shoots from afar. Whoever keeps six tiles off for five seconds is reached, and something is wanted of him. [40]
9. A MOVE THAT DOES NOTHING IN THE FIGHT GOES, however beautiful. A tale behind a thing is for us; if the sentence needs "because in the story", it goes. [17, 42]
10. ABOUT A MINUTE (45 to 75 s); the four big ones (Fleshmancer, Drowned Eye, Censor, Moth) and the Warped Wordsmith up to two, in three acts that change him and the hall for good. His life is set for that time; it is long by what one dodges.
    HOW HARD HE HITS: harder than you think (his words, 26 December: “The bosses, and probably everything should do significantly more damage.  I should not be able to do this”: he had stood still before a boss for a minute).
    Measured with a hero as a REAL player has him at that door (level, gear, words, barrier), never a bare one; whoever stands still, whatever button he holds, is dead within 15 s; who never dodges falls in 8 of 12, a middling
    hand wins 9 of 12. The numbers: docs/audit/2026-12-26/queue/hits_harder.md. Never made easier by smaller or slower moves: by clearer signs and pauses.
11. WEIGHT RESTS on something one sees. A chain is dark iron, sags, drags, goes taut with a jerk; what falls lies where it fell; what holds this up? [21]
12. A STROKE THAT MEETS A STANDING THING breaks it, bends round it or stops at it. What breaks breaks into few large pieces one can name. What he does leaves its marks in the hall for a while; the paving stays where it was.
13. Nobody hangs on air, leans on nothing or on his hammer; change of hold is a change of grip one sees; no grab by the throat (by the leg). Nothing hides a fight.
14. HIS END is a scene of 4 to 6 s out of what he is, in the light; not to his knees and then forward. The loot falls when he is gone.

- IN EVERY ACT ONE SEES THE BOSS HIMSELF DO THINGS. A boss who hides in his scenery (in arteries, tubes, walls) got “What is he doing?”. His own hands, his own weapon, before the eyes.
- WHAT FLIES MUST LOOK LIKE FLYING: no furrow, no dust, no trail on the ground under it; its shade runs apart from it, smaller and softer the higher it is. (A chain swung round his head was read as sliding on the ground.)
- He carries ONE chain, ONE weapon: not bound to two posts and an anchor at once. He dies where he is killed.

- A SLAM HAS WEIGHT: it hangs a moment at the top, the whole body hauls it down, it buries itself, the ground really breaks and stays broken (“Put some weight in his swing, and some smash into the ground.”).
- FOG AND DARK ROLL IN AND ARE TORN AWAY, a second and more each; never just on or off.
- THE LAST PART OF A BOSS DIES LIKE A LIVING THING: it makes one last try at the hero; it does not stand forgotten and tip over.
- A build driven to its end may be as wild as that makes it.
- NOTHING IN A SCENE OR A FIGHT COUNTS ON WHERE THE HERO STANDS: “A hero has a 99% to not be standing where you think they're going to be standing.” He is everywhere, he runs, he keeps away. What must be seen, the boss does by himself.
- A SWIPE IS AS LARGE AS THE WEAPON THAT MAKES IT. Light and swipes throw no shadow.

## 8. The signs of his blows [41, 44]

No red fields in the new boss fights (ordinary monsters keep theirs). A SIGN IS SOMETHING THAT HAPPENS IN THE ROOM, NOT A SHAPE DRAWN ON THE FLOOR: boards bend up, ink beads out of the stone, window light swings across, rain stands still, grass goes over.
- Made of what HE has, falling on what the ROOM is made of. Its edge is that thing's own edge: drops, splinters, shards. No line round anything, no pill, no ellipse, no box. Pink, and gold at the last, go INTO the thing.
- It covers 90 of 100 of what is struck, runs from him toward where it lands, is whole at 60 of 100 of the warning, strongest just before the blow. From far away it stands where the blow lands.
- TEST: take boss and hero out of the still. A drawn shape, or something going on in the room? Then: can anybody put a finger on the place that will be hit?
- Tools: room_signs.gd (the floor's own stones sink, tilt, split, light in the joints), from_far.gd, boss_signs.gd, signs_*.gdshader. Use them before you make your own.
- A FLAT MARK ON THE GROUND NEVER LIES ON A WALL, A RIM OR A DROP (of a pool of poison: “covers the walls like it's plastered to the front of the screen”): it is cut to the open floor (`open_floor` in signs_slabs.gdshaderinc).

## 9. An entrance [7]

Seven to ten seconds, one piece of business, done slowly and well by himself in his own hall, understood without a tale; one quick blow at the most. The boss of the scene IS the boss of the fight: same size, same look. HOLD BACK, THEN SHOW, one thing at a time.
Start close on what he does, then pull back; the hero small in the same picture. No stock roar, no whispered line, his line tied to what he does. Not again on a retry. boss_cine.gd's header has the keys; no two scenes share an idea (the list is in the long page).

## 10. Places and levels

- THEMED AFTER ITS BOSS: at one second one says who lives there. ONE great thing a floor. Nobody else's floor has its light. Something slow moves the light: a window's slab, a lantern, a wave of dark; never behind a warning.
- EVERY ROOM HAS A CHARACTER (“The king's hall doesn't have any character and needs work.”): in three words what room it is and who lived there; no two rooms of a level share their recipe or their light.
- THE SCALE: a wall's block 9 to 11 dots high and 20 to 32 across, a paving stone half a tile, at most one (docs/audit/2026-12-23/scale/THE_SCALE.md). Only the one great thing is large.
- ROOM TO FIGHT: full along its walls, free in the middle; a boss's hall at least 16 by 13 tiles with a free circle of 11; what is thrown lies four seconds at most. But no hall is barren: walls, light, floor tell whose it is.
- THE GROUND is three calm tones in large shapes, a lighter rim where the light falls in, a third of the screen in shade; each ROOM its own ground. No torn pale patches with loose dots, no even carpet, no dark L shapes, no rows. It takes part: waves wipe the ripples smooth, what fell leaves its dent.
- The way: drawn as a map first; wide places, few narrow ones; one is led by something one sees (a chain, footprints), not by an arrow; five chests or so off the way; five to eight minutes; one boss, no miniboss, no quest. Harder toward the hall, quiet before it.
- A stair climbs, step over step. Water is one long low front with the sky in it. A forest, a sea from afar: shapes of three sizes, light on some. Walls have their corners. Nobody and nothing stands in a wall.
- LIGHT COMES FROM SOMETHING ONE CAN SEE, in every level: one window, one beam, one patch with its bars, in the window's own shape; a fire's pool is a clean round in painted steps round its flame, never whole plates, never loose dots,
  never a slice cut out by its own post. A beam out of nowhere is taken out. The models: level 1 (src/art/king_vault.ts), the wards of level 14 (src/art/high_windows.ts).
- EVERY LEVEL ITS OWN LIGHT (“I don’t want every level to look the same with the same light coming through all the windows.  We want variety in these levels”): the list is docs/audit/2026-12-26/queue/light_variety.md; no light idea twice.
- NO LOOSE SCRAPS OF LIGHT OR DARK: a pool of light is ONE piece, no islands outside it, no holes in it; a dark shape on a floor is the shadow of a thing one sees standing there, with its foot at that thing.
- WHAT IS PUT INTO A PLACE STANDS REALLY IN IT, and its place is lit for it (“B, but really get it in the alcove and adjust the lighting”). Nothing large in the middle of the way.
- EVERY ROOM HAS A CHARACTER (“The king's hall doesn't have any character and needs work.”): in three words one can say what room it is and who lived there, from one picture without a name; no two rooms of a level share their recipe.
- WHAT BLOCKS THE WAY IS SEEN: no closed ground without a thing on it, nothing hidden straight behind another thing (same x − y on the map), nothing large in the middle of the way.
- Everything on it is painted like it: chests, traps, waypoint, doors, torches, signs. With the new place on, traps and waypoint must still be made. Solid tiles: tools/solid_places.ts, solid_place.gd; pictures in the floor's own inks.

## 10b. Pages, trees, menus

- A PAGE OF CHOICES (a talent tree above all) says at one glance WHERE ONE BEGINS and WHAT ONE CAN TAKE NEXT: START beside its first talents with a bright double rim, what can be
  taken in full colour, what cannot yet about 70 of 100 as light; the shape of the whole stays readable from the first moment. Names stand always at the same place, at the far end of their
  branch, in one size, each branch in its own colour. A tree is only vaguely shaped like its hero, never a drawn picture of a thing; no shield in the Warrior's.
- EVERY PAGE OF THE INVENTORY FITS INTO THE INVENTORY'S WINDOW (“It’s still gotta fit in the inventory window dude”): the right half of the screen, the same edge, the same row of pages; nothing moves from page to page. Room is
  won by smaller plates and letters, never by a wider page. From every talent he has an arrow is seen to every one he can take next.
- A branch in two halves has its title centred between them. No branch without a title.
- A BUTTON SAYS WHAT IT IS (AXE, SWORD, HAMMER), and the one that is chosen is lit; never YOURS, SWAP, SELECT.
- LIKE THINGS SIDE BY SIDE HAVE ONE LETTER SIZE; no word is squeezed to fit, leaves its box or lies on another: give it room, or all of them go smaller together.
- A TOOL FOR THE PLAYER (map, row of attacks, lists) IS STREAMLINED AND FUNCTIONAL, never decorated (“Much more streamlined and functional”). On the map stands only what has been discovered. Nothing stands beside the inventory button.

## 11. Fire, water, fog, dust, cracks [47, 48]

- They have FORM: torn banks with a crisp stepped rim, three clear tones, gaps; they come from somewhere and go somewhere. Mist is paler than its ground, low, never over the hero's chest, on a third of the picture at most, and it creeps.
- Dust is back on the ground in half a second. Fire is torn tongues of different sizes. Steam rolls in soft-edged heaps and goes up. Thrown ink or water: broad and wet where it leaves, combed into threads and drops.
- A crack is a dark slit with one lit edge, broad where the blow fell, thinner as it runs, forking sharply, flat in the floor's perspective. What is heavy leaves its trail on the ground, not in the air. Claws: four broad cuts close together.
- A wave of one fight is drawn once and well. A light on a struck body follows the body, never its frame. Struck, a third of a boss flashes at most.

## 12. How it sounds [14]

- A sound is what the thing is made of. One act, one sound. A boss at most 1.2 a second, all his helpers 0.6; the hero's own are 3.6. Great blows deep but heard on a phone (150 to 600 Hz). No constant sound but the music. Struck, he does not cry out; one cry as he comes, one in his greatest blow, one as he dies.
- An own entry in monster.gd ATK (else he rattles like bones). Twelve play at once. LOOK FIRST into docs/audit/<day>/sounds/ on claude/happy-shannon-jfjx0w: yours may be made already; what is missing you name in plain words, with its length and depth.
- With a film: sounds.json, and what docs/audit/2026-12-23/sound/film_sound.py says (centre at most about 1,000 Hz, at least 40 of 100 under 250, at most 10 above 3,000).

## 13. Never, in no form

- A dark face with a red or white-rimmed mouth, a white grin, round white eyes, big teeth and turban, a bone through the hair; a dark-faced servant in livery with white wig and red mouth. A white wig, cone or cowl that stands in a point (it hangs, short and heavy).
- A three-armed upright sign, a zigzag with a bar, a circle with a cross, a diamond with legs, paired S-bolts, hooked cross, sun wheel; no crosses, no religious signs or statues, no real people's army, tribe or flag. No captives, nobody led on a rope.
- Whoever the hero fights is grown and never called a child. Nothing gory.

## 14. What a child would say (made and sent back; the long page has a hundred more)

| made | read as | | made | read as |
|---|---|---|---|---|
| smooth cone as a shield | ice cream | | straight rod, dark cap | marker pen |
| a hood's long hanging end | nightcap, a gnome | | small pale bones strewn about | aeroplanes, letters |
| flat black crack lines | a spider | | ribbons behind a thrown head | shuttlecock |
| ink or water of one breadth | a hose | | mist as dark as its floor | a ledge of rock |
| round foam, round smoke | popcorn, sheep | | round flat sandbank, hard rim | a cut potato |
| an even ring of stones | a campfire place | | an even orange tube of links | copper pipe |
| paler rings on a floor | a quilt, a target | | a body whose head is hidden | a rug |
| two or more smooth bands | a rainbow | | an open palm | hello, or stop |
| a round belly light with a slit | an eye | | fifty of one size in rows | a cabbage patch |
| an egg head with large eyes | a little alien | | a limb closed all along | a sleeve |
| boards tied with straps on arms | wood, not flesh | | tall pipes over a narrow robe | a hand out of the ground |
| a log on two ropes in an A-frame, a cube of bars | a playground | | a body before a stone's side, no shade under it | a man in a drawer |
| a white branch with two stubs | an aeroplane | | a floor of one even tone, however right the rest | bare, unfinished |
| a smooth pale spike as the trail of a striking head | a party hat, a knife in the neck | | a splash with round lobes | a paw print |
| a round orange knot over pale bones that lie in a cage | a red-haired person locked in | | a log with orange stakes at one end, hanging still | a wooden claw (fine in motion) |
| see-through dots, flat bars across | a broken screen | | a broken horn straight up on a skull | a cork, a candle |
| two blades exactly behind a skull | rabbit's ears | | a sword stuck upright in a lawn | a grave cross |
| a flat grey oval, hard edge, as shade | standing on a plate | | hair from behind in one straight block | a brick |
| a pale smooth block behind a head | a paper hat, a knife | | ten fallen ones in one pose, one way | stamps |
| round puffs, lit crown, dark foot, in green | shrubs, a salad | | dark flat forms with a bright rim, meant as gas | lily pads |
| light tiles with marbled bands in them | a rug | | mist with flat steps and a dark underside | slate, a ledge |
| a cloth closed round a skeleton's hips | swimming trunks | | a crack that runs up from an eye | an angry cartoon eyebrow |
| scales or plates on one shoulder only | a pack stuck on | | a rib as a sword in a bone hand | one more bone |
| a great wave with even upright stripes | a pleated curtain | | a bell or a ball hung before a head | a bell with legs |
| a dashed yellow ring on the floor | a game board (no drawn rings) | | a helmet drawn up to a point | an onion |
| short fat ribbons of wind | feathers | | a face or an anchor drawn into sand by thin lines | a stamp (let its own shade lie there) |
| round helmet with a rim | a World War soldier (never) | | mail drawn as dots | a knitted poncho |
| bones in a rip of the cloth | a crab in his belly | | sword that widens to its end | a paddle |
| standing collar, red lining, beside a skull | a red ear | | iron band round a skull | a sweatband |
| skull dome over half the head on a tall body | a balloon | | breath out of round puffs | popcorn, a cartoon's cloud |
| a fallen body with one leg up, no shade under it | a doll somebody dropped | | body behind the thing that killed it | hung over it, impaled |
| light as large smooth blobs in four flat tones | a plug-hole in a cartoon | | a round sign that grows with a straight dark cut | a slice of cake |
| a crowd of grey woolly wolves | a flock of sheep | | a crawling thing, head on a short stump, stub legs | a crawfish |
| rows of black drops with red rims as a sign | beads, a necklace | | a cut-off hand, stiff, tips over whole and pink | a rubber glove |
| a wooden bar, cream on one side, black on the other | a cork | | a coloured haze with a small badge about a boss | a fault of the picture |
| two smooth coloured bands as a trail | a rainbow | | a curved line under a round shape | a smile |

## 15. The measures: look at ONE that is like your job, large, before you begin

| what | where (branch or commit: path) |
|---|---|
| the bar for bosses: the Stoker | ebc159a8e: docs/audit/2026-12-23/stoker-anew/he_fights2.mp4 |
| things: the wheel of rune stones | 44a471bad: docs/audit/2026-12-25/portal/wheel.jpg, the_portal.mp4 |
| a level's ground, a hall in its jungle | 80635a194: docs/audit/2026-12-25/chieftain-jungle/done/close/fight.mp4 |
| a great moment held back, then shown | art/swamp-eye: docs/audit/2026-12-25/swamp-eye/2_he_comes_up.mp4 |
| words made into a weapon, two casters | 3199d3db4: docs/audit/2026-12-25/forge/the_forge.mp4 |
| a sign in the room; a fight from afar | b8a2bdcca: docs/audit/2026-12-25/from-far/crier/ (signs.jpg, from_far.mp4) |
| the heroes' family | 5c0771eee: docs/audit/2026-12-25/hero-films/ (cannoneer, gladiator, cleric, assassin) |
| new monsters of a level | 2d3205ec9: docs/audit/2026-12-25/chained-shore/four/ |
| a level's map; a way one can walk | 83a73b272 (art/jungle-way); 6ac7aea27: docs/audit/2026-12-25/chained-shore/way/ |
| small figures, good ones and mere shapes | claude/happy-shannon-jfjx0w: docs/audit/2026-12-24/line-up/good_and_shapes.jpg |

## 16. A film for the owner

- The TRUE fight or walk, one run, cut only at quiet moments; what is staged is said in the report. A boss about a minute, at most one and a quarter (the big ones two); a hero 18 to 25 s; a level's walk 65 to 75 s. Both runs of a boss.
- BARE: no words, names, bars, numbers, buttons, map, dotted rings, badges (except what his order asks to see). `--phone=1266x585 --touch=1`, the whole picture. 1266 x 584, under 12 MB, -16 to -18 LUFS, peak under -1 dB. YOUR SOUNDS IN IT.
- The hero stands beside the boss, not before him; both seen from the side most of the time; he comes in walking, never stands and waits. Foes from one side in waves with gaps, so that one SEES the hero. Every great move seen whole.
- Good light, new paint only, new monsters of several kinds on a rich new floor. No word that sets the boss on fire, no emerald blows. Play it back once before you push it.

## 17. The phone

60 frames a second on a middling Android phone. No picture over 4,096 dots a side; one byte a dot through scripts/ink.gd and tools/pack_pictures.py (a new `sprite.texture = f["tex"]` must go through ink.gd, else it is grey); nothing painted twice, short loops; no shader that copies the whole
picture, no light or particles without a thought. File names that differ only in capitals clash on the Mac that builds the iPhone version. Say what you add in pictures and megabytes.
- A step against shimmer may change only HOW LIGHT a dot is, never what it is of: one such step had eaten a hero's teeth and claws for weeks, and nobody saw it. After every
  such step enlarge teeth, claws, eyes, laces four times, before beside after.
- The first and the last single picture of every move must be the standing picture: lay the two over each other. A twitch of one picture is seen on the hero screen.

## 18. Things that are there: use them

| for | file |
|---|---|
| who comes where, which fight is on | who_comes.gd, anew.gd (FIGHTS, DONE), `--newfights=<name>`, `--placesanew=<floors>` |
| setting anybody down where he can stand and leave | free_place.gd |
| a boss's end, his loot, the light home | boss_end.gd, home_light.gd |
| a scene, and nobody hurt in it | boss_cine.gd, scene_safe.gd |
| what covers the hero goes thin | hide_clip.gd |
| the portal's run: levels, decks, strength | portal_run.gd (CARDS), portal_town.gd, town_talk.json |
| a monster's sounds, his height for bars | monster.gd ATK; the table of tops |
| the hand a figure strikes with | facings.gd (truly, hand); `--only=leftright --kinds=<your kinds>` |
| is any baked picture cut off at its canvas's edge (a claw, a horn, a wing that ends in a straight line; the Demon's stand was) | docs/audit/2026-12-26/tools/cut_scan.py <godot/assets> --only=<your figure> --sheet=<out.jpg>: run it after every bake and LOOK at the sheet; wakes that only end there are fine |
| how deadly, how long | docs/audit/2026-12-23/one-life/ (feat/one-life), check_boss_*_deadly.gd |

## Added on the evening of 26 December (his words and what I overlooked)

- A ROOM'S BACK WALLS ARE WHOLE AND OF ONE HEIGHT FROM CORNER TO CORNER; ITS FLOOR IS FLAT UP TO THE WALLS: no idle step, no platform, no low piece of wall between two high ones. (“Wall sections are missing and the floors have weird platforms”)
- NO KNOCKBACK OF THE HERO, by nobody: he takes a hit where he stands.
- EVERY LEVEL STANDS ON ITS OWN AT ONE GLANCE among all the others, and has its own kind of light; ideas for a place are real and calm, never extreme. (“Tone the ideas down, they don’t need to be that extreme.”)
- Light in four flat steps with a clean edge = a stencil. Pale lilac on walls and rims = icing. A light dashed line along wall tops or rows of dark dashes on a floor = stitching. A square basin with even steps = a swimming pool. A floor of
  huge even slabs in one grey = a parking lot.
- A hero upright with one foot behind the other = a narrow column on one leg. Both feet are seen, set wide.
- “More often” changes only how often: no tuning, no new round.
- His word SWOLD = swipe and hold, a hero's big move. The game's own texts keep saying swipe and hold.

## Added on 27 December (his words, and what a drawing has to do about them)

- AN OVERHEAD CHOP SHOWS THE BLADE STRAIGHT UP OVER THE HEAD, clear of helm and shoulders, both arms stretched; then the blade itself on its way down, straight before him; then it STAYS where it landed for a moment. A blade that goes flat
  or hangs behind the back before the blow, or slides off sideways after it, is a side swing. No long wind-up and no slam into the ground for it. (“doesn't scream overhead chop.  It doesn't need a massive wind up or a big slam into the
  ground, but it just needs a little more oomph”)
- ARMS HAVE BONES: a shoulder that is seen, an elbow as a hard corner, a forearm thick below the elbow and narrow at the wrist, three tones. One tube of one width in a soft curve is a noodle, on a thin woman above all. (“her arms look like
  limp spaghetti”)
- WHAT LIES ON A SHOULDER LIES ON THE SHOULDER OF THE HAND THAT HOLDS IT. If something of the figure is in the way, that thing makes room, not the hold. (“No one in history has held something over their opposite shoulder”)
- Every hero holds his weapon in a way no other hero does: lay the hold as a flat black shape beside the others'. A shield is pushed out ahead, where she looks, in every blow too.
- WHAT TRAILS FROM ONE WHO RUNS STREAMS STRAIGHT BEHIND, against the way they run, from every one of the eight sides: smoke, steam, hair, scarf, cloak. Smoke is let go into the world by the game and stays where it was left; it is
  never painted into the run's loop. It flows, it is not a string of beads; standing, one small puff now and then, no thin stick over the head. (“If you're going to put smoke coming out of her backpack and she's running it needs to
  stream out behind her, not to the side.”)
- What one knows a hero by keeps its colour (the Warrior's blade glows cyan, his gloves are brown). A wrench with long tines is a tuning fork.
- NO BACKGROUND IS EVER SEEN UNDER A CLIFF: the rock below a way goes on down out of the picture.
