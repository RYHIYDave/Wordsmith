# THE LAST BOSSES, PAINTED AGAIN (one boss a helper: your prompt says which)

The whole game is being painted at the level of the salt worm. Half the bosses are done; these are the rest. Read the common part and your own
section, and the first lines of the others: no two may look alike. The eight that are done stand in your checkout behind `--bossesanew=1`: look at
two of them in the running game before you draw a line. That is the bar, and yours may be better.

## What holds for all
1. PAINTED AS THE SALT WORM IS (HELPERS.md section 9): a true solid of big shapes; one light from the upper left that is obeyed, a third of the figure really
   dark; sharp shadows on itself; six or seven tones a material, turning to violet and indigo in the dark; each material its own answer to light; hardly any
   ink; the enemy's one-dot edge. THE LIGHT OF ITS OWN HALL falls on it too (your section says which): that is what makes it belong there.
2. THE SAME BOSS, THE SAME FIGHT. Moves, times, reaches, numbers, lines and life stay as they are. What the owner picked about the looks and what he said of it is a
   fact: it stands at the head of the painter, in the page under docs/mockups/ your section names, and in docs/DESIGN_NOTES.md. Read it FIRST and list it in your
   report. Where this page and his word differ, his word wins, and say so.
3. SIZE: as in the game today unless your section says otherwise. The body's circle on the floor stays in any case. What is laid over the head (bar, word signs) goes to the true top.
4. THE OUTLINE FIRST. outline.png: the figure filled with ONE flat colour, eight sides, standing, walking, in the greatest blow, at one times, the hero beside
   it. Who is it, without a face or a colour? If one cannot say, change the shapes before you paint a tone. It should not be possible to take it for another boss.
5. THE FACE is read first at one times: lightest thing or darkest hole, whole, large.
6. THE BODY DOES THE BLOW (docs/art/ATTACK_STANDARD.md; "as big and wild and kinetic and weighty as possible. I'd rather it be a notch too high than a notch too
   low"). New keys are welcome wherever today's body only lifts an arm, as long as the blow lands when and where it lands today and nothing becomes
   smaller. Cloth, hair, feathers and chains come after, stepped 120 times a second.
7. EIGHT TRUE SIDES, each really turned, never flipped; the hand that holds the weapon is the same from every side.
8. What it sends out (rings, sparks, ink, wind, light on the floor) at the same bar: flat pieces with edges. No clean hoops, comic bursts, dotted rings, smooth glows or
   bands. A warning is made of the boss's own trade.
9. PAPER IS OUT: no pages, books, letters, scrolls or writing in the look of anything. Where a move of today is made of pages, your section says what it is made of now.
10. THE ENTRANCE takes the new figure: same scene, same beats, same times, same line. The boss of the scene IS the boss of the fight.
11. Nothing at or near the hips toward a weapon or a pole, in no frame.
12. ITS SHADOW: in a hall painted anew (solid_place.gd) the cast shadow of a figure of one byte a dot can be drawn as a dark SQUARE, and burning, poison and chill can lay a
    coloured box over it. Look for both. The mends: feat/prison-whole 540d495f42526e8ef6e2d1ce8589cc9cea059671 (shadows.gd) and what feat/bosses-join did for its eight.

## Steps
1 STILLS, in docs/audit/2026-12-23/<branch's last word>/ : outline.png; look.png: TODAY above, NEW below, eight sides at four times, one of each at twelve, and both in the
  running game at one times beside the hero (phone 1266x585, touch); poses.png: from the running game, each move and the death at its moment of greatest force, four moments of
  the entrance. Report: first line exactly "<NAME> ANEW: STILLS" (your section gives NAME). Then GO ON WITHOUT WAITING unless a message has come.
2 MOTION: all of it baked and in the game behind the switch (OFF), entrance included. Force cards for the two greatest blows. he_fights.mp4 (60 to 75 s, sound, ONE run, 1266x584,
  life bar and thumb's ring away in the scene): the entrance, then a real fight, every move, the death to its end. The hero is PLAYED: he walks in from five tiles, steps out of what comes.
  Checks: `--only=boss --floor=N` with the switch on and off; `--only=bossintro --bosskind=<kind>` both ways; the tests that name your boss. Two hands of how_deadly.md, six heroes, once.
  Report: first line exactly "<NAME> ANEW: HE FIGHTS" (or SHE, IT, THEY). Then end your turn; the answer comes as a message.
BUDGET: 25 MB held in the fight (one byte a dot with a list of colours, read a side and a move at a time, as the eight do), 12 MB on disk, unless your section says more.
THE TOOL: src/art/anew_solid.ts (two lights, fire, cloth and chains); gking_anew.ts, physician_anew.ts and princess_anew_steed.ts are good models. Add to the shared file as little as you can.
THE NEW HALLS: where your section names one, film and look there: `git merge` it into a THROWAWAY copy, never into your branch.

---
## THE MOTH, floor 20 (`moth`). NAME: MOTH. Switch MOTH_ANEW, `--mothanew=1`. She is the last boss of the campaign: 40 MB held.
Painter: src/art/moth.ts, moth_moves.ts, moth2.ts, moth2_fx.ts. Game: act3/moth.gd, moth_marks.gd, moth_paint.gd, boss_cines/moth.gd. Pages: moth, moth_redo; docs/gameplay/bosses/moth_tuned.md.
NEW HALL: art/floor20-anew a62c9ad2df18a8fc14a8a4522416c54a825088ee: white fog behind her, one small warm flame in the middle.
TODAY: the best outline of the old ones and the flattest paint: four boards of grey lace, a clean ring stuck on each for an eye, a body without a face. In white fog a cut-out.
WHO: "Grey fog, bone white, no colour at all"; "Slow, heavy wingbeats"; "very ethereal". Never a butterfly, never pretty, never gory. Size stays.
NEW: ASH, FUR, AND WINGS THE SKY SHINES THROUGH. Each wing is a skin on a fan of dark veins: near the body thick, scale over scale like roof slates, long grey fur; outward thinner and thinner, till at
the rim the white behind her shines through and every vein is drawn by it; torn there, a few rags hanging. As she passes over the flame its light climbs her undersides from below: the only warmth she ever has, and it is not hers.
THE WING BENDS: root first, then the middle, the tip last and furthest, the hind wings a beat behind, the rim fluttering: a wave, no board on a hinge. THE EYES on the wings are made of scales only: shut, a whorl of
lighter and darker scales one hardly sees; in ECLIPSE they open, and their dark is the deepest on the screen. THE BODY: a trunk heavy as an owl's, a ruff of long white fur the wind parts, six hooked legs that grip the battlement and
break stones off it, feathered antennae broad as ferns that turn toward him wherever he goes. THE FACE: two black many-sided domes, the flame mirrored in each; under them a rolled black tongue that uncoils.
WEIGHT: before each downbeat the trunk sinks; then the fog under her is pressed flat and the flame lies down.
GHOST WING: her own scales, hanging in the air in the wing's shape, then falling. PHANTOMS: herself in loose scales, each thinner than the last. THE UNWRITING is no longer pages: she beats the flame apart, and its light wheels
out round the whole top as hundreds of small burning moths, pale, two pictures of wings each: same ring, same times, same reach. DEATH, as passed (a scream, the words fly home, drifting light, never grey dust): first the
wings are only veins, then the fur blows off as sparks, last the two black eyes with the flame still in them.

## THE CARRION QUEEN, floor 7 (`queen`). NAME: CARRION QUEEN. Switch QUEEN_ANEW, `--queenanew=1`.
Painter: src/art/carrion_queen2.ts, carrion_queen2_moves.ts, carrion_queen_action*.ts. Game: act1/queen.gd, queen_marks.gd, boss_cines/queen.gd. Page: action_f7_queen. Hall: today's.
TODAY: the right idea and the right outline, painted as one black mass: feathers like black planks, a red rope for a neck.
WHO, his picks at the painter's head: "Gaunt vulture, long bare neck", "Huge, real vulture wings", "Fast and vicious", black-violet feathers, raw red head, the bone crown burning pink and gold round the root of her neck, the shackle and
broken chain on her left leg, the cult's mark on her breast; never a phoenix or an eagle: ugly, a carrion eater; death off the edge. Her entrance (the shadow and the landing) is passed.
NEW: A CROW'S BLACK AND A RAW NECK. Black is never black: a big feather has a blue-green face, a violet one and one hard pale line along its shaft; wet, ragged, some missing, a few broken and hanging. HER LIGHT COMES FROM BELOW: her
road hangs over a lit sea of cloud, so the undersides of her wings, her throat and the hooks of her feet are silver and lit, her back is dark. (The Drowned Eye is lit from below too, but in gold, through water.) THE NECK: raw skin in hanging folds over two hard cords that
pull tight before every strike, no rings. THE HEAD: a long hooked beak of old chipped horn, a wet red eye without a lid: she looks with ONE eye, the head laid over, dead still in the air while the body goes on under it; then the strike.
THE FEET as big as the hero, scaled, four hooks. The three links of chain swing and clank after every move.
FAST: hops with half-open wings, the wings used as hands on the ground. THE RAKES (the owner, of today's: "The rakes are lackluster"): she throws herself back in the air and comes feet first, all of her weight behind two open claws, the wings a wall behind them.
DEATH: one wing catches the edge, tears; she turns over once, dark against the light below, growing small; the feathers come up after.

## THE CENSOR, floor 15 (`censor`). NAME: CENSOR. Switch CENSOR_ANEW, `--censoranew=1`.
Painter: src/art/censor2_sculpt.ts, censor2_art.ts, censor2_moves.ts, censor2_shots.ts. Game: act2/censor.gd, censor_marks.gd, boss_cines/censor.gd (its brush was mended on feat/entrance-censor-2 92c09e39dc488b95b62c28a30038fa4880300349: that version is the passed one). Page: censor_redo.
NEW HALL: art/scale-floor15 292366229ca671c1a61ce16f3b33686286fdbcde: a hall of white marble faces, each struck out by one black stroke, daubed windows, hard sun.
TODAY: a black bell with a grey page down the front, a fan of book pages behind his head, boxes of writing circling him.
WHO: the head of the Silent Order, a great ink brush; whatever he strikes through is gone. About twice the knight, upright as a pillar, he glides; the blank white mask with a bar of ink where a mouth would be, slits burning pink; the bamboo brush; no violet, no cyan. "so the bosses dont need to be gargantuan": size stays.
NEW: THE ONLY WET THING IN A DRY WHITE HALL. His robe is soaked with ink: lacquer black, long hard lights running down it as on wet stone; at the hem it IS ink and leaves a shining trail that dries behind him. Down his front, in place of the page, a stole of raw pale linen crossed by black
bars, one under the other: his tally. Behind his head, in place of the ruff of pages, A FAN OF PLASTER FACES like those of his hall: nine, eyes shut, each with its stroke, smaller and a tone darker than his own mask, in his shadow; they spread as he readies a move, and ONE PLACE IN THE FAN IS EMPTY: the hero's.
His mask is short, round and heavy, plaster and not cloth, a hood hanging behind it: never the long howling mask of a film. What circles him is no writing but five black strokes hanging wet in the air, a drop at the end of each.
THE BRUSH: a head of bristles as thick as the hero's body, soaked, dripping; one size and one shape in every frame; in the swing the bristles lag, spread, whip, and the ink leaves as one heavy rope that breaks into drops. He is a master of one stroke: a long stillness, one breath, the whole
tall body into a single cut from the ground up, stillness again. HALF HIS LIFE (the floor blacked out): the windows run black from the top down, one after another. DEATH, in place of the bursting book: the ink lets go of everything: on every marble face in the hall the stroke runs down and off, the nine faces open their eyes, and
an empty wet robe lies in a pool. The words fly home as they do now.

## THE HOLLOW STAG, floor 9 (`stag`). NAME: STAG. Switch STAG_ANEW, `--staganew=1`.
Painter: src/art/hollow_stag.ts, stag_action.ts, stag_action_fx.ts; the newer painting of him that rears in his entrance: branch art/stag-rears 190da15c56d8b3e2a5d22c4f766e5a8a2b0c02db (REAR in boss_cines/stag.gd): start from THAT figure if it is at the bar, and make one figure of the two. Game: act1/stag.gd, stag_marks.gd. Page: action_f9_stag. Hall: today's.
TODAY: a small brown deer with a box for ribs and a flat white window in it, one antler like a feather.
WHO, his picks: "Huge: elk-sized, antlers towering"; "The eye blinking in its open ribs"; "Half rotted: hide hanging, bone and roots showing"; "Restless, stamping, snorting"; the eye "Gold, like the Drowned Eye's"; "Not a gory zombie"; "Roots drag it down into the ground"; "A deep bellow, creaking wood, a wet blink".
NEW: A WOOD THAT HAS EATEN A STAG. First a real animal: shoulder, knee, hock, fetlock, hoof, a neck like a horse's with a mane hanging in wet strands. The hide comes off it like bark. Under it pale bone, and dark violet roots thick as ropes that do the work of muscles: they pull taut before it moves. THE ANTLERS a whole dead tree's
crown, each side its own, as broad as it is long, rags of velvet and moss swinging from them; they arrive last in every turn of the head. THE EYE as big as the hero's chest, wet, gold, a slit; the ribs are its lids. IT LOOKS AT THE HERO ALWAYS, whatever the head does; its light falls on the inside of the ribs and on the ground under the belly.
THE GORE from the haunches through the back; THE CHARGE splinters trees; it slides, turns, comes again. DEATH: roots come up, take the legs one by one, then the antlers; the eye goes last, looking.

## THE SCRAPER AND THE QUILL, floor 13 (`scraper`, `quill`). NAME: THE PAIR. Switch PAIR_ANEW, `--pairanew=1`. Two figures: 35 MB held.
Painter: src/art/scraper.ts, quill.ts, pair_skins.ts, pair_shots.ts, pair_scene.ts. Game: act2/scraper.gd, quill.gd, pair_marks.gd, boss_cines/scraper.gd. Page: act2_pair.
NEW HALL: art/floor13-anew 6fb12dbef73a7853b1264c63302b138fb9a07aaf: a bleaching ground: golden corn, washed sheets with the low sun behind them, vats of dye, shadows on cloth.
TODAY: a crayfish and a heron MADE OF PAGES, with a steel nib for a beak. Paper is out: they are of this ground's trade now.
WHO, his words: "I'd like the palimpsest to be something different. There's too many humanoid looking enemies"; "I'd like a double boss"; "Scraper and Quill"; "have them team up for a combo attack"; "make the hit boxes on the attacks, and the attacks themselves big". Beasts, no people. Sizes stay.
THE SCRAPER: A CRAYFISH FROM THE BOTTOM OF THE DYE VATS: a real armoured beast, plate over plate, deep indigo and madder red worn to pale horn on every edge, wet: hard long lights; strips of drowned linen stuck to it and trailing, the colours running out of them. ITS CLAWS ARE CLOTH SHEARS: two great black sprung blades each, edges scraped bright; they open slowly and
close with a clap one feels. Eyes on stalks burning pink, whips of antennae that feel for him, eight legs that carry it in a wave, a tail fan that slaps it backward.
THE QUILL (a quill is a feather: the name stands): A HERON OF WHITE LINEN: each feather a long strip of bleached cloth, crisp, folded, the sun shining through them so that the ribs stand dark; black legs, wet to the thigh with dye; a neck like a drawn S; the beak A STEEL NEEDLE as long as his arm, with an eye near its root and a black thread running from it. It wades: one leg
lifted, held, set down without a sound, the head still in the air.
THE NIB STAB is a stitch: in and out. INK LINES are lines of black thread drawn tight over the floor. OVERWRITE (it heals the Scraper): it lands on its back and SEWS ITS PLATES SHUT, three stitches, the thread pulled with the whole neck. Their combo: the shears hold a sheet down, the needle runs along it.
DEATHS: the Scraper turns pale from the tail forward as the colour runs out of it, and is a white empty shell. The Quill comes undone: one thread is pulled, and it is strips of linen on the wind.

## THE WARPED WORDSMITH, the end of endless mode (`wsboss`). NAME: WARPED WORDSMITH. Switch WSBOSS_ANEW, `--wsbossanew=1`. 45 MB held for both phases, never both at once.
Painter: src/art/endless_boss.ts. Game: act3/wsboss.gd, ws_marks.gd, ws_paint.gd, final_arena.gd, boss_cines/wsboss.gd. Page: docs/gameplay/bosses/wsboss_tuned.md, docs/mockups/endless_* for his picks.
TODAY: a small old wizard on a woolly grey pig, four of his eight sides mirrored. Nobody would guess what he is.
WHO: "the biggest, baddest boss in the game ... a well geared, well rounded character to deafeat ... tough as nails ... Not unfair or gimmicky, just hard". A wordsmith, the hero's own craft, who went down the shaft and never stopped melding. In the saddle, then on foot.
NEW: A SMITH, NO WIZARD, WITH TOO MANY WORDS IN HIM. Broad, old, bent from the saddle; a blacksmith's back and forearms; the beard he has, singed short on one side, on the other a plait with iron rings. From the right elbow down flesh has turned to black iron, an anvil's horn for a knuckle. The staff he carries: a smith's long tongs, a broken rune-stone clamped in the jaw. His skin is cracked like iron that has
cooled too fast, and in the cracks HIS WORDS BURN, pink to gold: before each word the cracks over chest and throat do what the word does (frost: go white and smoke; flame: run; lightning: jump; poison: weep). His body is the warning.
WELL GEARED: he wears what he took from those who fell at the bottom: a knight's shoulder plate, a hunter's empty quiver, a mage's dead crystal on a chain, a fighter's wrapped fist nailed to the saddle; each too small or too big, wired on, dead grey-blue, never glowing cyan. Seen at second sight.
THE BOAR as big as a cart horse, its hump higher than the hero: iron bristles along a high back, small mad eyes, tusks bound with bands, one broken and filed sharp, a saddle of plates and chain, glowing brands in old scars; its hooves strike sparks. It grows by a quarter over today; its circle on the floor stays.
THE CHARGE: the whole back is one wave, head low; it wheels round sliding. When it dies ("Rest, old friend. Your fury lives in me.") he lays the iron hand on its head. ON FOOT HE STANDS UP STRAIGHT FOR THE FIRST TIME, and he is a head taller than one thought. All eight sides true.
His entrance (your word bent on the saddle) keeps its beats. DEATH as passed: read it in the code first.

## THE DROWNED EYE, floor 10 (`eye`). NAME: DROWNED EYE. Switch EYE_ANEW, `--eyeanew=1`. 45 MB held.
Painter: src/art/eye_colossus.ts (its head holds every word of his), eye_body.ts, eye_arms.ts, eye_moves.ts, eye_phase3.ts, eye_shovel.ts, eye_pieces.ts, eye_death.ts; the owner's own drawings: docs/ref/eye_drawing_from_owner_2026-11-07.jpg, eye_shovel_drawing_from_owner_2026-11-07.jpg. Game: act1/colossus*.gd, boss_cines/eye.gd. Page: eye_redo.
NEW HALL: art/floor10-anew 33f8d41d3651f87c26ef97fee931990babcd9f65: black-green water with a golden light moving under it.
HE DREW THIS ONE HIMSELF: THE FORM STAYS TO THE DOT, the moves, the entrance and the death too. What changes is flesh, light and life.
TODAY: even grey-green flesh lit from nowhere, dark horns of tentacles. "It's a little stiff but it'll do"; "Everything drawn should not just look like shapes"; "they're still split up into sections"; "have him like constantly melting and dripping"; "Spittle and goo all over the place"; "the eye waves around like its own tentacle".
NEW: LIT FROM BELOW THROUGH THE WATER. The gold light under him climbs his jaws and the undersides of his tentacles; where flesh is thin (the rims of the split, the webs, the lids) it glows through red-gold like an ear held to a lamp; his fronts are dark green and violet, wet, with small hard lights. Rotting skin that slides, hangs and drops off in ropes; goo that takes the light like glass; hooked teeth of old
ivory, no two alike, in raw gum; the throat lit from deep down; water coming off him in sheets as he rises, drops making rings, always. LESS STIFF: the jaws breathe and grind against each other; the tongue is one long muscle whose wave begins at the root; THE EYE STAYS ON THE HERO while the tongue moves under it; it blinks wet, from both corners. TENTACLES: one smooth taper, muscle rolling under the skin; where they lie on
stone they flatten, the suckers let go one after another; they come down with a slap and throw water, not dust.

## THE MIST WOLF, floor 9's side boss (`mistwolf`). NAME: MIST WOLF. Switch WOLF_ANEW, `--wolfanew=1`.
Painter: src/art/f9_bosses_sculpt.ts, f9_bosses_art.ts, f9_bosses_moves.ts, f9_bosses_paint.ts, f9_bosses_fx.ts (shared with the Troll Chieftain, who is being painted by somebody else: write files of your own). Game: act1/mistwolf.gd, f9_boss.gd, marks9.gd, boss_cines/mistwolf.gd (WOLF_ARRIVES). Page: f9_side_bosses. Hall: today's.
TODAY: crumpled white paper in the shape of a thin dog. WHO: the "spectral wolf boss" of his words. Larger than any wolf: today's size and a sixth.
NEW: THE FRONT IS A WOLF, THE BACK IS WEATHER. Head, neck, shoulders and forelegs are solid, near and terrible: a long heavy skull, a mane in wet locks like slate, high shoulder blades that slide under the hide as it walks, black lips, real teeth; two eyes burning pink. From the ribs backward it comes apart into streaming fog which is a wolf's hindquarters only when it needs them: they gather out of the air in the crouch and
fly apart in the leap. DARK, not white: storm blue and slate, the fog round it pale, so that it is read against its own mist. Deep chest, low head, big paws: never a greyhound, a sheepdog or a husky.
HOW IT MOVES: it never hurries; the head stays level, eyes on you, the fog arrives after. THE BITE closes with the weight of the neck. THE CLAWS: three rakes from the shoulder. THE LUNGE: it goes through you as a wave of cold with a wolf's face on the front, and is a wolf again behind you. THE CLOUD: only eyes and claws come out of it. THE HOWL: the head goes back, the breath of it lifts off as a wolf's shape and runs into the trees.
DEATH as passed: read it first.

## THE STOKER, floor 3's side boss (`stoker`). NAME: STOKER. Switch STOKER_ANEW, `--stokeranew=1`.
Painter: src/art/stoker.ts, stoker_moves.ts, stoker_fx.ts, stoker_room.ts. Game: godot/scripts/stoker.gd, boss_cines/stoker.gd (STOKER_ARRIVES). Page: stoker. NEW HALL: art/scale-floor3 e60d8ef2d5f26611a7c0f05edc06c75525389ac8 (black iron, furnace light).
TODAY: a good idea in one brown-black: the grate a toy's orange lattice. WHO, his pick: the prison's huge fire-stoker FUSED WITH THE FURNACE: an iron firebox for a chest, coals behind its grate, a flue on his back, a furnace mask with a grille, scorched leather, a great shovel; twice the knight. Size stays.
NEW: CAST IRON THAT HAS BEEN RED HOT TOO OFTEN. Black scale that flakes, under it blue, straw and violet where it was glowing (the colours of burnt steel); rivets, seams wept with rust, one plate cracked and wired. THE FIRE IS THE ONLY LAMP: a deep bed of coal, dark crust with a few white-hot seams, far back behind thick bars: its light lies on the insides of his arms, his chin, his knees, the shovel and the floor before him, with the bars' shadow
in it, and turns as he turns: seen from behind he is a black mountain with a burning edge. When he winds up the draught ROARS: the coals go from red to yellow to white, the flue spits. The heavy leather skirt smokes at its hem. THE SHOVEL as broad as the hero, its lip glowing.
HE IS HEAVY: every step is a decision; the belly swings after. COALS: scooped out of his own chest and flung with the whole back. THE RAKE: the shovel's edge on iron, a sheet of torn fire behind it. THE BURST: he tears his own door open with both hands. DEATH "Furnace explodes": as passed.

## THE TURNKEY, floor 2's Cell Row (`turnkey`). NAME: TURNKEY. Switch TURNKEY_ANEW, `--turnkeyanew=1`. A pack's leader, not a boss: 12 MB held, 5 on disk, no boss's life bar.
Painter: src/art/cell_row_figs.ts. Game: godot/scripts/turnkey.gd, cell_row.gd, boss_cines/keyblade.gd (KEYS_ARRIVE). NEW HALL: art/scale-floor2 de6affd336bce5bc73f8a96e15b787d44f5728da (moonlit yards, torches). His kin, the prison's dead painted anew: art/prison-dead-3 6fa67163161348f85505942386c882c885dbce7f.
TODAY: one more skeleton with a club. WHO: the jailer of the Cell Row, dead at his post; the cosh; the irons he whirls and throws; the vault's key. "An undead skeleton is plodding and brittle."
NEW: A CLOAK OF KEYS. For longer than anyone remembers he has added every key he was given: they hang from his shoulders and down his back in rows like scales, hundreds, iron and brass, from as long as his hand to as long as his arm, over the bones of a tall stooped man with a warder's flat iron cap and a jaw tied up with wire. NONE AT THE HIPS. They swing a moment after him and light runs through them in the torchlight; from behind he
is a hanging, glinting bell of keys, from in front a thin dead man in the dark of it. THE COSH: a short heavy club with a studded head, from far behind the shoulder. THE IRONS: a pair of shackles on three spans of chain, whirled overhead till the whole cloak stands out round him, then flung with all of him behind it.
HE FALLS: the wire snaps, the bones go down first, the cloak stands a moment alone and pours down over them, and one key, the vault's, stays spinning.

## THE TROLL CHIEFTAIN, floor 9's side boss (`warchief`). NAME: CHIEFTAIN. Switch CHIEF_ANEW, `--chiefanew=1`.
Painter: src/art/f9_bosses_sculpt.ts, f9_bosses_art.ts (makeWarchiefArt8), f9_bosses_moves.ts, f9_bosses_fx.ts (shared with the Mist Wolf, who is being painted by somebody else: write files of your own). Game: act1/warchief.gd, f9_boss.gd, marks9.gd, boss_cines/warchief.gd (CHIEF_ARRIVES). Page: f9_side_bosses. Hall: today's.
TODAY: a blue balloon with a stick on its head. WHO: chief of the trolls who guard the prison; his word on the version before: "his arm placement adjusted, this club arm doesn't look right"; "Hes too big and his club switches hands". Size stays as it is today; the club is in the SAME hand from all eight sides, gripped by a whole fist, the arm set into a real shoulder.
NEW: A HILL THAT GOT UP. Hide like wet slate, thick, grey-blue, folding at neck, elbow and knee as an elephant's does; moss and old arrow stumps in the back; a belly with a scar across it sewn with rope; war paint in dull red smeared on with a hand. A heavy low head thrust forward from between the shoulders, small deep eyes, a broken tusk capped with iron; on it a crown of a whole elk's antlers lashed with sinew; the bear's hide on his
shoulders keeps its own head. Long arms, but THE HANDS ARE UP OR ON THE CLUB: hanging low they make an ape. THE CLUB: a young tree torn out, its roots for a head, stones grown into them.
WEIGHT: he starts slowly and does not stop; belly, cheeks and hide arrive after. THE SMASH from behind the back over the top, both feet off the ground. THE SLAM: a jump of all of him. THE ROAR: head back, chest out, spit, the leaves off the trees. THE RUSH: shoulder first, the club dragging a furrow.
DEATH as passed: read it first.
