# THE GUNSLINGER, PAINTED LIKE THE OTHER FOUR

The owner looked at the line-up of the new heroes (docs/audit/2026-12-25/briefs/necromancer-new/heroes_beside_her.jpg) and said: "The spellslinger also sticks out in the line up of heroes.  His art style is closer to the old than the new".

So the Cannoneer, the Gladiator, the Cleric and the Assassin ARE the style, and he is not in it. It can be seen and counted (standing, front and back, side 0 and 1):

| | dots of one colour lying together, on average | lie in patches of 12 dots and more | neighbours of another colour | single dots |
|---|---|---|---|---|
| Cannoneer | 6.2 / 6.5 | 63 / 62 % | 38 / 38 % | 177 / 143 |
| Gladiator | 4.7 / 4.4 | 50 / 51 % | 45 / 47 % | 184 / 155 |
| Cleric | 5.1 / 6.7 | 51 / 62 % | 43 / 34 % | 163 / 111 |
| Assassin | 6.3 / 6.5 | 65 / 62 % | 38 / 34 % | 78 / 58 |
| Gunslinger | 3.8 / 4.3 | 43 / 53 % | 55 / 50 % | 216 / 176 |

He is made of specks and stripes: the coat runs in upright strokes from behind, the poncho is dotted, the hat is noise, little cyan signs are strewn all over him. The other four are large calm planes, each stuff in three or four clear tones a good step apart, a dark line where one form lies over another, and a few small things in the right place.

## What stays: HIM
His design is the owner's pick (603dd213e7aa1618341b63ec37623e46af11735c, src/art/heroes6/spellslinger.ts and its files) and is not touched: tall, lean, the wide black hat, the pale short poncho, the long dark blue coat with its light hem, dark trousers, brown boots, two bone wands held like pistols, pointing the way he looks, his natural stand, the six chambers that turn over his head when he fights. Same height, same outline within a dot or two, same pose, same hold. If somebody asks "what did you change about him", you went too far.

## What changes: THE BRUSH
1. Every stuff in three to four tones, laid as planes that show how he is turned: the coat in four or five large folds, the poncho in broad falling planes with one fold over the shoulder, the hat a crown and a brim with one light and one shade.
2. No strewn cyan. The little cyan signs on the poncho go (seen large they are crosses, and those we never have). Cyan stays where it glows and tells something: the wands' mouths, the hem of the coat as one clean line, the band of the hat.
3. His face under the brim as well drawn as the Cannoneer's and the Cleric's: brow in shade, nose, cheek, jaw; no weird face; seven times enlarged it must hold.
4. The wands: bone one can read as bone, two or three tones, clear grips, his hands closed round them as real hands.
5. Look at how cannoneer.ts, gladiator.ts, cleric_anew.ts and assassin.ts in the same folder do it, and do it that way. Aim at their numbers: 5 dots and more to a patch, at most 45 % of neighbours that differ. The numbers are a help; the eye decides.

## Deliver, quickly
docs/audit/2026-12-25/gunslinger-paint/
- front.png, back.png, toward.png, side.png: he alone, cut out, transparent, 1:1
- before_and_after.jpg: today's and the new one, front and back, eight times enlarged on #2a2830, no words
- in_the_row.jpg: with the four, front and back, six times
- numbers.txt: the table above with his new numbers
Only his stand. The moves come after the owner's yes, in the same brush. Report as a commit's message, first line in capitals: "GUNSLINGER: IN THE SAME PAINT", what you changed, what you find weak. Aim at forty minutes; quality goes first.
No helper agents. No paid generation of any kind.
