# Android tablets and folding phones: the game as release/14-dec draws them

The launch audit's `tablet` (D18): on a 4:3 tablet and an unfolded foldable the gear screen's parts overlapped and ran off its
edge. The audit saw the game before ANDROID'S SCREEN FITTED (android_fit.gd) went in. That is ON in release/14-dec, and it takes
the next smaller whole scale where the game would be under 420 game pixels wide; so these screens are now drawn smaller:

- folding phone 2176x1812: 544 x 453 game px (was 368 x 306 at 2208x1840 in the audit)
- tablet 16:10 2560x1600: 640 x 400 game px
- tablet 4:3 2048x1536: 512 x 384 game px (was 341 x 256)

Each sheet, left to right, top to bottom: in play; the gear screen's GEAR, ATTACKS, STATS and TALENTS pages; the pause panel; the
wordsmith; the start screen. Made by `--only=androidtablet --touchfit=1 --android=1 --phone=WxH` (check_android_tablet.gd).
Nothing overlaps or runs off at any of the three. Taller than a phone, the gear page leaves room under its stats and the talent
tree is drawn long.
