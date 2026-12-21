## THE HEADSMAN'S ENTRANCE (floor 2), for boss_cine.gd (BOSS INTROS, off till his yes to its film). The pattern for every boss: one
## file per kind, named for it, holding `ENTRANCE` (what boss_cine.gd's header says it may hold) and, if its beats need one, static
## functions of its own for `"do": "own"` beats.
## THE SCENE MADE FOR HIM (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md; his own moves for it: src/art/headsman2_scene.ts, baked by
## tools/godot_bake_entrance_move.ts): the hero comes into the yard and the gate drops behind him. The Headsman is at his work and has
## not turned: running a whetstone up his axe's edge, twice, sparks spraying off it (list `whet`); he swings the axe up onto his
## shoulder, pulls his list from his sash and shakes it open to the floor, reads down it and stops, a name on it alight (`list`); his
## hood snaps round to you, "Your name is on my list.", the list let fall, and he whips round into a crouch behind his planted axe
## (`turn`), which is the first frame of his vault: from there the vault over the yard's wall and the axe down between you, as in the
## film of it that was liked (headsman.gd ACTS "vault"), then his name, his swing, the fight.
## While he works the yard's wall before him is seen through round him, as walls are round the hero (stands.gd `through`), so that
## all of it is seen; it comes back as he springs, and he goes up over it as before. The list he let fall lies on the stones (its
## picture, `headsman-listLying.png`) through the fight, flat and harmless.
## Each move a list of its own, each beat its own line here: a beat moved or taken out changes no other file.
extends RefCounted

## (his moves' lengths, as baked: 31 frames, 31, 13 at 30 a second; each ends on the first frame of the next)
const WHET := 1.0
const LIST := 1.0
const TURN := 12.0 / 30.0
const T_LIST := WHET
const T_TURN := T_LIST + LIST
const T_VAULT := T_TURN + TURN
## (where in his vault's pictures it takes over: the crouch his turn ends in, art/headsman2_turn.ts VAULT_FROM; and so its slam and its end)
const FROM := 0.24
const SLAM := T_VAULT + 1.44 - FROM
const OVER := T_VAULT + 2.5 - FROM
## (his line, said as his hood comes round to you: one of his three, voiced)
const LINE := "Your name is on my list."

const ENTRANCE := {
	"long": OVER + 1.53 + 0.37,
	"zoom": 2.0, "toward": 0.97, "up": 34.0, "ease": 10.0,
	"follow": {"from": T_VAULT + 0.85 - FROM, "to": T_VAULT + 1.35 - FROM, "fwd": 3.061862178478973, "left": 0.0},
	"both": {"from": T_VAULT + 0.95 - FROM, "to": SLAM},
	## (the pool under him only once he is over the wall, never laid on its face)
	"light": {"r": 52.0, "a": 0.95, "up": 30.0, "pool": "#ffd27a", "pool_a": 0.35, "pool_r": 46.0, "pool_from": T_VAULT + 1.35 - FROM, "pool_in": 0.2},
	"beats": [
		{"t": 0.0, "do": "own", "fn": "seen_through"},
		{"t": 0.0, "do": "clip", "clip": "whet", "face": true},
		{"t": T_LIST, "do": "clip", "clip": "list"},
		{"t": T_TURN, "do": "clip", "clip": "turn"},
		{"t": T_TURN + 2.0 / 30.0, "do": "own", "fn": "his_line", "secs": 2.4},
		{"t": T_VAULT, "do": "own", "fn": "lay_list"},
		{"t": T_VAULT, "do": "clip", "clip": "vault", "from": FROM},
		{"t": T_VAULT, "do": "sound", "name": "boss_roar", "db": -6.0},
		## (the wall before him back as he springs: he goes up over it)
		{"t": T_VAULT + 0.56 - FROM, "do": "own", "fn": "not_seen_through"},
		{"t": SLAM, "do": "slam", "fwd": 6.121, "left": -0.102},
		{"t": SLAM, "do": "kick", "n": 7.0},
		{"t": SLAM, "do": "hold", "secs": 0.1},
		{"t": SLAM, "do": "sound", "name": "slam", "db": 0.0},
		{"t": SLAM, "do": "sound", "name": "explode", "db": -4.0},
		{"t": OVER - 0.5, "do": "name", "secs": 3.4},
		{"t": OVER, "do": "move", "fwd": 3.061862178478973, "left": 0.0},
		{"t": OVER, "do": "clip", "clip": "attack", "face": true},
		{"t": OVER, "do": "sound", "name": "swing", "db": -2.0},
		{"t": OVER + 1.53, "do": "idle"},
	],
}

const Stands := preload("res://scripts/stands.gd")
## (how far round him the wall is seen through, picture pixels, and how faint: wider and fainter than round the hero, 192 and 0.2;
## and how far up him it is judged from, so that the wall's tops over his hood are seen through too)
const THROUGH := [260.0, 0.06, 110.0]


## (the window through whatever of the walls stands whole before him, its middle so far up and across from his feet and its size,
## picture px: his whole picture, the axe out to his side and the list down to the floor, inside it)
const WINDOW_AT := Vector2(30, -80)
const WINDOW_R := Vector2(210, 160)


## The wall between the eye and him seen through round him while he works: its faces faded as round the hero (stands.gd `through`,
## let go of with this entrance), and the wall's tops and whatever else of it stands whole opened by the place's own second window
## (look.gd spot_window, as the city's gate has it), so that the whole of what he does is seen.
static func seen_through(c, _b) -> void:
	not_seen_through(c, _b)
	Stands.through.append([c.m, THROUGH[0], THROUGH[1], c, THROUGH[2]])
	var look = _look(c)
	if look != null:
		look.spot_window = {"mid": c.m.position + WINDOW_AT, "r": WINDOW_R, "d": c.m.world.x + c.m.world.y, "on": true}


static func not_seen_through(c, _b) -> void:
	var keep: Array = []
	for e in Stands.through:
		if e[0] != c.m and is_instance_valid(e[3]):
			keep.append(e)
	Stands.through = keep
	var look = _look(c)
	if look != null and not (look.spot_window as Dictionary).is_empty():
		look.spot_window["on"] = false


static func _look(c):
	return c.m.mgr.main.look if c.m.mgr != null and c.m.mgr.main != null else null


## His line, his own (doors.gd LINES has it, voiced): said as his hood comes round.
static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b.get("secs", 2.4)))


## The list he let fall, laid on the stones where it fell, as his turn's last frame drew it (the vault's pictures have it not): a
## picture on the floor's own layer (look.gd flat_layer), under every figure, hung from his feet as his own pictures are.
static func lay_list(c, _b) -> void:
	var m = c.m
	var look = _look(c)
	if look == null or look.flat_layer == null:
		return
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/headsman-entrance.json"))
	var p: Dictionary = data.get("props", {}).get("listLying", {})
	if p.is_empty():
		return
	var d := float(p.get("density", 1))
	var s := Sprite2D.new()
	s.texture = load("res://assets/monsters/" + str(p["file"]))
	s.centered = false
	s.offset = -Vector2(float(p["ax"]), float(p["ay"])) * d
	s.scale = m._sprite.scale
	s.position = m.position + m._sprite.position
	s.name = "headsman_list_lying"
	look.flat_layer.add_child(s)
