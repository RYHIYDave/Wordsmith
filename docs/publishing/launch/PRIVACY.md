# Wordsmith: Privacy

Last updated: [date it is published]

Wordsmith is a game you play on your own phone. It does not collect, keep or share any information about you.

- **No data collected.** The game does not gather personal information, contacts, location, photos, or anything about how you play. It has no accounts, no ads, no analytics and no tracking.
- **What it keeps, and where.** Your saved game, your settings (controls, screen, sound and vibration) and the list of heroes you bought are kept in the game's own storage on your phone. Nothing is sent to us. Uninstalling the game deletes them.
- **Buying heroes.** Three heroes, the Warlock, the Tinkerer and the Brawler, can be bought in the game. On Android, Google Play takes the payment, under [Google's privacy policy](https://policies.google.com/privacy); on iPhone, Apple's App Store does, under [Apple's privacy policy](https://www.apple.com/legal/privacy/). The game never sees your card or payment details. It only asks the store which heroes you own, so they unlock on your phone, and they unlock again if you reinstall.
- **No internet of its own.** The game goes online only through the store, to buy a hero or to check which heroes you own. Everything else works without a connection.
- **No permissions asked.** The game never asks you for a permission. On Android it declares one, vibration, which the phone allows without asking, so it can buzz during play; Google Play's purchase library may add its own billing permission, also never asked. On iPhone it declares none.
- **Children.** The same holds for every player, whatever their age: nothing is collected from anyone.

If this ever changes, this page will be updated before any version of the game that changes it is released.

Questions: write to hannarmanorgames@gmail.com.

---

*Notes for us, not part of the page:*

- **If the ad revive is ever switched on** (`ad_revive.gd` AD_REVIVE, and an `admob` store build): Google's AdMob kit goes into the game and collects the advertising ID, rough location from the network and how ads are seen; the bullets "No data collected", "no ads ... no tracking", "No internet of its own" and "Children" must be rewritten first, the iPhone asks the tracking question, and both stores' privacy answers change from "none" to what AdMob collects.
- Checked against `release/14-dec` at 2f726b3c (this evening's update): the game writes only `user://wordsmith_save.json` (with its `.new` and `.bak`), `user://touch.cfg` and `user://owned.cfg`; no script makes a web request, opens a socket or a web page; no ad, analytics or crash kit is in a normal store build (`ad_revive.gd` AD_REVIVE false); `export_presets.cfg` sets one Android permission, `permissions/vibrate=true` (commit e1f97d9c), for `Input.vibrate_handheld` (`hit_buzz.gd`, `rune_bag.gd`), granted without asking. The store plugins (Google Play Billing, StoreKit) are the only outside contact.
- On the iPhone the shop is still off today (`shop.gd` IOS_SHOP): every hero is free there, and no purchase is made. The page is written for both stores with the shop on; it stays true with it off.
- Changed from the page live today (25 Nov 2026): Apple's App Store beside Google Play; no price named (it said $0.99; the game says $2.99); the settings file named as kept; the permissions bullet rewritten for VIBRATE and the billing library (whether the built app carries the billing permission is not in the files: see PLAY.md, "Not established"); the contact is the game's email.
- The page's own web address is still a blank: the project goes private on launch day, so the page needs a small public home of its own first (README.md).
