# How strong the six are, beside the Warrior, the Ranger and the Mage

The game's own player (`--only=heroes6 --part=strength`, `check_heroes6_strength.gd`), one seed. Every hero is the level select's for that floor, with the same
level and the same gear (a new hero's weapon is the old one's it is made of, its attribute turned to his), talents in the tree's order, Fire on the tap,
Power on the hold from floor 6, the plain roll and a big move for everybody.

- A PACK: eight of the floor's own monsters, ten packs one after another, the same for every hero; the average.
- THE BOSS: alone, from twelve steps off, till he is dead.
- x: over the middle of the Warrior, the Ranger and the Mage (the geometric mean over the floors). Aim: 0.75 to 1.25.
- falls: in all of that row.

```
A PACK, seconds (x: over the middle of the first three)
                   1      3      5      8     10     13     15     18     20     x    falls
warrior          4.4    5.8    4.7    5.4    5.8    7.8    7.1    6.0    7.8   0.98     0
ranger           4.5    8.8    4.8    7.7    4.4   11.1    9.4    8.3    9.7   1.18     0
mage             3.6   10.3    5.7    4.5    4.4    7.2    6.3    6.2    5.8   0.94     0
necromancer      3.2    4.2    3.3    3.9    4.2    6.8    7.1    5.1    7.2   0.78     0
assassin         4.2    6.8      -      -    4.1    6.3    6.2    5.3    7.7   0.88     0
cannoneer        3.9    7.6    4.9    7.0    4.5   10.6    8.8    7.5    8.1   1.09     0
gladiator        3.8    7.0    3.8    4.8    4.3    5.4    6.3    5.3    7.9   0.86     0
cleric           4.1    6.5    5.7    7.2    5.5    7.6    6.1    8.0   11.5   1.09     0
spellslinger     4.5    8.3    3.8    3.1    3.2   17.9    8.4    6.9    8.6   1.01     0
THE BOSS, seconds (x: over the middle of the first three)
                   1      5     15     20     x    falls
warrior          8.6   16.1   23.2   59.5   1.00     0
ranger          10.6   21.6   21.6   67.7   1.15     1
mage             8.8   15.6   19.6   62.6   0.97     0
necromancer      9.8   20.2   24.9   62.0   1.12     1
assassin         9.1   14.3   14.5   73.9   0.92     0
cannoneer        8.7   19.1   23.5   69.0   1.09     0
gladiator        9.5   21.3   17.9   61.4   1.04     0
cleric           8.0   21.1   22.1   61.8   1.05     1
spellslinger    10.1   16.6   19.5   71.3   1.05     0
```

- Missing (-): the Assassin's packs on floors 5 and 8 in his own body (that run was cut off by the clock; in the stand-in's they were 3.7 and 4.8 s).
- FLOOR 10'S BOSS IS NOT IN THE TABLE: no run of any hero, old or new, fought him to his end with this player. The three who shoot (Ranger, Cannoneer,
  Gunslinger) were still at it after 200 s, with 4 to 9 falls; for the others the player stopped striking him.
- THE GUNSLINGER ON FLOOR 13 takes more than twice the middle (17.9 s to 7.8): quick throwers who keep off. The Ranger is slow there too (11.1).

`even` (heroes/six.gd), the one number for how hard a hero hits: Necromancer 1.35, Assassin 1.2, Cannoneer 1.75, Gladiator 1.35, Cleric 1.6, Gunslinger 1.65.
It was 1.5 for the first and the third to fifth, 1.3 for the other two. The Gunslinger also: the ring after his reload 90% within 2.5 tiles (it was 60%
within 2.2), and he leads his mark.
