# How strong the six are, beside the Warrior, the Ranger and the Mage

The game's own player (`--only=heroes6 --part=strength`, `check_heroes6_strength.gd`), one seed. Every hero is the level select's for that floor, with the same
level and the same gear (a new hero's weapon is the old one's it is made of, its attribute turned to his), talents in the tree's order, Fire on the tap,
Power on the hold from floor 6, the plain roll and a big move for everybody.

- A PACK: eight of the floor's own monsters, ten packs one after another, the same for every hero; the average.
- THE BOSS: alone, from twelve steps off, till he is dead.
- x: over the middle of the Warrior, the Ranger and the Mage (the geometric mean over the floors). Aim: 0.75 to 1.25.
- falls: in all of that row.

```
A PACK, seconds: floors 1 3 5 8 10 13 15 18 20
warrior          4.4    5.8    4.7    5.4    5.8    7.8    7.1    6.0    7.8   x1.03 falls 0
ranger           4.5    8.0    4.0    3.9    5.3    7.7    7.4   11.2    6.6   x1.06 falls 0
mage             3.7    8.0    3.9    4.2    4.0    6.8    5.1    6.5    5.0   x0.87 falls 0
necromancer      3.2    4.2    3.3    3.9    4.2    6.8    7.1    5.1    7.2   x0.82 falls 0
assassin         4.2    6.8      -      -    4.1    6.3    6.2    5.3    7.7   x0.89 falls 0
cannoneer        4.0    6.9    4.5    4.8    7.1    9.4    6.4   10.1    8.3   x1.13 falls 0
gladiator        3.8    7.0    3.8    4.8    4.3    5.4    6.3    5.3    7.9   x0.90 falls 0
cleric           4.1    6.5    5.7    7.2    5.5    7.6    6.1    8.0   11.5   x1.15 falls 0
spellslinger     4.5    7.7    3.4    3.0    3.8    7.8    6.8    5.4    6.3   x0.88 falls 0
THE BOSS, seconds: floors 1 5 15 20
warrior          8.6   16.1   23.2   59.5   x1.08 falls 0
ranger           6.4   20.6   22.1   72.4   x1.10 falls 1
mage             5.9   13.1   17.2   62.6   x0.87 falls 1
necromancer      9.8   20.2   24.9   62.0   x1.21 falls 1
assassin         9.1   14.3   14.5   73.9   x0.99 falls 0
cannoneer        5.5   25.7   25.6   92.7   x1.24 falls 1
gladiator        9.5   21.3   17.9   61.4   x1.12 falls 0
cleric           8.0   21.1   22.1   61.8   x1.13 falls 1
spellslinger     6.6   16.6   19.5   76.7   x1.04 falls 1
```

- Missing (-): the Assassin's packs on floors 5 and 8 in his own body (that run was cut off by the clock; in the stand-in's they were 3.7 and 4.8 s).
- FLOOR 10'S BOSS IS NOT IN THE TABLE: no run of any hero, old or new, fought him to his end with this player. The three who shoot (Ranger, Cannoneer,
  Gunslinger) were still at it after 200 s, with 4 to 9 falls; for the others the player stopped striking him.
- THE GUNSLINGER ON FLOOR 13 took 17.9 s for a pack where the middle took 7.8. It was not the fliers and not the distance: it was the test's own player. A
  solid thing standing on the floor stops every hero's shot, though he sees over it; the player counted "seen" as "can be shot", stood behind one
  and shot it. Of his 156 shots 26 hit; of the Ranger's 181, 49. He suffered most because every six wasted shots cost him a reload. The player now steps to
  where the shot gets there (`check_heroes6_strength.gd` `_open_to`), as a person does: 7.8 s, the Ranger 7.7 (was 11.1). No hero's number was touched. The four
  who shoot (Ranger, Mage, Cannoneer, Gunslinger) were measured again on every floor; the other five rows are as they were, the change does not reach them.
- WHAT A PERSON WILL MEET: a shot at somebody behind such a thing still ends at it, for the old heroes as for the new. That is the game's rule; it is left alone.

`even` (heroes/six.gd), the one number for how hard a hero hits: Necromancer 1.35, Assassin 1.2, Cannoneer 1.75, Gladiator 1.35, Cleric 1.6, Gunslinger 1.65.
It was 1.5 for the first and the third to fifth, 1.3 for the other two. The Gunslinger also: the ring after his reload 90% within 2.5 tiles (it was 60%
within 2.2), and he leads his mark.
