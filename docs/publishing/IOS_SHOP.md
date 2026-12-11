# The iPhone shop: your steps in App Store Connect

Your pick, 11 Dec 2026, asked what to start next: "The iPhone shop (Recommended)".

**What Claude built:** on the iPhone, the Warlock, the Tinkerer and the Brawler are sold through Apple's own purchase system,
$0.99 each, bought once and kept. A **RESTORE** button sits at the bottom right of the class cards, on the iPhone only (Apple
asks for one). Until you say yes to the picture of the cards with RESTORE, it stays switched off, and the iPhone game is as it
is today (every hero free).

**What you do:** the steps below, in App Store Connect. They tell Apple that the game sells things, where to pay you, and what
the three heroes are. Nothing here costs money.

**Before you start:**
- **Use a computer for parts A to D.** App Store Connect works best on a computer. Part E is on your iPhone.
- **You must be the Account Holder** of your Apple developer account (the person who signed up). Only that person can accept
  Apple's agreements.
- **Screen names:** they are written as Apple named them when this was written (December 2026). Apple renames and moves things
  now and then. Where a screen may look different, it says so. If something does not match, send Claude a screenshot.

---

## A. Accept the Paid Apps agreement

Apple pays you only once this is accepted. Without it, the heroes cannot be bought.

1. Go to **appstoreconnect.apple.com** and sign in.
2. Click **Business**. (On older screens: **Agreements, Tax, and Banking**.)
3. Find the row **Paid Apps** (the agreement may be called **Paid Apps Agreement**).
4. Click **View and Agree to Terms** (or **Accept**).
5. Read it, tick the box, and click **Agree**.
6. The row now says it needs bank and tax details. That is part B.

## B. Banking and tax

### Banking

1. Still in **Business**, on the **Paid Apps** row, find **Bank Accounts**. Click **Add** (or **Set Up**).
2. Choose your country.
3. Type your bank's routing number (in the US, the 9-digit number on a cheque). Pick your bank from the list.
4. Type your account number, the account holder's name, and the account type (checking or savings).
5. Click **Save** (or **Add**), then **Confirm**.

### Tax

1. On the same row, find **Tax Forms**. Click **Set Up Tax Forms** (or **Complete**).
2. If you live in the US, Apple shows the **W-9** form. Fill it in with your name (or your business's name) and your Social
   Security or EIN number.
3. Click **Submit**.
4. Apple may ask for other countries' forms too. Fill in each one it shows as required. If one asks something you do not know,
   send Claude a screenshot.

### Check

1. Go back to **Business**.
2. The **Paid Apps** row should say **Active** (it can take up to a day, sometimes longer, while Apple checks the bank details).

## C. Enrol in the Small Business Program

This lowers Apple's cut from 30% to **15%**. It is **not automatic**: you must ask for it. Do part A first; Apple needs the Paid
Apps agreement accepted.

1. Go to **developer.apple.com/app-store/small-business-program**.
2. Click **Enroll** (or **Enroll now**).
3. Sign in with the same Apple account.
4. Read the terms. Tick the box to agree.
5. Apple asks whether you have **associated developer accounts** (other developer accounts you own or control). If you do not,
   answer **none** (or leave the list empty).
6. Click **Submit**.
7. Apple sends you an email when you are in. The lower rate starts from then; it does not go back to sales before.

## D. Make the three heroes in App Store Connect

Make these three, one after another. **The product ids must be typed exactly as written** (all small letters, with the
underscore): the game asks Apple for them by these names. They are the same as on Google Play.

| Hero | Product id | Price |
| --- | --- | --- |
| The Warlock | `hero_warlock` | $0.99 |
| The Tinkerer | `hero_tinkerer` | $0.99 |
| The Brawler | `hero_brawler` | $0.99 |

For each hero:

1. In App Store Connect, click **Apps**, then **Wordsmith**.
2. In the list on the left, under **Monetization**, click **In-App Purchases**. (On some screens it is under **Features**.)
3. Click the **+** button (or **Create**).
4. **Type:** choose **Non-Consumable** (bought once, kept for good).
5. **Reference Name:** `Warlock` (this name is only for you; players never see it).
6. **Product ID:** `hero_warlock`
7. Click **Create**.
8. Under **Availability**, click **Set Up Availability**. Choose **all countries and regions**. Click **Save**.
9. Under **Price Schedule**, click **Add Pricing**. Choose **United States (USD)** and **$0.99**. Click **Next**. Apple fills in
   the price for every other country. Click **Next**, then **Confirm**.
10. Leave **Family Sharing** off. (Once it is turned on, it can never be turned off.)
11. Under **App Store Localization**, click **+** (or **Add Localization**). Choose **English (U.S.)**.
12. **Display Name** and **Description:** copy them from the table below. Click **Add** (or **Save**).
13. Under **Review Information**, **Screenshot**: upload the hero's picture (below). **Review Notes**: copy them from below.
14. Click **Save** at the top right.
15. The purchase's status should now say **Ready to Submit**. If it says **Missing Metadata**, one of steps 8 to 13 is not
    saved: look for a field marked in red.

Then do the same for the Tinkerer and the Brawler, with their own names, ids and pictures.

### The words to copy

| Product id | Display Name (players see it; 30 letters at most) | Description (players see it; 45 letters at most) |
| --- | --- | --- |
| `hero_warlock` | `The Warlock` | `Unlock the Warlock for good, on every save.` |
| `hero_tinkerer` | `The Tinkerer` | `Unlock the Tinkerer for good, on every save.` |
| `hero_brawler` | `The Brawler` | `Unlock the Brawler for good, on every save.` |

Each description is 44 letters or fewer. If Apple says one is too long, use: `Unlock the Warlock. Yours to keep.` (with the
hero's own name).

**Review Notes** (the same for all three; only Apple's reviewer sees them):

```
Wordsmith is free to play. The Warrior, Ranger and Mage are free. The Warlock, Tinkerer and Brawler are each a one-time,
non-consumable purchase that unlocks that hero for good, on every save.
To find it: start the game, tap NEW GAME, then tap the hero's card on the Choose a class screen (it shows a padlock and the
price). The button at the bottom changes to BUY $0.99. Tap it to buy.
RESTORE, at the bottom right of the same screen, restores earlier purchases.
```

### The review pictures

Claude made one picture per hero: the class cards with that hero chosen, BUY $0.99 at the bottom, RESTORE at the bottom right.
They are in the game's folder `docs/publishing/ios_shop/`: `review_warlock.png`, `review_tinkerer.png`, `review_brawler.png`.
Claude will send them to you when you are ready for step 13.

They show RESTORE, which you have not seen in the game yet: say yes to it first (Claude will ask with the picture).

### The first purchases go to Apple with a game update

Apple reviews the first in-app purchases together with a new version of the game. When Claude says the iPhone shop is
switched on and a build is ready:

1. In **Apps**, **Wordsmith**, open the version you are sending to review (on the left, under **iOS App**).
2. Scroll to **In-App Purchases and Subscriptions**. Click **Select In-App Purchases** (or **+**).
3. Tick the three heroes. Click **Done**.
4. Then send the version to review as usual.

## E. Test it on your iPhone with TestFlight

Do this once Claude says a build with the iPhone shop switched on is in TestFlight.

**No money is taken in TestFlight.** Apple's purchase sheet comes up as usual, but it says it is a test (for example
"[Environment: Sandbox]"), and nothing is charged. Purchases made in TestFlight are not kept in the App Store version.

1. On your iPhone, open **TestFlight**. Install (or update) **Wordsmith**.
2. Open the game. Tap **NEW GAME**.
3. Check that the Warlock, the Tinkerer and the Brawler each show a padlock and **$0.99** (or the price in your own money).
4. Tap the **Warlock's card**. The bottom button says **BUY $0.99**. Tap it.
5. Apple's purchase sheet comes up. Confirm with Face ID, Touch ID or your password. If it asks you to sign in, use your own
   Apple account. (If it asks for a "Sandbox" account instead, see below.)
6. The padlock goes and **UNLOCKED** shines on the Warlock's card. Tap **CONFIRM**: he starts.
7. **Restore:** delete Wordsmith from the phone. Install it again from TestFlight. Open it, tap **NEW GAME**, then **RESTORE**
   (bottom right). The Warlock should be unlocked again.
8. **Cancel:** tap the Tinkerer's card, then **BUY**. On Apple's sheet, tap **Cancel**. The Tinkerer stays locked, and nothing
   is charged.
9. Tell Claude how it went (a screenshot of anything odd helps).

**If Apple asks for a "Sandbox Apple Account":** this is Apple's test account, separate from your own. To make one:

1. In App Store Connect, click **Users and Access**.
2. Click **Sandbox** (on some screens, **Sandbox Testers** under **Sandbox**).
3. Click **+** (or **Test Accounts**, then **+**).
4. Fill in a first and last name, an email address that is **not** already an Apple account (for example your Gmail with
   `+test` before the `@`: `yourname+test@gmail.com`), a password, and your country.
5. Click **Create**.
6. On your iPhone: **Settings**, **Developer** (or **App Store**), **Sandbox Apple Account**, **Sign In**, with that email and
   password. (Where the setting is differs between iOS versions.)
7. Go back to step 4 of part E.

**To buy the same hero again in testing:** in App Store Connect, **Users and Access**, **Sandbox**, click the test account, then
**Clear Purchase History**. (TestFlight purchases made with your own account cannot be cleared this way: use a sandbox account
when you want to test from the start again.)

---

## What Claude still does

1. Show you the picture of the cards with RESTORE and ask for your yes.
2. With your yes, switch the iPhone shop on, and send a build of the game to TestFlight.
3. Help you with the review, if Apple asks anything.

## What could not be checked from here

- The game's side of the shop was tested with a stand-in for Apple's purchase system (buying, cancelling, a refund, restoring):
  all correct. The real thing is first tried in part E, on your iPhone.
- The screen names above come from Apple's help pages as Claude knew them; they could not be opened from here. Where a screen
  differs, send a screenshot.
