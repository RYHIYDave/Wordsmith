# The loading screen: his mark instead of the engine's (15 Dec 2026)

**What changes:** while the game loads, the screen shows the Hannar Manor Games house and name on the splash's cream white,
instead of the Godot engine's grey logo. The picture is the splash film's own frame at 1.8 seconds, the first frame where the
film has faded up whole. The house is in the same place and at the same size as the film then draws it, at least on phones.
Nothing new was drawn; the picture is cut from the film itself.

Branch `fix/boot-logo`. A project setting can't be switched on and off while the game runs, so the branch itself is the switch:
it goes in only at his yes.

## The pictures

Pictures 1 to 3 are frames filmed from a real run of the game here (a computer, not a phone). Pictures 4 and 5 can't be filmed
here, because a phone's own first screen is drawn by the phone before the game starts. So they are composed the way each phone
draws them, from the engine's own files, and are labelled "composed".

| File | What it shows |
|---|---|
| `1_first_frame_today_phone_1266x585.png` | Today: the very first frame, at the phone's size. The engine's logo on grey. |
| `1_first_frame_after_phone_1266x585.png` | After: the very first frame. His house and name on cream. |
| `2_handover_today_phone.png` | Today: from the last loading frame on, every 0.3 s, until the splash film is fully up. |
| `2_handover_after_phone.png` | After: the same moments. |
| `3_shapes_loading_and_film.png` | A tall phone (20:9), the phone (1266x585) and a tablet (4:3). Each row shows today's loading screen, the new loading screen, and the splash film once it is up. |
| `3_loading_after_tall.png`, `3_loading_after_phone.png`, `3_loading_after_tablet.png` | The new loading screen at each shape, full size. |
| `4_android_system_splash_today_composed.png` / `_after_composed.png` | Android 12 and later: the phone's own splash, shown before the game starts. |
| `5_iphone_launch_today_composed.png` / `_after_composed.png` | The iPhone's launch screen. |
| `5_ipad_launch_today_composed.png` / `_after_composed.png` | The iPad's launch screen. |

## What is seen, in order

**Today:** the engine's grey logo the whole time the game loads (about 15 to 22 seconds here, with three games loading at once).
Then black for about half a second. Then the splash film fades up from black.

**After:** his house on cream the whole time the game loads. Then black for about half a second. Then the film fades up from black
to the same picture.

## Is there a jump at the hand-over?

**Size and place, on phones: none.** On the phone and on the tall phone, the house is the same size and in the same place in the
loading screen and in the film (`3_shapes_loading_and_film.png`, top two rows).

**Colour: yes, a dip to black.** The film itself starts black and fades up over 1.5 seconds (that is how it was made, and his
pick). So after the loading screen there is a short dip: cream, then black, then the same picture coming back
(`2_handover_after_phone.png`). Today's dip is the same, but from grey. Taking the dip away would mean starting the film already
faded up. That is a change to the splash itself, and this job changes nothing else, so it is not done here.

**The edges on wide phones.** The loading screen fills the sides with cream. The film, as today, has black bars at the sides on
any screen wider than 16:9. So on the phone the sides go from cream to black at the hand-over.

**On a tablet, a jump in size.** The engine's own fitting of the loading picture goes by whether the screen is landscape, not by
the picture's shape. On every landscape screen it fits the picture to the screen's height. On a 4:3 tablet that makes the house
about a third bigger than the film draws it. Only the cream margin at the sides is cut off; the house and the name are whole
(`3_shapes_loading_and_film.png`, bottom row). The engine's other fittings were tried on the tablet. "Keep Width" would match
the tablet but would cut the smoke and GAMES off on phones, so the phones' fit was kept. On an iPad, the launch screen before it
is fitted exactly (see below).

## Each store's build in its first second

**iPhone and iPad.**
- Today: the launch screen is the engine's logo on its grey.
- After: the launch screen is his loading picture on the cream, fitted whole ("Scale to Fit"). On an iPad that is exactly the
  film's size.
- Set in `export_presets.cfg`, iOS: `storyboard/custom_image@2x` and `@3x`, `storyboard/image_scale_mode=2`,
  `storyboard/use_custom_bg_color` and `storyboard/custom_bg_color`.
- Then the game's own loading screen, as above.

**Android 12 and later.**
- Android always shows its own splash first, for a moment: an icon in the middle on a coloured background. That can't be turned
  off; only its icon and colour can be chosen.
- Today: going by the engine's template, the engine's robot logo on a blue-grey.
- After: the house alone (from the same film frame, made small enough to sit inside the circle Android shows) on the cream.
- Set in `export_presets.cfg`, Android: `splash_screen/icon` and `splash_screen/background_color`. The Android build uses Gradle,
  so the export writes these into the app's theme.
- Then the game's own loading screen.

**Computers (Windows):** the game's own loading screen only.

## What could not be checked here

- No phone app was built here: the engine's phone export templates aren't installed. The iPhone and Android splashes are
  composed from the engine's own template files (the iPhone's launch screen file and Android's theme and pictures, read out of
  the 4.7.2 templates), not filmed.
- On Android, what today's build really shows before the change is uncertain: it depends on what the export writes when its
  options are left empty, which couldn't be read here.
- The first phone build of the branch should be looked at once in its first second.

## Checks run

- The splash's check, `--only=splash`: SPLASH DONE 3 checks, 0 wrong. That is in the window size the check is written for. At
  the phone's size it says 1 wrong, the same with and without this change.
- The title's check, `--only=title`: TITLE: 16 checks, 2 wrong [4, 5]. The same two fail on today's settings too: the options
  menu's list and the prompts' button.

## The film from the loading picture, no blink: `--splashfromboot=1` (a switch, OFF)

With this switch on, the film doesn't fade up from black. It begins at its first whole frame (1.8 s), the very picture the
loading screen shows. It is fitted the way the engine fits the loading picture (on a landscape screen, to its height), and
everything around it is the film's cream. So the loading screen runs straight into the film. Off, everything is as today.

| File | What it shows |
|---|---|
| `6_handover_switch_on_phone.png` | The phone (1266x585): 10 frames a second, from half a second before the hand-over to 1.5 s after. |
| `6_handover_switch_on_tall.png` | The same, a tall phone (1200x540). |
| `6_handover_switch_on_tablet.png` | The same, a tablet (1024x768). |
| `6_film_end_to_start_screen_switch_on_phone.png` | The film's end and the start screen coming up, every 0.3 s. |

- **No frame goes black, and the house doesn't move.** Measured frame by frame, the box round the house's lines stays where it
  is across the hand-over, to the pixel (the top edge flickers by 1 pixel as the smoke moves), on all three shapes. The first
  change seen is the smoke beginning to move.
- **The film's end:** the cream stays at the sides while the film's own end shows (the doorway's navy, then black), about a
  second on a wide phone. Then the start screen comes up from black as today.
