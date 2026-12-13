## Rates, hero by hero

Rulebook (docs/art/RULEBOOK.md:253): standing 10 a second, heroes run 30, attacks and moves 30. "pace" = played over the
attack's own time at the hero's attack speed (kit.gd attack_frame: the wind-up stretched or squeezed to the blow, the rest at his pace).

| hero | move | pictures | world: rate | world: stepped by | loop / length (s) | gear screen | class card | in town (pictures) | against the rulebook |
|---|---|---|---|---|---|---|---|---|---|
| warrior | stand | 60 | 30 | clock (hero.gd IDLE_FPS, no kit) | 2.00 | 30 (fixed) | 10/s, 12 pictures | 12 | rulebook behind (painted for 30); TOWN: 12 pictures at 30 = 0.4 s loop |
| warrior | run | 15 | 30 | clock (hero.gd RUN_FPS) | 0.50 |  | 30/s, 15 pictures (on the spot) | 15 |  |
| warrior | attack (tap) | 37 | 30 | pace | 1.23 |  |  | 37 |  |
| warrior | attack 2 (combo) | 28 | 30 | pace | 0.93 |  |  | 28 |  |
| warrior | heavy (hold/swipe) | 35 | 30 | pace | 1.17 |  |  | 35 |  |
| warrior | leap / dodge | 16 | 32 | flight (how far through the leap) | 0.50 |  |  | 16 | off 30 (32) |
| warrior | whirl | 13 | 30 | clock x spin pace | 0.43 |  |  | 13 |  |
| warrior | land | 16 | 30 | clock | 0.53 |  |  | 16 |  |
| warrior | reel (hit) | 8 | 30 | clock | 0.27 |  |  | 8 |  |
| warrior | lurch | 8 | 30 | clock | 0.27 |  |  | 8 |  |
| warrior | fall (death) | 47 | 30 | clock | 1.57 |  |  | 47 |  |
| ranger | stand | 72 | 30 | clock | 2.40 | 30 (fixed) | 30/s, 72 pictures | 72 | rulebook behind (painted for 30) |
| ranger | set off | 9 | 30 | clock | 0.30 |  |  | 9 |  |
| ranger | run | 25 | 25 pictures a 1.92 tiles | ground covered |  |  | 60/s, 25 pictures (on the spot) | 25 |  |
| ranger | attack (tap) | 27 | 30 | pace | 0.90 |  |  | 27 |  |
| ranger | attack walking | 27 | 30 | pace | 0.90 |  |  | - |  |
| ranger | heavy (hold/swipe) | 33 | 30 | pace | 1.10 |  |  | 33 |  |
| ranger | heavy walking | 33 | 30 | pace | 1.10 |  |  | - |  |
| ranger | roll | 14 | 35 | clock | 0.40 |  |  | 14 | off 30 (35) |
| ranger | hold (channel) | 58 | 30 | held loop | 1.93 |  |  | 58 |  |
| ranger | hold start | 13 | 30 | clock | 0.43 |  |  | - |  |
| ranger | release | 19 | 30 | clock | 0.63 |  |  | 19 |  |
| ranger | land | 10 | 30 | clock | 0.33 |  |  | 10 |  |
| ranger | reel (hit) | 8 | 30 | clock | 0.27 |  |  | 8 |  |
| ranger | lurch | 8 | 30 | clock | 0.27 |  |  | 8 |  |
| ranger | fall (death) | 47 | 30 | clock | 1.57 |  |  | 47 |  |
| ranger | snare | 18 | 30 | clock | 0.60 |  |  | 18 |  |
| ranger | rally | 19 | 30 | clock | 0.63 |  |  | 19 |  |
| mage | stand | 72 | 30 | clock | 2.40 | 30 (fixed) | 30/s, 72 pictures | 72 | rulebook behind (painted for 30) |
| mage | set off | 9 | 30 | clock | 0.30 |  |  | 9 |  |
| mage | run | 23 | 23 pictures a 1.76 tiles | ground covered |  |  | 60/s, 23 pictures (on the spot) | 23 |  |
| mage | attack (tap) | 15 | 30 | pace | 0.50 |  |  | 15 |  |
| mage | heavy (hold/swipe) | 21 | 30 | pace | 0.70 |  |  | 21 |  |
| mage | hold (channel) | 17 | 30 | held loop | 0.57 |  |  | 17 |  |
| mage | hold start | 5 | 30 | clock | 0.17 |  |  | - |  |
| mage | release | 8 | 30 | clock | 0.27 |  |  | 8 |  |
| mage | reel (hit) | 8 | 30 | clock | 0.27 |  |  | 8 |  |
| mage | lurch | 8 | 30 | clock | 0.27 |  |  | 8 |  |
| mage | fall (death) | 47 | 30 | clock | 1.57 |  |  | 47 |  |
| mage | ball | 16 | 30 | clock | 0.53 |  |  | 16 |  |
| mage | spear | 17 | 30 | clock | 0.57 |  |  | 17 |  |
| warlock | stand | 198 | 30 | clock | 6.60 | 30 (fixed) | 30/s, 198 pictures | 198 | rulebook behind (painted for 30) |
| warlock | run | 26 | 26 pictures a 1.99 tiles | ground covered |  |  | 60/s, 26 pictures (on the spot) | 26 |  |
| warlock | attack (tap) | 45 | 30 | pace | 1.50 |  |  | 45 |  |
| warlock | heavy (hold/swipe) | 67 | 30 | pace | 2.23 |  |  | 67 |  |
| warlock | leap / dodge | 10 | 30 | clock | 0.33 |  |  | 10 |  |
| warlock | land | 22 | 30 | clock | 0.73 |  |  | 22 |  |
| warlock | reel (hit) | 14 | 30 | clock | 0.47 |  |  | 14 |  |
| warlock | lurch | 14 | 30 | clock | 0.47 |  |  | 14 |  |
| warlock | change (demon) | 106 | 30.2857 | clock | 3.50 |  |  | - |  |
| warlock | fall (death) | 41 | 30 | clock | 1.37 |  |  | 41 |  |
| tinkerer | stand | 60 | 10 | clock | 6.00 | 30 (fixed) | 10/s, 60 pictures | 60 | meets 10; GEAR SCREEN 3x fast |
| tinkerer | run | 24 | 24 pictures a 1.84 tiles | ground covered |  |  | 60/s, 24 pictures (on the spot) | 24 |  |
| tinkerer | attack (tap) | 37 | 30 | pace | 1.23 |  |  | 37 |  |
| tinkerer | heavy (hold/swipe) | 59 | 30 | pace | 1.97 |  |  | 59 |  |
| tinkerer | leap / dodge | 12 | 20 | clock | 0.60 |  |  | 12 | off 30 (20) |
| tinkerer | land | 23 | 30 | clock | 0.77 |  |  | 23 |  |
| tinkerer | reel (hit) | 14 | 30 | clock | 0.47 |  |  | 14 |  |
| tinkerer | lurch | 14 | 30 | clock | 0.47 |  |  | 14 |  |
| tinkerer | fall (death) | 75 | 30 | clock | 2.50 |  |  | 75 |  |
| brawler | stand | 60 | 30 | clock | 2.00 | 30 (fixed) | 30/s, 60 pictures | 60 | rulebook behind (painted for 30) |
| brawler | run | 16 | 16 pictures a 2.45 tiles | ground covered |  |  | 30/s, 16 pictures (on the spot) | 16 |  |
| brawler | attack (tap) | 28 | 30 | pace | 0.93 |  |  | 28 |  |
| brawler | heavy (hold/swipe) | 36 | 30 | pace | 1.20 |  |  | 36 |  |
| brawler | reel (hit) | 16 | 30 | clock | 0.53 |  |  | 16 |  |
| brawler | fall (death) | 96 | 30 | clock | 3.20 |  |  | 96 |  |

## Every look's standing loop: world against gear screen

The gear screen draws the look the hero wears (hero.art) at 30 a second; the world at the class's rate (clips.json idleFps;
the Warrior with the greatsword at hero.gd IDLE_FPS 30; with the axe or the hammer at warrior_arms.gd, clips `warrior:axe` /
`warrior:hammer` idleFps 30). One rate a class, whatever the look holds.

| look | town: pictures | dungeon: pictures | world rate | world loop (s), town / dungeon | gear loop (s), town / dungeon | differs |
|---|---|---|---|---|---|---|
| brawler-brassknuckles | 60 | 60 | 30 | 2.0 / 2.0 | 2.0 / 2.0 |  |
| brawler-butcherswraps | 60 | 60 | 30 | 2.0 / 2.0 | 2.0 / 2.0 |  |
| brawler-fourthglobe | 60 | 60 | 30 | 2.0 / 2.0 | 2.0 / 2.0 |  |
| brawler-lastround | 60 | 60 | 30 | 2.0 / 2.0 | 2.0 / 2.0 |  |
| brawler-tapedknuckles | 60 | 60 | 30 | 2.0 / 2.0 | 2.0 / 2.0 |  |
| brawler-winningstreak | 60 | 60 | 30 | 2.0 / 2.0 | 2.0 / 2.0 |  |
| brawler | 60 | 60 | 30 | 2.0 / 2.0 | 2.0 / 2.0 |  |
| mage-crook | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| mage-ebb | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| mage-icicle | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| mage-resonance | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| mage-rod | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| mage-walkingstick | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| mage | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| ranger-fledgling | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| ranger-longshot | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| ranger-poachers | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| ranger-rainwalker | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| ranger-runnersbow | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| ranger-threefold | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| ranger | 72 | 72 | 30 | 2.4 / 2.4 | 2.4 / 2.4 |  |
| tinkerer-borrowedspanner | 60 | 60 | 10 | 6.0 / 6.0 | 2.0 / 2.0 | gear screen 3x fast |
| tinkerer-foremanswrench | 60 | 60 | 10 | 6.0 / 6.0 | 2.0 / 2.0 | gear screen 3x fast |
| tinkerer-goldplatedwrench | 180 | 180 | 10 | 18.0 / 18.0 | 6.0 / 6.0 | gear screen 3x fast; world loop 18 s (slow) |
| tinkerer-rustywrench | 180 | 180 | 10 | 18.0 / 18.0 | 6.0 / 6.0 | gear screen 3x fast; world loop 18 s (slow) |
| tinkerer-secondwhistle | 60 | 60 | 10 | 6.0 / 6.0 | 2.0 / 2.0 | gear screen 3x fast |
| tinkerer-stickywrench | 60 | 60 | 10 | 6.0 / 6.0 | 2.0 / 2.0 | gear screen 3x fast |
| tinkerer | 60 | 60 | 10 | 6.0 / 6.0 | 2.0 / 2.0 | gear screen 3x fast |
| warlock-bloodstainedprimer | 198 | 198 | 30 | 6.6 / 6.6 | 6.6 / 6.6 |  |
| warlock-burningverse | 198 | 198 | 30 | 6.6 / 6.6 | 6.6 / 6.6 |  |
| warlock-demon | 0 | 96 | 30 | 0.0 / 3.2 | 0.0 / 3.2 |  |
| warlock-hornbook | 198 | 198 | 30 | 6.6 / 6.6 | 6.6 / 6.6 |  |
| warlock-ledgerofdebts | 198 | 198 | 30 | 6.6 / 6.6 | 6.6 / 6.6 |  |
| warlock-pennydreadful | 198 | 198 | 30 | 6.6 / 6.6 | 6.6 / 6.6 |  |
| warlock-restlesstome | 198 | 198 | 30 | 6.6 / 6.6 | 6.6 / 6.6 |  |
| warlock | 198 | 198 | 30 | 6.6 / 6.6 | 6.6 / 6.6 |  |
| warrior-axe | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-barndoor | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-deadweight | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-deathknell | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-gyre | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-hammer | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-millstone | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-redtithe | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-rotaxe | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-starbreaker | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-tenderizer | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-undertow | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-whettededge | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-widowfall | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior-windcutter | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
| warrior | 12 | 60 | 30 | 0.4 / 2.0 | 0.4 / 2.0 | town loop 0.4 s (flicker) |
