# A PICTURE OF ITS OWN FOR EACH OF THE 210 NEW MELDS (branch art/meld-pictures, from join/heroes-three)

The owner has seen the melds of the game today (each with its own picture on the two-coloured slab) above the 210 new ones (their two words' signs side by side), 2 January 2027. His pick: "Own picture for each (Recommended)".

## What is to be made
- Every one of the 210 melds of the six new words and Finisher (tools/hero_melds/rows.txt: name, its two words, what it does) gets ONE picture of its own, as the older melds have: Eruption is a volcano, Powderkeg a keg with a fuse, Thunder a cloud and a bolt.
- THE PICTURE IS THE NAME: a thing one can point at. Torchlit = a torch; Snowbound = a house or a boot deep in snow; Black Ice = a dark cracked sheet of ice; Bloodletting = a lancet over a bowl. Where the name is a manner (Brooding, Spiteful, Gallant), take one thing that has it, and let what the meld DOES decide between two ideas.
- The slab, its seam, its two colours and the two small lights of its words at the foot STAY as they are. Only the sign changes. The words' own runes and every older meld stay the same dot for dot: prove it.

## How
- Signs are outlines in src/art/runes_signs.ts and its neighbours (runes_melds.ts, runes_lines.ts), 48 to the slab's side, carved and lit by runes_carved.ts. Draw by hand, in the manner of the older melds: one big simple shape across the whole face, two to four parts, at most three colours of light, smooth where it is round and sharp where it is sharp. A tool may help, a formula may not choose the picture.
- READ IT AT 24 DOTS FIRST: that is how large it lies on the ground. What cannot be told there is drawn again, simpler.
- No two alike: hold each against the other 209 and against all 446 older runes. Write a small check that finds near twins at 24 and 48 dots.
- The sign also burns in the air without its stone (signs.json, tools/runes_signs_cells.ts): bake that too.

## Never
Crosses of any kind, lying ones and dagger hilts too; religious signs; a three-armed sign, a zigzag with a bar, a circle with a cross in it, a diamond with legs, doubled lightning strokes, a sun wheel, a raised open hand as a badge; a gun or anything modern; letters or numbers; a face with a grin; a bare smiley of two dots and a curve. Nothing that looks like another thing than it is: enlarge each four times and ask what it reminds you of.

## In what order
1. TWELVE first, two or so of each of the six words, the hardest names among them (Brooding, Spiteful, Gallant, Cold-Eyed, Nonstop, Abrupt). One sheet: each at 144 and at 24 dots beside three older melds. Push, message, WAIT for my look.
2. Then all, in sheets of 42 with their names, a look of your own at each sheet before the next. Push after each sheet.
3. The bake in all seven sizes, `signs.json`, the Meldstone's check 0 wrong, names 0 wrong, the picture's old and new runes the same dot for dot but the 210. No other check of the game.
