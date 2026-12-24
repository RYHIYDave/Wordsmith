## ONE MATERIAL'S PARTS AND THE WAYS TO LAY THEM (attack_kit.gd holds one of these for each material that is seen; attack_materials.gd says what it is made of).
## All in the game's dots and in three meshes a frame (the floor, over the figures' feet, over the dark):
##   once(name, at, ...)   a picture played once      stand(at, ...)   what stands on the floor      body(m)   on whoever it holds
##   crack(from, to)       the floor torn open        slabs(at, ...)   pieces of the floor thrown up      ember(..)   what flies off along a way
##   glow_on(at, r)        its light on the floor, flat, in steps with edges      light(figure, from)   its light on a figure's side, and the shadow it throws
## and of these: swept (off the blade), blast (it goes off), ring (the Whirl's), trail (behind his lunge), erupt (the ground breaks).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Materials := preload("res://scripts/attack_materials.gd")

## The floor's pieces, thrown: how long up, how long they hang there (seconds).
const RISE := 0.12
const HANG := 0.12
## No more than so many of each at once: fifteen struck in one blow must still be seen.
const MOST := {"once": 9, "stand": 22, "ember": 70, "slab": 46, "body": 14}

## (its row of the table, its pictures, its rows of colours)
var name := ""
var T := {}
var _pics := {}
var _size := Vector2.ONE
var row_pics := 0.0
var row_floor := 0.0
var row_stone := 0.0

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
## (drops thrown, falling: {p, v, floor, k})
var drops: Array = []
## (whom the rime creeps up: {m, on, t: since when, told: whether this frame, all})
var rimed: Array = []
## (from body to body: {a, b, t, dur, seed})
var leaps: Array = []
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


func _init(what: String, on) -> void:
	name = what
	fx = on
	T = Materials.TABLE[what]
	var p := Materials.pics(what)
	_pics = p["pics"]
	_size = p["size"]
	row_pics = Materials.row(T["rows"]["pics"])
	row_floor = Materials.row(T["rows"]["floor"])
	row_stone = Materials.row(T["rows"]["stone"])


func _ready_up() -> void:
	if not _nodes.is_empty():
		return
	_copy = BackBufferCopy.new()
	_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED
	fx.add_child(_copy)
	_warm = Node2D.new()
	_warm.material = ShaderMaterial.new()
	_warm.material.shader = load("res://scripts/fire_floor.gdshader")
	for k in T["light"]:
		_warm.material.set_shader_parameter("by_" + k, T["light"][k])
	fx.add_child(_warm)
	_dim = Node2D.new()
	_dim.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_dim.material = ShaderMaterial.new()
	_dim.material.shader = load("res://scripts/fire_shadow.gdshader")
	fx.add_child(_dim)
	for z in [0, 41, 53]:
		var n := Node2D.new()
		n.material = Materials.material(name)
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
	if T["stands"].has("secs"):
		dur = float(T["stands"]["secs"]) * randf_range(0.85, 1.15)
		size = 1.0
	stands.append({"at": at, "size": size, "dur": dur, "t": -wait, "k": randi() % int(T["stands"]["kinds"]), "off": randf() * 12.0, "flip": randf() < 0.5, "lean": randf_range(-0.12, 0.12)})


## It opens the dark round it.
func _lamp(x: float, y: float, r: float, dur: float) -> void:
	if float(T["lamp"]) > 0.0:
		fx.glow(x, y, r * float(T["lamp"]), dur)


## One of its bursts.
func _burst() -> String:
	return T["bursts"][randi() % (T["bursts"] as Array).size()]


## What flies off: from `p` (the screen's dots) the way `way`.
func ember(p: Vector2, way: Vector2, fast: float) -> void:
	if embers.size() >= MOST["ember"]:
		return
	var K: Dictionary = T["spark"]
	if T.has("drops"):
		drop(p, way * fast * 0.8 + Vector2(0.0, randf_range(K["up"][0], K["up"][1])))
		return
	embers.append({"p": p, "v": way * fast + Vector2(0.0, randf_range(K["up"][0], K["up"][1])), "t": 0.0, "dur": randf_range(K["dur"][0], K["dur"][1]), "broad": randf_range(K["broad"][0], K["broad"][1])})


## A drop of it thrown from `p` (the screen's dots) at `v` dots a second: it falls in an arc, and where it lands a spot stands for a moment.
func drop(p: Vector2, v: Vector2) -> void:
	if drops.size() >= 16:
		return
	var h = fx.hero()
	var floor_y: float = (h.position.y if h != null else p.y) + randf_range(-22.0, 26.0)
	drops.append({"p": p, "v": v, "floor": maxf(floor_y, p.y + 8.0), "k": randi() % 3, "t": 0.0, "dur": 1.2})


## Where the cut ends (swipe_true.gd): what breaks off its last third flies on along the blow. `at` its places on the screen, `on` which way it went at each.
func breaks(at: PackedVector2Array, on: PackedVector2Array, big: float) -> void:
	if not T.has("breaks") or at.is_empty():
		return
	var B: Array = T["breaks"]
	var n := roundi(float(B[0]) * big)
	for i in n:
		var k := clampi(roundi((at.size() - 1) * lerpf(0.5, 1.0, (i + randf()) / n)), 0, at.size() - 1)
		ember(at[k] + Vector2(randf_range(-3.0, 3.0), randf_range(-3.0, 3.0)), on[k].rotated(randf_range(-0.2, 0.2)), randf_range(B[1], B[2]))


## (`soot`: what is left when it has gone out, black and torn)
func glow_on(at: Vector2, r: float, dur: float, wait := 0.0, soot := false) -> void:
	if glows.size() < 12:
		glows.append({"soot": soot, "at": at, "r": r, "dur": dur, "t": -wait, "seed": randi() % 1000})


## It leaps from one body to another (tiles): a fork between them, another every picture.
func leap(a: Vector2, b: Vector2) -> void:
	if leaps.size() < 10:
		leaps.append({"a": a, "b": b, "t": 0.0, "dur": 0.2, "seed": randi() % 9999})
		glow_on(b, 0.7, 0.2)


func _draw_leap(q: Dictionary) -> void:
	var f := int(q["t"] * 30.0)
	# (whole, another, a breath of nothing, once more and thin)
	if f == 3:
		return
	var dice := RandomNumberGenerator.new()
	dice.seed = int(q["seed"]) + f
	var a := screen(q["a"].x, q["a"].y) + Vector2(0.0, -34.0)
	var b := screen(q["b"].x, q["b"].y) + Vector2(0.0, -34.0)
	var n := maxi(4, int(a.distance_to(b) / 13.0))
	var side := (b - a).orthogonal().normalized()
	var pts := PackedVector2Array([a])
	for i in range(1, n):
		pts.append((a.lerp(b, float(i) / n) + side * dice.randf_range(-9.0, 9.0) + Vector2(0.0, -10.0 * sin(PI * i / n))).round())
	pts.append(b)
	for step in 3:
		var w: float = [4.2, 2.8, 1.4][step] * (1.0 if f < 2 else 0.6)
		for i in n:
			var s := (pts[i + 1] - pts[i]).orthogonal().normalized() * w
			var on := (pts[i + 1] - pts[i]).normalized() * w * 0.6
			_flat(PackedVector2Array([pts[i] + s - on, pts[i + 1] + s + on, pts[i + 1] - s + on, pts[i] - s - on]), [5, 2, 0][step], row_pics)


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
	if not T["shines"] or m == null or not is_instance_valid(m) or not (m.get("_sprite") is Sprite2D):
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
	var o := Sprite2D.new()
	o.centered = false
	o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var mt := ShaderMaterial.new()
	mt.shader = load("res://scripts/fire_lit.gdshader")
	mt.set_shader_parameter("rim", T["figure"][0])
	mt.set_shader_parameter("near", T["figure"][1])
	mt.set_shader_parameter("from", from.normalized())
	o.material = mt
	sp.add_child(o)
	o.show_behind_parent = false
	lights.append({"m": m, "on": o, "t": 0.0, "dur": secs, "from": from.normalized()})


## It burns: told afresh each frame (fx.gd ambient).
func body(m, all := false) -> void:
	if T.has("rime"):
		_rime(m, all)
		return
	if bodies.size() < MOST["body"]:
		bodies.append(m)


## Rime creeps up him, over his own picture: from his feet to his hips and shoulders in half a second; `all`, frozen, over the whole of him.
func _rime(m, all: bool) -> void:
	for q in rimed:
		if is_same(q["m"], m):
			q["told"] = true
			q["all"] = all
			return
	if rimed.size() >= 14 or not is_instance_valid(m) or not (m.get("_sprite") is Sprite2D) or m._sprite.material != null:
		return
	var o := Sprite2D.new()
	o.centered = false
	o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var mt := ShaderMaterial.new()
	mt.shader = load("res://scripts/rime.gdshader")
	mt.set_shader_parameter("seed", float(m.get_instance_id() % 97))
	o.material = mt
	m._sprite.add_child(o)
	rimed.append({"m": m, "on": o, "t": 0.0, "told": true, "all": all, "up": 0.0})


func _tick_rime(dt: float) -> void:
	for i in range(rimed.size() - 1, -1, -1):
		var q: Dictionary = rimed[i]
		var there: bool = is_instance_valid(q["m"]) and is_instance_valid(q["on"])
		# (told no more, it goes back down him)
		q["up"] = move_toward(float(q["up"]), (1.15 if q["all"] else 0.62) if q["told"] else 0.0, dt * (2.2 if q["told"] else 3.5))
		if not there or (not q["told"] and q["up"] <= 0.0):
			if is_instance_valid(q["on"]):
				q["on"].queue_free()
			rimed.remove_at(i)
			continue
		q["told"] = false
		_over(q["on"], q["m"]._sprite)
		q["on"].material.set_shader_parameter("up", q["up"])


## One picture laid exactly over another.
func _over(o: Sprite2D, sp: Sprite2D) -> void:
	o.texture = sp.texture
	o.offset = sp.offset
	o.flip_h = sp.flip_h
	o.region_enabled = sp.region_enabled
	o.region_rect = sp.region_rect


## A molten pool of the rules', told afresh each frame: `k` 0 to 1 through its life.
func pool(at: Vector2, r: float, k: float) -> void:
	if not _pics.has("pool"):
		return
	pools.append({"at": at, "r": r, "k": k})


# --- what is made of them ---

## Off a blade of fire at `p` (the screen), going the way `way`; `under` the place of the floor below it.
func swept(p: Vector2, way: Vector2, under: Vector2) -> void:
	if not T.has("flies") or randf() < float(T["flies"]):
		ember(p, way.rotated(randf_range(-0.22, 0.22)), randf_range(160.0, 420.0))
	_way = way
	if glows.is_empty() or glows[-1]["at"].distance_to(under) > 0.9:
		glow_on(under, 0.8, 0.36)
		_lamp(under.x, under.y, 74.0, 0.3)
	var h = fx.hero()
	if h != null:
		light(h, p - (h.position - Vector2(0.0, 30.0)), 0.34)


## A flame thrown off the blade's end at `p`, the way the blade goes there: only where it rises, or goes level; flames do not dive.
func lick(p: Vector2, way: Vector2, _now: float) -> void:
	if not T["licks"] or way.y > 0.3 or licks.size() >= 7:
		return
	licks.append({"p": p, "v": way * randf_range(150.0, 290.0) + Vector2(0.0, -40.0), "k": randi() % int(T["stands"]["kinds"]), "t": 0.0, "dur": randf_range(0.24, 0.42), "size": randf_range(0.55, 0.95)})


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
	if T.has("bursts_at"):
		# (small in itself: it stays in the game's own dots, and no more than three of one blow)
		size = float(T["bursts_at"]) * (1.15 if big else 1.0)
		if _bursts > 3:
			return
	once(_burst(), at, size, clampf(way.x / 300.0, -0.25, 0.25), 0.0, way.x < 0.0)
	if T.get("mark", "none") != "":
		glow_on(at, r * 0.62, float(T.get("marked", 1.7)), 0.0, true)
	if _bursts <= 3:
		glow_on(at, r * 1.15, 0.42)
		_lamp(x, y, 40.0 + r * 24.0, 0.32)
		for i in roundi((12 if big else 6) * float(T.get("shed", 1.0))):
			ember(screen(x, y) + Vector2(randf_range(-10, 10), randf_range(-26, -4)), Vector2.from_angle(way.angle() + randf_range(-1.0, 1.0)), randf_range(120, 360))
	if big and _bursts == 1:
		var many := 4 if T.has("ring") else 7
		for i in many:
			var a := TAU * (i + randf_range(-0.3, 0.3)) / many
			stand(at + Vector2.from_angle(a) * r * randf_range(0.55, 0.85), randf_range(0.4, 0.62), randf_range(0.45, 0.85), 0.05 + randf() * 0.08)


## A blow of fire struck him who stands at (x, y).
func struck(x: float, y: float, m) -> void:
	var h = fx.hero()
	var p := screen(x, y) + Vector2(0.0, -26.0)
	var way: Vector2 = (screen(x, y) - h.position).normalized() if h != null else Vector2.RIGHT
	for i in ceili(4 * float(T.get("shed", 1.0))):
		ember(p, way.rotated(randf_range(-0.6, 0.6)), randf_range(150, 380))
	light(m, -way + Vector2(0.0, -0.3), 0.3)
	if float(T["lands"]) > 0.0 and m != null:
		once(_burst(), m.world, float(T["lands"]), clampf(way.x * 0.12, -0.12, 0.12), 0.0, way.x < 0.0)
		if T.get("mark", "none") != "":
			glow_on(m.world, 0.55, 1.6, 0.1, true)


## The Whirl's: a ring of flames left standing where the blade went round, lit one after the other as it passed; `side` his side, `few` one turn of many.
func ring(x: float, y: float, r: float, few: bool) -> void:
	var n: int = int(T.get("ring", 15)) if not few else mini(7, ceili(int(T.get("ring", 14)) * 0.5))
	var a0 := randf() * TAU
	for i in n:
		var a := a0 - TAU * i / n + randf_range(-0.12, 0.12)
		var at := Vector2(x, y) + Vector2.from_angle(a) * r * randf_range(0.8, 0.96)
		stand(at, randf_range(0.42, 0.78), randf_range(0.5, 0.95), 0.16 * i / n)
	glow_on(Vector2(x, y), r * 1.05, 0.6)
	_lamp(x, y, 50.0 + r * 26.0, 0.5)


## Behind him as he flies (told each frame of his lunge): flames where he passed.
func trail(at: Vector2) -> void:
	if clock - _trail > float(T.get("trails", 0.045)):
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
	once(T["column"], at, 1.0 if full else 0.66, lean, 0.1)
	once(_burst(), at, 1.3 if full else 0.8, lean, 0.09, lean < 0.0)
	slabs(at, 20 if full else 9, on * 1.4, 300.0 if full else 210.0, 14.0 if full else 9.5, 0.1)
	for i in (18 if full else 8):
		ember(screen(x, y) + Vector2(randf_range(-14, 14), -10), Vector2.from_angle(-PI / 2.0 + lean + randf_range(-0.7, 0.7)), randf_range(200, 520))
	glow_on(at, r * 0.8, 2.4, 0.3, true)
	if full:
		melts.append({"at": at + on * r * 0.15, "r": r * 0.62, "t": -0.14})
		for i in 9:
			stand(at + on * randf_range(-0.7, 1.1) * r + on.orthogonal() * randf_range(-0.5, 0.5), randf_range(0.45, 0.8), randf_range(0.6, 1.2), 0.2 + randf() * 0.15)
	_lamp(x, y, 150.0 if full else 80.0, 0.6)
	if h != null:
		light(h, screen(x, y) - h.position, 0.7)
	if fx.monsters != null:
		for m in fx.monsters.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(at) < r + 1.6:
				light(m, screen(x, y) + Vector2(0.0, -40.0) - m.position + Vector2(0.0, 24.0), 0.6)


# --- each frame ---

func tick(dt: float) -> void:
	_ready_up()
	var t0 := Time.get_ticks_usec()
	clock += dt
	for l in [onces, stands, cracked, glows, embers, slabbed, melts, licks, leaps, drops]:
		for q in l:
			q["t"] += dt
	onces = onces.filter(func(q): return q["t"] < _pics[q["name"]]["at"].size() / 2 / float(_pics[q["name"]]["fps"]))
	for name in ["stands", "cracked", "glows", "embers", "licks", "leaps"]:
		set(name, get(name).filter(func(q): return q["t"] < q["dur"]))
	melts = melts.filter(func(q): return q["t"] < POOL)
	for q in melts:
		if q["t"] >= 0.0:
			pool(q["at"], q["r"], q["t"] / POOL)
	for q in licks:
		q["v"] *= maxf(0.0, 1.0 - 4.5 * dt)
		q["p"] += q["v"] * dt
	for q in drops:
		q["v"] = q["v"] * maxf(0.0, 1.0 - float(T["spark"]["drag"]) * dt) + Vector2(0.0, float(T["spark"]["grav"]) * dt)
		q["p"] += q["v"] * dt
		if q["p"].y >= q["floor"] and q["v"].y > 0.0:
			q["t"] = 9.0
			# (where many fall not each leaves its own)
			if stands.size() < 9:
				stand(Iso.to_world(Vector2(q["p"].x, q["floor"])), 1.0, 0.6)
	drops = drops.filter(func(q): return q["t"] < q["dur"])
	for q in embers:
		q["v"] = q["v"] * maxf(0.0, 1.0 - float(T["spark"]["drag"]) * dt) + Vector2(0.0, float(T["spark"]["grav"]) * dt)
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
	if not rimed.is_empty():
		_tick_rime(dt)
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
		_over(o, sp)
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
	var c := Color(0.0, row_pics, 0.2, 0.0)
	_c.append_array([c, c, c, c])
	_i.append_array([b, b + 1, b + 2, b, b + 2, b + 3])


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
	var c := Color((tone + 0.5) / 8.0, row_pics, 1.0, 0.0)
	_c.append_array([c, c, c, c])
	_i.append_array([b, b + 1, b + 2, b + 1, b + 3, b + 2])


## How much of its height a standing flame has, `t` seconds in: up at once, down at the end.
static func _tall(t: float, dur: float) -> float:
	return smoothstep(0.0, 0.1, t) * (1.0 - smoothstep(dur - 0.22, dur, t)) if t > 0.0 else 0.0


## The floor lit: a square for each light, drawn over what lies there.
func _draw_light() -> void:
	if (T["light"] as Dictionary).is_empty() and lights.is_empty():
		_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED
		RenderingServer.canvas_item_clear(_dim.get_canvas_item())
		return
	var ci := _warm.get_canvas_item()
	RenderingServer.canvas_item_clear(ci)
	_begin()
	for q in glows:
		var t: float = q["t"]
		if q["soot"] or t < 0.0 or (T["light"] as Dictionary).is_empty():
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
		if T.has("mark"):
			var mark: String = str(T["mark"]) + str(int(q["seed"]) % 2)
			var frames: int = _pics[mark]["at"].size() / 2
			_pic(mark, clampi(int(k * k * frames), 0, frames - 1), screen(q["at"].x, q["at"].y), clampf(r / 40.0, 0.6, 1.2) if r > 34.0 else 0.8, 0.0, false)
			continue
		for step in 2:
			var rr := r * (1.0 if step == 0 else 0.62) * (1.0 - (0.45 if not q["soot"] else 0.1) * k)
			var pts := PackedVector2Array()
			for a in 22:
				var j := 0.74 + 0.22 * absf(sin(float(q["seed"]) + a * 2.4 + step)) + 0.16 * absf(sin(float(q["seed"]) * 1.7 + a * 0.9))
				if T["torn"] > 0.0:
					j = lerpf(j, (1.15 if a % 2 == 0 else 0.2) * (0.7 + 0.5 * absf(sin(float(q["seed"]) + a * 1.7))), T["torn"])
				pts.append(screen(q["at"].x, q["at"].y) + Vector2(cos(TAU * a / 22.0), sin(TAU * a / 22.0) * 0.5) * rr * j)
			_flat(pts, clampi(int(T["leaves"]) + int(k * 3.0) + (1 if step == 0 else 0), int(T["leaves"]), 7), row_floor)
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
		_pic(T["stands"]["pic"] + str(q["k"]), int(clock * float(T["stands"]["rate"]) + q["k"] * 3) % int(T["stands"]["frames"]), q["p"], q["size"] * (1.0 - 0.35 * k), clampf(-q["v"].x / 260.0, -0.7, 0.7), q["v"].x < 0.0, 1.0 - k * k)
	for q in leaps:
		_draw_leap(q)
	for q in drops:
		var v: Vector2 = q["v"]
		if v.length() > 60.0:
			_splinter(q["p"] - v.normalized() * 3.0, v.normalized(), clampf(v.length() * 0.045, 6.0, 17.0), 1.5, 4)
		_pic("drop" + str(q["k"]), 0, q["p"], 1.0, 0.0, false)
	var K: Dictionary = T["spark"]
	for q in embers:
		var k: float = q["t"] / q["dur"]
		var v: Vector2 = q["v"]
		_splinter(q["p"], v.normalized(), clampf(v.length() * float(K["long"]), K["least"], K["most"]) * (1.0 - 0.5 * k), q["broad"], K["tones"][0 if k < 0.2 else (1 if k < 0.45 else (2 if k < 0.7 else 3))] if K["tones"].size() == 4 else K["tones"][mini(int(k * 5.0), 4)])
	_end(2)


func _draw_stand(q: Dictionary, p: Vector2) -> void:
	var S: Dictionary = T["stands"]
	if S["whole"]:
		if q["t"] >= 0.0:
			_pic(S["pic"] + str(q["k"]), mini(int(q["t"] / q["dur"] * int(S["frames"])), int(S["frames"]) - 1), p, q["size"], 0.0, q["flip"])
		return
	var k := _tall(q["t"], q["dur"])
	if k > 0.06:
		_pic(T["stands"]["pic"] + str(q["k"]), int(clock * float(T["stands"]["rate"]) + q["off"]) % int(T["stands"]["frames"]), p, q["size"], q["lean"], q["flip"], k)


## Whoever burns: two flames that lick up one side of him, unlike each other; one where many burn. Low, that he is still seen.
func _draw_body(m, many: int) -> void:
	if not is_instance_valid(m):
		return
	var id: int = (int(m.id) if m.get("id") != null else m.get_instance_id()) % 997
	var p: Vector2 = m.position
	var tall := 46.0
	if m.get("_sprite") is Sprite2D and m._sprite.texture != null:
		tall = clampf(-m._sprite.offset.y * m._sprite.scale.y, 26.0, 150.0)
	var size := clampf(tall / 66.0 * float(T["body"]["size"]), 0.3, 1.1) * (1.0 if many <= 6 else 0.8)
	var half := tall * 0.17
	for k in (2 if many <= 6 and not T["body"].has("one") else 1):
		var side := -1.0 if (id + k) % 2 == 0 else 1.0
		var at := p + Vector2(side * half * (0.7 + 0.5 * k), -tall * (0.12 + 0.22 * k))
		_pic(T["body"]["pic"] + str((id + k * 2) % int(T["body"].get("kinds", T["stands"]["kinds"]))), int(clock * float(T["body"]["rate"]) + id + k * 5) % int(T["body"].get("frames", T["stands"]["frames"])), at, size * (1.0 - 0.25 * k), -side * 0.12, side < 0.0)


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
	for name in ["onces", "stands", "embers", "slabbed", "cracked", "glows", "pools", "melts", "licks", "leaps", "bodies", "drops"]:
		set(name, [])
	for q in rimed:
		if is_instance_valid(q["on"]):
			q["on"].queue_free()
	rimed = []
	for q in lights:
		if is_instance_valid(q["on"]):
			q["on"].queue_free()
	lights = []
	# (and nothing of it is left on the screen)
	for n in _nodes + [_warm, _dim]:
		if n != null and is_instance_valid(n):
			RenderingServer.canvas_item_clear(n.get_canvas_item())
	if _copy != null and is_instance_valid(_copy):
		_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED
