## THE RANGER DRAWN NEW: WHAT HE SENDS AND WHAT IT DOES (first.gd takes this in its place; `--heroesfirst=1`, off). PICTURES ONLY: his arrow's pace, reach, breadth and harm are the
## rules' (heroes/kit.gd `shots`); this shows them, in place of ranger_look.gd's thin line and fx_wild_ranger.gd's specks, for his plain shot while he is shown in his new pictures.
##   THE LOOSE      rings of torn air thrown off across the arrow's way, from the bow's own middle; the third shot's (THE MOON) larger, dust from under both his feet, a light kick
##   THE FLIGHT     the arrow painted as a lance, wind wound round it, a wake that frays; it leaves at the bow's height and settles to the height all his arrows fly at
##   IT GOES IN     the air torn open on the far side; a small one who dies of the third is CARRIED off by the arrow along its line and nailed to the first wall in the way (`_nailed`);
##                  else what the world answers everybody (answers.gd)
##   IT ENDS        in a wall, or in the floor at the end of its reach: it stands there trembling, a scratch and chips where it went in, and is gone after a second
## Painted by src/art/first/ranger_fx.ts, baked by tools/first/ranger_fx_bake.ts: assets/first/ranger/fx.png, fx.json.
extends "res://scripts/first/first.gd"

const SHEET := "res://assets/first/ranger/fx.png"
const FPS := 30.0
## What the attack kit says his shot is made of while it is only wood and air (attack_kit.gd: nothing, or the page's own light).
const PLAIN := ["", "page_ranger", "page_own"]
## The height all arrows fly at (picture dots; clips.json rangerArrow), and in how long one leaves the bow's own for it (seconds).
const HIGH := 44.5
const SETTLES := 0.12
## How long an arrow stands in what stopped it.
const STANDS := 1.3
## One carried off: at most so many tiles, so many a second; how long he hangs where he is nailed before he goes the way of all the fallen.
const CARRY := 6.5
const CARRY_PACE := 17.0
const HANGS := 1.1
## What hangs along its way is laid in pieces of so many tiles.
const PIECE := 1.12

static var _tex: Texture2D = null
static var _at := {}

var _sky: Node2D = null
var _ground: Node2D = null
## his arrows as they are seen: {p (the rules' own), great, z0, t, from}; what stands still: {name, at, z, way, t}; what has gone in: {at, z, way, t, wall}; the carried: {m, way, t, far, gone, lift}
var _flying: Array = []
var _bursts: Array = []
var _stuck: Array = []
var _nailed: Array = []
var _hits := {}
## what hangs along the ways they went: {at, z, way, t, of, great}
var _ways: Array = []
## (which of the three shots was loosed last; the use of it that has been seen to leave; the side he shot from)
var _great := false
var _left := -1
var _shot_side := 0


func begun() -> void:
	if _tex == null:
		_tex = _painted(SHEET)
		_at = JSON.parse_string(FileAccess.get_file_as_string("res://assets/first/ranger/fx.json"))


static func _painted(png: String) -> Texture2D:
	if OS.has_feature("editor") and FileAccess.file_exists(png):
		var img := Image.new()
		img.load_png_from_buffer(FileAccess.get_file_as_bytes(png))
		return ImageTexture.create_from_image(img)
	return load(png)


## Whether this shot is one he draws himself: his plain arrow, of nothing but wood and air. (Made of a word's stuff it is the word's: attack_kit.gd.)
func draws(p: Dictionary) -> bool:
	return p.get("look", "") == "arrow" and not p.has("snipe") and not p.has("hits_left") and (h.fx == null or h.fx.kit.of_shot(p) in PLAIN)


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	if _sky == null or not is_instance_valid(_sky) or _sky.get_parent() != h.fx:
		_stage()
	if _sky == null or h.kit == null:
		return
	_follow(dt)
	_ground.queue_redraw()
	_sky.queue_redraw()


func gone() -> void:
	super()
	for n in [_sky, _ground]:
		if n != null and is_instance_valid(n):
			n.queue_free()


func _stage() -> void:
	_flying = []
	_bursts = []
	_stuck = []
	_nailed = []
	_ways = []
	if h.fx == null or not is_instance_valid(h.fx):
		return
	_ground = Node2D.new()
	_ground.name = "RangerFirstLow"
	_ground.draw.connect(_draw_low)
	h.fx.add_child(_ground)
	_sky = Node2D.new()
	_sky.name = "RangerFirst"
	_sky.z_index = 42
	_sky.draw.connect(_draw_air)
	h.fx.add_child(_sky)


## (his arrow goes where it goes, not where his picture looks: from him to whom it struck)
func blow_way(or_: Vector2) -> Vector2:
	return or_


# --- each picture ---

## (once the arrow has left he is seen to the end of it from the side he shot from, wherever he looks next: he does not jump round in the middle of a pose)
func _shown(what: String, j: int, side: int) -> Dictionary:
	var hit: int = lists[what].get("hit", -1)
	if hit >= 0 and not what.contains("_walk"):
		if j <= hit:
			_shot_side = side
		else:
			side = _shot_side
	return super(what, j, side)


## IT LEAVES THE BOW, in the very picture in which the string flashes: the rules' own arrow comes with this picture or the next (`_bind`), and has it then.
func _leaves() -> void:
	var what: String = now.get("name", "")
	if not what.begins_with("tap") or int(now["i"]) < int(now["L"]["hit"]) or int(now["i"]) > int(now["L"]["hit"]) + 2 or _left == _blow:
		return
	if not h.fx.kit.of_slot(0) in PLAIN:
		return
	_left = _blow
	_loose_it(h.face.normalized())


func _loose_it(way: Vector2) -> void:
	_great = str(now.get("name", "")).begins_with("tap3")
	var grip = room("grip")
	var far := 1.0
	var z := HIGH
	if grip != null:
		far = maxf(0.4, on_floor(Vector3(grip.x, grip.y, 0.0), int(now["side"])).dot(way))
		z = float(grip.z)
	_flying.append({"p": {}, "great": _great, "z": z, "t": 0.0, "hit": 0, "way": way, "lead": far + 0.3, "from": h.world, "gone": far + 0.6})
	_bursts.append({"name": "greatgust" if _great else "gust", "at": h.world + way * (far + (0.5 if _great else 0.2)), "z": z, "way": way, "t": 0.0})
	_dust(way)
	if _great and Answers.of(h) != null:
		Answers.of(h).kick(-way, 2.0)


func _bind(p: Dictionary) -> void:
	var way := Vector2(p["vx"], p["vy"]).normalized()
	p["_first"] = true
	p["_loosed"] = true
	for q in _flying:
		if q["p"].is_empty():
			q["p"] = p
			q["way"] = way
			return
	# (one more of the same use: a pair, a fan; or one that leaves with no picture of it)
	_loose_it(way)
	_flying[-1]["p"] = p


## Where it is seen, on the floor: before the bow as it leaves, and within a quarter of a second where the rules have it.
func _seen(q: Dictionary) -> Vector2:
	var lead: float = float(q["lead"]) * (1.0 - clampf(float(q["t"]) / 0.25, 0.0, 1.0))
	if q["p"].is_empty():
		return (q["from"] as Vector2) + (q["way"] as Vector2) * (float(q["lead"]) + 0.4)
	return Vector2(q["p"]["x"], q["p"]["y"]) + (q["way"] as Vector2) * lead


func _follow(dt: float) -> void:
	_leaves()
	# --- let go
	for p in h.kit.shots:
		if not p.has("_first") and draws(p):
			_bind(p)
	# --- on their way, and what they have gone into since the picture before
	for q in _flying:
		q["t"] = float(q["t"]) + dt
		var p: Dictionary = q["p"]
		if p.is_empty():
			if float(q["t"]) > 0.12:
				q["over"] = true
			continue
		# (what hangs along its way, a piece at a time)
		var at := _seen(q)
		var gone_: float = at.distance_to(q["from"])
		while float(q["gone"]) + PIECE * 0.5 < gone_ - 0.7:
			q["gone"] = float(q["gone"]) + PIECE
			_ways.append({"at": (q["from"] as Vector2).lerp(at, float(q["gone"]) / maxf(0.01, gone_)), "z": _high(q, clampf(float(q["gone"]) / 3.0, 0.0, 1.0) * SETTLES), "way": q["way"], "t": 0.0, "of": randi() % 3, "great": q["great"]})
		var struck: Array = p["hit"]
		while int(q["hit"]) < struck.size():
			_went_in(q, struck[int(q["hit"])])
			q["hit"] = int(q["hit"]) + 1
		q["way"] = Vector2(p["vx"], p["vy"]).normalized()
		if not is_in(p):
			q["over"] = true
			if struck.is_empty() or bool(p["pierce"]):
				_ends(q)
	_flying = _flying.filter(func(q): return not q.has("over"))
	for list in [_bursts, _stuck, _ways]:
		for b in list:
			b["t"] = float(b["t"]) + dt
	_bursts = _bursts.filter(func(b): return int(float(b["t"]) * FPS) < int(_at[b["name"]]["n"]))
	_stuck = _stuck.filter(func(b): return float(b["t"]) < STANDS)
	_ways = _ways.filter(func(b): return float(b["t"]) * FPS < 6.0)
	for q in _nailed:
		_carry(q, dt)
	_nailed = _nailed.filter(func(q): return not q.has("over"))


func _high(q: Dictionary, t: float) -> float:
	return lerpf(float(q["z"]), HIGH, clampf(t / SETTLES, 0.0, 1.0))


func is_in(p: Dictionary) -> bool:
	for s in h.kit.shots:
		if is_same(s, p):
			return true
	return false


## `m` has been gone into.
func _went_in(q: Dictionary, m) -> void:
	if not is_instance_valid(m):
		return
	var way: Vector2 = q["way"]
	var z := clampf(m._head() * 1.1, 18.0, 58.0) if m.has_method("_head") else 34.0
	_bursts.append({"name": "greatpunch" if q["great"] else "punch", "at": m.world + way * 0.12, "z": z, "way": way, "t": 0.0})
	if q["great"] and m.dead and not m.boss and (m.has_method("fling") or str(m.def.get("size", "small")) in ["tiny", "small", "medium"]):
		_nail(m, way, z)


## It has met nobody: into the wall before it, or into the floor.
func _ends(q: Dictionary) -> void:
	var p: Dictionary = q["p"]
	var at := Vector2(p["x"], p["y"])
	var way: Vector2 = q["way"]
	var wall: bool = float(p["dist"]) > 0.01
	_stuck.append({"at": at + (way * 0.12 if wall else way * 0.9), "z": HIGH - 6.0 if wall else 1.0, "way": way, "t": 0.0, "wall": wall})
	var a = Answers.of(h)
	if a == null:
		return
	var stone := [Color("#cfc9d2"), Color("#8e8898"), Color("#4a4458")]
	if wall:
		a.chips(at, HIGH - 6.0, -way, "stone", stone, 5 if q["great"] else 3, 0.7)
		a.sparks(at, HIGH - 6.0, -way, 7)
	else:
		a.floor_cut(at + way * 0.45, at + way * 0.95, 0.8)


## Dust from under the feet that threw it: the painted floor's own, low, and back on the ground in half a second.
func _dust(way: Vector2) -> void:
	var feet = room("feet")
	if feet == null or h.fx == null:
		return
	var P: Dictionary = preload("res://scripts/fx_looks.gd").P
	for k in 2:
		if float(feet[k].z) > 4.0:
			continue
		var at: Vector2 = h.world + on_floor(feet[k], int(now["side"]))
		for i in (7 if _great else 3):
			var v := (-way).rotated(randf_range(-0.9, 0.9)) * randf_range(0.8, 2.6)
			h.fx.add(at.x, at.y, 1.0, v.x, v.y, randf_range(14.0, 46.0), randf_range(0.2, 0.42), [P["st6"], P["st5"], P["st7"]][i % 3], 2.0 if i % 3 == 0 else 1.0, 190.0)


# --- carried off ---

## A small one the great arrow has killed goes with it, flat along its line, and hangs where it goes into the wall; with no wall within its reach it lets go of him after a while. How he
## flies is the game's own way of flying (monster.gd flung_by; a crowd's: rabble.gd fling), only told where to and how flat.
func _nail(m, way: Vector2, z: float) -> void:
	var far := 0.0
	var wall := false
	while far < CARRY:
		var n: Vector2 = m.world + way * (far + 0.35)
		if m.mgr == null or m.mgr.map == null or not m.mgr.map.open_at(floori(n.x), floori(n.y)):
			wall = true
			break
		far += 0.1
	if not wall:
		far = minf(far, 3.4)
	var secs := maxf(0.06, far / CARRY_PACE)
	if not m.has_method("fling"):
		m._flung = {}
		m.flung_by(way, far, 4.0)
		if not m._flung.is_empty():
			secs = m._flung["dur"]
	_nailed.append({"m": m, "way": way, "secs": secs, "far": far, "wall": wall, "t": 0.0, "z": z})


func _carry(q: Dictionary, dt: float) -> void:
	var m = q["m"]
	if not is_instance_valid(m) or m._sprite == null:
		q["over"] = true
		return
	var way: Vector2 = q["way"]
	if m.has_method("fling") and not q.has("sent"):
		# (the crowd has told him where he falls, or does so in a moment: horde.gd _send_flying)
		if m.flung.is_empty() and float(q["t"]) < 0.1:
			q["t"] = float(q["t"]) + dt
			return
		q["sent"] = true
		q["t"] = 0.0
		m.flung = {"v": way * float(q["far"]) / float(q["secs"]), "t": 0.0, "dur": q["secs"], "high": 2.0, "wait": 0.0, "turn": 0.0, "hit": 0, "from": 0.0}
	q["t"] = float(q["t"]) + dt
	var t: float = float(q["t"]) - float(q["secs"])
	var up := lerpf(6.0, 20.0, minf(1.0, float(q["t"]) / maxf(0.05, float(q["secs"])))) if q["wall"] else 12.0
	# (he is still whole while the arrow has him: he comes apart when it lets go)
	var held_: bool = t < (HANGS if q["wall"] else 0.0)
	if held_:
		m._anim_t = minf(m._anim_t, 0.1)
		if t >= 0.0 and m.has_method("fling"):
			m.flung["v"] = Vector2.ZERO
			m.flung["t"] = minf(float(m.flung["t"]), float(m.flung["dur"]) * 0.96)
	if t >= 0.0:
		if not q.has("there"):
			q["there"] = true
			var a = Answers.of(h)
			if a != null:
				if q["wall"]:
					a.chips(m.world, float(q["z"]), -way, "stone", [Color("#cfc9d2"), Color("#8e8898"), Color("#4a4458")], 6, 0.9)
					a.sparks(m.world, float(q["z"]), -way, 8)
					a.kick(way, 2.0)
				a.chips(m.world, float(q["z"]), -way, a.made_of(m), a.colours(m), 5, 0.8)
		# (on the wall he hangs, and falls off it in pieces; else he drops where the arrow let go of him)
		var off := t - (HANGS if q["wall"] else 0.0)
		if off > 0.0:
			up *= maxf(0.0, 1.0 - (off / 0.16) * (off / 0.16))
			if up <= 0.0:
				q["over"] = true
	m.shoved = Vector2(0.0, -roundf(up))
	if not m.has_method("fling"):
		m._place()


# --- drawn ---

static func _way_of(what: String, way: Vector2) -> int:
	var n: int = _at[what]["ways"]
	return posmod(roundi(way.angle() / TAU * n), n)


func _pic_of(c: CanvasItem, what: String, i: int, at: Vector2, way: Vector2) -> void:
	var r: Array = _at[what]["at"][_way_of(what, way)][i]
	if float(r[2]) <= 1.0:
		return
	c.draw_texture_rect_region(_tex, Rect2(at.round() - Vector2(r[4], r[5]), Vector2(r[2], r[3])), Rect2(r[0], r[1], r[2], r[3]))


func _on(p: Vector2, z: float) -> Vector2:
	var lift: float = h.map.lift_at(p.x, p.y) if h.map != null and not h.map.height.is_empty() else 0.0
	return Iso.to_screen(p.x, p.y) - Vector2(0.0, z + lift)


func _draw_low() -> void:
	# (what flies has its shade apart from it, small and soft)
	for q in _flying:
		var s := _on(_seen(q), 0.0)
		var u: Vector2 = Iso.to_screen(q["way"].x, q["way"].y).normalized()
		_ground.draw_line(s - u * 16.0, s + u * 12.0, Color(0.05, 0.04, 0.12, 0.3), 3.0)
	for b in _stuck:
		if not b["wall"]:
			_stands(_ground, b)


func _stands(c: CanvasItem, b: Dictionary) -> void:
	var t: float = b["t"]
	var n: int = _at["stuck"]["n"]
	var i := mini(n - 1, int(t * FPS / 2.0) + 1) if t < 0.2 else 0
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if t > STANDS - 0.3 and int(t * 20.0) % 2 == 0:
		return
	_pic_of(c, "stuck", i, _on(b["at"], b["z"]), b["way"])


func _draw_air() -> void:
	for b in _bursts:
		if b["name"].ends_with("gust"):
			_pic_of(_sky, b["name"], int(float(b["t"]) * FPS), _on(b["at"], b["z"]), b["way"])
	for b in _ways:
		_pic_of(_sky, "greatair" if b["great"] else "air", int(b["of"]) * 6 + mini(5, int(float(b["t"]) * FPS)), _on(b["at"], b["z"]), b["way"])
	for q in _flying:
		var what := "great" if q["great"] else "arrow"
		var t: float = q["t"]
		# (young, its wake is no longer than its way)
		var i := int(t * FPS) if t * FPS < 2.0 else 2 + int(t * FPS) % (int(_at[what]["n"]) - 2)
		_pic_of(_sky, what, i, _on(_seen(q), _high(q, t)), q["way"])
	for b in _bursts:
		if b["name"].ends_with("punch"):
			_pic_of(_sky, b["name"], int(float(b["t"]) * FPS), _on(b["at"], b["z"]), b["way"])
	for b in _stuck:
		if b["wall"]:
			_stands(_sky, b)
	# (the arrow that holds him)
	for q in _nailed:
		if is_instance_valid(q["m"]) and (q["wall"] or not q.has("there")):
			var n := 0 if float(q["t"]) < float(q["secs"]) else mini(3, int((float(q["t"]) - float(q["secs"])) * FPS / 2.0) + 1) if float(q["t"]) - float(q["secs"]) < 0.2 else 0
			_pic_of(_sky, "stuck", n, _on(q["m"].world, float(q["z"]) - q["m"].shoved.y), q["way"])
