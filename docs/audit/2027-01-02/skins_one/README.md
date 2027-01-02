# The unique weapons of the Assassin, the Spellslinger and the Cleric in the hero's hands (job 1 of the wave, 2 January 2027)
`sheet.png`: each of the fourteen beside its own picture in the bag, standing and in the furthest picture of one blow, three times enlarged. Nothing is baked and nothing of it is in the game yet.

- Painted by `src/art/first/assassin_named.ts`, `gunslinger_named.ts`, `cleric_named.ts`; the heroes' own painters only ask for them (`arm`, `iron`). Without a name every picture of the three is as it was (75 pictures told dot by dot).
- To look: `npx tsx tools/first/skins_look.ts hero=cleric arms=reckoning,manyheads shots=stand:0:front,tap1:11:front out=x.png`. The sheet again: `sh tools/first/skins_sheet.sh <out.png>`.
- How they would go in: as the Ranger's bows (`tools/first/ranger_bow.ts`), a small file a weapon that holds only the dots that differ. New: where the plain weapon stood and the new one does not, a dot has to be taken
  away (6 to 160 a picture), so the two are laid together in the game into one picture, as the Spellslinger's halves are on the run (`first/spellslinger.gd _together`).
- Weight, reckoned from samples of about 30 pictures each, not baked: Assassin 1.2 to 1.8 MB a weapon, Spellslinger 2.2 to 3.0, Cleric 3.4 to 5.4 (she has 10 012 pictures).
