# FIVE SMALL MENDS, SECOND ROUND (27 Dec)

For the helper of THE MENDS OF 27 DECEMBER, on the same branch `fix/words-and-portal`. Effort: medium. Your five mends are live: `main` = 930f13d1633aaa366b4066df73b02cd71d28f121 (your game files as they are). Go on from your own head.

## 1. THE HERO'S LEVEL AND THE GOLD LEAVE THE PLAY SCREEN
His words, 27 Dec 2026: “Get rid of the hero level on the main screen.  Put it in the inventory”, and of the gold: “Gold too”.
- hud_anew.gd `_corner`: the lines HERO LV and the gold beside the potion go, everywhere one plays: levels, town, practice. The orb, the potion with its number and the backpack stay exactly where they are; nothing takes the free place.
- Both stand in the inventory already (GEAR: LV at the left, the coin and the number at the right). They stay there, as readable as they are.
- Whatever counted on that corner is brought along: coins that fly to the gold, a flash as gold or a level comes in, lessons that point there (guide.gd), the words of lessons and town talk that speak of it, the level name's place, the thumb's.
  The line "+210 gold" as one picks it up stays.
- WHERE HE PAYS HE SEES HIS GOLD: every shop and service (armourer, mystic, wordsmith's shelf, stranger, undoing talents, the revive, the city's) shows it on its own panel or on the inventory beside it. Go through them one by one with
  pictures; where it is missing, it goes into the panel's title line at the right, in the letters of that line.
## 2. After a point placed, the count says "+-1%" for cooldowns: say what it is, "-1%", everywhere a gain is a smaller number.
## 3. The script error in the Fleshmancer's fight (act1/flesh_onearm_rules.gd:253 asks for a list "off" he has not in that state): find when it comes, mend it, his fight played once to the end without one line of error.
## 4. A hero with no word at work who picks one up as a boss dies gets the gear screen at once, in the middle of the boss's end. The page waits until that end has played (boss_end.gd secs), as the portal does.
## 5. check_levelup_gear line 04: bring the check up to the menus of today.

Tried: textroom, the finger test, one level played with a boss, the town with every shop. Pictures for the dispatcher: the corner in a level and in town, each shop with its gold, one sheet, landscape.
Report: THE MENDS OF 27 DECEMBER, SECOND ROUND: DONE, with the files against 930f13d16; then one short message.
