# TWO HELPERS ON EACH HERO

His word, 26 December 2026, evening: “Put two helpers on each hero”. The wish behind it stands in heroes_first.md, beside this page: READ THAT FIRST, its chapters “What is wrong today” and “What makes the hero the first thing one
looks at” hold for every hero, word for word. Pictures: docs/audit/2026-12-26/heroes-first/twelve.jpg (all twelve at one scale) and nine8.jpg (nine of them seven times enlarged).

SAME character, same clothes, same weapon, same family of colours, same brush. NEW drawing, on bones of its own, a quarter larger than today. No burning words or signs on the weapons. The Demon stays as he is: he is the measure.

## THE LINE (the owner's newest pick; it stands above every “no black line” in these briefs)

On the evening of 26 December he was shown all twelve heroes both ways and picked: “Yeah A for the lining”. ALL HEROES HAVE THE SAME THIN DARK LINE: one dot of near-black indigo (#120f2c) round the whole
figure, INSIDE the one-dot cyan light, and where one part ends before another. It is what `src/art/anew_solid.ts` lays with `deepSeams = false`, its default (docs/art/RULEBOOK.md on main, rule 16; art/ranger_calm.ts).
One dot, never two; no second dark rim beside it; none along a fold or inside one and the same part (there a deeper tone of its own stuff); small things that belong together share one line. Cloth, hair and chains
that hang loose carry it too. Monsters, townsfolk, places, things and what flies from a blow have none. outlines.py counts it as a fault: for a hero leave its `line` out, `edge` counts as ever.

## What nine8.jpg shows, true of all of them

They are NARROW COLUMNS ON ONE LEG: seen from the front left one foot hides the other, arms and weapon lie before the belly, everything is upright. The Demon is wide and low, a limb thrown toward the eye. So: BOTH FEET SEEN, set wide;
hips and shoulders turned against each other; one hand or shoulder large near the eye; the weapon a great clean shape beside the body, never before the belly; a head that leads. As a flat black shape one knows the hero and what he is
about to do. Then the light: one great bright plane, one deep shadow, and few loud colours: ONE main colour a hero, one second, cyan only for what is magic on him.

## The two of a pair

- **FIGURE** draws the hero: bones (own lengths, the joints named as in src/art/skeleton.ts), the painter, all eight sides true, the weapon, the cloth, standing and running, the town stance. PUSH THE BONES WITHIN THE FIRST HALF HOUR, so that the other
  can pose them. Reports **THE <HERO>: THE FIGURE** as soon as standing (front left, from behind) and running hold up: one landscape page NOW | NEW and the cut-out PNGs, one dot to a dot. I look at it at once.
- **BLOWS** draws what he does with the figure: the plain attack first (its count, times, strength and reach stay as they are; its pictures are new, no blow like the one before), what flies from it, what it does to the foe and the floor. Begins on the bones,
  with a bare jointed figure, while the painter grows; brings both into the game behind the switch `heroesfirst=1`, off. Reports **THE <HERO>: FIRST LOOK**: a film of 14 to 20 seconds, 1266 x 584, 30 pictures a second, with sound, the same hand and the
  same crowd: first today's, then the new one, and three single pictures (the great moment at its peak among them).
- NOBODY MARKS HIS OWN WORK: before either reports, the other looks at it, eight times enlarged and one second at the phone's size, and says what is weak; it is mended; the report says what the other found.
- You reach each other with send_message and `session_name` = the other's exact title. Short, about the work. FIGURE leads what the hero looks like, BLOWS leads how he moves.
- AFTER THE REPORT YOU STOP AND WAIT. The rest of the moves, the other weapons, the cards come only after the owner's yes. (Only the Warrior's pair goes on.)

## Files, so that eleven pairs do not get in each other's way

Everything of a hero in files of his own: `src/art/first/<hero>.ts`, `src/art/first/<hero>_moves.ts`, `tools/first/<hero>_*`, `godot/assets/first/<hero>/`, `godot/scripts/first/<hero>.gd`, `docs/audit/2026-12-26/heroes-first/<hero>/`. Shared files of the
game (hero.gd, heroes/kit.gd, main.gd, everything_on.gd, baked_hero.gd, fx.gd) are changed ONLY by the Warrior's BLOWS helper, who writes for all: `godot/scripts/first/first.gd` (a hero's new pictures and size in place of the old, feet, hit circle
and shadow right) and `godot/scripts/first/answers.gd` (the world answers a blow: held pictures, the shove the way the blow went, chips of what the foe is made of, the thrown small one, the scratch, the light kick). Take both from the branch
art/first-warrior-blows as soon as they stand there; what your hero needs beyond them, write to that helper.

## The heroes: what stays, what is weak today, what I see, the great moment

- **WARRIOR**: heroes_first.md, job A. FIGURE is already at work (title THE WARRIOR: THE HEROES FIRST (helper), branch art/warrior-first).
- **CANNONEER**. STAYS: a huge PIRATE gunner, shaped like a power lifter, a man who carries barrels of gunpowder all day; red headscarf, beard, the sawn ship's gun, the full-sized barrel; heavy but quick; the owner loves him. WEAK: the gun is the colour of
  skin and reads as an arm or a rolled ham; legs like one post. I SEE: a mountain on two wide feet, bare forearms like hams, the gun plainly old bronze and iron, with rings, green in the grooves, its black mouth toward the eye, its weight pulling him
  forward. MOMENT: the shot: he drives his heels in, the gun leaps up and back in his fists, belly and beard shake, a ring of fire and smoke rolls out, the ball is a heavy thing one sees fly.
- **RANGER**. STAYS: the brown mustache, the hat with the long curled cyan feather, green cloth, the cloak, a roguish charm. WEAK: five colours that fight (lime, green, teal, violet, plum), a toy bow, an arrow that points at his feet. I SEE: deep green leads, teal
  second, cyan only feather and string; one long leaning line; a true longbow as tall as he is, its belly pale wood; the cloak off one shoulder, streaming. MOMENT: the loose: his whole back opens in the draw, one knee low, the string flashes, feather and
  cloak whip forward, the arrow is a lance with a ring of wind; a small foe is carried off by it and nailed to what is behind.
- **ASSASSIN**. STAYS: a KILLER, a cold whisper; black cloak with jade lining, bone mask (it never changes, never smiles), two daggers held blade down. WEAK: nobody can tell what his body does; the blades cannot be found. I SEE: low as a cat, one hand near the
  floor, the cloak in long points that hang like smoke; the jade only flashes when he strikes; two long clean bright blades along his forearms; still, then sudden. MOMENT: he is through: a black cut with a jade edge, he stands behind the foe, both
  blades out, the cloak still settling, and only then the foe opens.
- **MAGE** (she). STAYS: the witch's hat, the long red-pink hair, violet robe, the staff with the cyan crystal; a very powerful wizard wielding crazy magic; of her old Beam he said: “The old animation was awesome, it blew he hair and robe hem back…”. WEAK: a doll with closed
  eyes, a bell of a skirt on two pressed legs, the staff like a paintbrush. I SEE: feet wide, one open hand forward with light between the fingers, eyes open and bright when she casts, a broad bent brim, hair and split robe tails that rise as the power
  gathers. MOMENT: the cast: staff thrust forward, everything on her blown back, the bolt a comet with a tail that lights her face and the floor.
- **BRAWLER**. STAYS: the old VETERAN: grey hair, the red headband that flies out behind him, the blind scarred eye, bare chest, wraps, wide trousers, the fighter's bounce; big real fists; the wind-up big, the blow lightning quick. WEAK: skin, wraps and
  trousers in one muddy patchwork, no face, one foot. I SEE: a low crouch, shoulders like a bull, two great wrapped fists near the eye, muscles in few clear planes, the band as long as he is tall. MOMENT: the last blow of the chain: his whole body turns
  behind it, the back foot lifts, the fist fills the eye, the foe folds round it, and is gone.
- **GLADIATOR**. STAYS: the CHAMPION, a cocky star who plays to the crowd: crested helm, red round shield with the griffin, short broad sword, showman's footwork. WEAK: the helm's brim reads as a cowboy hat or a beak, the legs as one bandage, the sword as a
  blue stub. I SEE: chest out, the crest a great red mane, a true arena helm with a dark grille and two glints, the griffin a clean sign, leather strips that swing, a bright broad blade. MOMENT: the shield smashes the foe aside, he turns through and the
  blade comes over the rim; for a blink he opens his arms to the crowd.
- **CLERIC** (she). STAYS: the WARRIOR NUN, a zealous, stern crusader, slow, planted and sure; veil and wimple, steel over the habit, THE FLAIL (never say censer), the mystic shield projected from her hand. No cross, no sign of any faith. WEAK: a bell on
  one foot, a sour old face, a dull pane. I SEE: both feet planted, the heavy habit blown to one side with steel under it, the veil flying, a strong clear face lit by her own shield, the flail's head as large as a man's, swinging slowly even when she
  stands. MOMENT: the flail comes round over her head, the chain dead straight with the weight, and she goes with it.
- **TINKERER** (she). STAYS: wild red hair, goggles, blue overalls, the big wrench, the pack on her back, a mischief of an engineer. WEAK: a small stiff girl in jeans; the wrench a dark blot. I SEE: a mane that flies, goggles that catch the light, heavy
  gloves, a pack with pipes, a flywheel that turns and a puff of steam now and then, the wrench nearly as long as she is, bright iron. MOMENT: whatever her plain attack is in the game today (look it up), with her whole small body thrown into it, and the
  machine on her back answering.
- **GUNSLINGER** (in the code “spellslinger”). STAYS: a drawling outlaw sage; the dusk-blue coat, the hat, the white mustache, the great scarf, two BONE WANDS held like pistols and pointing where he looks, the six-shot cylinder with glowing chambers over his
  head; he moves like a dance. WEAK: the scarf is a sack that swallows him, the wands are twigs. I SEE: side on, coat thrown back from the hip, long tails that fan as he turns, the scarf worn cloth with folds and one free end in the wind, the brim low over
  one bright eye, wands with long barrels of clean bone. MOMENT: the quick draw: one arm straight out, a flash, the coat snaps, a spent light falls and rings on the floor.
- **NECROMANCER** (she): heroes_first.md, job B: three finished designs, pictures only. The first helper (branch art/queen-reimagined) draws A and B, the second (art/queen-reimagined-two) C and one more of its own, D: as far from the other three as it can
  be, still tall, cloak, bone headdress, scythe. Each looks at the other's. One report each: **THE QUEEN: A AND B**, **THE QUEEN: C AND D**.

## The gate

Before a report: the hero beside the Demon and the Stoker at one scale; on a pale floor, a dark one, a red one; one second at the phone's size: is he the first thing you look at? The one-dot dark line of all heroes and no other (THE LINE, above), no speck, no stripe, no filigree: large calm planes. A face that is
right eight times enlarged. Hands with fingers. The weapon truly held, from all eight sides, never passing from hand to hand. docs/audit/2026-12-26/tools/outlines.py and cut_scan.py. If you would not bet on his yes, draw it again.
