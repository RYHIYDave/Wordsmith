## ONE MATERIAL'S PARTS AND THE WAYS TO LAY THEM (attack_kit.gd holds one of these for each material that is seen; attack_materials.gd says what it is made of).
## All in the game's dots and in three meshes a frame (the floor, over the figures' feet, over the dark):
##   once(name, at, ...)   a picture played once      stand(at, ...)   what stands on the floor      body(m)   on whoever it holds
##   crack(from, to)       the floor torn open        slabs(at, ...)   pieces of the floor thrown up      ember(..)   what flies off along a way
##   shot(at, u, ..)   something of it in flight, told each frame      into(at, u)   and where it goes in      wave, ray, orb, lies   a front that runs, a beam, a ball, what waits in a trap
##   glow_on(at, r)        its light on the floor, flat, in steps with edges      light(figure, from)   its light on a figure's side, and the shadow it throws
## and of these: swept (off the blade), blast (it goes off), ring (the Whirl's), trail (behind his lunge), erupt (the ground breaks).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Materials := preload("res://scripts/attack_materials.gd")
const Ink := preload("res://scripts/ink.gd")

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
## (Hearth) Where she stands in burning ground of her own, or null (heroes/mage.gd).
static var hearth = null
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
## (how long nothing of it has been laid: attack_kit.gd _put_away)
var idle := 0.0
var _fist := -1.0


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


## One of its bursts, and how large it is by itself.
func burst() -> String:
	return _burst()


func at_size() -> float:
	return float(T.get("bursts_at", 0.62))


## A bit of it thrown at a speed that it keeps, for `secs` (what is drawn in to a place).
func flung(p: Vector2, way: Vector2, fast: float, secs: float) -> void:
	if embers.size() < MOST["ember"]:
		embers.append({"s": 1.0, "p": p, "v": way * fast, "t": 0.0, "dur": secs, "broad": float(T["spark"]["broad"][1]), "keeps": true})


## THE FLOOR IS BROKEN AT (x, y): one broad plate of its own stone, its slabs tipped, and dust. No cracks that run out of it: those were spiders. `cold` a plain landing's: small, no dust.
func broken(at: Vector2, r: float, big: bool, cold := false) -> void:
	for q in onces:
		if (q["name"] as String).begins_with("plate") and (q["at"] as Vector2).distance_to(at) < 0.9 and q["t"] < 0.9:
			return
	var size := clampf(r * 0.72, 0.6, 1.35) if not cold else 0.45
	once("plate" + str(randi() % 3), at, size, 0.0, 0.0, randf() < 0.5, 0)
	if cold:
		return
	once(_burst(), at, minf(1.15, size + 0.1))
	slabs(at, 9 if big else 5, Vector2.ZERO, 190.0 if big else 130.0, 8.0 if big else 6.0)


## One of its bursts.
func _burst() -> String:
	return T["bursts"][randi() % (T["bursts"] as Array).size()]


## What flies off: from `p` (the screen's dots) the way `way`.
func ember(p: Vector2, way: Vector2, fast: float, small := 1.0) -> void:
	if embers.size() >= MOST["ember"]:
		return
	var K: Dictionary = T["spark"]
	if T.has("drops"):
		drop(p, way * fast * 0.8 + Vector2(0.0, randf_range(K["up"][0], K["up"][1])))
		return
	embers.append({"s": small, "p": p, "v": way * fast + Vector2(0.0, randf_range(K["up"][0], K["up"][1])), "t": 0.0, "dur": randf_range(K["dur"][0], K["dur"][1]), "broad": randf_range(K["broad"][0], K["broad"][1])})


## A drop of it thrown from `p` (the screen's dots) at `v` dots a second: it falls in an arc, and where it lands a spot stands for a moment.
func drop(p: Vector2, v: Vector2, floor_at := INF) -> void:
	if drops.size() >= 16:
		return
	# (a meeting that has no drops of its own throws bits)
	if not _pics.has("drop0"):
		if embers.size() < MOST["ember"]:
			embers.append({"s": 0.8, "p": p, "v": v, "t": 0.0, "dur": T["spark"]["dur"][1], "broad": T["spark"]["broad"][0]})
		return
	var h = fx.hero()
	var floor_y: float = (h.position.y if h != null else p.y) + randf_range(-22.0, 26.0)
	if floor_at < INF:
		floor_y = floor_at
	drops.append({"p": p, "v": v, "floor": maxf(floor_y, p.y + 8.0), "k": randi() % 3, "t": 0.0, "dur": 1.2})


## Where the cut ends (swipe_true.gd): what breaks off its last third flies on along the blow. `at` its places on the screen, `on` which way it went at each.
func breaks(at: PackedVector2Array, on: PackedVector2Array, big: float) -> void:
	if not T.has("breaks") or (T["breaks"] as Array).is_empty() or at.is_empty():
		return
	var B: Array = T["breaks"]
	var n := roundi(float(B[0]) * big)
	for i in n:
		var k := clampi(roundi((at.size() - 1) * lerpf(0.5, 1.0, (i + randf()) / n)), 0, at.size() - 1)
		ember(at[k] + Vector2(randf_range(-3.0, 3.0), randf_range(-3.0, 3.0)), on[k].rotated(randf_range(-0.2, 0.2)), randf_range(B[1], B[2]))


## (`soot`: what is left when it has gone out, black and torn)
func glow_on(at: Vector2, r: float, dur: float, wait := 0.0, soot := false) -> void:
	if soot and str(T.get("mark", "none")) in ["", "plate"]:
		return
	if glows.size() < 12:
		glows.append({"soot": soot, "at": at, "r": r, "dur": dur, "t": -wait, "seed": randi() % 1000})


## It leaps from one body to another (tiles): a fork between them, another every picture.
func leap(a: Vector2, b: Vector2) -> void:
	if leaps.size() < 10:
		leaps.append({"a": a, "b": b, "t": 0.0, "dur": 0.2, "seed": randi() % 9999})
		glow_on(b, 0.7, 0.2)


## A fork between two points of the screen, for `dur` seconds: from body to body, out of the floor into one, along it.
func bolt(a: Vector2, b: Vector2, wide := 1.0, dur := 0.2) -> void:
	if leaps.size() < 26:
		leaps.append({"px": true, "a": a, "b": b, "t": 0.0, "dur": dur, "seed": randi() % 9999, "wide": wide})


## Ice breaks where one stood in it: slivers thrown out low, and a star of rime under him.
func shatters(at: Vector2) -> void:
	var p := screen(at.x, at.y)
	for i in 11:
		var u := Vector2.from_angle(TAU * (i + randf()) / 11.0) * Vector2(1.0, 0.62)
		ember(p + Vector2(0.0, randf_range(-44.0, -8.0)) + u * 6.0, u.normalized(), randf_range(110.0, 300.0), 0.9)
	glow_on(at, 0.6, 0.5, 0.0, true)


## THE GROUND A WORD LEAVES (fx_wakes.gd, told each frame): `r` tiles round, `t` seconds it has lain of `dur`; `beat` 0 to 1 how lit it is by Shock's beat.
func ground(at: Vector2, r: float, t: float, dur: float, id: int, beat := 0.0) -> void:
	# (stone: the plate lies as long as the ground is broken. Smoke: heads of it well up, now here, now there)
	if _pics.has("plate0"):
		if grounds.size() < 24:
			grounds.append({"at": at, "r": r, "t": t, "dur": dur, "id": absi(id), "beat": 0.0})
		return
	if str(T["atlas"]) == "smoke":
		if randf() < 0.2 * r:
			stand(at + Vector2.from_angle(randf() * TAU) * sqrt(randf()) * r, 1.0, 0.8)
		return
	if not _pics.has("ground"):
		return
	if grounds.size() < 24:
		grounds.append({"at": at, "r": r, "t": t, "dur": dur, "id": absi(id), "beat": beat})
	if T["shines"] and r >= 1.2 and fmod(clock, 0.3) < 0.02:
		glow_on(at, r, 0.36)


var grounds: Array = []
## (what stands as long as it is told to, each frame: {at, k, f, kind})
var stood: Array = []


func _hash(a: int, b: int) -> float:
	return absf(fmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0))


func _draw_ground(q: Dictionary) -> void:
	if _pics.has("plate0"):
		var left: float = q["dur"] - q["t"]
		var f: int = clampi(int(q["t"] * 26.0), 0, 2) if q["t"] < 0.08 else (4 if left > 0.45 else clampi(8 + int((0.45 - left) * 7.0), 8, 10))
		_pic("plate" + str(q["id"] % 3), f, screen(q["at"].x, q["at"].y), clampf(q["r"] * 0.9, 0.5, 1.7), 0.0, q["id"] % 2 == 0)
		return
	var p := screen(q["at"].x, q["at"].y)
	var r: float = q["r"]
	var id: int = q["id"]
	var R := r * 63.5
	var left: float = q["dur"] - q["t"]
	var k := smoothstep(0.0, 0.22, q["t"]) * (0.72 + 0.28 * smoothstep(0.0, 0.5, left))
	var small := r < 1.2
	# (a place of it: so far out, so far round)
	var spot := func(i: int, far: float) -> Vector2:
		var a := TAU * (i * 0.381966 + _hash(id, 3))
		return p + Vector2(cos(a), sin(a) * 0.5) * R * k * far
	if name == "fire+lightning" and not fx.kit.bare():
		_scorched(q["at"], r, smoothstep(0.0, 0.22, q["t"]), smoothstep(0.0, 0.8, left), id)
		return
	# (painted, whole and as it goes: materials_paint.py lies)
	var f := clampi(int((1.0 - smoothstep(0.0, 0.8, left)) * 4.0), 0, 3)
	if str(T["shot"]) != "drop" or fx.kit.bare():
		_pic("ground", f, p, R / (float(_pics["ground"]["w"]) * 0.5 - 2.0) * k, 0.0, id % 2 == 0)
	# (Hearth, heroes/mage.gd: while she stands in burning ground of hers its flames lean toward her feet)
	var in_it: bool = hearth != null and (q["at"] as Vector2).distance_to(hearth) <= r
	var feet: Vector2 = screen(hearth.x, hearth.y) if in_it else p
	var lean := func(from: Vector2) -> float: return clampf((feet.x - from.x) / 40.0, -1.0, 1.0) * 0.5
	match str(T["shot"]):
		"flame":
			for i in (3 if small else mini(11, 4 + int(r * 3.4))):
				var tall := (0.26 + 0.2 * _hash(i, id + 2)) * (0.7 + 0.3 * sin(clock * 2.2 + i * 2.7)) * smoothstep(0.0, 0.4, left)
				if tall > 0.09:
					var at_: Vector2 = spot.call(i, sqrt((i + 0.6) / (3.0 if small else mini(11, 4 + int(r * 3.4)))) * 0.9)
					_pic("flame" + str((i + id) % 5), (int(clock * 15.0) + i * 5) % 12, at_, tall, lean.call(at_) if in_it else 0.08 * sin(i * 2.0), i % 2 == 0)
		"shard":
			for i in (2 if small else 6):
				var a: Vector2 = spot.call(i * 2 + 1, 0.9)
				var tall := (8.0 + 9.0 * _hash(id, i + 9)) * k * smoothstep(0.0, 0.3, left)
				var u := Vector2((a.x - p.x) / maxf(R, 1.0) * 0.5, -1.0).normalized()
				_shard(a + u * tall, u, tall, 2.3)
		"jag":
			# (the charge crawls: a few forks at a time, in from the rim and along it; all of them on the beat)
			var slot := int(clock * 13.0)
			for i in ((2 if small else 5) + (4 if q["beat"] > 0.3 else 0)):
				if q["beat"] < 0.3 and _hash(slot / 2 + i * 7, id) < 0.42:
					continue
				var a: Vector2 = spot.call(slot / 2 * 3 + i * 5 + id, 0.94)
				var b: Vector2 = spot.call(slot / 2 * 3 + i * 5 + id + (8 if i % 2 == 0 else 3), 0.3 if i % 2 == 0 else 0.9)
				_fork(a, b, slot + i * 17, 0.34 if q["beat"] < 0.3 else 0.6, 0.0, 5.0)
		"drop":
			for i in (1 if small else 2):
				# (it hisses: a spot opens, breathes and closes, now here, now there)
				var life := clock * 1.1 + i * 0.37 + id
				var a: Vector2 = spot.call(i * 2 + int(life) * 3, 0.15 + 0.5 * _hash(i, int(life)))
				if not fx.kit.bare():
					# (where joints cross: the corners of the floor's tiles, as iso.gd lays them)
					var tile: Vector2 = Iso.to_world(a).round()
					a = Iso.to_screen(tile.x, tile.y)
				else:
					a = p + (a - p) * 0.35
				# (no larger than a hand; flat and dark)
				var wide := (7.0 + 5.0 * _hash(i, id)) * minf(1.0, minf(fmod(life, 1.0), 1.0 - fmod(life, 1.0)) * 4.0)
				if wide > 2.5:
					_puddle(a, wide)
				# (and thin breath of it rises, lazily)
				if i == 0 and left > 0.3:
					var o := a
					# (one thread, broken here and there, bending as it goes)
					for j in 9:
						var h := j * 4.0 + fmod(clock * 9.0, 4.0)
						if _hash(int(clock * 2.2) - j, id) > 0.3:
							_splinter(o + Vector2(sin(h * 0.16 + clock * 1.3) * 3.5, -4.0 - h), Vector2(cos(h * 0.16 + clock * 1.3) * 0.5, -1.0).normalized(), 4.6, 0.8, 4)


func _puddle(a: Vector2, wide: float) -> void:
	for k in 2:
		var pts := PackedVector2Array()
		for j in 9:
			var w: float = wide * (0.8 + 0.4 * _hash(int(a.x) + j, 5)) * [1.0, 0.7][k]
			pts.append(a + Vector2(cos(TAU * j / 9.0) * w, sin(TAU * j / 9.0) * w * 0.48 + [0.0, 1.0][k]))
		_flat(pts, [6, 5][k], row_pics)


func _draw_leap(q: Dictionary) -> void:
	var f := int(q["t"] * 30.0)
	# (whole, another, a breath of nothing, once more and thin)
	if f == 3:
		return
	if q.has("px"):
		_fork(q["a"], q["b"], int(q["seed"]) + f, q["wide"] * (1.0 if f < 2 else 0.6), 0.0, 9.0 if q["wide"] > 0.8 else 6.5)
		return
	_fork(screen(q["a"].x, q["a"].y) + Vector2(0.0, -34.0), screen(q["b"].x, q["b"].y) + Vector2(0.0, -34.0), int(q["seed"]) + f, 1.0 if f < 2 else 0.6, 10.0)


## A jagged line of three flat tones from `a` to `b` (the screen's dots); `bow` how far it hangs up in its middle.
func _fork(a: Vector2, b: Vector2, seed_: int, wide: float, bow := 0.0, rough := 9.0) -> void:
	var dice := RandomNumberGenerator.new()
	dice.seed = seed_
	var n := maxi(3, int(a.distance_to(b) / (13.0 if rough > 6.0 else 8.0)))
	var side := (b - a).orthogonal().normalized()
	var pts := PackedVector2Array([a])
	for i in range(1, n):
		pts.append((a.lerp(b, float(i) / n) + side * dice.randf_range(-rough, rough) + Vector2(0.0, -bow * sin(PI * i / n))).round())
	pts.append(b)
	# (what has lightning in it and is no lightning itself sends the lightning on, thin: never a bar of its own stuff)
	var bare := str(T["shot"]) != "jag" and "lightning" in name and Materials.PAIRS.has(name)
	var tones: Array = [3, 2, 0] if bare else [5, 2, 0]
	var row := Materials.row("volt") if bare else row_pics
	for step in 3:
		var w: float = [4.2, 2.8, 1.4][step] * wide * (0.5 if bare else float(T.get("fork", 1.0)))
		for i in n:
			var s := (pts[i + 1] - pts[i]).orthogonal().normalized() * w
			var on := (pts[i + 1] - pts[i]).normalized() * w * 0.6
			_flat(PackedVector2Array([pts[i] + s - on, pts[i + 1] + s + on, pts[i + 1] - s + on, pts[i] - s - on]), tones[step], row)


# --- what is in flight, told each frame ---

var shots: Array = []
var waves: Array = []
var rays: Array = []
var orbs: Array = []
var lying: Array = []


## One of it flying: `at` its point on the screen, `u` its way there, `big` 1 an arrow's, `flown` how far it has come (tiles), `up` how high over the floor it is (dots).
func shot(at: Vector2, u: Vector2, big: float, flown: float, up: float, id: int, tail_only := false) -> void:
	if shots.size() < 30:
		shots.append({"at": at, "u": u, "big": big, "long": clampf(flown * 30.0, 6.0, 38.0) * big, "up": up, "id": id, "tail": tail_only})
	var under := Vector2(at.x, at.y + up)
	match str(T["shot"]):
		"flame":
			if randf() < 0.3:
				ember(at - u * randf_range(6.0, 26.0) * big, -u.rotated(randf_range(-0.5, 0.5)), randf_range(30.0, 120.0), 0.7)
			if glows.size() < 4 or randf() < 0.12:
				glow_on(Iso.to_world(under), 0.5, 0.16)
		"shard":
			if randf() < 0.3:
				ember(at - u * randf_range(8.0, 24.0) * big, -u.rotated(randf_range(-0.7, 0.7)), randf_range(20.0, 80.0), 0.45)
		"drop":
			if randf() < 0.16:
				drop(at - u * randf_range(6.0, 20.0) * big, u * 50.0, under.y + randf_range(-3.0, 3.0))


## It goes in: what it is made of breaks and flies on.
func into(at: Vector2, u: Vector2, up: float) -> void:
	for i in 5:
		ember(at, u.rotated(randf_range(-0.8, 0.8)), randf_range(120.0, 340.0), 0.8)
	if str(T["shot"]) == "jag":
		once(_burst(), Iso.to_world(at + Vector2(0.0, up)), 0.45)


## An arrow of a volley went in here: what it was made of stands there a moment.
func landed(at: Vector2) -> void:
	match str(T["shot"]):
		"jag":
			if clock - _burst_at > 0.09:
				_burst_at = clock
				once(_burst(), at, 0.4)
		_:
			stand(at, 0.36, 0.45)
			if randf() < 0.5:
				ember(screen(at.x, at.y) - Vector2(0.0, 6.0), Vector2.UP.rotated(randf_range(-1.0, 1.0)), randf_range(80.0, 200.0), 0.7)


## A front of it running over the floor: `at` its middle, `way` its way (tiles), `r` how far to either side; `born` and `left` 0 to 1.
func wave(at: Vector2, way: Vector2, r: float, born: float, left: float) -> void:
	waves.append({"at": at, "way": way, "r": r, "k": minf(born, left)})
	if randf() < 0.5:
		var a := randf_range(-0.9, 0.9)
		var p := at + way.orthogonal() * a * r + way * (cos(a) - 1.0) * r
		ember(screen(p.x, p.y) - Vector2(0.0, 12.0), (screen(p.x + way.x, p.y + way.y) - screen(p.x, p.y)).normalized().rotated(randf_range(-0.6, 0.6)), randf_range(80.0, 240.0), 0.8)
	if (glows.is_empty() or glows[-1]["at"].distance_to(at) > 0.7) and glows.size() < 6:
		glow_on(at, r * 0.9, 0.25)


## A beam of it from `a` to `b` (the screen's dots), `half` so many to either side; `k` how much of it is there.
func ray(a: Vector2, b: Vector2, half: float, k: float) -> void:
	rays.append({"a": a, "b": b, "half": half, "k": k})
	if randf() < 0.6:
		ember(b, (a - b).normalized().rotated(randf_range(-1.2, 1.2)), randf_range(80.0, 260.0), 0.8)


## A ball of it that hangs in the air at `at` (tiles).
func orb(at: Vector2, k: float, id: int) -> void:
	orbs.append({"p": screen(at.x, at.y) - Vector2(0.0, 28.0 + 3.0 * sin(clock * 2.6 + id)), "k": k, "id": id})
	if glows.is_empty() or (clock - _orb_lit > 0.2):
		_orb_lit = clock
		glow_on(at, 0.9, 0.3)
	if randf() < 0.08:
		ember(orbs[-1]["p"] + Vector2.from_angle(randf() * TAU) * 10.0, Vector2.from_angle(randf() * TAU), randf_range(20.0, 70.0), 0.6)


var _orb_lit := -1.0


## What waits in a trap at `at` (tiles): a little of it between the jaws.
func lies(at: Vector2, id: int) -> void:
	lying.append({"p": screen(at.x, at.y), "id": id})


## A picture turned: what is up in it lies along `way`.
func _turned(name_: String, f: int, at: Vector2, way: Vector2, size: float, tall := 1.0, flip := false) -> void:
	if not _pics.has(name_):
		name_ = str(T["stands"]["pic"]) + str(absi(name_.hash()) % int(T["stands"]["kinds"]))
	f = clampi(f, 0, _pics[name_]["at"].size() / 2 - 1)
	var d: Dictionary = _pics[name_]
	var w: float = d["w"]
	var hh: float = d["h"]
	var uv := Vector2(d["at"][f * 2], d["at"][f * 2 + 1])
	var x := way.orthogonal() * -size * (-1.0 if flip else 1.0)
	var y := -way * size * tall
	var b := _p.size()
	for c in [Vector2(0, 0), Vector2(w, 0), Vector2(w, hh), Vector2(0, hh)]:
		_p.append(at + x * (c.x - d["ax"]) + y * (c.y - d["ay"]))
		_u.append((uv + c) / _size)
	var c := Color(0.0, row_pics, 0.2, 0.0)
	_c.append_array([c, c, c, c])
	_i.append_array([b, b + 1, b + 2, b, b + 2, b + 3])


## A splinter with a lit face and a dark one, its point at `at`.
func _shard(at: Vector2, u: Vector2, long: float, half: float) -> void:
	var s := u.orthogonal() * half
	if s.y > 0.0:
		s = -s
	var mid := at - u * long * 0.3
	var end := at - u * long
	_flat(PackedVector2Array([at, mid + s, end, mid]), 1, row_pics)
	_flat(PackedVector2Array([at, mid, end, mid - s]), 4, row_pics)
	_flat(PackedVector2Array([at, mid + s * 0.25, end, mid - s * 0.15]), 0, row_pics)


func _draw_shot(q: Dictionary) -> void:
	var at: Vector2 = q["at"]
	var u: Vector2 = q["u"]
	var big: float = q["big"]
	var long: float = q["long"]
	var f := int(clock * 20.0) + int(q["id"])
	match str(T["shot"]):
		"flame":
			long *= 1.2
			# (a torn tail: two flames laid along it, unlike each other; white hot at its point)
			_turned("flame" + str(f / 7 % int(T["stands"]["kinds"])), f % 12, at - u * 2.0, -u.rotated(0.12 * sin(clock * 17.0 + q["id"])), 0.54 * big, long / (38.0 * big))
			_turned("flame" + str((f / 7 + 2) % int(T["stands"]["kinds"])), (f + 5) % 12, at, -u.rotated(-0.1), 0.34 * big, long / (42.0 * big), true)
			if not q["tail"]:
				_splinter(at - u * 3.0, u, 17.0 * big, 3.0 * big, 0)
		"shard":
			if not q["tail"]:
				_shard(at + u * 5.0, u, clampf(long, 14.0, 34.0 * big), 4.2 * big)
			for i in 3:
				var back := long * (0.75 + 0.28 * i) + 3.0 * sin(clock * 23.0 + i * 2.0)
				_splinter(at - u * back + u.orthogonal() * ((i - 1) * 3.4) * big, u, 10.0 * big, 1.1, 2 + i % 2)
		"jag":
			# (it is only a line, another every picture)
			_fork(at - u * long * 1.35, at + u * 4.0, int(clock * 24.0) * 7 + int(q["id"]), 0.62 * big, 0.0, 5.0 * big)
			if f % 3 == 0:
				_fork(at - u * long * 0.5, at - u * long * 0.9 + u.orthogonal() * (14.0 if f % 2 == 0 else -14.0) * big, f, 0.4 * big, 0.0, 4.0)
		"drop":
			var wag := u.orthogonal() * sin(clock * 21.0 + q["id"]) * 1.6
			_splinter(at - u * long * 0.45 + wag, u, long * 0.95, 2.1 * big, 5)
			if not q["tail"]:
				_splinter(at - u * 4.0, u, 17.0 * big, 3.9 * big, 5)
				_splinter(at - u * 4.0, u, 15.0 * big, 3.0 * big, 4)
				_splinter(at - u * 3.0 - Vector2(0.0, 1.3 * big), u, 10.0 * big, 0.9, 1)
			_pic("drop1", 0, at - u * long * 0.9 - wag, 1.0, 0.0, false)
			_pic("drop0", 0, at - u * long * 1.2 + wag * 1.6, 1.0, 0.0, false)
		"cloth":
			# (one torn strip that blows behind it; a glint of its edge at its head)
			_turned("tail" + str(int(q["id"]) % 2), f / 2 % 6, at + u * 5.0, -u, 0.9 * big, maxf(1.0, long / (40.0 * big)))
			if not q["tail"]:
				_splinter(at + u * 2.0, u, 15.0 * big, 1.9 * big, 5)
				_splinter(at + u * 2.0 - Vector2(0.0, 1.4 * big), u, 11.0 * big, 0.7, 1)
		"puff":
			if not _pics.has("puff0"):
				# (wind: thin lines one behind the other)
				for i in 4:
					_splinter(at - u * long * 0.3 * i + u.orthogonal() * [0.0, 5.0, -5.0, 2.0][i] * big, u, (long + 8.0) * (1.0 - 0.15 * i), 1.5, [0, 1, 1, 3][i])
				return
			var n: int = _pics["puff0"]["at"].size() / 2
			_turned("puff" + str(f / 9 % 4), clampi(2 + f % 7, 0, n - 1), at, -u, 0.62 * big, long / (34.0 * big))
			if not q["tail"]:
				_shard(at + u * 4.0, u, 22.0 * big, 3.4 * big)
				_splinter(at - u * 5.0, u, 12.0 * big, 1.0, 6)


## A strip of its sheet: `at` its places on the screen, `out` which way it stands there and how far; `age` 0 to 1 of its life, `run` how its map runs along it.
func _strip(at: PackedVector2Array, out: PackedVector2Array, ages: PackedFloat32Array, run: float) -> void:
	var top: float = T["sheet"]["top"]
	var row: float = Materials.row(T["rows"]["sheet"])
	var u := run
	var b := _p.size()
	for i in at.size():
		if i > 0:
			u += at[i].distance_to(at[i - 1]) / 230.0
		for v in [0.0, top]:
			_p.append(at[i] + out[i] * v / (1.4 if top > 1.1 else 1.0))
			_u.append(Vector2(u, v))
			_c.append(Color(ages[i], row, 0.0, 0.0))
		if i > 0:
			var q := b + i * 2
			_i.append_array([q - 2, q - 1, q, q - 1, q + 1, q])


func _draw_wave(w: Dictionary) -> void:
	var way: Vector2 = w["way"]
	var r: float = w["r"]
	var span := 1.0
	var R := r / sin(span)
	var k: float = w["k"]
	var on := (screen(w["at"].x + way.x, w["at"].y + way.y) - screen(w["at"].x, w["at"].y)).normalized()
	var band: bool = (T["sheet"] as Dictionary).has("band")
	# (what lies thin comes in three rows, one behind the other; what stands comes in two)
	var rows: int = {"jag": 1, "drop": 1, "flame": 2}.get(str(T["shot"]), 3)
	for j in range(rows - 1, -1, -1):
		var at := PackedVector2Array()
		var out := PackedVector2Array()
		var ages := PackedFloat32Array()
		var RR := R - j * (0.2 if band else 0.24)
		var sp := span * (1.0 - 0.13 * j) * (0.45 + 0.55 * k)
		for i in 25:
			var a := lerpf(-sp, sp, i / 24.0)
			var c := cos(a) * RR - R
			var s := sin(a) * RR
			var p := screen(w["at"].x + way.x * c - way.y * s, w["at"].y + way.y * c + way.x * s)
			var mid := pow(1.0 - absf(a) / sp, 0.55)
			at.append(p - Vector2(0.0, (10.0 - 4.0 * j) * mid if band else 0.0))
			out.append((on * 20.0 + Vector2(0.0, -8.0)) * mid if band else (Vector2(0.0, -30.0 + 8.0 * j) - on * 9.0) * mid)
			ages.append(clampf(0.16 + 0.2 * j + 0.42 * (1.0 - mid) + 0.5 * (1.0 - k), 0.05, 0.98) if str(T["shot"]) != "jag" else [0.1, 0.25, 0.6, 0.15][(int(clock * 24.0) + j) % 4])
		_strip(at, out, ages, clock * 1.3 * (1.0 if j % 2 == 0 else -0.8) + j * 0.37 if str(T["shot"]) != "jag" else float(int(clock * 24.0) * 37 % 100) / 100.0)


func _draw_ray(q: Dictionary) -> void:
	var a: Vector2 = q["a"]
	var b: Vector2 = q["b"]
	var half: float = q["half"] * q["k"]
	var u := (b - a).normalized()
	if half < 0.6 or a.distance_to(b) < 4.0:
		return
	if str(T["shot"]) == "jag":
		_draw_torn(a, b, half)
		return
	var n := maxi(3, int(a.distance_to(b) / 24.0))
	for side in 2:
		var at := PackedVector2Array()
		var out := PackedVector2Array()
		var ages := PackedFloat32Array()
		var o := u.orthogonal() * (1.0 if side == 0 else -1.0)
		for i in n + 1:
			var x := float(i) / n
			at.append(a.lerp(b, x) + o * sin(clock * 9.0 + x * 9.0 + side) * half * 0.12)
			out.append(o * half * 1.7 * minf(1.0, 0.35 + x * 5.0))
			ages.append(clampf(0.1 + 0.28 * x + 0.5 * (1.0 - q["k"]), 0.05, 0.95))
		_strip(at, out, ages, -clock * 2.6 + side * 0.4)
	# (its white middle, from its beginning on, never behind it)
	_splinter(a.lerp(b, 0.32), u, a.distance_to(b) * 0.6, maxf(1.2, half * 0.22), 0 if str(T["shot"]) != "drop" else 1)


## A BEAM OF LIGHTNING: one torn bolt that runs along it, through whoever stands in it, foe to foe; never two that close into links. Broad and thin by turns, a new one
## fourteen times a second, and short forks off it that go nowhere.
func _draw_torn(a: Vector2, b: Vector2, half: float) -> void:
	var u := (b - a).normalized()
	var long := a.distance_to(b)
	var by: Array = []
	if fx.monsters != null and is_instance_valid(fx.monsters):
		for m in fx.monsters.list:
			if not is_instance_valid(m) or m.dead:
				continue
			var p: Vector2 = screen(m.world.x, m.world.y) + Vector2(0.0, -26.0)
			var x := (p - a).dot(u)
			if x > 24.0 and x < long - 10.0 and p.distance_to(a + u * x) < half + 26.0:
				by.append([x, p])
	by.sort_custom(func(p, q): return p[0] < q[0])
	var knots: Array = [a]
	var was := 0.0
	for q in by:
		if float(q[0]) - was > 26.0:
			knots.append(q[1])
			was = q[0]
	knots.append(b)
	var beat := int(clock * 14.0)
	var dice := RandomNumberGenerator.new()
	dice.seed = beat * 31 + 7
	var pts := PackedVector2Array([a])
	var wide := PackedFloat32Array([0.7])
	for i in knots.size() - 1:
		var from: Vector2 = knots[i]
		var to: Vector2 = knots[i + 1]
		var o := (to - from).orthogonal().normalized()
		var d := from.distance_to(to)
		var x := 0.0
		while true:
			x += dice.randf_range(9.0, 30.0)
			if x > d - 8.0:
				break
			pts.append((from.lerp(to, x / d) + o * dice.randf_range(-1.0, 1.0) * minf(half * 0.9, 9.0)).round())
			wide.append(dice.randf_range(0.45, 1.35))
		pts.append(to)
		wide.append(1.5 if i < knots.size() - 2 else 0.4)
	var k := clampf(half / 7.0, 0.5, 1.3) * 1.25
	for step in 3:
		var w: float = [4.6, 2.9, 1.3][step] * k
		for i in pts.size() - 1:
			var s := (pts[i + 1] - pts[i]).orthogonal().normalized()
			var on := (pts[i + 1] - pts[i]).normalized() * w * 0.4
			_flat(PackedVector2Array([pts[i] + s * w * wide[i] - on, pts[i + 1] + s * w * wide[i + 1] + on, pts[i + 1] - s * w * wide[i + 1] + on, pts[i] - s * w * wide[i] - on]), [5, 2, 0][step], row_pics)
	# (forks off it, forward, each to a point)
	for i in mini(5, int(long / 60.0)):
		var at: Vector2 = pts[dice.randi_range(1, pts.size() - 1)]
		var way := u.rotated((1.0 if dice.randf() < 0.5 else -1.0) * dice.randf_range(0.45, 1.0))
		var far := dice.randf_range(10.0, 24.0)
		var knee := at + way * far * 0.6
		_splinter(knee, way, far * 0.6, 1.5 * k, 2)
		_splinter(knee + way * far * 0.6, way.rotated(dice.randf_range(-0.7, 0.7)), far * 0.5, 1.0 * k, 3)


## FIRE AND LIGHTNING ON A PAVED FLOOR: the joints between the stones burnt black outwards from `at` (tiles), here and there still aglow; no picture laid over the paving.
func _scorched(at: Vector2, r: float, k: float, left: float, id: int) -> void:
	var from := Vector2(roundf(at.x * 2.0), roundf(at.y * 2.0)) * 0.5
	var row := Materials.row("scorch")
	var ember_row := Materials.row("stone")
	for w in (3 if r < 1.0 else 4):
		var on := from
		var out := Vector2(1.0 if w % 2 == 0 else -1.0, 1.0 if w < 2 else -1.0)
		var gone := 0.0
		var far := 0.6 + r * (0.7 + 0.8 * _hash(id, w))
		for s in 6:
			var along := Vector2(out.x, 0.0) if _hash(s / 2 + w, id) < 0.5 else Vector2(0.0, out.y)
			var to := on + along * 0.5
			if gone + 0.5 > far * k + 0.25:
				break
			var a := screen(on.x, on.y)
			var b := screen(to.x, to.y)
			var o := (b - a).orthogonal().normalized()
			o.y *= 0.8
			# (broad where it began, thin at its end; eaten uneven along its edge)
			var w0 := (2.3 - 1.9 * gone / maxf(0.5, far)) * left
			var w1 := maxf(0.35, (2.3 - 1.9 * (gone + 0.5) / maxf(0.5, far)) * left)
			var mid := a.lerp(b, 0.35 + 0.3 * _hash(id + s, w))
			var wm := (w0 + w1) * (0.35 + 0.5 * _hash(id + w, s))
			_flat(PackedVector2Array([a + o * w0, mid + o * wm, b + o * w1, b - o * w1, mid - o * wm * 0.7, a - o * w0]), 5, row)
			var hot := _hash(int(clock * 5.0) + s * 3 + w, id)
			if left > 0.55 and hot > 0.45:
				var c := a.lerp(b, _hash(s, id + w))
				var e := (b - a).normalized() * (3.0 + 5.0 * hot)
				_flat(PackedVector2Array([c - e, c + o * 1.1, c + e, c - o * 1.1]), 1 if hot > 0.75 else 2, ember_row)
			on = to
			gone += 0.5


func _draw_orb(q: Dictionary) -> void:
	var p: Vector2 = q["p"]
	var k: float = q["k"]
	if k < 0.08:
		return
	var f := int(clock * 16.0) + int(q["id"]) * 5
	match str(T["shot"]):
		"flame":
			for i in 3:
				_turned("flame" + str((i + int(q["id"])) % int(T["stands"]["kinds"])), (f + i * 4) % 12, p + Vector2(0.0, 13.0 * k) + Vector2.from_angle(clock * 3.0 + i * 2.1) * 3.0, Vector2.UP.rotated(0.55 * sin(clock * 4.0 + i * 2.1)), 0.56 * k)
			_flat(_round(p + Vector2(0.0, 3.0), 7.0 * k, f), 0, row_pics)
		"shard":
			for i in 7:
				var a: float = TAU * i / 7.0 + clock * 0.7 + q["id"]
				var u := Vector2(cos(a), sin(a) * 0.86)
				var far: float = [21.0, 13.0, 18.0, 11.0, 23.0, 15.0, 12.0][i]
				_shard(p + u * far * k, u, (far + 4.0) * k, (2.6 + 1.4 * (i % 3)) * k)
		"jag":
			for i in 4:
				var a := f * 1.7 + i * 1.9
				_fork(p + Vector2.from_angle(a) * (9.0 + 9.0 * absf(sin(f * 2.3 + i))) * k, p + Vector2.from_angle(a + 2.6) * (8.0 + 12.0 * absf(sin(f * 1.3 + i * 2.0))) * k, f * 11 + i, 0.42 * k, 0.0, 5.9)
			_flat(_round(p, 4.0 * k, f), 0, row_pics)
		"drop":
			# (never a ball: lumps that swell and sink into each other, and what hangs off them)
			for low in 2:
				for i in 5:
					var a: float = TAU * i / 5.0 + 0.7 * sin(clock * 1.9 + i * 1.7) + q["id"]
					var r := (5.2 + 2.0 * sin(clock * 5.0 + i * 2.6)) * k
					var o := p + Vector2(cos(a) * 7.5, sin(a) * 6.0) * k
					_flat(_round(o - Vector2(1.0, 1.4) * low, r + (1.6 if low == 0 else -0.4), i), 5 if low == 0 else 4, row_pics)
					if low == 1 and i % 2 == 0:
						_splinter(o + Vector2(-1.0, -2.6) * k, Vector2(0.9, -0.4), 7.0 * k, 0.9, 1)
			_pic("drip" + str(int(q["id"]) % 5), int(clock * 11.0) % 12, p + Vector2(0.0, 9.0 * k), 0.9 * k, 0.0, false)
		"cloth":
			# (three torn strips blown round one dark place)
			for i in 3:
				var a: float = TAU * i / 3.0 + clock * 2.6 + q["id"]
				_turned("tail" + str(i % 2), (f / 2 + i * 2) % 6, p + Vector2(cos(a) * 11.0, sin(a) * 8.0) * k, Vector2(-sin(a), cos(a) * 0.8).normalized(), 0.72 * k)
			_flat(_round(p, 5.0 * k, int(q["id"])), 6, row_pics)
		"puff":
			if not _pics.has("puff0"):
				for i in 5:
					var a: float = TAU * i / 5.0 + clock * 7.0 + q["id"]
					_splinter(p + Vector2(cos(a) * 17.0, sin(a) * 10.0) * k, Vector2(-sin(a), cos(a) * 0.6).normalized(), 25.0 * k, 1.6, i % 3)
				return
			for i in 3:
				_pic("puff" + str(i), (f + i * 4) % 9 + 1, p + Vector2((i - 1) * 8.0, 14.0) * k, 0.7 * k, 0.0, false)
			_flat(_round(p + Vector2(0.0, 2.0), 5.0 * k, f), 6, row_pics)


## A lump, never quite round, its corners by `seed_`.
func _round(p: Vector2, r: float, seed_: int) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in 11:
		out.append(p + Vector2.from_angle(TAU * i / 11.0) * r * (0.86 + 0.2 * absf(sin(i * 2.7 + seed_ * 1.3))))
	return out


func _draw_lying(q: Dictionary) -> void:
	var p: Vector2 = q["p"]
	var id: int = q["id"]
	match str(T["shot"]):
		"flame":
			_pic("flame" + str(id % int(T["stands"]["kinds"])), (int(clock * 14.0) + id) % 12, p - Vector2(0.0, 2.0), 0.34, 0.0, false)
		"shard":
			for i in 3:
				var u := Vector2(-0.55 + 0.55 * i, -1.0).normalized()
				_shard(p + Vector2((i - 1) * 6.0, -3.0) + u * (12.0 + 4.0 * (i % 2)), u, 15.0 + 4.0 * (i % 2), 2.6)
		"jag":
			if int(clock * 24.0) % 5 != 0:
				_fork(p + Vector2(-12.0, -2.0), p + Vector2(12.0, -3.0), int(clock * 24.0) + id, 0.42, 9.0, 4.0)
		"drop":
			_pic("spot" + str(id % 4), 3 + int(clock * 7.0 + id) % 4, p, 0.9, 0.0, false)
		"cloth":
			_pic("rag" + str(id % 4), 3 + int(clock * 6.0 + id) % 3, p, 0.8, 0.0, false)
		"puff" when not _pics.has("puff0"):
			_pic("eddy" + str(id % 4), int(clock * 14.0 + id) % 9, p, 0.8, 0.0, false)
		"puff":
			_pic("puff" + str(id % 4), (int(clock * 9.0) + id) % 13, p, 0.6, 0.0, false)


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


## A bolt out of the sky at `at` (tiles): two at once are a storm already, the rest only strike.
func sky(at: Vector2, size := 0.9) -> void:
	var there := 0
	for q in onces:
		if q["name"] == T["column"] and q["t"] < 0.16:
			there += 1
	var h = fx.hero()
	if there < 2:
		var his: bool = h == null or str(h.cls) == "warrior"
		once(T["column"], at, size if his else minf(size, 0.66), 0.0, 0.0 if his else -0.045)
	elif there < 5 and onces.size() < 6:
		once(_burst(), at, 0.4)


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


static var _lit_shader: Shader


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
	if lights.size() >= 8 or Ink.base(sp.material) != null:
		return
	# (a whole pack lit in one frame is felt: two at a time; the Warrior's as they were passed)
	var hh = fx.hero()
	if _lit_now >= 2 and hh != null and str(hh.cls) != "warrior":
		return
	_lit_now += 1
	var o := Sprite2D.new()
	o.centered = false
	o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var mt := ShaderMaterial.new()
	# (held: let go of with the last one lit, it was made anew for the next, 97 times on one floor)
	if _lit_shader == null:
		_lit_shader = load("res://scripts/fire_lit.gdshader")
	mt.shader = _lit_shader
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
	if bodies.size() < MOST["body"] and not (T["body"] as Dictionary).is_empty():
		bodies.append(m)


## Rime creeps up him, over his own picture: from his feet to his hips and shoulders in half a second; `all`, frozen, over the whole of him.
func _rime(m, all: bool) -> void:
	for q in rimed:
		if is_same(q["m"], m):
			q["told"] = true
			q["all"] = all
			return
	if _rimed_now >= 3 or rimed.size() >= 14 or not is_instance_valid(m) or not (m.get("_sprite") is Sprite2D) or Ink.base(m._sprite.material) != null:
		return
	var o := Sprite2D.new()
	o.centered = false
	o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var mt := ShaderMaterial.new()
	_rimed_now += 1
	mt.shader = load("res://scripts/rime.gdshader")
	mt.set_shader_parameter("seed", float(m.get_instance_id() % 97))
	o.material = mt
	m._sprite.add_child(o)
	rimed.append({"m": m, "on": o, "t": 0.0, "told": true, "all": all, "up": 0.0})


## (how many were begun this frame)
var _lit_now := 0
var _rimed_now := 0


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
		_over(q["on"], q["m"]._sprite, q["m"])
		q["on"].material.set_shader_parameter("up", q["up"])


## One picture laid exactly over another.
func _over(o: Sprite2D, sp: Sprite2D, m = null) -> void:
	Ink.wear_like(o, sp)
	o.offset = sp.offset
	o.flip_h = sp.flip_h
	o.region_enabled = sp.region_enabled
	o.region_rect = sp.region_rect
	if m != null and m.get("layer") != null:
		m.Painted.Layer.on(o, m)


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
	# (shots that go off in one heap: one of them is seen)
	if h != null and str(h.cls) != "warrior":
		for q in onces:
			if q["t"] < 0.14 and (q["at"] as Vector2).distance_to(at) < 0.7:
				return
	var way: Vector2 = (screen(x, y) - h.position) if h != null else Vector2.UP
	# (a blow's own is no taller than whoever is struck: he is still seen over it)
	var size := clampf(r * (0.72 if big else 0.46), 0.5, 1.3) * (1.0 if _bursts <= 3 else 0.65)
	if T.has("bursts_at"):
		# (small in itself: it stays in the game's own dots, and no more than three of one blow)
		size = float(T["bursts_at"]) * (1.15 if big else 1.0)
		if _bursts > 3:
			return
	if str(T["shot"]) == "jag" and h != null and str(h.cls) != "warrior":
		size = minf(size, 0.72)
	# (its first picture is all white: over whoever stands close it is a cut-out, not a bolt)
	var skip := -0.045 if str(T["shot"]) == "jag" and h != null and str(h.cls) != "warrior" else 0.0
	once(_burst(), at, size, clampf(way.x / 300.0, -0.25, 0.25), skip, way.x < 0.0)
	if T.get("mark", "none") == "plate":
		broken(at, r, big)
		return
	if T.get("mark", "none") != "":
		glow_on(at, r * 0.62, float(T.get("marked", 1.7)), 0.0, true)
	if _bursts <= 3:
		glow_on(at, r * 1.15, 0.42)
		_lamp(x, y, 40.0 + r * 24.0, 0.32)
		for i in roundi((12 if big else 6) * float(T.get("shed", 1.0))):
			ember(screen(x, y) + Vector2(randf_range(-10, 10), randf_range(-26, -4)), Vector2.from_angle(way.angle() + randf_range(-1.0, 1.0)), randf_range(120, 360))
	if big and _bursts == 1 and not T.has("few"):
		var many := (4 if T.has("ring") else 7)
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
	# (out of a fist it goes into him: seen from hand to body)
	if str(T["shot"]) == "jag" and h != null and str(h.cls) == "brawler":
		for k in 2:
			bolt(h.position + Vector2(way.x * 14.0, -44.0 - 8.0 * k), p + way * 30.0 + Vector2(randf_range(-8.0, 8.0), randf_range(-18.0, 10.0)), 0.62 - 0.2 * k, 0.2)
	# (a fist tells only whom it hit, never an area: what it is made of breaks there, small, one at a time; the four's own were given to him by themselves)
	if m != null and h != null and str(h.cls) == "brawler" and not Materials.LIT.has(name) and float(T["lands"]) <= 0.0 and clock - _fist > 0.12:
		_fist = clock
		if T.get("mark", "none") == "plate":
			broken(m.world, 0.95, false)
		else:
			once(_burst(), m.world, 0.8 * at_size(), clampf(way.x * 0.12, -0.12, 0.12), 0.0, way.x < 0.0)
	if float(T["lands"]) > 0.0 and m != null:
		once(_burst(), m.world, float(T["lands"]), clampf(way.x * 0.12, -0.12, 0.12), 0.0, way.x < 0.0)
		if not T.get("mark", "none") in ["", "plate"]:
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
	_lit_now = 0
	_rimed_now = 0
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
		if q.has("keeps"):
			q["p"] += q["v"] * dt
			continue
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
	grounds = []
	stood = []
	shots = []
	waves = []
	rays = []
	orbs = []
	lying = []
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
		_over(o, sp, q["m"])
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
	# (what this stuff has no picture of: what stands of it on the floor, in its place)
	if not _pics.has(name):
		name = str(T["stands"]["pic"]) + str(absi(name.hash()) % int(T["stands"]["kinds"]))
	f = clampi(f, 0, _pics[name]["at"].size() / 2 - 1)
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
	if (T["light"] as Dictionary).is_empty() and lights.is_empty() and not _draw_runs():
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
		# (room round it: its torn rim comes out to 1.27 of its reach, and was cut off there by a straight line)
		var box := Rect2(at - Vector2(r, r * 0.5) * 1.3, Vector2(r * 2.0, r) * 1.3)
		var b := _p.size()
		_p.append_array([box.position, box.position + Vector2(box.size.x, 0), box.end, box.position + Vector2(0, box.size.y)])
		_u.append_array([Vector2(-1.3, -1.3), Vector2(1.3, -1.3), Vector2(1.3, 1.3), Vector2(-1.3, 1.3)])
		var c := Color(on, float(q["seed"]) / 1000.0, r / 512.0, 0.5 if q.get("fierce", false) else 1.0)
		_c.append_array([c, c, c, c])
		_i.append_array([b, b + 1, b + 2, b, b + 2, b + 3])
	RenderingServer.canvas_item_clear(_dim.get_canvas_item())
	if _i.is_empty() and lights.is_empty() and not _draw_runs():
		_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED
		return
	# (the whole picture: with a piece of it alone the shader here reads the wrong place)
	_copy.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
	if not _i.is_empty():
		RenderingServer.canvas_item_add_triangle_array(ci, _i, _p, _c, _u)
	for q in lights:
		_shadow(q)


## Venom in the joints of a paved floor (venom_floor.gdshader), a square for each patch; whether there is any.
func _draw_runs() -> bool:
	if str(T["shot"]) != "drop":
		return false
	if _runs == null:
		_runs = Node2D.new()
		_runs.material = ShaderMaterial.new()
		_runs.material.shader = load("res://scripts/venom_floor.gdshader")
		_warm.add_child(_runs)
	RenderingServer.canvas_item_clear(_runs.get_canvas_item())
	if grounds.is_empty() or fx.kit.bare():
		return false
	var pts := PackedVector2Array()
	var uvs := PackedVector2Array()
	var cols := PackedColorArray()
	var ids := PackedInt32Array()
	for q in grounds:
		var n: int = q["id"]
		var far: float = q["r"] * 0.95
		var goes := smoothstep(0.0, 0.5, q["t"])
		var left := smoothstep(0.0, 1.1, q["dur"] - q["t"])
		var from := Vector2(roundf(q["at"].x * 2.0), roundf(q["at"].y * 2.0)) * 0.5
		for w in (4 if q["r"] > 1.0 else 2):
			# (from joint to joint: a stretch along one row of stones, a stretch along the other, always outwards)
			var on: Vector2 = from
			var out := Vector2(1.0 if w % 2 == 0 else -1.0, 1.0 if w < 2 else -1.0)
			var gone := 0.0
			for s in 6:
				var along := Vector2(out.x, 0.0) if (s + w + n) % 2 == 0 else Vector2(0.0, out.y)
				var to := on + along * (0.5 if _hash(n + w * 7, s) < 0.6 else 1.0)
				var long := on.distance_to(to)
				if gone + long > far * 1.35:
					break
				var a := screen(on.x, on.y)
				var e := screen(to.x, to.y)
				var u0 := gone / (far * 1.35)
				var u1 := (gone + long) / (far * 1.35)
				var c := Color(goes, (0.25 if (e.y - a.y) * (e.x - a.x) > 0.0 else 0.0) + (0.5 if e.x < a.x else 0.0), left, u0)
				var f := Color(c, u1)
				var x := (e.x - a.x) * 0.5
				var k := pts.size()
				# (a little past both its ends: two stretches lie each in its own joint, and so they still meet)
				var past := (e - a).normalized() * 18.0
				var px := past.x * 0.5
				pts.append_array([a - past + Vector2(0, -17), e + past + Vector2(0, -17), e + past + Vector2(0, 17), a - past + Vector2(0, 17)])
				uvs.append_array([Vector2(-px, -8.5), Vector2(x + px, -8.5), Vector2(x + px, 8.5), Vector2(-px, 8.5)])
				cols.append_array([c, f, f, c])
				ids.append_array([k, k + 1, k + 2, k, k + 2, k + 3])
				gone += long
				on = to
	if ids.is_empty():
		return false
	RenderingServer.canvas_item_add_triangle_array(_runs.get_canvas_item(), ids, pts, cols, uvs)
	return true


var _runs: Node2D


## (the lists of colours of the packed sheets whose shadows were thrown, one under another: ink.gd; {a list's key: its first row})
const LISTS := 128
static var _lists: Image
static var _lists_tex: ImageTexture
static var _rows := {}
static var _next_row := 0


## [the first row of a packed sheet's list and one more, whether it is of two bytes a dot]; [0, 0]: a picture in colours.
func _list_row(sheet: Texture2D) -> Vector2:
	if not Ink.listed(sheet):
		return Vector2.ZERO
	var l: Texture2D = sheet.get_meta(&"ink_list")
	var key: String = l.get_meta(&"ink_key")
	if not _rows.has(key):
		if _lists == null:
			_lists = Image.create(256, LISTS, false, Image.FORMAT_RGBA8)
			_lists_tex = ImageTexture.create_from_image(_lists)
		var tall := mini(l.get_height(), LISTS)
		if _next_row + tall > LISTS:
			_rows = {}
			_next_row = 0
		_lists.blit_rect(l.get_image(), Rect2i(0, 0, 256, tall), Vector2i(0, _next_row))
		_lists_tex.update(_lists)
		_rows[key] = _next_row
		_next_row += tall
	_dim.material.set_shader_parameter("lists", _lists_tex)
	return Vector2(int(_rows[key]) + 1, 1.0 if l.get_height() > 1 else 0.0)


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
	var l := _list_row(sheet)
	a.r = l.x / 255.0
	a.g = l.y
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
			# (lightning burns its veins into the floor: the picture of its ground, small)
			if T["mark"] == "ground" and name == "fire+lightning" and not fx.kit.bare():
				_scorched(q["at"], clampf(r / 45.0, 0.5, 1.5), 1.0, 1.0 - smoothstep(0.55, 1.0, k), int(q["seed"]))
				continue
			if T["mark"] == "ground":
				_pic("ground", clampi(int(k * 4.0), 0, 3), screen(q["at"].x, q["at"].y), clampf(r / 88.0, 0.3, 0.8), 0.0, int(q["seed"]) % 2 == 0)
				continue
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
	for q in onces:
		if q["layer"] == 0 and q["t"] >= 0.0:
			var fps: float = _pics[q["name"]]["fps"]
			# (thrown up in two pictures, then it lies)
			_pic(q["name"], int(q["t"] * 26.0) if q["t"] < 0.08 else maxi(2, int(q["t"] * fps)), screen(q["at"].x, q["at"].y), q["size"], 0.0, q["flip"])
	for q in grounds:
		_draw_ground(q)
	for q in pools:
		var n: int = _pics["pool"]["at"].size() / 2
		_pic("pool", clampi(int(q["k"] * n), 0, n - 1), screen(q["at"].x, q["at"].y), q["r"] * 45.0 / 62.0, 0.0, false)
	for q in cracked:
		_draw_crack(q)
	for q in shots:
		if not q["tail"]:
			var g: Vector2 = q["at"] + Vector2(0.0, q["up"])
			_flat(PackedVector2Array([g - q["u"] * 13.0, g + Vector2(0.0, 2.0), g + q["u"] * 5.0, g - Vector2(0.0, 2.0)]), 0, Materials.row("shade"))
	for q in orbs:
		var g: Vector2 = q["p"] + Vector2(0.0, 29.0)
		_flat(PackedVector2Array([g - Vector2(13.0, 0.0), g + Vector2(0.0, 5.0), g + Vector2(13.0, 0.0), g - Vector2(0.0, 5.0)]), 0, Materials.row("shade"))
	for q in lying:
		_draw_lying(q)
	for q in slabbed:
		if q["down"] >= 0.0:
			_draw_slab(q)
	_floor_more()
	var before := []
	for q in stood:
		var p := screen(q["at"].x, q["at"].y)
		if not q["before"]:
			_pic(q["pic"], q["f"], p, q["k"], 0.0, false)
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
	for q in stood:
		var p := screen(q["at"].x, q["at"].y)
		if q["before"]:
			_pic(q["pic"], q["f"], p, q["k"], 0.0, false)
	var many := bodies.size()
	for i in many:
		_draw_body(bodies[i], many)
	for q in onces:
		if q["t"] >= 0.0 and q["layer"] > 0:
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
	for q in waves:
		_draw_wave(q)
	for q in rays:
		_draw_ray(q)
	for q in orbs:
		_draw_orb(q)
	for q in shots:
		_draw_shot(q)
	for q in drops:
		var v: Vector2 = q["v"]
		if v.length() > 60.0:
			_splinter(q["p"] - v.normalized() * 3.0, v.normalized(), clampf(v.length() * 0.045, 6.0, 17.0), 1.5, 4)
		_pic("drop" + str(q["k"]), 0, q["p"], 1.0, 0.0, false)
	var K: Dictionary = T["spark"]
	_air_more()
	for q in embers:
		var k: float = q["t"] / q["dur"]
		var v: Vector2 = q["v"]
		_splinter(q["p"], v.normalized(), clampf(v.length() * float(K["long"]), K["least"], K["most"]) * (1.0 - 0.5 * k) * q["s"], q["broad"] * (0.5 + 0.5 * q["s"]), K["tones"][0 if k < 0.2 else (1 if k < 0.45 else (2 if k < 0.7 else 3))] if K["tones"].size() == 4 else K["tones"][mini(int(k * 5.0), 4)])
	_end(2)


## (what a kind of its own lays beside all these, on the floor and in the air: page_light.gd)
func _floor_more() -> void:
	pass


func _air_more() -> void:
	pass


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
	for name in ["onces", "stands", "embers", "slabbed", "cracked", "glows", "pools", "melts", "licks", "leaps", "bodies", "drops", "grounds", "shots", "waves", "rays", "orbs", "lying"]:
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
