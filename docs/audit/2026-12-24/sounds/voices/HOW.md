# Seven bosses get voices of their own

The Fleshmancer, the Cantor, the Physician, the Prince, the Queen of glass, the King and the Warped Wordsmith. (The Warden's and the Headsman's came with their own folders; the Stoker's, the Stag's and the others' stand.) No name here is in the game yet: they go into `godot/assets/sound/` as they are.

## The rule: a voice is rare

A boss that cries every few seconds is not listened to any more. So:
- `<boss>_roar_1`: ONCE in a fight, in its greatest moment, and once in his entrance if today's entrance uses `boss_roar`.
- `<boss>_roar_2`: a short effort. With one or two of his great blows, never with the everyday one; not again within 14 s.
- `<boss>_hurt_1` to `_3`: in turn, at most THREE in a whole fight: when a stagger or an opening is won, not at every blow.
- `<boss>_laugh_1`: at most once.
- `<boss>_death_1`: once. It takes the place of every other cry at his end.
- Never over one of his spoken lines (0.3 s clear before and after).
- `boss_roar`, `boss_hurt`, `boss_death` of these seven are heard nowhere any more, scenes and retries with them.

Level: the files are cut to be played at 0 dB, hurts at -1, laughs at -2, deaths at +1. Everything else (music too) goes down by about 3 dB for the first 0.7 s of a roar or a death.

## Whose, and where in the fights as they are filmed now

| Boss | the great moment (`roar_1`) | the effort (`roar_2`) | hurt | laugh | death |
|---|---|---|---|---|---|
| Fleshmancer (`fleshmancer_`) | he gives his heart to the hall, 0.15 s after it | the ring of fire flung round him; the borrowed arm's first great blow, 0.2 s before it lands | in place of `flesh3_hurt` | | in place of `flesh3_dies` |
| Cantor (`cantor_`) | under the great chord, sung, as it breaks loose | his shout only where no line is spoken | when his own shout comes back into his face; when the chord is broken; once more | | as he is torn apart |
| Physician (`physician_`) | as he strikes the bed | as he goes down on all fours | when the lens cracks; when the needle is struck; once more | when his first needle is in you | as he falls into his own bed |
| Prince (`prince_`) | all six of him strike as one | the first great lunge ("Ha!") | when his guard is broken; when the mask goes back; once more | light, as he steps away unhurt | the laugh that breaks as the mask cracks |
| Queen of glass (`gqueen_`) | the thrown daylight, as it leaves the glass | the great move along the frozen squares | when she is found in the ring of mirrors; when a pane is struck back; once more | | as the lines run through her and her glass |
| King (`gking_`) | as the hall kneels | his heaviest blow | when his knights fall; twice more | | as the crown falls |
| Warped Wordsmith (`wsboss_`) | his entrance, in place of `boss_roar` | as a meld is struck into the ground, twice in a fight | when his meld goes off in his own hands; when he is thrown from the saddle; once more | as his shade stands up | `wsboss_death_1` where he has no last line; behind the line "death" the shorter `wsboss_death_2`, 0.8 s later, as he falls in on himself |
| | `wsboss_roar_3`: he comes down on his feet and the second part begins | | | | |

## How they are wired

`monster.gd`, `BOSS_VOICE`: `"fleshmancer": "fleshmancer"` and so on brings `<name>_roar`, `_hurt`, `_death` in by the old way (monsters.gd plays the roar as the fight begins, monster.gd the hurt at most every 2.5 s and the death). That is too often: give the seven a count (three hurts) and leave out the roar at the fight's beginning where the fight itself has its great moment. The entrances ask `Monster.BOSS_VOICE.has(m.kind)`; with an entry the scene's own cry is his, not the stock one.

Lengths in seconds: Fleshmancer 2.1, 1.2, hurts 0.8 to 1.1, death 4.9. Cantor 2.6, 1.6, 1.2 to 1.3, 5.1. Physician 1.5, 1.2, 0.9 to 1.0, laugh 1.8, death 4.1. Prince 1.2, 0.7, 0.8 to 1.0, laugh 1.2, death 3.2. Queen 1.4, 0.7, 0.7 to 0.9, 3.1. King 2.0, 1.2, 0.9 to 1.4, 3.8. Warped Wordsmith 2.3, 1.0, 1.9 (roar_3), 1.1 to 1.3, laugh 1.7, deaths 4.4 and 2.8.

Laid into the finished films of the first four and the Warped Wordsmith and measured there (centres 490 to 920 Hz, -17 dB); nobody has listened to them yet.
