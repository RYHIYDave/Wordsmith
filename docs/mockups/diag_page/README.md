# The hidden diagnostics page: pictures for his yes

Switch `DIAG_PAGE` in `godot/scripts/diag_page.gd`, OFF. On the About page, five taps on the VERSION row within 3 seconds open it;
BACK returns to About; or, from play, five taps on the pause panel's heading "Paused", BACK returning to the pause panel. Made by `--only=diagpage --phone=1266x585 --touch=1` on the test machine (a Linux computer with no graphics
chip, so its own numbers: "not told by this phone" is the model and the refresh rate there).

- `01_as_it_opens.png`: the page as it opens, 1266 x 584.
- `02_after_the_one_byte_test.png`: after TEST ONE-BYTE PICTURES.
- `05_from_the_pause_panel.png`: the same page opened from the pause panel (five taps on "Paused"), over the paused game.
- `03_crop_twice_size.png`, `04_crop_twice_size_right.png`: its left and right halves at twice the size, to judge the letters.

The memory figures are the whole phone's, so they wobble from one run to the next.
