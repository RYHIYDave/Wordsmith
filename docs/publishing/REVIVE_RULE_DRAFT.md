# The ad revive: a draft change to his gameplay rulebook

Written 11 Dec 2026 on the branch `build/ad-revive`, with the revive built behind a switch that is off. **This is a draft
only.** His gameplay rulebook (`docs/gameplay/RULEBOOK.md`) is his and changes only with his yes: nothing below is in it
yet. Once he has seen the pictures and says yes, the main chat puts these lines in.

## His answers

| Question | His answer | When |
| --- | --- | --- |
| What watching an ad gives | "A revive on the spot" | 10 Dec 2026 |
| The "no ads" pass | "$2.99 (Recommended)" | 10 Dec 2026 |
| How much life he gets back with | "Full life" | 11 Dec 2026 |
| What happens to the monsters around him | "Pushed back, short shield (Recommended)" | 11 Dec 2026 |
| How often | "Once per floor (Recommended)" | 11 Dec 2026 |
| "On Hardcore (a death is the end of the hero), can the ad revive be used?" | "Yes" | 11 Dec 2026 |

Not asked: endless mode. It stays as the publishing plan had it: **never in endless mode** (the endless levels are
Hardcore for every hero by his pick of 20 Oct 2026, "The hero too"; whether the revive should come there too is his to say).

## What changes, line by line

### In "The loop" (the hero dies on a floor)

Today:

> - On a floor the hero dies → which mode?
>   - Normal: wakes in town; loses the floor’s finds and some gold → town.
>   - Hardcore: the hero is gone; the Lexicon and the stash stay; a new hero starts in town.

Drafted:

> - On a floor the hero dies → once per floor, "Watch an ad to get back up?" (with the no-ads pass: "Get back up?"); its no
>   button says what no does: RESPAWN IN TOWN, or in Hardcore END RUN
>   - Yes, and the ad watched: back up on the spot, full life; the monsters near him pushed back; 2 seconds that nothing
>     can hurt him → the fight goes on.
>   - No, or the ad not watched → which mode?
>     - Normal: wakes in town; loses the floor’s finds and some gold → town.
>     - Hardcore: the hero is gone; the Lexicon and the stash stay; a new hero starts in town.

### In "Heroes, death and the two modes" (after the table)

Drafted, a new point:

> - **The revive on the spot, once per floor** (your answers of 10 and 11 Dec 2026): when the hero dies on a floor, Normal
>   or Hardcore, the game asks "Watch an ad to get back up?". Yes, and the ad watched to its end: the hero gets back up
>   where he fell with full life (“Full life”), the monsters near him are knocked back by a cyan burst and for 2 seconds
>   nothing can hurt him (“Pushed back, short shield (Recommended)”). Once per floor (“Once per floor (Recommended)”):
>   a second death on the same floor goes on as the table says. In Hardcore too (asked "On Hardcore (a death is the end of
>   the hero), can the ad revive be used?": “Yes”). No, or an ad that did not play to its end: the death goes on as the
>   table says. Never in endless mode, never in town. With the no-ads pass, the same revive, with no ad to watch.

### In "The shop, and what money never buys"

Drafted, after "The shop sells three things: …":

> Ads are only ever chosen: the one ad in the game is the revive's, watched only when the player taps WATCH AD; nothing
> ever pops up by itself. The **no-ads pass, $2.99, bought once** (“$2.99 (Recommended)”), gives the same revive with no ad
> to watch, still once per floor. It buys no power: what it gives, every player gets free by watching the ad.

## What was built (switch off)

- `godot/scripts/ad_revive.gd`: the question, its WATCH AD (with the pass, GET UP) button and its no button, which says what
  no does: RESPAWN IN TOWN, or in Hardcore END RUN with "This hero is lost." in red under it (his words, 11 Dec 2026, to the
  pictures: “Have it say respawn in town or end run in hardcore”); the burst, the push, the 2-second
  shield (a cyan ring at his feet that loses its pieces as it runs down). Off until his yes: `AD_REVIVE` (and `--adrevive=1`
  to try it).
- The pass, product `no_ads`, $2.99: in the pause panel, as one row, sold only while the revive is switched on. Restore on
  the iPhone brings it back with the heroes.
- Google's AdMob (Poing Studios' plugin v5.1.0), Google's test ads only, Google's consent message, Apple's tracking question.
  His own steps: `docs/publishing/ADMOB.md`.
