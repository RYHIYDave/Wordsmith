FRIDAY: READY (2)

RELEASE COMMIT: 0bc12f4b93473955a69f5d8f76214bcd6a6fcaec
Its only parent is cf2358a9adb218e09a8726bbd41f3af42d92f8f5. No docs, no films. It is the second parent of this commit.
THE SAME WITHOUT THE CROWDS: d1e193b288e0d11ffa263c152729aa1288c41acf, as it was accepted. Between the two: 30 files of scripts and tools, not one picture.

THE CROWDS. HORDES is off for a player. On the test page it comes on as "The new way to play" is pressed on, and has a row of its own, "Crowds": off beside it, the runs have today's few monsters.
Three clashes, in monsters.gd (both sides), check_autorun.gd (both) and brawler_look.gd (a comment).
What had never met, and was mended:
- One byte a dot: each of the crowd and every piece the fallen leave go through ink.gd. The cutting of those pieces read a packed sheet as if it were a picture and would have kept whole blocks of it.
- An ink material is always there, so the words' look would have been asked for every one of them: only where there is one of the game's own now.
- A boss's entrance: no more come, and those that stand give way like every other monster (scene_safe.gd). They had a step of their own that knew nothing of it.

THE PHONE DECIDES HOW MANY: godot/scripts/crowd_pace.gd. The middle picture of the last two seconds, by the clock, while a crowd is awake; over 20 ms the next wave is a quarter smaller than the most that
stood of the last one, never under 12; ten good seconds with at least half as many standing, and a wave is a step bigger. Nobody is taken away; the rest of a crowd comes in more, smaller waves, the floor's
whole number the same. Kept in user://crowd.json. With the hidden page's cap at 30 pictures a second it asks for those. --crowdpace=0 leaves it out (for checks: this machine draws without a graphics card).
Decided by me: "a quarter smaller" is of those who really stood, not of a ceiling nobody reached (26 stood of 100 allowed, 40 ms: the next wave 19, not 75).
KNOW: it cannot tell why a phone is slow. One that is over 20 ms without any crowd comes down to 12 too. The hidden page's line shows it: few at once, and still many ms.
THE HIDDEN PAGE: "CROWD  70 OF 100 AT ONCE, 17 MS A PICTURE (SLOWEST 31)", and under it "THE MOST SEEN  63", for a narrow place holds fewer than may stand. Only on a build with the test page, once a crowd was met.

CHECKS, packed unless said
- Everything off against d1e193b28, clock and dice held, not packed: 228 of 228 pictures the same to the dot, 19 floors.
- The governor by force, every picture held to 40 ms: may stand 100, 19, 12; 5 waves became 22; all 220 came, nobody taken away. Opened again: still 12. Let go: 12, 16, 22, 30. In a boss's entrance
  with 20 on him: no blow begun, none within two tiles after four seconds. "CROWDPACE DONE: 0 wrong".
- HORDES' own: all six heroes' tap, hold and swipe on floors 2, 9, 16: 0 wrong. What is left of the fallen, 16 floors, 96 times: one line wrong, once (floor 14, the last piece gone after 4.0 s, not
  3; right the other five times). Crowds on 3, 6, 9, 12, 14, 16, 18, 20 looked at; 0 unread.
- The machine that plays, everything on, floors 3, 9, 12, 16, 20: twelve runs, seven of them with the full number: every exit 0, no script error, no frame over two seconds, 0 unread.
- Test page: seven starts, 0 wrong; its pictures and the hidden page looked at. The hidden page's own check: 20, 0 wrong.
- A life each, everything on, Warrior, Mage, Demon, Tinkerer: 24 things each, 0 wrong. Saves with the switches turned: right but for the Demon's two lines, the last digit of the way he faces, as in the first report.
- The daily floor, crowds in it: 0 wrong; six days dealt twice, equal.
- The Queen's entrance with everything on: its 26 checks right; then the check waits for "Fight again", which one life has not, and was stopped.
- The exported .pck (1,234.5 MB, 0.1 more), started from an empty folder: crowds on 2, 11, 19, no script error, 0 unread.

SCRIPT TIME A FRAME, ms, this machine; "before" is feat/hordes as it was, "after" this release. Compare the rows; none is a phone's.
                         0 awake   30     70    100
  floor 9   the crowd  before  40.6   49.1   50.1   53.9     after  12.1   15.9   17.6   20.1
            today's    before  41.3   67.2  101.9  148.2     after  12.6   30.8   69.6  120.9
  floor 16  the crowd  before   8.1   10.6   13.6   16.2     after   6.7    9.7   12.7   14.8
            today's    before   8.6   18.3   28.5   34.8     after   7.4   18.0   23.8   28.7
  100 of the crowd add 8 ms here and some 30 to 40 draw calls, no more than on their own branch.

SEEN, NOT MENDED: on floor 19 the portcullis can come down between him and a crowd, and it stands behind it out of his sight; in narrow halls some overlap. Both on feat/hordes as well.
NOT CHECKED: a phone. So nobody knows yet how many his will have; that is what the line is for. How deadly the crowds are was not measured again. The whole packing was not run again: no picture has changed.
