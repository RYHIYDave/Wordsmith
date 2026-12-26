# THE JOINING OF SATURDAY, 26 DECEMBER

Everything that has the owner's yes since the last joining comes together in one build, on the hidden test page, off for everybody until that page turns it on. It is to go out Saturday evening at 17:00 Eastern, if it is ready and the owner says yes. Branch feat/join-26-dec, from c2b706119286ba81140004dd3c6a5adcfdafb7c0 (the last joining, READY 2).

Read first on branch claude/happy-shannon-jfjx0w: docs/audit/2026-12-23/HELPERS.md (the parts on joining, switches, picture memory, ink.gd). On c2b706119: its commit message, docs/audit/2026-12-26/great-join/NUMBERS.md and HEAVY.md, anew.gd (FIGHTS, NEW_FIGHTS, DONE), who_comes.gd, the test page's own file, tools/held_files.py.

## What is live
`main` = 99c8508aeace04aabd664e87ea5400d2c3856b4f. It is the last joining's tree (b83337f01) and three files more: act1/stag.gd, headsman_fight.gd, yard_anew.gd. FIRST take those three over from main.

## The pieces, in this order
Merge each branch at the commit named (plain merges are right here; this branch itself is never merged into main). After each: import, its own check, one look at its fight or its picture at the phone's size, commit.

| | what | commit | mind |
|---|---|---|---|
| 1 | The Prince (17) | 9cf0a15aeecdab066fb9f1b5a3f461de2c182e7f | |
| 2 | The Queen of glass (18) | 8e0976ebf9ac8c50894cdc45f26b084f6a01624e | SHE HAS NO LINE AT ALL, the owner's word: her old spoken line goes out of doors.gd, of the voices' list, of her entrance; nothing written over it either |
| 3 | The Physician (14) | art/physician-page: "NOBODY STUCK: DONE" once it is there (till then 7a1dfbcfe4352a257a965afb64e5fc01c67415f5) | also his live entrance on the new floor 14 |
| 4 | The Rat King (12) | 809d3c7d5d2460ebde23336d7988710b206dae06 | older base (28aa0add6): the hands of TRUE_HAND, who_comes.gd |
| 5 | The Drowned Eye (10) | 16457636a9342729113245bd72f97ba483ed283e | older base; floor 10's stone is changed: src/art/fen_anew.ts, tools/solid_places.ts, floor10v3*.solid: take the source and bake, never merge a .solid; solid_place.gd, fen_anew.gd; one tile at about (8.2, 10.0) cannot be walked: mend it; bed.bin and surge.bin are used by nobody: leave them out |
| 6 | The Warped Wordsmith (the last hall, 25) | 2b9fa7840efdf98a1e280f5b9b915a019fac457d | older base (23dd2b03c); his old lines stay in the lists as long as today's fight speaks them |
| 7 | The Crier (11) | art/clean-films-2: "CRIER: DONE" once it is there (till then fd0768913017e8f6e42c91cb79ca2fcbef12b8a3) | the branch also carries earlier states of the pair and the Cantor: those two are NOT finished, they stay as they are today |
| 8 | The Troll Chieftain in his jungle | art/chieftain-page: "CHIEFTAIN: DONE" once it is there (till then ff39e168bc37c1e1f4f171404b4748d1a9b60654) | a level of its own later; on the test page he stands in "FIGHT A BOSS" |
| 9 | The signs of the finished bosses, up close and from far | art/ranged-runs 9f6a75d211c078f28bdf179775c080237ab06e1c, art/ranged-runs-b 3c93ddc8276115b6c9a35d33188dc3638a8ee799 | no red shapes in the new fights; on with the new fights |
| 10 | The title screen | d38e6f199c90f0b83b69ea44a9fb50102e941ef6 | a row of its own: "The new title screen" |
| 11 | The heroes: the Cannoneer walks while he loads | 5c0771eee42cd4d1ad578c33f2b7e251e9b5c629 | |
| | the Tinkerer's dragons | 58fc404f0ed334d0a25ec6fd5ade075e602b861c | |
| | the Assassin's chain | 24206f4fc6dd18cf009a429390f791a42e5143bb | |
| 12 | The portal | art/portal: "THE PORTAL: ONLY THE HERO" once it is there (till then d775f77df697284000ab3c30864e136b7ba32058) | in, its switch off, NO row: it comes with the new way to play |
| 13 | The new way to play through the portal | feat/portal-run, only when I write to you that it may come in | |

NOT in: the Cantor, the pair, the Mist Wolf, the Censor, the Fleshmancer: they are being made, today's fights stay for them.
DONE (anew.gd) grows by: prince, gqueen, physician, ratking, eye, wsboss, crier, chieftain in the jungle. That makes nineteen of twenty-four.

## Two small faults in the last joining, to mend on the way
- FLOOR 6 (the quarry): blocks and beams that stand in the hall a quarter visible, like ghosts: quarry_anew.gd beam_at and HALL. What hides nobody is drawn whole; what hides the hero lets him through as everywhere else.
- FLOOR 13: flat grey blocks at about (25, 91).

## THE WEIGHT. The first thing to know, not the last
Google's file weighs 1,492 MB today, and we believe it may not pass 1,500. The nine new fights bring their own pictures. So BEFORE you merge: a table of what weighs what in today's packed copy (by folder and by kind: old bosses, new bosses, old floors, new floors, heroes old and new, attacks, music, voices), and after each piece the new sum. Find what can go without anybody seeing it: pictures stored twice, lists that no code asks for, sheets larger than they are shown, an old thing whose new one is on for everybody, empty edges, a better squeeze of the .bin files (measure how long a phone would need to open them: nothing may load slower). What cannot be saved that way you write down as a choice with its megabytes, and I ask the owner. The build must not grow.

## What must hold at the end
- With everything off the game is today's, dot for dot: floors 3, 6, 10, 12, 14, 17, 18 looked at, one fight each.
- With everything on: each new boss in his hall, from his entrance to his end, once with the Warrior, once with the Ranger: he comes, he can be beaten, he falls, the hero goes on. No script error, no missing picture (grey), no foe stuck, nobody walled in.
- The most picture memory on each floor, the longest frame, both beside the last joining's numbers.
- Nothing of the owner's saved heroes is touched (user://test/).
- `tsc` no worse than before; only the tests of what you touched.

## Reports (first lines exactly so)
- "JOIN 26 DEC: WHAT WEIGHS WHAT", as soon as you know it.
- "JOIN 26 DEC: THE FIGHTS ARE IN", when 1 to 9 are in.
- "JOIN 26 DEC: READY", with THE TREE TO RELEASE: one commit whose parent is main 99c8508ae, without docs, without films, all new rows off (exactly as b83337f01 was made from c2b706119), its size for Windows and for Google, and in ten lines for me what the owner will find on the page, row by row, in his language. Aim: by 13:00 Eastern on Saturday (18:00 UTC). What is not ready by then stays out rather than holding up the rest.
Do not wait for answers from me: go on. Commit and push every hour, first line in small letters. No words of the owner in code. No helpers of your own.
