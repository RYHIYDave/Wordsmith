# THE NEW FIGHTS IN ONE BUILD

The owner wants to fight all the new bosses on his phone on SATURDAY 26 DECEMBER, evening. You bring every new fight into one branch, with its sounds; another helper does the same with the floors (feat/places-join), a third with the heroes; then the three become one build on Friday's release with a page of switches for him. Be done by Friday 16:00 UTC with what is final by then.

START: feat/bosses-join ba51846582da8acd8202f4740127ae178782d1f7 (the bosses of floors 8 to 19 painted anew in one build). Branch feat/fights-join. HELPERS.md first (my branch, docs/audit/2026-12-23/), above all 14, 16 and 18 to 21.

## Ready to merge now, in this order (plain `git merge --no-ff`: films may stay in this branch's history, it is never merged whole into main)
| who | commit | switch |
|---|---|---|
| left and right, every blow on the side it is drawn on | 73f72c3ef9ccb56950475453eb49dc9cd0cccbd8 (built on 72fd99b79, an older main; `git merge` finds it) | TRUE_HAND |
| the Stoker | e2b84b4be5b28a479f408c658b743911337a7322 | STOKER_ANEW |
| the Hollow Stag | a7e6416f7dae9de72375c6158651f718d51efc96 | STAG_ANEW |
| the Carrion Queen | 5384ac154fbd985f6d928e186ff1cf292cd6864a | QUEEN_ANEW |
| the Moth | e8b9d77056d82c7923c33ad1fa1d4691cf9ebdb1 | MOTH_ANEW |
| the Turnkey | e94baa2281c4c9c267a0c3d6bfc23928f3e6bd51 | TURNKEY_ANEW |
| the pair | 258b4ef7194a3bf749938df1bebbd265bea94215 | PAIR_ANEW |
| the Censor | 3508804d10fa3e405d0b0573a536e07426feed7e | CENSOR_ANEW |
| the Prince | 98cbc633f5ba3a66a2fae233cc977a569fae2b8e | PRINCE_FIGHT |
| the Warden | 205a5dd13db4b560c402b3b6400b4a315603d613 (built on the prison's line) | WARDEN_ANEW |
| the bone monster | c68c906c8f9201993b654f55506fec92437702b9, a last mend may follow | AMALGAM_GIANT |
| the King | already in your start: check it is 984110bda's | GKING_ANEW |
Then, as I send you their commits: Headsman, Cantor, Chieftain, Fleshmancer, Crier, Physician, Mist Wolf, Chained One, Queen of glass, Princess, the Warped Wordsmith, the Drowned Eye, and each one's sounds.

## Where they meet
monster.gd, monsters.gd, hide_clip.gd, perils.gd, fx_words7.gd, fx_figures.gd, main.gd (`--only=` blocks and switches), hero.gd (`look_want`, `look_up`: Moth, wolf, Chieftain, Headsman have them word for word the same: ONE of each), touch.gd, hud.gd (the Censor's struck word and the Turnkey's padlock on the hero's buttons: one check for both), act1.gd and monster.gd ask a figure for a voice of its own, anew.gd's rows, shadows.gd (`own_ring`, `near_only`), sfx_log.gd (one), src/art/anew_solid.ts (one, with `below` and `dotsOwn`), loot.gd (drops wait until she is gone), the export lists (`*.bin`, `*.list`, `*.solid`). KEEP BOTH everywhere; read each branch's last reports for "changed outside its own files" and for traps before merging it. TRUE_HAND: one known conflict, act3/gking.gd line 232: keep `1 if Anew.GKING_ANEW else hand_of(true, m.face, m.art)`.
A picture handed to a sprite goes through ink.gd (Friday's build holds pictures at one byte a dot): write new code so (`--inkwatch=1` names what is grey; it is in Friday's release d1e193b288e0d11ffa263c152729aa1288c41acf, not here).

## What it must be in the end
1. ONE switch NEW_FIGHTS (`--newfights=1`, or a list of names), off, that turns each fight's own switches on together; each still alone.
2. With it off: a picture of every boss and his blows compared with the start's: the same.
3. With it on, for each: his entrance, his whole fight once to its end with two heroes, death and retry, LEFT AND RIGHT, no script error, memory held in the fight, falls of one middling run against his own report's table (nothing much harder or easier than he was alone).
4. A table fight | commit | sounds in or missing (names) | memory | what is still old in what is his.
5. A film of 100 s for me, 6 s a boss, under 12 MB.
Reports: "FIGHTS: THE FIRST ELEVEN" and then "FIGHTS: ROUND TWO", "ROUND THREE" as more come. End your turn after each report; the next commits come as a message.
Work alone, no helper agents, push only to your branch, no paid generation, a commit after every boss.
