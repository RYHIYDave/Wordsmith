# Starting Google Play's closed test: your steps

Your pick, 10 Dec 2026: "Yes, start it now (Recommended)".

**Why now:** Google lets a new personal account go public only after a closed test: **at least 12 testers, each opted in for
14 days in a row.** A closed test is not public. Only the people you invite can see the game. So it can start today, with the
game as it is. The 14 days then run while the six new heroes' looks are finished.

**What goes in:** the game as it is today. No ads yet. The Warlock, the Tinkerer and the Brawler are for sale at $2.99 each.

**Before you start:**
- **Use a computer for parts B, E and F.** Google Sites can only be edited on a computer. The game's file is big (the download
  is about 760 MB).
- **Screen names:** they are written here the way Google's own help pages name them (December 2026). Google renames things
  now and then. If a screen looks different, look for the closest name, or send Claude a screenshot.
- **Every answer to Google's forms is written out for you** in part I, at the end. Copy and paste.

---

## A. Get ready

1. Collect the Gmail addresses of **at least 12 testers**: friends or family with an **Android phone**. Aim for 15 to 20.
   If anyone leaves the test early, you still have 12.
2. Pick an email address for the game. It shows on the store page and in the privacy policy. A new Gmail just for the game
   keeps your own address private.

## B. The privacy policy page (Google Sites, on a computer)

Google needs a web address for the game's privacy policy. A free Google Sites page is the simplest way to make one.

1. On a computer, go to **sites.google.com** and sign in with your Google account.
2. Under **Start a new site**, click **Blank** (the big "+").
3. Click **Untitled site** at the top left. Type: **Wordsmith Privacy Policy**.
4. Click the big title on the page ("Your page title"). Type: **Privacy Policy**.
5. On the right, under **Insert**, click **Text box**.
6. Copy the policy text from part I.1 below and paste it into the text box.
7. In the pasted text, replace each `[the game's email]` with the game's email address. Replace `[your developer name]` with
   your developer name as Play Console shows it.
8. Click **Publish** (top right).
9. Under **Web address**, type a short name, for example `wordsmith-privacy`. The page's address will be
   `https://sites.google.com/view/wordsmith-privacy`.
10. If the box shows who can see the site, choose **anyone** (public). Click **Publish**.
11. Open that address on your phone. Check that the policy shows.
12. Keep the address. You paste it into Play Console in part D.

## C. Make the app in Play Console (skip if Wordsmith is already there)

1. Go to **play.google.com/console** and sign in.
2. On **All apps**, look for Wordsmith. If it is there, go to part D.
3. Click **Create app**.
4. **App name:** `Wordsmith`
5. **Default language:** English (United States).
6. **App or game:** **Game**.
7. **Free or paid:** **Free**. (Free is right: the game is free, and the heroes are sold inside it.)
8. Tick each box under **Declarations** (Google's policies, US export laws and Play App Signing, whichever are shown).
9. Click **Create app**.

## D. The forms Google asks for first

1. Open the app's **Dashboard**. Find **Set up your app**: a list of tasks.
2. Open each task. Use the drafted answer in part I:
   - **Privacy policy:** paste the Google Sites address from part B.
   - **App access:** part I.2.
   - **Ads:** part I.3.
   - **Content rating:** part I.4.
   - **Target audience** (it may be called "Target audience and content"): part I.5.
   - **Data safety:** part I.6.
   - **Government apps, Financial features, Health, News apps, Advertising ID** (whichever are shown): part I.7.
   - **App category and contact details** (under **Store settings**): part I.8.
   - **Store listing** (under **Main store listing**): part I.9.
3. Save each one. A task shows a tick when it is done.

## E. Get the game's file (the .aab, on a computer)

1. Open the Android build's **run #11** on GitHub. Claude sends the direct link in the chat. Or: on GitHub, open the game's
   repository, then the **Actions** tab, then **Android build** on the left, then the run numbered **#11**.
2. Make sure you are signed in to GitHub. The download only shows when you are.
3. On the run's page (**Summary**), scroll to the bottom, to **Artifacts**.
4. Click **Wordsmith-for-Google-Play-11**. A .zip file of about 760 MB downloads.
5. Unzip it. On Windows: right-click it, **Extract All**. On a Mac: double-click it.
6. Inside is **Wordsmith.aab**. This is the file for Google Play. It is already signed with your upload key.
7. GitHub keeps this file until **10 January 2027**. After that, Claude can make a new one.

## F. Make the closed test and send the game in

1. In Play Console, on the left: **Test and release**, then **Testing**, then **Closed testing**.
2. A test called **Closed testing - Alpha** is usually there already. Click **Manage track**. (If there is none, click
   **Create track** and name it `Testers`.)
3. Open the **Testers** tab.
4. Click **Create email list**. **List name:** `Wordsmith testers`.
5. Add your testers' Gmail addresses (at least 12). Click **Save changes**.
6. Tick the list **Wordsmith testers**.
7. **Feedback URL or email address:** the game's email. Click **Save**.
8. Open the **Countries / regions** tab. Add the countries your testers live in. Save.
9. Open the **Releases** tab. Click **Create new release**.
10. If Google asks how to sign the app, pick **Use Google-generated key** (Google's own recommendation). Your file already
    carries your upload key.
11. Under **App bundles**, click **Upload**. Choose **Wordsmith.aab**. Wait until it finishes. It is a big file.
12. **Release name** fills itself in (something like `11 (1.0.11)`). Leave it.
13. **Release notes:** paste the text from part I.10.
14. Click **Next**, then **Save**.
15. On the left, open **Publishing overview**. Click **Send changes for review**. (On some screens the button is **Start rollout
    to Closed testing** instead.)
16. Google now reviews it. Google does not promise how long this takes. Play Console shows the status.

## F2. Make the three heroes for sale (after the upload in part F)

Google lets you make products only once a game file that sells things is uploaded, so do this after step 11 of part F.

1. In Play Console, on the left: **Monetize with Play**, then **Products**, then **One-time products** (older screens:
   **In-app products**).
2. Click **Create one-time product** (or **Create product**). Make these three. **The product IDs must be typed exactly**: the
   game asks Google for them by these names.

| Product ID | Name | Description | Price |
| --- | --- | --- | --- |
| `hero_warlock` | The Warlock | Unlock the Warlock for good, on every save. | $2.99 |
| `hero_tinkerer` | The Tinkerer | Unlock the Tinkerer for good, on every save. | $2.99 |
| `hero_brawler` | The Brawler | Unlock the Brawler for good, on every save. | $2.99 |

3. For each: set the price in US dollars (Google fills in the other countries), save, and click **Activate**.

## G. Invite the testers (after Google approves)

1. Once the release shows as available, go back to **Closed testing**, then **Manage track**, then **Testers**.
2. Near the bottom, find the part about how testers join, and click **Copy link**. Google only shows the link once the test
   is approved.
3. Send that link to each tester, for example by text message.
4. Each tester opens the link **on their Android phone**, signed in with the Gmail address you added. They tap **Become a
   tester**, then the link to Google Play, then **Install**.
5. Tell them: keep it installed, play now and then, and **do not leave the test** for at least 14 days. Here is a message you
   can send (part I.11).

## H. The 14 days, and what comes after

1. **When the 14 days start:** each tester counts from the moment they opt in (step G.4). Google's rule: when you apply, at
   least 12 testers must be opted in, and each of them must have stayed opted in for the last 14 days in a row. In practice
   the 14 days start once your twelfth tester has joined.
2. If someone leaves the test, they stop counting. That is why 15 to 20 testers is safer.
3. Fixes during the test: tell Claude what testers find. Claude makes a new file, and you upload it as a new release (part
   F, steps 9 to 15). The testers stay in the test.
4. **After the 14 days:** on the **Dashboard**, click **Apply for production**. Google's form has three parts: about your
   closed test, about your game, and whether it is ready. Claude drafts your answers then.
5. Google replies by email. One guide says this usually takes up to 7 days (not checked with Google). If Google says no,
   the test goes on and you can apply again.
6. **Being approved does not make the game public.** It only lets you. The game goes public only when the new heroes' looks
   are done and you say yes.

---

## I. The drafted answers (copy from here)

These are true to the game **as it is today**: no ads; the three heroes sold through Google Play; no accounts or sign-in; no
chat; the game sends nothing to us over the internet (Claude checked the code: none of our own code talks to the internet);
saves stay on the phone. **When ads go in, several answers change.** Claude will send new ones then.

### I.1 The privacy policy (paste into Google Sites)

> **Wordsmith: Privacy Policy**
>
> Last updated: 11 December 2026
>
> Wordsmith is a game made by [your developer name]. This page says what the game does with information about you.
>
> **What the game collects:** nothing that is sent to us. Wordsmith has no accounts, no sign-in and no chat. Your heroes and
> your progress are saved only on your own phone. We do not see them, and we do not keep any copy.
>
> **Purchases:** you can buy some heroes inside the game. Google Play (on Android) or the App Store (on iPhone) takes the
> payment. We never see your card or payment details. The game asks the store which heroes you own, so that they stay yours
> on a new phone. The store's own privacy policy covers what it does: Google's is at https://policies.google.com/privacy and
> Apple's is at https://www.apple.com/legal/privacy/.
>
> **Children:** Wordsmith is made for players aged 13 and over. It is not directed at children under 13.
>
> **Deleting your information:** everything the game keeps is on your phone. Uninstalling the game deletes it.
>
> **Changes:** if this policy changes, this page will be updated and its date changed.
>
> **Contact:** [the game's email]
>
> *(Added when ads go in. Do not paste this part yet.)*
>
> **Ads:** Wordsmith shows an ad only when you choose to watch one, for example to get your hero back up. The ads come from
> Google AdMob. To show and measure ads, AdMob may collect information from your phone, such as its advertising ID, its
> rough location (from the internet address), and how you interact with ads. In the European Economic Area, the UK and
> Switzerland, the game asks for your consent first, and you can change your choice at any time in the game's settings. On
> iPhone, Apple asks whether the game may track you; you can say no. How Google uses this information:
> https://policies.google.com/technologies/partner-sites

### I.2 App access

- Choose: **All functionality in my app is available without any access restrictions.** (There is no sign-in.)

### I.3 Ads

- **Does your app contain ads?** **No, my app does not contain ads.**
- (This changes to Yes when ads go in.)

### I.4 Content rating

1. **Email address:** the game's email.
2. **Category:** **Game** (if it asks for one, the game category).
3. Answer the questions. The wording may differ; answer by the meaning:

| Topic | Answer | Why |
| --- | --- | --- |
| Violence | **Yes** | The hero fights monsters with swords, bows and magic. |
| What kind | **Fantasy violence**, against fantasy creatures and some fantasy humans (cultists, brutes) | It is a fantasy world, seen from above, drawn small. |
| Realistic or graphic violence | **No** | |
| Blood | **Yes, a little** | A small splash when a creature with blood is hit, and a small stain that fades. Skeletons and spirits do not bleed. No gore, no body parts cut off. |
| Scary content (fear, horror) | **Yes, mild** | Skeletons, undead and monsters in dark crypts. |
| Sexual content or nudity | **No** | |
| Bad language | **No** | |
| Drugs, alcohol or tobacco | **No** | The healing flasks are potions. |
| Crude humour | **No** | |
| Simulated gambling | **No** | In town a stranger sells a surprise item for gold found in the game. No real money, no casino games. |
| Can users talk to or meet each other | **No** | No chat, no online play. |
| Shares the user's location | **No** | |
| Digital purchases (in-app purchases) | **Yes** | Three heroes, $2.99 each, through Google Play. |
| Random items bought with real money (loot boxes) | **No** | You always see what you buy. |
| Unrestricted internet access (a web browser in the app) | **No** | |

### I.5 Target audience

- **Target age groups:** tick **13-15**, **16-17** and **18 and over**. Do **not** tick any group under 13.
- **Could your store listing unintentionally appeal to children?** **No.**

### I.6 Data safety

1. **Does your app collect or share any of the required user data types?** **No.**
2. If it asks why: the game sends nothing to us. Saves stay on the phone. Google Play takes the payment for the heroes; the
   game only keeps, on the phone, which heroes were bought.
3. Save, and check the summary. It should say no data is collected or shared.
4. (This changes when ads go in: AdMob collects some data, and the answer becomes Yes.)

### I.7 The other declarations

- **Government apps:** **No.**
- **Financial features:** **My app doesn't provide any financial features.** (Buying a hero is not a financial feature.)
- **Health:** **My app does not have any health features.**
- **News apps:** **No.**
- **Advertising ID: Does your app use advertising ID?** **No.** (If Play Console says the file declares it, tell Claude.)

### I.8 Store settings

- **App category:** **Game**, then **Role Playing**.
- **Tags:** optional. Skip.
- **Email address:** the game's email.
- **Phone number** and **Website:** optional. Skip.

### I.9 Main store listing

- **App name:** `Wordsmith`
- **Short description** (80 characters at most):

  `Craft words of power and battle down through a dungeon with no bottom.`

- **Full description:**

  ```
  Wordsmith is an action RPG for your phone, built around wordsmithing: words of power you find, forge and set into your hero's attacks.

  Tap, hold and swipe: every hero has three moves of their own. Every word you set changes how they behave: longer, wider, burning, poisoned, chained.

  Fight down through crypts, quarries, canyons and fens, floor by floor. Each floor ends in a boss with moves to learn and dodge. Past the last floor, endless mode goes on as deep as you dare.

  Play Normal, where a fallen hero wakes in town, or Hardcore, where a fallen hero is gone for good, and what he leaves behind helps the next.

  The Warrior, the Ranger and the Mage are free. The Warlock, the Tinkerer and the Brawler can be bought for $2.99 each, and are yours to keep. Money never buys power: no paid loot boxes, no timers, no energy.
  ```

- **App icon** (512 x 512): the file `docs/publishing/store/icon_512.png` (the game's own icon). Claude can send it to you.
- **Feature graphic** (1024 x 500): `docs/publishing/store/feature_1024x500_three_heroes.png` (the Warrior, the Ranger and
  the Mage; your pick, 11 Dec 2026: "Yes, three-hero banner (Recommended)"). Claude sent it to you in the chat.
- **Phone screenshots:** `docs/publishing/store/shot_1.png` to `shot_6.png` (1920 x 1080, the game sideways as it plays).
  Upload all six, in that order. Claude sent them to you in the chat.

### I.10 Release notes (for the closed test)

```
<en-US>
First test of Wordsmith. Thank you for playing! Please tell us anything that breaks, lags or feels wrong.
</en-US>
```

### I.11 A message for your testers

```
Hi! I'm testing my game Wordsmith on Google Play before it goes public, and Google needs testers to stay in the test for 14 days.
1. Open this link on your Android phone: [the link from Play Console]
2. Tap "Become a tester", then open it on Google Play and install it.
3. Please keep it installed and don't leave the test for at least 14 days. Playing now and then helps a lot.
Thank you!
```

---

## What Claude could not check

- Google's help pages (support.google.com) could not be opened from here: this session's network blocks them. The screen
  names and steps above come from web-search summaries of those pages, and from guides by other companies. They match each
  other, but screens may look a little different.
- Google Sites: Google's help says a site can only be edited on a computer. The exact wording of the publish box was not seen.
- How long Google's reviews take: Google does not promise a time.

## Sources

- Google Play, testing requirements for new personal accounts: https://support.google.com/googleplay/android-developer/answer/14151465
- Google Play, set up an open, closed or internal test: https://support.google.com/googleplay/android-developer/answer/9845334
- Google Play, create and set up your app: https://support.google.com/googleplay/android-developer/answer/9859152
- Google Play, prepare your app for review (App content): https://support.google.com/googleplay/android-developer/answer/9859455
- Google Play, target audience and content: https://support.google.com/googleplay/android-developer/answer/9867159
- Google Play, Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- Google Play, store listing graphics: https://support.google.com/googleplay/android-developer/answer/9866151 and https://support.google.com/googleplay/android-developer/answer/1078870
- Google Sites, what you need (edit on a computer): https://support.google.com/sites/answer/6372874
- Google Sites, publish and share your site: https://support.google.com/sites/answer/6372880
- After the 14 days (a third-party guide): https://dev.to/tizoc_araujo_3cd9fb67191f/the-google-play-production-access-questionnaire-what-they-ask-and-what-google-actually-wants-to-see-egh
- Testers must opt in themselves; the link shows once the test is published (a third-party guide): https://www.indiehackers.com/post/play-console-says-0-testers-opted-in-what-to-check-83942d7510
