# Left and right: where a blow is drawn, where it counts and where it is warned

Made by `--only=leftright` (godot/scripts/check_left_right.gd) on the game as it goes out on the evening of 23 December, switch `TRUE_HAND` off;
the last part is the same with it on. "Left" and "right" are the figure's own true ones, by the way it faces; tiles.

- **drawn**: the middle of what is new in the blow's baked picture against the one two before it, solved from all the sides together.
  It holds the whole swing, body and all, so it says which side and not how wide the blow is.
- **counted**: the middle of the ground on which a hero is struck, asked of the fight itself, one place at a time; or how far aside the act carries it.
- **warned**: where the marks lie just before the blow; for "what it lays and throws", photographed from every facing.
- **off**: by how many tiles what counts (or what is laid) lies from where the side it is drawn with would have it. More than a quarter is a NO.
- "drawn middle" beside a counted side: the swing's own middle is under 0.12 to a side; the hand is then told from all its acts together (last table).

**Today: 721 lines, 215 disagree. With the switch on: 665 lines, 0 disagree.**

## What disagrees today, by act

| floor | act | lines that disagree | by at most (tiles) |
|---|---|---|---|
| 8 | cantor:rockfall | 21 | 4.80 |
| 3 | stoker:rake | 6 | 4.60 |
| 5 | fleshmancer:fire | 6 | 4.43 |
| 2 | headsman:flurry | 6 | 3.54 |
| 4 | minifm:minifire | 12 | 3.34 |
| 2 | headsman:dashL | 3 | 3.00 |
| 2 | headsman:dashR | 3 | 3.00 |
| 13 | fieldhand:boom | 8 | 2.94 |
| 17 | footman:tray | 3 | 2.63 |
| 16 | groom:whistle | 4 | 2.60 |
| 19 | gking:climb | 4 | 2.55 |
| 15 | censor:slash | 4 | 2.45 |
| 8 | cantor:copies | 27 | 2.35 |
| 19 | gking:curtains | 3 | 1.64 |
| 19 | kknight:banner | 8 | 1.58 |
| 3 | chained:breakBall | 3 | 1.13 |
| 5 | keyblade:kb_stab | 16 | 1.05 |
| 3 | chained:hook | 5 | 0.90 |
| 3 | chained:lash | 3 | 0.90 |
| 7 | crawler:swipe | 2 | 0.90 |
| 9 | warchief:smash | 3 | 0.84 |
| 14 | physician:rounds | 4 | 0.83 |
| 15 | bookwarden:barrage | 2 | 0.68 |
| 15 | bookwarden:slam | 4 | 0.63 |
| 8 | cantor:strike | 7 | 0.60 |
| 11 | watch:lantern | 2 | 0.60 |
| 13 | carter:lash | 2 | 0.60 |
| 6 | firepot:lob | 1 | 0.58 |
| 5 | keyblade:kb_leap | 4 | 0.57 |
| 3 | stoker:coals | 3 | 0.51 |
| 19 | kknight:cleave | 2 | 0.42 |
| 15 | censor:strike | 13 | 0.41 |
| 12 | dredger:net | 1 | 0.40 |
| 16 | gardener:lunge | 5 | 0.34 |
| 14 | physician:rap | 2 | 0.33 |
| 9 | warchief:slam | 6 | 0.30 |
| 14 | orderly:blow | 3 | 0.25 |
| 18 | lady:glide | 2 | the wrong picture |
| 20 | hshape:glide | 2 | the wrong picture |

## Every line, today

| floor | act | blow | facing | drawn | counted | warned | agree | off |
|---|---|---|---|---|---|---|---|---|
| 2 | headsman:dashL | goes | down-right | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | down | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | down-left | left 1.49 | right 1.50 | - | **NO** | 3.00 |
| 2 | headsman:dashL | goes | left | left 1.52 | right 1.50 | - | **NO** | 3.00 |
| 2 | headsman:dashL | goes | up-left | left 1.50 | right 1.50 | - | **NO** | 3.00 |
| 2 | headsman:dashL | goes | up | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | up-right | left 1.49 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | right | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | down-right | right 1.49 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | down | right 1.50 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | down-left | right 1.51 | left 1.50 | - | **NO** | 3.00 |
| 2 | headsman:dashR | goes | left | right 1.49 | left 1.50 | - | **NO** | 3.00 |
| 2 | headsman:dashR | goes | up-left | right 1.49 | left 1.50 | - | **NO** | 3.00 |
| 2 | headsman:dashR | goes | up | right 1.50 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | up-right | right 1.50 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | right | right 1.49 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | down-right | left 0.24 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | down | left 0.29 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | down-left | middle | right 1.77 | - | **NO** | 3.54 |
| 2 | headsman:flurry | blow 1 at 0.62 s | left | left 0.12 | right 1.77 | - | **NO** | 3.54 |
| 2 | headsman:flurry | blow 1 at 0.62 s | up-left | left 0.43 | right 1.77 | - | **NO** | 3.54 |
| 2 | headsman:flurry | blow 1 at 0.62 s | up | left 0.42 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | up-right | left 0.45 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | right | left 0.21 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | down-right | right 0.81 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | down | right 0.91 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | down-left | right 1.09 | left 1.65 | - | **NO** | 3.30 |
| 2 | headsman:flurry | blow 2 at 1.10 s | left | right 1.09 | left 1.65 | - | **NO** | 3.30 |
| 2 | headsman:flurry | blow 2 at 1.10 s | up-left | right 0.87 | left 1.65 | - | **NO** | 3.30 |
| 2 | headsman:flurry | blow 2 at 1.10 s | up | right 0.91 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | up-right | right 1.13 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | right | right 0.86 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | down-right | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | down | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | down-left | right 0.18 | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | left | right 0.26 | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | up-left | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | up | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | up-right | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | right | left 0.12 | middle | - | yes | 0.00 |
| 3 | chained:breakBall | what it lays and throws, 0.92 s | every facing | by the body | - | left 0.14, turned over facing screen-left | **NO** | 0.28 |
| 3 | chained:breakBall | what it lays and throws, 1.08 s | every facing | by the body | - | left 0.56, turned over facing screen-left | **NO** | 1.13 |
| 3 | chained:breakBall | what it lays and throws, 1.30 s | every facing | by the body | - | left 0.56, turned over facing screen-left | **NO** | 1.13 |
| 3 | chained:hook | blow 1 at 1.64 s | down-right | right 0.12 | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | down | right 0.12 | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | down-left | right 0.16 | left 0.45 | - | **NO** | 0.90 |
| 3 | chained:hook | blow 1 at 1.64 s | left | middle | left 0.45 | - | **NO** | 0.90 |
| 3 | chained:hook | blow 1 at 1.64 s | up-left | middle | left 0.45 | - | **NO** | 0.90 |
| 3 | chained:hook | blow 1 at 1.64 s | up | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | up-right | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | right | right 0.19 | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | down-right | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | down | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | down-left | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | left | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | up-left | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | up | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | up-right | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | right | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | what it lays and throws, 1.53 s | every facing | by the body | - | right 0.40, turned over facing screen-left | **NO** | 0.79 |
| 3 | chained:hook | what it lays and throws, 1.75 s | every facing | by the body | - | right 0.45, turned over facing screen-left | **NO** | 0.90 |
| 3 | chained:lash | blow 1 at 0.87 s | down-right | right 0.28 | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | down | right 0.14 | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | down-left | right 0.19 | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | left | middle | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | up-left | middle | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | up | middle | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | up-right | middle | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | right | right 0.25 | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | down-right | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | down | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | down-left | middle | left 0.45 | - | **NO** | 0.90 |
| 3 | chained:lash | blow 2 at 1.74 s | left | middle | left 0.45 | - | **NO** | 0.90 |
| 3 | chained:lash | blow 2 at 1.74 s | up-left | middle | left 0.45 | - | **NO** | 0.90 |
| 3 | chained:lash | blow 2 at 1.74 s | up | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | up-right | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | right | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | down-right | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | down | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | down-left | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | left | left 0.20 | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | up-left | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | up | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | up-right | left 0.16 | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | right | middle | middle | middle | yes | 0.00 |
| 3 | stoker:coals | what it lays and throws, 1.95 s | every facing | by the body | - | right 0.25, turned over facing screen-left | **NO** | 0.51 |
| 3 | stoker:coals | what it lays and throws, 2.11 s | every facing | by the body | - | right 0.20, turned over facing screen-left | **NO** | 0.40 |
| 3 | stoker:coals | what it lays and throws, 2.33 s | every facing | by the body | - | right 0.18, turned over facing screen-left | **NO** | 0.35 |
| 3 | stoker:rake | blow 1 at 1.07 s | down-right | right 1.08 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | down | right 1.08 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | down-left | right 1.18 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | left | right 1.18 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | up-left | right 0.65 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | up | right 0.82 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | up-right | right 0.82 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | right | right 1.08 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | down-right | left 0.33 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | down | left 0.33 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | down-left | left 0.23 | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 2 at 1.53 s | left | left 0.23 | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 2 at 1.53 s | up-left | left 0.30 | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 2 at 1.53 s | up | left 0.55 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | up-right | left 0.55 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | right | left 0.33 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | down-right | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | down | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | down-left | left 0.13 | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 3 at 2.03 s | left | left 0.13 | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 3 at 2.03 s | up-left | left 0.46 | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 3 at 2.03 s | up | left 0.54 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | up-right | left 0.54 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | right | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | down-right | right 0.27 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | down | right 0.27 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | down-left | right 0.40 | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 4 at 2.53 s | left | right 0.40 | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 4 at 2.53 s | up-left | middle | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 4 at 2.53 s | up | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | up-right | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | right | right 0.27 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | down-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | down | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | down-left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 5 at 3.03 s | left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 5 at 3.03 s | up-left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 5 at 3.03 s | up | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | up-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | down-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | down | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | down-left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 6 at 3.53 s | left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 6 at 3.53 s | up-left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 6 at 3.53 s | up | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | up-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | down-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | down | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | down-left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 7 at 4.03 s | left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 7 at 4.03 s | up-left | - | left 0.12 | middle | yes | 0.24 |
| 3 | stoker:rake | blow 7 at 4.03 s | up | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | up-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | down-right | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | down | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | down-left | - | right 2.30 | middle | **NO** | 4.60 |
| 3 | stoker:rake | blow 8 at 4.53 s | left | - | right 2.30 | middle | **NO** | 4.60 |
| 3 | stoker:rake | blow 8 at 4.53 s | up-left | - | right 2.30 | middle | **NO** | 4.60 |
| 3 | stoker:rake | blow 8 at 4.53 s | up | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | up-right | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | right | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | what it lays and throws, 1.15 s | every facing | by the body | - | right 2.04, turned over facing screen-left | **NO** | 4.08 |
| 3 | stoker:rake | what it lays and throws, 1.31 s | every facing | by the body | - | right 0.76, turned over facing screen-left | **NO** | 1.51 |
| 3 | stoker:rake | what it lays and throws, 1.53 s | every facing | by the body | - | right 0.27, turned over facing screen-left | **NO** | 0.55 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down-right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down-left | middle | left 0.25 | middle | **NO** | 0.50 |
| 4 | minifm:minifire | blow 1 at 0.87 s | left | middle | left 0.25 | middle | **NO** | 0.50 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up-left | middle | left 0.25 | middle | **NO** | 0.50 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up-right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down-right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down-left | middle | left 0.25 | middle | **NO** | 0.50 |
| 4 | minifm:minifire | blow 1 at 0.87 s | left | middle | left 0.25 | middle | **NO** | 0.50 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up-left | middle | left 0.25 | middle | **NO** | 0.50 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up-right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | what it lays and throws, 0.99 s | every facing | by the body | - | right 1.67, turned over facing screen-left | **NO** | 3.34 |
| 4 | minifm:minifire | what it lays and throws, 0.99 s | every facing | by the body | - | right 1.67, turned over facing screen-left | **NO** | 3.34 |
| 4 | minifm:minifire | what it lays and throws, 1.15 s | every facing | by the body | - | right 0.48, turned over facing screen-left | **NO** | 0.95 |
| 4 | minifm:minifire | what it lays and throws, 1.15 s | every facing | by the body | - | right 0.48, turned over facing screen-left | **NO** | 0.95 |
| 4 | minifm:minifire | what it lays and throws, 1.37 s | every facing | by the body | - | left 0.33, turned over facing screen-left | **NO** | 0.67 |
| 4 | minifm:minifire | what it lays and throws, 1.37 s | every facing | by the body | - | left 0.33, turned over facing screen-left | **NO** | 0.67 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | down-right | right 0.17 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | down | right 0.17 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | down-left | right 0.18 | middle | middle | yes | 0.07 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | left | right 0.18 | middle | middle | yes | 0.07 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | up-left | middle | middle | middle | yes | 0.07 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | up | right 0.14 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | up-right | right 0.12 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | right | middle | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | down-right | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | down | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | down-left | - | left 1.45 | middle | **NO** | 2.90 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | left | - | left 1.45 | middle | **NO** | 2.90 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | up-left | - | left 1.45 | middle | **NO** | 2.90 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | up | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | up-right | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | right | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | what it lays and throws, 1.19 s | every facing | by the body | - | left 2.22, turned over facing screen-left | **NO** | 4.43 |
| 5 | fleshmancer:fire | what it lays and throws, 1.35 s | every facing | by the body | - | left 0.48, turned over facing screen-left | **NO** | 0.97 |
| 5 | fleshmancer:fire | what it lays and throws, 1.57 s | every facing | by the body | - | right 0.81, turned over facing screen-left | **NO** | 1.62 |
| 5 | keyblade:kb_leap | blow 1 at 0.93 s | down-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_leap | blow 1 at 0.93 s | down | middle | left 0.57 | - | **NO** | 0.57 |
| 5 | keyblade:kb_leap | blow 1 at 0.93 s | down-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_leap | blow 1 at 0.93 s | left | middle | left 0.57 | - | **NO** | 0.57 |
| 5 | keyblade:kb_leap | blow 1 at 0.93 s | up-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_leap | blow 1 at 0.93 s | up | middle | right 0.57 | - | **NO** | 0.57 |
| 5 | keyblade:kb_leap | blow 1 at 0.93 s | up-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_leap | blow 1 at 0.93 s | right | middle | right 0.57 | - | **NO** | 0.57 |
| 5 | keyblade:kb_stab | blow 1 at 0.53 s | down-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 1 at 0.53 s | down | middle | left 0.24 | - | yes | 0.24 |
| 5 | keyblade:kb_stab | blow 1 at 0.53 s | down-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 1 at 0.53 s | left | middle | left 0.24 | - | yes | 0.24 |
| 5 | keyblade:kb_stab | blow 1 at 0.53 s | up-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 1 at 0.53 s | up | middle | right 0.24 | - | yes | 0.24 |
| 5 | keyblade:kb_stab | blow 1 at 0.53 s | up-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 1 at 0.53 s | right | middle | right 0.24 | - | yes | 0.24 |
| 5 | keyblade:kb_stab | blow 2 at 0.73 s | down-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 2 at 0.73 s | down | middle | left 0.69 | - | **NO** | 0.69 |
| 5 | keyblade:kb_stab | blow 2 at 0.73 s | down-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 2 at 0.73 s | left | middle | left 0.69 | - | **NO** | 0.69 |
| 5 | keyblade:kb_stab | blow 2 at 0.73 s | up-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 2 at 0.73 s | up | middle | right 0.69 | - | **NO** | 0.69 |
| 5 | keyblade:kb_stab | blow 2 at 0.73 s | up-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 2 at 0.73 s | right | middle | right 0.69 | - | **NO** | 0.69 |
| 5 | keyblade:kb_stab | blow 3 at 1.00 s | down-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 3 at 1.00 s | down | middle | left 0.75 | - | **NO** | 0.75 |
| 5 | keyblade:kb_stab | blow 3 at 1.00 s | down-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 3 at 1.00 s | left | middle | left 0.75 | - | **NO** | 0.75 |
| 5 | keyblade:kb_stab | blow 3 at 1.00 s | up-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 3 at 1.00 s | up | middle | right 0.75 | - | **NO** | 0.75 |
| 5 | keyblade:kb_stab | blow 3 at 1.00 s | up-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 3 at 1.00 s | right | middle | right 0.75 | - | **NO** | 0.75 |
| 5 | keyblade:kb_stab | blow 4 at 1.20 s | down-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 4 at 1.20 s | down | middle | left 1.05 | - | **NO** | 1.05 |
| 5 | keyblade:kb_stab | blow 4 at 1.20 s | down-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 4 at 1.20 s | left | middle | left 1.05 | - | **NO** | 1.05 |
| 5 | keyblade:kb_stab | blow 4 at 1.20 s | up-left | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 4 at 1.20 s | up | middle | right 1.05 | - | **NO** | 1.05 |
| 5 | keyblade:kb_stab | blow 4 at 1.20 s | up-right | middle | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | blow 4 at 1.20 s | right | middle | right 1.05 | - | **NO** | 1.05 |
| 5 | keyblade:kb_stab | goes | down-right | - | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | goes | down | - | left 1.05 | - | **NO** | 1.05 |
| 5 | keyblade:kb_stab | goes | down-left | - | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | goes | left | - | left 1.05 | - | **NO** | 1.05 |
| 5 | keyblade:kb_stab | goes | up-left | - | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | goes | up | - | right 1.05 | - | **NO** | 1.05 |
| 5 | keyblade:kb_stab | goes | up-right | - | middle | - | yes | 0.00 |
| 5 | keyblade:kb_stab | goes | right | - | right 1.05 | - | **NO** | 1.05 |
| 5 | keyflame:kb_fan | blow 1 at 0.77 s | down-right | middle | middle | - | yes | 0.00 |
| 5 | keyflame:kb_fan | blow 1 at 0.77 s | down | middle | middle | - | yes | 0.00 |
| 5 | keyflame:kb_fan | blow 1 at 0.77 s | down-left | middle | middle | - | yes | 0.05 |
| 5 | keyflame:kb_fan | blow 1 at 0.77 s | left | middle | middle | - | yes | 0.05 |
| 5 | keyflame:kb_fan | blow 1 at 0.77 s | up-left | middle | middle | - | yes | 0.05 |
| 5 | keyflame:kb_fan | blow 1 at 0.77 s | up | middle | middle | - | yes | 0.00 |
| 5 | keyflame:kb_fan | blow 1 at 0.77 s | up-right | middle | middle | - | yes | 0.00 |
| 5 | keyflame:kb_fan | blow 1 at 0.77 s | right | middle | middle | - | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | down-right | - | - | right 0.20 | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | down | - | - | right 0.20 | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | down-left | - | - | middle | yes | 0.22 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | left | - | - | middle | yes | 0.22 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | up-left | - | - | middle | yes | 0.22 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | up | - | - | right 0.20 | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | up-right | - | - | right 0.20 | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | right | - | - | right 0.20 | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | down-right | - | - | middle | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | down | - | - | middle | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | down-left | - | - | left 0.20 | yes | 0.22 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | left | - | - | left 0.20 | yes | 0.22 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | up-left | - | - | left 0.20 | yes | 0.22 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | up | - | - | middle | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | up-right | - | - | middle | yes | 0.00 |
| 5 | keyflame:kb_fan | mark kb_ball at 0.77 s | right | - | - | middle | yes | 0.00 |
| 6 | firepot:lob | what it lays and throws, 1.28 s | every facing | by the body | - | right 0.29, turned over facing screen-left | **NO** | 0.58 |
| 6 | unfinished:hurl | blow 1 at 2.53 s | down-right | left 0.61 | middle | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | blow 1 at 2.53 s | down | left 0.79 | middle | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | blow 1 at 2.53 s | down-left | left 0.71 | middle | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | blow 1 at 2.53 s | left | left 0.61 | middle | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | blow 1 at 2.53 s | up-left | left 0.98 | middle | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | blow 1 at 2.53 s | up | left 0.92 | middle | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | blow 1 at 2.53 s | up-right | left 0.96 | middle | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | blow 1 at 2.53 s | right | middle | middle | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | mark unfinished:block at 1.50 s | down-right | - | - | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | mark unfinished:block at 1.50 s | down | - | - | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | mark unfinished:block at 1.50 s | down-left | - | - | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | mark unfinished:block at 1.50 s | left | - | - | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | mark unfinished:block at 1.50 s | up-left | - | - | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | mark unfinished:block at 1.50 s | up | - | - | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | mark unfinished:block at 1.50 s | up-right | - | - | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | mark unfinished:block at 1.50 s | right | - | - | left 5.02 | yes | 0.00 |
| 6 | unfinished:hurl | what it lays and throws, 2.12 s | every facing | by the body | - | left 0.25 | yes | 0.00 |
| 6 | unfinished:hurl | what it lays and throws, 2.28 s | every facing | by the body | - | left 1.58 | yes | 0.00 |
| 6 | unfinished:hurl | what it lays and throws, 2.50 s | every facing | by the body | - | left 3.21 | yes | 0.00 |
| 6 | unfinished:slam | blow 1 at 1.50 s | down-right | left 0.42 | right 0.56 | middle | yes | 0.00 |
| 6 | unfinished:slam | blow 1 at 1.50 s | down | left 0.53 | right 0.56 | middle | yes | 0.00 |
| 6 | unfinished:slam | blow 1 at 1.50 s | down-left | left 0.25 | right 0.56 | middle | yes | 0.00 |
| 6 | unfinished:slam | blow 1 at 1.50 s | left | left 0.47 | right 0.56 | middle | yes | 0.00 |
| 6 | unfinished:slam | blow 1 at 1.50 s | up-left | left 0.50 | right 0.56 | middle | yes | 0.00 |
| 6 | unfinished:slam | blow 1 at 1.50 s | up | left 0.59 | right 0.56 | middle | yes | 0.00 |
| 6 | unfinished:slam | blow 1 at 1.50 s | up-right | left 0.42 | right 0.56 | middle | yes | 0.00 |
| 6 | unfinished:slam | blow 1 at 1.50 s | right | left 0.21 | right 0.56 | middle | yes | 0.00 |
| 6 | unfinished:slam | blow 2 at 2.78 s | down-right | - | middle | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | blow 2 at 2.78 s | down | - | middle | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | blow 2 at 2.78 s | down-left | - | middle | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | blow 2 at 2.78 s | left | - | middle | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | blow 2 at 2.78 s | up-left | - | middle | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | blow 2 at 2.78 s | up | - | middle | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | blow 2 at 2.78 s | up-right | - | middle | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | blow 2 at 2.78 s | right | - | middle | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | mark unfinished:quake at 1.50 s | down-right | - | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | mark unfinished:quake at 1.50 s | down | - | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | mark unfinished:quake at 1.50 s | down-left | - | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | mark unfinished:quake at 1.50 s | left | - | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | mark unfinished:quake at 1.50 s | up-left | - | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | mark unfinished:quake at 1.50 s | up | - | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | mark unfinished:quake at 1.50 s | up-right | - | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | mark unfinished:quake at 1.50 s | right | - | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | what it lays and throws, 1.40 s | every facing | by the body | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | what it lays and throws, 1.62 s | every facing | by the body | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | what it lays and throws, 1.78 s | every facing | by the body | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:slam | what it lays and throws, 2.00 s | every facing | by the body | - | right 1.28 | yes | 0.00 |
| 6 | unfinished:stomp | blow 1 at 1.50 s | down-right | middle | middle | middle | yes | 0.00 |
| 6 | unfinished:stomp | blow 1 at 1.50 s | down | middle | middle | middle | yes | 0.00 |
| 6 | unfinished:stomp | blow 1 at 1.50 s | down-left | left 0.19 | middle | middle | yes | 0.00 |
| 6 | unfinished:stomp | blow 1 at 1.50 s | left | middle | middle | middle | yes | 0.00 |
| 6 | unfinished:stomp | blow 1 at 1.50 s | up-left | left 0.22 | middle | middle | yes | 0.00 |
| 6 | unfinished:stomp | blow 1 at 1.50 s | up | left 0.24 | middle | middle | yes | 0.00 |
| 6 | unfinished:stomp | blow 1 at 1.50 s | up-right | left 0.20 | middle | middle | yes | 0.00 |
| 6 | unfinished:stomp | blow 1 at 1.50 s | right | middle | middle | middle | yes | 0.00 |
| 6 | unfinished:stomp | blow 2 at 2.80 s | down-right | middle | middle | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | blow 2 at 2.80 s | down | middle | middle | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | blow 2 at 2.80 s | down-left | middle | middle | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | blow 2 at 2.80 s | left | right 0.38 | middle | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | blow 2 at 2.80 s | up-left | left 0.36 | middle | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | blow 2 at 2.80 s | up | left 0.27 | middle | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | blow 2 at 2.80 s | up-right | middle | middle | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | blow 2 at 2.80 s | right | left 0.46 | middle | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | mark unfinished:quake at 1.50 s | down-right | - | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | mark unfinished:quake at 1.50 s | down | - | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | mark unfinished:quake at 1.50 s | down-left | - | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | mark unfinished:quake at 1.50 s | left | - | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | mark unfinished:quake at 1.50 s | up-left | - | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | mark unfinished:quake at 1.50 s | up | - | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | mark unfinished:quake at 1.50 s | up-right | - | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | mark unfinished:quake at 1.50 s | right | - | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | what it lays and throws, 1.40 s | every facing | by the body | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | what it lays and throws, 1.62 s | every facing | by the body | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | what it lays and throws, 1.78 s | every facing | by the body | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:stomp | what it lays and throws, 2.00 s | every facing | by the body | - | right 1.02 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | down-right | - | - | left 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | down | - | - | left 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | down-left | - | - | left 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | left | - | - | left 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | up-left | - | - | left 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | up | - | - | left 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | up-right | - | - | left 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | right | - | - | left 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | down-right | - | - | right 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | down | - | - | right 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | down-left | - | - | right 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | left | - | - | right 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | up-left | - | - | right 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | up | - | - | right 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | up-right | - | - | right 2.20 | yes | 0.00 |
| 6 | unfinished:tear | mark unfinished:block at 5.70 s | right | - | - | right 2.20 | yes | 0.00 |
| 7 | crawler:swipe | blow 1 at 0.40 s | down-right | right 0.29 | left 0.45 | - | yes | 0.00 |
| 7 | crawler:swipe | blow 1 at 0.40 s | down-left | middle | right 0.45 | - | **NO** | 0.90 |
| 7 | crawler:swipe | blow 1 at 0.40 s | up-left | middle | right 0.45 | - | **NO** | 0.90 |
| 7 | crawler:swipe | blow 1 at 0.40 s | up-right | right 0.15 | left 0.45 | - | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | down-right | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | down | - | left 0.33 | right 0.83 | yes | 0.17 |
| 8 | cantor:copies | blow 1 at 3.17 s | down-left | - | right 0.50 | left 1.17 | **NO** | 1.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | left | - | right 0.32 | left 0.83 | **NO** | 0.82 |
| 8 | cantor:copies | blow 1 at 3.17 s | up-left | - | right 0.50 | left 1.17 | **NO** | 1.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | up | - | left 0.32 | right 0.83 | yes | 0.18 |
| 8 | cantor:copies | blow 1 at 3.17 s | up-right | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | right | - | left 0.32 | right 0.83 | yes | 0.18 |
| 8 | cantor:copies | blow 2 at 3.33 s | down-right | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | down | - | right 0.32 | right 0.83 | yes | 0.18 |
| 8 | cantor:copies | blow 2 at 3.33 s | down-left | - | left 0.50 | left 1.17 | **NO** | 1.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | left | - | left 0.33 | left 0.83 | **NO** | 0.83 |
| 8 | cantor:copies | blow 2 at 3.33 s | up-left | - | left 0.50 | left 1.17 | **NO** | 1.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | up | - | right 0.33 | right 0.83 | yes | 0.17 |
| 8 | cantor:copies | blow 2 at 3.33 s | up-right | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | right | - | right 0.33 | right 0.83 | yes | 0.17 |
| 8 | cantor:copies | blow 3 at 3.53 s | down-right | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | down | - | middle | right 0.83 | **NO** | 0.36 |
| 8 | cantor:copies | blow 3 at 3.53 s | down-left | - | left 0.47 | left 1.17 | **NO** | 0.94 |
| 8 | cantor:copies | blow 3 at 3.53 s | left | - | left 0.43 | left 0.83 | **NO** | 0.90 |
| 8 | cantor:copies | blow 3 at 3.53 s | up-left | - | left 0.47 | left 1.17 | **NO** | 0.94 |
| 8 | cantor:copies | blow 3 at 3.53 s | up | - | right 0.43 | right 0.83 | yes | 0.05 |
| 8 | cantor:copies | blow 3 at 3.53 s | up-right | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | right | - | right 0.43 | right 0.83 | yes | 0.05 |
| 8 | cantor:copies | blow 4 at 3.70 s | down-right | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | down | - | left 0.43 | right 0.83 | yes | 0.05 |
| 8 | cantor:copies | blow 4 at 3.70 s | down-left | - | right 0.47 | left 1.17 | **NO** | 0.94 |
| 8 | cantor:copies | blow 4 at 3.70 s | left | - | middle | left 0.83 | **NO** | 0.58 |
| 8 | cantor:copies | blow 4 at 3.70 s | up-left | - | right 0.47 | left 1.17 | **NO** | 0.94 |
| 8 | cantor:copies | blow 4 at 3.70 s | up | - | middle | right 0.83 | **NO** | 0.36 |
| 8 | cantor:copies | blow 4 at 3.70 s | up-right | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | right | - | middle | right 0.83 | **NO** | 0.36 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down-right | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down | - | - | left 0.83 | **NO** | 0.34 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down-left | - | - | right 1.17 | **NO** | 2.35 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | left | - | - | right 0.83 | **NO** | 2.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up-left | - | - | right 1.17 | **NO** | 2.35 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up | - | - | left 0.83 | **NO** | 0.34 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up-right | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | right | - | - | left 0.83 | **NO** | 0.34 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down-right | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down | - | - | right 0.83 | **NO** | 0.34 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down-left | - | - | left 1.17 | **NO** | 2.35 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | left | - | - | left 0.83 | **NO** | 2.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up-left | - | - | left 1.17 | **NO** | 2.35 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up | - | - | right 0.83 | **NO** | 0.34 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up-right | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | right | - | - | right 0.83 | **NO** | 0.34 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | down-right | middle | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | down | middle | left 1.95 | - | **NO** | 0.90 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | down-left | right 0.13 | right 1.05 | - | **NO** | 2.10 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | left | middle | left 0.60 | - | **NO** | 0.45 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | up-left | middle | right 1.05 | - | **NO** | 2.10 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | up | middle | right 0.60 | - | **NO** | 1.65 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | up-right | middle | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | right | right 0.16 | right 0.60 | - | **NO** | 1.65 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | down-right | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | down | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | down-left | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | left | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | up-left | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | up | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | up-right | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | right | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | down-right | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | down | middle | left 1.05 | - | **NO** | 2.25 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | down-left | middle | left 1.20 | - | **NO** | 2.40 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | left | right 0.16 | left 2.40 | - | **NO** | 3.60 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | up-left | middle | left 1.20 | - | **NO** | 2.40 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | up | middle | right 2.40 | - | **NO** | 1.20 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | up-right | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | right | middle | right 2.40 | - | **NO** | 1.20 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | down-right | left 0.26 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | down | left 0.27 | left 2.25 | - | yes | 0.05 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | down-left | left 0.28 | right 2.30 | - | **NO** | 4.60 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | left | left 0.17 | right 2.25 | - | **NO** | 4.55 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | up-left | left 0.32 | right 2.30 | - | **NO** | 4.60 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | up | left 0.25 | left 2.25 | - | yes | 0.05 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | up-right | left 0.29 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | right | left 0.20 | left 2.25 | - | yes | 0.05 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | down-right | left 0.12 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | down | left 0.15 | right 1.50 | - | **NO** | 0.90 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | down-left | left 0.18 | left 2.40 | - | **NO** | 4.80 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | left | middle | right 1.05 | - | **NO** | 1.35 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | up-left | left 0.19 | left 2.40 | - | **NO** | 4.80 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | up | left 0.19 | left 1.05 | - | **NO** | 3.45 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | up-right | left 0.17 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | right | left 0.27 | left 1.05 | - | **NO** | 3.45 |
| 8 | cantor:strike | blow 1 at 1.03 s | down-right | right 0.14 | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | down | middle | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | down-left | right 0.17 | left 0.15 | middle | **NO** | 0.30 |
| 8 | cantor:strike | blow 1 at 1.03 s | left | middle | left 0.15 | middle | **NO** | 0.30 |
| 8 | cantor:strike | blow 1 at 1.03 s | up-left | right 0.13 | left 0.15 | middle | **NO** | 0.30 |
| 8 | cantor:strike | blow 1 at 1.03 s | up | middle | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | up-right | middle | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | right | right 0.16 | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | down-right | right 0.30 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | down | right 0.29 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | down-left | right 0.29 | left 0.30 | middle | **NO** | 0.60 |
| 8 | cantor:strike | blow 2 at 1.49 s | left | right 0.17 | left 0.30 | middle | **NO** | 0.60 |
| 8 | cantor:strike | blow 2 at 1.49 s | up-left | right 0.33 | left 0.30 | middle | **NO** | 0.60 |
| 8 | cantor:strike | blow 2 at 1.49 s | up | right 0.33 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | up-right | middle | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | right | right 0.28 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | what it lays and throws, 0.90 s | every facing | by the body | - | right 0.28, turned over facing screen-left | **NO** | 0.57 |
| 9 | stag:gore | what it lays and throws, 0.80 s | every facing | by the body | - | right 0.14 | yes | 0.00 |
| 9 | stag:gore | what it lays and throws, 1.02 s | every facing | by the body | - | right 0.19 | yes | 0.00 |
| 9 | stag:gore | what it lays and throws, 1.18 s | every facing | by the body | - | right 0.16 | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | down-right | left 0.25 | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | down | left 0.25 | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | down-left | middle | left 0.15 | middle | **NO** | 0.30 |
| 9 | warchief:slam | blow 1 at 1.03 s | left | middle | left 0.15 | middle | **NO** | 0.30 |
| 9 | warchief:slam | blow 1 at 1.03 s | up-left | left 0.23 | left 0.15 | middle | **NO** | 0.30 |
| 9 | warchief:slam | blow 1 at 1.03 s | up | middle | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | up-right | middle | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | right | left 0.25 | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | what it lays and throws, 0.92 s | every facing | by the body | - | right 0.15, turned over facing screen-left | **NO** | 0.30 |
| 9 | warchief:slam | what it lays and throws, 1.14 s | every facing | by the body | - | right 0.15, turned over facing screen-left | **NO** | 0.30 |
| 9 | warchief:slam | what it lays and throws, 1.30 s | every facing | by the body | - | right 0.15, turned over facing screen-left | **NO** | 0.30 |
| 9 | warchief:smash | what it lays and throws, 1.44 s | every facing | by the body | - | right 0.30, turned over facing screen-left | **NO** | 0.61 |
| 9 | warchief:smash | what it lays and throws, 1.60 s | every facing | by the body | - | right 0.36, turned over facing screen-left | **NO** | 0.71 |
| 9 | warchief:smash | what it lays and throws, 1.82 s | every facing | by the body | - | right 0.42, turned over facing screen-left | **NO** | 0.84 |
| 11 | watch:lantern | blow 1 at 1.47 s | down-right | left 0.12 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 1 at 1.47 s | down-left | middle | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 1 at 1.47 s | up-left | left 0.14 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 1 at 1.47 s | up-right | left 0.16 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 2 at 1.97 s | down-right | middle | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 2 at 1.97 s | down-left | middle | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 2 at 1.97 s | up-left | left 0.21 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 2 at 1.97 s | up-right | left 0.28 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 3 at 2.47 s | down-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 3 at 2.47 s | down-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 3 at 2.47 s | up-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 3 at 2.47 s | up-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 4 at 2.97 s | down-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 4 at 2.97 s | down-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 4 at 2.97 s | up-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 4 at 2.97 s | up-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 5 at 3.47 s | down-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 5 at 3.47 s | down-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 5 at 3.47 s | up-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 5 at 3.47 s | up-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 6 at 3.97 s | down-right | - | left 0.30 | middle | yes | 0.00 |
| 11 | watch:lantern | blow 6 at 3.97 s | down-left | - | right 0.30 | middle | **NO** | 0.60 |
| 11 | watch:lantern | blow 6 at 3.97 s | up-left | - | right 0.30 | middle | **NO** | 0.60 |
| 11 | watch:lantern | blow 6 at 3.97 s | up-right | - | left 0.30 | middle | yes | 0.00 |
| 12 | dredger:net | what it lays and throws, 1.39 s | every facing | by the body | - | left 0.20, turned over facing screen-left | **NO** | 0.40 |
| 13 | carter:lash | blow 1 at 0.87 s | down-right | right 0.18 | right 0.30 | - | yes | 0.00 |
| 13 | carter:lash | blow 1 at 0.87 s | down-left | right 0.18 | left 0.30 | - | **NO** | 0.60 |
| 13 | carter:lash | blow 1 at 0.87 s | up-left | middle | left 0.30 | - | **NO** | 0.60 |
| 13 | carter:lash | blow 1 at 0.87 s | up-right | right 0.15 | right 0.30 | - | yes | 0.00 |
| 13 | fieldhand:boom | blow 1 at 0.80 s | down-right | middle | left 0.90 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 1 at 0.80 s | down-left | middle | right 0.90 | middle | **NO** | 1.80 |
| 13 | fieldhand:boom | blow 1 at 0.80 s | up-left | middle | right 0.90 | middle | **NO** | 1.80 |
| 13 | fieldhand:boom | blow 1 at 0.80 s | up-right | middle | left 0.90 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 2 at 1.17 s | down-right | middle | right 0.18 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 2 at 1.17 s | down-left | middle | left 0.18 | middle | **NO** | 0.37 |
| 13 | fieldhand:boom | blow 2 at 1.17 s | up-left | middle | left 0.18 | middle | **NO** | 0.37 |
| 13 | fieldhand:boom | blow 2 at 1.17 s | up-right | middle | right 0.18 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 3 at 1.90 s | down-right | right 0.18 | right 1.47 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 3 at 1.90 s | down-left | middle | left 1.47 | middle | **NO** | 2.94 |
| 13 | fieldhand:boom | blow 3 at 1.90 s | up-left | middle | left 1.47 | middle | **NO** | 2.94 |
| 13 | fieldhand:boom | blow 3 at 1.90 s | up-right | middle | right 1.47 | middle | yes | 0.00 |
| 13 | fieldhand:boom | what it lays and throws, 1.05 s | every facing | by the body | - | left 0.62, turned over facing screen-left | **NO** | 1.24 |
| 13 | fieldhand:boom | what it lays and throws, 1.05 s | every facing | by the body | - | left 0.62, turned over facing screen-left | **NO** | 1.24 |
| 13 | quill:lines | blow 1 at 1.36 s | down-right | middle | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 1 at 1.36 s | down | right 0.29 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 1 at 1.36 s | down-left | middle | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 1 at 1.36 s | left | middle | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 1 at 1.36 s | up-left | middle | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 1 at 1.36 s | up | right 0.19 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 1 at 1.36 s | up-right | right 0.20 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 1 at 1.36 s | right | middle | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 2 at 1.68 s | down-right | left 0.40 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 2 at 1.68 s | down | left 0.43 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 2 at 1.68 s | down-left | left 0.36 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 2 at 1.68 s | left | left 0.26 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 2 at 1.68 s | up-left | left 0.27 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 2 at 1.68 s | up | left 0.30 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 2 at 1.68 s | up-right | left 0.39 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 2 at 1.68 s | right | left 0.39 | middle | middle | yes | 0.00 |
| 13 | quill:lines | blow 3 at 2.00 s | down-right | middle | left 1.35 | middle | yes | 0.00 |
| 13 | quill:lines | blow 3 at 2.00 s | down | middle | left 1.20 | middle | yes | 0.15 |
| 13 | quill:lines | blow 3 at 2.00 s | down-left | left 0.13 | left 1.35 | middle | yes | 0.00 |
| 13 | quill:lines | blow 3 at 2.00 s | left | middle | left 1.20 | middle | yes | 0.15 |
| 13 | quill:lines | blow 3 at 2.00 s | up-left | middle | left 1.35 | middle | yes | 0.00 |
| 13 | quill:lines | blow 3 at 2.00 s | up | middle | left 1.20 | middle | yes | 0.15 |
| 13 | quill:lines | blow 3 at 2.00 s | up-right | middle | left 1.35 | middle | yes | 0.00 |
| 13 | quill:lines | blow 3 at 2.00 s | right | left 0.24 | left 1.20 | middle | yes | 0.15 |
| 13 | quill:lines | what it lays and throws, 0.60 s | every facing | by the body | - | right 2.41 | yes | 0.00 |
| 13 | quill:lines | what it lays and throws, 1.20 s | every facing | by the body | - | right 0.56 | yes | 0.00 |
| 13 | quill:stab | what it lays and throws, 0.72 s | every facing | by the body | - | left 0.16 | yes | 0.00 |
| 13 | quill:stab | what it lays and throws, 0.88 s | every facing | by the body | - | left 0.14 | yes | 0.00 |
| 13 | scraper:snap | blow 1 at 0.53 s | down-right | middle | right 0.30 | middle | yes | 0.00 |
| 13 | scraper:snap | blow 1 at 0.53 s | down | right 0.23 | right 0.30 | middle | yes | 0.00 |
| 13 | scraper:snap | blow 1 at 0.53 s | down-left | right 0.35 | right 0.30 | middle | yes | 0.00 |
| 13 | scraper:snap | blow 1 at 0.53 s | left | right 0.21 | right 0.30 | middle | yes | 0.00 |
| 13 | scraper:snap | blow 1 at 0.53 s | up-left | right 0.29 | right 0.30 | middle | yes | 0.00 |
| 13 | scraper:snap | blow 1 at 0.53 s | up | middle | right 0.30 | middle | yes | 0.00 |
| 13 | scraper:snap | blow 1 at 0.53 s | up-right | middle | right 0.30 | middle | yes | 0.00 |
| 13 | scraper:snap | blow 1 at 0.53 s | right | middle | right 0.30 | middle | yes | 0.00 |
| 13 | scraper:snap | what it lays and throws, 0.40 s | every facing | by the body | - | right 0.30 | yes | 0.00 |
| 13 | scraper:snap | what it lays and throws, 0.62 s | every facing | by the body | - | right 0.34 | yes | 0.00 |
| 13 | scraper:snap | what it lays and throws, 0.78 s | every facing | by the body | - | right 0.35 | yes | 0.00 |
| 13 | scraper:snap | what it lays and throws, 1.00 s | every facing | by the body | - | right 0.38 | yes | 0.00 |
| 14 | orderly:blow | mark orderly:slam at 0.90 s | down-right | - | - | right 0.12 | yes | 0.00 |
| 14 | orderly:blow | mark orderly:slam at 0.90 s | down-left | - | - | left 0.12 | yes | 0.24 |
| 14 | orderly:blow | mark orderly:slam at 0.90 s | up-left | - | - | left 0.12 | yes | 0.24 |
| 14 | orderly:blow | mark orderly:slam at 0.90 s | up-right | - | - | right 0.12 | yes | 0.00 |
| 14 | orderly:blow | what it lays and throws, 0.99 s | every facing | by the body | - | right 0.12, turned over facing screen-left | **NO** | 0.25 |
| 14 | orderly:blow | what it lays and throws, 1.15 s | every facing | by the body | - | right 0.12, turned over facing screen-left | **NO** | 0.25 |
| 14 | orderly:blow | what it lays and throws, 1.37 s | every facing | by the body | - | right 0.12, turned over facing screen-left | **NO** | 0.25 |
| 14 | physician:rap | what it lays and throws, 1.05 s | every facing | by the body | - | right 0.16, turned over facing screen-left | **NO** | 0.33 |
| 14 | physician:rap | what it lays and throws, 1.21 s | every facing | by the body | - | right 0.13, turned over facing screen-left | **NO** | 0.25 |
| 14 | physician:rounds | what it lays and throws, 0.83 s | every facing | by the body | - | right 0.38, turned over facing screen-left | **NO** | 0.76 |
| 14 | physician:rounds | what it lays and throws, 1.05 s | every facing | by the body | - | right 0.36, turned over facing screen-left | **NO** | 0.72 |
| 14 | physician:rounds | what it lays and throws, 1.21 s | every facing | by the body | - | right 0.41, turned over facing screen-left | **NO** | 0.83 |
| 14 | physician:rounds | what it lays and throws, 1.43 s | every facing | by the body | - | right 0.40, turned over facing screen-left | **NO** | 0.79 |
| 15 | bookwarden:barrage | what it lays and throws, 1.35 s | every facing | by the body | - | left 0.34, turned over facing screen-left | **NO** | 0.68 |
| 15 | bookwarden:barrage | what it lays and throws, 1.57 s | every facing | by the body | - | left 0.32, turned over facing screen-left | **NO** | 0.64 |
| 15 | bookwarden:slam | mark bookwarden:mark at 0.90 s | down-right | - | - | right 0.31 | yes | 0.00 |
| 15 | bookwarden:slam | mark bookwarden:mark at 0.90 s | down-left | - | - | left 0.31 | **NO** | 0.63 |
| 15 | bookwarden:slam | mark bookwarden:mark at 0.90 s | up-left | - | - | left 0.31 | **NO** | 0.63 |
| 15 | bookwarden:slam | mark bookwarden:mark at 0.90 s | up-right | - | - | right 0.31 | yes | 0.00 |
| 15 | bookwarden:slam | what it lays and throws, 0.99 s | every facing | by the body | - | right 0.31, turned over facing screen-left | **NO** | 0.62 |
| 15 | bookwarden:slam | what it lays and throws, 1.15 s | every facing | by the body | - | right 0.31, turned over facing screen-left | **NO** | 0.63 |
| 15 | censor:slash | what it lays and throws, 0.70 s | every facing | by the body | - | right 1.23, turned over facing screen-left | **NO** | 2.45 |
| 15 | censor:slash | what it lays and throws, 0.92 s | every facing | by the body | - | right 0.28, turned over facing screen-left | **NO** | 0.56 |
| 15 | censor:slash | what it lays and throws, 1.08 s | every facing | by the body | - | right 0.23, turned over facing screen-left | **NO** | 0.45 |
| 15 | censor:slash | what it lays and throws, 1.30 s | every facing | by the body | - | right 0.23, turned over facing screen-left | **NO** | 0.45 |
| 15 | censor:strike | blow 1 at 0.90 s | down-right | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | down | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | down-left | right 0.25 | left 0.15 | left 0.19 | **NO** | 0.30 |
| 15 | censor:strike | blow 1 at 0.90 s | left | middle | left 0.15 | left 0.19 | **NO** | 0.30 |
| 15 | censor:strike | blow 1 at 0.90 s | up-left | middle | left 0.15 | left 0.19 | **NO** | 0.30 |
| 15 | censor:strike | blow 1 at 0.90 s | up | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | up-right | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | right | right 0.23 | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | down-right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | down | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | down-left | - | - | left 0.19 | **NO** | 0.37 |
| 15 | censor:strike | mark censor:aim at 0.03 s | left | - | - | left 0.19 | **NO** | 0.37 |
| 15 | censor:strike | mark censor:aim at 0.03 s | up-left | - | - | left 0.19 | **NO** | 0.37 |
| 15 | censor:strike | mark censor:aim at 0.03 s | up | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | up-right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | down-right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | down | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | down-left | - | - | left 0.19 | **NO** | 0.37 |
| 15 | censor:strike | mark censor:line at 0.90 s | left | - | - | left 0.19 | **NO** | 0.37 |
| 15 | censor:strike | mark censor:line at 0.90 s | up-left | - | - | left 0.19 | **NO** | 0.37 |
| 15 | censor:strike | mark censor:line at 0.90 s | up | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | up-right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | what it lays and throws, 0.80 s | every facing | by the body | - | right 0.17, turned over facing screen-left | **NO** | 0.35 |
| 15 | censor:strike | what it lays and throws, 1.02 s | every facing | by the body | - | right 0.19, turned over facing screen-left | **NO** | 0.39 |
| 15 | censor:strike | what it lays and throws, 1.18 s | every facing | by the body | - | right 0.20, turned over facing screen-left | **NO** | 0.41 |
| 15 | censor:strike | what it lays and throws, 1.40 s | every facing | by the body | - | right 0.18, turned over facing screen-left | **NO** | 0.36 |
| 16 | gardener:lunge | blow 1 at 1.17 s | down-right | middle | middle | middle | yes | 0.00 |
| 16 | gardener:lunge | blow 1 at 1.17 s | down-left | middle | middle | middle | yes | 0.10 |
| 16 | gardener:lunge | blow 1 at 1.17 s | up-left | middle | middle | middle | yes | 0.10 |
| 16 | gardener:lunge | blow 1 at 1.17 s | up-right | middle | middle | middle | yes | 0.00 |
| 16 | gardener:lunge | mark gardener:clip at 1.17 s | down-right | - | - | left 0.16 | yes | 0.00 |
| 16 | gardener:lunge | mark gardener:clip at 1.17 s | down-left | - | - | right 0.16 | **NO** | 0.33 |
| 16 | gardener:lunge | mark gardener:clip at 1.17 s | up-left | - | - | right 0.16 | **NO** | 0.33 |
| 16 | gardener:lunge | mark gardener:clip at 1.17 s | up-right | - | - | left 0.16 | yes | 0.00 |
| 16 | gardener:lunge | what it lays and throws, 1.29 s | every facing | by the body | - | left 0.17, turned over facing screen-left | **NO** | 0.34 |
| 16 | gardener:lunge | what it lays and throws, 1.45 s | every facing | by the body | - | left 0.17, turned over facing screen-left | **NO** | 0.34 |
| 16 | gardener:lunge | what it lays and throws, 1.67 s | every facing | by the body | - | left 0.17, turned over facing screen-left | **NO** | 0.34 |
| 16 | groom:whistle | mark groom:horse at 0.30 s | down-right | - | - | left 1.30 | yes | 0.00 |
| 16 | groom:whistle | mark groom:horse at 0.30 s | down-left | - | - | right 1.30 | **NO** | 2.60 |
| 16 | groom:whistle | mark groom:horse at 0.30 s | up-left | - | - | right 1.30 | **NO** | 2.60 |
| 16 | groom:whistle | mark groom:horse at 0.30 s | up-right | - | - | left 1.30 | yes | 0.00 |
| 16 | groom:whistle | what it lays and throws, 0.73 s | every facing | by the body | - | right 0.90, turned over facing screen-left | **NO** | 1.81 |
| 16 | groom:whistle | what it lays and throws, 1.33 s | every facing | by the body | - | right 0.72, turned over facing screen-left | **NO** | 1.43 |
| 17 | dancer:chime | goes | down-right | - | left 0.18 | - | yes | 0.00 |
| 17 | dancer:chime | goes | down-left | - | left 0.18 | - | yes | 0.00 |
| 17 | dancer:chime | goes | up-left | - | left 0.18 | - | yes | 0.00 |
| 17 | dancer:chime | goes | up-right | - | left 0.18 | - | yes | 0.00 |
| 17 | dancer:notice | goes | down-right | - | left 0.18 | - | yes | 0.00 |
| 17 | dancer:notice | goes | down-left | - | left 0.18 | - | yes | 0.00 |
| 17 | dancer:notice | goes | up-left | - | left 0.18 | - | yes | 0.00 |
| 17 | dancer:notice | goes | up-right | - | left 0.18 | - | yes | 0.00 |
| 17 | footman:tray | blow 1 at 0.90 s | down-right | middle | left 0.51 | middle | yes | 0.00 |
| 17 | footman:tray | blow 1 at 0.90 s | down-left | middle | left 0.51 | middle | yes | 0.00 |
| 17 | footman:tray | blow 1 at 0.90 s | up-left | middle | left 0.51 | middle | yes | 0.00 |
| 17 | footman:tray | blow 1 at 0.90 s | up-right | middle | left 0.51 | middle | yes | 0.00 |
| 17 | footman:tray | blow 2 at 1.17 s | down-right | right 0.13 | left 0.85 | middle | yes | 0.00 |
| 17 | footman:tray | blow 2 at 1.17 s | down-left | right 0.13 | left 0.85 | middle | yes | 0.00 |
| 17 | footman:tray | blow 2 at 1.17 s | up-left | middle | left 0.85 | middle | yes | 0.00 |
| 17 | footman:tray | blow 2 at 1.17 s | up-right | middle | left 0.85 | middle | yes | 0.00 |
| 17 | footman:tray | blow 3 at 1.33 s | down-right | right 0.13 | right 0.57 | middle | yes | 0.00 |
| 17 | footman:tray | blow 3 at 1.33 s | down-left | right 0.13 | right 0.57 | middle | yes | 0.00 |
| 17 | footman:tray | blow 3 at 1.33 s | up-left | middle | right 0.57 | middle | yes | 0.00 |
| 17 | footman:tray | blow 3 at 1.33 s | up-right | middle | right 0.57 | middle | yes | 0.00 |
| 17 | footman:tray | blow 4 at 1.60 s | down-right | middle | right 0.65 | middle | yes | 0.00 |
| 17 | footman:tray | blow 4 at 1.60 s | down-left | middle | right 0.65 | middle | yes | 0.00 |
| 17 | footman:tray | blow 4 at 1.60 s | up-left | middle | right 0.65 | middle | yes | 0.00 |
| 17 | footman:tray | blow 4 at 1.60 s | up-right | middle | right 0.65 | middle | yes | 0.00 |
| 17 | footman:tray | what it lays and throws, 0.99 s | every facing | by the body | - | left 0.60, turned over facing screen-left | **NO** | 1.19 |
| 17 | footman:tray | what it lays and throws, 1.15 s | every facing | by the body | - | left 1.31, turned over facing screen-left | **NO** | 2.63 |
| 17 | footman:tray | what it lays and throws, 1.37 s | every facing | by the body | - | left 0.39, turned over facing screen-left | **NO** | 0.78 |
| 17 | prince:masks | what it lays and throws, 0.77 s | every facing | by the body | - | right 0.18 | yes | 0.00 |
| 17 | prince:waltz | goes | down-right | - | left 3.97 | - | yes | 0.00 |
| 17 | prince:waltz | goes | down | - | left 3.97 | - | yes | 0.00 |
| 17 | prince:waltz | goes | down-left | - | left 3.97 | - | yes | 0.00 |
| 17 | prince:waltz | goes | left | - | left 3.97 | - | yes | 0.00 |
| 17 | prince:waltz | goes | up-left | - | left 3.97 | - | yes | 0.00 |
| 17 | prince:waltz | goes | up | - | left 3.97 | - | yes | 0.00 |
| 17 | prince:waltz | goes | up-right | - | left 3.97 | - | yes | 0.00 |
| 17 | prince:waltz | goes | right | - | left 3.97 | - | yes | 0.00 |
| 18 | lady:glide | the way it goes round him | down-right | by its hand | the same way | - | yes | - |
| 18 | lady:glide | the way it goes round him | down-left | by its hand | the other way | - | **NO** | - |
| 18 | lady:glide | the way it goes round him | up-left | by its hand | the other way | - | **NO** | - |
| 18 | lady:glide | the way it goes round him | up-right | by its hand | the same way | - | yes | - |
| 19 | gking:climb | mark gking:hush at 2.60 s | down-right | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | down | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | down-left | - | - | right 1.28 | **NO** | 2.55 |
| 19 | gking:climb | mark gking:hush at 2.60 s | left | - | - | right 1.28 | **NO** | 2.55 |
| 19 | gking:climb | mark gking:hush at 2.60 s | up-left | - | - | right 1.28 | **NO** | 2.55 |
| 19 | gking:climb | mark gking:hush at 2.60 s | up | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | up-right | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | right | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | what it lays and throws, 2.60 s | every facing | by the body | - | left 1.11, turned over facing screen-left | **NO** | 2.22 |
| 19 | gking:curtains | what it lays and throws, 1.22 s | every facing | by the body | - | right 0.82, turned over facing screen-left | **NO** | 1.64 |
| 19 | gking:curtains | what it lays and throws, 1.38 s | every facing | by the body | - | right 0.30, turned over facing screen-left | **NO** | 0.61 |
| 19 | gking:curtains | what it lays and throws, 1.60 s | every facing | by the body | - | left 0.27, turned over facing screen-left | **NO** | 0.54 |
| 19 | kknight:banner | mark kknight:banner at 1.37 s | down-right | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:banner at 1.37 s | down-left | - | - | right 0.76 | **NO** | 1.52 |
| 19 | kknight:banner | mark kknight:banner at 1.37 s | up-left | - | - | right 0.76 | **NO** | 1.52 |
| 19 | kknight:banner | mark kknight:banner at 1.37 s | up-right | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:bannerwarn at 0.03 s | down-right | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:bannerwarn at 0.03 s | down-left | - | - | right 0.76 | **NO** | 1.52 |
| 19 | kknight:banner | mark kknight:bannerwarn at 0.03 s | up-left | - | - | right 0.76 | **NO** | 1.52 |
| 19 | kknight:banner | mark kknight:bannerwarn at 0.03 s | up-right | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | what it lays and throws, 1.27 s | every facing | by the body | - | left 0.79, turned over facing screen-left | **NO** | 1.58 |
| 19 | kknight:banner | what it lays and throws, 1.49 s | every facing | by the body | - | left 0.77, turned over facing screen-left | **NO** | 1.55 |
| 19 | kknight:banner | what it lays and throws, 1.65 s | every facing | by the body | - | left 0.76, turned over facing screen-left | **NO** | 1.51 |
| 19 | kknight:banner | what it lays and throws, 1.87 s | every facing | by the body | - | left 0.76, turned over facing screen-left | **NO** | 1.52 |
| 19 | kknight:cleave | what it lays and throws, 1.25 s | every facing | by the body | - | right 0.19, turned over facing screen-left | **NO** | 0.38 |
| 19 | kknight:cleave | what it lays and throws, 1.41 s | every facing | by the body | - | right 0.21, turned over facing screen-left | **NO** | 0.42 |
| 19 | order:knife | blow 1 at 0.93 s | down-right | middle | middle | middle | yes | 0.00 |
| 19 | order:knife | blow 1 at 0.93 s | down-left | middle | middle | middle | yes | 0.00 |
| 19 | order:knife | blow 1 at 0.93 s | up-left | middle | middle | middle | yes | 0.00 |
| 19 | order:knife | blow 1 at 0.93 s | up-right | middle | middle | middle | yes | 0.00 |
| 19 | order:knife | mark order:knife at 0.93 s | down-right | - | - | left 0.23 | yes | 0.00 |
| 19 | order:knife | mark order:knife at 0.93 s | down-left | - | - | left 0.23 | yes | 0.00 |
| 19 | order:knife | mark order:knife at 0.93 s | up-left | - | - | left 0.23 | yes | 0.00 |
| 19 | order:knife | mark order:knife at 0.93 s | up-right | - | - | left 0.23 | yes | 0.00 |
| 19 | order:knife | mark order:knife at 0.93 s | down-right | - | - | right 0.23 | yes | 0.00 |
| 19 | order:knife | mark order:knife at 0.93 s | down-left | - | - | right 0.23 | yes | 0.00 |
| 19 | order:knife | mark order:knife at 0.93 s | up-left | - | - | right 0.23 | yes | 0.00 |
| 19 | order:knife | mark order:knife at 0.93 s | up-right | - | - | right 0.23 | yes | 0.00 |
| 20 | hshape:glide | the way it goes round him | down-right | by its hand | the same way | - | yes | - |
| 20 | hshape:glide | the way it goes round him | down-left | by its hand | the other way | - | **NO** | - |
| 20 | hshape:glide | the way it goes round him | up-left | by its hand | the other way | - | **NO** | - |
| 20 | hshape:glide | the way it goes round him | up-right | by its hand | the same way | - | yes | - |

## Which hand the pictures show

"Turned over" is the old rule, every facing toward screen-left the mirror of the other: how many times worse it explains the same pictures.
Under about 1.5 the figure moves so alike on both sides that its pictures cannot tell; no such figure has a blow that differs left and right by more than it says above.

| kind | figure | sides | mirrored in the game | hand, round from down-right | the mirror explains them worse by |
|---|---|---|---|---|---|
| amalgam | amalgam | 8 | no | + + + + + + + + | 0.9 times |
| bookwarden | bookwarden | 4 | no | + + + + | 2.7 times |
| cantor | cantor | 8 | no | + + + + + + + + | 3.6 times |
| carter | carter | 4 | no | + + + + | 5.1 times |
| censor | censor | 8 | no | + + + + + + + + | 1.4 times |
| chained | chained | 8 | no | + + + + + + + + | 2.6 times |
| champion | turnkey8 | 8 | no | + + + + + + + + | 3.7 times |
| chanter | chanter | 4 | no | + + + + | 1.1 times |
| crawler | centipede | 4 | no | + + + + | 4.2 times |
| crier | crier | 8 | no | + + + + + + + + | 1.8 times |
| dancer | dancer_2 | 4 | no | + + + + | 4.4 times |
| deer | deer | 4 | no | + + + + | 1.1 times |
| devil | devil4 | 4 | no | + + + + | 9.1 times |
| dredger | dredger | 4 | no | + + + + | 2.1 times |
| drowned | drowned | 4 | no | + + + + | 1.2 times |
| fieldhand | fieldhand | 4 | no | + + + + | 1.4 times |
| fieldhand | fieldhand_1 | 4 | no | + + + + | 1.5 times |
| firepot | firepot | 4 | no | + + + + | 1.4 times |
| fleshmancer | fleshmancer | 8 | no | + + + + + + + + | 2.8 times |
| footman | footman | 4 | no | + + + + | 2.0 times |
| gardener | gardener | 4 | no | + + + + | 1.3 times |
| gking | gking | 8 | no | + + + + + + + + | 1.3 times |
| gqueen | gqueen | 8 | no | + + + + + + + + | 2.3 times |
| groom | groom | 4 | no | + + + + | 1.8 times |
| headsman | headsman | 8 | no | + + + + + + + + | 33.2 times |
| hound | hound | 4 | no | + + + + | 0.8 times |
| hshape | hshape | 4 | no | + + + + | 3.3 times |
| hushed | hushed | 4 | no | + + + + | 1.2 times |
| inkling | inkling4 | 4 | no | + + + + | 0.8 times |
| keyblade | keyblade | 8 | no | + + + + + + + + | 1.3 times |
| keyflame | keyflame | 8 | no | + + + + + + + + | 1.2 times |
| kknight | kknight | 4 | no | + + + + | 4.2 times |
| lady | lady | 4 | no | + + + + | 3.2 times |
| leech | leech4 | 4 | no | + + + + | 1.1 times |
| minifm | breachfm | 8 | no | + + + + + + + + | 1.1 times |
| minifm | minifm | 8 | no | + + + + + + + + | 1.1 times |
| mistwolf | mistwolf | 8 | no | + + + + + + + + | 1.1 times |
| moth | moth | 8 | no | + + + + + + + + | 0.8 times |
| order | order | 4 | no | + + + + | 1.1 times |
| order | order_1 | 4 | no | + + + + | 2.7 times |
| order | order_2 | 4 | no | + + + + | 1.8 times |
| orderly | orderly | 4 | no | + + + + | 4.4 times |
| patient | patient | 4 | no | + + + + | 3.0 times |
| pguard | pguard | 4 | no | + + + + | 1.5 times |
| pguard | pguard_1 | 4 | no | + + + + | 2.3 times |
| physician | physician | 8 | no | + + + + + + + + | 1.8 times |
| prince | prince | 8 | no | + + + + + + + + | 2.1 times |
| princess | princess | 8 | no | + + + + + + + + | 55.5 times |
| qgolem | qgolem4 | 4 | no | + + + + | 1.3 times |
| qguard | qguard | 4 | no | + + + + | 5.6 times |
| queen | queen | 8 | no | + + + + + + + + | 0.9 times |
| quill | quill | 8 | no | + + + + + + + + | 1.6 times |
| rat | rat | 4 | no | + + + - | 1.5 times |
| ratking | ratking | 8 | no | + + + + + + + + | 1.1 times |
| reflection | reflection | 8 | no | + + + + + + + + | 1.0 times |
| rshade | rshade | 4 | no | + + + + | 1.4 times |
| rshadow | rshadow | 4 | no | + + + + | 100.7 times |
| rshadow | rshadow_1 | 4 | no | + + + + | 2.8 times |
| rshadow | rshadow_2 | 4 | no | + + + + | 1.5 times |
| rshadow | rshadow_3 | 4 | no | + + + + | 1.6 times |
| rubbling | rubbling4 | 4 | no | + + + + | 1.0 times |
| scorpion | scorpion | 4 | no | + + + + | 1.7 times |
| scraper | scraper | 8 | no | + + + + + + + + | 0.9 times |
| scribe | scribe | 4 | no | + + + + | 4.1 times |
| spawn | spawn4 | 4 | no | + + + + | 1.6 times |
| stag | stag | 8 | no | + + + + + + + + | 1.2 times |
| stoker | stoker | 8 | no | + + + + + + + + | 4.6 times |
| swan | swan | 4 | no | + - + + | 1.2 times |
| unfinished | unfinished2 | 8 | no | + + + + + + + + | 3.5 times |
| vulture | vulture | 4 | no | + + + + | 0.6 times |
| warchief | warchief8 | 8 | no | + + + + + + + + | 1.5 times |
| watch | watch | 4 | no | + + + + | 3.6 times |
| watch | watch_1 | 4 | no | + + + + | 3.6 times |
| wolf | wolf4 | 4 | no | + - + + | 1.3 times |
| xbow | xbow | 4 | no | + + + + | 2.8 times |

## The lines that disagreed, with the switch on

| floor | act | blow | facing | drawn | counted | warned | agree | off |
|---|---|---|---|---|---|---|---|---|
| 2 | headsman:dashL | goes | down-right | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | down | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | down-left | left 1.49 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | left | left 1.52 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | up-left | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | up | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | up-right | left 1.49 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashL | goes | right | left 1.50 | left 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | down-right | right 1.49 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | down | right 1.50 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | down-left | right 1.51 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | left | right 1.49 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | up-left | right 1.49 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | up | right 1.50 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | up-right | right 1.50 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:dashR | goes | right | right 1.49 | right 1.50 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | down-right | left 0.24 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | down | left 0.29 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | down-left | middle | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | left | left 0.12 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | up-left | left 0.43 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | up | left 0.42 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | up-right | left 0.45 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 1 at 0.62 s | right | left 0.21 | left 1.77 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | down-right | right 0.81 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | down | right 0.91 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | down-left | right 1.09 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | left | right 1.09 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | up-left | right 0.87 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | up | right 0.91 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | up-right | right 1.13 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 2 at 1.10 s | right | right 0.86 | right 1.65 | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | down-right | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | down | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | down-left | right 0.18 | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | left | right 0.26 | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | up-left | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | up | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | up-right | middle | middle | - | yes | 0.00 |
| 2 | headsman:flurry | blow 3 at 1.58 s | right | left 0.12 | middle | - | yes | 0.00 |
| 3 | chained:breakBall | what it lays and throws, 0.92 s | every facing | by the body | - | left 0.14 | yes | 0.00 |
| 3 | chained:breakBall | what it lays and throws, 1.08 s | every facing | by the body | - | left 0.56 | yes | 0.00 |
| 3 | chained:breakBall | what it lays and throws, 1.30 s | every facing | by the body | - | left 0.56 | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | down-right | right 0.12 | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | down | right 0.12 | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | down-left | right 0.16 | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | left | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | up-left | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | up | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | up-right | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 1 at 1.64 s | right | right 0.19 | right 0.45 | - | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | down-right | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | down | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | down-left | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | left | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | up-left | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | up | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | up-right | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | blow 2 at 3.08 s | right | middle | middle | middle | yes | 0.00 |
| 3 | chained:hook | what it lays and throws, 1.53 s | every facing | by the body | - | right 0.26 | yes | 0.00 |
| 3 | chained:hook | what it lays and throws, 1.75 s | every facing | by the body | - | right 0.32 | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | down-right | right 0.28 | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | down | right 0.14 | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | down-left | right 0.19 | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | left | middle | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | up-left | middle | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | up | middle | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | up-right | middle | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 1 at 0.87 s | right | right 0.25 | middle | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | down-right | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | down | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | down-left | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | left | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | up-left | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | up | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | up-right | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 2 at 1.74 s | right | middle | right 0.45 | - | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | down-right | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | down | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | down-left | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | left | left 0.20 | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | up-left | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | up | middle | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | up-right | left 0.16 | middle | middle | yes | 0.00 |
| 3 | chained:lash | blow 3 at 2.95 s | right | middle | middle | middle | yes | 0.00 |
| 3 | stoker:coals | what it lays and throws, 1.95 s | every facing | by the body | - | right 0.24 | yes | 0.00 |
| 3 | stoker:coals | what it lays and throws, 2.11 s | every facing | by the body | - | right 0.19 | yes | 0.00 |
| 3 | stoker:coals | what it lays and throws, 2.33 s | every facing | by the body | - | right 0.18 | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | down-right | right 1.08 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | down | right 1.08 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | down-left | right 1.18 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | left | right 1.18 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | up-left | right 0.65 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | up | right 0.82 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | up-right | right 0.82 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 1 at 1.07 s | right | right 1.08 | middle | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | down-right | left 0.33 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | down | left 0.33 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | down-left | left 0.23 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | left | left 0.23 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | up-left | left 0.30 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | up | left 0.55 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | up-right | left 0.55 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 2 at 1.53 s | right | left 0.33 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | down-right | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | down | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | down-left | left 0.13 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | left | left 0.13 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | up-left | left 0.46 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | up | left 0.54 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | up-right | left 0.54 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 3 at 2.03 s | right | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | down-right | right 0.27 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | down | right 0.27 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | down-left | right 0.40 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | left | right 0.40 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | up-left | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | up | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | up-right | middle | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 4 at 2.53 s | right | right 0.27 | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | down-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | down | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | down-left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | up-left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | up | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | up-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 5 at 3.03 s | right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | down-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | down | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | down-left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | up-left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | up | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | up-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 6 at 3.53 s | right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | down-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | down | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | down-left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | up-left | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | up | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | up-right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 7 at 4.03 s | right | - | right 0.12 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | down-right | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | down | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | down-left | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | left | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | up-left | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | up | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | up-right | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | blow 8 at 4.53 s | right | - | left 2.30 | middle | yes | 0.00 |
| 3 | stoker:rake | what it lays and throws, 0.93 s | every facing | by the body | - | right 0.35 | yes | 0.00 |
| 3 | stoker:rake | what it lays and throws, 1.15 s | every facing | by the body | - | right 2.05 | yes | 0.00 |
| 3 | stoker:rake | what it lays and throws, 1.31 s | every facing | by the body | - | right 0.75 | yes | 0.00 |
| 3 | stoker:rake | what it lays and throws, 1.53 s | every facing | by the body | - | right 0.29 | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down-right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down-left | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | left | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up-left | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up-right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down-right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | down-left | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | left | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up-left | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | up-right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | blow 1 at 0.87 s | right | middle | right 0.25 | middle | yes | 0.00 |
| 4 | minifm:minifire | what it lays and throws, 0.99 s | every facing | by the body | - | right 1.69 | yes | 0.00 |
| 4 | minifm:minifire | what it lays and throws, 0.99 s | every facing | by the body | - | right 1.69 | yes | 0.00 |
| 4 | minifm:minifire | what it lays and throws, 1.15 s | every facing | by the body | - | right 0.46 | yes | 0.00 |
| 4 | minifm:minifire | what it lays and throws, 1.15 s | every facing | by the body | - | right 0.46 | yes | 0.00 |
| 4 | minifm:minifire | what it lays and throws, 1.37 s | every facing | by the body | - | left 0.35 | yes | 0.00 |
| 4 | minifm:minifire | what it lays and throws, 1.37 s | every facing | by the body | - | left 0.35 | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | down-right | right 0.17 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | down | right 0.17 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | down-left | right 0.18 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | left | right 0.18 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | up-left | middle | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | up | right 0.14 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | up-right | right 0.12 | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 1 at 1.08 s | right | middle | middle | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | down-right | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | down | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | down-left | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | left | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | up-left | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | up | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | up-right | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | blow 2 at 4.73 s | right | - | right 1.45 | middle | yes | 0.00 |
| 5 | fleshmancer:fire | what it lays and throws, 1.19 s | every facing | by the body | - | left 2.12 | yes | 0.00 |
| 5 | fleshmancer:fire | what it lays and throws, 1.35 s | every facing | by the body | - | left 0.49 | yes | 0.00 |
| 5 | fleshmancer:fire | what it lays and throws, 1.57 s | every facing | by the body | - | right 0.79 | yes | 0.00 |
| 7 | crawler:swipe | blow 1 at 0.40 s | down-right | right 0.29 | left 0.45 | - | yes | 0.00 |
| 7 | crawler:swipe | blow 1 at 0.40 s | down-left | middle | left 0.45 | - | yes | 0.00 |
| 7 | crawler:swipe | blow 1 at 0.40 s | up-left | middle | left 0.45 | - | yes | 0.00 |
| 7 | crawler:swipe | blow 1 at 0.40 s | up-right | right 0.15 | left 0.45 | - | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | down-right | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | down | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | down-left | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | left | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | up-left | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | up | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | up-right | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 1 at 3.17 s | right | - | left 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | down-right | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | down | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | down-left | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | left | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | up-left | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | up | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | up-right | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 2 at 3.33 s | right | - | right 0.50 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | down-right | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | down | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | down-left | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | left | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | up-left | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | up | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | up-right | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 3 at 3.53 s | right | - | right 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | down-right | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | down | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | down-left | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | left | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | up-left | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | up | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | up-right | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | blow 4 at 3.70 s | right | - | left 0.47 | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down-right | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down-left | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | left | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up-left | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up-right | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | right | - | - | left 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down-right | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | down-left | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | left | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up-left | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | up-right | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:copies | mark cantor:copy at 2.20 s | right | - | - | right 1.17 | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | down-right | middle | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | down | middle | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | down-left | right 0.13 | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | left | middle | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | up-left | middle | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | up | middle | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | up-right | middle | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 1 at 1.40 s | right | right 0.16 | left 1.05 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | down-right | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | down | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | down-left | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | left | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | up-left | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | up | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | up-right | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 2 at 1.56 s | right | middle | middle | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | down-right | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | down | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | down-left | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | left | right 0.16 | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | up-left | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | up | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | up-right | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 3 at 1.68 s | right | middle | right 1.20 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | down-right | left 0.26 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | down | left 0.27 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | down-left | left 0.28 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | left | left 0.17 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | up-left | left 0.32 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | up | left 0.25 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | up-right | left 0.29 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 4 at 1.96 s | right | left 0.20 | left 2.30 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | down-right | left 0.12 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | down | left 0.15 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | down-left | left 0.18 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | left | middle | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | up-left | left 0.19 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | up | left 0.19 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | up-right | left 0.17 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:rockfall | blow 5 at 2.12 s | right | left 0.27 | right 2.40 | - | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | down-right | right 0.14 | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | down | middle | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | down-left | right 0.17 | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | left | middle | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | up-left | right 0.13 | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | up | middle | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | up-right | middle | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 1 at 1.03 s | right | right 0.16 | right 0.15 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | down-right | right 0.30 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | down | right 0.29 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | down-left | right 0.29 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | left | right 0.17 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | up-left | right 0.33 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | up | right 0.33 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | up-right | middle | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | blow 2 at 1.49 s | right | right 0.28 | right 0.30 | middle | yes | 0.00 |
| 8 | cantor:strike | what it lays and throws, 0.90 s | every facing | by the body | - | right 0.29 | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | down-right | left 0.25 | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | down | left 0.25 | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | down-left | middle | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | left | middle | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | up-left | left 0.23 | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | up | middle | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | up-right | middle | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | blow 1 at 1.03 s | right | left 0.25 | right 0.15 | middle | yes | 0.00 |
| 9 | warchief:slam | what it lays and throws, 0.92 s | every facing | by the body | - | right 0.15 | yes | 0.00 |
| 9 | warchief:slam | what it lays and throws, 1.14 s | every facing | by the body | - | right 0.15 | yes | 0.00 |
| 9 | warchief:slam | what it lays and throws, 1.30 s | every facing | by the body | - | right 0.15 | yes | 0.00 |
| 9 | warchief:slam | what it lays and throws, 1.52 s | every facing | by the body | - | right 0.16 | yes | 0.00 |
| 9 | warchief:smash | what it lays and throws, 1.44 s | every facing | by the body | - | right 0.23 | yes | 0.00 |
| 9 | warchief:smash | what it lays and throws, 1.60 s | every facing | by the body | - | right 0.23 | yes | 0.00 |
| 11 | watch:lantern | blow 1 at 1.47 s | down-right | left 0.12 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 1 at 1.47 s | down-left | middle | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 1 at 1.47 s | up-left | left 0.14 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 1 at 1.47 s | up-right | left 0.16 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 2 at 1.97 s | down-right | middle | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 2 at 1.97 s | down-left | middle | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 2 at 1.97 s | up-left | left 0.21 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 2 at 1.97 s | up-right | left 0.28 | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 3 at 2.47 s | down-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 3 at 2.47 s | down-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 3 at 2.47 s | up-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 3 at 2.47 s | up-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 4 at 2.97 s | down-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 4 at 2.97 s | down-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 4 at 2.97 s | up-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 4 at 2.97 s | up-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 5 at 3.47 s | down-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 5 at 3.47 s | down-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 5 at 3.47 s | up-left | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 5 at 3.47 s | up-right | - | middle | middle | yes | 0.00 |
| 11 | watch:lantern | blow 6 at 3.97 s | down-right | - | left 0.30 | middle | yes | 0.00 |
| 11 | watch:lantern | blow 6 at 3.97 s | down-left | - | left 0.30 | middle | yes | 0.00 |
| 11 | watch:lantern | blow 6 at 3.97 s | up-left | - | left 0.30 | middle | yes | 0.00 |
| 11 | watch:lantern | blow 6 at 3.97 s | up-right | - | left 0.30 | middle | yes | 0.00 |
| 12 | dredger:net | what it lays and throws, 1.39 s | every facing | by the body | - | left 0.20 | yes | 0.00 |
| 13 | carter:lash | blow 1 at 0.87 s | down-right | right 0.18 | right 0.30 | - | yes | 0.00 |
| 13 | carter:lash | blow 1 at 0.87 s | down-left | right 0.18 | right 0.30 | - | yes | 0.00 |
| 13 | carter:lash | blow 1 at 0.87 s | up-left | middle | right 0.30 | - | yes | 0.00 |
| 13 | carter:lash | blow 1 at 0.87 s | up-right | right 0.15 | right 0.30 | - | yes | 0.00 |
| 13 | fieldhand:boom | blow 1 at 0.80 s | down-right | middle | left 0.90 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 1 at 0.80 s | down-left | middle | left 0.90 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 1 at 0.80 s | up-left | middle | left 0.90 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 1 at 0.80 s | up-right | middle | left 0.90 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 2 at 1.17 s | down-right | middle | right 0.18 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 2 at 1.17 s | down-left | middle | right 0.18 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 2 at 1.17 s | up-left | middle | right 0.18 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 2 at 1.17 s | up-right | middle | right 0.18 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 3 at 1.90 s | down-right | right 0.18 | right 1.47 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 3 at 1.90 s | down-left | middle | right 1.47 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 3 at 1.90 s | up-left | middle | right 1.47 | middle | yes | 0.00 |
| 13 | fieldhand:boom | blow 3 at 1.90 s | up-right | middle | right 1.47 | middle | yes | 0.00 |
| 13 | fieldhand:boom | what it lays and throws, 0.67 s | every facing | by the body | - | right 0.42 | yes | 0.00 |
| 13 | fieldhand:boom | what it lays and throws, 0.67 s | every facing | by the body | - | right 0.42 | yes | 0.00 |
| 14 | orderly:blow | mark orderly:slam at 0.90 s | down-right | - | - | right 0.12 | yes | 0.00 |
| 14 | orderly:blow | mark orderly:slam at 0.90 s | down-left | - | - | right 0.12 | yes | 0.00 |
| 14 | orderly:blow | mark orderly:slam at 0.90 s | up-left | - | - | right 0.12 | yes | 0.00 |
| 14 | orderly:blow | mark orderly:slam at 0.90 s | up-right | - | - | right 0.12 | yes | 0.00 |
| 14 | orderly:blow | what it lays and throws, 0.99 s | every facing | by the body | - | right 0.12 | yes | 0.00 |
| 14 | orderly:blow | what it lays and throws, 1.15 s | every facing | by the body | - | right 0.12 | yes | 0.00 |
| 14 | orderly:blow | what it lays and throws, 1.37 s | every facing | by the body | - | right 0.12 | yes | 0.00 |
| 14 | physician:rap | what it lays and throws, 1.05 s | every facing | by the body | - | right 0.17 | yes | 0.00 |
| 14 | physician:rap | what it lays and throws, 1.21 s | every facing | by the body | - | right 0.13 | yes | 0.00 |
| 14 | physician:rounds | what it lays and throws, 0.83 s | every facing | by the body | - | right 0.38 | yes | 0.00 |
| 14 | physician:rounds | what it lays and throws, 1.05 s | every facing | by the body | - | right 0.37 | yes | 0.00 |
| 14 | physician:rounds | what it lays and throws, 1.21 s | every facing | by the body | - | right 0.40 | yes | 0.00 |
| 14 | physician:rounds | what it lays and throws, 1.43 s | every facing | by the body | - | right 0.37 | yes | 0.00 |
| 15 | bookwarden:barrage | what it lays and throws, 1.35 s | every facing | by the body | - | left 0.23 | yes | 0.00 |
| 15 | bookwarden:barrage | what it lays and throws, 1.57 s | every facing | by the body | - | left 0.24 | yes | 0.00 |
| 15 | bookwarden:slam | mark bookwarden:mark at 0.90 s | down-right | - | - | right 0.31 | yes | 0.00 |
| 15 | bookwarden:slam | mark bookwarden:mark at 0.90 s | down-left | - | - | right 0.31 | yes | 0.00 |
| 15 | bookwarden:slam | mark bookwarden:mark at 0.90 s | up-left | - | - | right 0.31 | yes | 0.00 |
| 15 | bookwarden:slam | mark bookwarden:mark at 0.90 s | up-right | - | - | right 0.31 | yes | 0.00 |
| 15 | bookwarden:slam | what it lays and throws, 0.99 s | every facing | by the body | - | right 0.32 | yes | 0.00 |
| 15 | bookwarden:slam | what it lays and throws, 1.15 s | every facing | by the body | - | right 0.29 | yes | 0.00 |
| 15 | bookwarden:slam | what it lays and throws, 1.37 s | every facing | by the body | - | right 0.48 | yes | 0.00 |
| 15 | censor:slash | what it lays and throws, 0.70 s | every facing | by the body | - | right 1.23 | yes | 0.00 |
| 15 | censor:slash | what it lays and throws, 0.92 s | every facing | by the body | - | right 0.28 | yes | 0.00 |
| 15 | censor:slash | what it lays and throws, 1.08 s | every facing | by the body | - | right 0.23 | yes | 0.00 |
| 15 | censor:slash | what it lays and throws, 1.30 s | every facing | by the body | - | right 0.23 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | down-right | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | down | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | down-left | right 0.25 | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | left | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | up-left | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | up | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | up-right | middle | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | blow 1 at 0.90 s | right | right 0.23 | right 0.15 | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | down-right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | down | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | down-left | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | left | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | up-left | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | up | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | up-right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:aim at 0.03 s | right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | down-right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | down | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | down-left | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | left | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | up-left | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | up | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | up-right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | mark censor:line at 0.90 s | right | - | - | right 0.19 | yes | 0.00 |
| 15 | censor:strike | what it lays and throws, 0.80 s | every facing | by the body | - | right 0.17 | yes | 0.00 |
| 15 | censor:strike | what it lays and throws, 1.02 s | every facing | by the body | - | right 0.18 | yes | 0.00 |
| 15 | censor:strike | what it lays and throws, 1.18 s | every facing | by the body | - | right 0.16 | yes | 0.00 |
| 15 | censor:strike | what it lays and throws, 1.40 s | every facing | by the body | - | right 0.13 | yes | 0.00 |
| 16 | gardener:lunge | blow 1 at 1.17 s | down-right | middle | middle | middle | yes | 0.00 |
| 16 | gardener:lunge | blow 1 at 1.17 s | down-left | middle | middle | middle | yes | 0.00 |
| 16 | gardener:lunge | blow 1 at 1.17 s | up-left | middle | middle | middle | yes | 0.00 |
| 16 | gardener:lunge | blow 1 at 1.17 s | up-right | middle | middle | middle | yes | 0.00 |
| 16 | gardener:lunge | mark gardener:clip at 1.17 s | down-right | - | - | left 0.16 | yes | 0.00 |
| 16 | gardener:lunge | mark gardener:clip at 1.17 s | down-left | - | - | left 0.16 | yes | 0.00 |
| 16 | gardener:lunge | mark gardener:clip at 1.17 s | up-left | - | - | left 0.16 | yes | 0.00 |
| 16 | gardener:lunge | mark gardener:clip at 1.17 s | up-right | - | - | left 0.16 | yes | 0.00 |
| 16 | gardener:lunge | what it lays and throws, 1.29 s | every facing | by the body | - | left 0.19 | yes | 0.00 |
| 16 | gardener:lunge | what it lays and throws, 1.45 s | every facing | by the body | - | left 0.17 | yes | 0.00 |
| 16 | gardener:lunge | what it lays and throws, 1.67 s | every facing | by the body | - | left 0.17 | yes | 0.00 |
| 16 | groom:whistle | mark groom:horse at 0.30 s | down-right | - | - | left 1.30 | yes | 0.00 |
| 16 | groom:whistle | mark groom:horse at 0.30 s | down-left | - | - | left 1.30 | yes | 0.00 |
| 16 | groom:whistle | mark groom:horse at 0.30 s | up-left | - | - | left 1.30 | yes | 0.00 |
| 16 | groom:whistle | mark groom:horse at 0.30 s | up-right | - | - | left 1.30 | yes | 0.00 |
| 16 | groom:whistle | what it lays and throws, 1.33 s | every facing | by the body | - | right 0.45 | yes | 0.00 |
| 17 | footman:tray | blow 1 at 0.90 s | down-right | middle | left 0.51 | middle | yes | 0.00 |
| 17 | footman:tray | blow 1 at 0.90 s | down-left | middle | left 0.51 | middle | yes | 0.00 |
| 17 | footman:tray | blow 1 at 0.90 s | up-left | middle | left 0.51 | middle | yes | 0.00 |
| 17 | footman:tray | blow 1 at 0.90 s | up-right | middle | left 0.51 | middle | yes | 0.00 |
| 17 | footman:tray | blow 2 at 1.17 s | down-right | right 0.13 | left 0.85 | middle | yes | 0.00 |
| 17 | footman:tray | blow 2 at 1.17 s | down-left | right 0.13 | left 0.85 | middle | yes | 0.00 |
| 17 | footman:tray | blow 2 at 1.17 s | up-left | middle | left 0.85 | middle | yes | 0.00 |
| 17 | footman:tray | blow 2 at 1.17 s | up-right | middle | left 0.85 | middle | yes | 0.00 |
| 17 | footman:tray | blow 3 at 1.33 s | down-right | right 0.13 | right 0.57 | middle | yes | 0.00 |
| 17 | footman:tray | blow 3 at 1.33 s | down-left | right 0.13 | right 0.57 | middle | yes | 0.00 |
| 17 | footman:tray | blow 3 at 1.33 s | up-left | middle | right 0.57 | middle | yes | 0.00 |
| 17 | footman:tray | blow 3 at 1.33 s | up-right | middle | right 0.57 | middle | yes | 0.00 |
| 17 | footman:tray | blow 4 at 1.60 s | down-right | middle | right 0.65 | middle | yes | 0.00 |
| 17 | footman:tray | blow 4 at 1.60 s | down-left | middle | right 0.65 | middle | yes | 0.00 |
| 17 | footman:tray | blow 4 at 1.60 s | up-left | middle | right 0.65 | middle | yes | 0.00 |
| 17 | footman:tray | blow 4 at 1.60 s | up-right | middle | right 0.65 | middle | yes | 0.00 |
| 17 | footman:tray | what it lays and throws, 0.99 s | every facing | by the body | - | left 0.60 | yes | 0.00 |
| 17 | footman:tray | what it lays and throws, 1.15 s | every facing | by the body | - | left 1.32 | yes | 0.00 |
| 17 | footman:tray | what it lays and throws, 1.37 s | every facing | by the body | - | left 0.40 | yes | 0.00 |
| 18 | lady:glide | the way it goes round him | down-right | by its hand | the same way | - | yes | - |
| 18 | lady:glide | the way it goes round him | down-left | by its hand | the same way | - | yes | - |
| 18 | lady:glide | the way it goes round him | up-left | by its hand | the same way | - | yes | - |
| 18 | lady:glide | the way it goes round him | up-right | by its hand | the same way | - | yes | - |
| 19 | gking:climb | mark gking:hush at 2.60 s | down-right | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | down | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | down-left | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | left | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | up-left | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | up | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | up-right | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | mark gking:hush at 2.60 s | right | - | - | left 1.28 | yes | 0.00 |
| 19 | gking:climb | what it lays and throws, 2.60 s | every facing | by the body | - | left 1.12 | yes | 0.00 |
| 19 | gking:curtains | what it lays and throws, 1.22 s | every facing | by the body | - | right 0.85 | yes | 0.00 |
| 19 | gking:curtains | what it lays and throws, 1.38 s | every facing | by the body | - | right 0.30 | yes | 0.00 |
| 19 | gking:curtains | what it lays and throws, 1.60 s | every facing | by the body | - | left 0.27 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:banner at 1.37 s | down-right | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:banner at 1.37 s | down-left | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:banner at 1.37 s | up-left | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:banner at 1.37 s | up-right | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:bannerwarn at 0.03 s | down-right | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:bannerwarn at 0.03 s | down-left | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:bannerwarn at 0.03 s | up-left | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | mark kknight:bannerwarn at 0.03 s | up-right | - | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | what it lays and throws, 1.27 s | every facing | by the body | - | left 0.75 | yes | 0.00 |
| 19 | kknight:banner | what it lays and throws, 1.49 s | every facing | by the body | - | left 0.76 | yes | 0.00 |
| 19 | kknight:banner | what it lays and throws, 1.65 s | every facing | by the body | - | left 0.75 | yes | 0.00 |
| 19 | kknight:banner | what it lays and throws, 1.87 s | every facing | by the body | - | left 0.76 | yes | 0.00 |
| 19 | kknight:cleave | what it lays and throws, 1.25 s | every facing | by the body | - | right 0.18 | yes | 0.00 |
| 19 | kknight:cleave | what it lays and throws, 1.41 s | every facing | by the body | - | right 0.19 | yes | 0.00 |
| 20 | hshape:glide | the way it goes round him | down-right | by its hand | the same way | - | yes | - |
| 20 | hshape:glide | the way it goes round him | down-left | by its hand | the same way | - | yes | - |
| 20 | hshape:glide | the way it goes round him | up-left | by its hand | the same way | - | yes | - |
| 20 | hshape:glide | the way it goes round him | up-right | by its hand | the same way | - | yes | - |

## Not in the lines above

- The Moth (floor 20): too slow to play out place by place; photographed only, with the switch on. No rule of hers asks for a hand. One line of
  three reads as a NO (`moth:swarm` at 1.07 s): it is a single phantom, alike on both sides, seen aslant as it flies straight ahead; her lanes lie right.
- The Swamp Colossus (floor 10) and the quarry's Foreman: not checked.
- The Troll Chieftain's rush before its blow: dust and clods flung to both sides by chance, not judged.
- Left out as laid by the room or the hero and not by a side of the figure: `princess:leap`, `unfinished:rockslide`, `gqueen:glass`, and what
  falls elsewhere with another roll of the dice.
