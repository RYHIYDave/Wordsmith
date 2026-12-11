# Wordsmith: the publishing and money plan

Written 11 Dec 2026, on the branch `plan/publishing`. Nothing in the game was changed for it.

His words, 10 Dec 2026: “Okay.  Once we get the looks down, we need to look at publishing.  I need to start monetizing this to
see how much I can continue to put into this game.”
His picks: how it makes money, "Free with ads and purchases"; when, "Plan now, launch after looks (Recommended)".
So: the plan is written now. Nothing goes public until the six new heroes' looks are done and he says yes.

## 1. In one line

Free to download; heroes, skins and a "no ads" pass for sale; ads only when the player chooses to watch one for a small
reward; Android first, iPhone right after; and start Google's 14-day closed test now, so that launch day is not held up by it.

## 2. What we sell

**The principle: money never makes a hero stronger.** His gameplay rulebook already says so (rule 5, "Fair to everyone":
"money never buys power, a random draw, or a way past waiting"). The plan keeps it: we sell choice and looks, never power.
No loot boxes, no energy timers. (Question 1 asks him to confirm it holds for ads too.)

| What | Price | Notes |
| --- | --- | --- |
| The Warlock, the Tinkerer, the Brawler | $0.99 each (as now) | Bought once, kept on every save. Live in the Android build today. |
| The six new heroes (Necromancer, Assassin, Cannoneer, Gladiator, Templar, Spellslinger) | $1.99 each suggested | Each is a new way to play, built new. Question 2. |
| Every hero at once | set when the six are done | A bundle, cheaper than buying one by one. |
| Skins (a new outfit over a hero's same bones) | $0.99 each suggested | The art rulebook builds every hero for skins (Heroes rule 4); whether to sell them is still open there. Question 5. |
| "No ads" pass | $2.99 suggested, once | Question 4. |
| More stash and Lexicon space | later | Already in his rulebook's shop. Never needed to play well. |

The Warrior, the Ranger and the Mage stay free, so the whole game can be played without paying.

## 3. Ads

**Recommended: rewarded ads only** (the player taps "watch an ad" to get something). **No forced ads** (no video that pops up
on its own between floors).

Why:
- Players say they prefer it. Surveys by ad companies (so not neutral) found most mobile players prefer ads they choose: in a
  2019 Tapjoy survey of US players, 76% preferred opt-in rewarded ads to 24% for forced ones.
- It fits his game: a floor is a 10 to 15 minute sitting. A forced ad breaks it; a chosen one does not.

**Where a rewarded ad fits fairly** (from his gameplay rulebook):
- **After a Normal-mode death:** today the hero wakes in town and loses "what was found in that dungeon, and a quarter of the
  gold carried in". One ad: keep them. Once per floor. (Recommended, question 3.)
- **Double the gold from a boss**, once per floor.
- **Never in Hardcore or endless mode.** There a death loses the hero by his own rule; an ad that undoes it would empty the
  stakes he chose.
- **Never words, gear, levels or talent points.** Those are power.

**The "no ads" pass:** since no ad is ever forced, "no ads" means: the player gets the same rewards without watching. It is
small and fair if the rewards stay small. Apple and Google both require it to be sold through their own shops.

**The ad company:** Google AdMob, the usual choice. A Godot 4 plugin exists that works with our Godot: Poing Studios'
"godot-admob-plugin", v5.1.0 (13 Sep 2026), tested through Godot 4.7.2, for Android and iPhone, with rewarded ads and Google's
consent message.

**Consent (Europe, UK, Switzerland):** Google requires a consent message (a pop-up asking the player's permission) from a
Google-approved tool before showing personalised ads there. Google's own tool (UMP, its "User Messaging Platform") is set up in
the AdMob website, and the plugin shows it.

**On iPhone:** if the ads track players across apps, Apple requires its own "Allow tracking?" question (App Tracking
Transparency). Players can say no; the game still works.

**Children:** if a store's "target audience" includes children, both stores add strict rules for ads. Recommended: set the
target audience to 13 and over (the game is a monster-fighting RPG).

Any of this changes his gameplay rulebook (it says nothing of ads yet), so it goes in only with his yes, and pictures first for
the "watch an ad" buttons.

## 4. What's left before a public launch

**Claude** = code and builds. **Him** = store forms, his accounts, uploading, money and tax.

### Android (Google Play) first

1. **Him:** answer the five questions below.
2. **Him:** find at least 12 testers ("Friends have them", 25 Nov). Google requires a new personal account (made after 13 Nov
   2023) to run a closed test with **at least 12 testers, opted in for 14 days in a row**, before it may apply to go public.
   This is not public, so it can start now, with the game as it is, and the 14 days run while the looks are finished.
3. **Him:** in Play Console, the closed test: add the testers' emails, upload the bundle (.aab) the Android build makes.
4. **Him:** Play Console's money side: the payments profile (where Google pays him), and tax details.
5. **Him:** make the products in Play Console, if not done: `hero_warlock`, `hero_tinkerer`, `hero_brawler` ($0.99, one-time,
   the names the game already asks for); later the six new heroes, the bundle, skins, and `no_ads`.
6. **Claude:** add AdMob (the plugin above): rewarded ads, the consent message, Google's test ads only until launch, behind a
   switch that stays off until his yes. Add the "no ads" pass to the shop.
7. **Him:** make a free AdMob account, add the app, and make the ad units and the consent message (Claude writes each click
   out). AdMob's own payment and tax details (it pays monthly once at least $100 is owed).
8. **Claude:** write the privacy policy (what the game and AdMob collect) and put it on the game's web address; draft every
   answer for Play Console's forms.
9. **Him:** fill Play Console's "App content" forms with Claude's drafts: the privacy policy link, "contains ads: yes", the
   Data safety form (what is collected, AdMob's data included), the content rating questionnaire, target audience (13 and
   over). Store listing: Claude makes the text and the pictures, he approves and pastes them in.
10. **Claude:** each fix testers find, a new bundle; he uploads it.
11. **Him:** after the 14 days, apply for production access in Play Console (Google asks a few questions about the test).
12. **Him:** once the looks are done and he says yes, release to production. Google reviews it, then it is public.

### iPhone (App Store) next

1. **Claude:** a shop for iPhone. Today there is none: the iPhone build has no StoreKit (Apple's purchase system), so every
   hero is open there for free. Apple requires its own purchase system for unlocking heroes, skins or "no ads". With a
   "Restore purchases" button, as Apple asks. Several Godot plugins exist for it; Claude picks one that works with Godot
   4.7.2 and tests it on TestFlight.
2. **Claude:** AdMob on iPhone too, with Apple's tracking question and the consent message.
3. **Him:** in App Store Connect: accept the Paid Apps agreement, banking and tax details, and **enrol in the Small Business
   Program** (it is not automatic; it lowers Apple's cut, section 5).
4. **Him:** make the same products in App Store Connect; fill the App Privacy details (Claude drafts; AdMob's data must be
   listed too), the age rating questionnaire (Claude drafts), the privacy policy link, the store listing (Claude's pictures).
5. **Claude:** a build to TestFlight; **him:** buy a hero with Apple's test money and check it unlocks.
6. **Him:** submit for App Review. Once Apple approves and he says yes, release.

The Windows app stays his own copy for now; selling it (on Steam, say) is a later plan.

## 5. What it costs and what comes back

**Fees:**
- Google Play's sign-up: $25 once, already paid (his account was ready 5 Dec 2026).
- Apple's developer membership: $99 a year (he has it; it renews yearly).
- AdMob: free to join.

**The stores' cut of each sale:**
- **Google Play:** changed 30 June 2026 in the US, UK and Europe: a 10% service fee on a developer's first $1 million a year,
  plus a 5% billing fee when Google takes the payment (as ours does). So about 15% for us. Other countries: not checked.
- **Apple:** 15% in the Small Business Program (under $1 million a year, once enrolled); higher without it.
- So a $0.99 hero brings about $0.84 before his own taxes; a $1.99 hero about $1.69. The price a player sees and the taxes
  differ by country.

**What ads bring:** ad companies' own reports give rewarded videos in the US roughly $8 to $20 per 1,000 views (Playwire's
global range $8 to $18; Playio's US figures about $16 on Android, $20 on iPhone). Far less in many other countries. These
figures disagree several-fold, and they are averages from big games. For illustration only: 1,000 players a day each watching
one ad would be roughly $8 to $20 a day.

**The honest unknowns:**
- How many people will download it. Nothing here can predict that; it is the biggest unknown by far.
- How many players buy anything, or watch ads.
- What his own taxes come to (an accountant's question).
- Claude's own work uses his weekly usage, as now.

The first month or two after launch will give real numbers; that is the answer to "how much I can continue to put into this
game".

## 6. Questions for him (each a pop-up; our pick first)

1. **Money never makes a hero stronger, ads included?** Recommended: "Yes, never power for money or ads". (Others: "Allow
   small boosts".)
2. **Price of each of the six new heroes?** Recommended: "$1.99 each". (Others: "$0.99, like the first three"; "$2.99".)
3. **What does watching an ad give?** Recommended: "Keep your finds and gold after a Normal death, and double a boss's gold,
   once a floor". (Others: "Only the gold"; "A revive on the spot".)
4. **Price of the "no ads" pass?** Recommended: "$2.99". (Others: "$1.99"; "$4.99"; "No such pass".)
5. **Sell skins?** Recommended: "Yes, $0.99 each, from after launch". (Others: "Yes, at launch"; "Not yet".)

## What could not be checked

- Google's help pages (support.google.com) and Google's developer blog could not be opened from here (blocked by this
  session's network). Every Google fact above comes from web-search summaries of those same pages, and from trade press for
  the June 2026 fee change. Check them in Play Console before acting on a number.
- The App Store review rules, the Small Business Program, App Privacy and the fees were read on Apple's own pages.
- The AdMob plugin's version was read on its GitHub releases page. The iPhone purchase plugins were seen only in the Godot
  asset library's listings; none was checked against Godot 4.7.2.
- The ad earnings come only from ad companies' reports. No figure for this genre alone was found.

## Sources

- Google Play, testing requirements for new personal accounts: https://support.google.com/googleplay/android-developer/answer/14151465
- Google Play, service fees: https://support.google.com/googleplay/android-developer/answer/112622
- Google, "Expanded billing choice and lower fees on Google Play" (June 2026): https://android-developers.googleblog.com/2026/06/play-expanded-billing.html
- PocketGamer.biz on the 2026 fee change: https://www.pocketgamer.biz/google-play-expands-billing-options-and-lowers-fees-for-developers/
- gHacks on the 2026 fee change: https://www.ghacks.net/2026/06/25/google-play-billing-choice-program-goes-live-june-30-with-lower-developer-fees-and-third-party-billing/
- Google Play, registration fee: https://support.google.com/googleplay/android-developer/answer/6112435
- Google Play, App content declarations (ads, privacy policy, target audience): https://support.google.com/googleplay/android-developer/answer/9859455
- Google Play, target audience and Families: https://support.google.com/googleplay/android-developer/answer/9867159
- Google Play, Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- Google Play, Advertising ID: https://support.google.com/googleplay/android-developer/answer/6048248
- AdMob, consent requirements in the EEA, UK and Switzerland: https://support.google.com/admob/answer/13554116
- AdMob, payment thresholds: https://support.google.com/admob/answer/2772208
- AdMob plugin for Godot (Poing Studios), releases: https://github.com/poingstudios/godot-admob-plugin/releases
- Godot asset library, iPhone purchase plugins: https://godotengine.org/asset-library/asset/4096 and https://www.godotengine.org/asset-library/asset/5276
- Godot docs, plugins for iOS (InAppStore): https://docs.godotengine.org/de/4.5/tutorials/platform/ios/plugins_for_ios.html
- Apple, App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple, Small Business Program: https://developer.apple.com/app-store/small-business-program/
- Apple, App Privacy details: https://developer.apple.com/app-store/app-privacy-details/
- Apple, age ratings: https://developer.apple.com/help/app-store-connect/reference/age-ratings
- Apple, Developer Program fee: https://developer.apple.com/programs/whats-included/
- Rewarded ad earnings: https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect and https://blog.playio.co/mobile-game-ecpm-benchmarks-2026
- Players and rewarded ads (Tapjoy, 2019): https://www.mediapost.com/publications/article/302685/mobile-gamers-prefer-rewarded-video-ads.html
- Players and ads (YouGov): https://yougov.com/articles/34758-rewarded-ads-are-most-acceptable-format
