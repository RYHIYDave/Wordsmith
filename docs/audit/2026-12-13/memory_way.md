# The memory way (branch fix/memory-way, for the 14 Dec update)

Bosses' pictures are held in a phone's memory only while they are needed: a move at a time, or a form at a time.
Nothing looks different. Every number here was measured on this machine (Godot 4.7.2, opengl3, fixed 30 fps).
"Pixels" means width × height × 4 of every sheet in hand. The engine's counter (RENDER_TEXTURE_MEM_USED) counts each picture
a third high, so × 3/4 is given beside it.

## What is in it

| Commit | What | Check | Result |
|---|---|---|---|
| e7eb4c7d | fix G's `_trim` change (cb6c1c62) merged | queenmem | (below) |
| b70ed9d3 | the figures' clock is the game's own (`BakedFigure.tick`), not the wall's | queenmem | (below) |
| 1b4fff48 | the Carrion Queen asks only for the moves she can make soon (`queen.gd soon`) | `--only=queenmem` | 10 runs, see step 1 |
| c155dbc1 | the Chained One held a form at a time; the next made off the game's thread | `--only=chainedmem` | 3 / 0 in each of the last 4 runs |
| a29465e2 | the Chained One before and after: `docs/mockups/memory_way/` | — | — |
| ed70b055 | the Rim's picture held only at the Rim and on endless levels | `--only=rimhold`, `--only=shards` | 5 / 0 in 3 runs; 10 / 0 |

## Step 1: the Carrion Queen, a move at a time (aim not met)

- Her sheets in hand at most, over 10 runs: 74–112 of 182. The aim was at most half (91), so it is over in 6 of 10 runs.
- The counter at most: 1,717–2,416 MB.
- Frames that waited on a sheet: 5–15 a run, the longest 104–708 ms.
- Empty frames: none.
- Why the waits: she turns two or more sides at once, so the sheet asked for is not the one she is about to use (traced:
  "queen reel side 3 frame 13", "queen dive side 0 frame 30").
- (1) ASKING ONLY THE MOVE ABOUT TO BE MADE BRINGS THE PEAK DOWN, from 182 sheets held whole to 74–112, but in this form it
  makes the game wait. Three ways on were put to the dispatcher, who has not yet picked:
  - (A) never wait: show her last picture until the sheet comes (needs his yes to pictures);
  - (B) hold more around her;
  - (C) the one-byte sheets below.
- Steps 3 (the other big bosses) and 4 (the Moth's, the Unfinished's and the Chieftain's waits) wait on that pick.

## Step 2: the Chained One, a form at a time (done)

- His next form is built on a worker thread once his life is within 15% of his chain's break. It is swapped in at the break.
  The form he leaves is let go unless another monster wears it.
- His forms' pixels at most: 1,111 MB (was 1,463).
- The counter at most: 1,821–1,828 MB (was 2,294).
- The change of form held the game 0–1 ms. When the form was read on the game's own thread, it was 42–125 ms.
- Waits 0, empty frames 0.
- Not done: "within a form a move at a time". It would bring back step 1's waits.

## The Rim's picture (done)

- `assets/rim/pics.png` (4096 × 1053, 16.5 MB of pixels) was held the whole game by the shards (`shards.gd`), on every floor.
- Now it is held only at the Rim and on the endless levels, where a shard can lie.
- On the way back into the Rim it is asked for off the game's thread as the curtain falls (0.35 s ahead).
- The way back into the Rim from floor 3, its longest frame (under the black curtain), 3 runs × 3 trips:
  - sheet let go: 348–397 ms;
  - sheet kept: 348–368 ms.
- Read on the game's thread instead, the same trip was 400–422 ms against 333–360. A bare read costs 17–31 ms.
- By the waypoint there is no curtain, so the read falls in that place's building frame (about 350 ms already).

## (2) One byte a dot: palette sheets

- Every monster sheet is imported lossless (compress mode 0), so it is held as 4 bytes a dot.
- The sheets use few colours:
  - one sheet: 34–52 colours (chained1-19: 36; queen-3: 50);
  - a whole figure: the Chained One 39, the Queen 57, the Moth 86 over 40 sheets.
  - Each sheet has one half-seen colour only.
- So one byte a dot (an index into a palette of up to 256 colours) holds them exactly. That is a quarter of the memory: the
  Queen's 182 sheets would take what 46 take now, and the Chained One's three forms about 370 MB of pixels instead of 1,463.
- What it would take:
  1. The bake (`tools/`) writes each sheet as indexes (one channel), with the figure's palette in its json.
  2. The sheets are imported as one-channel pictures, still lossless.
  3. A small shader on the figure's sprite looks each dot up in a 256 × 1 palette picture. Filtering must stay nearest, which
     it already is for the pixel art.
  4. Everything that tints or flashes a figure today (hurt flash, glows, the dissolve) has to be done in that same shader.
     This is the bulk of the work and the risk.
  5. Pictures first: it should look the same dot for dot, but it changes how every monster is drawn. It needs his yes to
     pictures (compare frames before and after, dot for dot) before it goes live, behind a switch that is off until then.
- Size: a day or two for the bake, the import and the shader on one boss; more for every tint path.

## Not run, not sure

- Not run: the whole suite, a real phone, floors other than 3 and the Rim's trips.
- One early run of the Chained One (before the worker thread) had 5 empty frames. It was untraced, and there were none in the
  traced runs since.

## Never wait (f26b9a32, switch NEVER_WAIT off; --neverwait=1)

- A figure that has drawn already does not wait for a sheet that is not in hand: it is asked for off the game's thread and the
  figure shows its last picture till it comes (a hold); at most 2 s, then taken at once and counted as a wait. Its first picture
  still waits.
- The Queen, on: asks ahead only for standing and walking from her side and the two beside, reel and fall from her side; a move
  as she decides it (and, for her flight home, her perch's side).
- Ten Queen fights on: sheets at most 28–34 of 182; her pixels 397–487 MB; waits 0; holds 6–14 a fight, longest 1–3 frames.
- Off is today's game: `--only=neverwaitoff`, 7,344 of the Queen's pictures asked of the old and new frame(): 0 differ.
- Film: `docs/mockups/never_wait/queen_off_left_on_right.mp4`, one core, each frame shown one game step (33 ms) plus what it
  took over an ordinary frame. Left (off): 11 waits, the longest 537 ms, seen as freezes. Right (on): 12 holds of 1 frame.
  The two fights start alike but are not the same fight (her title is rolled).
