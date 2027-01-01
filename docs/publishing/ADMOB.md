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

## D. What comes next

- The consent message and Apple's tracking question: `RELEASE.md`, part 8.
- The no-ads pass in both stores: `RELEASE.md`, parts 1, 2 and 4.
- The stores' forms on ads and data: `RELEASE.md`, parts 3, 5 and 6.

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
