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
var fighting := false
var _bits: Array = []
var _spare: Array = []
var _thin := 0.0
var _ghosts: Array = []
var _past: Array = []
var _over: Node2D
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
	_over = Over.new()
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
	s.texture = art._sheet(Ink.SHARED)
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
		_:
			key = "bone%d:%d" % [b["kind"], posmod(int(p.get("turn", 0.0)), 8)]
	var q: Array = Ink._data["shared"][key]
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.offset = -Vector2(q[4], q[5] + float(p.get("up", 0.0)))
	s.position = Iso.to_screen(at.x, at.y)
	var a: float = p.get("a", 1.0)
	# (HE IS NEVER LOST: whatever of it stands before him goes thin; what stands where he does, behind him)
	var d: Vector2 = s.position - hero.position
	if d.y > -3.0 and d.y < 8.0 and b["group"] == "arms" and absf(d.x) < 40.0:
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
	m.mgr.sfx.play("slam", -12.0 + 5.0 * hard)
	m.mgr.sfx.play("hit", -9.0)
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
	s.texture = art._sheet(Ink.SHARED)
	var q: Array = Ink._data["shared"]["crack:%d" % Ink.eighth(m.face.x, m.face.y)]
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.offset = -Vector2(q[4], q[5])
	s.position = Iso.to_screen(m.world.x, m.world.y)
	look.flat_layer.add_child(s)
	look.flat_layer.move_child(s, get_index())
	_cracks.append({"s": s, "t": 0.0})


## ITS FOUR GREAT ARMS DRIVEN IN: the floor broken round them, its stones up, and the floor heaving in a line from there to him, as they run on under it.
func drives(at: Vector2) -> void:
	slams(at, 9)
	leap(at, 20, 0.9, 2.6, 90.0, false, true)
	var to: Vector2 = hero.world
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
	m.mgr.sfx.play("hit", -7.0)
	m.mgr.sfx.play("slam", -9.0)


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
	if _hot > 0.02:
		# (three flat steps of warm light, each its own torn edge: the nearer the mouth the hotter)
		var c: Vector2 = _maw + Vector2(0, 6)
		var r := 62.0 + 92.0 * _open
		for s in [[1.0, Color("#a8482c"), 0.1], [0.7, Color("#e07a3c"), 0.12], [0.4, Color("#ffc878"), 0.17]]:
			var col: Color = s[1]
			col.a = float(s[2]) * minf(1.4, _hot)
			draw_colored_polygon(_pool(c, r * float(s[0]), int(float(s[0]) * 10.0)), col)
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


# --- each frame ---

func _process(dt: float) -> void:
	_clock += dt
	for i in range(_bits.size() - 1, -1, -1):
		if not _put(_bits[i], dt):
			_drop(_bits[i])
			_bits.remove_at(i)
	for i in range(_cracks.size() - 1, -1, -1):
		var e: Dictionary = _cracks[i]
		e["t"] += dt
		(e["s"] as Sprite2D).modulate.a = clampf((3.2 - float(e["t"])) / 0.8, 0.0, 1.0)
		if float(e["t"]) > 3.2:
			e["s"].queue_free()
			_cracks.remove_at(i)
	if m == null or not is_instance_valid(m) or hero == null or not is_instance_valid(hero):
		return
	queue_redraw()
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
			m.mgr.sfx.play("slam", -15.0 if q % 2 else -12.0)
			m.mgr.sfx.play("hit", -17.0)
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


func _exit_tree() -> void:
	for b in _bits:
		if is_instance_valid(b["s"]):
			b["s"].queue_free()
	for s in _spare + _ghosts:
		if is_instance_valid(s):
			s.queue_free()
	for e in _cracks:
		if is_instance_valid(e["s"]):
			e["s"].queue_free()
	if _over != null and is_instance_valid(_over):
		_over.queue_free()
	if zoom != 1.0 and hero != null and is_instance_valid(hero) and hero._cam != null:
		hero._cam.zoom = Vector2.ONE


## NO WARNING LIES HIDDEN UNDER IT: where a skull is about to fall or an arm to burst and its body stands over the place, its ring again over its body.
class Over extends Node2D:
	var g
	const PINK := Color("#ff4f8a")

	func _draw() -> void:
		if g == null or not is_instance_valid(g.m) or g.m.dead or not g.m._sprite.visible or g.m._sprite.texture == null:
			return
		var at: Vector2 = g.m.position + g.m._sprite.position
		var box := Rect2(at + g.m._sprite.offset * g.m._sprite.scale, g.m._sprite.texture.get_size() * g.m._sprite.scale)
		for p in g.m.mgr.perils.list:
			var k := -1.0
			if p.get("kind") == "am_arm":
				var u: float = float(p["t"]) - float(p["hit"])
				if u > -float(p["n"]["warn"]) and u < 0.0:
					k = 1.0 + u / float(p["n"]["warn"])
			elif p.get("kind") == "am_drop":
				var t: float = p["t"]
				if t > -float(p["n"]["fly"]) and t < 0.0:
					k = 1.0 + t / float(p["n"]["fly"])
			if k < 0.0:
				continue
			var c := Iso.to_screen(p["x"], p["y"])
			if c.y >= at.y or not box.has_point(c):
				continue
			var r: float = p["n"]["r"]
			for i in 28:
				if i % 2 == 0 or k > 0.7:
					var a := TAU * i / 28.0
					draw_rect(Rect2(((c + Vector2(cos(a) * 45.0, sin(a) * 22.6) * r) / 2.0).round() * 2.0, Vector2(2, 2)), Color(PINK, 0.45 + 0.55 * k))
