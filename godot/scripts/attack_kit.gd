## THE KIT THE ATTACKS ANEW ARE MADE OF, and FIRE, the first of the words (docs/audit/2026-12-23/attacks/KIT.md says how the next is made with it). OFF till the owner's
## yes; `--fireanew=1` turns it on for a run (main.gd), with the swipe's own switch (swipe_true.gd). PICTURES ONLY: what a word does stays its rules'.
## PARTS (tools/fire_paint.py, one byte a dot, assets/attacks/fire.png): flame0..4 (loops), blast0..1 and column (once), pool (its whole life); the SAIL, a sheet's burn map.
## WAYS TO LAY THEM, all in the game's dots and in three meshes a frame (the floor, over the figures' feet, over the dark):
##   once(name, at, ...)   a picture played once      stand(at, ...)   a flame that stands on the floor      body(m)   what burns: flames on a figure
##   crack(from, to)       the floor torn open        slabs(at, ...)   pieces of the floor thrown up         ember(..)   what flies off along a way
##   glow_on(at, r)        its light on the floor, flat, in steps with edges      light(figure, from)   its light on a figure's side
## and of these: swept (off a blade of fire), blast (it goes off), ring (the Whirl's), trail (behind his lunge), erupt (the meld).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const PATH := "res://assets/attacks/"

static var ON := false

## How long a sheet of fire hangs behind the blade (seconds).
const SAIL := 0.42
## The floor's pieces, thrown: how long up, how long they hang there (seconds).
const RISE := 0.12
const HANG := 0.12
## No more than so many of each at once: fifteen struck in one blow must still be seen.
const MOST := {"once": 9, "stand": 22, "ember": 70, "slab": 46, "body": 14}

static var _mat: ShaderMaterial
static var _lit: Shader
static var _pics := {}
static var _size := Vector2.ONE

var fx
var clock := 0.0
var onces: Array = []
var stands: Array = []
var embers: Array = []
var slabbed: Array = []
var cracked: Array = []
var glows: Array = []
var pools: Array = []
## (Eruption's own: only seen, it burns nobody, and is gone in POOL seconds: {at, r, t})
var melts: Array = []
## (flames thrown off the blade's end, flying: {p, v, k, t, dur, size})
var licks: Array = []
const POOL := 1.5
var lights: Array = []
var bodies: Array = []
var _nodes: Array = []
## (its light on the floor: the picture so far, copied only while there is one)
var _copy: BackBufferCopy
## (and the shadows it throws)
var _dim: Node2D
var _warm: Node2D
var _burst_at := -1.0
var _bursts := 0
var _trail := -1.0
var _way := Vector2.RIGHT
## (for the check: script time a frame, and what it laid)
var spent := 0
var laid := 0


static func material() -> ShaderMaterial:
	if _mat == null:
		var S = load("res://scripts/swipe_true.gd")
		S.ready_up()
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(PATH + "fire.json"))
		_pics = d["pics"]
		_size = Vector2(d["size"][0], d["size"][1])
		_mat = ShaderMaterial.new()
		_mat.shader = load("res://scripts/sheet.gdshader")
		_mat.set_shader_parameter("burn", load(PATH + "sail.png"))
		_mat.set_shader_parameter("tones", S._tones)
		_mat.set_shader_parameter("pics", load(PATH + "fire.png"))
		_mat.set_shader_parameter("past", 1.4)
		_lit = load("res://scripts/fire_lit.gdshader")
	return _mat


static func row(name: String) -> float:
	return (load("res://scripts/swipe_true.gd").NAMES.find(name) + 0.5) / 16.0


func _ready_up() -> void:
	if not _nodes.is_empty():
		return
	material()
	_copy = BackBufferCopy.new()
	_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED
	fx.add_child(_copy)
	_warm = Node2D.new()
	_warm.material = ShaderMaterial.new()
	_warm.material.shader = load("res://scripts/fire_floor.gdshader")
	fx.add_child(_warm)
	_dim = Node2D.new()
	_dim.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_dim.material = ShaderMaterial.new()
	_dim.material.shader = load("res://scripts/fire_shadow.gdshader")
	fx.add_child(_dim)
	for z in [0, 41, 53]:
		var n := Node2D.new()
		n.material = _mat
		n.z_index = z
		fx.add_child(n)
		_nodes.append(n)


func screen(x: float, y: float) -> Vector2:
	return Vector2(fx.gx(x, y), fx.gy(x, y)) * 2.0


# --- the ways to lay a part ---

## A picture played once: `at` in tiles, `shear` how far its top leans (dots to a dot of height), `size` its scale, `wait` seconds till it begins.
func once(name: String, at: Vector2, size := 1.0, shear := 0.0, wait := 0.0, flip := false, layer := 2) -> void:
	if onces.size() >= MOST["once"]:
		return
	onces.append({"name": name, "at": at, "size": size, "shear": shear, "t": -wait, "flip": flip, "layer": layer})


## A flame that stands on the floor for `dur` seconds.
func stand(at: Vector2, size: float, dur: float, wait := 0.0) -> void:
	if stands.size() >= MOST["stand"]:
		return
	stands.append({"at": at, "size": size, "dur": dur, "t": -wait, "k": randi() % 5, "off": randf() * 12.0, "flip": randf() < 0.5, "lean": randf_range(-0.12, 0.12)})


## Whether his blows are fire now: then what else shows a blow (a white burst, squares of its colour, rings) is left out.
func his() -> bool:
	var h = fx.hero()
	if not ON or h == null or not is_instance_valid(h) or str(h.cls) != "warrior":
		return false
	return str(h.loadout.r(0)["element"]) == "fire" or str(h.loadout.r(1)["element"]) == "fire" or str(h.loadout.r(2)["element"]) == "fire"


## What flies off: from `p` (the screen's dots) the way `way`.
func ember(p: Vector2, way: Vector2, fast: float) -> void:
	if embers.size() >= MOST["ember"]:
		return
	embers.append({"p": p, "v": way * fast + Vector2(0.0, randf_range(-60.0, -10.0)), "t": 0.0, "dur": randf_range(0.28, 0.6), "broad": randf_range(1.0, 2.2)})


## (`soot`: what is left when it has gone out, black and torn)
func glow_on(at: Vector2, r: float, dur: float, wait := 0.0, soot := false) -> void:
	if glows.size() < 12:
		glows.append({"soot": soot, "at": at, "r": r, "dur": dur, "t": -wait, "seed": randi() % 1000})


## The floor torn open from `a` to `b` (tiles).
func crack(a: Vector2, b: Vector2, broad: float, dur: float) -> void:
	var runs := []
	var on := (b - a).normalized()
	var long := a.distance_to(b)
	var side := on.orthogonal()
	var main := PackedVector2Array([a])
	var n := maxi(4, int(long / 0.28))
	for i in range(1, n + 1):
		main.append(a + on * long * i / n + side * randf_range(-0.16, 0.16) * (1.0 if i < n else 0.3))
	runs.append([main, 0.0, 1.0])
	for i in range(1, n):
		if randf() < 0.72:
			var w := on.rotated(randf_range(0.5, 1.15) * (1.0 if i % 2 == 0 else -1.0))
			var p := PackedVector2Array([main[i]])
			for k in 3:
				p.append(p[k] + w.rotated(randf_range(-0.5, 0.5)) * randf_range(0.16, 0.34))
			runs.append([p, float(i) / n, 0.6])
	cracked.append({"runs": runs, "broad": broad, "dur": dur, "t": 0.0})
	if cracked.size() > 5:
		cracked.pop_front()


## Pieces of the floor thrown up from `at`, black against the fire: `way` the side they lean to (tiles), `up` how hard.
func slabs(at: Vector2, n: int, way: Vector2, up: float, big: float, wait := 0.0) -> void:
	for i in n:
		if slabbed.size() >= MOST["slab"]:
			return
		var a := randf() * TAU
		var out := Vector2.from_angle(a) * randf_range(0.5, 2.4) + way * randf_range(0.6, 2.2)
		var s := big * (randf_range(0.8, 1.25) if i < n * 0.35 else randf_range(0.28, 0.6))
		var corners := PackedVector2Array()
		var m := 4 + randi() % 2
		for k in m:
			corners.append(Vector2.from_angle(TAU * (k + randf_range(-0.28, 0.28)) / m) * s * randf_range(0.75, 1.15))
		slabbed.append({"x": at.x + cos(a) * 0.35, "y": at.y + sin(a) * 0.35, "z": 1.0, "vx": out.x, "vy": out.y, "vz": up * randf_range(0.55, 1.1), "turn": randf() * TAU, "spin": randf_range(-9.0, 9.0),
			"tip": randf() * TAU, "tips": randf_range(-8.0, 8.0), "c": corners, "s": s, "t": -wait, "dur": randf_range(0.9, 1.3), "hot": s < big * 0.6, "down": -1.0})
		if up > 100.0:
			slabbed[-1]["top"] = up * randf_range(0.12, 0.42)


## The light of a fire on one side of a figure (a hero, a monster: whoever has `_sprite`), `from` the screen's way to the fire.
func light(m, from: Vector2, secs: float) -> void:
	if m == null or not is_instance_valid(m) or not (m.get("_sprite") is Sprite2D):
		return
	var sp: Sprite2D = m._sprite
	for q in lights:
		if q["m"] == m:
			q["t"] = 0.0
			q["dur"] = secs
			q["from"] = from.normalized()
			q["on"].material.set_shader_parameter("from", from.normalized())
			return
	if lights.size() >= 8 or sp.material != null:
		return
	material()
	var o := Sprite2D.new()
	o.centered = false
	o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var mt := ShaderMaterial.new()
	mt.shader = _lit
	mt.set_shader_parameter("from", from.normalized())
	o.material = mt
	sp.add_child(o)
	o.show_behind_parent = false
	lights.append({"m": m, "on": o, "t": 0.0, "dur": secs, "from": from.normalized()})


## It burns: told afresh each frame (fx.gd ambient).
func body(m) -> void:
	if bodies.size() < MOST["body"]:
		bodies.append(m)


## A molten pool of the rules', told afresh each frame: `k` 0 to 1 through its life.
func pool(at: Vector2, r: float, k: float) -> void:
	pools.append({"at": at, "r": r, "k": k})


# --- what is made of them ---

## Off a blade of fire at `p` (the screen), going the way `way`; `under` the place of the floor below it.
func swept(p: Vector2, way: Vector2, under: Vector2) -> void:
	ember(p, way.rotated(randf_range(-0.22, 0.22)), randf_range(160.0, 420.0))
	_way = way
	if glows.is_empty() or glows[-1]["at"].distance_to(under) > 0.9:
		glow_on(under, 0.8, 0.36)
		fx.glow(under.x, under.y, 74.0, 0.3)
	var h = fx.hero()
	if h != null:
		light(h, p - (h.position - Vector2(0.0, 30.0)), 0.34)


## A flame thrown off the blade's end at `p`, the way the blade goes there: only where it rises, or goes level; flames do not dive.
func lick(p: Vector2, way: Vector2, _now: float) -> void:
	if way.y > 0.3 or licks.size() >= 7:
		return
	licks.append({"p": p, "v": way * randf_range(150.0, 290.0) + Vector2(0.0, -40.0), "k": randi() % 5, "t": 0.0, "dur": randf_range(0.24, 0.42), "size": randf_range(0.55, 0.95)})


## It goes off at (x, y), `r` tiles wide.
func blast(x: float, y: float, r: float, big: bool) -> void:
	if clock - _burst_at > 0.12:
		_burst_at = clock
		_bursts = 0
	_bursts += 1
	# (the first three whole; the next small; then only what burns)
	if _bursts > 6:
		return
	var at := Vector2(x, y)
	var h = fx.hero()
	var way: Vector2 = (screen(x, y) - h.position) if h != null else Vector2.UP
	# (a blow's own is no taller than whoever is struck: he is still seen over it)
	var size := clampf(r * (0.72 if big else 0.46), 0.5, 1.3) * (1.0 if _bursts <= 3 else 0.65)
	once("blast%d" % (randi() % 2), at, size, clampf(way.x / 300.0, -0.25, 0.25), 0.0, way.x < 0.0)
	glow_on(at, r * 0.62, 1.7, 0.0, true)
	if _bursts <= 3:
		glow_on(at, r * 1.15, 0.42)
		fx.glow(x, y, 40.0 + r * 24.0, 0.32)
		for i in (12 if big else 6):
			ember(screen(x, y) + Vector2(randf_range(-10, 10), randf_range(-26, -4)), Vector2.from_angle(way.angle() + randf_range(-1.0, 1.0)), randf_range(120, 360))
	if big and _bursts == 1:
		for i in 7:
			var a := TAU * (i + randf_range(-0.3, 0.3)) / 7.0
			stand(at + Vector2.from_angle(a) * r * randf_range(0.55, 0.85), randf_range(0.4, 0.62), randf_range(0.45, 0.85), 0.05 + randf() * 0.08)


## A blow of fire struck him who stands at (x, y).
func struck(x: float, y: float, m) -> void:
	var h = fx.hero()
	var p := screen(x, y) + Vector2(0.0, -26.0)
	var way: Vector2 = (screen(x, y) - h.position).normalized() if h != null else Vector2.RIGHT
	for i in 4:
		ember(p, way.rotated(randf_range(-0.6, 0.6)), randf_range(150, 380))
	light(m, -way + Vector2(0.0, -0.3), 0.3)


## The Whirl's: a ring of flames left standing where the blade went round, lit one after the other as it passed; `side` his side, `few` one turn of many.
func ring(x: float, y: float, r: float, few: bool) -> void:
	var n := 7 if few else 15
	var a0 := randf() * TAU
	for i in n:
		var a := a0 - TAU * i / n + randf_range(-0.12, 0.12)
		var at := Vector2(x, y) + Vector2.from_angle(a) * r * randf_range(0.8, 0.96)
		stand(at, randf_range(0.42, 0.78), randf_range(0.5, 0.95), 0.16 * i / n)
	glow_on(Vector2(x, y), r * 1.05, 0.6)
	fx.glow(x, y, 50.0 + r * 26.0, 0.5)


## Behind him as he flies (told each frame of his lunge): flames where he passed.
func trail(at: Vector2) -> void:
	if clock - _trail > 0.045:
		_trail = clock
		stand(at + Vector2(randf_range(-0.16, 0.16), randf_range(-0.16, 0.16)), randf_range(0.4, 0.66), randf_range(0.35, 0.6), 0.05)


## ERUPTION where he strikes: the floor cracks along the way of the cut, glows, heaves and bursts. `full`: the great one.
func erupt(x: float, y: float, r: float, full: bool) -> void:
	if clock - _burst_at > 0.12:
		_burst_at = clock
		_bursts = 0
	_bursts += 1
	if _bursts > 2:
		blast(x, y, 0.9, false)
		return
	var at := Vector2(x, y)
	var h = fx.hero()
	var on: Vector2 = (at - h.world).normalized() if h != null and h.world.distance_to(at) > 0.1 else Vector2(1, 0)
	var lean: float = clampf(Iso.to_screen(on.x, on.y).normalized().x, -1.0, 1.0) * 0.42
	var reach := r * (1.1 if full else 0.8)
	crack(at - on * reach * 0.75, at + on * reach, 9.0 if full else 6.0, 2.6 if full else 1.3)
	glow_on(at, r * 1.3, 1.0 if full else 0.6)
	# (heaved up first, slowly, then thrown)
	slabs(at, 5 if full else 3, on * 0.2, 60.0, 13.0 if full else 9.0)
	once("column", at, 1.0 if full else 0.66, lean, 0.1)
	once("blast%d" % (randi() % 2), at, 1.3 if full else 0.8, lean, 0.09, lean < 0.0)
	slabs(at, 20 if full else 9, on * 1.4, 300.0 if full else 210.0, 14.0 if full else 9.5, 0.1)
	for i in (18 if full else 8):
		ember(screen(x, y) + Vector2(randf_range(-14, 14), -10), Vector2.from_angle(-PI / 2.0 + lean + randf_range(-0.7, 0.7)), randf_range(200, 520))
	glow_on(at, r * 0.8, 2.4, 0.3, true)
	if full:
		melts.append({"at": at + on * r * 0.15, "r": r * 0.62, "t": -0.14})
		for i in 9:
			stand(at + on * randf_range(-0.7, 1.1) * r + on.orthogonal() * randf_range(-0.5, 0.5), randf_range(0.45, 0.8), randf_range(0.6, 1.2), 0.2 + randf() * 0.15)
	fx.glow(x, y, 150.0 if full else 80.0, 0.6)
	if h != null:
		light(h, screen(x, y) - h.position, 0.7)
	if fx.monsters != null:
		for m in fx.monsters.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(at) < r + 1.6:
				light(m, screen(x, y) + Vector2(0.0, -40.0) - m.position + Vector2(0.0, 24.0), 0.6)


# --- each frame ---

func tick(dt: float) -> void:
	if not ON:
		return
	_ready_up()
	var t0 := Time.get_ticks_usec()
	clock += dt
	for l in [onces, stands, cracked, glows, embers, slabbed, melts, licks]:
		for q in l:
			q["t"] += dt
	onces = onces.filter(func(q): return q["t"] < _pics[q["name"]]["at"].size() / 2 / float(_pics[q["name"]]["fps"]))
	for name in ["stands", "cracked", "glows", "embers", "licks"]:
		set(name, get(name).filter(func(q): return q["t"] < q["dur"]))
	melts = melts.filter(func(q): return q["t"] < POOL)
	for q in melts:
		if q["t"] >= 0.0:
			pool(q["at"], q["r"], q["t"] / POOL)
	for q in licks:
		q["v"] *= maxf(0.0, 1.0 - 4.5 * dt)
		q["p"] += q["v"] * dt
	for q in embers:
		q["v"] = q["v"] * maxf(0.0, 1.0 - 2.6 * dt) + Vector2(0.0, 150.0 * dt)
		q["p"] += q["v"] * dt
	for q in slabbed:
		if q["t"] < 0.0 or q["down"] >= 0.0:
			if q["down"] >= 0.0:
				q["down"] += dt
			continue
		if q.has("top"):
			# (thrown: up in RISE, there it hangs, black against the white of the fire, then it falls)
			var t: float = q["t"]
			var go: float = 2.4 if t < RISE else (0.12 if t < RISE + HANG else 0.8)
			q["x"] += q["vx"] * go * dt
			q["y"] += q["vy"] * go * dt
			q["turn"] += q["spin"] * go * dt
			q["tip"] += q["tips"] * go * dt
			var f := t - RISE - HANG
			q["vz"] = -1.0 if f > 0.0 else 1.0
			q["z"] = q["top"] * (1.0 - pow(1.0 - clampf(t / RISE, 0.0, 1.0), 2.2)) - (430.0 * f * f if f > 0.0 else 0.0)
		else:
			q["x"] += q["vx"] * dt
			q["y"] += q["vy"] * dt
			q["vz"] -= 620.0 * dt
			q["z"] += q["vz"] * dt
			q["turn"] += q["spin"] * dt
			q["tip"] += q["tips"] * dt
		if q["z"] <= 0.0 and q["vz"] < 0.0:
			q["z"] = 0.0
			q["down"] = 0.0
	slabbed = slabbed.filter(func(q): return q["down"] < 0.35)
	_tick_lights(dt)
	_draw()
	bodies = []
	pools = []
	spent = Time.get_ticks_usec() - t0


func _tick_lights(dt: float) -> void:
	for i in range(lights.size() - 1, -1, -1):
		var q: Dictionary = lights[i]
		q["t"] += dt
		var gone: bool = not is_instance_valid(q["m"]) or not is_instance_valid(q["on"])
		if gone or q["t"] >= q["dur"]:
			if is_instance_valid(q["on"]):
				q["on"].queue_free()
			lights.remove_at(i)
			continue
		var sp: Sprite2D = q["m"]._sprite
		var o: Sprite2D = q["on"]
		o.texture = sp.texture
		o.offset = sp.offset
		o.flip_h = sp.flip_h
		o.region_enabled = sp.region_enabled
		o.region_rect = sp.region_rect
		var k: float = q["t"] / q["dur"]
		o.material.set_shader_parameter("deep", 5.0 if k < 0.45 else (3.0 if k < 0.75 else 1.0))


# --- drawn ---

var _p: PackedVector2Array
var _u: PackedVector2Array
var _c: PackedColorArray
var _i: PackedInt32Array


func _begin() -> void:
	_p = PackedVector2Array()
	_u = PackedVector2Array()
	_c = PackedColorArray()
	_i = PackedInt32Array()


func _end(layer: int) -> void:
	var ci: RID = _nodes[layer].get_canvas_item()
	RenderingServer.canvas_item_clear(ci)
	laid += _i.size() / 3
	if not _i.is_empty():
		RenderingServer.canvas_item_add_triangle_array(ci, _i, _p, _c, _u)


## A picture's frame, its floor point at `at` (dots of the screen).
func _pic(name: String, f: int, at: Vector2, size: float, shear: float, flip: bool, tall := 1.0) -> void:
	var d: Dictionary = _pics[name]
	var w: float = d["w"]
	var hh: float = d["h"]
	var uv := Vector2(d["at"][f * 2], d["at"][f * 2 + 1])
	var x0: float = -d["ax"] * size
	var x1: float = (w - d["ax"]) * size
	if flip:
		x0 = -x0
		x1 = -x1
	var y0: float = -d["ay"] * size * tall
	var y1: float = (hh - d["ay"]) * size * tall
	at = at.round()
	var b := _p.size()
	_p.append_array([at + Vector2(x0 - y0 * shear, y0), at + Vector2(x1 - y0 * shear, y0), at + Vector2(x1 - y1 * shear, y1), at + Vector2(x0 - y1 * shear, y1)])
	_u.append_array([uv / _size, (uv + Vector2(w, 0)) / _size, (uv + Vector2(w, hh)) / _size, (uv + Vector2(0, hh)) / _size])
	var c := Color(0.0, row_blaze, 0.2, 0.0)
	_c.append_array([c, c, c, c])
	_i.append_array([b, b + 1, b + 2, b, b + 2, b + 3])


static var row_blaze := (11 + 0.5) / 16.0
static var row_light := (12 + 0.5) / 16.0
static var row_stone := (13 + 0.5) / 16.0


## A flat piece of tone `tone` (0 to 7) of a row; its corners in order.
func _flat(pts: PackedVector2Array, tone: int, r: float) -> void:
	var b := _p.size()
	var c := Color((tone + 0.5) / 8.0, r, 0.4, 0.0)
	for q in pts:
		_p.append(q)
		_u.append(Vector2.ZERO)
		_c.append(c)
	for k in range(1, pts.size() - 1):
		_i.append_array([b, b + k, b + k + 1])


func _splinter(at: Vector2, dir: Vector2, long: float, broad: float, tone: int) -> void:
	var b := _p.size()
	var s := dir.orthogonal() * broad
	_p.append_array([at + dir * long * 0.3 + s, at + dir * long * 0.3 - s, at - dir * long * 0.7 + s, at - dir * long * 0.7 - s])
	_u.append_array([Vector2(0, 0), Vector2(0, 1), Vector2(1, 0), Vector2(1, 1)])
	var c := Color((tone + 0.5) / 8.0, row_blaze, 1.0, 0.0)
	_c.append_array([c, c, c, c])
	_i.append_array([b, b + 1, b + 2, b + 1, b + 3, b + 2])


## How much of its height a standing flame has, `t` seconds in: up at once, down at the end.
static func _tall(t: float, dur: float) -> float:
	return smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(dur - 0.22, dur, t)) if t > 0.0 else 0.0


## The floor lit: a square for each light, drawn over what lies there.
func _draw_light() -> void:
	var ci := _warm.get_canvas_item()
	RenderingServer.canvas_item_clear(ci)
	_begin()
	for q in glows:
		var t: float = q["t"]
		if q["soot"] or t < 0.0:
			continue
		var k: float = t / q["dur"]
		var on := smoothstep(0.0, 0.07, t) * (1.0 - 0.75 * k * k)
		var r: float = q["r"] * 45.0 * 1.9
		var at := screen(q["at"].x, q["at"].y)
		var box := Rect2(at - Vector2(r, r * 0.5), Vector2(r * 2.0, r))
		var b := _p.size()
		_p.append_array([box.position, box.position + Vector2(box.size.x, 0), box.end, box.position + Vector2(0, box.size.y)])
		_u.append_array([Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)])
		var c := Color(on, float(q["seed"]) / 1000.0, r / 512.0, 1.0)
		_c.append_array([c, c, c, c])
		_i.append_array([b, b + 1, b + 2, b, b + 2, b + 3])
	RenderingServer.canvas_item_clear(_dim.get_canvas_item())
	if _i.is_empty() and lights.is_empty():
		_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED
		return
	# (the whole picture: with a piece of it alone the shader here reads the wrong place)
	_copy.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
	if not _i.is_empty():
		RenderingServer.canvas_item_add_triangle_array(ci, _i, _p, _c, _u)
	for q in lights:
		_shadow(q)


## The shadow of one the fire lights: his picture laid down on the floor, away from it: its height along that way, its breadth across it.
func _shadow(q: Dictionary) -> void:
	var m = q["m"]
	if not is_instance_valid(m) or not is_instance_valid(m._sprite):
		return
	var sp: Sprite2D = m._sprite
	if sp.texture == null:
		return
	var k: float = q["t"] / q["dur"]
	var way: Vector2 = -q["from"]
	# (over his head or under him the fire still stands to one side: never straight down his own legs)
	var on := Vector2(way.x, way.y * 0.5)
	on = (on.normalized() if on.length() > 0.05 else Vector2(1.0, 0.2)) * Vector2(1.0, 0.62)
	var across := Vector2(-on.y * 2.0, on.x * 0.5)
	if across.x < 0.0:
		across = -across
	var tex: Texture2D = sp.texture
	var region: Rect2 = tex.region if tex is AtlasTexture else (sp.region_rect if sp.region_enabled else Rect2(Vector2.ZERO, tex.get_size()))
	var sheet: Texture2D = tex.atlas if tex is AtlasTexture else tex
	var s := sp.scale.abs()
	var o := sp.offset
	var feet: Vector2 = screen(m.world.x, m.world.y)
	var pts := PackedVector2Array()
	var uvs := PackedVector2Array()
	for c in [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]:
		var p: Vector2 = (o + c * region.size) * s
		pts.append(feet + across * p.x * 0.8 - on * p.y * 1.15)
		var x: float = 1.0 - c.x if sp.flip_h or sp.scale.x < 0.0 else c.x
		uvs.append((region.position + Vector2(x, c.y) * region.size) / sheet.get_size())
	var a := Color(1, 1, 1, 0.5 if k < 0.5 else (0.34 if k < 0.8 else 0.17))
	RenderingServer.canvas_item_add_triangle_array(_dim.get_canvas_item(), PackedInt32Array([0, 1, 2, 0, 2, 3]), pts, PackedColorArray([a, a, a, a]), uvs, PackedInt32Array(), PackedFloat32Array(), sheet.get_rid())


func _draw() -> void:
	laid = 0
	_draw_light()
	var h = fx.hero()
	var feet: float = h.position.y if h != null else 0.0
	# ON THE FLOOR: its light, the pools, the cracks, what stands behind him
	_begin()
	for q in glows:
		var t: float = q["t"]
		if t < 0.0 or not q["soot"]:
			continue
		var k: float = t / q["dur"]
		var r: float = q["r"] * 45.0 * (0.7 + 0.3 * smoothstep(0.0, 0.12, t))
		for step in 2:
			var rr := r * (1.0 if step == 0 else 0.62) * (1.0 - (0.45 if not q["soot"] else 0.1) * k)
			var pts := PackedVector2Array()
			for a in 22:
				var j := 0.74 + 0.22 * absf(sin(float(q["seed"]) + a * 2.4 + step)) + 0.16 * absf(sin(float(q["seed"]) * 1.7 + a * 0.9))
				pts.append(screen(q["at"].x, q["at"].y) + Vector2(cos(TAU * a / 22.0), sin(TAU * a / 22.0) * 0.5) * rr * j)
			_flat(pts, clampi(4 + int(k * 3.0) + (1 if step == 0 else 0), 4, 7), row_light)
	for q in pools:
		var n: int = _pics["pool"]["at"].size() / 2
		_pic("pool", clampi(int(q["k"] * n), 0, n - 1), screen(q["at"].x, q["at"].y), q["r"] * 45.0 / 62.0, 0.0, false)
	for q in cracked:
		_draw_crack(q)
	for q in slabbed:
		if q["down"] >= 0.0:
			_draw_slab(q)
	var before := []
	for q in stands:
		var p := screen(q["at"].x, q["at"].y)
		if p.y < feet:
			_draw_stand(q, p)
		else:
			before.append([q, p])
	_end(0)
	# OVER THE FEET OF THE FIGURES: what stands before him
	_begin()
	_end(1)
	# OVER THE DARK: fire that bursts, flies and burns on whoever is struck
	_begin()
	for s in before:
		_draw_stand(s[0], s[1])
	var many := bodies.size()
	for i in many:
		_draw_body(bodies[i], many)
	for q in onces:
		if q["t"] >= 0.0:
			var d: Dictionary = _pics[q["name"]]
			_pic(q["name"], int(q["t"] * d["fps"]), screen(q["at"].x, q["at"].y), q["size"], q["shear"], q["flip"])
	for q in slabbed:
		if q["down"] < 0.0 and q["t"] >= 0.0:
			_draw_slab(q)
	for q in licks:
		var k: float = q["t"] / q["dur"]
		# (its top is blown back the way it came)
		_pic("flame%d" % q["k"], int(clock * 16.0 + q["k"] * 3) % 12, q["p"], q["size"] * (1.0 - 0.35 * k), clampf(-q["v"].x / 260.0, -0.7, 0.7), q["v"].x < 0.0, 1.0 - k * k)
	for q in embers:
		var k: float = q["t"] / q["dur"]
		var v: Vector2 = q["v"]
		_splinter(q["p"], v.normalized(), clampf(v.length() * 0.045, 4.0, 15.0) * (1.0 - 0.5 * k), q["broad"], 0 if k < 0.2 else (2 if k < 0.45 else (3 if k < 0.7 else 4)))
	_end(2)


func _draw_stand(q: Dictionary, p: Vector2) -> void:
	var k := _tall(q["t"], q["dur"])
	if k > 0.06:
		_pic("flame%d" % q["k"], int(clock * 16.0 + q["off"]) % 12, p, q["size"], q["lean"], q["flip"], k)


## Whoever burns: two flames that lick up one side of him, unlike each other; one where many burn. Low, that he is still seen.
func _draw_body(m, many: int) -> void:
	if not is_instance_valid(m):
		return
	var id: int = m.get_instance_id() % 997
	var p: Vector2 = m.position
	var tall := 46.0
	if m.get("_sprite") is Sprite2D and m._sprite.texture != null:
		tall = clampf(-m._sprite.offset.y * m._sprite.scale.y, 26.0, 150.0)
	var size := clampf(tall / 66.0 * 0.62, 0.3, 1.1) * (1.0 if many <= 6 else 0.8)
	var half := tall * 0.17
	for k in (2 if many <= 6 else 1):
		var side := -1.0 if (id + k) % 2 == 0 else 1.0
		var at := p + Vector2(side * half * (0.7 + 0.5 * k), -tall * (0.12 + 0.22 * k))
		_pic("flame%d" % ((id + k * 2) % 5), int(clock * 16.0 + id + k * 5) % 12, at, size * (1.0 - 0.25 * k), -side * 0.12, side < 0.0)


func _draw_crack(q: Dictionary) -> void:
	var t: float = q["t"]
	var k: float = t / q["dur"]
	# (it runs out in a tenth of a second; its glow dies from the edges in)
	var run := t / 0.1
	for pass_ in 3:
		var broad: float = q["broad"] * [1.0, 0.62, 0.3][pass_] * (1.0 if pass_ == 0 else maxf(0.0, 1.0 - k * [0.0, 1.0, 1.7][pass_]))
		if broad < 0.5:
			continue
		for one in q["runs"]:
			var pts: PackedVector2Array = one[0]
			var n := pts.size()
			for i in n - 1:
				var u: float = one[1] + float(i) / (n - 1) * (1.0 if one[2] == 1.0 else 0.4)
				if u > run:
					break
				var a := screen(pts[i].x, pts[i].y)
				var b := screen(pts[i + 1].x, pts[i + 1].y)
				# (broad in its middle, pointed at its ends)
				var wa: float = broad * one[2] * sin(PI * clampf((i + 0.35) / float(n), 0.0, 1.0))
				var wb: float = broad * one[2] * (sin(PI * clampf((i + 1.35) / float(n), 0.0, 1.0)) if i < n - 2 else 0.05)
				var s := (b - a).orthogonal().normalized()
				s.y *= 0.7
				_flat(PackedVector2Array([a + s * wa, b + s * wb, b - s * wb, a - s * wa]), [6, 2 if k > 0.5 else 1, 1 if k > 0.3 else 0][pass_], row_stone)


## A piece of the floor in the air: its broad face, turning over; its edge aglow while it is hot; small ones glow through and go dark as they fall.
func _draw_slab(q: Dictionary) -> void:
	var at := screen(q["x"], q["y"]) - Vector2(0.0, q["z"])
	var lying: bool = q["down"] >= 0.0
	var flat := 0.5 if lying else 0.28 + 0.72 * absf(cos(q["tip"]))
	var sink := clampf((q["down"] - 0.15) / 0.2, 0.0, 1.0) if lying else 0.0
	var face := PackedVector2Array()
	for c: Vector2 in q["c"]:
		var r := c.rotated(q["turn"])
		face.append(at + Vector2(r.x, r.y * flat) * (1.0 - sink * 0.8))
	var cold: float = q["t"] / 0.75
	var thick := Vector2(0.0, maxf(2.0, q["s"] * 0.42 * (1.1 - flat))) * (1.0 - sink)
	var under := PackedVector2Array()
	for p in face:
		under.append(p + thick)
	_flat(under, clampi(int(cold * 4.0) if q["hot"] else int(cold * 3.0) + 1, 0, 4), row_stone)
	_flat(face, clampi(int(cold * 5.0) + 1, 1, 5) if q["hot"] else (5 if cos(q["tip"]) > 0.0 else 4), row_stone)


func clear() -> void:
	for name in ["onces", "stands", "embers", "slabbed", "cracked", "glows", "pools", "melts", "licks", "bodies"]:
		set(name, [])
	for q in lights:
		if is_instance_valid(q["on"]):
			q["on"].queue_free()
	lights = []
