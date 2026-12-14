# The frame cap stepped from the hidden page (FRAME_CAP stays 0)

The hidden diagnostics page's FRAME CAP button steps the cap for this run only: NO CAP, 60, 30, NO CAP. Nothing is kept: the
game starts next time as FRAME_CAP says (0, no cap). On a computer the button does nothing. The SCREEN part's FRAME CAP row
says what is in force.

- `diag_page_capped_60_1266x585.png`: an iPhone-sized window, after one tap.
- `diag_page_capped_60_2424x1080.png`: his Pixel's shape (the camera's band, 25 game px a side), after one tap.

Made by `--only=framecap --touch=1 --phone=WxH` (check_frame_cap.gd), on a computer standing in for the phone.
