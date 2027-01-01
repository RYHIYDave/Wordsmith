# The shops' version: nine heroes, the no-ads pass, ads

Small steps, in order. **Typed like this** is what you see on the screen; `like this` is what you copy. Nothing here costs money.
Do it on a computer. If a screen looks different, send Claude a screenshot.

**What is in the shops' version:** the Warrior, the Mage and the Ranger are free. Nine heroes are sold, $2.99 each, bought once and kept. The no-ads pass is
$2.99. A fallen hero can rise once a floor by watching an ad, or without one with the pass. The testers' builds stay as they are: every hero open, no shop, no ads.

---

## 1. What is for sale (the list both stores need)

**The Product ID can never be changed once it is saved, so copy it from here.**

| Product ID | Name | Description (45 letters at most) | Price |
| --- | --- | --- | --- |
| `hero_brawler` | `The Brawler` | `Play the Brawler. Bought once, yours to keep.` | $2.99 |
| `hero_tinkerer` | `The Tinkerer` | `Play the Tinkerer. Buy once, yours to keep.` | $2.99 |
| `hero_demon` | `The Demon` | `Play the Demon. Bought once, yours to keep.` | $2.99 |
| `hero_necromancer` | `The Necromancer` | `Play the Necromancer. Buy once, keep forever.` | $2.99 |
| `hero_assassin` | `The Assassin` | `Play the Assassin. Buy once, yours to keep.` | $2.99 |
| `hero_cannoneer` | `The Cannoneer` | `Play the Cannoneer. Buy once, yours to keep.` | $2.99 |
| `hero_gladiator` | `The Gladiator` | `Play the Gladiator. Buy once, yours to keep.` | $2.99 |
| `hero_cleric` | `The Cleric` | `Play the Cleric. Bought once, yours to keep.` | $2.99 |
| `hero_spellslinger` | `The Spellslinger` | `Play the Spellslinger. Buy once, yours.` | $2.99 |
| `no_ads` | `No-ads pass` | `Rise again with no ad to watch.` | $2.99 |

Do **not** make `hero_warlock`: the Warlock is not in the game yet. If it is there already, leave it switched off.

---

## 2. Google Play: make the ten products

Google lets you make products only after a game file with the shop in it has been uploaded.

1. Open **Play Console**, then **Wordsmith**.
2. On the left: **Monetize with Play**, **Products**, **One-time products**.
3. Click **Create one-time product**.
4. Copy the **Product ID**, the **Name** and the **Description** from the list above.
5. Click **Next**.
6. At **Purchase option**: type `buy` as its ID, and choose **Buy** (not Rent).
7. Leave the countries as they are (all of them).
8. Set the price: **2.99** US dollars. Google fills in the other countries.
9. Click **Activate**. A product left on **Draft** cannot be bought.
10. Do the same for the other nine.

**To test without paying:** in Play Console's **Settings**, open **License testing** and add your testers' Gmail addresses. They see the real sheet and pay nothing.

---

## 3. Google Play: the forms that change

They are all on one page: **Monitor and improve**, **Policy and programs**, **App content**. Where you answered before, click **Manage**.

**When:** change them on the day the first file with ads is uploaded, not before. Google stops a file that does not match the answers.

### Ads

1. **Does your app contain ads?** Choose **Yes**.

### Advertising ID

1. **Does your app use advertising ID?** Choose **Yes**.
2. **Why?** Tick **Advertising or marketing**, **Analytics**, and **Fraud prevention, security, and compliance**.

### Data safety

These answers are for Google's ads, which are the only thing in the game that sends anything.

1. **Does your app collect or share any of the required user data types?** **Yes**.
2. **Is all of the user data encrypted in transit?** **Yes**.
3. **Accounts:** the game has no accounts.
4. **Can users ask for their data to be deleted?** **No**. (We hold none.)
5. Tick these four kinds of data:

| Kind | Where it is in the list |
| --- | --- |
| **Approximate location** | Location |
| **App interactions** | App activity |
| **Crash logs** and **Diagnostics** | App info and performance |
| **Device or other IDs** | Device or other IDs |

6. For each of them answer the same: **Collected** and **Shared**; **not** processed ephemerally; **required** (the player cannot switch it off);
   why: **Advertising or marketing**, **Analytics**, **Fraud prevention, security, and compliance**.
7. Do not tick anything else. Purchases are taken by Google Play, not by the game.
8. Click **Save**, look at the summary, and send it.

### Content rating

1. Open **Content rating** and answer as in `CLOSED_TEST.md`, part I.4, with one change: **Digital purchases: Yes** (nine heroes and the pass).
2. Random items for real money: still **No**.

### Store listing (and the App Store's description)

Two paragraphs of the description change. In place of the one that begins “Play Normal”:

```
Every hero has one life. Fall, and once on each floor you can rise again where you fell. What a lost hero leaves behind helps the next.
```

And in place of the one that begins “The Warrior, the Ranger and the Mage are free”:

```
The Warrior, the Ranger and the Mage are free. Nine more heroes can be bought for $2.99 each and are yours to keep: Brawler, Tinkerer, Demon, Necromancer, Assassin, Cannoneer, Gladiator, Cleric and Spellslinger. An ad plays only when you choose to watch one to rise again. No paid loot boxes, no timers, no energy.
```

### Target audience

1. **13 and over**, as before. Never tick a younger group: ads for children have rules of their own.

---

## 4. App Store Connect: make the ten products

**First, once:** the **Paid Apps** agreement, bank, tax, and Apple's lower fee: `IOS_SHOP.md`, parts A to C.

1. Open **App Store Connect**, **Apps**, **Wordsmith**.
2. On the left, under **Monetization**: **In-App Purchases**.
3. Click **+**.
4. Choose **Non-Consumable**.
5. **Reference Name:** the name from the list. **Product ID:** copied from the list. Click **Create**.
6. **Availability:** all countries and regions. **Save**.
7. **Price Schedule:** **Add Pricing**, **United States**, **$2.99**, **Next**, **Next**, **Confirm**.
8. Leave **Family Sharing** off. Once on, it can never be turned off.
9. **App Store Localization:** **+**, **English (U.S.)**, then the **Display Name** and the **Description** from the list.
10. **Review Information**, **Screenshot:** the picture of this product, `docs/publishing/release/review_<Product ID>.png`. Claude sends them to you in the chat.
11. **Review Notes:** copy this:

```
Wordsmith is free. The Warrior, Mage and Ranger are free. Nine other heroes are one-time, non-consumable purchases.
To find them: open the game, tap NEW GAME (or HEROES), tap a hero with a padlock, then BUY.
RESTORE, at the foot of the same screen, brings earlier purchases back.
The no-ads pass is a one-time, non-consumable purchase: tap the pause button during play, then NO-ADS PASS.
Without the pass, a fallen hero can rise once per floor by watching an ad the player chooses to watch. No ad ever starts by itself.
```

12. Click **Save**. The status should say **Ready to Submit**.
13. Do the same for the other nine.

**Sending them to Apple:** the first ones must go together with a new version of the game.

1. Open a purchase and click **Add for Review**. Do this for all ten.
2. Choose the game's new version when Apple asks for it. All of them must be in the same submission.
3. Click **Submit for Review**.

---

## 5. App Store Connect: App Privacy

Change it when the version with ads is sent to Apple, not before.

1. **Apps**, **Wordsmith**, on the left **App Privacy**. Click **Get Started** (or **Edit** beside **Data Types**).
2. Choose **Yes, we collect data from this app**.
3. Tick these six, and nothing else: **Coarse Location**, **Device ID**, **Product Interaction**, **Advertising Data**, **Crash Data**, **Performance Data**.
4. Click each one and answer:

| Kind of data | Used for | Linked to the player? | Used for tracking? |
| --- | --- | --- | --- |
| Coarse Location | Third-Party Advertising, Analytics | Yes | Yes |
| Device ID | Third-Party Advertising, Analytics | Yes | Yes |
| Product Interaction | Third-Party Advertising, Analytics | Yes | Yes |
| Advertising Data | Third-Party Advertising, Analytics | Yes | Yes |
| Crash Data | Analytics | No | No |
| Performance Data | Analytics | No | No |

5. **Privacy Policy URL:** the address of your privacy page.
6. Click **Publish**.

The six kinds are the ones Google names for its ads. **Linked** and **tracking** are Claude's careful reading: Google's pages do not give a plain yes or no for
each. Saying yes where it might be no is safe; the other way round is not.

---

## 6. App Store Connect: age rating

1. **Apps**, **Wordsmith**, under **General**: **App Information**. At **Age Ratings**: **Set Up Age Ratings**.
2. Answer:

| Question | Answer |
| --- | --- |
| Parental Controls, Age Assurance | No |
| Unrestricted Web Access, User-Generated Content, Social Media, Messaging and Chat, Shared Location | No |
| **Advertising** | **Yes** |
| Profanity or Crude Humor | None |
| **Horror/Fear Themes** | **Frequent** (the undead, dark prisons) |
| Alcohol, Tobacco, or Drug Use | None |
| Medical, Health | None |
| Mature or Suggestive Themes, Sexual Content, Nudity | None |
| **Cartoon or Fantasy Violence** | **Frequent** |
| Realistic Violence | None |
| **Guns or Other Weapons** | **Frequent** (swords, bows, a cannon) |
| Gambling, Simulated Gambling, Loot Boxes | None / No |
| Contests | None |

3. **Age Categories and Override:** **Not Applicable**. Click **Save**. It should come out as **13+**.

---

## 7. The privacy page: the part on ads

1. Open your privacy page in **Google Sites**.
2. Change **Last updated** to today.
3. Find **What the game collects** and put this in its place:

> **What the game collects:** nothing that is sent to us. Wordsmith has no accounts, no sign-in and no chat. Your heroes and your progress are saved only on your
> own phone. The ads in the game come from Google, and Google collects some information for them: see Ads, below.

4. After **Purchases**, add this:

> **Ads:** Wordsmith shows an ad only when you choose to watch one, to let a fallen hero rise again. No ad starts by itself. If you buy the no-ads pass, your hero
> rises without one. The ads come from Google AdMob. To show ads, measure them and stop fraud, Google collects and shares: your phone's advertising ID and
> similar device IDs; your internet address, which tells roughly where you are; what you do with the ads; and how well the app runs, crashes among it.
>
> **Your choice about ads:** where the law asks for it, for example in the European Economic Area, the UK and Switzerland, the game asks for your consent before the first ad. You
> can change your answer at any time: OPTIONS, then AD CHOICES. On an iPhone, Apple also asks whether the game may track you. You can say no, and the game plays
> the same. On Android you can reset or delete your advertising ID in the phone's settings. How Google uses this information:
> https://policies.google.com/technologies/partner-sites

5. Click **Publish**.
6. Send Claude the page's address: it also has to stand inside the game (ABOUT). It is not there yet.

---

## 8. AdMob: the consent message

The account, the two apps and the two ad units exist. This is what is left.

### Your privacy page in AdMob

1. Open **AdMob**, then **Privacy & messaging** on the left.
2. Start a message as below. In the list of apps, paste your privacy page's address at **Privacy policy URL** for both apps. **Save**, **Confirm**.

### The message for Europe

1. **Privacy & messaging**, on the card **European regulations**: **Create** (next time: **Manage**, **Create message**).
2. **Select apps:** tick both Wordsmith apps. **Confirm**.
3. **Languages:** English.
4. Switch **Do not consent** on, so that saying no is as easy as saying yes.
5. Leave the rest. Click **Publish**.

### The message before Apple's question (iPhone)

1. **Privacy & messaging**, on the card **IDFA**: **Create message**.
2. Tick the **iPhone** app only. Leave Google's words.
3. Click **Publish**.

### So that the ads really come

1. Once the game is public in a store: **Apps**, **Wordsmith**, and link it to its store page. Google then looks at the app by itself. Until that is done it shows few
   ads, or none.
2. Google also asks for a small file, **app-ads.txt**, on a website named on the game's store page. A Google Sites page cannot hold it: it must lie at the top
   of an address of your own. Tell Claude when you come to this; Claude writes the file.
3. **Never tap your own real ads**, and never ask friends to. Google closes accounts for it.

---

## 9. For Claude: how the build is made

- GitHub, **Android build** and **iPhone build**, started by hand. `release` on: the shops' version, Google's ads built in, TEST ads. `live_ads` on as well: the game's own ad
  units. `live_ads` without `release` stops at once. Both off: a testers' build, as always.
- The switch in the game is `godot/scripts/release.gd`; the check is `--only=release --release=1` (`check_release.gd`).
- In the shops' version the hidden test page, the floor select and the list of bosses cannot be opened, whatever a former tester's phone still holds.
- A hero's word is one line in `godot/assets/words/class_words.json` (`of`). In the shops' version no find, no foe and no boss's name has the word until the hero is bought.
- An iPhone build of `main` with `upload` on goes to TestFlight, and every tester with automatic updates gets it: nine heroes locked. Keep the testers on their own
  group, and do not add this build to it.
- `live_ads` only for the file that goes public. Test the same commit first with `release` alone.

## What Claude could not check

- Apple's steps were read on Apple's own help pages (January 2027). Google's help pages could not be opened from here; those steps come from a web search's
  summaries of Google's own pages, so a button may have another name.
- For **Advertising ID** and **Data safety**, the wording of each question was not seen, only Google's list of what its ads collect. Before sending, compare with
  https://developers.google.com/admob/android/privacy/play-data-disclosure and https://developers.google.com/admob/ios/privacy/data-disclosure

## Sources

- Google Play, one-time products: https://support.google.com/googleplay/android-developer/answer/16430488
- Google Play, App content: https://support.google.com/googleplay/android-developer/answer/9859455
- Google Play, Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- Google Play, Advertising ID: https://support.google.com/googleplay/android-developer/answer/6048248
- AdMob, the European message: https://support.google.com/admob/answer/10113207
- AdMob, the IDFA message: https://support.google.com/admob/answer/10115331
- AdMob, app-ads.txt: https://support.google.com/admob/answer/9363762
- Apple, create an In-App Purchase: https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/create-consumable-or-non-consumable-in-app-purchases/
- Apple, name and description lengths: https://developer.apple.com/help/app-store-connect/reference/in-app-purchases-and-subscriptions/in-app-purchase-information/
- Apple, send purchases to review: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/
- Apple, App Privacy: https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/ and https://developer.apple.com/app-store/app-privacy-details/
- Apple, age ratings: https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/
