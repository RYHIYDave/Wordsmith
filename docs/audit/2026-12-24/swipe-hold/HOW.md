# HOW TO GIVE A HERO HIS BIG MOVE (swipe and hold)

Switch: `--swipeholdall=1` (`aimed.gd` SWIPE_HOLD_ALL, off). On: a swipe is the plain roll, a swipe kept down is the big move, the pause panel's TRY row is gone.

**One file, nothing else anywhere: `godot/scripts/heroes/big/<cls>.gd`.** It is found by its name (the Warrior's three: `warrior`, `warrior_axe`, `warrior_hammer`). A hero without
one keeps his old swipe move. The hands (thumb, one hand, mouse, controller), the steps, the aim, the wait, the stun, the turning and walking, the pictures and the mark on the floor are
all done in `aimed_move.gd`; every entry of the table stands in its DEF with a word on each.

```gdscript
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "THE DISCUS", "verb": "THROW THE DISCUS", "icon": "leap",
	"kind": "charge",                       # or "channel" (then "longest": 3.0)
	"mark": "line", "reach": [3.0, 5.0, 7.0, 9.0],   # by step: before the first, 1, 2, 3; one number: always
	"go": 0.3, "still": 0.2,                # seconds of the blow; seconds he stands after it
	"group": "gladiator_big",               # only if his big pictures are in a file of their own
}

func go(n: int, at: Vector2) -> void:       # let go at step n; `at`: where it goes, walls minded
	for m in along(h.world, at, 0.6, []):
		strike(m, [1.0, 1.5, 2.5, 4.0][n])  # a share of his TAP's hit, with the words of the swipe's slot
```

- **A ring in place of a line**: `"mark": "ring", "r": [1.5, 2.0, 2.5, 3.0]`. With `"place": true` the thumb also says how far off (`near` to `reach`); without, it lies at `reach`.
- **A channel**: `pour(dt)` each frame; `over()` ends it early. `ended(broken)` when it is over.
- **He walks while he holds it**: `"walk": 0.4`, a share of his pace. 0: he stands.
- **He dashes in the blow**: move `h.world` in `going(dt, k)`; `"safe": true`: untouchable meanwhile; `ghost()`: his cyan after-images.
- **What flies or lies after**: keep it in the file, move it in `age(dt)` (called every frame, also when he does something else), drop it in `forget()`.
  Drawn on the floor under him: `draw_more(c, here)`. A shot that is like his others: `h.kit.shots.append(...)` (see `big/ranger.gd`).
- **Tools**: `strike(m, k)`, `strike_round(at, r, k)`, `along(a, b, wide, hit)`, `foes()`, `end_of(from, way, tiles)`, `by("reach", n)`, `h._after(secs, fn)`.
  `steps` is the step, `dir` the aim, `h.big` the move. A talent that changes it: write `turned()`, asked as it begins, and change `D` there.
- **A blow on the floor**: `blast(at, r, k, way, big)` strikes everyone in it, breaks what stands there, leaves what his words leave, and is seen in the attack kit's own parts
  (`big_kit.gd`, `attack_pile.gd`): `big` 0 to 4. Its parts alone: `shatter_floor`, `stones`, `burning_ring`, `flying`, `pile("hell")`. Never an old smooth glow.
- **The card**: `"text"`, and `"hit"`: his hardest hit as a share of his tap. The button, the bag and the moment it opens take name, text, picture and wait from the table (`aimed.gd` install).
- **Two heroes, one move**: extend the other's file and write what differs in `const MOVE_OWN` (`big/warlock.gd`).
- **Over the figures**: `draw_over(c, here)`. **Sunk into the floor**: `sunk()`, 0 to 1 (`big/demon.gd`).
- **How strong**: about one seventh of all he deals. `--only=bigstrength --cls=<cls> --floor=8 --trial=8 --swipeholdall=1`, also with `--headless`, about a minute.
- **The wait** is 15 s from when it goes (a channel: ends); `"cooldown"` changes it. `"mana"` counts only while mana limits the moves, which no hero has today (`loot.gd` set_limit).

## His pictures, by name

A file of pictures may name its lists: beside `"keys"` in `assets/heroes/<group>.json` stands `"names": {"roll": 44, "big_in": 45, "big_1": 46, ...}` (name: the list's number in `lens`).
Looked for in this order: his own file (each weapon's), then `group`, then the stand-ins in `"pics"`. So painted lists take a stand-in's place the moment they are named. 30 pictures a second,
unless `"pics": {"big_on": {"fps": 15}}` says otherwise.

| list | when |
|---|---|
| `roll` | the plain roll, any hero: 0.30 s and 0.12 s to come up out of it (13 pictures). Without it: his run, low and fast |
| `big_in` | once, as the hold begins |
| `big_1`, `big_2`, `big_3` | round and round, by the step reached (`big_1` also before the first) |
| `big_go` | stretched over the seconds of `go` |
| `big_end` | once; walking or striking breaks it off (`"end_walks": true`: seen out) |
| `big_on` | a channel's, round and round |
| `big_walk` | while he walks in it, by how far he went (`stride`: tiles to one round) |

A stand-in: `"pics": {"big_1": {"list": 41, "own": true, "from": 0, "to": 9}}`: list 41 of his own pictures, the first ten of them.

## To see it

`xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=aimed --shots=<dir> --phone=1266x585 --touch=1` (the first three built);
`--only=bigmoves --swipeholdall=1 --of=<key>`: any of them in a crowd, its moments side by side in `<dir>/<key>.png` (add yours to CASES in `check_big_moves.gd`). In your own check:
`h.aim_hold.start(way, "test")`, wait, `h.aim_hold.aim(way, share)`, `h.aim_hold.let_go()`; the plain roll: `h.auto_roll = h.world + way * 3.0`.
