## THE RANGER DRAWN NEW: WHAT HE IS SEEN IN, WHAT HE SENDS AND WHAT IT DOES (first.gd takes this in its place; `--heroesfirst=1`, off). PICTURES ONLY: his arrows' pace, reach, breadth and
## harm are the rules' (heroes/kit.gd `shots`, heroes/ranger.gd `volleys`, heroes/big/ranger.gd); this shows them, in place of ranger_look.gd's thin line and fx_wild_ranger.gd's specks, as long
## as they are of nothing but wood and air. Made of a word's stuff (fire, ice, venom) they are the word's: attack_kit.gd.
##   HIS PICTURES   LONGSHOT drawn to his cheek (`big_in`), deeper as the charge goes on (`big_deep`, laid over its whole length), shaking at its fullest (`big_shake`), let go and home
##                  (`big_end`); the SNARE and the RALLY a talent puts in place of a move, and the SNIPE, which is Longshot's own; a unique bow is laid over him (assets/first/ranger_<bow>)
##   THE SHOT       rings of torn air thrown off across the arrow's way, a broad cyan band along the whole way it went, bright while it flies, then gone in five pictures; the third's larger
##   VOLLEY         a dozen up off the bow; dozens come down, each where and when the rules land one, three more beside it; they stand in the floor till the last has come down
##   LONGSHOT       the light gathers on the arrow's point with each step; let go: the largest arrow, its band, the dust of his heels as he skids
##   IT GOES IN     the air torn open on the far side and chips of what the struck one is made of. NOBODY IS MOVED BY IT (the owner, 30 December 2026)
##   IT ENDS        in a wall, or in the floor at the end of its reach: it stands there trembling, and is gone after a second
## Painted by src/art/first/ranger_fx.ts, baked by tools/first/ranger_fx_bake.ts: assets/first/ranger/fx.png (a byte a dot), fx.json.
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
## What hangs along its way is laid in pieces of so many tiles, each so many pictures.
const PIECE := 1.12
const AIR := 5
## (so long at most does the way stand while the arrow is still on it, seconds)
const WHOLE := 0.4
## The storm: how fast it goes up and comes down (dots a second), how many come down with each the rules land, how many may stand.
const STORM := 1150.0
const WITH_IT := 3
const MOST := 170
## Longshot: from when he is at his cheek (heroes/big/ranger.gd DRAWN_IN).
const AT_CHEEK := 0.4
## What he cannot fall back into from half way: broken off, he lets the string down and comes home as he does after the loose, from this picture of it.
const HELD := ["big_in", "big_deep", "big_shake", "bar_in", "bar_on"]
const LET_DOWN := 17

## (his arrows' sheet, held by whoever shows him, and out of the memory with the last of them)
static var _sheet_of: WeakRef = null
var _tex: Texture2D = null
static var _at := {}
static var _inked: ShaderMaterial = null

var _sky: Node2D = null
var _ground: Node2D = null
var _shade: Node2D = null
## his arrows as they are seen: {p (the rules' own), kind, z, t, way, from, lead, gone, hit}; what stands still: {name, at, z, way, t}; what has gone in: {at, z, way, t, wall}
var _flying: Array = []
var _bursts: Array = []
var _stuck: Array = []
## what hangs along the ways they went: {at, z, way, t, of, kind, by (whose way), old}
var _ways: Array = []
## the storm: going up {at (screen), v, t, n}; coming down {at, in, n}; standing {at, v, t, until}
var _up: Array = []
var _down: Array = []
var _stand: Array = []
## (the use of his that has been seen to leave; the side he shot from; the bow laid over him)
var _left := -1
var _shot_side := 0
var _bow = null
var _skin := "?"


func begun() -> void:
	_tex = _sheet_of.get_ref() if _sheet_of != null else null
	if _tex == null:
		_tex = File._sheet(SHEET)
		_sheet_of = weakref(_tex)
	if _inked == null:
		var d: Dictionary = JSON.parse_string(Ink.words("res://assets/first/ranger/fx.json"))
		_at = d["of"]
		var cols := PackedByteArray()
		for c in d["inks"]:
			var k := Color.html(str(c))
			cols.append_array(PackedByteArray([k.r8, k.g8, k.b8, k.a8]))
		_inked = ShaderMaterial.new()
		_inked.shader = Shader.new()
		_inked.shader.code = Ink.PLAIN
		_inked.set_shader_parameter(&"ink_list", Ink.Loader.list_of("first ranger fx " + cols.hex_encode().md5_text(), cols))
		_inked.set_meta(&"looks_up", true)


# --- what he is seen in ---

## (the numbers his other pictures have for what a talent gives him: baked_hero.gd)
func name_of(a, list: int) -> String:
	var of_: String = {129: "snare", 130: "rally", 41: "snipe_on", 42: "snipe_in", 43: "snipe_end"}.get(list, "") if not a.has_method("name_of") and a._names.is_empty() else ""
	return of_ if of_ != "" else super(a, list)


func pic(a, side: int, list: int, i: int) -> Dictionary:
	if str(h.skin) != _skin:
		_skin = str(h.skin)
		_bow = First_file("ranger_" + _skin.get_slice("-", 1)) if _skin.contains("-") else null
	# (what the bow needs at any moment is in hand as long as he is worn, as his own)
	if _bow != null:
		_bow.wear()
	laid = {}
	if str(now.get("name", "")) in HELD and nearest(name_of(a, list)) in AT_REST + ["run", "town_run"] and nearest(name_of(a, list)) != "run":
		_t = LET_DOWN / FPS
		return _shown("big_end", LET_DOWN, side)
	return super(a, side, list, i)


static func First_file(name: String):
	return _file(name)


func nearest(what: String) -> String:
	if what.begins_with("tap") and h.loadout != null and h.loadout.id(0) == "snare":
		return "snare"
	match what:
		"big_1", "big_2", "big_3", "snipe_on":
			return "big_shake" if _drawn() >= 1.0 else "big_deep"
		"big_go", "snipe_end":
			return "big_end"
		"snipe_in":
			return "big_in"
	return super(what)


## How far the charge has gone, 0 at his cheek to 1 at its fullest.
func _drawn() -> float:
	if h.big != null and h.big.active() and h.big.st == "hold":
		var full: float = float(h.big.D["steps"][2])
		return clampf((float(h.big.t) - AT_CHEEK) / maxf(0.1, full - AT_CHEEK), 0.0, 1.0)
	if h.kit != null and h.kit.has_method("snipe_draw"):
		return float(h.kit.snipe_draw().get("power", 0.0))
	return 0.0


func moment(a, side: int, list: int, i: int, what: String, L: Dictionary) -> int:
	match what:
		"big_deep":
			return int(_drawn() * float(int(L["n"]) - 1))
		"big_shake":
			return int(h._clock * FPS) % int(L["n"])
		"big_end":
			return i if name_of(a, list) != "big_end" else i + 4
	return super(a, side, list, i, what, L)


## (once the arrow has left he is seen to the end of it from the side he shot from, wherever he looks next: he does not jump round in the middle of a pose)
func _shown(what: String, j: int, side: int) -> Dictionary:
	var hit: int = lists[what].get("hit", -1)
	if hit >= 0 and not what.contains("_walk"):
		if j <= hit or str(now.get("name", "")) != what:
			_shot_side = side
		else:
			side = _shot_side
	var f := super(what, j, side)
	if _bow != null and _bow.lists.has(what):
		var g: Dictionary = _bow.frame(int(_bow.lists[what]["at"][side][int(now["i"])]))
		if g["tex"].region.size.x > 1.0:
			laid = g
	return f


# --- what he sends ---

## Whether what he sends from the place `slot` of his moves is wood and air, and so drawn here.
func _plain(slot: int) -> bool:
	return h.fx == null or h.fx.kit.of_slot(slot) in PLAIN


## Whether this shot is one he draws himself.
func draws(p: Dictionary) -> bool:
	return p.get("look", "") == "arrow" and (h.fx == null or h.fx.kit.of_shot(p) in PLAIN)


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	if _sky == null or not is_instance_valid(_sky) or _sky.get_parent() != h.fx:
		_stage()
	if _sky == null or h.kit == null:
		return
	_follow(dt)
	_storm(dt)
	for n in [_shade, _ground, _sky]:
		n.queue_redraw()


func held() -> float:
	return super() + (_bow.held() if _bow != null else 0.0) + (_tex.get_width() * _tex.get_height() / 1048576.0 if _tex != null else 0.0)


func gone() -> void:
	super()
	laid = {}
	for n in [_sky, _ground, _shade]:
		if n != null and is_instance_valid(n):
			n.queue_free()


func _stage() -> void:
	for list in [_flying, _bursts, _stuck, _ways, _up, _down, _stand]:
		list.clear()
	if h.fx == null or not is_instance_valid(h.fx):
		return
	_shade = _node("RangerFirstShade", 0, null, _draw_shade)
	_ground = _node("RangerFirstLow", 0, _inked, _draw_low)
	_sky = _node("RangerFirst", 42, _inked, _draw_air)


func _node(called: String, z: int, m, draws_: Callable) -> Node2D:
	var n := Node2D.new()
	n.name = called
	n.z_index = z
	n.material = m
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	n.draw.connect(draws_)
	h.fx.add_child(n)
	return n


## (his arrow goes where it goes, not where his picture looks: from him to whom it struck)
func blow_way(or_: Vector2) -> Vector2:
	return or_


## How each of them is met (answers.gd): nobody is shoved and nobody thrown by an arrow; the picture holds for the third and for Longshot.
func how_met(m, i: int, quiet: bool) -> Dictionary:
	var still := {"shove": 0.0, "throw": 0.0, "high": 0.0, "cut": false}
	if i == 1:
		still.merge({"quiet": true, "hold": 0, "chips": 0.5})
		return still
	var best = null
	for q in _flying:
		if not q["p"].is_empty() and (best == null or _seen(q).distance_to(m.world) < _seen(best).distance_to(m.world)):
			best = q
	if best == null or _seen(best).distance_to(m.world) > 2.5:
		still.merge({"quiet": quiet, "hold": 1})
		return still
	still["way"] = best["way"]
	match str(best["kind"]):
		"heavy":
			# (a really large blow: he flinches)
			still.merge({"hold": 3, "chips": 2.0, "kick": 4.0, "shove": 0.35}, true)
		"great":
			still.merge({"hold": 2, "chips": 1.5, "kick": 2.0})
		_:
			still.merge({"hold": 0 if best["p"].has("snipe") else 1, "quiet": quiet or best["p"].has("snipe")})
	return still


# --- each picture ---

## IT LEAVES THE BOW, in the very picture in which the string flashes: the rules' own arrow comes with this picture or the next (`_bind`), and has it then.
func _leaves() -> void:
	var what: String = now.get("name", "")
	if not what.begins_with("tap") or int(now["i"]) < int(now["L"]["hit"]) or int(now["i"]) > int(now["L"]["hit"]) + 2 or _left == _blow:
		return
	# (Scattershot is seen in the third arrow's pictures: its own arrows come with it, `_bind`)
	if not _plain(0) or int(h.kit.attack.get("skill", 0)) != 0:
		return
	_left = _blow
	_loose_it(h.face.normalized(), "great" if what.begins_with("tap3") else "arrow")


func _loose_it(way: Vector2, kind: String, main_one := true, fan := false) -> void:
	var grip = room("grip")
	var far := 1.0
	var z := HIGH
	if grip != null:
		far = maxf(0.4, on_floor(Vector3(grip.x, grip.y, 0.0), int(now["side"])).dot(way))
		z = float(grip.z)
	_flying.append({"p": {}, "kind": kind, "z": z, "t": 0.0, "hit": 0, "way": way, "lead": far + {"arrow": 0.3, "great": 0.5, "heavy": 1.0}[kind], "from": h.world, "gone": far + 0.4})
	if not main_one:
		return
	if fan:
		kind = "great"
	_bursts.append({"name": "gust" if kind == "arrow" else "greatgust", "at": h.world + way * (far + (0.2 if kind == "arrow" else 0.5)), "z": z, "way": way, "t": 0.0})
	_dust(way, {"arrow": 2, "great": 6, "heavy": 12}[kind])
	if kind != "arrow" and Answers.of(h) != null:
		Answers.of(h).kick(-way, 2.0 if kind == "great" else 5.0)


func _bind(p: Dictionary) -> void:
	var way := Vector2(p["vx"], p["vy"]).normalized()
	p["_first"] = true
	p["_loosed"] = true
	if int(p["skill"]) == 0:
		for q in _flying:
			if q["p"].is_empty():
				q["p"] = p
				q["way"] = way
				return
	# (Scattershot: nine at once from the one string: one great breath of air, one cloud of dust)
	if p.has("one"):
		_loose_it(way, "arrow", int(p["of"]) == 4 and int(p["n"]) == 0, true)
		_flying[-1]["p"] = p
		return
	# (one more of the same use: a pair, a fan; Longshot and the arrows of a Barrage, which leave as the rules send them)
	var k := float(p.get("snipe", 0.0))
	_loose_it(way, "heavy" if k >= 0.65 else "great" if k >= 0.3 or (int(p["skill"]) == 0 and str(now.get("name", "")).begins_with("tap3")) else "arrow")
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
	# (his heels plough the floor as Longshot throws him back)
	if now.get("name", "") == "big_end" and int(now["i"]) < 8 and room("feet") != null:
		_dust(h.face.normalized(), 2)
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
		var short: float = {"arrow": 0.55, "great": 0.7, "heavy": 0.95}[q["kind"]]
		while float(q["gone"]) + PIECE * 0.5 < gone_ - short:
			q["gone"] = float(q["gone"]) + PIECE
			_ways.append({"at": (q["from"] as Vector2).lerp(at, float(q["gone"]) / maxf(0.01, gone_)), "z": _high(q, clampf(float(q["gone"]) / 3.0, 0.0, 1.0) * SETTLES), "way": q["way"], "t": 0.0, "old": 0.0, "by": q, "of": randi() % 2, "kind": q["kind"]})
		var struck: Array = p["hit"]
		while int(q["hit"]) < struck.size():
			_went_in(q, struck[int(q["hit"])])
			q["hit"] = int(q["hit"]) + 1
		q["way"] = Vector2(p["vx"], p["vy"]).normalized()
		if not is_in(p):
			q["over"] = true
			if struck.is_empty() or (bool(p["pierce"]) and not p.has("hits_left")):
				_ends(q)
	_flying = _flying.filter(func(q): return not q.has("over"))
	for list in [_bursts, _stuck]:
		for b in list:
			b["t"] = float(b["t"]) + dt
	# (the whole way stands bright behind it as long as it flies; then all of it is gone in a blink)
	for b in _ways:
		b["old"] = float(b["old"]) + dt
		b["t"] = minf(float(b["t"]) + dt, 1.0 / FPS) if not b["by"].has("over") and float(b["old"]) < WHOLE else float(b["t"]) + dt
	_bursts = _bursts.filter(func(b): return int(float(b["t"]) * FPS) < int(_at[b["name"]]["n"]))
	_stuck = _stuck.filter(func(b): return float(b["t"]) < STANDS)
	_ways = _ways.filter(func(b): return float(b["t"]) * FPS < AIR)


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
	_bursts.append({"name": "punch" if q["kind"] == "arrow" else "greatpunch", "at": m.world + way * 0.12, "z": z, "way": way, "t": 0.0})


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
		a.chips(at, HIGH - 6.0, -way, "stone", stone, {"arrow": 3, "great": 5, "heavy": 9}[q["kind"]], 0.7)
		a.sparks(at, HIGH - 6.0, -way, 7)
	else:
		a.floor_cut(at + way * 0.45, at + way * 0.95, 0.8)


## Dust from under the feet that threw it: the painted floor's own, low, and back on the ground in half a second.
func _dust(way: Vector2, many: int) -> void:
	var feet = room("feet")
	if feet == null or h.fx == null:
		return
	var P: Dictionary = preload("res://scripts/fx_looks.gd").P
	for k in 2:
		if float(feet[k].z) > 4.0:
			continue
		var at: Vector2 = h.world + on_floor(feet[k], int(now["side"]))
		for i in many:
			var v := (-way).rotated(randf_range(-0.9, 0.9)) * randf_range(0.8, 2.6)
			h.fx.add(at.x, at.y, 1.0, v.x, v.y, randf_range(14.0, 46.0), randf_range(0.2, 0.42), [P["st6"], P["st5"], P["st7"]][i % 3], 2.0 if i % 3 == 0 else 1.0, 190.0)


# --- the storm ---

## What the fight tells of his Volley (ranger_look.gd on_event asks): true, it is seen here.
func volley(e: Dictionary) -> bool:
	if _sky == null or not is_instance_valid(_sky) or not shows() or not h.fx.kit.of_shot({"element": e["el"], "words": e.get("words"), "skill": 1}) in PLAIN:
		return false
	var at := Vector2(e["x"], e["y"])
	match str(e["t"]):
		"volleyUp":
			var grip = room("grip")
			var z := 74.0 if grip == null else float(grip.z) + 12.0
			var from: Vector2 = at if grip == null else at + on_floor(Vector3(grip.x, grip.y, 0.0), int(now["side"]))
			var to := Vector2(e["tx"], e["ty"]) - at
			var aside := Iso.to_screen(to.x, to.y).limit_length(160.0) * 0.9
			for i in (5 if bool(e.get("echo", false)) else 14):
				_up.append({"at": _on(from, z), "from": _on(from, z).y, "v": Vector2(aside.x * 0.8 + randf_range(-95.0, 95.0), -STORM * randf_range(0.85, 1.1)), "t": -0.012 * float(i / 2), "n": i % 3})
			# (rings of air stand round their way, one over the other)
			for i in 4:
				_bursts.append({"name": "pock", "at": from, "z": z + 6.0 + 24.0 * i, "way": Vector2.RIGHT, "t": -0.03 * i})
			_dust(h.face.normalized(), 6)
			if Answers.of(h) != null:
				Answers.of(h).kick(Vector2(1, 1), 2.0)
		"volleyDrop":
			for k in 1 + WITH_IT:
				if _down.size() < MOST:
					var off := Vector2.ZERO if k == 0 else Vector2.from_angle(randf() * TAU) * randf_range(0.25, 0.75)
					_down.append({"at": at + off, "in": float(e["in"]) + (0.0 if k == 0 else randf_range(0.02, 0.11)), "n": randi() % 3})
	return true


func _storm(dt: float) -> void:
	for a in _up:
		a["t"] = float(a["t"]) + dt
		if float(a["t"]) > 0.0:
			a["at"] = (a["at"] as Vector2) + (a["v"] as Vector2) * dt
	_up = _up.filter(func(a): return float(a["t"]) < 0.42)
	var P: Dictionary = preload("res://scripts/fx_looks.gd").P
	for a in _down:
		a["in"] = float(a["in"]) - dt
		if float(a["in"]) <= 0.0:
			a["over"] = true
			_bursts.append({"name": "pock", "at": a["at"], "z": 0.0, "way": Vector2.RIGHT, "t": 0.0})
			if h.map == null or h.map.open_at(floori(a["at"].x), floori(a["at"].y)):
				if _stand.size() >= MOST:
					_stand.pop_front()
				_stand.append({"at": a["at"], "v": randi() % 6, "t": 0.0, "over": -1.0})
			for i in 2:
				h.fx.add(a["at"].x, a["at"].y, 1.0, randf_range(-1.2, 1.2), randf_range(-1.2, 1.2), randf_range(20.0, 60.0), randf_range(0.2, 0.4), [P["st6"], P["st5"]][i], 1.0 + i, 190.0)
	_down = _down.filter(func(a): return not a.has("over"))
	# (they stand till the last of them has come down, and a moment more)
	var raining: bool = not h.kit.volleys.is_empty() or not _down.is_empty()
	for a in _stand:
		a["t"] = float(a["t"]) + dt
		if not raining and float(a["over"]) < 0.0:
			a["over"] = float(a["t"]) + randf_range(0.35, 0.95)
	_stand = _stand.filter(func(a): return float(a["over"]) < 0.0 or float(a["t"]) < float(a["over"]))


# --- drawn ---

static func _way_of(what: String, way: Vector2) -> int:
	var n: int = _at[what]["ways"]
	return posmod(roundi(way.angle() / TAU * n), n)


## (`below`: no more of it than so many dots under its middle)
func _pic_of(c: CanvasItem, what: String, i: int, at: Vector2, way := Vector2.RIGHT, below := 9999.0) -> void:
	var r: Array = _at[what]["at"][_way_of(what, way)][i]
	if float(r[2]) <= 1.0:
		return
	var tall := minf(float(r[3]), roundf(float(r[5]) + below))
	if tall < 1.0:
		return
	c.draw_texture_rect_region(_tex, Rect2(at.round() - Vector2(r[4], r[5]), Vector2(r[2], tall)), Rect2(r[0], r[1], r[2], tall))


func _on(p: Vector2, z: float) -> Vector2:
	var lift: float = h.map.lift_at(p.x, p.y) if h.map != null and not h.map.height.is_empty() else 0.0
	return Iso.to_screen(p.x, p.y) - Vector2(0.0, z + lift)


## (what flies has its shade apart from it, small and soft; what comes down has its own where it will land, darker as it nears)
func _draw_shade() -> void:
	for q in _flying:
		var s := _on(_seen(q), 0.0)
		var u: Vector2 = Iso.to_screen(q["way"].x, q["way"].y).normalized()
		_shade.draw_line(s - u * 16.0, s + u * 12.0, Color(0.05, 0.04, 0.12, 0.3), 3.0)
	for a in _down:
		var k := 1.0 - clampf(float(a["in"]) / 0.35, 0.0, 1.0)
		_shade.draw_rect(Rect2(_on(a["at"], 0.0).round() - Vector2(4, 1), Vector2(8, 2)), Color(0.05, 0.04, 0.12, 0.12 + 0.3 * k))
	for a in _stand:
		_shade.draw_rect(Rect2(_on(a["at"], 0.0).round() - Vector2(2, 1), Vector2(9, 2)), Color(0.05, 0.04, 0.12, 0.3))


func _draw_low() -> void:
	for b in _bursts:
		if b["name"] == "pock" and float(b["z"]) <= 0.0:
			_pic_of(_ground, "pock", int(float(b["t"]) * FPS), _on(b["at"], 0.0))
	_stand.sort_custom(func(a, b): return a["at"].x + a["at"].y < b["at"].x + b["at"].y)
	for a in _stand:
		if float(a["over"]) > 0.0 and float(a["over"]) - float(a["t"]) < 0.16 and int(float(a["t"]) * 24.0) % 2 == 0:
			continue
		_pic_of(_ground, "stand", int(a["v"]) + (6 if float(a["t"]) < 0.07 else 0), _on(a["at"], 0.0))
	for b in _stuck:
		if not b["wall"]:
			_stands(_ground, b)


func _stands(c: CanvasItem, b: Dictionary) -> void:
	var t: float = b["t"]
	var n: int = _at["stuck"]["n"]
	var i := mini(n - 1, int(t * FPS / 2.0) + 1) if t < 0.2 else 0
	if t > STANDS - 0.3 and int(t * 20.0) % 2 == 0:
		return
	_pic_of(c, "stuck", i, _on(b["at"], b["z"]), b["way"])


func _draw_air() -> void:
	for b in _bursts:
		if b["name"].ends_with("gust"):
			_pic_of(_sky, b["name"], int(float(b["t"]) * FPS), _on(b["at"], b["z"]), b["way"])
	for b in _ways:
		_pic_of(_sky, {"arrow": "air", "great": "greatair", "heavy": "heavyair"}[b["kind"]], int(b["of"]) * AIR + mini(AIR - 1, int(float(b["t"]) * FPS)), _on(b["at"], b["z"]), b["way"])
	for q in _flying:
		var t: float = q["t"]
		# (young, its wake is no longer than its way)
		var i := int(t * FPS) if t * FPS < 2.0 else 2 + int(t * FPS) % (int(_at[q["kind"]]["n"]) - 2)
		_pic_of(_sky, q["kind"], i, _on(_seen(q), _high(q, t)), q["way"])
	for b in _bursts:
		if b["name"].ends_with("punch"):
			_pic_of(_sky, b["name"], int(float(b["t"]) * FPS), _on(b["at"], b["z"]), b["way"])
	for b in _stuck:
		if b["wall"]:
			_stands(_sky, b)
	for a in _up:
		if float(a["t"]) > 0.0:
			# (no longer than its way: nothing of it lies over him)
			_pic_of(_sky, "rise", int(a["n"]), a["at"], Vector2.RIGHT, float(a["from"]) - (a["at"] as Vector2).y + 16.0)
	for a in _down:
		if float(a["in"]) * STORM < 620.0:
			_pic_of(_sky, "drop", int(a["n"]), _on(a["at"], 16.0 + float(a["in"]) * STORM))
	for b in _bursts:
		if b["name"] == "pock" and float(b["z"]) > 0.0 and float(b["t"]) >= 0.0:
			_pic_of(_sky, "pock", int(float(b["t"]) * FPS), _on(b["at"], b["z"]))
	_light_on_the_point()


## LONGSHOT, DRAWN (and Snipe, whatever it is made of: its old light hung where his old bow was): the light gathers on its point, more with each of the game's three steps.
func _light_on_the_point() -> void:
	if not str(now.get("name", "")) in ["big_deep", "big_shake"] or not (_plain(2) or (h.kit != null and not h.kit.snipe_draw().is_empty())):
		return
	var tip = room("tip")
	if tip == null:
		return
	var k := _drawn()
	var v := 2 if k >= 1.0 else 1 if k >= 0.55 else 0
	_pic_of(_sky, "light", v * 6 + int(h._clock * FPS * (0.6 + 0.3 * v)) % 6, Iso.to_screen(h.world.x, h.world.y) + on_screen(tip, int(now["side"])) - Vector2(0.0, h._lift))
