# Wordsmith: the publishing and money plan

Written 11 Dec 2026, on the branch `plan/publishing`, with his answers written in. Nothing in the game was changed for it.
His step-by-step guide to the closed test: `docs/publishing/CLOSED_TEST.md`.

His words, 10 Dec 2026: “Okay.  Once we get the looks down, we need to look at publishing.  I need to start monetizing this to
see how much I can continue to put into this game.”
His picks: how it makes money, "Free with ads and purchases"; when, "Plan now, launch after looks (Recommended)".
So: the plan is written now. Nothing goes public until the six new heroes' looks are done and he says yes.

## 1. In one line

Free to download; every paid hero $2.99 (raised from $0.99 on 11 Dec 2026), skins $0.99 after launch, a $2.99 "no ads" pass; ads only when the player chooses
to watch one, for a revive on the spot; Android first, iPhone right after; and Google's 14-day closed test started now, so
that launch day is not held up by it.

## His answers (10 Dec 2026)

Asked by pop-up, the questions of section 6. The rest of this plan follows them.

| Question | His answer | What it means |
| --- | --- | --- |
| Money never makes a hero stronger, ads included? | "Yes, never power (Recommended)" | No words, gear, levels or talent points for money or ads. No loot boxes, no timers. |
| Price of the heroes | “The price for each needs to be the same.  So make a decision, $.99 or $1.99” | **$0.99 for every paid hero**: the three on sale now and the six new ones alike (decided for him, below). |
| Price of the heroes, raised | “I think what I would like to do is up the price of each character to $2.99 and tack on a word that the class unlocks as well.  Hexing probably for the warlock.” (11 Dec 2026) | **$2.99 for every paid hero**, each with a word its class unlocks (the Warlock: Hexing; the others to be chosen). |
| What watching an ad gives | "A revive on the spot" | The hero gets back up where he fell. Once per floor. In Hardcore too (his answer of 11 Dec, below); never in endless mode. |
| The "no ads" pass | "$2.99 (Recommended)" | Bought once. |
| Skins | "Yes, $0.99, after launch (Recommended)" | Sold from after launch, $0.99 each. |
| The closed test | "Yes, start it now (Recommended)" | Started now, with the game as it is (no ads in it yet): `docs/publishing/CLOSED_TEST.md`. |

**Why $0.99, not $1.99:** it is the price already live for the Warlock, the Tinkerer and the Brawler; it is an impulse-buy price
for a new game nobody knows yet; and the ads bring a second income. A bundle of every hero can still come later.

## 2. What we sell

**The principle: money never makes a hero stronger.** His gameplay rulebook already says so (rule 5, "Fair to everyone":
"money never buys power, a random draw, or a way past waiting"). The plan keeps it: we sell choice and looks, never power.
No loot boxes, no energy timers. His answer: "Yes, never power (Recommended)", ads included.

| What | Price | Notes |
| --- | --- | --- |
| The Warlock, the Tinkerer, the Brawler | $2.99 each (raised 11 Dec 2026; each to come with a word the class unlocks) | Bought once, kept on every save. Live in the Android build today. |
| The six new heroes (Necromancer, Assassin, Cannoneer, Gladiator, Templar, Spellslinger) | $2.99 each | The same price as the first three, at his word: every hero the same. |
| Every hero at once | later, maybe | A bundle, cheaper than buying one by one. |
| Skins (a new outfit over a hero's same bones) | $0.99 each, after launch | His pick. The art rulebook builds every hero for skins (Heroes rule 4); its open line "Skins: whether to sell them, and when" is now answered. |
| "No ads" pass | $2.99, once | His pick. |
| More stash and Lexicon space | later | Already in his rulebook's shop. Never needed to play well. |

The Warrior, the Ranger and the Mage stay free, so the whole game can be played without paying.

## 3. Ads

**Recommended: rewarded ads only** (the player taps "watch an ad" to get something). **No forced ads** (no video that pops up
on its own between floors).

Why:
- Players say they prefer it. Surveys by ad companies (so not neutral) found most mobile players prefer ads they choose: in a
  2019 Tapjoy survey of US players, 76% preferred opt-in rewarded ads to 24% for forced ones.
- It fits his game: a floor is a 10 to 15 minute sitting. A forced ad breaks it; a chosen one does not.

**What an ad gives: a revive on the spot** (his pick, "A revive on the spot"; the rest asked by pop-up on 11 Dec 2026):
- **When the hero dies on a floor:** "Watch an ad to get back up?" Yes, and the ad watched to its end: the hero gets back up
  where he fell, and the fight goes on. No (or the ad closed early, or none to be had): as today, he wakes in town and loses
  "what was found in that dungeon, and a quarter of the gold carried in" (his gameplay rulebook); in Hardcore the hero is lost.
- **Full life** (his answer: "Full life").
- **The monsters near him pushed back, and 2 seconds that nothing can hurt him** (his answer: "Pushed back, short shield
  (Recommended)"): a cyan burst knocks them back; a cyan ring at his feet shows the 2 seconds running down.
- **Once per floor** (his answer: "Once per floor (Recommended)").
- **In Hardcore too.** Asked "On Hardcore (a death is the end of the hero), can the ad revive be used?", his answer: "Yes".
  (This plan first said "never in Hardcore"; his answer replaces it.)
- **Never in endless mode.** Not asked; kept as the plan had it. His to change.
- **Never words, gear, levels or talent points.** Those are power ("Yes, never power (Recommended)").
- Built on 11 Dec 2026 (branch `build/ad-revive`) behind a switch that stays off until he has seen the pictures and said yes.
  The rulebook change is drafted, not made: `docs/publishing/REVIVE_RULE_DRAFT.md`.

**The "no ads" pass, $2.99:** since no ad is ever forced, "no ads" means: the player gets the revive without watching (still
once per floor, in Hardcore too, never in endless). Apple and Google both require it to be sold through their own shops: the
product `no_ads`, one-time, in Play Console and App Store Connect (`docs/publishing/ADMOB.md`). In the game it is one row of
the pause panel, sold only while the revive is switched on; Restore on the iPhone brings it back.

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

This changes his gameplay rulebook (it says nothing of ads yet, and a Normal death there always ends in town): the revive is
written into it with his answer, and pictures of the "watch an ad" button come first, as always.

## 4. What's left before a public launch

**Claude** = code and builds. **Him** = store forms, his accounts, uploading, money and tax.

### Android (Google Play) first

1. **Him:** answer the five questions. DONE, 10 Dec 2026 (His answers, above).
2. **Him: the closed test, NOW** ("Yes, start it now (Recommended)"), step by step in `docs/publishing/CLOSED_TEST.md`, with
   every form's answers drafted. Google requires a new personal account (made after 13 Nov 2023) to run a closed test with
   **at least 12 testers, opted in for 14 days in a row**, before it may apply to go public. It is not public, so it starts
   with the game as it is (no ads yet), and the 14 days run while the looks are finished. His testers: "Friends have them"
   (25 Nov). The bundle: the Android build's run 11. The privacy policy: a page he makes in Google Sites.
3. **Claude:** a link to the privacy policy inside the game too (Google asks for one on the store page and in the app).
4. **Him:** Play Console's money side: the payments profile (where Google pays him), and tax details.
5. **Him:** make the products in Play Console, if not done: `hero_warlock`, `hero_tinkerer`, `hero_brawler` ($2.99, one-time,
   the names the game already asks for); later the six new heroes ($2.99 each), skins ($0.99 each), and `no_ads` ($2.99).
6. **Claude:** add AdMob (the plugin above): the revive ad, the consent message, Google's test ads only until launch, behind a
   switch that stays off until his yes. Add the "no ads" pass to the shop. BUILT, 11 Dec 2026, on the branch
   `build/ad-revive` (switch off; pictures for his yes).
7. **Him:** make a free AdMob account, add the app, and make the ad units and the consent message: each click is written out
   in `docs/publishing/ADMOB.md`. AdMob's own payment and tax details (it pays monthly once at least $100 is owed).
8. **Claude:** when the ads go in, the privacy policy's AdMob part (already written, marked "added when ads go in") and new
   drafts for the forms that change.
9. **Him:** then update Play Console's "App content" forms with Claude's drafts: the privacy policy page (paste the AdMob
   part in), "contains ads: yes", the Data safety form (AdMob's data added), the Advertising ID question. Store listing:
   Claude makes the pictures for the public launch, he approves and pastes them in.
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
- So a $0.99 skin brings about $0.84 before his own taxes; a $2.99 hero or the $2.99 "no ads" pass about $2.54. The price a player sees and the taxes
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

## 6. Questions for him: all answered

Asked by pop-up, our pick first; his answers are in "His answers (10 Dec 2026)" at the top.

1. Money never makes a hero stronger, ads included? Recommended: "Yes, never power". His pick: the same.
2. Price of each of the six new heroes? Recommended: "$1.99 each". His answer: every hero the same price, $0.99 or $1.99,
   our decision: $0.99.
3. What does watching an ad give? Recommended: keep the finds and gold after a Normal death, and double a boss's gold. His
   pick: "A revive on the spot".
4. Price of the "no ads" pass? Recommended: "$2.99". His pick: the same.
5. Sell skins? Recommended: "Yes, $0.99, after launch". His pick: the same.
6. (Asked as well) Start the closed test now? Recommended: "Yes, start it now". His pick: the same.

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
