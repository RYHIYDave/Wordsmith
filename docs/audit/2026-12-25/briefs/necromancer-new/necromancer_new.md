# THE NECROMANCER, DESIGNED NEW

The owner's words, 25 December: "Take the description of the necromancer, scrap whatever look you have in your head, and make it new.  Tall, cloak, bone headdress, scythe, and do it in the same art style as the current game."

He has turned down every Necromancer this project has drawn. You are asked because you have seen none of them. KEEP IT SO: do not open src/art/heroes6/necromancer*.ts, queen_painted.ts, raven_*.ts, any picture or sheet with necromancer, queen_painted or raven in its name, nor docs/design or docs/mockups pictures of her. Whoever has seen them draws them again. You are one of four, each with an idea of its own; do not look at the others' branches.

## Who she is
A hero one plays, seen from above on a phone, about as large on the screen as a thumbnail. A cold, regal queen who raises the dead and has them fight for her. Bone magic and curses. She does not hurry. She glides, barely touching the ground. She has a face, a proud one.
What must be there: TALL. A CLOAK. A BONE HEADDRESS. A SCYTHE.

## The art style of the current game: this is where the others failed
bosses_of_today.jpg: eight pictures out of the running game, four times enlarged. The owner said yes to every one of them. Look at it for a long time before you do anything. What they share:
1. THEY ARE LIT. A hard light from the upper left breaks on them in clear planes, up to almost white; the other side sinks into near black. On the Queen of glass a black dress has white sheens; the King's cloak goes from pale lilac to black. Old art has three neighbouring greys and no light.
2. THEY ARE BODIES. Large masses one could walk round, a big shape first, then a middle one, then a few small ones. Nothing hangs together out of sticks and strips.
3. THE SHADE HAS COLOUR: violet, blue, wine. Never grey, never brown mud.
4. EVERY STUFF SHINES IN ITS OWN WAY: silk, velvet, old bone, steel, gold, skin.
5. Few accents, very bright, where the eye should go: the face, the headdress, the blade.
6. A dark line stands only where one form lies over another; not round every part.
MEASURE IT: take the standing picture of the Queen of glass, the King and the Warden out of their sheets (src/art/gqueen_fight.ts, gking*.ts, warden*.ts and what they bake), and lay their lightness beside yours: how much lies under 10, how much over 80, how many tones the largest cloth has. Yours has to lie among them.
heroes_beside_her.jpg: the five heroes she stands next to. She is a hero: the thin cyan edge round her is theirs. In light and body she goes with the bosses' page.

## The four things
- TALL: 76 to 80 dots from the hem to her brow (the Cannoneer is about 72 in all), slender, very upright, long neck, small proud head. The headdress above that, up to about 104 in all. The scythe may be taller still.
- THE CLOAK is her largest shape and does the most: heavy cloth from the shoulders to the ground and a little beyond, thrown open so that one sees what is within: its lining in a colour of its own that none of the five beside her wears, and her slender figure before it. Three or four great folds with a hard light on their backs and black between. From behind it is nearly all one sees, so from behind it must be magnificent. Think at once how it will move: it trails, swings, opens when she strikes.
- THE BONE HEADDRESS: ONE strong shape one knows at the phone's size, broad pieces of bone, nothing thinner than three dots. No bundle of sticks, no lattice, no rays, no twigs, no antlers (the Stag has them), no spikes like the Queen of glass has.
- THE SCYTHE: a real, frightening one. Haft of dark wood or bone, 4 dots, slightly bent as real ones are; the blade long and heavy, broad at its root, forged steel with a hard light and the edge alone in cyan. She stands with its foot on the ground and one hand round it at breast height; the blade reaches forward, the way she looks. Held as one really holds it, seen from all sides.
- HER FACE is seen, pale, cold, beautiful or gaunt, well drawn: brow, eyes, nose, lips. Not a white oval with a bar across it.
- Friend's light is CYAN and sparing: the edge, her eyes, one flame or glow that really lights what is near it. Pink and gold glows are the enemy's.

## Not
A child must not say "a witch", "a nun", "a ninja", "a bird", "Snow White's stepmother". No crosses, no real people's dress, no nakedness. Nothing passes through anything. Nothing hangs on nothing. No letters. Bones are bones of beasts or of the dead, clean and old, no blood.

## How to work
1. THREE BLACK SHAPES first, only outlines filled black, at one time and four times: which one is a queen of the dead at the phone's size? Take the best and go on with that one alone.
2. Build her as the bosses are built (src/art/anew_solid.ts, Solid7, paint7; see how gqueen_fight.ts and the King do cloth, face and light), standing still.
3. Light. Then hold her beside bosses_of_today.jpg at one size, four times enlarged. Would the one who painted these have painted her? If not, it is nearly always the light: more black, harder and brighter planes, fewer small things. Go round this at least three times. Do not stop at the first one that is all right.
4. At one time, 1:1: what is she? Tall, cloak, bones, scythe, in half a second.

## Deliver
docs/audit/2026-12-25/necromancer-new/<your letter>/
- front.png, back.png, toward.png, side.png: she alone, cut out, transparent, 1:1 (the front and the back in the three-quarter views as the heroes stand in heroes_beside_her.jpg, toward us, and from the side)
- page.jpg: the front and the back eight times enlarged, plain dark grey ground (#2a2830), no words
- beside.jpg: she between the Queen of glass, the King and the Warden, front, cut out of their own sheets, all at 1:1 taken four times larger
No moves, no skeletons, no cards, nothing in the game yet. Push to your own branch only. Report as the commit's message, in capitals first: "NECROMANCER NEW, <your letter>: SHE STANDS", what she is in two sentences, the numbers of the light beside the three bosses', and what you find weak. Aim at fifty minutes; quality goes first, he has sent her back too often.
No helper agents. No paid generation of any kind.
