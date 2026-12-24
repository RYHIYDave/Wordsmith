## WHAT GOES WITH THE GIANT AMALGAMATION (floor 4, AMALGAM_GIANT: amalgam.gd), beside its own picture:
##   THE LIGHT OF ITS MOUTH, the light of the hall: warm pools with hard torn edges on the floor before it, and a hole in the dark, that go where
##     its mouth is painted, wide as it opens and low between blows (`maw`, from the bake).
##   ITS BONES: what it throws in the bone rain it rips out of itself, and those same skulls come down (`_rain`: the rule's own marks and moments,
##     perils.gd am_drop); what leaps up as it slams, falls and rolls (`slams`); what it drags in as it devours; what flies out as a beast bursts
##     from it and is hauled back.
##   THE FLOOR ARMS, ITS OWN HANDS (perils.gd am_arm, the rule's own): driven in like stakes the floor heaves in a line from them to him (`drives`),
##     and they come up under him; wrenched out again one after the other, stones fly (`wrenches`).
##   THE FLOOR BROKEN by its slam; the gold ring of whoever is aimed at, UNDER it; its shadow.
##   THE PICTURE DRAWN BACK as its fight begins, so that its crown is whole in it (as the giant Rat King's, act2/ratking_rats.gd).
##   HE IS NEVER LOST: behind it, or under its arms, it goes thin round him (amalgam_ink.gd BODY); a warning on the floor that lies under its body
##     is drawn again over it (`Over`).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/amalgam_ink.gd")
const Small := preload("res://scripts/amalgam_small.gd")
const Crumbs := preload("res://scripts/amalgam_crumbs.gd")
const Touch := preload("res://scripts/touch.gd")

const VIEW := {"zoom": 0.84, "least": 0.72, "ease": 2.0, "glide": 3.2, "near": 15.0}
## (how high it comes standing and in the crown; what the screen's name and bar take of its top, the buttons of its foot; the furthest the picture leans)
const HIGH := 200.0
const CROWN := 326.0
const GATHERED := 276.0
const TOP := 62.0
const FOOT := 128.0
const LEAN := 230.0
const RING := 1.9
## (how hard it lands: the hold, the kick, how far whoever it strikes is thrown, tiles)
const LANDS := {"hold": 0.1, "kick": 7.0, "throw": 0.9}
const TRAIL := [0.4, 0.22]
const KINDS := 6

var m
var art
var look
var hero
var zoom := 1.0
var lean := 0.0
var fighting := false:
	set(on):
		if on != fighting:
			fighting = on
			_softer(on)
var _bits: Array = []
var _spare: Array = []
var _thin := 0.0
var _ghosts: Array = []
var _past: Array = []
var _over: Node2D
var _marks: Node2D
var _lines: Array = []
var _cracks: Array = []
## (its mouth now: open, hot, gone over to smoothly; where, on the screen)
var _open := 0.0
var _hot := 0.0
var _maw := Vector2.ZERO
var _clock := 0.0
var _top := 90.0
var _steps := -1


func _ready() -> void:
	# (after the hero's own step, which sets his camera)
	process_priority = 100
	z_index = 0
	set_meta("amalgam", true)
	_marks = Marks.new()
	_marks.g = self
	_marks.material = Ink.paint()
	look.flat_layer.add_child(_marks)
	_over = Over.new()
	_over.material = Ink.paint()
	_over.g = self
	_over.z_index = 1
	look.stands.get_parent().add_child(_over)


# --- its bones, one by one ---

func _bit(move: Callable, dur: float, kind := -1, group := "bone") -> Dictionary:
	var s: Sprite2D
	if _spare.is_empty():
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.material = Ink.paint()
		look.stands.add_child(s)
	else:
		s = _spare.pop_back()
	s.texture = Small.sheet("few") if group in ["grasp", "skull"] else art._sheet(Ink.SHARED)
	s.visible = false
	s.modulate = Color.WHITE
	var b := {"s": s, "group": group, "kind": randi() % KINDS if kind < 0 else kind, "move": move, "t": 0.0, "dur": dur}
	_bits.append(b)
	return b


## Where one is now: `at` tiles, `up` dots over the floor, `turn` eighths round, `a` how much of it is seen.
func _put(b: Dictionary, dt: float) -> bool:
	b["t"] += dt
	var s: Sprite2D = b["s"]
	if float(b["t"]) >= float(b["dur"]):
		return false
	var p: Dictionary = b["move"].call(float(b["t"]))
	if p.is_empty():
		s.visible = false
		return true
	var at: Vector2 = p["at"]
	var key: String
	match b["group"]:
		"heave":
			key = "heave%d:%d" % [int(b["kind"]) % 3, int(p["i"])]
		"arms":
			key = "arms%d:%d" % [b["kind"], int(p["i"])]
		"grasp":
			key = ""
		_:
			key = "bone%d:%d" % [b["kind"], posmod(int(p.get("turn", 0.0)), 8)] if b["group"] != "skull" else ""
	var q: Array = Small.data["few"][p["key"]] if b["group"] == "skull" else Small.data["few"]["grasp%d:%d" % [b["kind"], int(p["i"])]] if b["group"] == "grasp" else Ink._data["shared"][key]
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.offset = -Vector2(q[4], q[5] + float(p.get("up", 0.0)))
	s.position = Iso.to_screen(at.x, at.y)
	var a: float = p.get("a", 1.0)
	# (HE IS NEVER LOST: whatever of it stands before him goes thin; what stands where he does, behind him)
	var d: Vector2 = s.position - hero.position
	if d.y > -3.0 and d.y < 8.0 and b["group"] in ["arms", "grasp"] and absf(d.x) < 40.0:
		s.position.y = hero.position.y - 3.0
		s.offset.y += d.y + 3.0
	elif d.y >= -3.0 and Rect2(s.offset, s.region_rect.size).has_point(-d - Vector2(0, 24)):
		a *= 0.4
	s.modulate.a = a
	s.visible = true
	return true


func _drop(b: Dictionary) -> void:
	b["s"].visible = false
	_spare.append(b["s"])


func clear() -> void:
	for b in _bits:
		_drop(b)
	_bits.clear()


## BONES LEAP UP where it comes down, fall, and some roll; then what is left of them slides home into it. `at` tiles, `n` of them, between `near`
## and `far` tiles off, `high` dots; `home`: they go back; `stone`: broken paving, not bones.
func leap(at: Vector2, n: int, near: float, far: float, high: float, home := true, stone := false) -> void:
	for i in n:
		var a := TAU * (i + randf()) / n
		var way := Vector2.from_angle(a)
		var r0 := near * randf_range(0.5, 1.0)
		var r1 := r0 + (far - r0) * randf_range(0.3, 1.0)
		var h0 := high * randf_range(0.35, 1.0)
		var air := 0.42 + 0.34 * h0 / high
		var rolls := randf_range(0.2, 0.9) if randf() < 0.4 else 0.0
		var spin := randf_range(9.0, 20.0) * (1.0 if randf() < 0.5 else -1.0)
		var rest := randf_range(0.12, 0.3)
		var t0 := randf() * 8.0
		_bit(func(t: float) -> Dictionary:
			if t < air:
				var k := t / air
				return {"at": at + way * lerpf(r0, r1, k), "up": 4.0 + 4.0 * h0 * k * (1.0 - k), "turn": t0 + spin * t}
			var k2 := minf(1.0, (t - air) / 0.3)
			var on := at + way * (r1 + rolls * (1.0 - (1.0 - k2) * (1.0 - k2)))
			var hop := 14.0 * maxf(0.0, sin(PI * k2)) * (1.0 - k2) if rolls == 0.0 else 0.0
			var turn := t0 + spin * (air + (t - air) * (0.8 if rolls > 0.0 and k2 < 1.0 else 0.0))
			if t < air + 0.3 + rest or not home or not is_instance_valid(m):
				return {"at": on, "up": 3.0 + hop, "turn": turn, "a": 1.0 if home or t < air + 0.5 else 0.6}
			var k3 := clampf((t - air - 0.3 - rest) / 0.4, 0.0, 1.0)
			return {"at": on.lerp(m.world + (on - m.world).limit_length(1.0), k3 * k3), "up": 3.0, "turn": turn + 6.0 * k3, "a": 1.0 if k3 < 0.8 else 0.6}, air + 0.7 + rest, 6 + randi() % 2 if stone else -1)


## IT RIPS ITS OWN BONES OUT AND FLINGS THEM UP, out of the picture: they come down as the rain.
func rips(n := 4, high := 60.0) -> void:
	for i in n:
		var a := randf() * TAU
		var way := Vector2.from_angle(a)
		var from: Vector2 = m.world + way * 0.5
		var dur := randf_range(0.45, 0.7)
		var z0 := randf_range(90.0, 150.0)
		var t0 := randf() * 8.0
		_bit(func(t: float) -> Dictionary:
			var k := t / dur
			return {"at": from + way * 1.5 * k, "up": maxf(3.0, z0 + high * 4.0 * k * (1.0 - k) - z0 * k * k), "turn": t0 + 14.0 * t}, dur)


func flings(n := 34) -> void:
	for i in n:
		var a := TAU * (i + randf()) / n
		var way := Vector2.from_angle(a) * randf_range(0.6, 2.6)
		var from: Vector2 = m.world + way.normalized() * 0.4
		var z0 := randf_range(130.0, 230.0)
		var v := randf_range(780.0, 1150.0)
		var t0 := randf() * 8.0
		var late := randf() * 0.12
		_bit(func(t: float) -> Dictionary:
			if t < late:
				return {}
			var q := t - late
			return {"at": from + way * q * 1.6, "up": z0 + v * q, "turn": t0 + 17.0 * q}, 0.75, 0 if i % 3 == 0 else -1)


## WHAT IT DRAGS IN as it devours: bones sliding over the floor down its cone, faster toward the mouth. `s` seconds of it.
func drags(near: float, far: float, half: float) -> void:
	var f: Vector2 = m.face.normalized()
	var l := Vector2(f.y, -f.x)
	var d0 := randf_range(lerpf(near, far, 0.45), far)
	var side := randf_range(-1.0, 1.0) * half * d0 / far
	var dur := 0.3 + 0.16 * d0
	var t0 := randf() * 8.0
	var at0: Vector2 = m.world + f * d0 + l * side
	var at1: Vector2 = m.world + f * near + l * side * 0.3
	_bit(func(t: float) -> Dictionary:
		var k := t / dur
		return {"at": at0.lerp(at1, k * k), "up": 3.0 + 22.0 * maxf(0.0, k - 0.75) * 4.0, "turn": t0 + 10.0 * t * k}, dur)


## SOMETHING KICKS IT FROM WITHIN: heard, felt, a few bones knocked loose there.
func kicked(hard: float) -> void:
	hero.kick(1.2 + 1.8 * hard)
	if hard > 0.9:
		m.mgr.sfx.play("amg_kick", -11.0)
	leap(_hole(), int(3 + 4 * hard), 0.3, 1.2, 34.0)


## (where the breast on its right flank breaks open: src/art/amalgam_giant.ts `door`, tiles; and how high)
const HOLE := [-0.7, -0.45, 62.0]


func _hole() -> Vector2:
	var f: Vector2 = m.face.normalized()
	return m.world + f * float(HOLE[0]) + Vector2(f.y, -f.x) * float(HOLE[1])


## A BEAST IS OUT OF IT, and what stood in its way flies out of the hole and is hauled back.
func holed(way: Vector2) -> void:
	lands()
	for i in 22:
		var w := way.rotated(randf_range(-0.7, 0.7))
		var out := randf_range(0.7, 3.0)
		var h0 := randf_range(20.0, 90.0)
		var spin := randf_range(8.0, 16.0)
		var t0 := randf() * 8.0
		var from: Vector2 = _hole()
		_bit(func(t: float) -> Dictionary:
			if t < 0.45:
				var k := t / 0.45
				return {"at": from + w * out * (1.0 - (1.0 - k) * (1.0 - k)), "up": maxf(3.0, float(HOLE[2]) * (1.0 - k * k) + h0 * 4.0 * k * (1.0 - k)), "turn": t0 + spin * t}
			if t < 0.62:
				return {"at": from + w * out, "up": 3.0, "turn": t0 + spin * 0.45}
			var k3 := (t - 0.62) / 0.5
			var home: Vector2 = m.world if is_instance_valid(m) else from
			return {"at": (from + w * out).lerp(home, k3 * k3 * 0.85), "up": 3.0 + 26.0 * k3 * k3, "turn": t0 + spin * (0.45 + (t - 0.62))}, 1.1)


## A SLAM: the floor broken, the bones up, the game's answer.
func slams(at: Vector2, bones := 38) -> void:
	lands()
	leap(at, bones, 1.1, 4.4, 120.0)
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.material = Ink.paint()
	# (four slabs of the floor stood up before it, its fire under them, then cold: src/art/amalgam_small.ts slamSlabs)
	var e8: int = Ink.eighth(m.face.x, m.face.y)
	Small.on(s, "few", "slam:%d" % e8)
	s.position = Iso.to_screen(m.world.x, m.world.y)
	look.flat_layer.add_child(s)
	look.flat_layer.move_child(s, get_index())
	_cracks.append({"s": s, "t": 0.0, "e": e8, "cold": false})


## ITS FOUR GREAT ARMS DRIVEN IN: the floor broken round them, its stones up;
func drives(at: Vector2) -> void:
	slams(at, 9)
	leap(at, 20, 0.9, 2.6, 90.0, false, true)


## and the floor heaving in a line from there to where they will come up, as they run on under it.
func runs_to(to: Vector2) -> void:
	var way: Vector2 = (to - m.world).normalized()
	var d0 := 2.3
	var d1: float = m.world.distance_to(to) - 0.5
	var d := d0
	while d < d1:
		var on: Vector2 = m.world + way * d + way.orthogonal() * randf_range(-0.16, 0.16)
		var t0 := 0.5 * (d - d0) / maxf(0.6, d1 - d0)
		_bit(func(t: float) -> Dictionary:
			var q := t - t0
			if q < 0.0:
				return {}
			return {"at": on, "i": 0 if q < 0.05 else (1 if q < 0.18 else (2 if q < 0.34 else (3 if q < 0.6 else 4))), "a": 1.0 if q < 1.1 else 0.55}, t0 + 1.4, randi() % 3, "heave")
		d += 0.5


## AND ONE WRENCHED OUT AGAIN, `f` tiles ahead of it, `l` to its left: stones fly.
func wrenches(f: float, l: float, n := 11) -> void:
	var w: Vector2 = m.face.normalized()
	var at: Vector2 = m.world + w * f + Vector2(w.y, -w.x) * l
	leap(at, n, 0.3, 1.7, 84.0, false, true)
	hero.kick(1.6)


func lands() -> void:
	m.mgr.fx.hold_for(float(LANDS["hold"]))
	hero.kick(float(LANDS["kick"]))


# --- the rule's own skulls and arms, drawn as its own (perils.gd leaves them to it: `n.own`) ---

var _mine := {}


func _perils() -> void:
	for p in m.mgr.perils.list:
		if p.get("kind") == "am_drop" and (p["n"] as Dictionary).has("own") and not p.has("bone"):
			p["bone"] = true
			_skull(p)
		elif p.get("kind") == "am_arm" and (p["n"] as Dictionary).has("own") and not p.has("bone"):
			p["bone"] = true
			_arms(p)
		elif p.get("kind") == "am_grasp" and not p.has("bone"):
			p["bone"] = true
			for q in p["spots"]:
				_grasps(p, q)
		elif p.get("kind") == "am_lines" and p.has("own") and not p.has("laid"):
			p["laid"] = true
			_lines.append({"p": p, "after": 0.0, "seed": randi() % 1000, "at": m.world, "face": m.face})
		if p.get("kind") == "am_drop" and p.has("bone") and not p.has("burst") and float(p["t"]) >= 0.0:
			# (it bursts where it lands: its splinters)
			p["burst"] = true
			var c := Crumbs.new()
			c.at = Vector2(p["x"], p["y"])
			c.many = 4
			c.lie = 0.5
			look.stands.add_child(c)


## THE FLOOR CRACKS OPEN ALONG A LINE, from `a` to `b` on the screen: a torn rift `w` dots to each side, its far lip lit, its own fire in the bottom of it
## (`hot` 0 to 1), `al` how much of it is seen.
func _crack(a: Vector2, b: Vector2, w: float, hot: float, seed_: int, al: float) -> void:
	var n := clampi(int(a.distance_to(b) / 24.0), 2, 12)
	var across := (b - a).orthogonal().normalized() * Vector2(1.0, 0.7)
	var mid := PackedVector2Array()
	var wide := PackedFloat32Array()
	for i in n + 1:
		var h: float = absf(fposmod(sin(float(i * 47 + seed_ * 13)) * 43.71, 1.0))
		var h2: float = absf(fposmod(sin(float(i * 29 + seed_ * 7) + 1.3) * 91.17, 1.0))
		mid.append(a.lerp(b, float(i) / n) + across * ((h - 0.5) * 15.0 if i > 0 and i < n else 0.0))
		wide.append(w * (0.65 + 0.6 * h2) * (1.0 - 0.7 * pow(float(i) / n, 3.0)))
	var layers := [[Color("#ac806c"), 1.15, 2.0], [Color("#130d2e"), 1.1, 0.0]]
	if hot > 0.05:
		layers.append([Color("#b82c3c").lerp(Color("#ff7a3c"), hot), 0.74, 0.0])
		if hot > 0.35:
			layers.append([Color("#ff7a3c").lerp(Color("#ffcc90"), hot), 0.36, 0.0])
	for l in layers:
		var c: Color = l[0]
		c.a = al
		for i in n:
			var o0 := across * wide[i] * float(l[1])
			var o1 := across * wide[i + 1] * float(l[1])
			var d := Vector2(0, l[2])
			var q := PackedVector2Array([mid[i] + o0 + d, mid[i + 1] + o1 + d, mid[i + 1] - o1 + d, mid[i] - o0 + d])
			for k in 4:
				q[k] = (q[k] / 2.0).round() * 2.0
			draw_primitive(q, PackedColorArray([c, c, c, c]), PackedVector2Array())


## WHERE ITS FAN'S ARMS WILL COME DOWN, AND THE EDGE OF WHAT ITS MOUTH WILL RAKE IN (perils.gd am_lines, the rule's own places and times): the floor cracks
## open there, out from under it, hotter till the blow; then it cools and closes. Plain rifts, no forks at their ends (cold, they looked like claws).
func _line(e: Dictionary) -> void:
	var p: Dictionary = e["p"]
	var grow: float = p["grow"]
	var t: float = p["t"]
	var k := clampf(t / (grow if grow > 0.0 else float(p["dur"])), 0.0, 1.0)
	var on := clampf(t / float(p["dur"]), 0.0, 1.0)
	var cold := clampf(float(e["after"]) / 0.25, 0.0, 1.0)
	var al := 1.0 - clampf((float(e["after"]) - 0.35) / 0.45, 0.0, 1.0)
	var hot := (0.35 + 0.65 * on) * (1.0 - cold)
	var w := 3.6 + 5.4 * on
	var f: Vector2 = e["face"]
	var at: Vector2 = e["at"]
	var l := Vector2(f.y, -f.x) * float(p["hand"])
	var n := int(e["seed"])
	if not p["claws"]:
		# (HIS DEVOUR: the floor raked up in furrows from the far end of his reach in to his mouth, the two outmost along its edges, deepest at the last)
		var S: Array = p["segs"]
		var a0: Vector2 = S[0][0]
		var a1: Vector2 = S[1][0]
		var tip: Vector2 = S[2][0]
		for j in 5:
			var side := 1.0 - 0.5 * j
			var far := Vector2(lerpf(tip.x, a1.x, absf(side)), a1.y * side)
			var near := Vector2(a0.x, a0.y * side)
			near = far.lerp(near, clampf(on * 1.7 + 0.25, 0.0, 1.0))
			_on_floor(at + f * near.x + l * near.y, at + f * far.x + l * far.y, w * (1.25 if j == 0 or j == 4 else 0.8), hot, n + j, al)
		return
	for s in p["segs"]:
		n += 1
		var a: Vector2 = s[0]
		var b: Vector2 = a.lerp(s[1], k) if grow > 0.0 else s[1]
		var wa: Vector2 = at + f * a.x + l * a.y
		var wb: Vector2 = at + f * b.x + l * b.y
		_on_floor(wa, wb, w, hot, n, al)


## (a crack from `a` to `b`, tiles, as far as there is floor to crack: whether it got there)
func _on_floor(a: Vector2, b: Vector2, w: float, hot: float, seed_: int, al: float) -> bool:
	var map = m.mgr.map
	var steps := maxi(1, ceili(a.distance_to(b) / 0.25))
	var from := -1
	var to := -1
	for i in steps + 1:
		var q := a.lerp(b, float(i) / steps)
		if map.walkable(floori(q.x), floori(q.y)):
			if from < 0:
				from = i
			to = i
		elif from >= 0:
			break
	if from >= 0 and to > from:
		var p := a.lerp(b, float(from) / steps)
		var q := a.lerp(b, float(to) / steps)
		_crack(Iso.to_screen(p.x, p.y), Iso.to_screen(q.x, q.y), w, hot, seed_, al)
	return to == steps


func _skull(p: Dictionary) -> void:
	var n: Dictionary = p["n"]
	var wait: float = -float(p["t"]) - float(n["fly"])
	var to := Vector2(p["x"], p["y"])
	var from: Vector2 = m.world.lerp(to, 0.7)
	var fly: float = n["fly"]
	var t0 := randf() * 8.0
	_bit(func(t: float) -> Dictionary:
		var k := (t - wait) / fly
		if k < 0.25:
			return {}
		var q := (k - 0.25) / 0.75
		return {"at": from.lerp(to, 0.4 + 0.6 * q), "up": 640.0 * (1.0 - q) * (1.0 + 0.4 * q), "turn": t0 + 12.0 * t}, wait + fly, 0)


## (ONE ARM OF THE RING THAT CLOSES, at `q`, leaning in over the middle of it as it shuts: amalgam_small.gd `grasp`)
func _grasps(p: Dictionary, q: Vector2) -> void:
	var warn: float = p["n"]["warn"]
	var ats: Array = Small.data["grasp"]
	var e := Ink.eighth(float(p["x"]) - q.x, float(p["y"]) - q.y)
	_bit(func(t: float) -> Dictionary:
		if t < warn:
			return {}
		var i := 0
		for j in ats.size():
			if float(ats[j]) <= t - warn + 0.001:
				i = j
		return {"at": q, "i": i}, warn + float(p["n"]["time"]), e, "grasp")


## (ITS OWN HANDS, up from under where it drove them in; its left, its right)
func _arms(p: Dictionary) -> void:
	var at := Vector2(p["x"], p["y"])
	var hit: float = p["hit"]
	var up: Array = Ink._data["arms"]
	var last: float = float(p["n"]["time"]) - 0.06
	_bit(func(t: float) -> Dictionary:
		if t < hit:
			return {}
		var i := 0
		for j in up.size():
			if float(up[j]) <= t - hit + 0.001:
				i = j
		return {"at": at, "i": i}, hit + last, randi() % 2, "arms")


# --- the floor under it ---

func _aimed() -> bool:
	var T = m.mgr.main._touch if m.mgr.main.get("_touch") != null else null
	return T != null and T.get("lock") == m and T.mode != "tap" and m.get("cine") == null


static var _dark: GradientTexture2D


func _shade_under() -> void:
	if _dark == null:
		_dark = GradientTexture2D.new()
		_dark.fill = GradientTexture2D.FILL_RADIAL
		_dark.fill_from = Vector2(0.5, 0.5)
		_dark.fill_to = Vector2(1.0, 0.5)
		_dark.width = 64
		_dark.height = 32
		_dark.gradient = Gradient.new()
		_dark.gradient.offsets = PackedFloat32Array([0.0, 0.5, 1.0])
		_dark.gradient.colors = PackedColorArray([Color(0.03, 0.02, 0.07, 0.72), Color(0.03, 0.02, 0.07, 0.55), Color(0.03, 0.02, 0.07, 0.0)])
	var at: Vector2 = Iso.to_screen(m.world.x, m.world.y)
	var k: float = 1.0 if not m.dead else clampf(1.9 - m._anim_t, 0.0, 1.0)
	# (no broader than it is yet, as it heaps itself up)
	k *= clampf(m._sprite.texture.get_size().x / 230.0, 0.2, 1.0)
	if k > 0.0:
		# (in a hall lit anew it throws its own shadow too: solid_place.gd)
		draw_texture_rect(_dark, Rect2(at - Vector2(122, 60) * k, Vector2(244, 120) * k), false, Color(1, 1, 1, 0.55 if m.mgr.main.get("prison_anew") != null else 1.0))


## A torn pool round `c`, `r` across, its edge going in and out and never the same twice a tenth of a second.
func _pool(c: Vector2, r: float, seed_: int) -> PackedVector2Array:
	var pts := PackedVector2Array()
	var beat := floori(_clock * 9.0)
	for i in 26:
		var a := TAU * i / 26.0
		var h: float = absf(fposmod(sin(float(i * 37 + seed_ * 91) + 0.35 * sin(float(beat * 13 + i * 5))) * 43.7, 1.0))
		var rr := r * (0.86 + 0.2 * h)
		pts.append(((c + Vector2(cos(a) * rr, sin(a) * rr * 0.5)) / 2.0).round() * 2.0)
	return pts


func _draw() -> void:
	if not is_instance_valid(m) or not m.visible or m.get_meta("cine_unseen", false) or not m._sprite.visible or m._sprite.texture == null or not m.art.has_method("pic"):
		return
	_shade_under()
	for e in _lines:
		_line(e)
	if _hot > 0.02:
		# (three flat steps of warm light, each its own torn edge: the nearer the mouth the hotter)
		var c: Vector2 = _maw + Vector2(0, 6)
		var r := 62.0 + 92.0 * _open
		for s in [[1.0, Color("#a8482c"), 0.1], [0.7, Color("#e07a3c"), 0.12], [0.4, Color("#ffc878"), 0.17]]:
			var col: Color = s[1]
			col.a = float(s[2]) * minf(1.4, _hot)
			draw_colored_polygon(_pool(c, r * float(s[0]), int(float(s[0]) * 10.0)), col)
	if float(_ember[1]) > 0.02:
		var c0: Vector2 = Iso.to_screen(_ember[0].x, _ember[0].y) + Vector2(0, -2)
		for s in [[1.0, Color("#a8482c"), 0.2], [0.66, Color("#e07a3c"), 0.24], [0.36, Color("#ffc878"), 0.3]]:
			var col: Color = s[1]
			col.a = float(s[2]) * float(_ember[1])
			draw_colored_polygon(_pool(c0, 40.0 * float(s[0]) * (0.6 + 0.4 * float(_ember[1])), int(float(s[0]) * 10.0) + 3), col)
	if m.dead or not _aimed():
		return
	# (touch.gd _lock_ring, line for line, but under it)
	var c := Iso.to_screen(m.world.x, m.world.y)
	var n := roundi(RING * 16.0) * 4
	var quarter := n / 4
	var lit := roundi(quarter * 0.62)
	var turn := floori(Time.get_ticks_msec() / 100.0)
	for i in n:
		var k := posmod(i - turn, quarter)
		if k >= lit:
			continue
		var a := float(i) / n * TAU
		for w in [[0.09, 0], [0.0, 1 if k == 0 or k == lit - 1 else 2], [-0.06, 2 if k == 0 or k == lit - 1 else 3]]:
			var rr: float = RING + float(w[0])
			draw_rect(Rect2((c / 2.0 + Vector2(roundf((cos(a) - sin(a)) * 16.0 * rr), roundf((cos(a) + sin(a)) * 8.0 * rr))).floor() * 2.0, Vector2(2, 2)), Touch.RING[int(w[1])])


## THE SEVEN SKULLS OF HIS BROW, last of all (painted till BROW_GOES of src/art/amalgam_giant.ts, 1.4 s into his fall): tossed as he gives way under them, they come
## down one after another, knock on the heap and roll off it; the last to the hero's boot, as the first of him came, and there his fire goes out.
const SKULLS := {"go": 1.4, "first": 1.95, "each": 0.21, "heap": 30.0, "roll": 1.44, "lie": 27.0, "r": 10.2}
var _down := false
var _tells: Array = []
## (the last of his fire, in the skull at the hero's boot: where, and how much is left)
var _ember := [Vector2.ZERO, 0.0]

## The furthest open floor on the way from `a` to `b`.
func _open_floor(a: Vector2, b: Vector2) -> Vector2:
	for k in 12:
		var p := b.lerp(a, k / 12.0)
		if m.mgr.map.walkable(floori(p.x), floori(p.y)):
			return p
	return a


func skulls_down() -> void:
	_down = true
	var f := Vector2.from_angle(roundf(m.face.angle() / (PI / 4.0)) * PI / 4.0)
	var l := Vector2(f.y, -f.x)
	var mid: Vector2 = m.world + f * 0.4
	var to: Vector2 = hero.world - mid
	var brow: Array = Small.data["brow"]
	var t_in: float = m._anim_t
	_tells = [[1.62, "amg_fall", 0.0], [1.95, "amg_rain", 2.3]]
	for n in 7:
		var b: Array = brow[[0, 6, 1, 5, 3, 2, 4][n]]
		var last := n == 6
		var way: Vector2 = to.normalized() if last and to.length() > 0.5 else Vector2.from_angle(PI / 4.0 + [-1.5, 1.45, -0.95, 0.9, -0.42, 0.36, 0.0][n])
		# (out from under the heap, down the screen from it, where they are seen to lie)
		var end := {"p": _open_floor(mid, mid + way * (3.0 + 0.4 * (n % 3)))}
		var p0: Vector2 = m.world + f * float(b[0]) + l * float(b[1])
		var z0: float = float(b[2]) - float(SKULLS["r"])
		var p1 := mid + way * 0.45
		var land: float = float(SKULLS["first"]) + float(SKULLS["each"]) * n
		var air := land - float(SKULLS["go"])
		var v := (float(SKULLS["heap"]) - z0 + 320.0 * air * air) / air
		var rolls: float = float(SKULLS["roll"]) if last else 1.1
		var ab := "a" if way.x - way.y > 0.0 else "b"
		_tells.append([land, "amg_burst", -7.0])
		if last:
			_tells.append([land + 0.18, "amg_skull", 0.0])
		var where := func(t0: float) -> Dictionary:
			var t := t0 + t_in
			if t < float(SKULLS["go"]):
				return {}
			if t < land:
				if last and hero.alive:
					# (to where his boot is as it comes off the heap)
					var h_to: Vector2 = hero.world - mid
					end["p"] = _open_floor(mid, mid + h_to.normalized() * clampf(h_to.length() - 0.6, 1.0, 8.0))
				var q := t - float(SKULLS["go"])
				return {"at": p0.lerp(p1, q / air), "up": maxf(0.0, z0 + v * q - 320.0 * q * q), "key": "%sroll:%d" % [ab, posmod(int(q * (15.0 + n)), 16)]}
			if t < land + 0.18:
				return {"at": p1, "up": float(SKULLS["heap"]) + 9.0 * sin(PI * (t - land) / 0.18), "key": "%sroll:%d" % [ab, posmod(int((t - land) * 30.0), 16)]}
			var x := minf(1.0, (t - land - 0.18) / rolls)
			var gone := 1.0 - (1.0 - x) * (1.0 - x)
			var all := p1.distance_to(end["p"])
			var off := all * (1.0 - gone)
			var e := {"at": p1.lerp(end["p"], gone), "up": float(SKULLS["heap"]) * (1.0 - smoothstep(0.0, minf(1.6, all), all * gone)),
				"key": "%sroll:%d" % [ab, posmod(int(roundf(-off * 39.19 / float(SKULLS["r"]) / deg_to_rad(22.5))), 16)], "a": clampf((float(SKULLS["lie"]) - t) / 1.5, 0.0, 1.0)}
			if last and x >= 1.0:
				# (it lies; the last of his fire in its eyes, and that goes out)
				var s := t - land - 0.18 - rolls
				var lit := 2 if s < 0.7 else (1 if s < 1.15 else (0 if s < 1.6 else -1))
				_ember = [e["at"], clampf(1.0 - s / 1.6, 0.0, 1.0)]
				if lit >= 0:
					e["key"] = "%slight:%d" % [ab, maxi(0, lit - (1 if int(s * 11.0) % 4 == 3 else 0))]
			return e
		_bit(func(t: float) -> Dictionary:
			var e: Dictionary = where.call(t)
			if e.is_empty():
				return e
			var high: float = e["up"]
			return {"at": (e["at"] as Vector2) - Vector2(0.02, 0.02), "up": 0.0, "key": "skullshade:0", "a": 0.5 * float(e.get("a", 1.0)) * clampf(1.0 - high / 60.0, 0.0, 1.0)}, float(SKULLS["lie"]), 0, "skull")
		_bit(where, float(SKULLS["lie"]), 0, "skull")


# --- each frame ---

func _process(dt: float) -> void:
	_clock += dt
	if m != null and is_instance_valid(m) and m.dead and m._list == "die":
		if not _down:
			skulls_down()
			_softer(false)
		for i in range(_tells.size() - 1, -1, -1):
			if m._anim_t >= float(_tells[i][0]):
				m.mgr.sfx.play(_tells[i][1], _tells[i][2])
				_tells.remove_at(i)
	for i in range(_bits.size() - 1, -1, -1):
		if not _put(_bits[i], dt):
			_drop(_bits[i])
			_bits.remove_at(i)
	for i in range(_cracks.size() - 1, -1, -1):
		var e: Dictionary = _cracks[i]
		e["t"] += dt
		if not e["cold"] and float(e["t"]) > 1.3:
			e["cold"] = true
			Small.on(e["s"], "few", "slamcold:%d" % int(e["e"]))
		(e["s"] as Sprite2D).modulate.a = clampf((3.2 - float(e["t"])) / 0.8, 0.0, 1.0)
		if float(e["t"]) > 3.2:
			e["s"].queue_free()
			_cracks.remove_at(i)
	if m == null or not is_instance_valid(m) or hero == null or not is_instance_valid(hero):
		return
	for i in range(_lines.size() - 1, -1, -1):
		var e: Dictionary = _lines[i]
		if m.mgr.perils.list.has(e["p"]):
			e["at"] = m.world
			e["face"] = m.face
		else:
			e["after"] += dt
			if float(e["after"]) > 0.8:
				_lines.remove_at(i)
	queue_redraw()
	_marks.queue_redraw()
	_over.queue_redraw()
	if m.art.has_method("pic") and not m.dead:
		art.turn(m.face, dt)
	_perils()
	_mouth(dt)
	_trail()
	_sees(dt)
	_walks()
	_camera(dt)


func _mouth(dt: float) -> void:
	var w: Array = m._lit_f.get("maw", [])
	var live: bool = m._sprite.visible and m.visible and not m.get_meta("cine_unseen", false) and w.size() == 5 and float(w[4]) > 0.0
	var a := 1.0 - exp(-dt * 16.0)
	_open = lerpf(_open, float(w[3]) if live else 0.0, a)
	_hot = lerpf(_hot, float(w[4]) if live else 0.0, a)
	if live:
		var f: Vector2 = Vector2.from_angle(-art.seen * PI / 4.0) if art.seen >= 0 else m.face
		var at: Vector2 = m.world + f * (float(w[0]) + 0.75) + Vector2(f.y, -f.x) * float(w[1])
		var to := Iso.to_screen(at.x, at.y)
		_maw = to if _maw == Vector2.ZERO else _maw.lerp(to, a)
		var flick := 0.96 + 0.04 * sin(_clock * 17.0)
		look.spot(_maw / 2.0 - Vector2(0, float(w[2]) * 0.35), (46.0 + 46.0 * _open) * flick, minf(1.0, 0.5 + 0.35 * _hot))
	if m._sprite.visible and m._sprite.texture != null and m.visible and not m.get_meta("cine_unseen", false):
		# (whoever is as big is seen: the hall's own light on it, colder and less)
		var c: Vector2 = Iso.to_screen(m.world.x, m.world.y) / 2.0
		var k: float = 1.0 if not m.dead else clampf(3.4 - m._anim_t, 0.4, 1.0)
		look.spot(c - Vector2(0, 45), 95.0, 0.85 * k)
		look.spot(c - Vector2(0, 105), 74.0, 0.7 * k)
		_top += (-m._sprite.offset.y * m._sprite.scale.y / 2.0 - _top) * (1.0 - exp(-dt * 12.0))
	m._said_lift = _top + 26.0


func head() -> float:
	return _top


## Its fastest moments leave its own picture of a moment ago behind them.
func _trail() -> void:
	var on: bool = not m.dead and m.h2.fast_now()
	if on or not _past.is_empty():
		if _ghosts.is_empty():
			for i in TRAIL.size():
				var g := Sprite2D.new()
				g.centered = false
				g.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
				g.material = Ink.paint()
				look.stands.add_child(g)
				_ghosts.append(g)
		for i in _ghosts.size():
			_ghosts[i].visible = on and i < _past.size()
			if _ghosts[i].visible:
				var p: Dictionary = _past[i]
				_ghosts[i].texture = p["tex"]
				_ghosts[i].offset = p["offset"] + Vector2(0, 1 + i)
				_ghosts[i].position = p["at"] - Vector2(0, 1 + i)
				_ghosts[i].modulate.a = float(TRAIL[i])
	if on:
		if _past.is_empty() or _past[0]["tex"] != m._sprite.texture:
			_past.push_front({"tex": m._sprite.texture, "offset": m._sprite.offset, "at": m.position + m._sprite.position})
			if _past.size() > TRAIL.size():
				_past.pop_back()
	else:
		_past.clear()


## Whether he is behind it or under it: his feet further from the eye than its own, and its picture over him.
func hid() -> bool:
	if m.dead or not m._sprite.visible or m._sprite.texture == null:
		return false
	var d: Vector2 = hero.position - (m.position + m._sprite.position)
	var box := Rect2(m._sprite.offset * m._sprite.scale, m._sprite.texture.get_size() * m._sprite.scale)
	return d.y < 0.0 and box.grow(8.0).has_point(d - Vector2(0, 26))


func _sees(dt: float) -> void:
	_thin = move_toward(_thin, 1.0 if hid() else 0.0, dt * 6.0)
	var mat = m._sprite.material
	if mat is ShaderMaterial and mat.has_meta("clips"):
		mat.set_shader_parameter("thin", _thin)
		mat.set_shader_parameter("him", (hero.position + Vector2(0, -26)).round())


## (each hand set down is heard, and its bones knock: walk's quarters, amalgam_giant_moves.ts walkAt)
func _walks() -> void:
	if m._list != "walk" or m.dead:
		_steps = -1
		return
	var q := floori(m._anim_t / 1.6 * 4.0 - 0.22 * 4.0)
	if q != _steps:
		if _steps >= 0 and m.world.distance_to(hero.world) < 11.0:
			if q % 2 == 0:
				m.mgr.sfx.play("amg_hand")
			hero.kick(0.7)
			var f: Vector2 = m.face.normalized()
			var l := Vector2(f.y, -f.x)
			var at: Vector2 = [m.world + f * 1.9 + l * 1.7, m.world - f * 0.6 - l * 1.7, m.world + f * 1.9 - l * 1.7, m.world - f * 0.6 + l * 1.7][posmod(q, 4)]
			leap(at, 3, 0.2, 0.7, 16.0)
		_steps = q


func _camera(dt: float) -> void:
	var cam: Camera2D = hero._cam
	if cam == null or m.get("cine") != null:
		return
	var over: bool = m.dead and m._anim_t > 3.4
	var on: bool = fighting and not over and hero.world.distance_to(m.world) < float(VIEW["near"])
	var want: float = VIEW["zoom"] if on else 1.0
	var tall: float = maxf(HIGH, CROWN if m.h2.rears() else (GATHERED if m.h2.gathers() else 0.0))
	if on:
		# (he stands far off, or it is up in its crown: a little further back, till both are whole between its name and the buttons)
		var needs: float = maxf(1.0, hero.position.y - (m.position.y - tall))
		want = clampf((get_viewport().get_visible_rect().size.y - TOP - FOOT) / needs, float(VIEW["least"]), want)
	if not on and zoom == 1.0 and absf(lean) < 0.5:
		return
	zoom += (want - zoom) * (1.0 - exp(-dt * float(VIEW["ease"])))
	if absf(want - zoom) < 0.002:
		zoom = want
	cam.zoom = Vector2(zoom, zoom)
	var H := get_viewport().get_visible_rect().size.y / zoom
	var to := 0.0
	if on:
		# (as far up as its hands ask, no further than keeps the hero clear of the buttons)
		var c := cam.global_position.y + cam.offset.y
		var short: float = (m.position.y - tall) - (c - H / 2.0 + TOP / zoom)
		var room: float = (c + H / 2.0 - FOOT / zoom) - hero.position.y
		to = clampf(short, -minf(LEAN, maxf(0.0, room)), 0.0)
	lean += (to - lean) * (1.0 - exp(-dt * float(VIEW["glide"])))
	cam.offset.y += roundf(lean)


## What is not his is heard a little softer while he is fought (docs/audit/2026-12-24/sounds/bones/HOW.md; the Ranger's bow, which hisses, by the measure of his film).
func _softer(on: bool) -> void:
	if m == null or not is_instance_valid(m) or m.mgr == null or m.mgr.sfx == null:
		return
	m.mgr.sfx.mix = {"step_stone": ["", -2.0], "whirl": ["", -4.0], "power": ["", -7.0, false, 0, false, 0.45], "hit": ["", -1.0], "crit": ["", -3.0], "swing": ["", -3.0], "dodge": ["", -2.0],
		"lunge": ["", -2.0], "slam": ["", -5.0], "bowDraw": ["", -12.0], "arrowHit": ["", -7.0], "shot": ["", -1.0]} if on else {}


func _exit_tree() -> void:
	_softer(false)
	for b in _bits:
		if is_instance_valid(b["s"]):
			b["s"].queue_free()
	for s in _spare + _ghosts:
		if is_instance_valid(s):
			s.queue_free()
	for e in _cracks:
		if is_instance_valid(e["s"]):
			e["s"].queue_free()
	for n in [_over, _marks]:
		if n != null and is_instance_valid(n):
			n.queue_free()
	if zoom != 1.0 and hero != null and is_instance_valid(hero) and hero._cam != null:
		hero._cam.zoom = Vector2.ONE


## ITS MARKS ON THE FLOOR, each where the rule has it (perils.gd am_drop, am_arm): the paving breaks and tips up round the place, its fire showing in the cracks,
## and the skull's own shadow closes on it; then it lies cold and is gone. (src/art/amalgam_small.ts slabs.)
static func mark(c: CanvasItem, p: Dictionary, over := false) -> void:
	var n: Dictionary = p["n"]
	var at := Iso.to_screen(p["x"], p["y"])
	if p["kind"] == "am_rubble":
		var t: float = p["t"]
		var k := clampf((float(n["lies"]) - t) / 0.6, 0.0, 1.0)
		if not over:
			Small.draw_on(c, "rubble:%d" % posmod(int(p["which"]), 3), at, Color(1, 1, 1, k))
	elif p["kind"] == "am_grasp":
		var u: float = float(p["t"]) - float(n["warn"])
		for q in p["spots"]:
			var s := Iso.to_screen(q.x, q.y)
			if u < 0.0:
				Small.draw_on(c, "split:%d" % mini(4, int((1.0 + u / float(n["warn"])) * 5.0)), s, Color(1, 1, 1, 0.8 if over else 1.0))
			elif not over and u > float(n["time"]) - 0.1:
				Small.draw_on(c, "split:5", s, Color(1, 1, 1, 0.8 * clampf(1.0 - (u - float(n["time"])) / float(n["after"]), 0.0, 1.0)))
	elif p["kind"] == "am_drop":
		var t: float = p["t"]
		if t < -float(n["fly"]):
			return
		if t < 0.0:
			var k := 1.0 + t / float(n["fly"])
			Small.draw_on(c, "drop:%d" % mini(5, int(k * 6.0)), at, Color(1, 1, 1, 0.8 if over else 1.0))
			if not over:
				Small.draw_on(c, "skullshade:0", at - Vector2(5, 0), Color(1, 1, 1, 0.2 + 0.55 * k))
		elif not over:
			Small.draw_on(c, "drop:6", at, Color(1, 1, 1, 0.75 * clampf((float(n["scuff"]) - t) / float(n["scuff"]), 0.0, 1.0)))
	else:
		var u: float = float(p["t"]) - float(p["hit"])
		if u < -float(n["warn"]):
			return
		if u < 0.0:
			Small.draw_on(c, "split:%d" % mini(4, int((1.0 + u / float(n["warn"])) * 5.0)), at, Color(1, 1, 1, 0.8 if over else 1.0))
		elif not over:
			Small.draw_on(c, "split:5", at, Color(1, 1, 1, clampf(1.0 - (u - float(n["time"])) / float(n["after"]), 0.0, 1.0)))


class Marks extends Node2D:
	var g

	func _draw() -> void:
		if g == null or not is_instance_valid(g.m):
			return
		for p in g.m.mgr.perils.list:
			if p.get("kind") in ["am_grasp", "am_rubble"] or ((p.get("kind") == "am_drop" or p.get("kind") == "am_arm") and (p["n"] as Dictionary).has("own")):
				g.mark(self, p)


## NO WARNING LIES HIDDEN UNDER IT: where a skull is about to fall or an arm to burst and its body stands over the place, its mark again over its body.
class Over extends Node2D:
	var g

	func _draw() -> void:
		if g == null or not is_instance_valid(g.m) or g.m.dead or not g.m._sprite.visible or g.m._sprite.texture == null:
			return
		var at: Vector2 = g.m.position + g.m._sprite.position
		var box := Rect2(at + g.m._sprite.offset * g.m._sprite.scale, g.m._sprite.texture.get_size() * g.m._sprite.scale)
		for p in g.m.mgr.perils.list:
			if p.get("kind") == "am_grasp" or ((p.get("kind") == "am_drop" or p.get("kind") == "am_arm") and (p["n"] as Dictionary).has("own")):
				var c := Iso.to_screen(p["x"], p["y"])
				if c.y < at.y and box.has_point(c):
					g.mark(self, p, true)
