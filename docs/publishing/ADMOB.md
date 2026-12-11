# The ad revive: your steps in AdMob, Play Console and App Store Connect

Your answers: what an ad gives, "A revive on the spot" (10 Dec 2026); the pass, "$2.99 (Recommended)" (10 Dec 2026); and on
11 Dec 2026: "Full life", "Pushed back, short shield (Recommended)", "Once per floor (Recommended)", and, asked "On Hardcore (a
death is the end of the hero), can the ad revive be used?", "Yes".

**What Claude built:** when the hero dies on a floor, the game asks "Watch an ad to get back up?". He watches one of Google's
ads, and gets back up where he fell with full life; a cyan burst knocks the monsters near him back, and for 2 seconds nothing
can hurt him. Once per floor, in Normal and Hardcore, never in endless mode. The **no-ads pass, $2.99**, gives the same revive
with no ad to watch. It stays **switched off** until you have seen the pictures and said yes.

**Until launch the game shows only Google's own test ads** (they say "Test Ad"). Google bans accounts whose makers tap their
own real ads, so your real ads go in only at launch.

**What you do:** the steps below, on a computer. They make your AdMob account, tell AdMob about the game, make the two ad
units (one for Android, one for iPhone), make the consent message, and make the pass in both shops. Nothing here costs money.

**Screen names:** written as Google and Apple named them when this was written (December 2026). They rename and move things
now and then. If something does not match, send Claude a screenshot.

---

## A. Make your AdMob account (free)

1. Go to **admob.google.com** and click **Get started**.
2. Sign in with the **same Google account as your Play Console**. (This links AdMob to the game on Google Play.)
3. Choose your **country** and **time zone**. These cannot be changed later.
4. Choose your **currency** (US dollars). AdMob pays you in it.
5. Answer the questions about emails (your choice) and click **Continue to AdMob**.
6. AdMob may ask you to confirm your phone number. Do it.

### Payments (AdMob pays you, not the stores)

AdMob pays once a month, once at least $100 is owed. You can do this part now or later; ads still play without it.

1. On the left, click **Payments**, then **Payment info**.
2. Fill in your name and address, then **Submit**.
3. Click **Add payment method**, choose **Bank transfer**, type your bank's details, then **Save**.
4. Google asks for your **tax information** (in the US, a W-9: your name and Social Security or EIN number). Fill it in.
5. Google sends a tiny test deposit to your bank to check it. When it arrives (a few days), come back to **Payments** and type
   the amount to confirm.

## B. Add the game to AdMob, twice (Android and iPhone)

AdMob treats the Android game and the iPhone game as two apps.

### Android

1. On the left, click **Apps**, then **Add app**.
2. **Platform:** **Android**.
3. **Is the app listed on a supported app store?** If the game is already on Google Play (the closed test counts once it is
   approved), click **Yes** and search for **Wordsmith** (its address is `com.wordsmithgame.wordsmith`). If it does not show up
   yet, click **No**: you link it later (AdMob shows a **Link to store** button on the app's page).
4. **App name:** `Wordsmith`
5. **User metrics:** leave it on.
6. Click **Add app**, then **Done**.

### iPhone

1. Again **Apps**, **Add app**.
2. **Platform:** **iOS**.
3. **Is the app listed on a supported app store?** **No** for now (it is not public on the App Store yet).
4. **App name:** `Wordsmith`
5. Click **Add app**, then **Done**.

## C. Make the two ad units

An "ad unit" is AdMob's name for one place in the game where an ad plays. The game has one: the revive. One for each app.

### Android

1. Click **Apps**, then **Wordsmith** (the Android one: it has the Android robot).
2. Click **Ad units**, then **Add ad unit**.
3. Choose **Rewarded**. (It is the kind the player chooses to watch for something.)
4. **Ad unit name:** `Revive`
5. **Reward settings:** **Reward amount** `1`, **Reward item** `revive`.
6. Leave the rest as it is. Click **Create ad unit**.
7. AdMob shows two codes. **Copy both and send them to Claude:**
   - the **App ID** (it looks like `ca-app-pub-1234567890123456~1234567890`, with a **~**), and
   - the **Ad unit ID** (it looks like `ca-app-pub-1234567890123456/1234567890`, with a **/**).
8. Click **Done**.

### iPhone

Do the same with **Wordsmith** (the iPhone one: it has the Apple logo): **Rewarded**, name `Revive`, reward `1` `revive`.
Send Claude its **App ID** and **Ad unit ID** too.

**These codes are not secret** (they are inside every copy of the game), so you can send them in the chat. Claude keeps them
ready and puts them in at launch; until then the game keeps Google's test ads.

**AdMob may say the apps are "Requires review"** until they are on the stores. That is normal; real ads start once AdMob has
checked the store pages.

## D. The consent message (Europe, the UK and Switzerland) and Apple's tracking question

Google requires players in Europe, the UK and Switzerland to be asked before ads use their information. The game already shows
the message: you only make it, once, in AdMob. Apple's "Allow tracking?" question on the iPhone is made in the same place.

### The consent message

1. On the left, click **Privacy & messaging**.
2. Find **European regulations** (on some screens **GDPR**). Click **Create message**.
3. **Apps:** click **Select apps**, tick **both** Wordsmith apps, click **Confirm**.
4. **Languages:** English is ticked; add others if you like.
5. **Privacy policy URL:** paste the address of your privacy policy page (the one in Google Sites, from the closed test). Its
   AdMob part, marked "Added when ads go in", must be pasted in first (Claude will say when).
6. **User consent options:** tick **Consent** and **Manage options** (Google's own picks). Leave **Close (do not consent)** as
   it is.
7. Leave the rest. Click **Publish** (top right), then **Confirm**.

### Apple's tracking question (iPhone)

Apple asks every app that lets ads use the phone's advertising number to ask the player first ("Allow Wordsmith to track your
activity across other companies' apps and websites?"). The player can say no; the game and the revive work the same.

1. Still in **Privacy & messaging**, find **IDFA explainer** (on some screens **iOS IDFA**, or **App Tracking Transparency**).
2. Click **Create message**.
3. **Apps:** tick the **iPhone** Wordsmith only. Click **Confirm**.
4. Leave Google's words as they are. Click **Publish**, then **Confirm**.

The game shows Google's short explainer first, then Apple's question with this line under it (it is in the game already):
"Your answer lets the ads you choose to watch in Wordsmith be picked for you. The game plays the same either way."

## E. Make the no-ads pass in Play Console

Do this after a game file with the pass is uploaded (Claude will say when; Google makes products only for a game that sells
them).

1. In **Play Console**, open **Wordsmith**. On the left: **Monetize with Play**, then **Products**, then **One-time products**
   (older screens: **In-app products**).
2. Click **Create one-time product** (or **Create product**).
3. **Product ID:** `no_ads` (all small letters, with the underscore: **typed exactly**, the game asks Google for it by this
   name).
4. **Name:** `No-ads pass`
5. **Description:** `Get back up with no ad to watch. Once per floor.`
6. **Price:** **$2.99** (US dollars; Google fills in the other countries). Save.
7. Click **Activate**.

## F. Make the no-ads pass in App Store Connect

The same as the three heroes (`docs/publishing/IOS_SHOP.md`, part D), with these words:

1. **Apps**, **Wordsmith**, **In-App Purchases**, **+**.
2. **Type:** **Non-Consumable** (bought once, kept for good).
3. **Reference Name:** `No-ads pass`
4. **Product ID:** `no_ads`
5. **Availability:** all countries and regions. **Price:** **$2.99**. **Family Sharing:** leave it off.
6. **App Store Localization**, English (U.S.):
   - **Display Name:** `No-ads pass`
   - **Description:** `Get back up with no ad to watch.`
7. **Review Information:** the screenshot Claude sends you (the pause panel with the pass), and these **Review Notes**:

```
Wordsmith shows one kind of ad, and only when the player chooses to: when the hero dies on a floor, the game asks "Watch an ad
to get back up?". The No-ads pass is a one-time, non-consumable purchase: with it, the same question says "Get back up?" and
the hero gets back up with no ad to watch (still once per floor). It gives nothing else.
To find it: start a game, tap the pause button (top right), and tap the NO-ADS PASS row.
RESTORE, at the bottom right of the Choose a class screen, restores earlier purchases, the pass included.
```

8. **Save**. Its status should say **Ready to Submit**. Add it to the next version sent to review, with the heroes (IOS_SHOP.md,
   "The first purchases go to Apple with a game update").

## G. Play Console's forms change when ads go in

When the revive is switched on and a build with ads is uploaded, these answers in Play Console's **App content** change.
Claude sends the new answers then; this is only so you know.

- **Ads:** "Does your app contain ads?" becomes **Yes**.
- **Advertising ID:** Google's ad kit uses the phone's advertising ID. The answer becomes **Yes**, used for **Advertising or
  marketing**. (Google refuses to accept a game file with the ad kit until this is answered. That is why the app builds put the
  ads in only when Claude turns their `admob` switch on.)
- **Data safety:** AdMob's data is added (Claude drafts it).
- **Target audience:** 13 and over (so the stores' strict rules for children's ads do not apply).

---

## What Claude still does

1. Show you the pictures (the question with WATCH AD, the question with the pass, the hero getting back up, the pass in the
   pause panel) and ask for your yes.
2. With your yes: switch the revive on, put the ads in the app builds, and put your codes from part C in at launch.
3. The new form answers (part G) and the privacy policy's AdMob part.

## What could not be checked from here

- The game's side was tested with a stand-in for Google's ad (watched, closed early, none to be had) and for the stores' purchase
  of the pass: all correct. Google's real (test) ads are first seen on a phone, from a build with the `admob` switch on.
- AdMob's, Play Console's and App Store Connect's screen names come from their help pages as Claude knew them; they could not be
  opened from here. Where a screen differs, send a screenshot.
