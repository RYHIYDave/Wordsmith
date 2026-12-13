# Launch audit, 13 Dec 2026: the app as a product (shipping)

His words, 13 Dec 2026: “Really dig deep.  I need to know.” This part covers what the stores and the law ask, and what is not
there. Base: `main` at 88f6d436. Nothing in the game was changed. Tables: `docs/audit/2026-12-13/shipping/`.

Grades: BLOCKER / BAD / WEAK / POLISH. Fix size: S (under an hour) / M (a few hours) / L (a day or more).

## 1. The ten worst

| # | Finding | Grade | Fix | Needs |
| --- | --- | --- | --- | --- |
| 1 | No privacy policy anywhere: no web page is recorded, and the game has no link to one. Both stores ask for one. | BLOCKER | S (Build) + S (him) | him (the page), Build (the link) |
| 2 | The iPhone app can't go on the App Store as it is: every hero is free there (the iPhone shop is off), and no screenshots exist at Apple's iPhone sizes. | BLOCKER (iPhone) | M | his decision (yes to RESTORE), Art (shots), him |
| 3 | The app is now 1.15 GB on Android and 1.3 GB on iPhone. That's nearly double the 601 MB of 25 Nov, and 385 MB short of Google's limit for one asset pack. Measured cuts would bring it to about 0.72 GB (section 2a). | BAD | M to L | Build, his decision |
| 4 | Floors 1 and 2 each load their stairwell film as one picture 9,805 pixels tall, about 160 MB in graphics memory. Phones whose graphics chip can't take a picture over 8,192 pixels may fail to show it. | BAD (BLOCKER if confirmed on such a phone) | M | Build |
| 5 | Buying a hero gives a word of power (Hexing, Smoking, Charging). His rulebook forbids that (“no words … for money”), and the store text says “Money never buys power”. | BAD | S (text) or M | his decision, Words |
| 6 | No credits screen. Godot's licence notice and its third-party notices aren't in the game; neither are the plugins' (billing, StoreKit, AdMob). Godot's licence asks for them. | BAD | M | Build, Words |
| 7 | Where the music and voices came from is written down, but not on what terms. The music is his, made in Suno, and his plan isn't recorded. The sounds are ElevenLabs': today the account is on “starter”, a paid plan. | BAD until confirmed | S | him |
| 8 | A release build still obeys every test switch on its command line. `--shop=fake --owned=warlock,tinkerer,brawler` opens all three paid heroes and gives their words. On Android, whether a player can pass switches is still to confirm. | WEAK (BAD if confirmed) | S | Build |
| 9 | The save file is written over in place, with no safe copy. If the app is killed mid-write, the file is left unreadable and the game starts empty: Lexicon, stash and hero gone. | BAD (rare) | S | Build |
| 10 | After launch he's blind: no version shown in the game, no way for a player to write to him, no crash reports on Android beyond what Play Console collects by itself, and no way to switch off a broken feature without a new build. | WEAK | S to M | Build, him (an email) |

## 2. Every finding

### 2a. The package (size, memory)

| Finding (plain) | Evidence | Grade | Fix | Needs |
| --- | --- | --- | --- | --- |
| The Android download has grown to 1.15 GB. Already known as 733 MB; it's bigger now. | Artifact `Wordsmith-for-Google-Play-16` (run 16, main 88f6d436, 13 Dec): 1,151,068,447 bytes. Job log: base module 27.3 MB, `assetPackInstallTime` 1,114.7 MB packed / 1,317.5 MB unpacked. History in `shipping/package_sizes.tsv`: 601 MB (run 1, 25 Nov), 760.6 MB (run 11, 11 Dec), 1,146.5 MB (run 15, 11 Dec). | BAD | M to L | Build |
| How the bundle is built is sound: one base module plus Godot's own install-time asset pack, so the base stays under Play's 200 MB. But the whole game sits in that one pack: 1,114.7 MB of the 1.5 GB a pack may hold (Google's per-pack limit as godot/README.md line 1486 records it; to confirm on Google's “Play Asset Delivery” page). One more art round of the facings' size (+257 MB) would leave little room. | android.yml log; `export_presets.cfg` preset.1 `export_format=1` (.aab), `export_filter="all_resources"` | BAD | L (split into fast-follow packs, or cut) | Build |
| The iPhone app is 1.3 GB. Apple has no limit at that size (4 GB uncompressed is Apple's ceiling, to confirm), but iPhones ask before downloading anything over 200 MB on mobile data unless the player has changed that setting (to confirm on Apple's page). | ios.yml run 72 log: `Wordsmith.pck` 1,317,644,440 B (line 458), `Wordsmith.app` 1.3G (line 535) | BAD (same cause as above) | as above | Build |
| Every picture is stored without compression and sits in graphics memory at its full 4 bytes a pixel. All 9,327 picture imports are “Lossless”, none use the phone's compressed formats (`import_etc2_astc=true` in project.godot does nothing for them). | `grep compress/mode=` over the .import files: 9,327 × `compress/mode=0`. `shipping/pixels.tsv`: monsters 24.4 GB if every frame were loaded at once, looks 9.0 GB, heroes 7.5 GB (the game loads only what's near: godot/README.md 1292-1310). | WEAK (works, but sets the memory floor) | L | Build, Art (to check the look after compression) |
| 25 pictures are over 4,096 pixels on a side, 6 of them over 8,192: the floor 1 and 2 stairwell films (`looks/floor1v4_stair.png` 4096×9805, 160.6 MB in graphics memory; its layings `_n1`, `_n3`; `floor2v3_stair` 4096×8407 and its layings). They're loaded whole as one texture (`scripts/stairs.gd` line 176). Phones whose GPU caps textures at 8,192 may not draw them. | `tools/audit/shipping_pixels.py` (tail of `shipping/pixels.tsv`) | BAD (BLOCKER if confirmed) | M (cut each film into sheets) | Build |
| Memory a floor needs: measured on the computer only. In town Godot holds 194 MB; floor 9 back at its start 623 MB (999 MB before a mend). No phone measurement, and no smallest phone is named anywhere, so neither store listing can say what the game needs. | godot/README.md lines 1294-1310 (`--only=memfloors`) | WEAK | M (a phone run) | Build, him (a phone) |
| Old floor looks that today's switches never lay still ship: 17 sets, about 135 MB before packing (floor1, floor1v2, floor3/3v3, floor4/4v3, floor5/5v3, floor6, floor7/7v2, floor8/8v2, floor10/10v2, floor19, the old camp). Each is listed with the line that replaces it. | `shipping/not_laid_floors.tsv`; main.gd lines 901, 917-925, 946, 1006-1016 | WEAK | S to cut, after one run logs every file opened | Build |
| The test scripts ship in every app: 188 `check_*`, `film_*` and `ci_*` scripts (3.5 MB) and `godot/checks/` (676 KB). The export filter only leaves out `*_check.json` and `assets/words/check.json`. | `export_presets.cfg` `exclude_filter`; `ls scripts/check_*.gd film_*.gd ci_*.gd \| wc -l` = 188 | POLISH | S | Build |
| WHAT WOULD BRING THE 1.15 GB DOWN, measured (`tools/audit/shipping_shrink.py`, a random sample of 300 pictures per folder, seed 13): (a) the old floors not laid today, about 135 MB before packing (`shipping/not_laid_floors.tsv`; confirm with a logged run); (b) the floor looks as lossy WebP (quality 85): 420.9 MB -> about 237 MB (-184 MB); (c) the Swamp Colossus's sheets the same way: 126.2 MB -> about 37 MB (-89 MB); (d) the music at 128 kbps in place of its 192 kbps (all 33 tracks are 48 kHz stereo Vorbis at 192 kbps nominal, 57 MB): about -19 MB; (e) the test scripts, about -4 MB. Together about -430 MB, so roughly 1.15 GB -> 0.72 GB. WHAT WOULD NOT HELP: the monsters' and heroes' sheets are already small PNGs, and lossy WebP makes them BIGGER (monsters 225%, heroes 321% of today in the sample); zipping the JSON adds little, since the bundle already zips it (1,317.5 MB unpacked -> 1,114.7 MB packed). The phones' own compressed formats (ETC2/ASTC) would cut graphics memory 4 to 8 times, but would make the download bigger, not smaller. The sides that could be mirrors are the facings (about 257 MB), which he chose to keep (“Keep it all”) and his art rulebook draws as true sides, never mirrored; his to reopen, not a cut to make. Unused monster and hero sheets couldn't be proven unused: their names are built in code (`reflection_%d`, `<class>-<weapon>`), so `shipping/folders.tsv`'s counts of “scripts naming it” are a lower bound, not proof. Lossy pictures change how they look: pictures first, art's yes. | measured | BAD (the size itself) | M to L | Build, Art, his decision |

### 2b. The settings

| Finding (plain) | Evidence | Grade | Fix | Needs |
| --- | --- | --- | --- | --- |
| Android version numbers do rise with every build, as Play requires (code = the run number, name `1.0.<run>`). If the workflow is ever renamed or remade, its run numbers start again at 1 and Play will refuse the upload. | android.yml step “Each build its own number”; run 16 log line 468 “Android version code 16 name 1.0.16” | POLISH | S | Build |
| The iPhone's build number rises (the run number), but its version stays “1.0” forever. Once 1.0 is out, Apple won't take a second version until that number goes up. | ios.yml: only `application/version` is replaced; `short_version="1.0"` in `export_presets.cfg` | WEAK | S | Build |
| Apple's warning on tonight's upload: “Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27”. | ios.yml run 72 log | WEAK (dated) | S | Build |
| A release build still obeys every command-line switch: 448 `_arg(...)` readings in main.gd and others in other scripts, none gated by `OS.is_debug_build()` (grep finds no such guard). Among them: `--shop=fake` (a purchase goes through at once), `--owned=<classes>` (shop.gd lines 117-121), `--classwords`, `--adrevive=1`, `--only=<check>`, `--level*`, `--delve`. On Windows anyone can pass them, but nothing is sold there. On Android, Godot reads launch switches from the start intent (the extra `command_line_params`, as I know Godot's Android code); a player with a USB cable and `adb` could start the game so. To confirm on a phone. With `--shop=fake` a Warlock run is kept in the save (it's saved as any run; nothing checks ownership on load: `locked(` is read only in class_cards.gd line 168). | `grep -c '_arg("'`; shop.gd `_ready` | WEAK (BAD if confirmed) | S (ignore switches when not a debug build) | Build |
| What's owned is kept in a plain text file (`user://owned.cfg`). On Android it lives in the app's private folder (needs root to edit), and Google Play's answer replaces it at every start (play_shop.gd `_on_owned` → shop.gd `_owned_now`). An edited file holds only while Play can't be reached. Fine. | shop.gd `_load`, `_save`; play_shop.gd | fine | | |
| No Android permission is asked beyond what the plugins add. The preset sets none; the billing library adds Google's BILLING permission. No dangerous permissions. | `export_presets.cfg` preset.1 has no `permissions/` lines | fine | | |
| Godot's own start-up splash isn't set, so Godot's default image shows first, then the studio film (`assets/splash/*.ogv`). | project.godot has no `boot_splash` keys | POLISH | S | Build, Art |
| On Windows the game writes a log file to the player's disk (Godot's default for desktop, to confirm), and on phones 106 `print(` calls in main.gd alone write to the system log. | `grep -c "print(" scripts/main.gd` | POLISH | S | Build |
| The project's description still reads “Wordsmith in Godot: the port of the TypeScript game (branch godot/port).” Players don't see it. | project.godot line 13 | POLISH | S | Build |

### 2c. Money

| Finding (plain) | Evidence | Grade | Fix | Needs |
| --- | --- | --- | --- | --- |
| Buying the Warlock, Tinkerer or Brawler gives a word of power usable by any hero: Hexing goes into the player's words and drops from floor 1; Smoking and Charging exist only for owners. His rulebook's rule 5 says “money never buys power”, and its shop part says “no words … for money”. The store's full description (CLOSED_TEST.md I.9) says “Money never buys power”. The rulebook wasn't changed when he picked it on 11 Dec. | class_words.gd lines 1-30; docs/gameplay/RULEBOOK.md lines 39, 467-475 | BAD | S (rulebook and store text) or M (change the rule) | his decision, Words |
| Android purchases are well handled: prices come in the player's own money from Google (`formatted_price`). A refund is taken back at the next start, a reinstall or new phone gets its heroes back at the start, a purchase is acknowledged and acknowledged again if that failed, and offline the last known list is kept. | play_shop.gd | fine | | |
| Until Google answers (or always, if the phone is offline), the card shows the fixed text “$2.99”, even to a player who pays in euros. | shop.gd `PRICE`, `price()` | POLISH | S | Build |
| A purchase left pending (paid later in cash, say) closes the sheet with no word to the player; the hero unlocks once it goes through. | play_shop.gd `_take` returns nothing unless PURCHASED; `_on_bought` → `let_go()` with no reason | POLISH | S | Build, Words |
| Android has no RESTORE button. Google doesn't ask for one; owned heroes come back at every start. | shop.gd `can_restore` (iPhone only) | fine | | |
| No purchase is checked by a server, so a hacked copy can unlock heroes. Normal for a game this size. | no network code: grep for HTTPRequest/HTTPClient/WebSocket finds nothing | POLISH | L | his decision |
| The iPhone shop is built and off, so every hero is free on the iPhone (already known). Against App Review: a RESTORE button is there (Guideline 3.1.1, to confirm), the shop names only “The App Store”, and review notes and review pictures are drafted (IOS_SHOP.md part D; `docs/publishing/ios_shop/*.png`, 1920×1080). It has been tested only against a stand-in for Apple. | shop.gd `IOS_SHOP := false`; apple_shop.gd; fake_storekit.gd | BLOCKER for the iPhone release (known) | S (switch) + his steps | his decision, him |
| The “no ads” pass and the ad revive are built and off (already known). AdMob's IDs are Google's test ones, put in only by the workflows' `admob` switch. The consent message and Apple's tracking line are built. The forms that change are drafted (ADMOB.md part G), and so is the policy's AdMob part (CLOSED_TEST.md I.1). Not yet drafted: the new Data safety answers, Apple's App Privacy details with AdMob, and the Advertising ID declaration (ADMOB.md G: “Claude sends the new answers then”). | ad_revive.gd line 28 `AD_REVIVE := false`; android.yml / ios.yml admob steps | WEAK (waits on his account) | M | him, Build |
| Nothing is sold that his rulebook forbids, apart from the class words above. No loot boxes, no timers. The pass gives only what a watched ad gives (REVIVE_RULE_DRAFT.md). The revive rule itself is still a draft, not in his rulebook. | REVIVE_RULE_DRAFT.md | fine (draft waits on his yes) | | |

### 2d. The stores' other rules

| Finding (plain) | Evidence | Grade | Fix | Needs |
| --- | --- | --- | --- | --- |
| No privacy policy exists yet as far as the repo shows: CLOSED_TEST.md part B tells him how to make one in Google Sites, and no address is written anywhere. Inside the game there's no link (PLAN.md step 3, “Claude: a link to the privacy policy inside the game too”: not done; `grep -i privacy` over the game's scripts finds only a comment in admob_ads.gd). Google requires a policy in Play Console's App content, and Apple requires a policy address for every app (both to confirm on the stores' pages). | grep; PLAN.md §4 | BLOCKER | S + S | him, Build |
| Data deletion: the game collects nothing and sends nothing. It has no network code of its own, no accounts and no sign-in, so Google's account-deletion rule doesn't apply. The drafted policy says so (“Uninstalling the game deletes it”). | grep for network classes: none | fine | | |
| Age rating answers are drafted and match the game as written: fantasy violence, a little blood, mild fear, in-app purchases, no gambling, no chat (CLOSED_TEST.md I.4). Apple's questionnaire answers aren't drafted (PLAN.md iPhone step 4: “Claude drafts”). | CLOSED_TEST.md I.4 | WEAK | S | Words |
| Target audience 13 and over is drafted, so the children's rules for ads don't apply (CLOSED_TEST.md I.5). | | fine | | |
| The closed test: SET UP IN PLAY CONSOLE, UNDER 12 TESTERS (his answer to the dispatcher, 13 Dec 2026: “Set up, under 12 testers”), so the 14 days are not counting yet. The repo itself records no tester count, start date or upload. THE EARLIEST PUBLIC DAY ON ANDROID: the day the 12th tester opts in is day 0; he can apply for production on day 14 (if all 12 stay in); Google's answer takes up to about 7 days (a third-party guide, CLOSED_TEST.md H.5, not confirmed with Google); then the production release's own review. So about day 15 at the very earliest, more likely day 15 to 21+. With the 12th tester today (13 Dec), applying on 27 Dec, public at best around 28 Dec, likely by early January. The file it names, run 11 (760 MB, 11 Dec), is five builds old, and GitHub deletes it after 30 days (by 10 Jan 2027). Google's rule for his new personal account: 12 testers opted in for 14 days in a row before he can apply for production (to confirm on Google's page). | grep “closed test” in handoff and NEXT_VERSION: nothing; artifact list | BLOCKER for the Android launch until done | n/a (14 days of waiting) | him |
| Store listing for Google: name, short description (70 characters, under the 80 limit), full description, a 512 icon (RGBA PNG), a 1024×500 feature graphic and six 1920×1080 phone shots are all made. No tablet shots and no video, both optional (to confirm). The shots were taken on or before 11 Dec, so heroes and monsters redrawn after that look older in them. | `docs/publishing/store/`, sizes read with PIL | WEAK | S | Art |
| Store listing for Apple: nothing at Apple's sizes. Every shot is 1920×1080, and Apple wants iPhone shots at its own sizes (for example 2868×1320 sideways for the 6.9-inch size, to confirm in App Store Connect). The iPhone build is iPhone-only (`targeted_device_family=0`), so no iPad shots are needed. No App Store subtitle, keywords, promotional text or App Review notes for the app itself are drafted (only for the in-app purchases). | `export_presets.cfg` preset.0 | BLOCKER (iPhone) | M | Art, Words |
| Export compliance is answered in the build itself (`ITSAppUsesNonExemptEncryption` false, ios.yml), so App Store Connect asks no encryption question. On Google, it's the “US export laws” box at app creation (CLOSED_TEST.md C.8). | ios.yml step “His team and this build's number” | fine | | |
| Apple's app icon is 1024×1024 with no transparency (RGB), as Apple asks. Android has a 192 icon plus adaptive foreground, background and monochrome at 432. | PIL on `godot/assets/app_icon/` | fine | | |
| Orientation: sideways, turning with the phone (`window/handheld/orientation=4`). Name: “Wordsmith” on both phones (`package/name`, `config/name`). Bundle id `com.wordsmithgame.wordsmith` on both. | project.godot, export_presets.cfg | fine | | |
| Android API: target 36 (Android 16), minimum 24 (Android 7), arm64 only (run 16 log lines 552-554). Play's yearly target rule is met, to confirm against Play's page for 2026. Play also requires 16 KB memory pages for apps targeting Android 15 and up; whether Godot 4.7.2's and the plugins' native parts pass is to confirm in Play Console's bundle explorer. | run 16 log | WEAK (to confirm) | S | him (Play Console), Build |
| The iPhone's minimum iOS isn't set in the preset, so it's Godot's default (to read from the Xcode project). | export_presets.cfg preset.0 | POLISH | S | Build |
| AI disclosures: the store forms drafted here don't mention that the sounds and voices are AI-made (ElevenLabs) or that the music was made with Suno. Google Play asks about AI-generated content mainly for apps that generate it for users (to confirm). Steam asks of every game; Steam isn't planned (PLAN.md). | docs/publishing/*.md | POLISH (to confirm) | S | Words, him |
| Out of date in docs/publishing: PLAN.md still has the $0.99 rows (“His answers” row 2 and “Why $0.99, not $1.99”; §6 question 2: “our decision: $0.99”) beside the $2.99 that replaced them. CLOSED_TEST.md says “the download is about 760 MB” (now 1.15 GB) and names run 11 as the file. android.yml's comment “so the bundle's base stays under Play's 200 MB” is still right. | PLAN.md lines 15-30, 175-180; CLOSED_TEST.md “Before you start” and E.1 | POLISH | S | Words |

### 2e. Credits and licences

| Finding (plain) | Evidence | Grade | Fix | Needs |
| --- | --- | --- | --- | --- |
| No credits screen, and none of the notices ship. Godot is MIT-licensed and asks that its copyright and licence notice ship with every copy. Godot's docs (“Complying with licenses”) also list its third-party parts (FreeType, mbedTLS and others) to credit. Not in the game. Also MIT and not credited: Godot's Google Play Billing plugin 3.3.0 (android.yml), hrk4649/godot_ios_plugin_iap (ios.yml, “MIT” in its comment), and Poing Studios' AdMob plugin 5.1.0 (MIT, only with the admob switch). | grep for credits/licen/copyright/Godot Engine over game scripts: none | BAD | M | Build, Words |
| The fonts are the game's own bitmap fonts (`assets/font/normal.png`, `small.png`), so no font licence is needed. | `ls godot/assets/font` | fine | | |
| Music: “His six songs, made by him in Suno” (godot/assets/sound/README.md line 441, and his five more in the web game's README line 586). Suno lets songs be used commercially only if made on a paid plan, as I know its terms (to confirm on Suno's page). His plan isn't recorded. | READMEs | BAD until he confirms | S | him |
| Sounds and voices from ElevenLabs (bosses' lines in eleven_v4 library voices: godot/README.md lines 983-994 and 1657; the 28 new sounds of 12 Dec: docs/sound/new_batch_takes/README.md). His ElevenLabs account read today is on the “starter” plan, active. Paid plans include a commercial licence, as I know ElevenLabs' terms (to confirm, and confirm it was paid when each was made). The repo records none of this. The rest of the sounds were “made by the same chain as the combat sounds” or by the game's own synthesizer (`tools/godot_voices.mjs`), and nowhere does it say whose chain that is. | READMEs; ElevenLabs account plan (read with his connector) | BAD until written down | S | him, Sound |
| His rule “original designs only”: nothing found against it in this area. The app's name, icon and store art are the game's own. | | fine | | |

### 2f. After launch

| Finding (plain) | Evidence | Grade | Fix | Needs |
| --- | --- | --- | --- | --- |
| iPhone crash reports: `ios_crashes.yml`, run by hand, reads the TestFlight crash reports his phone shared and prints what crashed (no personal details). It has never been run (the Actions API lists no run). It only reads TestFlight's shared reports, not App Store players' (those come in Xcode's Organizer). | `gh api …/workflows/ios_crashes.yml/runs`: empty | WEAK | S | Build |
| Android crash reports: nothing of the game's own. Play Console's Android vitals collect crashes and “app not responding” by themselves, once the game is on Play. | no crash code in scripts | POLISH | | |
| No analytics of any kind (nothing is sent). Fine for privacy, but he won't know where players stop. | grep: no network code | POLISH | his decision | his decision |
| No way for a player to report a bug or write to him from the game. The store listing carries the game's email once he picks one (CLOSED_TEST.md A.2). | grep | WEAK | S | Build, him |
| No version shown anywhere in the game, so a player's report can't say which build. The window title shows the branch and commit only in the editor (main.gd `_copy_name`). | main.gd lines 3037-3060 | WEAK | S | Build |
| Updates reach players through the stores. The save lives in `user://` and survives an app update. But it's read only if its version number is exactly 1 (`save.gd` `read`: `int(d.get("v", 0)) != V` returns nothing), and there's no upgrade path: a future save version would throw away every old save. | save.gd lines 199-206 | WEAK | S | Build |
| The save is written straight over the old file (`FileAccess.open(PATH, WRITE)`, then `store_string`), not written beside it and swapped in. A kill or power loss mid-write leaves a broken file, and the game then reads “no save”: hero, Lexicon and stash gone. | save.gd lines 189-196 | BAD (rare) | S | Build |
| No way to turn off a broken feature without a new build: every switch is a constant in the code, and the game reads nothing from the internet. A fix goes through store review (Google: hours to days; Apple: often a day). | grep: no network code | POLISH | his decision | his decision |

## 2g. Where each store step stands (PLAN.md §4, as far as the repo shows)

| Step | Who | State |
| --- | --- | --- |
| Android 1. Answer the five questions | him | DONE (10 Dec) |
| Android 2. Closed test, 12 testers, 14 days | him | SET UP, UNDER 12 TESTERS (his answer, 13 Dec): the 14 days start when the 12th opts in |
| Android 3. Privacy policy link in the game | Build | NOT DONE |
| Android 4. Payments profile and tax | him | no record |
| Android 5. Products hero_warlock, hero_tinkerer, hero_brawler at $2.99 | him | no record (the game asks for these ids: shop.gd PRODUCTS) |
| Android 6. AdMob in the app, switch off | Build | DONE (built 11 Dec; in the workflows behind `admob`) |
| Android 7. AdMob account, ad units, consent message | him | no record (the game still has Google's test ids) |
| Android 8. Policy's AdMob part, new form drafts | Build | policy part drafted; Data safety and Advertising ID answers not drafted |
| Android 9. App content forms with ads; store listing pictures | him / Art | listing drafted for the closed test |
| Android 10. Fixes from testers | Build | ongoing |
| Android 11. Apply for production after 14 days | him | not yet possible |
| Android 12. Release | him | waits on the above |
| iPhone 1. iPhone shop with RESTORE | Build | built, OFF (waits on his yes to the picture) |
| iPhone 2. AdMob on iPhone, tracking question, consent | Build | built, behind `admob` |
| iPhone 3. Paid Apps agreement, banking, tax, Small Business Program | him | no record |
| iPhone 4. Products, App Privacy, age rating, policy link, listing | him (Claude drafts) | IAP texts drafted; App Privacy, age rating and listing not drafted; no iPhone-sized shots |
| iPhone 5. TestFlight purchase test | him | waits on step 1 |
| iPhone 6. Submit for App Review | him | waits |

**What only he can do, in order:** (0) FIRST: get the closed test to 12 or more opted-in testers (15 to 20 is safer), with a current bundle uploaded (run 11's is five builds old and expires by 10 Jan 2027); every Android launch date counts from that day (earliest public about 15 days after); (1) pick the game's email and make the privacy policy page (CLOSED_TEST.md B), then send its address; (2) create the app in Play Console and fill the first forms (C, D); (4) make the three products in Play Console (F2); (5) the payments profile and tax; (6) confirm his Suno plan for the songs and his ElevenLabs plan for the sounds; (7) say yes or no to the class words against rule 5 and the store text; (8) say yes to the RESTORE picture, then in App Store Connect: Paid Apps agreement, banking, tax, Small Business Program, the three products (IOS_SHOP.md A to D), then test on TestFlight (E); (9) when he wants ads: the AdMob account, units and consent message (ADMOB.md), then the changed forms; (10) after 14 days, apply for production; then release.

## 3. Checked and fine

- Android bundle format: an .aab with a 27.3 MB base and an install-time asset pack. Signed with his upload key (the repository secret PLAY_UPLOAD_KEY, never printed; the run 16 log says “his”).
- Android version code and name rise with every build. The iPhone build number rises with every build.
- Android target API 36, minimum 24, arm64. No extra permissions.
- Bundle ids match on both phones. App name “Wordsmith”. Sideways orientation. Every icon at the sizes the presets ask; Apple's has no transparency.
- Export compliance answered in the build (ios.yml).
- Only main goes to TestFlight; secrets are masked and the key file is removed after use (ios.yml, android.yml).
- Plugins pinned: Poing AdMob by sha256, the iPhone purchase plugin and Godot's source by commit. Google's billing plugin is pinned by tag (3.3.0) only, not by hash (POLISH).
- Android purchase flow: local prices, acknowledge, refund at next start, reinstall and new phone, offline, failure message.
- iPhone purchase flow (off): finish only after granting, refunds revoked, RESTORE with its messages, no-network message.
- The no-ads pass and the ad revive are off and invisible; the game asks the stores about `no_ads` only when the revive is on.
- No network code of the game's own, so the “no data collected” answers hold for the game as it is.
- Saves survive app updates (`user://`). Uninstall deletes them (`retain_data_on_uninstall=false`), as the drafted policy says.
- Fonts are the game's own. No sale breaks the rulebook apart from the class words.
- Windows build: not for sale, unsigned (the readme it ships with says so).

## 4. Could not check, and why

- **Google's and Apple's own pages** weren't opened for this audit. Every store rule above marked “to confirm” is the rule as I know it: Play's 1.5 GB per asset pack and 4 GB in all; the 16 KB page rule; the 12-tester, 14-day test; privacy policy required; Apple's 200 MB mobile-data prompt and 4 GB size; App Review 3.1.1's restore; Apple's screenshot sizes; Suno's and ElevenLabs' commercial terms.
- **Whether a released Android app takes launch switches** (the `command_line_params` extra): not tried on a phone. It needs a phone with USB debugging and the release build.
- **Whether the 9,805-pixel stair films fail** on a GPU limited to 8,192: no such phone here. It needs a run on a low-end Mali-GPU phone, or a check of `GL_MAX_TEXTURE_SIZE` there.
- **Memory on a real phone**, and so the smallest phone that can run the game: the only numbers are from the computer (godot/README.md).
- **Whether the old floor looks are truly never opened**: traced through main.gd's switches only, not by a logged run. `campclear` may borrow `camp` pictures (packed.gd `same`).
- **Unused monster and hero sheets**: names are built in code, so a search can't prove a sheet unused.
- **What's in Play Console and App Store Connect** (products, forms, testers, the closed test): not visible from the repo.
- **The game wasn't run** for this audit (no import, no playtest).

## 5. How it was checked (to run again)

From the repository root, on `audit/shipping`:

```
python3 tools/audit/shipping_folders.py > docs/audit/2026-12-13/shipping/folders.tsv     # what fills godot/assets, by folder
python3 tools/audit/shipping_pixels.py  > docs/audit/2026-12-13/shipping/pixels.tsv      # graphics memory per folder, the biggest pictures (needs Pillow)
python3 tools/audit/shipping_shrink.py   # lossy WebP on a sample of 300 per folder (about 10 min)
find godot/assets -name '*.import' -exec grep -h '^compress/mode=' {} + | sort | uniq -c     # all Lossless
gh api 'repos/ryhiydave/wordsmith/actions/artifacts?per_page=30' --jq '.artifacts[]|[.name,.size_in_bytes,.created_at]|@tsv'
R=<run id>; J=$(gh api repos/ryhiydave/wordsmith/actions/runs/$R/jobs --jq '.jobs[0].id'); gh api repos/ryhiydave/wordsmith/actions/jobs/$J/logs > run.log
grep -nE 'MB packed|version code|targetSdk|minSdk|Wordsmith.pck|Wordsmith.app|warning:' run.log
grep -n '_arg("' godot/scripts/*.gd | wc -l; grep -n 'is_debug_build' godot/scripts/*.gd      # switches, and no release guard
grep -rniE 'privacy|credits|licen|copyright|Godot Engine' godot/scripts/*.gd | grep -v check_  # no policy link, no notices
grep -lE 'HTTPRequest|HTTPClient|WebSocket|StreamPeerTCP' godot/scripts/*.gd                    # no network code
```

Read whole: docs/publishing/ (PLAN, CLOSED_TEST, IOS_SHOP, ADMOB, REVIVE_RULE_DRAFT, store/, ios_shop/), godot/export_presets.cfg,
godot/project.godot, the four workflows, .github/ios_build.txt, shop.gd, play_shop.gd, apple_shop.gd, save.gd (write and read),
class_words.gd (header), ad_revive.gd (switch). Logs read: Android run 16 and iPhone run 72 (both 13 Dec, main 88f6d436).

**Outside my area, tripped over:** none of note beyond the stair films' size (performance and art helpers may want it).
