# The record stone: the world's list and friends. The plan, one page

2 January 2027. Branch `feat/world-records`. Nothing is live: the page's new part stands behind a switch that is off (`records/world_list.gd`, `ON`).
His words: “a leaderboard that has best global depth and your ranking within that. Friends as well so you can see what they're playing and how deep they've
gotten”; asked whose servers: “Apple's and Google's own”. The picture, with made-up names: `docs/mockups/world_lists/sheet.png`.

## What the player gets

- **MINE | FRIENDS | WORLD** at the right of both tabs. MINE is the page as it is now; only its first tab is called DEEPEST FLOOR in place of MY HEROES.
- **FRIENDS, deepest floor:** each friend's hero, floor and the full names of the three attacks, as they were when that floor was beaten.
- **WORLD, deepest floor:** the six deepest, and beside them the six around the player, with "YOUR PLACE: 4,312 OF 51,870".
- **Daily floor:** today's times, friends or world. PLAY TODAY'S FLOOR stays beside them while it is not beaten.
- **Nothing asks by itself.** No sign-in and no network at the start of the game. The first touch on FRIENDS or WORLD shows one line and a button, CONNECT. Until
  then no record is sent. Without a connection the page shows the player's own records and says in one line what is missing.

## What Apple and Google allow

| | iPhone: Game Center | Android: Google Play Games |
|---|---|---|
| Deepest floor, daily time | Yes. A list can start anew every day by itself | Yes. Google keeps a daily list; it turns at 07:00 UTC, the hour our daily floor turns |
| World list and own place | Yes, up to 100 lines a request | Yes, 25 lines a request. Only players whose Google profile is open to everybody are in it |
| Friends | Yes. Apple asks the player once whether the game may see friends | Yes. Google asks the player once. **Empty until the lists are published** |
| Hero and attacks on a line | One number of 64 bits with each record. Ours need 127, so a second, hidden list carries the other half | 64 letters with each record. Ours need 22 |

- **iPhone and Android are two separate worlds.** No friend or place crosses over. Windows has neither list and keeps MINE.
- 651 words can stand in an attack's name today. The packing has room for 1,022.
- Google advises signing players in as the game starts. We do not, on purpose; Google can switch off its own "make a profile" question, and we do that.

## How it is built

Our own small native part for each phone, not a ready add-on. Of the ready ones, GameCenterKit says it fits Godot 4.7 but leaves out friends and reading lists.
Godot Apple Plugins and Google Play Games Services for Godot may do it; I could read only search results about them, not their code. Our iPhone build already makes one
such plugin from source (the shop's), so the way is known. Google's part adds Google's own library to the app; its size is measured in the first build.

**Not certain until tried on a real phone:** that a hidden Apple list can be read by the game; that Google's library stays quiet until CONNECT; that Apple's signing
step keeps the Game Center permission (our app is archived unsigned first).

## What the owner does

**Apple: probably nothing.** Apple lets our build machine switch Game Center on and make the lists with the key it already has. This is not tried yet, and it needs his
yes, as it changes his Apple account. Apple looks the lists over together with the first public version; in TestFlight they work before that.

**Google: about seven steps, on a computer, in Play Console** (<https://play.google.com/console>). Names of buttons are from Google's own guide.

1. Open **Wordsmith**, then on the left **Grow users > Play Games Services > Setup and management > Configuration**. Choose **No, my game doesn't use Google
   APIs**, type `Wordsmith`, click **Create**.
2. Under **Credentials** click **Configure** and follow the link to Google Cloud. Fill in the game's name and email, add the two permissions `games` and `games_lite`,
   make it open to everybody and publish it. Back in Play Console click **Done**.
3. In a second browser tab open **Test and release > Setup > App signing** and copy the **SHA-1** of the **App signing key certificate** (not the upload key).
4. Back under **Credentials** click **Add credential**, choose **Android**, click **Create OAuth client** and follow the link. Choose **Android**, package name
   `com.wordsmithgame.wordsmith`, paste the SHA-1, click **Create**. Back in Play Console click **Done**, choose the new entry, **Save changes**.
5. Under **Setup and management > Leaderboards** click **Create leaderboard**, twice, and **Save as draft** each time:
   `Deepest floor` (a number, no decimals, larger is better) and `Daily floor` (a time, smaller is better).
6. Under **Setup and management > Testers** add his own Google address and, under **Release tracks**, the test track.
7. Send me the **Project ID** (on the Configuration page) and the two leaderboard IDs. They are not secret.

**Before the lists are open to everybody:** publish the Play Games settings first and the game after. The privacy page and both stores' data forms must change too:
they say today that the game has no sign-in and sends nothing. I write the new texts; he pastes them.

## His word is needed on

1. The look of the page (the picture).
2. May the build machine use his Apple key to switch Game Center on and make the lists?
3. Two lists first, as planned. A world list for each of the twelve heroes can come later: it means twelve more lists in each store.

Sources: Apple, [GKLeaderboard](https://developer.apple.com/documentation/gamekit/gkleaderboard),
[friends](https://developer.apple.com/documentation/gamekit/connecting-players-with-their-friends-in-your-game),
[lists](https://developer.apple.com/documentation/gamekit/encourage-progress-and-competition-with-leaderboards),
[making lists by key](https://developer.apple.com/documentation/appstoreconnectapi/game-center-leaderboards). Google,
[leaderboards](https://developer.android.com/games/pgs/leaderboards), [friends](https://developer.android.com/games/pgs/android/friends),
[sign-in](https://developer.android.com/games/pgs/android/android-signin), [setup](https://developer.android.com/games/pgs/console/setup),
[LeaderboardsClient](https://developers.google.com/android/reference/com/google/android/gms/games/LeaderboardsClient) and
[scoreTag](https://developer.android.com/games/services/web/api/rest/v1/scores/submit) (these two read only as search results).
