# The App Store listing (App Store Connect)

Checked against `release/14-dec` (5dc6bbb6), and again against main 212f31cd (the update of 15 Dec 2026). Counts are characters, spaces and punctuation included, counted by script.
Where the choice is taste, two are given, our pick first. What hangs on a decision of his still open: README.md.

**Support email:** `hannarmanorgames@gmail.com`. **Support URL:** the public page made from `SUPPORT.md` (its web address is still a blank: README.md). **Privacy Policy URL:** the public page made from `PRIVACY.md` (the same).

## The limited fields

| Field | Limit | Text | Count |
| --- | --- | --- | --- |
| Name | 30 | `Wordsmith: Words of Power` (his pick, 14 Dec 2026) | 25 |
| Subtitle (our pick) | 30 | `Forge words. Fight down deep.` | 29 |
| Subtitle, second | 30 | `An action RPG of words` | 22 |
| Promotional text | 170 | `Six heroes, twenty levels and an endless deep below them. Find words of power, forge them, and set them into every tap, hold and swipe.` | 135 |
| Keywords | 100 | `action,rpg,dungeon,crawler,hero,loot,runes,spells,fantasy,boss,hardcore,offline,sword,bow,magic` | 95 |
| What's New | 4000 | `The first release. Thank you for playing!` | 41 |
| Primary category | | **Games**, then **Role Playing** | |
| Secondary category | | **Games**, then **Action** | |

The keywords leave out words already in the name and subtitle (Apple counts those anyway). "offline" is true: the game plays
without a connection; only buying goes online.

## Description (4000; aimed short)

The first line, two to choose from, our pick first:

- A (our pick), 71: `Find words of power, forge them, and set them into your hero's attacks.`
- B, 82: `An action RPG built around wordsmithing: words of power you find, forge and wield.`

The rest is the same under either. Its last paragraph depends on whether the iPhone shop is on when the listing goes up
(`shop.gd` IOS_SHOP is **off** in `release/14-dec` and in main 212f31cd: on the iPhone every hero is free and nothing is sold).

With A and the shop on: 926 characters. With A and the shop off: 767. (With B: 937 and 778.) All within 4000.

```
Find words of power, forge them, and set them into your hero's attacks.

Tap, hold and swipe: every hero in this action RPG has three moves of their own, and every word you set changes how they behave: burning, frozen, poisoned, swift, twinned.

Fight down twenty levels, from the prison and down the mountain to the City of Vellum and the High City. Every level ends in a boss with moves to learn and dodge. Past the last level, endless mode goes on as deep as you dare.

Play Normal, where a fallen hero wakes to try again, or Hardcore, where a fallen hero is gone for good, and what they leave behind helps the next.

The Warrior, the Ranger and the Mage are free. Three more heroes can be bought and kept, each with a word of their own and the melds made from it: the Warlock with Hexing, the Tinkerer with Smoking, the Brawler with Finisher. Nothing else is for sale: no gear, no levels, no loot boxes, no timers, no ads.
```

The last paragraph while the iPhone shop is off (146):

```
All six heroes are free: the Warrior, the Ranger, the Mage, the Warlock, the Tinkerer and the Brawler. No purchases, no timers, no energy, no ads.
```

## Age rating (App Store Connect, App Information, Age Rating)

Apple's questions, one by one. The wording on the page may differ a little; answer by the meaning.

| Question | Answer | Why, from the game |
| --- | --- | --- |
| Parental controls (in-app controls) | **No** | The game has none. |
| Age assurance | **No** | The game asks no one's age. |
| Unrestricted web access | **No** | No browser, no links out; no script opens a web page. |
| User-generated content | **No** | Nothing a player makes is shown to anyone else. |
| Messaging and chat | **No** | No chat, no online play. |
| Advertising | **No** | No ads in a store build (`ad_revive.gd` AD_REVIVE off; AdMob only in a hand-started `admob` build). |
| Profanity or crude humour | **None** | No swearing. "Hellfire" and "Damning" are names of spells and words of power, not oaths. |
| Horror or fear themes | **Infrequent / mild** | Skeletons, the undead, demons and monsters in dark crypts, drawn small and seen from above. |
| Alcohol, tobacco or drug use or references | **None** | The heroes drink healing flasks ("Drink up.", "Bottoms up."); they are potions, not drink. |
| Mature or suggestive themes | **None** | |
| Medical or treatment information | **None** | |
| Health or wellness topics | **No** | |
| Sexual content or nudity | **None** | |
| Graphic sexual content and nudity | **None** | |
| Cartoon or fantasy violence | **Frequent** | Fighting monsters with swords, bows, magic and fists is the whole game. |
| Realistic violence | **None** | Fantasy creatures, small and seen from above. |
| Prolonged graphic or sadistic realistic violence | **None** | |
| Guns or other weapons | **Infrequent** (if asked) | Swords, bows and staves in a fantasy world; no guns. |
| Simulated gambling | **None** | In town a stranger sells a surprise item for gold found in the game; no real money, no casino games. |
| Contests | **None** | |
| Gambling (real money) | **No** | |
| Loot boxes (if asked) | **No** | Nothing random is sold for real money: a bought hero is the hero you see. |

Apple works out the rating from the answers; with these it should come out at 9+ or 13+.

## App Privacy (App Store Connect, App Privacy)

**Do you or your third-party partners collect data from this app?** **No, we do not collect data from this app.**
The label then reads **Data Not Collected**. Why it holds, from the code of `release/14-dec` and main 212f31cd:

- the game writes only three files, all in its own storage on the phone: the save, the settings and the heroes owned;
- no script makes a web request, opens a socket or opens a web page;
- no ad, analytics, crash-report or sign-in kit is in a normal store build;
- buying goes through Apple's own StoreKit (the shop is off today); the one way to reach us is an email the player writes; Apple's handling of a purchase is not the app's
  collecting (Apple's own rule for the label).

It changes only if the ad revive goes on (an `admob` build): then AdMob's data (identifiers, coarse location, usage data
for advertising) must be declared, and the tracking question answered.

## Export compliance

**Does your app use encryption?** **No** (or, on the newer form: **None of the algorithms mentioned above**). The game
itself uses no encryption: no script uses Godot's Crypto, AESContext or HashingContext, and it makes no web requests of its
own; the App Store purchase is Apple's own. The iOS build already says so in its Info.plist
(`ITSAppUsesNonExemptEncryption` = false, `.github/workflows/ios.yml` line 135), so App Store Connect should not ask at
each upload.
