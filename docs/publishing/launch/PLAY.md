# The Google Play listing

Checked against `release/14-dec` (5dc6bbb6), and again against main 212f31cd (the update of 15 Dec 2026). Counts are characters, counted by script. Where the choice is taste, two are
given, our pick first. What hangs on a decision of his still open: README.md.

## 1. Today's listing (`docs/publishing/CLOSED_TEST.md` I.9), checked against the game now

What is no longer true, or no longer the whole story:

- **"Fight down through crypts, quarries, canyons and fens"**: the way down is now twenty floors in four parts, The Prison
  (1-5), Down the Mountain (6-10), The City of Vellum (11-15) and The High City (16-20). The listing names none of them, and
  the city floors are not crypts or fens.
- **"longer, wider, burning, poisoned, chained"**: no word of power is called Chaining in `words.gd`; Burning, Frozen,
  Poisoned, Swift and Twin are.
- **".99 each"**: true in the game (`shop.gd` PRICE), but Google Play shows each country its own price; the listing is
  safer without one.
- **"Money never buys power"**: not true, and out for good (his rule changed, 14 Dec 2026). Each bought hero brings a word
  of their own and the melds made from it (the Warlock Hexing, the Tinkerer Smoking, the Brawler Finisher); the new text
  says so plainly.
- **"what he leaves behind"**: the heroes are not all men; the new text says "they".
- Still true: tap, hold and swipe, three moves a hero; a boss on every floor; endless mode past the last floor; Normal and
  Hardcore; three heroes free and three bought, kept for good; no paid loot boxes, no timers, no energy.

## 2. The new listing

| Field | Limit | Text | Count |
| --- | --- | --- | --- |
| App name | 30 | `Wordsmith: Words of Power` (his pick, 14 Dec 2026) | 25 |
| Short description (our pick) | 80 | `Forge words of power and fight down twenty levels, then deeper still.` | 69 |
| Short description, second | 80 | `An action RPG built on wordsmithing: find, forge and set words of power.` | 72 |

**Full description** (4000), the same as the App Store's with the shop on. Its first line, two to choose from, our pick
first:

- A (our pick), 71: `Find words of power, forge them, and set them into your hero's attacks.`
- B, 82: `An action RPG built around wordsmithing: words of power you find, forge and wield.`

With A: 926 characters. With B: 937. Both within 4000.

```
Find words of power, forge them, and set them into your hero's attacks.

Tap, hold and swipe: every hero in this action RPG has three moves of their own, and every word you set changes how they behave: burning, frozen, poisoned, swift, twinned.

Fight down twenty levels, from the prison and down the mountain to the City of Vellum and the High City. Every level ends in a boss with moves to learn and dodge. Past the last level, endless mode goes on as deep as you dare.

Play Normal, where a fallen hero wakes to try again, or Hardcore, where a fallen hero is gone for good, and what they leave behind helps the next.

The Warrior, the Ranger and the Mage are free. Three more heroes can be bought and kept, each with a word of their own and the melds made from it: the Warlock with Hexing, the Tinkerer with Smoking, the Brawler with Finisher. Nothing else is for sale: no gear, no levels, no loot boxes, no timers, no ads.
```

**Contact details (Store settings):** email `hannarmanorgames@gmail.com`. Privacy policy: the public page made from `PRIVACY.md` (its
web address is still a blank: README.md).

## 3. Content rating (IARC questionnaire, Play Console)

Category: **Game**. The wording on the page may differ; answer by the meaning.

| Question | Answer | Why, from the game |
| --- | --- | --- |
| Violence | **Yes** | The hero fights monsters with swords, bows, magic and fists. |
| What kind | **Fantasy violence** against fantasy creatures and some fantasy humans (cultists, brutes) | A fantasy world, seen from above, drawn small. |
| Realistic or graphic violence | **No** | |
| Blood | **Yes, a little** | The word Leeching throws a few small red drops off a blow (`fx.gd`, L.BLOOD). Skeletons and spirits do not bleed (the art rulebook). No gore, nothing cut off. |
| Fear or horror | **Yes, mild** | Skeletons, the undead, demons and monsters in dark crypts. |
| Sexual content or nudity | **No** | |
| Bad language | **No** | "Hellfire" and "Damning" are names of spells, not oaths. |
| Drugs, alcohol or tobacco | **No** | The healing flasks are potions ("Drink up.", "Bottoms up."). |
| Crude humour | **No** | |
| Simulated gambling | **No** | In town a stranger sells a surprise item for gold found in the game; no real money, no casino games. |
| Can users talk to or meet each other | **No** | No chat, no online play. |
| Shares the user's location | **No** | |
| Digital purchases | **Yes** | Three heroes, each with a word of their own, through Google Play. |
| Random items bought with real money (loot boxes) | **No** | You always see the hero you buy. |
| Unrestricted internet access | **No** | No browser in the game. |

## 4. Data safety (Play Console)

| Question | Answer | Why, from the game |
| --- | --- | --- |
| Does your app collect or share any of the required user data types? | **No** | The game sends nothing to us. It writes only its save, its settings and the heroes owned, on the phone. No script makes a web request or opens a socket; no ad, analytics or crash kit is in a store build. |
| (if asked) Is all data encrypted in transit? | not asked once the first answer is No | |
| (if asked) Can users ask for their data to be deleted? | not asked once the first answer is No | Uninstalling deletes it all. |
| Advertising ID: does your app use it? | **No** | No ad kit in a store build. If Play Console says the bundle declares it, the AdMob build went up by mistake. |

Google Play takes the payment for a hero; that is Google's own handling, not the game's collecting. It changes if the ad
revive goes on: AdMob collects the advertising ID, coarse location and usage data, and the first answer becomes Yes.

## The Android permissions, from the built app

Known, not guessed. The Android builds' own logs print the permission names in the built bundle's manifest: 14 Dec 2026, and
build #19 of main 212f31cd on 15 Dec 2026 (version 1.0.19). The app's permissions are android.permission.VIBRATE (the log also
says "VIBRATE: declared"; `export_presets.cfg` `permissions/vibrate=true`), android.permission.INTERNET,
android.permission.ACCESS_NETWORK_STATE and com.android.vending.BILLING. The last three come from the Google Play Billing
library, for buying a hero and checking which heroes are owned. The phone grants all four without asking. The manifest also
names three that the app does not ask for: android.permission.BIND_JOB_SERVICE, android.permission.DUMP and
com.wordsmithgame.wordsmith.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION.

The Data safety answers above still follow. INTERNET and the network state are used only by Google Play's purchase library, to
talk to Google Play; the game itself makes no web request (no script opens one) and sends nothing to us. So "Does your app
collect or share any of the required user data types?" stays **No**.
