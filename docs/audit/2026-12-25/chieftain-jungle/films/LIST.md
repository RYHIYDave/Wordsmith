# THE CHIEFTAIN IN HIS JUNGLE: both films

| | close/fight.mp4 | far/fight.mp4 |
|---|---|---|
| who | the Warrior | the Ranger (the Gunslinger has a drum of cartridges in the air over his head, no bare picture; the Ranger's teal stands off the grass) |
| film, fight | 75.6 s, 64.1 s | 77.4 s, 65.2 s |
| size, sound | 11.4 MB, -17.1 LUFS, peak -1.8 dB | 11.3 MB, -17.1 LUFS, peak -1.6 dB |
| his worst blow | 29% of life and barrier | 29% |
| the hero | falls never, 61% left, one flask | falls never, 95% left, no flask |
| five tiles off and more | 8 s | 46 s |
| he walks and strikes nothing, longest | 1.2 s | 5.3 s, once (at 39 s; 4.1 s at 22 s), shot at all the while |

Beside each: sounds.json, fight_music.m4a. signs.jpg: every move at half its warning.

## What each move does (begun by him; struck; how far apart before and after it, tiles)

| move | up close | from far |
|---|---|---|
| swipe | strikes 9 of 11 | 0 of 1: makes him move |
| uprooting | strikes 3 of 3 | strikes 2 of 3; the third makes him move |
| somersault slam | strikes 2 of 3 | strikes 1 of 2; brings him nearer, 5.6 to 3.3 |
| hill | 0 of 2: makes him move; he ends dazed | strikes 1 of 3; brings him nearer, 5.7 to 5.2 |
| rush | strikes 1 of 1 | 0 of 1: makes him move |
| meal | strikes nothing: he is open | the same |
| fury | strikes 1 of 1 | 0 of 1: makes him move |

## What his signs cover, just before the blow

Rush 97%, hill 100%, fury 100%, slam 81% (83% in the pine camp). The slam's plates do lie over the whole place; the measure counts dots that have changed, and the plates now carry the same grass as the floor.

## How the films were made, and what that hides

- His life is CUT for the films, that a minute holds everything: to 49% of who_comes.gd's for the Warrior, to 22% for the Ranger. His blows are not touched. He goes for a tree whenever he is rested for it (`--trees=1`).
- With his whole life the fight is far longer: reckoned from the same runs, about two and a half minutes for the Warrior and MORE THAN FOUR for the Ranger. His turf lets 22% of a blow through, and one who keeps away meets him open only when he is dazed, eats or has come down. That is the fight's own balance; nothing of it was changed here.
- The player is a script. Once he has raged the Warrior draws him up the hall, so that he falls under the stone face.
- `python3 tools/chief_anew_film.py <run> <film>` with `LUFS=-17 MB=11.4`.

## Sounds

Up close his own are 0.91 a second; most often: a blow lost in his turf 30, a blow that lands whole 18, his swipe 11, his cry 6, wood that breaks 5. From far 0.74 a second: 20, 9, his cry 4, the ground torn open 4, wood that breaks 4. Nobody has listened to either film: measured only.

WHAT HE LACKS HERE (nothing was made or bought):
1. The hall itself: this floor has no sound of its own. A jungle's day: insects, a far bird, water dripping, leaves.
2. His fire: it burns without a sound.
3. The sign of the hill, the rush and the fury: grass that goes over like a wave, from him outward, 0.7 s.
4. The sign of the slam: ground that tears and rises in plates, roots that snap, 0.6 s.
5. A tree of broad leaves torn out: chief_gives and chief_uproots are a pine's; here creepers tear and a crown thrashes.
6. The same tree landing and rolling: a great rustle under the thud (chief_tree_lands, chief_tree_rolls are bare wood).
7. That tree breaking under him: it has the palisade's sound (chief_wood_breaks).
8. His bamboo barricades going down: the same palisade sound; split bamboo is hollow, high and dry.
9. He rolls against stone, a column, a sunken head: chief_crash is made for the wood's edge.
10. His end: chief_end_pine is a pine that groans; and the skulls that roll off his heap are not heard.
