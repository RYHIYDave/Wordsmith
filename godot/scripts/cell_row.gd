## FLOOR 2'S CELL ROW, ITS LOOK (docs/gameplay/cell_row_and_diggers_breach.md, 1c, 1d, 1f, 1h), BEHIND THE SWITCH CELL_ROW_LOOK, OFF:
## pictures first; nothing of floor 2 lays it until he has seen it and said yes. Its pieces are baked by tools/godot_bake_cell_row.ts
## (assets/cellrow/place.json, art/cell_row.ts), its two figures by tools/godot_bake_cell_row_figs.ts (assets/monsters/irons8.*,
## turnkey8.*, art/cell_row_figs.ts) and the irons off his hook with them (assets/cellrow/irons_*.png).
##
## What is here is what Art draws, laid in A TEST ROOM (`lay`) the check lays and films (--only=cellrow, check_cell_row.gd): a hall
## of three cells with their doors along x, a cell's door along y off the guard room, the guard room, the way on into the
## turnkey's room and his gate; and the row's moments as the plan has them, played by its figures as puppets (no rules of the
## game's monsters: the game's own kinds for them are the main chat's to make, `monster.gd` CELL_ROW_FIGURES already showing
## them from all eight sides):
##   THE ROW WAKES: the first time he steps into the hall, the grille of every cell with prisoners lights with their eyes, the
##     nearest first, the next 0.08 s after; an empty cell's stays dark. Eyes in pairs, one to four at different heights, the
##     enemy's pink burning to gold, each pair blinking out of step every 2 to 4 s.
##   THE RATTLE: within 6 tiles of a shut door with prisoners behind it, the leaf jolts in its frame (four frames played unevenly,
##     about 8 a second), dust sifting from its head, its ring swinging, the eyes jostled.
##   IT BANGS OPEN within 4 tiles: flung flat against the wall (two frames), a burst of dust, the rebound and the settle in 0.3 s;
##     the prisoners come out one at a time, stumbling through the doorway, and follow him at 2.2 tiles a second.
##   THE IRONS: the turnkey unhooks them and whirls them overhead (0.75 s); his line of throw is marked on the floor from him out to
##     7 tiles in the enemy's pink burning to gold, following the hero, still its last 0.2 s; then the irons fly along it at 14 tiles
##     a second, spinning on their chain; the first thing they meet, the hero (in irons: 40% slower for 2.5 s, the irons on his
##     ankles in plain iron, no glow) or a wall; they lie where they fell for a second and are gone.
##   HIS GATE: its portcullis down, and its rise in 1.1 s.
##   THE DARK: the row is indoors and unlit but by its torches, braziers and candles (and his own pool): the place's dark over
##     everything, cut round each light, the fires' glow added over it, the eyes' over that.
extends Node2D

const Ink := preload("res://scripts/ink.gd")

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Things := preload("res://scripts/things_anew.gd")
const FloorMap := preload("res://scripts/floor_map.gd")

## THE SWITCH: off until his yes to the pictures. It comes on with floor 2's own (main.gd LONGER 2, `--longer=2`): the floor laid
## longer with the row is floor2v3, and the row is laid on it (`lay_floor`).
const CELL_ROW_LOOK := true
const DIR := "res://assets/cellrow/"
const FIGS := "res://assets/monsters"
const FLAME2 := Color("#ff4f8a")
const FLAME3 := Color("#ffb070")
const WAKE_STAGGER := 0.08
const RATTLE_NEAR := 6.0
const BANG_NEAR := 4.0
const OUT_EVERY := 0.55
const IRONS_PACE := 2.2
## (the turnkey's name as the floor's file gives it him: Story's to write, game/cell_row_way.ts TURNKEY_NAME)
const TURNKEY_NAME_SHOWN := "THE TURNKEY"
const TURNKEY_PACE := 1.6
const IRONS_FLY := 14.0
const IRONS_SLOW := 0.4
const IRONS_SLOW_T := 2.5
const IRONS_LIE := 1.0
const MARK_REACH := 7.0
const MARK_NEAR := 2.5
const DARK := Color("#05040c")
const DARK_A := 0.84
const MOST_LIGHTS := 48
## (on the floor, how far over its ground the row's walls and what stands in it rise, screen px: its walls' pictures stand 63 over
## a tile's top corner; the dark beyond that is whole: _lay_dark)
const SEAL_RISE := 72.0
## The irons shown at twice the measure they are painted to (_draw_air)
const IRONS_SHOW := 2.0
## FLOOR 2'S BLACK HOLES MENDED (his words, 6 Dec 2026: “There are still black holes in floor 2”), ON at his yes to its pictures
## (7 Dec 2026: “Yes, put it in (Recommended)”).
## Inside the row on the floor its ground ended in the plain dark on every side toward the eye (the row stands only its far walls, and
## beyond its walls the dark is whole), and through its two ways out (the west door, his gate) the courtyards were black. With it on:
## its walls toward the eye stand too (the halls', the rooms', the ways out's near sides), seen through round him as every wall of the
## floor is (stands.gd), so that its ground ends at a wall, not at the black; and through each way out the ground beyond is seen,
## going into the dark over APRON tiles (what stands there with it, a monster on it not hidden). `--rowmend=1` for its pictures.
const ROW_MEND := true
const APRON := 5
var mend := false
## (ROW_MEND) the walls toward the eye: tile -> [its face along x, its face along y]; the ground through the ways out: tile -> how
## many tiles out; the walls at that ground's back, in the row's block, whose look stays drawn while he is inside: tile -> true
var front := {}
var apron := {}
var apron_walls := {}
## (the walls the row stands of itself, _lay_walls)
var _row_walls := {}

var M
var hero
var map: FloorMap
var data := {}
var sheets: Array[Texture2D] = []
var lists := {}
var irons_art: BakedFigure
var turnkey_art: BakedFigure
var fly_tex: Texture2D
var lie_tex: Texture2D
var ankle_tex: Texture2D
var irons_show := float(IRONS_SHOW)
var fx := {}
var o := Vector2i.ZERO
var floor_node: Node2D
var stands: Node2D
var dark: ColorRect
var glow: ColorRect
var air: Node2D
var floor_at := {}
var lit: Array = []  # [screen point (picture px), r (picture px), a, color, flicker]
var anims: Array = []  # {node, keys, fps}
var doors: Array = []
var puppets: Array = []
var turnkey = null
var gate := {}
var irons := {}  # the irons off his hook: {state, pos, dir, t, h, start}
var mark := {}  # his line of throw: {from, to, k, t}
var on_ankles := 0.0
var lying := {}
var woke := -1.0
var t := 0.0
## (the check's own: a door, a gate or the turnkey held as it is, by its moments' rules or not)
var rules := true
var hall_rect := Rect2()

## ON THE FLOOR ITSELF (`lay_floor`: floor 2 laid longer, floor2v3; the plan's card 6). The row's rooms are the floor's own (the map-maker
## lays them: layout.json `cellRow`), its tiles absolute (o is 0, 0); its cells' doors are bound to the prisoners the floor lays in
## them (monsters.json `row`), who are shut in, asleep, out of everything's reach (monster.gd held_in) until the door bangs open and
## their turn comes to come out; its turnkey a monster of the game's (turnkey.gd). Seen from outside, the row is a block under its
## roof (the look's, tools/godot_looks.ts): what is in it is drawn only while he is inside it (`inside`), and then the look's block
## is not.
var on_floor := false
var R := {}
var rect := Rect2i()
var rooms := {}
var cell_rs: Array = []
var door_ks: Array = []
var gate_x := GATE_X
var gate_wall_y := GATE_WALL_Y
var row_nodes: Array = []
var halls: Array = []
var outs: Array = []
var inside := true
## THE ROW MADE SOLID (row_anew.gd, floor 2 under the open sky): it draws the row, its doors and his gate; what happens in it stays this file's.
var solid = null
var key_held := false
var vault := {}
var vault_t := 0.0
## (the row's last line of floor, the halls' and rooms' bottom: what is below it, the ways out, is the courtyards' look's)
var inner_y := 0
## THE VAULT DOOR'S LINE as the key opens it (Story's to write: the plan 1g); and the line as the key is taken
const VAULT_LINE := "The key turns, and the cell door opens."
const KEY_LINE := "The vault key."
const VAULT_NEAR := 2.6
const VAULT_TURN := 0.6


# =================================================================================================
# THE PICTURES

func load_art() -> void:
	data = JSON.parse_string(FileAccess.get_file_as_string(DIR + "place.json"))
	for s in data["sheets"]:
		sheets.append(_tex(DIR + s))
	lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "lists.json"))
	irons_art = BakedFigure.new(FIGS, "irons8", lists)
	turnkey_art = BakedFigure.new(FIGS, "turnkey8", lists)
	fly_tex = _tex(DIR + "irons_fly.png")
	lie_tex = _tex(DIR + "irons_lie.png")
	ankle_tex = _tex(DIR + "irons_ankles.png")
	fx = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "irons_fx.json"))
	# (painted anew, behind THINGS_ANEW: twice as fine, and so shown at their own size)
	if Things.THINGS_ANEW:
		irons_art = Things.figure(BakedFigure, "irons8", lists)
		fly_tex = _tex(Things.DIR + "irons_fly.png")
		lie_tex = _tex(Things.DIR + "irons_lie.png")
		ankle_tex = _tex(Things.DIR + "irons_ankles.png")
		fx["canvas"] = {"w": 168, "h": 120, "ax": 84, "ay": 80}
		irons_show = 1.0


static func _tex(path: String) -> Texture2D:
	if ResourceLoader.exists(path):
		return load(path)
	var img := Image.load_from_file(ProjectSettings.globalize_path(path))
	return ImageTexture.create_from_image(img)


func has_pic(key: String) -> bool:
	return data["pics"].has(key)


func pic(key: String) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.set_meta("dy", 0.0)
	set_pic(s, key)
	return s


func set_pic(s: Sprite2D, key: String) -> void:
	var q: Array = data["pics"][key]
	s.texture = sheets[int(q[0])]
	s.region_rect = Rect2(q[1], q[2], q[3], q[4])
	s.offset = Vector2(-float(q[5]), -float(q[6]) + float(s.get_meta("dy")))
	s.set_meta("key", key)


## A picture stood among the figures: its anchor at the screen point `at` (picture px), sorted at depth `d` (tiles).
func stand(key: String, at: Vector2, d: float) -> Sprite2D:
	var s := pic(key)
	s.set_meta("dy", at.y - d * Iso.HH)
	s.position = Vector2(at.x, d * Iso.HH)
	s.set_meta("row", true)
	set_pic(s, key)
	stands.add_child(s)
	row_nodes.append(s)
	return s


func lie(key: String, at: Vector2) -> Sprite2D:
	var s := pic(key)
	s.position = at
	floor_node.add_child(s)
	return s


## The lights a picture gives off (the bake's, game pixels from its anchor), at its anchor's screen point.
func lights_of(key: String, at: Vector2, flicker := 0.0) -> void:
	for l in data["lights"].get(key, []):
		lit.append([at + Vector2(float(l[0]), float(l[1])) * 2.0, float(l[2]) * 2.0, float(l[3]), Color(l[4]), flicker])


static func scr(x: float, y: float) -> Vector2:
	return Iso.to_screen(x, y)


# =================================================================================================
# THE TEST ROOM: laid at tile `at` of the floor's map (in rock), the floor carved for him to walk on

## Every room of it, in tiles from its corner (x, y, w, h).
const HALL := Rect2i(0, 0, 20, 4)
const CELLS := [Rect2i(2, -6, 4, 3), Rect2i(9, -6, 4, 3), Rect2i(16, -6, 4, 3)]
const GUARD := Rect2i(-12, -3, 9, 9)
const WEST_WAY := Rect2i(-3, 0, 3, 3)
const EAST_WAY := Rect2i(20, 0, 3, 3)
const HIS_ROOM := Rect2i(23, -3, 11, 9)
const WEST_CELL := Rect2i(-18, 0, 3, 4)
## (his gate: the way through in his room's back wall, three wide, and the way beyond it)
const GATE_X := 27
const GATE_WALL_Y := -4
const BEYOND := Rect2i(27, -8, 3, 4)


func lay(main, at: Vector2i) -> void:
	M = main
	hero = M.hero
	map = M.map
	o = at
	stands = M.look.stands if M.look != null else M._place
	floor_node = Node2D.new()
	floor_node.name = "CellRowFloor"
	M._place.add_child(floor_node)
	if M.look != null:
		M._place.move_child(floor_node, M.look.floor_layer.get_index() + 1)
	var rects: Array = [HALL, GUARD, WEST_WAY, EAST_WAY, HIS_ROOM, WEST_CELL, BEYOND]
	rects.append_array(CELLS)
	for r in rects:
		for y in range(r.position.y, r.end.y):
			for x in range(r.position.x, r.end.x):
				floor_at[Vector2i(x, y)] = true
	# (the ways from the hall to the cells: a tile wide, through three of rock, the door at the hall's end)
	for c in CELLS:
		for y in [-3, -2, -1]:
			floor_at[Vector2i(c.position.x + 1, y)] = true
	for x in [-16, -15, -14, -13]:
		floor_at[Vector2i(x, 1)] = true
	for x in range(GATE_X, GATE_X + 3):
		floor_at[Vector2i(x, GATE_WALL_Y)] = true
	for k in floor_at:
		_carve(k, true)
	_lay_floors()
	_lay_walls()
	_lay_doors()
	_lay_pieces()
	_lay_gate()
	_lay_dark()
	hall_rect = Rect2(Vector2(o) + Vector2(HALL.position), Vector2(HALL.size))


func _carve(k: Vector2i, open: bool) -> void:
	var tx := o.x + k.x
	var ty := o.y + k.y
	if on_floor:
		_block(tx, ty, open)
		return
	if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h:
		return
	var i := ty * map.w + tx
	map.tiles[i] = FloorMap.FLOOR
	map.carved(tx, ty)
	map.walk[i] = 1 if open else 0
	if i < map.cut.size():
		map.cut[i] = 0
	if i < map.height.size():
		map.height[i] = 0
	# (which of its sides a body standing on it may lean over: floor_map.gd may_overlap)
	if i < map.step.size():
		var bits := 0
		for q in [[Vector2i(1, 0), 1], [Vector2i(-1, 0), 2], [Vector2i(0, 1), 4], [Vector2i(0, -1), 8]]:
			if floor_at.has(k + q[0]):
				bits |= int(q[1])
		map.step[i] = bits


func _in(r: Rect2i, k: Vector2i) -> bool:
	return r.has_point(k)


func _lay_floors() -> void:
	for k in floor_at:
		var kind := "flag"
		var h := _hash(k.x, k.y, 3)
		var cell := false
		for c in CELLS:
			cell = cell or _in(c, k)
		cell = cell or _in(WEST_CELL, k)
		if cell:
			kind = "drift" if h > 0.55 else "straw"
		elif _in(HALL, k) and k.y == 0 and not _door_at(Vector2i(k.x, -1)):
			kind = "gutterX"
		elif _in(HALL, k) or _in(GUARD, k) or _in(HIS_ROOM, k):
			kind = "straw" if h > 0.86 else "flag"
		var list: Array = data["floors"][kind]
		var key: String = list[posmod(k.x + o.x, 4) * 4 + posmod(k.y + o.y, 4)]
		lie(key, scr(o.x + k.x, o.y + k.y))


func _door_at(k: Vector2i) -> bool:
	if on_floor:
		return door_ks.has(k)
	for c in CELLS:
		if k == Vector2i(c.position.x + 1, -1):
			return true
	return k == Vector2i(-13, 1)


## The bays of the walls, by tile and face: what each is set with (the rest bare stone, a stroke of tallies here and there).
func _bay(k: Vector2i, along_x: bool) -> String:
	if on_floor:
		return _bay_floor(k, along_x)
	if _door_at(k):
		return "door"
	if along_x and k.y == -1 and _in(Rect2i(0, -1, 20, 1), k):
		for c in CELLS:
			if k.x == c.position.x + 2:
				return "tallies"
		return {1: "torch", 6: "irons", 8: "torch", 13: "hatch", 15: "torch", 19: "irons"}.get(k.x, "bare")
	if along_x and k.y == -7:
		return "shackles" if k.x in [3, 11, 18] else "bare"
	if not along_x and k.x == -19:
		return "shackles" if k.y == 2 else "bare"
	if along_x and k.y == -4 and _in(Rect2i(-12, -4, 9, 1), k):
		return {-11: "torch", -8: "rack", -7: "rack", -5: "torch"}.get(k.x, "bare")
	if along_x and k.y == -4 and _in(Rect2i(23, -4, 11, 1), k):
		return {24: "pegs", 25: "torch", 32: "hatch", 33: "torch"}.get(k.x, "bare")
	if not along_x and k.x == -13:
		return "torch" if k.y == 4 else "bare"
	return "tallies" if _hash(k.x, k.y, 9) > 0.93 else "bare"


func _lay_walls() -> void:
	var seen := {}
	for k in floor_at:
		for n in [Vector2i(k.x, k.y - 1), Vector2i(k.x - 1, k.y)]:
			if floor_at.has(n) and not _door_at(n):
				continue
			seen[n] = true
	# (the door tiles stand as walls too: their doorways)
	for k in floor_at:
		if _door_at(k):
			seen[k] = true
	_row_walls = seen
	for k in seen:
		var x_face: bool = floor_at.has(Vector2i(k.x, k.y + 1)) and not (_door_at(k) and _y_door(k))
		var y_face: bool = floor_at.has(Vector2i(k.x + 1, k.y)) and not (_door_at(k) and not _y_door(k))
		# (his gatehouse stands there instead)
		if k.y == gate_wall_y and k.x >= gate_x - 1 and k.x <= gate_x + 3:
			continue
		var top := scr(o.x + k.x, o.y + k.y)
		var d := float(o.x + k.x + o.y + k.y + 1)
		for face in [true, false]:
			if (face and not x_face) or (not face and not y_face):
				continue
			var kind := _bay(k, face)
			var keys: Array = data["walls"][kind]["x" if face else "y"]
			var s := stand(keys[0], top, d)
			if keys.size() > 1:
				anims.append({"node": s, "keys": keys, "fps": 8.0, "phase": _hash(k.x, k.y, 5) * 3.0})
				lights_of(keys[0], top, 0.08)


func _lay_pieces() -> void:
	# THE GUARD ROOM: the keepers' long table (the cult's black candles burning on it), a bench, one kicked over; the brazier in
	# the middle, the room's light; a stool, a pail
	_piece("table", Vector2(-9, 0.5))
	_piece("bench", Vector2(-9, -0.6))
	_piece("bench, kicked over", Vector2(-9.2, 1.6))
	_piece("brazier", Vector2(-6.5, 3.5))
	_piece("stool", Vector2(-5, 0))
	_piece("stool, kicked over", Vector2(-10.6, 3.6))
	_piece("pail", Vector2(-11.4, 4.6))
	# THE TURNKEY'S ROOM: his high desk with the great ledger, his stool; a brazier; (his board of pegs and the barred window on
	# its back wall)
	_piece("his desk", Vector2(29.2, -2.2))
	_piece("his stool", Vector2(30.6, -1.3))
	_piece("brazier", Vector2(27.5, 2.5))
	_piece("barrel", Vector2(32.4, 4.4))
	# THE CELLS: the first two a pallet, the empty one the slumped one in irons against its back wall, an urn; slop buckets
	_piece("pallet", Vector2(2.2, -6.0))
	_piece("pail", Vector2(5.3, -4.4))
	_piece("pallet", Vector2(9.2, -6.0))
	_piece("the slumped one", Vector2(17.6, -5.55))
	_piece("urn", Vector2(19.3, -5.3))
	_piece("pail", Vector2(16.4, -4.3))
	_piece("pallet", Vector2(-18, 0.2))


func _piece(name: String, at: Vector2) -> void:
	var p: Dictionary = data["pieces"][name]
	var w := Vector2(o) + at
	var centre: bool = p.get("centre", false)
	var a := scr(w.x + (0.5 if centre else 0.0), w.y + (0.5 if centre else 0.0))
	var d: float = w.x + w.y + (1.0 if centre else float(p["d"]))
	var keys: Array = p["frames"]
	var s := stand(keys[0], a, d)
	if keys.size() > 1:
		anims.append({"node": s, "keys": keys, "fps": float(p["fps"]) if float(p["fps"]) > 0.0 else 8.0, "phase": _hash(int(at.x), int(at.y), 6)})
	lights_of(keys[0], a, 0.1)


func _lay_gate() -> void:
	var g: Dictionary = data["gate"]["x"]
	var x0 := float(o.x + gate_x)
	var yf := float(o.y + gate_wall_y + 1)
	gate = {"raise": 0, "t": -1.0, "bars": [], "rise": data["gate"]["rise"]}
	for q in g["house"] if solid == null else []:
		stand(q[0], scr(x0 + float(q[1]), yf), x0 + float(q[1]) + yf + 0.02).set_meta("gate", true)
	_gate_bars(0)
	for x in range(gate_x, gate_x + 3):
		_carve(Vector2i(x, gate_wall_y), false)


func _gate_bars(r: int) -> void:
	if solid != null:
		gate["raise"] = r
		M.look.anew.show_gate(float(r) / 93.0)
		return
	for s in gate["bars"]:
		row_nodes.erase(s)
		s.queue_free()
	gate["bars"] = []
	var g: Dictionary = data["gate"]["x"]
	var x0 := float(o.x + gate_x)
	var yf := float(o.y + gate_wall_y + 1)
	for q in g["bars"][str(r)]:
		var b := stand(q[0], scr(x0 + float(q[1]), yf), x0 + float(q[1]) + yf + 0.01)
		b.set_meta("gate", true)
		gate["bars"].append(b)
	gate["raise"] = r


## The gate lifted a few dots in its arch and let drop (boss_cines/turnkey.gd: it jolts): the picture only.
func jolt_gate(up: float) -> void:
	if gate.is_empty() or int(gate["raise"]) != 0 or float(gate["t"]) >= 0.0:
		return
	if solid != null:
		M.look.anew.show_gate(roundf(up) / 93.0)
		return
	for s in gate["bars"]:
		s.position.y += float(gate.get("jolt", 0.0)) - roundf(up)
	gate["jolt"] = roundf(up)


## How long his lock's fall comes before the gate's rise, seconds.
const LOCK_FIRST := 0.55


func raise_gate() -> void:
	gate["t"] = 0.0
	# (the lock he hung on it as he came falls off it: boss_cines/turnkey.gd)
	var lk = gate.get("lock")
	if lk != null and is_instance_valid(lk):
		# (it breaks open, and drops; then the gate goes up)
		gate["t"] = -1.0
		var after: Tween = create_tween()
		after.tween_interval(LOCK_FIRST)
		after.tween_callback(func() -> void: gate["t"] = 0.0)
		var sprung: Array = lk.get_meta("open", [])
		if not sprung.is_empty():
			lk.texture = sprung[0]
			lk.offset = sprung[1]
		if on_floor and M != null and M.sfx != null:
			TurnkeyNew.say(M.sfx, "f3_chains", -4.0, 0.8, 1)
		var falls: Tween = lk.create_tween()
		falls.tween_interval(0.12)
		falls.tween_property(lk, "offset:y", lk.offset.y + 40.0, 0.28).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
		falls.tween_property(lk, "modulate:a", 0.0, 0.5).set_delay(0.6)
		falls.tween_callback(lk.queue_free)
	if on_floor and M != null and M.sfx != null:
		# (painted anew, his gate goes up deep and slow behind his fall)
		if TurnkeyNew.TURNKEY_ANEW:
			get_tree().create_timer(0.7 + (LOCK_FIRST if float(gate["t"]) < 0.0 else 0.0)).timeout.connect(func() -> void: TurnkeyNew.say(M.sfx, "portcullis", -9.0, 0.55, 2))
		else:
			M.sfx.play("gate_rise", linear_to_db(0.8))


func _step_gate(dt: float) -> void:
	if float(gate["t"]) < 0.0:
		return
	gate["t"] = float(gate["t"]) + dt
	var rise: Array = gate["rise"]
	var f := mini(int(float(gate["t"]) * 30.0), rise.size() - 1)
	if int(rise[f]) != int(gate["raise"]):
		_gate_bars(int(rise[f]))
	if f == rise.size() - 1:
		gate["t"] = -1.0
		for x in range(gate_x, gate_x + 3):
			_carve(Vector2i(x, gate_wall_y), true)


# =================================================================================================
# THE CELL DOORS

func _lay_doors() -> void:
	var eyes_of := [2, 3, 0]
	for i in CELLS.size():
		var c: Rect2i = CELLS[i]
		_door(Vector2i(c.position.x + 1, -1), true, eyes_of[i], Vector2(c.position.x + 1.5, -2.2))
	_door(Vector2i(-13, 1), false, 4, Vector2(-14.2, 1.5))


func _door(k: Vector2i, along_x: bool, n: int, inside: Vector2) -> void:
	var ax := "x" if along_x else "y"
	var L: Dictionary = data["leaf"][ax]
	var top := scr(o.x + k.x, o.y + k.y)
	var d0 := float(o.x + k.x + o.y + k.y)
	var s := stand(L["shut"], top, d0 + float(L["d"][L["shut"]]))
	var pairs: Array = []
	var heights := [0.0, 2.5, -2.0, 1.0]
	var across := [0.0, -2.5, 2.0, 1.5]
	for j in n:
		pairs.append({"dx": across[j] if n > 1 else 0.0, "dy": heights[j] * (1.0 if j % 2 == 0 else -1.0) + (1.0 if n == 1 else 0.0),
			"every": 2.0 + _hash(k.x, j, 11) * 2.0, "phase": _hash(k.x, j, 12) * 4.0, "burn": _hash(k.x, j, 13) * TAU})
	doors.append({"k": k, "along_x": along_x, "ax": ax, "leaf": s, "top": top, "d0": d0, "pairs": pairs, "state": "shut",
		"t": 0.0, "lit_at": -1.0, "next": 0.0, "frame": 0, "jostle": Vector2.ZERO, "dust": null, "inside": [], "in_at": Vector2(o) + inside})
	_carve(k, false)


## Its middle on the floor (where he is measured from).
func door_mid(dd: Dictionary) -> Vector2:
	var k: Vector2i = dd["k"]
	if dd["along_x"]:
		return Vector2(o.x + k.x + 0.5, o.y + k.y + 1.0)
	return Vector2(o.x + k.x + 1.0, o.y + k.y + 0.5)


func _leaf_to(dd: Dictionary, key: String) -> void:
	var L: Dictionary = data["leaf"][dd["ax"]]
	var s: Sprite2D = dd["leaf"]
	var d: float = float(dd["d0"]) + float(L["d"][key])
	s.set_meta("dy", float(dd["top"].y) - d * Iso.HH)
	s.position = Vector2(dd["top"].x, d * Iso.HH)
	set_pic(s, key)
	if solid != null:
		solid.cell_door(int(dd["cell"]), key.get_slice(":", 2))


func _dust(dd: Dictionary, kind: String, f: int) -> void:
	if solid != null:
		return
	var D: Dictionary = data["dust"][dd["ax"]]
	var frames: Array = D[kind]
	if f < 0 or f >= frames.size():
		if dd["dust"] != null:
			dd["dust"].queue_free()
			dd["dust"] = null
		return
	if dd["dust"] == null:
		dd["dust"] = stand(frames[f], dd["top"], float(dd["d0"]) + 1.9)
	else:
		set_pic(dd["dust"], frames[f])


func open_door(dd: Dictionary) -> void:
	if dd["state"] == "bang" or dd["state"] == "open":
		return
	dd["state"] = "bang"
	dd["t"] = 0.0
	_carve(dd["k"], true)


func _step_doors(dt: float) -> void:
	var hw: Vector2 = hero.world
	if on_floor:
		_wake_halls(hw)
	# THE ROW WAKES: the first time he is in the hall, every grille with prisoners lit, the nearest first
	elif woke < 0.0 and rules and hall_rect.grow(0.2).has_point(hw):
		woke = t
		var order: Array = doors.duplicate()
		order.sort_custom(func(a, b): return door_mid(a).distance_to(hw) < door_mid(b).distance_to(hw))
		var i := 0
		for dd in order:
			if not (dd["pairs"] as Array).is_empty():
				dd["lit_at"] = t + i * WAKE_STAGGER
				i += 1
	for dd in doors:
		var far: float = door_mid(dd).distance_to(hw)
		var full: bool = not (dd["inside"] as Array).is_empty() or not (dd["pairs"] as Array).is_empty()
		match dd["state"]:
			"shut", "rattle":
				if rules and far <= BANG_NEAR and (not on_floor or hero.alive):
					open_door(dd)
				elif rules and full and far <= RATTLE_NEAR and dd["lit_at"] >= 0.0 and t >= dd["lit_at"]:
					dd["state"] = "rattle"
				elif rules and dd["state"] == "rattle":
					dd["state"] = "shut"
					_leaf_to(dd, data["leaf"][dd["ax"]]["shut"])
					_dust(dd, "head", -1)
					dd["jostle"] = Vector2.ZERO
				if dd["state"] == "rattle":
					_rattle(dd, dt)
			"bang":
				# (its frame by the time it has been banging open as this frame begins, counted on after: counted on first, the
				# first frame, the leaf flung out past square, was never shown at the game's speed, 30 a second)
				var at: Array = data["bang_at"]
				var bang: Array = data["leaf"][dd["ax"]]["bang"]
				var f := 0
				for j in at.size():
					if float(dd["t"]) + 0.0001 >= float(at[j]):
						f = j
				_leaf_to(dd, bang[f])
				_dust(dd, "burst", int(float(dd["t"]) * 30.0 + 0.0001))
				dd["t"] = float(dd["t"]) + dt
				if float(dd["t"]) > 0.34:
					dd["state"] = "open"
					dd["t"] = 0.0
					_leaf_to(dd, data["leaf"][dd["ax"]]["open"])
			"open":
				var before := float(dd["t"])
				dd["t"] = before + dt
				_dust(dd, "burst", int(float(dd["t"] + 0.34) * 30.0))
				# (the prisoners out one at a time through the doorway)
				var ins: Array = dd["inside"]
				for j in ins.size():
					var when := 0.05 + j * OUT_EVERY
					if before < when and float(dd["t"]) >= when:
						if on_floor:
							_come_out_m(dd, ins[j])
						else:
							_come_out(dd, ins[j])


func _rattle(dd: Dictionary, dt: float) -> void:
	dd["t"] = float(dd["t"]) + dt
	dd["next"] = float(dd["next"]) - dt
	if float(dd["next"]) <= 0.0:
		# (unevenly: about 8 a second, now quicker, now a catch)
		var r := _hash(int(t * 97.0), dd["k"].x, 21)
		dd["next"] = 0.07 + r * 0.11 + (0.12 if r > 0.85 else 0.0)
		var f: int = (int(dd["frame"]) + 1 + (1 if r > 0.6 else 0)) % 4
		dd["frame"] = f
		_leaf_to(dd, data["leaf"][dd["ax"]]["rattle"][f])
		dd["jostle"] = Vector2(roundf((_hash(f, int(t * 31.0), 22) - 0.5) * 2.0), roundf((_hash(f, int(t * 37.0), 23) - 0.5) * 2.0))
	_dust(dd, "head", int(float(dd["t"]) * 8.0) % 4)


# =================================================================================================
# THE FIGURES, AS PUPPETS: a picture of the figure's from the side it is seen from as it faces, its list played

class Puppet extends Node2D:
	var art
	var world := Vector2.ZERO
	var face := Vector2(1, 0)
	var list := "idle"
	var at := 0.0
	var once := false
	var spr := Sprite2D.new()
	var lights: Array = []
	var shadow := 10.0
	var what := ""
	var state := "stand"
	var cool := 0.0
	var ankles := false
	## (still behind a wall, coming out through its doorway: drawn behind the wall's stones, as far back as `cap`, till it is
	## past `past` along x (or y): the wall's face and a little more)
	var cap := INF
	var past := Vector3.ZERO

	func _init(a, w: Vector2, f: Vector2) -> void:
		art = a
		world = w
		face = f
		spr.centered = false
		add_child(spr)

	func play(l: String, keep := false) -> void:
		if list == l and keep:
			return
		list = l
		at = 0.0
		once = not (l in ["idle", "walk"])

	func done() -> bool:
		return once and at >= art.length(list)

	func show_now() -> void:
		var sp := Iso.to_screen(world.x, world.y)
		if cap < INF and (world.x if past.x > 0.5 else world.y) >= past.y:
			cap = INF
		var d := world.x + world.y
		var lift := 0.0
		if d > cap:
			lift = (d - cap) * Iso.HH
		position = sp - Vector2(0, lift)
		spr.position = Vector2(0, lift)
		var n: int = art.count(0, list)
		if n == 0:
			return
		var i := int(at * art.fps(list))
		i = i % n if not once else mini(i, n - 1)
		var f: Dictionary = art.frame(face.x, face.y, list, i, true)
		Ink.wear(spr, f["tex"])
		spr.offset = f["offset"]
		spr.flip_h = f["flip"]
		spr.scale = Vector2.ONE * float(f["scale"])
		lights = f.get("lights", [])
		queue_redraw()

	func _draw() -> void:
		if shadow > 0.0:
			var pts := PackedVector2Array()
			for k in 20:
				var a := TAU * k / 20.0
				pts.append(spr.position + Vector2(cos(a) * shadow * 2.0, sin(a) * shadow))
			draw_colored_polygon(pts, Color(0.02, 0.01, 0.04, 0.45))

	## Where the figure truly stands, from this node (lowered to sort behind a wall: show_now).
	func foot() -> Vector2:
		return spr.position


func puppet(art, at: Vector2, face: Vector2, what := "") -> Puppet:
	var p := Puppet.new(art, Vector2(o) + at, face.normalized())
	p.what = what
	p.shadow = 13.0 if art == turnkey_art else 9.0
	stands.add_child(p)
	puppets.append(p)
	p.show_now()
	return p


## The prisoners behind a door (asleep in the dark till it opens).
func fill(dd: Dictionary, n: int) -> void:
	for j in n:
		var p := puppet(irons_art, Vector2(dd["in_at"]) - Vector2(o) + Vector2(_hash(j, 1, 31) - 0.5, -0.3 - j * 0.5) * (Vector2(0.6, 0.6)), Vector2(0, 1) if dd["along_x"] else Vector2(1, 0), "irons")
		p.state = "asleep"
		p.visible = false
		dd["inside"].append(p)


func _come_out(dd: Dictionary, p: Puppet) -> void:
	p.visible = true
	p.state = "out"
	var k: Vector2i = dd["k"]
	var way := Vector2(0, 1) if dd["along_x"] else Vector2(1, 0)
	# (from the doorway itself: further in, the walls being low to the eye, its head would show over their top before it came out)
	p.world = Vector2(o.x + k.x + 0.5, o.y + k.y + 0.5) - way * 0.05
	p.face = way
	# (behind the wall's stones till it is through the doorway: seen only in it, not over the wall's top)
	# (sorted in front of the way's side wall seen through the doorway, the wall's face at d0, and behind the doorway's frame at
	# d0 + 1: put behind d0, the side wall hid all of it but its feet till it was out)
	p.cap = float(dd["d0"]) + 0.9
	p.past = Vector3(0.0 if dd["along_x"] else 1.0, float((o.y + k.y if dd["along_x"] else o.x + k.x) + 1) + 0.35, 0.0)
	p.play("out")


func put_turnkey(at: Vector2, face: Vector2) -> Puppet:
	turnkey = puppet(turnkey_art, at, face, "turnkey")
	turnkey.state = "stand"
	return turnkey


func _step_puppets(dt: float) -> void:
	var hw: Vector2 = hero.world
	for p in puppets:
		if not is_instance_valid(p):
			continue
		p.at += dt
		if rules and p.what == "irons":
			match p.state:
				"out":
					var way: Vector2 = p.face
					p.world += way * (1.7 * dt)
					if p.done():
						p.state = "follow"
						p.play("walk")
				"follow":
					var to: Vector2 = hw - p.world
					if p.cool > 0.0:
						p.cool -= dt
					# (the line: kept off one another, walking or standing round him, so that they ring him and do not
					# stand in one another)
					var apart := Vector2.ZERO
					for q in puppets:
						if q != p and is_instance_valid(q) and q.what == "irons" and q.visible:
							var dq: Vector2 = p.world - q.world
							if dq.length() < 0.85 and dq.length() > 0.001:
								apart += dq.normalized() * (0.85 - dq.length())
					if to.length() < 0.95 and to.length() > 0.001:
						apart -= to.normalized() * (0.95 - to.length())
					if p.list == "attack" and not p.done():
						p.world = _keep_in(p.world + apart * 1.5 * dt)
					elif to.length() > 1.15:
						p.face = to.normalized()
						p.play("walk", true)
						p.world = _keep_in(p.world + to.normalized() * IRONS_PACE * dt + apart * 2.5 * dt)
					else:
						p.world = _keep_in(p.world + apart * 2.5 * dt)
						if p.cool <= 0.0:
							p.face = to.normalized()
							p.play("attack")
							p.cool = 1.6
						else:
							p.play("idle", true)
		if p == turnkey and rules:
			_step_turnkey(p, dt)
		p.show_now()


func _keep_in(w: Vector2) -> Vector2:
	var k := Vector2i(floori(w.x) - o.x, floori(w.y) - o.y)
	if floor_at.has(k):
		return w
	return Vector2(clampf(w.x, o.x + HALL.position.x + 0.3, o.x + HALL.end.x - 0.3), clampf(w.y, o.y + 0.3, o.y + HALL.end.y - 0.3))


# =================================================================================================
# THE TURNKEY'S IRONS

func throw_irons() -> void:
	if turnkey == null or not irons.is_empty() or turnkey.list == "irons":
		return
	turnkey.play("irons")
	turnkey.face = (hero.world - turnkey.world).normalized()
	mark = {"from": turnkey.world, "to": turnkey.world + turnkey.face * MARK_REACH, "k": 0.0, "held": false}


func _step_turnkey(p: Puppet, dt: float) -> void:
	var tm: Dictionary = _turnkey_times()
	var hw: Vector2 = hero.world
	var far := hw.distance_to(p.world)
	if p.list == "irons":
		var tt := p.at
		# (his line of throw: from him out to 7 tiles, following the hero, still its last 0.2 s)
		if tt < float(tm["hold"]):
			p.face = (hw - p.world).normalized()
			mark["from"] = p.world
			mark["to"] = p.world + p.face * MARK_REACH
		if mark.has("from"):
			mark["k"] = clampf((tt - float(tm["unhook"])) / (float(tm["hold"]) - float(tm["unhook"])), 0.0, 1.0)
		if tt >= float(tm["throw"]) and irons.is_empty():
			var dir: Vector2 = (Vector2(mark["to"]) - Vector2(mark["from"])).normalized()
			var st: Vector2 = p.world + dir * 0.5
			# (thrown low and hard at his feet: from the hand down to the ankles over the way to where he stood)
			irons = {"state": "fly", "pos": st, "dir": dir, "t": 0.0, "h": float(tm["from"][1]), "h0": float(tm["from"][1]), "start": st,
				"aim": clampf(st.distance_to(hw), 1.0, MARK_REACH)}
			mark = {}
		if p.done():
			p.play("idle")
			p.cool = 8.0
		return
	if p.list == "attack":
		if p.done():
			p.play("idle")
		return
	p.cool = maxf(0.0, p.cool - dt)
	if p.state == "stand":
		return
	if far >= MARK_NEAR and far <= MARK_REACH and p.cool <= 0.0:
		throw_irons()
	elif far < 1.6:
		p.face = (hw - p.world).normalized()
		p.play("attack")
	elif far > 1.4:
		p.face = (hw - p.world).normalized()
		p.play("walk", true)
		p.world += p.face * TURNKEY_PACE * dt


func _turnkey_times() -> Dictionary:
	if not has_meta("tk"):
		var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(FIGS + "/turnkey8.json"))
		set_meta("tk", d["cell_row"])
	return get_meta("tk")


func _step_irons(dt: float) -> void:
	if not thuds.is_empty():
		for q in thuds:
			q["t"] = float(q["t"]) + dt
		thuds = thuds.filter(func(q): return float(q["t"]) < 0.55)
		air.queue_redraw()
	if irons.is_empty():
		return
	irons["t"] = float(irons["t"]) + dt
	match irons["state"]:
		"fly":
			var was: Vector2 = irons["pos"]
			var now: Vector2 = was + Vector2(irons["dir"]) * IRONS_FLY * dt
			# (the first thing they meet: him, or a wall)
			var hit := false
			var n := 6
			for j in range(1, n + 1):
				var q := was.lerp(now, float(j) / n)
				if q.distance_to(hero.world) < 0.45 and (not on_floor or (hero.alive and hero._invuln <= 0.0)):
					irons["pos"] = q
					irons["state"] = "ankles"
					irons["t"] = 0.0
					hero.chill(IRONS_SLOW_T, IRONS_SLOW)
					# (on the floor, 0.6 of his blow: turnkey.gd)
					var by = irons.get("by")
					if by != null and is_instance_valid(by) and float(irons.get("dmg", 0.0)) > 0.0:
						by.harm_hero(hero, float(irons["dmg"]))
					hit = true
					break
				if not floor_at.has(Vector2i(floori(q.x) - o.x, floori(q.y) - o.y)) or float(Vector2(irons["start"]).distance_to(q)) > 12.0:
					irons["pos"] = was.lerp(now, float(j - 1) / n)
					irons["state"] = "lie"
					irons["t"] = 0.0
					hit = true
					break
			if not hit:
				irons["pos"] = now
				# (from the hand down to the ankles' height by where he stood, then skimming the floor)
				var gone: float = Vector2(irons["start"]).distance_to(now) / float(irons["aim"])
				irons["h"] = lerpf(float(irons["h0"]), 8.0, clampf(gone, 0.0, 1.0))
		"ankles":
			irons["pos"] = hero.world
			if float(irons["t"]) >= IRONS_SLOW_T:
				irons["state"] = "lie"
				irons["t"] = 0.0
		"lie":
			if float(irons["t"]) >= IRONS_LIE:
				irons = {}
	air.queue_redraw()


# =================================================================================================
# THE DARK, ITS LIGHTS, AND WHAT IS OVER THEM (the eyes, his line of throw, the irons)

## (ON THE FLOOR, beyond its walls plain dark: `sealed`; the row's own ground and walls, a tile a texel of `foot`, from tile `lo`,
## `size` tiles; how far its walls and what stands in it rise over its ground, `rise`, screen px. A point is the row's where it, or
## a point up to `rise` under it, is over the row's ground or walls; elsewhere the dark is whole, whatever light reaches there: the
## courtyards, the sky, their torches not seen)
const ROW_SEAL := """
uniform float sealed = 0.0;
uniform sampler2D foot : filter_linear;
uniform vec2 lo;
uniform vec2 size = vec2(1.0);
uniform float rise = 0.0;
float in_block(vec2 p) {
	vec2 t = vec2((p.x / 32.0 + p.y / 16.0) * 0.5, (p.y / 16.0 - p.x / 32.0) * 0.5);
	vec2 uv = (t - lo) / size;
	if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) {
		return 0.0;
	}
	return smoothstep(0.15, 0.6, texture(foot, uv).r);
}
float of_row(vec2 p) {
	if (sealed < 0.5) {
		return 1.0;
	}
	float k = 0.0;
	for (int i = 0; i <= 12; i++) {
		k = max(k, in_block(p + vec2(0.0, rise * float(i) / 12.0)));
	}
	return k;
}
"""
const DARK_SHADER := """
shader_type canvas_item;
uniform vec4 dark_col;
uniform int n = 0;
uniform vec4 pts[48];
varying vec2 world;
""" + ROW_SEAL + """
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	float cut = 0.0;
	for (int i = 0; i < n; i++) {
		vec2 d = (world - pts[i].xy) / vec2(pts[i].z, pts[i].z * 0.62);
		float k = 1.0 - smoothstep(0.25, 1.0, length(d));
		cut = max(cut, k * pts[i].w);
	}
	COLOR = vec4(dark_col.rgb, mix(1.0, dark_col.a * (1.0 - cut), of_row(world)));
}
"""
const GLOW_SHADER := """
shader_type canvas_item;
render_mode blend_add;
uniform int n = 0;
uniform vec4 pts[48];
uniform vec4 cols[48];
varying vec2 world;
""" + ROW_SEAL + """
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec3 c = vec3(0.0);
	for (int i = 0; i < n; i++) {
		vec2 d = (world - pts[i].xy) / vec2(pts[i].z, pts[i].z * 0.8);
		float k = max(0.0, 1.0 - length(d));
		c += cols[i].rgb * k * k * pts[i].w;
	}
	COLOR = vec4(c * of_row(world), 1.0);
}
"""


func _lay_dark() -> void:
	var lo := scr(o.x - 20, o.y + 7)
	var hi := scr(o.x + 36, o.y - 10)
	var top := scr(o.x - 20, o.y - 10)
	var bot := scr(o.x + 36, o.y + 7)
	if on_floor:
		lo = scr(rect.position.x, rect.end.y + 6)
		hi = scr(rect.end.x, rect.position.y)
		top = scr(rect.position.x, rect.position.y)
		bot = scr(rect.end.x, rect.end.y + 6)
	var r := Rect2(Vector2(lo.x - 400, top.y - 400), Vector2(hi.x - lo.x + 800, bot.y - top.y + 800))
	dark = ColorRect.new()
	dark.position = r.position
	dark.size = r.size
	dark.z_index = 50
	dark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sm := ShaderMaterial.new()
	sm.shader = Shader.new()
	sm.shader.code = DARK_SHADER
	sm.set_shader_parameter("dark_col", Color(DARK.r, DARK.g, DARK.b, DARK_A))
	dark.material = sm
	M._place.add_child(dark)
	glow = ColorRect.new()
	glow.position = r.position
	glow.size = r.size
	glow.z_index = 51
	glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gm := ShaderMaterial.new()
	gm.shader = Shader.new()
	gm.shader.code = GLOW_SHADER
	glow.material = gm
	# (on the floor: beyond the row's walls plain dark, its own glows kept to it)
	if on_floor:
		var ft := _foot_tex()
		for m in [sm, gm]:
			m.set_shader_parameter("sealed", 1.0)
			m.set_shader_parameter("foot", ft)
			m.set_shader_parameter("lo", Vector2(_seal_lo()))
			m.set_shader_parameter("size", Vector2(_seal_size()))
			m.set_shader_parameter("rise", SEAL_RISE)
	M._place.add_child(glow)
	air = Node2D.new()
	air.z_index = 52
	air.draw.connect(_draw_air)
	M._place.add_child(air)


## (on the floor) The row's own ground and the tiles its walls stand on, a texel a tile from two tiles before its block's corner:
## what the dark leaves the row's own (ROW_SEAL).
func _foot_tex() -> ImageTexture:
	var lo: Vector2i = _seal_lo()
	var sz: Vector2i = _seal_size()
	var img := Image.create(sz.x, sz.y, false, Image.FORMAT_L8)
	for k in floor_at:
		for n in [k, Vector2i(k.x, k.y - 1), Vector2i(k.x - 1, k.y), Vector2i(k.x - 1, k.y - 1)]:
			var q: Vector2i = n - lo
			if q.x >= 0 and q.y >= 0 and q.x < sz.x and q.y < sz.y:
				img.set_pixel(q.x, q.y, Color(1, 1, 1))
	# (ROW_MEND: its walls toward the eye the row's too; the ground through its ways out less and less, out to APRON tiles, with the
	# walls at its back)
	if mend:
		# (a wall toward the eye whole, to the edges of its faces: the tiles its faces hang over, down the screen from it, more than
		# half the row's, so that the dark's map, read smoothly between tiles, does not eat into them)
		for k in front:
			for n in [Vector2i(k.x, k.y + 1), Vector2i(k.x + 1, k.y), Vector2i(k.x + 1, k.y + 1), Vector2i(k.x - 1, k.y), Vector2i(k.x, k.y - 1)]:
				var q: Vector2i = n - lo
				if q.x >= 0 and q.y >= 0 and q.x < sz.x and q.y < sz.y and img.get_pixel(q.x, q.y).r < 0.6:
					img.set_pixel(q.x, q.y, Color(0.6, 0.6, 0.6))
		for k in front:
			var q: Vector2i = k - lo
			if q.x >= 0 and q.y >= 0 and q.x < sz.x and q.y < sz.y:
				img.set_pixel(q.x, q.y, Color(1, 1, 1))
		for k in apron:
			var v := _apron_v(int(apron[k]))
			for n in [k, Vector2i(k.x, k.y - 1), Vector2i(k.x - 1, k.y), Vector2i(k.x - 1, k.y - 1)]:
				var q: Vector2i = n - lo
				if q.x < 0 or q.y < 0 or q.x >= sz.x or q.y >= sz.y:
					continue
				if n != k and map.tile(n.x, n.y) != FloorMap.WALL:
					continue
				if img.get_pixel(q.x, q.y).r < v:
					img.set_pixel(q.x, q.y, Color(v, v, v))
	_foot_img = img
	return ImageTexture.create_from_image(img)


var _foot_img: Image = null


## (for the check of floor 2's holes) How much of a point of the place (picture px) the dark leaves the row's, on the floor while he is
## inside: ROW_SEAL's of_row, worked out here as the shader does it (its map read smoothly between tiles); 1 where it is not sealed.
func seal_at(p: Vector2) -> float:
	if not on_floor or _foot_img == null:
		return 1.0
	var k := 0.0
	for i in 13:
		k = maxf(k, _in_block(p + Vector2(0, SEAL_RISE * float(i) / 12.0)))
	return k


func _in_block(p: Vector2) -> float:
	var sz := Vector2(_seal_size())
	var uv := (Iso.to_world(p) - Vector2(_seal_lo())) / sz
	if uv.x < 0.0 or uv.y < 0.0 or uv.x > 1.0 or uv.y > 1.0:
		return 0.0
	var f := uv * sz - Vector2(0.5, 0.5)
	var i0 := Vector2i(floori(f.x), floori(f.y))
	var a := f - Vector2(i0)
	var w := _foot_img.get_width()
	var h := _foot_img.get_height()
	var at := func(x: int, y: int) -> float:
		return _foot_img.get_pixel(clampi(x, 0, w - 1), clampi(y, 0, h - 1)).r
	var v: float = lerpf(lerpf(at.call(i0.x, i0.y), at.call(i0.x + 1, i0.y), a.x), lerpf(at.call(i0.x, i0.y + 1), at.call(i0.x + 1, i0.y + 1), a.x), a.y)
	return smoothstep(0.15, 0.6, v)


## (the dark's map of what is the row's: from two tiles before its block's corner, and with ROW_MEND as far again round it as the
## ground through its ways out reaches)
func _seal_lo() -> Vector2i:
	return rect.position - Vector2i(2 + (APRON if mend else 0), 2)


func _seal_size() -> Vector2i:
	return rect.size + Vector2i(4 + (2 * APRON if mend else 0), 4 + (APRON + 1 if mend else 0))


## (ROW_MEND) How much of the ground `d` tiles out through a way out is the row's (the dark's map: its smoothstep of 0.15 to 0.6
## makes it whole at the door, none past APRON)
static func _apron_v(d: int) -> float:
	var f := clampf(1.0 - float(d) / float(APRON), 0.0, 1.0)
	return 0.15 + 0.45 * f


## (ROW_MEND) The row's walls toward the eye: each wall tile round its ground (but up the screen from it, its far walls) that the row
## does not already stand (its far walls, its doorways) nor his gatehouse, with its faces turned to the eye where no wall stands
## before them (down the screen along y, along x): the near sides and their corners; and the ground through its ways out, every
## floor tile out of the row's own next to it and on from there, APRON tiles out, with the walls at its back in the row's block.
func _find_mend() -> void:
	for k in floor_at:
		for n in [Vector2i(k.x, k.y + 1), Vector2i(k.x + 1, k.y), Vector2i(k.x + 1, k.y + 1), Vector2i(k.x + 1, k.y - 1),
				Vector2i(k.x - 1, k.y + 1)]:
			if front.has(n) or _row_walls.has(n) or floor_at.has(n) or map.tile(n.x, n.y) != FloorMap.WALL:
				continue
			if n.y == gate_wall_y and n.x >= gate_x - 1 and n.x <= gate_x + 3:
				continue
			var f := [map.tile(n.x, n.y + 1) != FloorMap.WALL, map.tile(n.x + 1, n.y) != FloorMap.WALL]
			if f[0] or f[1]:
				front[n] = f
	var q: Array = []
	for k in floor_at:
		for n in [Vector2i(k.x + 1, k.y), Vector2i(k.x - 1, k.y), Vector2i(k.x, k.y + 1), Vector2i(k.x, k.y - 1)]:
			if not floor_at.has(n) and not apron.has(n) and map.tile(n.x, n.y) == FloorMap.FLOOR:
				apron[n] = 0
				q.append(n)
	var head := 0
	while head < q.size():
		var c: Vector2i = q[head]
		head += 1
		var d: int = apron[c] + 1
		if d > APRON:
			continue
		for n in [Vector2i(c.x + 1, c.y), Vector2i(c.x - 1, c.y), Vector2i(c.x, c.y + 1), Vector2i(c.x, c.y - 1)]:
			if not floor_at.has(n) and not apron.has(n) and map.tile(n.x, n.y) == FloorMap.FLOOR:
				apron[n] = d
				q.append(n)
	for k in apron:
		for n in [Vector2i(k.x, k.y - 1), Vector2i(k.x - 1, k.y), Vector2i(k.x - 1, k.y - 1)]:
			if rect.has_point(n) and not front.has(n) and not _row_walls.has(n) and map.tile(n.x, n.y) == FloorMap.WALL:
				apron_walls[n] = true


## (ROW_MEND) The walls toward the eye stood, the bare stone of the row's own walls, each face turned to the eye, and seen through round
## him as the floor's walls are (stands.gd add_wall).
func _lay_front() -> void:
	var st = M.look.stands if M.look != null else null
	for k in front:
		var top := scr(k.x, k.y)
		var d := float(k.x + k.y + 1)
		for i in 2:
			if not front[k][i]:
				continue
			var s := stand(data["walls"]["bare"]["x" if i == 0 else "y"][0], top, d)
			if st != null and st.has_method("add_wall"):
				st.add_wall(s, d, top)


## (for the check of floor 2's holes, check_floor2_holes.gd) Whether, while he is inside, the row is to be drawn over tile `k`: its
## ground, its walls toward the eye, the ground through its ways out next to them (a tile out). (Its far walls stand of themselves; over
## their tops, and beyond its walls, its dark is whole by its rule.)
func claims(k: Vector2i) -> bool:
	return floor_at.has(k) or front.has(k) or int(apron.get(k, APRON)) <= 1


func _step_dark() -> void:
	if dark == null:
		return
	var pts := PackedVector4Array()
	var cols := PackedVector4Array()
	var all: Array = lit.duplicate()
	# (his own pool, and the eyes' and the figures' own lights)
	all.push_front([scr(hero.world.x, hero.world.y) - Vector2(0, 24), 300.0, 0.78, Color(0, 0, 0), 0.0])
	for p in puppets:
		if is_instance_valid(p) and p.visible:
			for l in p.lights:
				all.append([p.position + p.foot() + Vector2(float(l["dx"]), float(l["dy"])) * 2.0, float(l["r"]) * 2.0 * 2.2, float(l["a"]), Color(l["color"]), 0.0])
	var cam: Vector2 = hero.world
	all.sort_custom(func(a, b): return Iso.to_world(a[0]).distance_to(cam) < Iso.to_world(b[0]).distance_to(cam))
	for l in all:
		if pts.size() >= MOST_LIGHTS:
			break
		var fl: float = float(l[4])
		var r: float = float(l[1]) * (1.0 + fl * sin(t * 9.0 + l[0].x * 0.01))
		pts.append(Vector4(l[0].x, l[0].y, r * 1.5, minf(1.0, float(l[2]) * 1.6)))
		cols.append(Vector4(l[3].r, l[3].g, l[3].b, 1.0))
	for i in range(pts.size(), MOST_LIGHTS):
		pts.append(Vector4.ZERO)
		cols.append(Vector4.ZERO)
	var sm: ShaderMaterial = dark.material
	sm.set_shader_parameter("n", mini(all.size(), MOST_LIGHTS))
	sm.set_shader_parameter("pts", pts)
	var gm: ShaderMaterial = glow.material
	gm.set_shader_parameter("n", mini(all.size(), MOST_LIGHTS))
	# (the glow's reach a little short of the pool's, its strength the light's own)
	var gp := PackedVector4Array()
	for i in pts.size():
		gp.append(Vector4(pts[i].x, pts[i].y, pts[i].z * 0.7, pts[i].w * 0.32))
	gm.set_shader_parameter("pts", gp)
	gm.set_shader_parameter("cols", cols)


func _eye_col(burn: float) -> Color:
	return FLAME2.lerp(FLAME3, 0.5 + 0.5 * sin(burn))


## (THE TURNKEY PAINTED ANEW, behind its switch: turnkey_anew.gd; where his cosh came down, and how long since)
const TurnkeyNew := preload("res://scripts/turnkey_anew.gd")
var thuds: Array = []


func _draw_air() -> void:
	# THE EYES in the grilles: pairs of points, pink burning to gold, each pair blinking out of step
	for dd in doors:
		if dd["lit_at"] < 0.0 or t < float(dd["lit_at"]) or dd["state"] == "open" or dd["state"] == "bang":
			continue
		var G: Dictionary = data["grille"][dd["ax"]]
		var mid: Vector2 = Vector2(dd["top"]) + (solid.BARS if solid != null else Vector2(G["x"], G["y"])) + Vector2(dd["jostle"])
		var since := t - float(dd["lit_at"])
		for pr in dd["pairs"]:
			var cyc: float = fmod(t + float(pr["phase"]), float(pr["every"]))
			if cyc < 0.12 or since < 0.05:
				continue
			var c := _eye_col(float(pr["burn"]) + t * 1.7)
			var e := mid + Vector2(float(pr["dx"]), float(pr["dy"]))
			if dd["along_x"]:
				e += Vector2(0, float(pr["dx"]) * 0.5)
			else:
				e += Vector2(0, -float(pr["dx"]) * 0.5)
			for side in [-1.0, 1.0]:
				var q := e + Vector2(side * 1.5, side * (0.75 if dd["along_x"] else -0.75))
				air.draw_circle(q, 5.0, Color(c, 0.16))
				air.draw_rect(Rect2(roundf(q.x) - 1.0, roundf(q.y) - 1.0, 2.0, 2.0), c)
				air.draw_rect(Rect2(roundf(q.x) - 0.5, roundf(q.y) - 1.0, 1.0, 1.0), Color(1.0, 0.92, 0.8))
	# HIS LINE OF THROW (perils.gd _aim_line's way: the bone marksman's great shot)
	if not mark.is_empty() and float(mark["k"]) > 0.01:
		if TurnkeyNew.TURNKEY_ANEW:
			TurnkeyNew.line(air, mark["from"], mark["to"], float(mark["k"]))
		else:
			_aim_line(mark["from"], mark["to"], float(mark["k"]))
	for q in thuds:
		TurnkeyNew.thud(air, q["at"], float(q["t"]))
	# THE IRONS: in flight, on his ankles, lying where they fell. (Painted to the figures' measure, where a shackle is a few pixels;
	# shown twice that, IRONS_SHOW, so that on a phone the pair can be followed through the air and seen on his feet)
	if not irons.is_empty():
		var w: Vector2 = irons["pos"]
		var at := scr(w.x, w.y)
		var C: Dictionary = fx["canvas"]
		var cw := float(C["w"])
		var ch := float(C["h"])
		var anchor := Vector2(float(C["ax"]), float(C["ay"])) * irons_show
		var size := Vector2(cw, ch) * irons_show
		match irons["state"]:
			"fly":
				var f := int(float(irons["t"]) * float(fx["spin_turns"]) * float(fx["spin_frames"])) % int(fx["spin_frames"])
				var lift := Vector2(0, float(irons["h"]) - 8.0)
				var top: Vector2 = at - lift - anchor
				# (speed lines behind them, as they leave his hand: the flash)
				var back := -(scr(w.x + irons["dir"].x, w.y + irons["dir"].y) - at).normalized()
				var fresh := clampf(1.0 - float(irons["t"]) / 0.25, 0.25, 1.0)
				for j in 5:
					var off := Vector2(-back.y, back.x) * (float(j) - 2.0) * 6.0
					var a0 := at - lift + Vector2(0, 2.0) + off + back * (18.0 + j % 2 * 8.0)
					air.draw_line(a0, a0 + back * (36.0 + 24.0 * fresh), Color(0.74, 0.72, 0.88, 0.55 * fresh), 2.0)
				# (its shadow on the floor under it, so its fall to his feet reads)
				_ellipse(at, 16.0, Color(0.02, 0.01, 0.04, 0.4), true)
				air.draw_texture_rect_region(fly_tex, Rect2(top, size), Rect2(f * cw, 0, cw, ch))
			"ankles":
				var moving: bool = hero.walked > float(irons.get("walked", -1.0))
				irons["walked"] = hero.walked
				var f2 := (int(float(irons["t"]) * 8.0) % int(fx["ankle_frames"])) if moving else 0
				var feet := scr(hero.world.x, hero.world.y)
				var tt := float(irons["t"])
				# (in plain iron, no glow: the plan, 1f)
				var held_k := clampf((IRONS_SLOW_T - tt) / 0.4, 0.0, 1.0)
				air.draw_texture_rect_region(ankle_tex, Rect2(feet - anchor + Vector2(0, 2), size), Rect2(f2 * cw, 0, cw, ch), Color(1, 1, 1, maxf(held_k, 0.0)))
				# (THE CLANK as they wrap him: a flash of gold sparks off the iron, its first quarter second)
				if tt < 0.25:
					var k := tt / 0.25
					for j in 9:
						var a := TAU * j / 9.0 + 0.3
						var dir := Vector2(cos(a), sin(a) * 0.55)
						var r0 := 8.0 + 26.0 * k
						air.draw_line(feet + dir * r0, feet + dir * (r0 + 10.0 * (1.0 - k)), FLAME3.lerp(Color(1, 0.95, 0.8), 0.4) * Color(1, 1, 1, 1.0 - k), 2.0)
					_ellipse(feet, 10.0 + 30.0 * k, Color(FLAME3.r, FLAME3.g, FLAME3.b, 0.5 * (1.0 - k)), false)
			"lie":
				var fade := 1.0 - clampf((float(irons["t"]) - IRONS_LIE * 0.5) / (IRONS_LIE * 0.5), 0.0, 1.0)
				air.draw_texture_rect(lie_tex, Rect2(at - anchor, size), false, Color(1, 1, 1, fade))


## An ellipse on the floor (twice as wide as deep), filled or as a ring.
func _ellipse(c: Vector2, rx: float, col: Color, filled: bool) -> void:
	var pts := PackedVector2Array()
	for k in 25:
		var a := TAU * k / 24.0
		pts.append(c + Vector2(cos(a) * rx, sin(a) * rx * 0.5))
	if filled:
		pts.remove_at(24)
		air.draw_colored_polygon(pts, col)
	else:
		air.draw_polyline(pts, col, 2.0)

func _aim_line(a: Vector2, b: Vector2, k: float) -> void:
	var kk := clampf(k, 0.0, 1.0)
	var A := Iso.to_screen(a.x, a.y) / 2.0
	var B := Iso.to_screen(b.x, b.y) / 2.0
	var full := A.distance_to(B)
	if full < 1.0:
		return
	var u := (B - A) / full
	var reach := full * clampf(kk * 1.4, 0.0, 1.0)
	var d := 6.0 + fmod(t * 26.0, 4.0)
	while d < reach:
		var fade := minf(1.0, (reach - d) / 18.0) * minf(1.0, (d - 4.0) / 8.0)
		air.draw_rect(Rect2(roundf(A.x + u.x * d) * 2.0, roundf(A.y + u.y * d) * 2.0, 4.0, 2.0), Color(FLAME3 if kk > 0.85 else FLAME2, (0.25 + 0.55 * kk) * fade))
		d += 4.0
	if kk > 0.7:
		var n := Vector2(-u.y, u.x)
		d = 14.0 + fmod(t * 30.0, 14.0)
		while d < reach - 6.0:
			var c := Color(FLAME3, (kk - 0.7) * 3.0 * 0.8 * minf(1.0, (reach - d) / 18.0))
			for side in [-1.0, 1.0]:
				for j in [1.0, 2.0, 3.0]:
					air.draw_rect(Rect2(roundf(A.x + u.x * (d - j) + n.x * side * j) * 2.0, roundf(A.y + u.y * (d - j) + n.y * side * j * 0.5) * 2.0, 2.0, 2.0), c)
			d += 14.0


# =================================================================================================

func _process(dt: float) -> void:
	if hero == null:
		return
	if on_floor:
		_step_floor(dt)
		if not inside:
			t += dt
			_step_doors(dt)
			_step_outs(dt)
			_step_irons(dt)
			_step_gate(dt)
			return
	t += dt
	for a in anims:
		var keys: Array = a["keys"]
		var f := int((t + float(a["phase"])) * float(a["fps"])) % keys.size()
		if a["node"].get_meta("key") != keys[f]:
			set_pic(a["node"], keys[f])
	_step_doors(dt)
	if on_floor:
		_step_outs(dt)
	else:
		_step_puppets(dt)
	_step_irons(dt)
	_step_gate(dt)
	_step_dark()
	air.queue_redraw()


static func _hash(a: int, b: int, c: int) -> float:
	var h := (a * 374761393 + b * 668265263 + c * 2147483647) & 0x7fffffff
	h = (h ^ (h >> 13)) * 1274126177 & 0x7fffffff
	return float(h % 10000) / 10000.0


# =================================================================================================
# ON THE FLOOR ITSELF: floor 2 laid longer with the row (the plan's card 6; main.gd LONGER 2)

## Whether the row is laid on floor 2 as the game lays it: floor 2's own switch (main.gd LONGER 2, `--longer=2`), or this one.
static func look_on(main) -> bool:
	return CELL_ROW_LOOK or main.longer_on(2)


## Lay the row on the floor (layout.json `cellRow`, `cr`): its floors, walls, pieces, doors, his gate and its dark, from its own rooms;
## its prisoners shut in their cells; the vault's door, which his key opens.
func lay_floor(main, cr: Dictionary) -> void:
	M = main
	hero = M.hero
	map = M.map
	o = Vector2i.ZERO
	on_floor = true
	R = cr
	if data.is_empty():
		load_art()
	var rr: Array = cr["rect"]
	rect = Rect2i(int(rr[0]), int(rr[1]), int(rr[2]) - int(rr[0]) + 1, int(rr[3]) - int(rr[1]) + 1)
	for part in ["hallA", "guard", "hallB", "turnkey"]:
		rooms[part] = _room_rect(int(cr[part]))
	for c in cr["cells"]:
		cell_rs.append(_room_rect(int(c["room"])))
		door_ks.append(Vector2i(int(c["door"][0]), int(c["door"][1])))
	gate_x = int(cr["gate"]["x"])
	gate_wall_y = int(cr["gate"]["y"])
	inner_y = (rooms["hallA"] as Rect2i).end.y - 1
	# (its floor: every tile of ground in its block, down to the ways out (the courtyards' back wall's line is the look's))
	for y in range(rect.position.y, gate_wall_y):
		for x in range(rect.position.x, rect.end.x):
			var i := y * map.w + x
			if map.tiles[i] == FloorMap.FLOOR and map.walk[i] == 1:
				floor_at[Vector2i(x, y)] = true
	stands = M.look.stands if M.look != null else M._place
	floor_node = Node2D.new()
	floor_node.name = "CellRowFloor"
	M._place.add_child(floor_node)
	if M.look != null:
		M._place.move_child(floor_node, M.look.floor_layer.get_index() + 1)
	mend = ROW_MEND or M._arg("rowmend") == "1"
	solid = M.look.anew.row if M.look != null and M.look.anew != null and M.look.anew.has_method("show_gate") else null
	if solid == null:
		_lay_floors_floor()
		_lay_walls()
	# (found with the switch off too: what the row is drawn over, for the check of floor 2's holes, `claims`)
	_find_mend()
	if mend and solid == null:
		_lay_front()
	_lay_doors_floor()
	if solid == null:
		_lay_pieces_floor()
	_lay_gate()
	_lay_dark()
	if solid != null:
		dark.queue_free()
		glow.queue_free()
		dark = null
		glow = null
	# (floor 2 made solid under the open sky, yard_anew.gd: its row is dark, never black: the night blue of the yards round it, its stones lifted)
	if M.look != null and M.look.anew != null and solid == null:
		dark.material.set_shader_parameter("dark_col", Color(0.085, 0.125, 0.25, 0.5))
		floor_node.modulate = Color(1.5, 1.42, 1.3)
		for n in row_nodes:
			if is_instance_valid(n) and n is CanvasItem and not n.get_meta("gate", false):
				n.modulate = Color(1.5, 1.42, 1.3)
	for part in ["hallA", "hallB"]:
		var r: Rect2i = rooms[part]
		var ds: Array = []
		for dd in doors:
			if dd["hall"] == ("a" if part == "hallA" else "b"):
				ds.append(dd)
		halls.append({"r": Rect2(Vector2(r.position), Vector2(r.size)), "doors": ds, "woke": false})
	_hold_cells()
	for d in map.doors:
		if d["kind"] == "worddoor":
			vault = d
	if M._monsters != null:
		M._monsters.quest_item.connect(_taken)
	inside = true
	_set_inside(false)
	# (THE PORTAL RUN: no Turnkey on the floor: portal_run.gd)
	if M.PortalRun.active(M):
		_no_turnkey()


## His gate up from the start, and the vault, whose key he had, standing open.
func _no_turnkey() -> void:
	_gate_bars(int((gate["rise"] as Array).back()))
	for x in range(gate_x, gate_x + 3):
		_carve(Vector2i(x, gate_wall_y), true)
	if vault.is_empty() or M._doors == null:
		return
	vault["want"] = 1
	vault["open"] = 1.0
	vault["told"] = true
	for t in vault["way"]:
		map.shut[int(t)] = 0
		map.walk[int(t)] = 1
	M._doors._show(map.doors.find(vault))


func _room_rect(id: int) -> Rect2i:
	var r: Dictionary = map.room(id)
	return Rect2i(int(r["x"]), int(r["y"]), int(r["w"]), int(r["h"]))


## A tile of the floor's own walked on or not, seen through or not (a cell's door, his gate).
func _block(tx: int, ty: int, open: bool) -> void:
	if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h:
		return
	var i := ty * map.w + tx
	map.walk[i] = 1 if open else 0
	map.shut[i] = 0 if open else 1


## (the test room's door along y, off its guard room; the floor's row has none)
func _y_door(k: Vector2i) -> bool:
	return not on_floor and k == Vector2i(-13, 1)


func _in_cell(k: Vector2i) -> int:
	for i in cell_rs.size():
		if (cell_rs[i] as Rect2i).has_point(k):
			return i
	return -1


func _lay_floors_floor() -> void:
	var ha: Rect2i = rooms["hallA"]
	var hb: Rect2i = rooms["hallB"]
	for k in floor_at:
		var kind := "flag"
		var h := _hash(k.x, k.y, 3)
		var hall: bool = ha.has_point(k) or hb.has_point(k)
		if _in_cell(k) >= 0:
			kind = "drift" if h > 0.55 else "straw"
		elif hall and k.y == ha.position.y and not _door_at(Vector2i(k.x, k.y - 1)):
			kind = "gutterX"
		elif hall or (rooms["guard"] as Rect2i).has_point(k) or (rooms["turnkey"] as Rect2i).has_point(k):
			kind = "straw" if h > 0.86 else "flag"
		var list: Array = data["floors"][kind]
		var key: String = list[posmod(k.x, 4) * 4 + posmod(k.y, 4)]
		lie(key, scr(k.x, k.y))


## The bays of the row's walls on the floor, as Art sets the test room's, each by its room: a hall's back wall, by each cell's door a
## torch two before it, tallies just after it and a set of irons or a hatch three on; a cell's back wall its shackles; the guard room's
## back wall a torch near each end, the rack in its middle; the turnkey's room's his board of pegs, a torch, the barred hatch and a
## torch, as in the test room; the rest bare stone, a stroke of tallies here and there.
func _bay_floor(k: Vector2i, along_x: bool) -> String:
	if _door_at(k):
		return "door"
	if along_x:
		for part in ["hallA", "hallB"]:
			var r: Rect2i = rooms[part]
			if k.y == r.position.y - 1 and k.x >= r.position.x and k.x < r.end.x:
				for i in door_ks.size():
					var d: Vector2i = door_ks[i]
					if d.y != k.y:
						continue
					if k.x == d.x + 1:
						return "tallies"
					if k.x == d.x - 2:
						return "torch"
					if k.x == d.x + 3:
						return "irons" if i % 2 == 0 else "hatch"
				return "bare"
		for i in cell_rs.size():
			var c: Rect2i = cell_rs[i]
			if k.y == c.position.y - 1 and k.x >= c.position.x and k.x < c.end.x:
				return "shackles" if k.x == c.position.x + 1 + i % 2 else "bare"
		var g: Rect2i = rooms["guard"]
		if k.y == g.position.y - 1 and k.x >= g.position.x and k.x < g.end.x:
			var mid := g.position.x + g.size.x / 2
			if k.x == g.position.x + 1 or k.x == g.end.x - 2:
				return "torch"
			if k.x == mid or k.x == mid + 1:
				return "rack"
			return "bare"
		var tk: Rect2i = rooms["turnkey"]
		if k.y == tk.position.y - 1 and k.x >= tk.position.x and k.x < tk.end.x:
			return {1: "pegs", 2: "torch", 9: "hatch", 10: "torch"}.get(k.x - tk.position.x, "bare")
	return "tallies" if _hash(k.x, k.y, 9) > 0.93 else "bare"


## Each cell's door in its hall's back wall, its grille's eyes as many as are in it (four at most: the deep cell's four), none for an
## empty one.
func _lay_doors_floor() -> void:
	for i in cell_rs.size():
		var c: Dictionary = R["cells"][i]
		var cr: Rect2i = cell_rs[i]
		var n: int = 0 if c["what"] == "empty" else mini(int(c["n"]), 4)
		_door(door_ks[i], true, n, Vector2(cr.position.x + cr.size.x * 0.5, cr.position.y + cr.size.y * 0.5))
		doors[doors.size() - 1]["hall"] = c["hall"]
		doors[doors.size() - 1]["cell"] = i
		if solid != null:
			(doors[doors.size() - 1]["leaf"] as Sprite2D).self_modulate.a = 0.0


## The rooms' pieces where Art sets them in the test room's, each from its room's corner: the guard room's (in the middle of its
## length, the test room's being 9 long); the turnkey's room's; in each cell with prisoners a pallet (and a pail in every other); in an
## empty one the slumped one in irons against its back wall, an urn (hall A's) or a barrel (hall B's), a pail.
func _lay_pieces_floor() -> void:
	var g: Rect2i = rooms["guard"]
	var gx := float(g.position.x) + float(g.size.x - 9) * 0.5
	var gy := float(g.position.y)
	for q in [["table", 3.0, 3.5], ["bench", 3.0, 2.4], ["bench, kicked over", 2.8, 4.6], ["brazier", 5.5, 6.5], ["stool", 7.0, 3.0],
			["stool, kicked over", 1.4, 6.6], ["pail", 0.6, 7.6]]:
		_piece(q[0], Vector2(gx + q[1], gy + q[2]))
	var tk: Rect2i = rooms["turnkey"]
	for q in [["his desk", 6.2, 0.8], ["his stool", 7.6, 1.7], ["brazier", 4.5, 5.5], ["barrel", 9.4, 7.4]]:
		_piece(q[0], Vector2(tk.position.x + q[1], tk.position.y + q[2]))
	for i in cell_rs.size():
		var c: Rect2i = cell_rs[i]
		var at := Vector2(c.position)
		if R["cells"][i]["what"] == "empty":
			_piece("the slumped one", at + Vector2(1.6, 0.45))
			_piece("urn" if R["cells"][i]["hall"] == "a" else "barrel", at + Vector2(3.3, 0.7))
			_piece("pail", at + Vector2(0.4, 1.7))
		else:
			_piece("pallet", at + Vector2(0.2, 0.0))
			if i % 2 == 0:
				_piece("pail", at + Vector2(3.3, float(c.size.y) - 1.4))


## The prisoners the floor lays in each cell, shut in it: asleep, unseen, out of everything's reach (monster.gd held_in), the nearest
## its door first out.
func _hold_cells() -> void:
	if M._monsters == null:
		return
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead:
			continue
		var i := _in_cell(Vector2i(floori(m.world.x), floori(m.world.y)))
		if i < 0:
			continue
		m.held_in = true
		m.set_meta("row_hidden", true)
		doors[i]["inside"].append(m)
	for dd in doors:
		var mid: Vector2 = door_mid(dd)
		(dd["inside"] as Array).sort_custom(func(a, b): return a.world.distance_to(mid) < b.world.distance_to(mid))


## THE ROW WAKES, a hall at a time: the first time he steps into it, the grille of every cell of it with prisoners lit, the nearest
## first, the next 0.08 s after.
func _wake_halls(hw: Vector2) -> void:
	for hl in halls:
		if hl["woke"] or not (hl["r"] as Rect2).grow(0.2).has_point(hw):
			continue
		hl["woke"] = true
		var order: Array = (hl["doors"] as Array).duplicate()
		order.sort_custom(func(a, b): return door_mid(a).distance_to(hw) < door_mid(b).distance_to(hw))
		var i := 0
		for dd in order:
			if not (dd["pairs"] as Array).is_empty():
				dd["lit_at"] = t + i * WAKE_STAGGER
				i += 1


## His turn come, a prisoner comes out through the doorway (its `out`, stumbling, at 1.7 tiles a second), then wakes by the game's
## own rule and follows him.
func _come_out_m(dd: Dictionary, m) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	var k: Vector2i = dd["k"]
	m.world = Vector2(k.x + 0.5, k.y + 0.45)
	m.face = Vector2(0, 1)
	m.set_meta("row_out", true)
	m.set_meta("row_hidden", false)
	m.visible = true
	if m.art.has("out"):
		m._set_list("out", true)
		outs.append({"m": m, "t": 0.0, "long": maxf(0.3, m.art.length("out"))})
	else:
		_release(m)


func _step_outs(dt: float) -> void:
	for i in range(outs.size() - 1, -1, -1):
		var e: Dictionary = outs[i]
		var m = e["m"]
		if not is_instance_valid(m) or m.dead:
			outs.remove_at(i)
			continue
		e["t"] = float(e["t"]) + dt
		m.world += m.face * 1.7 * dt
		if float(e["t"]) >= float(e["long"]):
			outs.remove_at(i)
			_release(m)


func _release(m) -> void:
	m.held_in = false
	m.remove_meta("row_out")
	m.wake_up()
	m._set_list("walk")


## Every frame on the floor: whether he is inside the row (its block, down to its ways out), and what is drawn of it and in it; his key
## at the vault's door.
func _step_floor(dt: float) -> void:
	var hw: Vector2 = hero.world
	var hk := Vector2i(floori(hw.x), floori(hw.y))
	var now: bool = rect.has_point(hk) and hk.y < gate_wall_y
	if now != inside:
		_set_inside(now)
	if M._monsters != null:
		for m in M._monsters.list:
			if not is_instance_valid(m):
				continue
			var mk := Vector2i(floori(m.world.x), floori(m.world.y))
			# (and while he is inside, what is outside its block, under the dark beyond its walls: its name and its bar not
			# floating in the black)
			var hide: bool = (m.held_in and not m.get_meta("row_out", false)) or (not inside and rect.has_point(mk) and mk.y <= inner_y) \
					or (inside and not rect.has_point(mk) and not (mend and int(apron.get(mk, APRON)) < APRON - 1))
			# (the row made solid: a wall climber is over the yards, not in the row, wherever behind its roof it hangs)
			if solid != null and m.h2 != null and m.h2.has_method("aloft") and m.h2.aloft(m):
				hide = inside
			if m.get_meta("row_hidden", false) != hide:
				m.set_meta("row_hidden", hide)
				# (gone at once, not at sight's next look)
				if hide:
					m.visible = false
	if key_node != null and is_instance_valid(key_node):
		var kk := Vector2i(floori(key_node.at.x), floori(key_node.at.y))
		key_node.visible = inside or not rect.has_point(kk)
	_step_vault(dt)


var key_node = null


## Inside: the row drawn, its dark over it, the look's block not; outside: the block, and nothing of what is in it but his gate.
func _set_inside(v: bool) -> void:
	inside = v
	floor_node.visible = v
	for n in row_nodes:
		if is_instance_valid(n) and not n.get_meta("gate", false):
			n.visible = v
	for n in [dark, glow, air]:
		if n != null:
			n.visible = v
	if M.look != null and M.look.has_method("hide_block"):
		M.look.hide_block(rect, v, apron_walls if mend else {})
	# (the courtyards' torches' glows, and every other glow of the place outside the row's walls, hidden while he is inside: look.gd)
	if M.look != null and M.look.has_method("hide_glows"):
		M.look.hide_glows(v)


## His irons off his hand (turnkey.gd), along his line of throw, from `h` game pixels up; `dmg`, what they do to the hero they meet.
func irons_fly(m, h: float, dmg: float) -> void:
	var dir: Vector2 = m.face
	if not mark.is_empty():
		dir = (Vector2(mark["to"]) - Vector2(mark["from"])).normalized()
	var st: Vector2 = m.world + dir * 0.5
	irons = {"state": "fly", "pos": st, "dir": dir, "t": 0.0, "h": h, "h0": h, "start": st,
		"aim": clampf(st.distance_to(hero.world), 1.0, MARK_REACH), "by": m, "dmg": dmg}
	mark = {}


## THE KEY taken (monsters.gd quest_item "vaultkey"): held, shown as held (minimap.gd), until it opens the vault.
func _taken(what: String, _at: Vector2) -> void:
	if what != "vaultkey":
		return
	key_held = true
	if M.loot != null:
		M.loot.say(KEY_LINE, Color("#7af8f0"))
	if M.sfx != null:
		M.sfx.play("gold", linear_to_db(0.9))


## THE KEY OPENS THE VAULT as well as POWER (the plan 1g): within 2.6 tiles of its sealed door with the key, the key turns in its lock
## (0.6 s) and the door opens as a sealed door does (doors.gd open_seal), and stays open; the key is gone from what he holds. If POWER
## opened it first, the key opens nothing.
func _step_vault(dt: float) -> void:
	if not key_held or vault.is_empty() or int(vault["want"]) != 0 or M._doors == null:
		vault_t = 0.0
		return
	var mid := Vector2(float(vault["middle"]["x"]), float(vault["middle"]["y"]))
	if not hero.alive or hero.world.distance_to(mid) > VAULT_NEAR:
		vault_t = 0.0
		return
	vault_t += dt
	if vault_t >= VAULT_TURN:
		M._doors.open_seal(vault)
		key_held = false
		if M.loot != null and VAULT_LINE != "":
			M.loot.say(VAULT_LINE, Color("#8af078"))
