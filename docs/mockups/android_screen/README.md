# Android's screen fitted (ANDROID_FIT, OFF)

His words, 13 Dec 2026, on an Android phone: “Android screen is getting cut off in the corners and the inventory proportions are wrong”.

Each picture is the phone's own pixels, sized as the phone sizes the game (`--touchfit=1`). Red: the rounded corners and a camera
hole at the left short edge (assumed sizes below, not measured on a phone).

- `01_…`: 1600x720, 2340x1080, 2400x1080, 2640x1080. Before and after, in play and on the gear screen.
- `02_…`: 3120x1440, 3200x1440, a folding phone's inner screen 2176x1812, a 16:10 tablet 2560x1600.
- `03_…`: 2400x1080 turned over: the camera on the other side.
- `04_…`: the iPhones 1334x750, 2532x1170 and 2796x1290 with the switch off and on: unchanged.

Before, on every phone with rounded corners (all but the tablet): the small map's top right, the swipe plate's bottom right
and the gear screen's DONE under the corners; on the 1440p phones the gear screen's RUNES too. Turned over, the place's
name under the camera. On the folding phone the gear screen was only 362 game pixels wide: TALENTS under DONE, the stats
column gone, the bag's last cells past the screen's edge.

After: both sides kept in by the larger of the camera's band and 0.55 of the corners' radius (top and bottom as before), and
where the game less those sides would be under 420 game pixels wide, the next smaller scale. The phones keep their size;
the folding phone and the 16:10 tablet are drawn at 4 screen pixels a game pixel where they were 6, so everything there is a third smaller.

Assumed: corner radius 0.1 of the short side (72 px at 720, 108 at 1080, 144 at 1440, 90 on the fold, 64 on the tablet); the
camera's band as Android reports it, 70/100/130/90 px. A real phone's own radius is not read (the engine does not pass it on).

Turned on by `ANDROID_FIT := true` in `godot/scripts/android_fit.gd`; `--androidfit=1 --android=1` for a run on a computer.
Check: `--only=androidscreen --touchfit=1 --phone=WxH --safe=L,0,R,0 --corner=R --hole=D`.
