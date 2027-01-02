# The heroes wake, the six words come in (lane: code)

Base: join/new-heroes bd8a0a97d1a23aa495cbf29a5bdb400dbb816010. There all ten new heroes stand asleep beside the live Brawler (the list `IN` in
godot/scripts/first/first.gd holds who is drawn new). Your branch: join/heroes-and-words. Read first the last commit messages of join/new-heroes and
tools/first/*.sh. Do not repeat what its maker proved: every hero alone awake and packed, asleep like main in every dot.

## Part 1: THE QUIET UPDATE (first, quick)

An update that changes no look: the Brawler's lighter loading, the bag that shows a weapon at once, every shared mend, the ten asleep. For a release the
pictures of the sleeping ten are LEFT OUT (of godot/assets/first only `brawler` goes to main). Prove this on a copy of the tree with those folders deleted:
1. Import, no script error, no missing file. Finger test. One packed try (tools/first/packed.sh): start, hero choice, town, one floor, the bag and the
   attacks page, with the Brawler and three other heroes of today: 0 missing.
2. Nothing of the sleeping ten shows: no new icon (godot/assets/hud/six.png was changed for the Gladiator's Showstopper: his old icon must show while he
   sleeps), no new talent name or text (Encore, Unmoved), no new number. Compare the talents' and attacks' texts of all twelve with main a6e50d441: 0 different.
   Whatever does show is tied to `First.on(<hero>)`.
3. `python3 tools/pack_pictures.py --names` 0 wrong, `python3 tools/say_what_happens.py` 0 fail, `--only=noit --part=says` 0 fail.
4. Push. Message 1: TO RELEASE, with the sha, and the exact list of folders to leave out.

## Part 2: THE SIX WORDS AND THEIR 210 MELDS, behind their switch

Merge feat/hero-melds 08ba562da53f62fb0dfce0e6b7aeb3c8837726a1 (docs/audit/2026-12-27/hero_words/NEXT_210.md on that branch tells how it is built). It
stays off (--herowords=1 wakes it): the owner has not seen its pictures. Then mend:
1. NAMES: the meld CURTAIN CALL and the Gladiator's renamed talent share a name. The talent keeps its old name Encore, as today, unless a move in the game
   is called Encore. No two things of the game share a name: search the 210 against every attack, talent, unique and unique's line.
2. REAPING in front (“reduce all cooldowns”): hero.gd `cool_by` shortens only the Warrior's two waits (`_whirl_cd`, `_lunge_cd`). Every hero whose waits
   stand in his kit (`K.cd`) gets nothing. Play it first to be sure, then mend it in `cool_by` itself, for all twelve, so that every word and meld that calls it
   works. This mend is live, not behind the switch. A check that asks it of all twelve.
3. One floor played with a meld in front and another behind on the same attack, with two heroes. Nothing hangs, nothing errs.
4. What the switch adds to memory and to the start, in numbers.
Push. Message 2: WORDS JOINED, with the sha.

## Then: wait

When the owner says yes to a hero, I name him to you: his name into `IN`, then tools/old_files.py, tools/waiting_files.py, tools/first/head.py <hero>;
`--only=firstcheck`, the packed try for him alone, `--names`; push; TO RELEASE with the sha and the folders still to leave out.

## How

Alone, no helpers, lean: no whole suite, no films. Push only to your own branch, no pull request. Commit messages in plain words with numbers, no model
names, nothing about the owner's person, his usage or his plans for prices. Near 300k tokens of context: push, say so, stop.
