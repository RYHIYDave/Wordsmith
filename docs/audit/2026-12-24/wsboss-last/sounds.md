# THE WARPED WORDSMITH ANEW: HOW HE SOUNDS, AND WHAT IS MISSING

(HE FIGHTS (3), 24 Dec: HIS OWN SIXTEEN ARE IN, assets/sound/wsn_*_1.mp3, played at 0 dB, begun where HOW.md says: the meld's call ends as the two words meet, the drawing in ends at the staff's blow, `wsn_shade` once,
half a second after "You will pay for this!", his end begun with his death so that its blow falls as the last of him goes. Out: the boar's cry at his end, `wsn_gone`, the stock roar as the fight begins and after he is gone.
Six borrowed ones made duller (3,500 Hz) and laid down as files of their own out of the game's: fire_up, ball, ball_strikes, ball_bursts, pods, thorns_shut. The table below is what was borrowed before; its MAKE list is made.
`wsn_boar_slides` had never been heard: the rules asked for it by a wrong name.)

(LAST ROUND, 24 Dec, of he_fights2.mp4: no sound of his was changed. The film he_fights2.mp4, its list sounds.json: his own, with his lines and his entrance, 0.96 a second. The hall adds one, the lid as the light goes.)

Every sound of his has a name of its own (`wsn_*`, `godot/scripts/act3/ws_anew_sounds.gd`), and plays a borrowed file of the game, tuned, until its own exists. A file `assets/sound/<name>_1.mp3`
(and `_2` ...) takes its place by itself, at 0 dB: nothing in the code has to change. His roar at the start of every move is gone; so is every sound a second file doubled.

## What plays now

| name | when | borrowed from | keep or make |
|---|---|---|---|
| wsn_call_power, _flame, _frost, _lightning, _poison | he calls a word (his voice says its line besides) | rune, five pitches | MAKE (1 to 5) |
| wsn_call_meld | on foot: two words called at once | rift_open, low | MAKE (6) |
| wsn_meet | the two words run into one another over his head | meld_implode, low | MAKE (7) |
| wsn_meld_down | the staff strikes the meld into the ground | explode, very low | keep |
| wsn_break | the meld goes off in his own hands | colossus_burst, low | MAKE (8) |
| wsn_boar_rush | the boar sets off | troll_aggro, low | MAKE (9) |
| wsn_boar_gallop | its run, one sound for all of it | golem_boulder | MAKE (10) |
| wsn_boar_gore | its tusks strike | haymaker, low | keep |
| wsn_boar_stomp | it comes down on both fore hooves | explode, low | keep |
| wsn_turned | his own word has him: the boar cries | troll_hurt, low | MAKE (11) |
| wsn_boar_slides | it slides over his ice | ledge_crumble, low | MAKE (12) |
| wsn_boar_falls | the boar goes down for good | golem_boulder | keep |
| wsn_lands | he comes down on his feet, his staff into the ground | explode, very low | keep |
| wsn_hammer, wsn_hammer_great | the hammer's first two blows, its third | golem_hammer, low, lower | keep |
| wsn_fire_up, wsn_stone_lands | the fire goes up; burning stones land (one in 0.6 s at most) | fire; explode | keep |
| wsn_ice | the ice breaks out of the ground | colossus_burst, low | MAKE (13) |
| wsn_ball, wsn_ball_strikes, wsn_ball_bursts | the ball let go; it strikes; it bursts | orb; thunder, short; thunder | keep |
| wsn_pods, wsn_thorns_shut | the thorns thrown; one shuts | colossus_bile_splash; princess_vine, low | keep |
| wsn_eruption, wsn_bolt, wsn_wildfire, wsn_wildfire_whole, wsn_fumes, wsn_fumes_burn, wsn_contagion | those melds | furnace_out, thunder, cannon, explode, bile_splash, ledge_crumble | keep |
| wsn_avalanche | rock and ice come across the whole floor | golem_boulder, low | MAKE (14) |
| wsn_scald, wsn_hailstorm, wsn_frostbite | the long ones: steam, hail, the gale | furnace_out; f12_surge, low | keep |
| wsn_blight | the rot runs through the floor and the trees heave up | f5_rift | keep |
| his shade | it is silent now: nothing in the game is right for it | none | MAKE (15) |
| wsn_falls_in, wsn_gone | his end | rift_close, low; explode, lowest | MAKE (16) |

## What the game has not got (sixteen, no more)

1. `wsn_call_power`: an old man's word that turns to iron: one low struck anvil the size of a cart, felt in the chest, the ring swallowed at once; 0.8 s, begins hard, dies short.
2. `wsn_call_flame`: a word that catches: one deep breath of a forge drawn in, then it takes with a soft low thump; 0.9 s, begins from nothing, ends in a flutter.
3. `wsn_call_frost`: a word that stills: a frozen lake settling under one's feet, one long low groan with a single dull crack; 1.0 s, begins soft, ends dead.
4. `wsn_call_lightning`: a word that charges the room: a low hum rising by a fifth, thick and rough like a great coil, cut off as if held; 0.9 s.
5. `wsn_call_poison`: a word that rots: a wet, slow, low swelling, like a bog's great bubble that rises and does not burst; 0.9 s, begins soft, ends round.
6. `wsn_call_meld`: two words at once, one near and one far above and behind: two low tones a little apart that beat against each other, swelling; 1.4 s, begins soft, still growing as it is cut.
7. `wsn_meet`: the two of them pulled into one: air and tone sucked inward, going up, then nothing at all for a blink (the blow follows); 0.5 s.
8. `wsn_break`: the meld bursts in his hands: a very deep blunt explosion, close by, with a torn cloud of smoke flung out after it; 1.4 s, begins at its loudest.
9. `wsn_boar_rush`: a boar the size of a wagon drives itself on: one deep chesty grunt that breaks into a rough roar, no squeal; 0.9 s, begins hard.
10. `wsn_boar_gallop`: the same boar at full run over paving: heavy, uneven, very deep hooves, seven or eight in one sound, coming nearer and going by; 1.2 s.
11. `wsn_turned`: that boar hurt and stumbling: a deep hoarse bellow that falls and ends in a blown breath, its knees knocking the stone; 1.2 s.
12. `wsn_boar_slides`: a ton of boar sliding on ice: a long, low, dull scrape with hooves that find no hold; 1.0 s, no glassy screech, ends in a thud.
13. `wsn_ice`: ice as thick as a wall breaking up through stone, away from the listener: a run of five or six deep cracks, each further off; 0.9 s, more groan than glitter.
14. `wsn_avalanche`: rock and ice the width of a hall come over the floor: a rumble that grows for a second, passes over, and runs out in single heavy stones; 3.5 s, very deep.
15. `wsn_shade`: his giant shade of smoke gathers behind him: a great slow breath drawn in through a wide dark space, no voice in it; 1.8 s, begins from nothing, ends open.
16. `wsn_falls_in`: he falls in on himself with all his words: every tone above at once, drawn down lower and lower into one point, then a single blow one feels more than hears; 2.2 s.
