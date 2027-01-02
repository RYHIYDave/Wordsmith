## A SCARAB SWARM: thirty-seven beetles, each its own place, way and height (their one sheet: tools/tomb_bugs.ts). It runs as spilled ink runs,
## parted by what stands in its way and closed again behind it; before him it heaps itself up (its warning), the whole crest goes over at once
## (its blow), and it is up him: thick on his shins, thinner to his chest, one or two on his helmet; struck, a third of it is flung off and lies
## on its back, and some of those get over and run again; its end: into the cracks of the floor.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const TILE := 39.191835884530846
const N := 37
## Where on him the ten hold on: how high (dots), how far to a side (-1 to 1): six at his shins, then one and one and one.
const HOLDS := [[46.0, 0.9], [35.0, -1.0], [27.0, 0.5], [18.0, -0.5], [3.0, -1.0], [5.0, 0.8], [8.0, -0.3], [11.0, 0.95], [2.0, 0.2], [13.0, -0.9]]
enum { RUN, HEAP, CREST, ON, FLY, BACK, FLEE, GONE }
## (its warning, seconds; the crest's flight)
const WARN := 0.62
const LEAP := 2.0 / 30.0
var B: Array = []
## Where it is going, and how fast (tiles a second); what stands in its way: [middle, half its width].
var lead := Vector2.ZERO
var way := Vector2(1, 0)
var speed := 2.7
var walls: Array = []
## Who it is on: his place each frame, and how far off the floor he is.
var prey := Vector2.INF
## Whether a beetle may be at a place (none: anywhere); those of it that are still under the floor have `late`, seconds till they are up.
var free := Callable()
var state := RUN
var t := 0.0
var _tex: Texture2D
var _J: Dictionary
var _rng := RandomNumberGenerator.new()


func _init(on: Node2D, dir: String, p: Vector2, going: Vector2, seed_ := 7, many := N) -> void:
	_rng.seed = seed_
	_J = JSON.parse_string(FileAccess.get_file_as_string(dir + "/scarab.json"))
	var path := dir + "/scarab.png"
	_tex = load(path) if ResourceLoader.exists(path) else ImageTexture.create_from_image(Image.load_from_file(ProjectSettings.globalize_path(path)))
	lead = p
	way = going.normalized()
	var slots := _spill().slice(0, many)
	for i in slots.size():
		var s := Sprite2D.new()
		s.texture = _tex
		s.centered = false
		s.region_enabled = true
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		on.add_child(s)
		var o: Vector2 = slots[i]
		B.append({"s": s, "slot": o, "p": p + _turn(o), "v": Vector2.ZERO, "z": 0.0, "vz": 0.0, "m": RUN, "t": 0.0, "coat": [0, 0, 1, 0, 2, 0, 1][i % 7], "size": 1 if _rng.randf() < 0.3 else 0, "leg": _rng.randf() * 4.0, "a": 0.0, "wait": 0.0, "to": Vector2.ZERO, "u": 0.0, "side": 0.0})


## The spill seen from above, in tiles along its way and to its left: tongues in front, gaps, stragglers.
func _spill() -> Array:
	var out: Array = []
	for i in 9000:
		if out.size() == N:
			break
		var f := _rng.randf_range(-62, 46)
		var l := _rng.randf_range(-46, 46)
		var half := 43.0 - maxf(0.0, f) * 0.4 if f > -8 else 43.0 + (f + 8) * 0.72
		if f > 30 + 12 * sin(l * 0.21 + 0.8) + 5 * sin(l * 0.5) or absf(l - sin(f * 0.11) * 6) > half:
			continue
		var p := Vector2(f, l) / TILE
		if out.any(func(q): return q.distance_to(p) < 0.265):
			continue
		out.append(p)
	return out


## (a place along its way and to its left, as the hall has it)
func _turn(o: Vector2) -> Vector2:
	return way * o.x + Vector2(way.y, -way.x) * o.y


## It heaps itself up before him and goes over.
func strike(at: Vector2) -> void:
	prey = at
	way = (at - lead).normalized()
	state = HEAP
	t = 0.0
	var order: Array = range(B.size())
	order.sort_custom(func(a, b): return (B[a]["p"] - lead).dot(way) < (B[b]["p"] - lead).dot(way))
	for n in B.size():
		var b: Dictionary = B[order[n]]
		b["m"] = HEAP
		b["c"] = maxf(0.0, (n / float(maxi(1, B.size() - 1)) - 0.32) / 0.68)
		b["lane"] = ((n % 6) - 2.5) * 9.6 + _rng.randf_range(-2, 2)
		b["from"] = b["p"]


## Where on him this one holds on: many low, few high.
func _hold(b: Dictionary, n: int) -> void:
	var h: Array = HOLDS[mini(n, HOLDS.size() - 1)]
	b["u"] = h[0]
	b["side"] = h[1]
	if h[0] > 14.0:
		b["size"] = 0


## How wide he is at a height (dots, from his middle).
static func _wide(u: float) -> float:
	return 9.0 if u < 16.0 else (10.0 if u < 30.0 else (12.0 if u < 46.0 else 5.0))


## A third of it flung off him, away from `from`.
func fling(from: Vector2) -> void:
	var n := 0
	for b in B:
		if b["m"] == ON or (b["m"] == RUN and Vector2(b["p"]).distance_to(from) < 1.2):
			if n >= 13:
				break
			n += 1
			var a := (Vector2(b["p"]) - from).angle() + _rng.randf_range(-1.0, 1.0) if Vector2(b["p"]).distance_to(from) > 0.05 else _rng.randf() * TAU
			b["m"] = FLY
			b["v"] = Vector2.from_angle(a) * _rng.randf_range(1.8, 4.6)
			b["vz"] = _rng.randf_range(90, 190)
			b["wait"] = _rng.randf_range(0.8, 2.0) if n % 3 else INF


## Those of one part of it (`who`) struck dead: thrown off their feet for good.
func lose(who: int, from: Vector2) -> void:
	for b in B:
		if b.get("who", 0) == who and b["m"] != GONE:
			var o: Vector2 = Vector2(b["p"]) - from
			b["m"] = FLY
			b["v"] = Vector2.from_angle((o.angle() if o.length() > 0.05 else _rng.randf() * TAU) + _rng.randf_range(-0.7, 0.7)) * _rng.randf_range(1.2, 4.0)
			b["vz"] = _rng.randf_range(70, 170)
			b["wait"] = INF


## Off him, all that hold on, and running again.
func off() -> void:
	fling(prey if prey != Vector2.INF else lead)
	for b in B:
		if b["m"] in [ON, CREST, HEAP]:
			b["m"] = RUN
	state = RUN
	prey = Vector2.INF


## Its end: every one of them to a crack of its own.
func scatter() -> void:
	state = FLEE
	for b in B:
		if b["m"] in [BACK, GONE] and b["wait"] == INF:
			continue
		var a := _rng.randf() * TAU
		var q: Vector2 = Vector2(b["p"]) + Vector2.from_angle(a) * _rng.randf_range(0.9, 2.6)
		# (the floor's joints lie along the tiles)
		if _rng.randf() < 0.5:
			q.x = roundf(q.x)
		else:
			q.y = roundf(q.y)
		b["to"] = q
		b["m"] = FLEE
		b["t"] = 0.0
		b["wait"] = _rng.randf_range(0.0, 0.35)


## The middle of the ones that strike, and of all of them (for the force card): [tiles, height].
func points() -> Array:
	var w := Vector2.ZERO
	var wz := 0.0
	var n := 0
	var c := Vector2.ZERO
	var cz := 0.0
	for b in B:
		c += b["p"] / B.size()
		cz += b["z"] / B.size()
		if b.get("c", 0.0) > 0.55:
			w += b["p"]
			wz += b["z"]
			n += 1
	return [w / maxi(1, n), wz / maxi(1, n), c, cz]


func step(dt: float) -> void:
	t += dt
	if state == RUN:
		lead += way * speed * dt
	elif state == HEAP and t >= WARN:
		state = CREST
		t = 0.0
		var n := 0
		for b in B:
			b["from"] = b["p"]
			b["fz"] = b["z"]
			# (ten of them on him, no more: he is seen through them; the rest are about his feet)
			if b["c"] > 0.3 and n < HOLDS.size():
				b["m"] = CREST
				_hold(b, n)
				n += 1
			else:
				b["m"] = RUN
				b["slot"] = Vector2.from_angle(_rng.randf() * TAU) * _rng.randf_range(0.42, 0.95)
	elif state == CREST and t >= LEAP:
		state = ON
	if state in [CREST, ON] and prey != Vector2.INF:
		lead = prey
	for b in B:
		if b.get("late", 0.0) > 0.0:
			b["late"] -= dt
			b["s"].visible = false
			continue
		var was: Vector2 = b["p"]
		_one(b, dt)
		if free.is_valid() and b["m"] in [RUN, FLY, BACK, FLEE] and not free.call(b["p"]):
			b["p"] = was
			b["v"] = -Vector2(b["v"]) * 0.3
	# (every other step will do: they are many)
	_odd = not _odd
	if _odd:
		_apart()
	for b in B:
		if b.get("late", 0.0) <= 0.0:
			_draw(b)


func _one(b: Dictionary, dt: float) -> void:
	var p: Vector2 = b["p"]
	b["t"] += dt
	match int(b["m"]):
		RUN:
			var goal: Vector2 = lead + (Vector2(b["slot"]).rotated(t * 0.5) if state == ON else _turn(b["slot"]))
			var v: Vector2 = (goal - p) * 5.0 + (way * speed if state == RUN else Vector2.ZERO)
			for w in walls:
				var o: Vector2 = p - w[0]
				var r: float = o.length()
				if r < w[1] + 0.95 and v.dot(-o) > 0.0:
					# (round it, on the side it is already on)
					var tan := Vector2(-o.y, o.x) / r
					if tan.dot(v) < 0.0:
						tan = -tan
					v = v.lerp(tan * speed * 1.7, clampf((w[1] + 0.95 - r) / 0.7, 0.0, 1.0))
			b["v"] = Vector2(b["v"]).lerp(v.limit_length(speed * 1.75), minf(1.0, dt * 9.0))
			b["p"] = p + b["v"] * dt
			b["z"] = move_toward(b["z"], 0.0, 160.0 * dt)
			for w in walls:
				var o: Vector2 = b["p"] - w[0]
				if o.length() < w[1] + 0.12:
					b["p"] = w[0] + o.normalized() * (w[1] + 0.12)
		HEAP:
			# (up the back of the wave, over its crest, its lip hanging over him)
			var k := smoothstep(0.0, 1.0, minf(1.0, t / (WARN * 0.72)))
			var back := 6.0 * smoothstep(0.0, 1.0, clampf((t - WARN * 0.6) / (WARN * 0.4), 0.0, 1.0))
			var c: float = b["c"]
			var a := pow(c, 0.8) * 2.35 * k
			var f := -18.0 + c * 6.0 + sin(a) * 28.0 - back * (0.4 + c)
			var goal: Vector2 = prey - way * 1.02 + (way * f + Vector2(way.y, -way.x) * b["lane"] * (1.0 - 0.3 * c * k)) / TILE
			b["p"] = Vector2(b["from"]).lerp(goal, k) + Vector2(sin(t * 31.0 + b["leg"] * 9.0), 0) * 0.012
			b["z"] = (1.0 - cos(a)) * 30.0 + back * c * 0.7
			b["v"] = way * 2.0
		CREST:
			var k := minf(1.0, t / LEAP)
			b["p"] = Vector2(b["from"]).lerp(prey, k)
			b["z"] = lerpf(b["fz"], b["u"], k) + 5.0 * sin(k * PI)
			if k >= 1.0:
				b["m"] = ON
				b["t"] = 0.0
		ON:
			# (it holds, shifts, climbs a little, slips back)
			b["p"] = Vector2(b["p"]).lerp(prey, minf(1.0, dt * 14.0))
			b["z"] = move_toward(b["z"], b["u"] + 3.0 * sin(b["t"] * 3.0 + b["leg"]), 70.0 * dt)
			b["side"] = clampf(b["side"] + sin(b["t"] * 2.1 + b["u"]) * dt * 0.25, -1.0, 1.0)
		FLY:
			b["p"] = p + b["v"] * dt
			b["z"] += b["vz"] * dt
			b["vz"] -= 520.0 * dt
			if b["z"] <= 0.0 and b["vz"] < 0.0:
				b["z"] = 0.0
				b["m"] = BACK
				b["t"] = 0.0
				b["side"] = 0.0
		BACK:
			b["v"] = Vector2(b["v"]) * pow(0.02, dt)
			b["p"] = p + b["v"] * dt * 0.5
			if b["wait"] == INF:
				# (dead: a dry shell, and the draught of the place takes it)
				var late: float = b["t"] - 0.9 - fmod(absf(b["slot"].x * 7.3 + b["slot"].y * 3.1), 1.2)
				if late > 0.0:
					b["p"] = p + Vector2(1.9, 0.7) * (late * late * 1.6 + 0.2) * dt
					b["z"] = absf(sin(late * 11.0)) * 5.0
					b["leg"] += 0.4
					b["s"].modulate.a = clampf(1.3 - late, 0.0, 1.0)
					if late > 1.3:
						b["m"] = GONE
						b["t"] = 1.0
			elif b["t"] > b["wait"]:
				b["m"] = RUN if state != FLEE else FLEE
				if state == FLEE:
					b["to"] = Vector2(roundf(p.x), p.y + 0.8)
		FLEE:
			if b["t"] < b["wait"]:
				b["z"] = move_toward(b["z"], 0.0, 200.0 * dt)
				return
			b["z"] = move_toward(b["z"], 0.0, 200.0 * dt)
			var d: Vector2 = Vector2(b["to"]) - p
			b["v"] = d.normalized() * 4.6
			b["p"] = p + (b["v"] * dt).limit_length(d.length())
			if d.length() < 0.05:
				b["m"] = GONE
				b["t"] = 0.0


var _odd := false
## None stands in another.
func _apart() -> void:
	for i in B.size():
		var a: Dictionary = B[i]
		if a["m"] != RUN and a["m"] != BACK:
			continue
		for j in range(i + 1, B.size()):
			var b: Dictionary = B[j]
			if b["m"] != RUN and b["m"] != BACK:
				continue
			var d: Vector2 = Vector2(a["p"]) - Vector2(b["p"])
			var l := d.length()
			if l < 0.25 and l > 0.001:
				var push := d / l * (0.25 - l) * 0.5
				a["p"] += push * (1.0 if a["m"] == RUN else 0.2)
				b["p"] -= push * (1.0 if b["m"] == RUN else 0.2)


func _draw(b: Dictionary) -> void:
	var s: Sprite2D = b["s"]
	var m: int = b["m"]
	var v: Vector2 = b["v"]
	var a := atan2(v.x + v.y, v.x - v.y)
	b["leg"] += v.length() * 0.35 + 0.05
	var kind := "run"
	var ways := 16
	var steps := 4
	var up: bool = m == ON or (m == HEAP and b["z"] > 7.0)
	if up:
		kind = "climb"
		ways = 8
		steps = 2
		a = -PI / 2.0 + (sin(b["t"] * 1.7 + b["u"]) * 0.9 if m == ON else 0.0)
	elif m == CREST:
		kind = "fly"
		ways = 8
		steps = 2
	elif m == FLY:
		kind = "back" if int(b["t"] * 18.0) % 2 else "run"
		ways = 4 if kind == "back" else 16
		steps = 3 if kind == "back" else 4
	elif m == BACK:
		kind = "back"
		ways = 4
		steps = 3
		if b["wait"] == INF and b["t"] > 1.6:
			b["leg"] = 1.0
		else:
			b["leg"] += 0.35
	var w := posmod(roundi(a / TAU * ways), ways)
	var i: int = ((int(b["size"]) * int(_J["coats"]) + int(b["coat"])) * ways + w) * steps + int(b["leg"]) % steps
	var q: Array = _J["at"][kind][i]
	var p: Vector2 = b["p"]
	var on := Iso.to_screen(p.x, p.y)
	var deep := (p.x + p.y) * Iso.HH
	if m == ON:
		on.x += b["side"] * _wide(b["z"])
		deep += 1.0 + b["z"] * 0.01
	var h := float(q[3])
	if m == GONE:
		# (down into the crack, from its feet up)
		h = maxf(0.0, h * (1.0 - b["t"] / 0.16))
	s.visible = h >= 1.0
	s.region_rect = Rect2(q[0], q[1], q[2], floorf(h))
	s.position = Vector2(0, deep)
	s.offset = on.round() + Vector2(q[4], float(q[5]) + (float(q[3]) - floorf(h)) - roundf(b["z"]) + (9.0 if m == ON else 0.0)) - s.position


func free_all() -> void:
	for b in B:
		b["s"].queue_free()
