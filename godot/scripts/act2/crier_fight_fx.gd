## WHAT IS SEEN OF THE CRIER'S NEW FIGHT THAT IS NOT HIMSELF (act2/crier_fight.gd has his rules and calls what is here):
##   the stones his toll lifts; the silence as it stands in the air, the rain and the birds that hang in it and come down; his bell's shadow, the bell in the air, on the
##   stones and from within; his carpet; his trumpet where it lies; the clang that blows the rain away; the houses' windows; and his end (`end`).
## IT HAS THREE PLACES: this node lies on the floor, under everybody (perils.gd); `_air` over everybody; his things stand among what stands, in the painter's order.
## THE RAIN is a hundred streaks in one draw call, dark and thin; `--crierrain=0`, or a phone that is slow, and there is none (the silence has its own drops).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const Kit := preload("res://scripts/heroes/kit.gd")
const STONE: Array[Color] = [Color("#221e2c"), Color("#3e384a"), Color("#60586c"), Color("#8c8496"), Color("#c8c2ce")]
const RED: Array[Color] = [Color("#2e0e28"), Color("#561832"), Color("#802236"), Color("#aa343a"), Color("#ce5c4e")]
const GOLD: Array[Color] = [Color("#3c1a1e"), Color("#784220"), Color("#c8842c"), Color("#ffce5c"), Color("#fff6c4")]
const HUSH: Array[Color] = [Color("#383250"), Color("#605a76"), Color("#928ea6"), Color("#ceccda")]
const RAIN: Array[Color] = [Color(0.42, 0.48, 0.62, 0.62), Color(0.55, 0.61, 0.76, 0.5)]
const DROP: Array[Color] = [Color("#42546f"), Color("#96b0ce"), Color("#fafeff")]
## The houses' windows that stand dark (the foot of the wall under each, tiles; how high up it is, picture dots; how it leans), the first to light first; measured from his square's only laying.
const WINDOWS := [[98.07, 41.93, 77, 0.5], [99.54, 41.9, 75, 0.5], [81.83, 53.81, 82, -0.5], [95.26, 41.98, 81, 0.5], [82.0, 49.67, 84, -0.5], [102.06, 41.85, 75, 0.5], [94.43, 42.0, 28, 0.5], [103.22, 41.82, 76, 0.5], [102.36, 41.84, 25, 0.5], [105.88, 41.77, 80, 0.5], [81.86, 63.56, 25, -0.5], [81.88, 65.85, 26, -0.5], [79.52, 57.78, 110, 0.5]]

static var RAINS := true

var F
var m
var t := 0.0
var _air: Node2D
var _night: Node2D
var _stones: Array = []
var _rings: Array = []
var _dents: Array = []
var _sil := {}
var _drops: Array = []
var _birds: Array = []
var _rain := PackedVector3Array()
var _rain_n := 110
var _hush := 0.0
var _hush_to := 0.0
var _gains := {}
var _rug := {}
var _fly := {}
var _brass: Sprite2D = null
var _brass_to := {}
var _bell: Sprite2D = null
var _rock := 0.0
var _cut: Sprite2D = null
var _cracks: Array = []
var _shut := 0.0
var _glints: Array = []
var _shiver := 0.0
var _lit: Array = []
var _panes: Array = []
var _end := {}
var _dark: GradientTexture2D
var _seed := 0
## (for a check: microseconds a frame)
static var cost := [0, 0]


static func h(i: int, k: int) -> float:
	var v := sin(i * 12.9898 + k * 78.233) * 43758.5453
	return v - floorf(v)


func _ready() -> void:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--crierrain="):
			RAINS = a != "--crierrain=0"
	_air = Node2D.new()
	_air.z_index = 6
	_air.draw.connect(_draw_air)
	add_child(_air)
	# (the dark in the bell, over everybody, smooth)
	_night = Node2D.new()
	_night.z_index = 6
	_night.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_night.show_behind_parent = true
	_night.draw.connect(_draw_night)
	_air.add_child(_night)
	_night.z_as_relative = false
	for i in _rain_n:
		_rain.append(Vector3(randf(), randf(), randf_range(20.0, 150.0)))
	Kit.hang = _hangs
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.03, 0.055, 0.1, 1.0])
	g.colors = PackedColorArray([Color(0.02, 0.02, 0.05, 0.0), Color(0.02, 0.02, 0.05, 0.12), Color(0.02, 0.02, 0.05, 0.5), Color(0.02, 0.02, 0.05, 0.8), Color(0.02, 0.02, 0.05, 0.84)])
	_dark = GradientTexture2D.new()
	_dark.gradient = g
	_dark.fill = GradientTexture2D.FILL_RADIAL
	_dark.fill_from = Vector2(0.5, 0.5)
	_dark.fill_to = Vector2(1.0, 0.5)
	_dark.width = 256
	_dark.height = 256


func _exit_tree() -> void:
	Kit.hang = Callable()
	for b in _gains.keys():
		_ungain(b)
	for s in [_brass, _bell, _cut, _fly.get("s")] + _panes:
		if s != null and is_instance_valid(s):
			s.queue_free()


func _notification(what: int) -> void:
	# (never a silence left on the phone: put away, all sound is given back)
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_PAUSED:
		for b in _gains.keys():
			_ungain(b)


func lift(p: Vector2) -> float:
	return m.mgr.map.lift_at(p.x, p.y) if is_instance_valid(m) and m.mgr != null and m.mgr.map != null else 0.0


func px(p: Vector2, z := 0.0) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0, z + lift(p))


# --- his things, among what stands ---

func thing(list: String, i: int, at: Vector2, face: Vector2, high := 0.0, s: Sprite2D = null) -> Sprite2D:
	if s == null:
		s = Sprite2D.new()
		s.centered = false
		s.material = preload("res://scripts/crier_anew.gd").ink("res://assets/monsters/crier_fight_ink.png")
		m.mgr.stands.add_child(s)
	var f: Dictionary = m.art.frame(face.x, face.y, list, i)
	s.texture = f["tex"]
	s.scale = Vector2.ONE * float(f["scale"])
	s.position = Iso.to_screen(at.x, at.y)
	s.offset = f["offset"] - Vector2(0, (high + lift(at)) / float(f["scale"]))
	return s


func lay_brass(at: Vector2, face: Vector2, bent: int) -> void:
	brass_gone()
	_brass_to = {}
	_brass = thing("p.lie%d" % mini(bent, 2), 0, at, face)


func fling_brass(from: Vector2, to: Vector2, bent: int) -> void:
	brass_gone()
	_brass_to = {"from": from, "to": to, "t": 0.0, "bent": bent, "face": m.face}
	_brass = thing("p.fly", 0, from, m.face, 70.0)


func brass_gone() -> void:
	if _brass != null and is_instance_valid(_brass):
		_brass.queue_free()
	_brass = null


func throw_bell(from: Vector2, to: Vector2, secs: float) -> void:
	_fly = {"from": from, "to": to, "t": 0.0, "secs": secs, "face": (to - from).normalized() if to.distance_to(from) > 0.1 else m.face, "s": thing("p.fall", 0, from, m.face, 150.0)}


func bell_down(at: Vector2, holed: bool) -> void:
	if _fly.has("s"):
		_fly["s"].queue_free()
	_fly = {}
	_bell = thing("p.bellh" if holed else "p.bell", 0, at, m.face)
	_rock = 1.0
	_cracks = []
	clang(at, 1.0, true)
	_throw_stones(at, 1.35, 13)


func bell_up() -> void:
	if _bell != null and is_instance_valid(_bell):
		_bell.queue_free()
	_bell = null


func bell_open(at: Vector2, way: Vector2) -> void:
	bell_up()
	_bell = thing("p.bellh", 0, at, way)
	_bell.set_meta("way", way)
	_rock = 1.0
	clang(at, 0.8)
	for i in 9:
		var w := way.rotated(randf_range(-0.7, 0.7))
		_stones.append({"at": at + way * 0.6, "v": w * randf_range(2.0, 5.5), "z": randf_range(20.0, 60.0), "vz": randf_range(40.0, 130.0), "t": 0.0, "life": 0.8, "r": randf_range(4.0, 9.0), "c": 5, "w": randf() * 6.0})


func bell_hit(way: Vector2, share: float) -> void:
	_rock = maxf(_rock, 0.4 + 0.5 * share)
	_cracks.append([way, share, randi() % 1000])


func rung(at: Vector2) -> void:
	_rock = 1.4
	clang(at, 1.35, true)


## The hero is under it: the dark, the wall behind him, the rim before him.
func shut_in(on: bool) -> void:
	if on:
		_cut = thing("p.cut", 0, F.bell - Vector2(0.3, 0.3), m.face)
		_cut.position = Iso.to_screen(F.bell.x, F.bell.y) - Vector2(0, 12)
		_cut.offset += Vector2(0, 12.0 / _cut.scale.y)
	elif _cut != null:
		_cut.queue_free()
		_cut = null
	if _bell != null:
		_bell.visible = not on


# --- stones, clangs ---

func _throw_stones(at: Vector2, r: float, n: int) -> void:
	for i in n:
		var a := TAU * (i + randf()) / n
		var w := Vector2.from_angle(a)
		_stones.append({"at": at + w * r * randf_range(0.55, 1.0), "v": w * randf_range(0.4, 2.0), "z": 0.0, "vz": randf_range(70.0, 190.0), "t": 0.0, "life": randf_range(0.42, 0.62), "r": randf_range(8.0, 17.0), "c": randi() % 2 + 2, "w": randf() * 6.0})


## The handbell on the stones.
func clubbed(at: Vector2) -> void:
	_throw_stones(at, 0.5, 6)


## A toll comes up.
func tolled(at: Vector2) -> void:
	_throw_stones(at, 1.15, 15)
	_dents.append({"at": at, "r": 1.0, "t": 0.0, "k": randi() % 1000})


## What a great bell's stroke does: the rain blown off on every side, the dust pushed out along the floor in a torn crest.
func clang(at: Vector2, big: float, dust := false) -> void:
	_rings.append({"at": at, "t": 0.0, "big": big, "dust": dust, "k": randi() % 1000})


func torn(at: Vector2) -> void:
	_let_fall(0.3)
	clang(at, 1.25, true)


func dent(_to: int) -> void:
	var at: Vector2 = m.world + m.face * 1.6
	for i in 12:
		_stones.append({"at": at, "v": Vector2.from_angle(randf() * TAU) * randf_range(1.0, 4.0), "z": 110.0, "vz": randf_range(-20.0, 120.0), "t": 0.0, "life": 0.35, "r": 2.5, "c": 6, "w": 0.0})


func glint(way: Vector2) -> void:
	_glints.append([way, 0.0])


func shiver(k: float) -> void:
	_shiver = maxf(_shiver, k)


func tears_loose(at: Vector2) -> void:
	for i in 10:
		_stones.append({"at": at, "v": Vector2.from_angle(randf() * TAU) * randf_range(1.0, 3.5), "z": randf_range(10.0, 60.0), "vz": randf_range(0.0, 90.0), "t": 0.0, "life": 0.4, "r": randf_range(3.0, 6.0), "c": 4, "w": 0.0})


# --- THE SILENCE ---

func silence_begins() -> void:
	_sil = {"t": 0.0, "at": m.world, "all": false}
	_make_drops(m.world, F.out_way(m), 62.0, 150)


func self_still() -> void:
	_sil = {"t": 0.0, "at": m.world, "all": true}
	_make_drops(m.world, m.face, 180.0, 70, 2.2)


func _make_drops(at: Vector2, way: Vector2, half: float, n: int, far := 10.5) -> void:
	_drops = []
	for i in n:
		var d: float = 1.0 + (far - 1.0) * sqrt(randf())
		_drops.append({"at": at + way.rotated(deg_to_rad(randf_range(-half, half))) * d, "z": randf_range(6.0, 46.0 + 9.0 * d), "r": [2.0, 2.6, 2.6, 3.4, 4.4].pick_random(), "v": 0.0, "hung": false, "gone": false})


## Whether what is at `p` hangs.
func hung(p: Vector2) -> bool:
	if _sil.is_empty() or not is_instance_valid(m):
		return false
	if _sil["all"]:
		return p.distance_to(m.world) < 2.1 and F.move == "still"
	return F.in_silence(m, p)


## (heroes/kit.gd `hang`) A shot of the hero's: 1, it hangs; 2, it falls; 0, it flies.
func _hangs(p: Vector2, was: bool) -> int:
	return 1 if hung(p) else (2 if was else 0)


## His breath ends: everything that hung lets go.
func silence_falls() -> void:
	if _sil.is_empty():
		_hush_to = 0.0
		return
	_sil["fell"] = []
	for d in _drops:
		if d["hung"]:
			_sil["fell"].append(d["at"])
	_sil["way"] = F.out_way(m)
	_sil["from"] = m.world
	_let_fall(1.0)
	_hush_to = 0.0


func _let_fall(k: float) -> void:
	for d in _drops:
		if d["hung"]:
			d["v"] = 500.0 * k
		else:
			d["gone"] = true
	for b in _birds:
		b["hung"] = false
	_hush_to = 0.0
	if _sil.has("all"):
		_sil["off"] = true


## Whether what came down came down on `p`.
func fell_on(p: Vector2) -> bool:
	if not _sil.has("way"):
		return false
	var d: Vector2 = p - _sil["from"]
	return d.length() > 0.4 and d.length() < 10.0 and absf(rad_to_deg((_sil["way"] as Vector2).angle_to(d))) < 23.0 + rad_to_deg(atan2(0.35, d.length()))


func hush_to(k: float) -> void:
	_hush_to = k


func _step_hush(dt: float) -> void:
	if F.move != "shout" and _hush_to > 0.0:
		_hush_to = 0.0
	_hush = move_toward(_hush, _hush_to, dt / (0.12 if _hush_to > _hush else 0.3))
	for b in ["Effects", "Voices", "Music"]:
		if _hush <= 0.0:
			if _gains.has(b):
				_ungain(b)
			continue
		if not _gains.has(b):
			_gains[b] = AudioEffectAmplify.new()
			AudioServer.add_bus_effect(AudioServer.get_bus_index(b), _gains[b])
		_gains[b].volume_db = maxf(-80.0, linear_to_db(maxf(0.0001, 1.0 - _hush)))


func _ungain(b: String) -> void:
	var bus := AudioServer.get_bus_index(b)
	for i in range(AudioServer.get_bus_effect_count(bus) - 1, -1, -1):
		if AudioServer.get_bus_effect(bus, i) == _gains[b]:
			AudioServer.remove_bus_effect(bus, i)
	_gains.erase(b)


# --- THE CARPET ---

func carpet_out(from: Vector2, to: Vector2, speed: float) -> void:
	_rug = {"from": from, "to": to, "v": speed, "t": 0.0, "k": randi() % 1000, "pull": -1.0, "off": -1.0}


func carpet_goes(secs: float) -> void:
	if not _rug.is_empty() and not _rug.has("going"):
		_rug["going"] = true
		_rug["off"] = secs


func carpet_pulled(at: Vector2) -> void:
	if not _rug.is_empty():
		_rug["pull"] = 0.0
		_rug["to_hand"] = at


# --- HIS END ---

func end(with_bell: bool) -> void:
	_end = {"bell": with_bell, "at": m.world, "face": m.face}
	silence_falls()
	_rug = {} if _rug.is_empty() else _rug
	carpet_goes(0.5)


func _step_end() -> void:
	var s: float = m._dead_for
	var at: Vector2 = _end["at"]
	var f: Vector2 = _end["face"]
	if s > 0.05 and not _end.has("a"):
		_end["a"] = true
		_say("cf_end_pours")
	if s > 0.45 and not _end.has("b"):
		_end["b"] = true
		if _brass == null:
			lay_brass(at + f.rotated(-1.0) * 1.5, f, F.bent)
	if s > 1.55 and not _end.has("c"):
		_end["c"] = true
		if _end["bell"]:
			_bell = thing("p.bellh" if F.hole else "p.bell", 0, at - f * 1.25, f)
			_throw_stones(at - f * 1.25, 1.0, 8)
	if s > 2.0 and not _end.has("d"):
		_end["d"] = true
		_say("cf_end_bell")
		_rock = 1.6
		clang(at - f * 1.25 if _end["bell"] else (F.bell if F.bell != null else at), 1.6, true)
		F.windows = 99
	if s > 3.05 and not _end.has("e"):
		_end["e"] = true
		_say("cf_end_voice")


func _say(key: String) -> void:
	F.snd(m, key)


# --- each frame ---

func _process(dt: float) -> void:
	if not is_instance_valid(m):
		queue_free()
		return
	var us := Time.get_ticks_usec()
	t += dt
	_step_hush(dt)
	if not _end.is_empty():
		_step_end()
	for q in _stones:
		q["t"] += dt
		q["at"] += q["v"] * dt
		q["vz"] -= 620.0 * dt
		q["z"] = maxf(0.0, q["z"] + q["vz"] * dt)
	_stones = _stones.filter(func(q): return q["t"] < q["life"])
	for q in _rings + _dents:
		q["t"] += dt
	_rings = _rings.filter(func(q): return q["t"] < 0.55)
	_dents = _dents.filter(func(q): return q["t"] < 1.6)
	for g in _glints:
		g[1] += dt
	_glints = _glints.filter(func(g): return g[1] < 0.1)
	_shiver = move_toward(_shiver, 0.0, dt * 2.5)
	if not _sil.is_empty():
		_sil["t"] += dt
	for d in _drops:
		if d["gone"]:
			continue
		if d["v"] > 0.0:
			d["z"] -= d["v"] * dt
			d["v"] += 900.0 * dt
			if d["z"] <= 0.0:
				d["gone"] = true
				if _rings.size() < 40 and randf() < 0.5:
					_rings.append({"at": d["at"], "t": 0.3, "big": 0.0, "dust": false, "k": 0})
		elif not _sil.has("off"):
			d["hung"] = hung(d["at"])
	_step_birds(dt)
	if _fly.has("s"):
		_fly["t"] += dt
		var u := clampf(_fly["t"] / _fly["secs"], 0.0, 1.0)
		thing("p.fall", mini(6, int(u * 7.0)), (_fly["from"] as Vector2).lerp(_fly["to"], u), _fly["face"], 150.0 * (1.0 - u * u) + 60.0 * sin(u * PI) + 35.0, _fly["s"])
	if _brass_to.has("t") and _brass != null:
		_brass_to["t"] += dt
		var u := clampf(_brass_to["t"] / 0.6, 0.0, 1.0)
		var at: Vector2 = (_brass_to["from"] as Vector2).lerp(_brass_to["to"], u)
		if u >= 1.0:
			lay_brass(_brass_to["to"], _brass_to["face"], _brass_to["bent"])
			_throw_stones(at, 0.3, 3)
		else:
			thing("p.fly", int(u * 14.0) % 8, at, _brass_to["face"], 70.0 * (1.0 - u) + 110.0 * sin(u * PI), _brass)
	if _bell != null and _rock > 0.0:
		_rock = move_toward(_rock, 0.0, dt * 0.9)
		var holed: bool = F.hole
		thing("p.bellh" if holed else "p.bell", int(fmod(t * 14.0, 8.0)) if _rock > 0.05 else 0, _bell_at(), _bell.get_meta("way", m.face if not m.dead else _end.get("face", m.face)), 0.0, _bell)
	if F.shut and m.mgr.hero != null:
		_shut = move_toward(_shut, 1.0, dt * 6.0)
	else:
		_shut = move_toward(_shut, 0.0, dt * 5.0)
	if not _rug.is_empty():
		_rug["t"] += dt
		if _rug["pull"] >= 0.0:
			_rug["pull"] += dt
		if _rug.has("going"):
			_rug["off"] -= dt
			if _rug["off"] <= -0.45:
				_rug = {}
	while _lit.size() < mini(F.windows, WINDOWS.size()):
		# (it stands in its wall: whoever walks before the house is before it)
		var w: Array = WINDOWS[_lit.size()]
		var n := Node2D.new()
		n.position = Iso.to_screen(w[0], w[1])
		n.draw.connect(_window.bind(n, w))
		m.mgr.stands.add_child(n)
		_panes.append(n)
		_lit.append(0.0)
	for i in _lit.size():
		if _lit[i] < 1.0:
			_lit[i] = minf(1.0, _lit[i] + dt * 3.0)
			_panes[i].modulate.a = _lit[i]
	queue_redraw()
	_air.queue_redraw()
	_night.queue_redraw()
	cost[0] += Time.get_ticks_usec() - us
	cost[1] += 1


func _bell_at() -> Vector2:
	return Iso.to_world(_bell.position)


func _step_birds(dt: float) -> void:
	if F.move == "shout" and F.t > 0.3 and F.t < 0.4 and _birds.is_empty():
		# (startled off the roofs and the stones as he fills himself)
		for i in 5:
			var way: Vector2 = F.out_way(m).rotated(randf_range(-0.3, 0.3))
			_birds.append({"at": m.world + way * randf_range(4.2, 8.0) + way.orthogonal() * randf_range(-1.6, 1.6), "z": randf_range(10.0, 34.0), "v": way.rotated(randf_range(-0.6, 0.6)) * randf_range(0.8, 1.6), "vz": randf_range(48.0, 90.0), "k": randf_range(0.85, 1.15), "beat": randf(), "hung": false, "t": 0.0})
	for b in _birds:
		b["hung"] = hung(b["at"]) and not _sil.has("off")
		if b["hung"]:
			continue
		b["t"] += dt
		b["at"] += b["v"] * dt * (1.0 if b["t"] < 0.9 else 3.4)
		b["z"] += b["vz"] * dt
		b["beat"] += dt * 4.6
	_birds = _birds.filter(func(b): return b["z"] < 420.0)


# --- DRAWN ON THE FLOOR ---

func _quad(c: CanvasItem, pts: Array, col: Color) -> void:
	if pts.size() <= 4:
		# (thin or folded over itself it is still drawn, and there is nothing to cut into triangles)
		c.draw_primitive(PackedVector2Array(pts), PackedColorArray([col]), PackedVector2Array())
		return
	c.draw_colored_polygon(PackedVector2Array(pts), col)


func _stone(c: CanvasItem, at: Vector2, w: float, tilt: float, e: float, k: int) -> void:
	var q := [at + Vector2(-w, tilt), at + Vector2(0, -w * 0.46), at + Vector2(w, -tilt), at + Vector2(0, w * 0.46)]
	if k == 5 or k == 6 or k == 4:
		var col: Color = [Color("#cedef4"), Color("#5a8078"), GOLD[4]][k - 4]
		_quad(c, [q[0], q[1], q[2]], col)
		return
	_quad(c, [q[0], q[3], q[3] + Vector2(0, e), q[0] + Vector2(0, e)], STONE[1])
	_quad(c, [q[3], q[2], q[2] + Vector2(0, e), q[3] + Vector2(0, e)], STONE[0])
	_quad(c, q, STONE[k])
	c.draw_line(q[0], q[1], STONE[4], 1.0)


func _hole(at: Vector2, r: float, k: int, a: float) -> void:
	var pts := []
	var ins := []
	for i in 12:
		var an := TAU * i / 12.0
		var q := r * (0.72 + 0.36 * h(i, k))
		var o := px(at)
		pts.append(o + Vector2(cos(an) * q * 45.0, sin(an) * q * 22.5))
		ins.append(o + Vector2(cos(an) * q * 27.0, 2.0 + sin(an) * q * 12.0))
	_quad(self, pts, Color(0.04, 0.03, 0.06, a))
	_quad(self, ins, Color(GOLD[1], a * 0.9))


func _draw() -> void:
	if not is_instance_valid(m):
		return
	for q in _dents:
		var a := clampf(1.6 - q["t"], 0.0, 1.0)
		_hole(q["at"], float(q["r"]) * minf(1.0, 0.5 + q["t"] * 8.0), q["k"], a)
	# (a toll on its way: the stones thrown up one after another, the later the higher)
	for q in F.tolls:
		var L: Vector2 = q["to"] - q["from"]
		var n := maxi(3, int(L.length() / 0.85))
		var s: float = q["t"] / float(F.STROKE["later"])
		for i in n:
			var u := (i + 0.5) / n
			var age: float = (s - u * 0.86) * float(F.STROKE["later"])
			if age < 0.0 or age > 0.42:
				continue
			var at: Vector2 = q["from"] + L * u + L.normalized().orthogonal() * (h(i, 3) - 0.5) * 0.5
			_hole(at, 0.34 + 0.12 * u, i, 1.0)
			_stone(self, px(at, (16.0 + 34.0 * u) * sin(age / 0.42 * PI)), 19.0 + 11.0 * h(i, 5), (h(i, 7) - 0.5) * 22.0, 7.0, 2 + i % 2)
		# (and where it will come up the stones already tremble)
		if s > 0.1:
			for i in 7:
				var an := TAU * i / 7.0 + 0.4
				var at: Vector2 = q["to"] + Vector2.from_angle(an) * 0.95
				_stone(self, px(at, 2.0 + 5.0 * s * absf(sin(q["t"] * 38.0 + i * 2.0))), 13.0 + 5.0 * h(i, 9), (h(i, 4) - 0.5) * 9.0 * s, 4.0, 2 + i % 2)
	_draw_rug()
	_aimed()
	# (his bell's shadow, where it will come down)
	if F.move == "heave" and F.K.has("to") and _bell == null:
		var u := clampf((F.t - float(F.BELL["shade"])) / 0.9, 0.0, 1.0)
		var o := px(F.K["to"])
		for k in 3:
			var pts := []
			for i in 26:
				var an := TAU * i / 26.0
				var r: float = float(F.BELL["half"]) * (0.45 + 0.55 * u) * [1.08, 0.94, 0.72][k] * (0.97 + 0.06 * h(i + int(F.t * 10.0) * 0, k))
				pts.append(o + Vector2(cos(an) * r * 45.0, sin(an) * r * 22.5))
			_quad(self, pts, Color(0.03, 0.02, 0.06, [0.25, 0.3, 0.35][k] * (0.5 + 0.5 * u)))
	for q in _rings:
		if q["dust"]:
			_crest(q)
	for q in _stones:
		if q["z"] < 30.0:
			_stone(self, px(q["at"], q["z"]), q["r"], 5.0 * sin(q["w"] + q["t"] * 14.0), 5.0, q["c"])
	# (light out of the houses, on the stones before them)
	for i in _lit.size():
		var w: Array = WINDOWS[i]
		var o := Iso.to_screen(w[0], w[1]) + Vector2(-10.0, 12.0)
		draw_set_transform(o, 0.0, Vector2(1.0, 0.5))
		for k in 3:
			draw_circle(Vector2.ZERO, [96.0, 66.0, 36.0][k], Color(1.0, 0.66, 0.28, 0.055 * _lit[i]))
		draw_set_transform(Vector2.ZERO)


## The gold ring of whoever is aimed at, under him, as broad as he stands.
func _aimed() -> void:
	if m.dead or m.mgr.main == null or m.mgr.main.get("_touch") == null or m.mgr.main._touch.get("lock") != m or m.mgr.main._touch.get("mode") == "tap":
		return
	var o := px(m.world)
	for s in [0.0, PI]:
		var P := PackedVector2Array()
		for i in 13:
			var a: float = s + 0.45 + (PI - 0.9) * i / 12.0
			P.append(o + Vector2(cos(a) * 58.0, sin(a) * 27.0))
		draw_polyline(P, Color(GOLD[3], 0.55), 2.0)


func _crest(q: Dictionary) -> void:
	var u: float = q["t"] / 0.55
	var r: float = (0.8 + 3.2 * sqrt(u)) * float(q["big"])
	var o := px(q["at"])
	# (torn: a heap here, a rag there, none of them at quite the same distance)
	for i in 26:
		var v := h(i, q["k"])
		if v < 0.3:
			continue
		var a := TAU * (i + 0.7 * h(i, 3)) / 26.0
		var rr: float = r * (0.84 + 0.3 * h(i, int(q["k"]) + 9))
		var long: float = 0.05 + 0.13 * v
		var w: float = r * 0.16 * v * (1.0 - 0.8 * u)
		var e := func(an: float, d: float) -> Vector2: return o + Vector2(cos(an) * d * 45.0, sin(an) * d * 22.5)
		_quad(self, [e.call(a - long, rr), e.call(a - long * 0.3, rr + w), e.call(a + long, rr + w * 0.2), e.call(a + long * 0.2, rr - w * 0.7)], Color(STONE[3 if i % 3 else 4], 0.55 * (1.0 - u)))


func _draw_rug() -> void:
	if _rug.is_empty():
		return
	var L: Vector2 = _rug["to"] - _rug["from"]
	var f := L.normalized()
	var s := Vector2(-f.y, f.x)
	var out: float = minf(L.length(), 0.6 + float(_rug["t"]) * float(_rug["v"]))
	var a := 1.0 if not _rug.has("going") or _rug["off"] > 0.0 else clampf(1.0 + float(_rug["off"]) / 0.45, 0.0, 1.0)
	if _rug["off"] >= 0.0:
		a = 1.0
	var pull: float = _rug["pull"]
	var n := maxi(2, int(out / 0.22))
	var W := float(F.CARPET["half"])
	var end := out
	var heap := 0.0
	if pull >= 0.0:
		heap = minf(1.0, pull * 4.0)
	var at := func(i: int, side: float) -> Vector2:
		var d := 0.4 + (end - 0.4) * i / n
		var fold: float = 3.0 * (0.5 + 0.5 * sin(d * 1.7 + float(_rug["k"])) - 0.4)
		if heap > 0.0:
			fold += heap * 26.0 * maxf(0.0, sin(d * 2.9 + float(_rug["k"])))
		return px(_rug["from"] + f * (d + heap * 0.5 * (d / end)) + s * side * W * (1.0 + 0.04 * (h(i, 6) - 0.5)), fold * (0.8 + 0.2 * side))
	for i in n:
		var p0: Vector2 = at.call(i, 0.0)
		var p1: Vector2 = at.call(i + 1, 0.0)
		var slope: float = (p1.y - p0.y) - (px(_rug["from"] + f * 0.3) - px(_rug["from"])).y
		var fold := h(i, 11)
		var tone := 3 if slope < -2.0 or fold > 0.86 else (1 if slope > 2.0 or fold < 0.1 else 2)
		if slope < -6.0:
			tone = 4
		for b in [[-1.0, -0.86, RED[1]], [-0.86, -0.72, GOLD[2]], [-0.72, 0.72, RED[clampi(tone, 0, 4)]], [0.72, 0.86, GOLD[2]], [0.86, 1.0, RED[1]]]:
			_quad(self, [at.call(i, b[0]), at.call(i + 1, b[0]), at.call(i + 1, b[1]), at.call(i, b[1])], Color(b[2], a))
	if out < L.length() - 0.05:
		# (what is still rolled: as thick as a barrel, thinner as it goes)
		var r: float = lerpf(25.0, 9.0, out / L.length())
		var A := px(_rug["from"] + f * out - s * W, r * 0.85)
		var B := px(_rug["from"] + f * out + s * W, r * 0.85)
		if A.y > B.y:
			var q := A
			A = B
			B = q
		var nn := (B - A).normalized().orthogonal() * r
		draw_circle(A, r, RED[1])
		for k in 5:
			var u0 := -1.0 + 0.4 * k
			var c: Color = [RED[4], RED[3], RED[2], RED[1], RED[0]][k] if nn.y > 0.0 == (B.x > A.x) else [RED[4], RED[3], RED[2], RED[1], RED[0]][k]
			var up := nn if nn.y > 0.0 else -nn
			_quad(self, [A + up * u0, B + up * u0, B + up * (u0 + 0.4), A + up * (u0 + 0.4)], c)
		for e in [[1.0, RED[1]], [0.84, GOLD[2]], [0.7, RED[3]], [0.52, RED[1]], [0.36, RED[3]], [0.2, RED[0]]]:
			draw_circle(B, r * float(e[0]), e[1])


# --- DRAWN OVER EVERYBODY ---

func _view() -> Rect2:
	var C := get_viewport().get_canvas_transform().affine_inverse()
	var R := get_viewport().get_visible_rect()
	return Rect2(C * R.position, C.basis_xform(R.size))


func _draw_air() -> void:
	if not is_instance_valid(m):
		return
	var us := Time.get_ticks_usec()
	var V := _view()
	_veil()
	_draw_drops()
	if RAINS:
		_draw_rain(V)
	for b in _birds:
		_bird(px(b["at"], b["z"]), b["k"] * 0.9, b["beat"], b["v"], b["hung"])
	for q in _stones:
		if q["z"] >= 30.0:
			_stone(_air, px(q["at"], q["z"]), q["r"], 5.0 * sin(q["w"] + q["t"] * 14.0), 5.0, q["c"])
	for q in _rings:
		_blown(q)
	for g in _glints:
		var at := px(m.world + g[0] * 0.55, 52.0)
		var k: float = 1.0 - g[1] / 0.1
		for i in 5:
			var w := Vector2.from_angle(i * 1.26 + 0.5) * (9.0 + 16.0 * h(i, int(t * 30.0)))
			_air.draw_line(at + w * 0.3, at + w, Color(1.0, 0.95, 0.8, k), 2.0)
	if _shut > 0.0 and m.mgr.hero != null and F.bell != null:
		_inside(V)
	if not _end.is_empty() and m._dead_for < 2.6:
		_pours()
	cost[0] += Time.get_ticks_usec() - us


## The air in which nothing moves: a cold slab from the brass outward, its edge torn; three depths of it.
func _veil() -> void:
	if _sil.is_empty() or _sil.has("off"):
		return
	var a := minf(1.0, float(_sil["t"]) * 9.0)
	if _sil["all"]:
		if F.move != "still":
			return
		var o := px(m.world, 58.0)
		var pts := []
		for i in 30:
			var an := TAU * i / 30.0
			var r := 0.93 + 0.16 * h(i / 2, 5)
			pts.append(o + Vector2(cos(an) * 122.0 * r, sin(an) * 94.0 * r))
		_quad(_air, pts, Color(0.62, 0.68, 0.8, 0.42 * a))
		_edge(pts, a)
		return
	if F.move != "shout":
		return
	var way: Vector2 = F.out_way(m)
	var half := deg_to_rad(float(F.SILENCE["half"]))
	var full: float = float(F.SILENCE["long"]) * minf(1.0, float(_sil["t"]) * 5.0)
	for k in 3:
		var far: float = full * [1.0, 0.62, 0.3][k]
		var P := PackedVector2Array()
		for i in 5:
			var d := 2.5 + (far - 2.5) * i / 4.0
			for s in [-1.0, 1.0]:
				var p: Vector2 = m.world + way.rotated(half * s) * d
				var j := 1.0 + 0.10 * (h(i + int(s) * 7 + k * 3, 21) - 0.5)
				P.append(px(m.world + (p - m.world) * j))
				P.append(px(m.world + (p - m.world) * j, 4.0 if i == 0 else 40.0 + 10.0 * d + 10.0 * h(i, 31 + int(s))))
		var hull := Geometry2D.convex_hull(P)
		_air.draw_colored_polygon(hull, Color(0.60, 0.67, 0.80, [0.26, 0.13, 0.12][k] * a))
		if k == 0:
			var pts := []
			for i in hull.size() - 1:
				var steps := maxi(1, int(hull[i].distance_to(hull[i + 1]) / 13.0))
				for j in steps:
					pts.append(hull[i].lerp(hull[i + 1], float(j) / steps) + Vector2(h(pts.size(), 41) - 0.5, h(pts.size(), 43) - 0.5) * 9.0)
			_edge(pts, a)


func _edge(pts: Array, a: float) -> void:
	for i in pts.size():
		if h(i, 17) > 0.34:
			_air.draw_line(pts[i], pts[(i + 1) % pts.size()], Color(0.83, 0.87, 0.94, 0.8 * a), 2.0)


func _draw_drops() -> void:
	for d in _drops:
		if d["gone"] or not d["hung"]:
			continue
		var p := px(d["at"], d["z"])
		var r: float = d["r"]
		if d["v"] > 0.0:
			var L := minf(46.0, float(d["v"]) * 0.05 + 8.0)
			_quad(_air, [p + Vector2(0, -L), p + Vector2(r * 0.8, 0), p + Vector2(0, r), p + Vector2(-r * 0.8, 0)], DROP[1])
			continue
		_quad(_air, [p + Vector2(0, -r * 2.0), p + Vector2(r * 0.9, -r * 0.3), p + Vector2(0, r * 0.6), p + Vector2(-r * 0.9, -r * 0.3)], DROP[0])
		_air.draw_circle(p, r, DROP[0])
		_air.draw_circle(p + Vector2(-0.3, -0.3), r * 0.7, DROP[1])
		_air.draw_rect(Rect2(p - Vector2(r * 0.5, r * 0.6), Vector2(1.5, 1.5)), DROP[2])


func _draw_rain(V: Rect2) -> void:
	var a := [PackedVector2Array(), PackedVector2Array()]
	var breath: float = clampf(F.t / float(F.SILENCE["breath"]), 0.0, 1.0) if F.move == "shout" and F.t < float(F.SILENCE["breath"]) else 0.0
	var rim := Vector2.ZERO
	if breath > 0.0:
		var L: Array = F.At.RIM["shout"]
		var q: Vector3 = L[mini(L.size() - 1, int(F.t * 20.0))]
		rim = px(A1.beside(m.world, m.face, 1, q.x, q.y), q.z)
	var still: bool = not _end.is_empty() and m._dead_for > 0.1 and m._dead_for < 2.0
	var thin := 1.0 if _end.is_empty() else clampf(1.0 - (m._dead_for - 2.0) / 4.0, 0.0, 1.0)
	for i in _rain.size():
		var q := _rain[i]
		if i > _rain.size() * thin:
			break
		# (each falls to a place of its own on the stones, and begins again elsewhere)
		if not still:
			q.y += get_process_delta_time() * (1.15 + 0.4 * h(i, 2))
			if q.y > 1.0:
				q = Vector3(randf(), 0.0, q.z)
			_rain[i] = q
		var p := V.position + Vector2(q.x * V.size.x * 1.1, q.y * (V.size.y + 60.0) - 30.0)
		p.x -= (q.y - 0.5) * 90.0
		var foot := p + Vector2(-q.z * 0.2, q.z)
		if not _sil.is_empty() and not _sil.has("off") and hung(Iso.to_world(foot + Vector2(0, lift(m.world)))):
			continue
		var to := Vector2(-5.0, 26.0) * (0.7 + 0.6 * h(i, 4))
		if breath > 0.0:
			var d := rim - p
			var near := clampf(1.0 - d.length() / 420.0, 0.0, 1.0) * breath
			to = to.lerp(d.normalized().rotated(0.3) * (16.0 + 46.0 * near), minf(1.0, near * 2.2))
		if still:
			to = Vector2(0, 3)
		a[i % 2].append(p)
		a[i % 2].append(p + to)
	for k in 2:
		if a[k].size() > 1:
			_air.draw_multiline(a[k], RAIN[k] if breath <= 0.0 else Color(RAIN[k], 0.7), 2.0 if still else 1.4)


## A clang: the rain blown off on every side of it (or, small: a drop come down on the stones).
func _blown(q: Dictionary) -> void:
	var o := px(q["at"], 0.0 if float(q["big"]) == 0.0 else 56.0)
	if float(q["big"]) == 0.0:
		var k: float = (q["t"] - 0.3) / 0.25
		for s in [-1.0, 0.0, 1.0]:
			_air.draw_line(o + Vector2(s * 3.0, -1.0 - 3.0 * k), o + Vector2(s * (5.0 + 5.0 * k), -4.0 - 6.0 * k), Color(0.84, 0.89, 0.96, 1.0 - k), 2.0)
		return
	var u: float = q["t"] / 0.55
	var pts := PackedVector2Array()
	for i in 64:
		var an := TAU * h(i, q["k"])
		var r: float = (40.0 + 250.0 * (0.25 + 0.75 * h(i, q["k"] + 1)) * sqrt(u)) * float(q["big"])
		var L: float = (10.0 + 26.0 * h(i, 8)) * (1.0 - u)
		var w := Vector2(cos(an), sin(an) * 0.72)
		pts.append(o + w * r)
		pts.append(o + w * (r + L))
	_air.draw_multiline(pts, Color(0.88, 0.92, 1.0, 0.85 * (1.0 - u)), 2.0)


func _bird(at: Vector2, k: float, beat: float, v: Vector2, _hung: bool) -> void:
	var way := 1.0 if v.x - v.y > 0.0 else -1.0
	var s := sin(beat * TAU)
	var D := [Color("#3a3e56"), Color("#545c76"), Color("#848ea8"), Color("#c4cede"), Color("#121222")]
	var q := func(pts: Array, c: Color, ink := true) -> void:
		var z := PackedVector2Array()
		for p in pts:
			z.append(at + Vector2(p[0] * way, p[1]) * k)
		for i in range(1, z.size() - 1):
			_air.draw_primitive(PackedVector2Array([z[0], z[i], z[i + 1]]), PackedColorArray([c]), PackedVector2Array())
		if ink:
			z.append(z[0])
			_air.draw_polyline(z, D[4], 1.5)
	q.call([[1, -2], [10, -15 * s], [21, -21 * s - 1], [17, -7 * s], [9, 0]], D[0])
	q.call([[-13, 0], [-27, -4], [-28, 4], [-13, 4]], D[1])
	q.call([[-14, -1], [-6, -5], [6, -6], [12, -4], [10, 2], [2, 6], [-8, 5]], D[2])
	q.call([[9, -6], [13, -10], [18, -9], [20, -6], [17, -3], [11, -1]], D[0])
	q.call([[-6, -3], [-14, -17 * s], [-24, -25 * s - 1], [-9, -28 * s - 1], [-1, -20 * s - 1], [5, -4]], D[3])


func _window(n: Node2D, w: Array) -> void:
	var o := Vector2(0, -float(w[2]))
	var sl: float = w[3]
	var q := func(e: float) -> PackedVector2Array: return PackedVector2Array([o + Vector2(-7.0 * e, (-9.0 - 7.0 * sl) * e), o + Vector2(7.0 * e, (-9.0 + 7.0 * sl) * e), o + Vector2(7.0 * e, (9.0 + 7.0 * sl) * e), o + Vector2(-7.0 * e, (9.0 - 7.0 * sl) * e)])
	n.draw_colored_polygon(q.call(1.0), Color("#46221e"))
	n.draw_colored_polygon(q.call(0.82), Color("#f4a03e"))
	n.draw_colored_polygon(q.call(0.5), Color("#ffe28c"))
	n.draw_line(o + Vector2(0, -8), o + Vector2(0, 8), Color("#46221e"), 1.5)
	n.draw_line(o + Vector2(-6, -6.0 * sl), o + Vector2(6, 6.0 * sl), Color("#46221e"), 1.5)


func _draw_night() -> void:
	if _shut <= 0.0 or not is_instance_valid(m) or F.bell == null:
		return
	var o := px(F.bell, 34.0)
	_night.draw_texture_rect(_dark, Rect2(o - Vector2(1700, 1700), Vector2(3400, 3400)), false, Color(1, 1, 1, _shut))


## Under the great bell: dark all round but for the hero's own glow; the bell's edge; the cracks his blows have made, and light in them.
func _inside(V: Rect2) -> void:
	var e := px(F.bell)
	var R := 34.0 * 1.0
	var c := Color(0.6, 0.76, 0.66, 0.9 * _shut)
	var side := func(s: float) -> PackedVector2Array: return PackedVector2Array([e + Vector2(s * 34.0, 0), e + Vector2(s * 29.0, -13), e + Vector2(s * 23.0, -34), e + Vector2(s * 19.5, -60), e + Vector2(s * 13.0, -70), e + Vector2(0, -74)])
	_air.draw_polyline(side.call(1.0), c, 2.0)
	_air.draw_polyline(side.call(-1.0), c, 2.0)
	var rim := PackedVector2Array()
	for i in 17:
		var an := PI * i / 16.0
		rim.append(e + Vector2(cos(an) * R, sin(an) * R * 0.5))
	_air.draw_polyline(rim, Color(GOLD[3], 0.9 * _shut), 3.0)
	for q in _cracks:
		if F.spot == null or absf((q[0] as Vector2).angle_to(F.spot)) > 1.0:
			continue
		var w := Iso.to_screen(q[0].x, q[0].y).normalized()
		var at := e + Vector2(w.x * 24.0, w.y * 10.0 - 34.0)
		for i in 3:
			var an: float = TAU * h(q[2], i)
			var p := at
			for j in 3:
				var n := p + Vector2.from_angle(an + (h(q[2] + j, i + 5) - 0.5) * 1.6) * (4.0 + 6.0 * float(q[1]))
				_air.draw_line(p, n, Color(0.75, 1.0, 1.0, _shut), 2.0)
				p = n


## The Hush goes up out of him: one torn grey shape, thin where it leaves his mouth, wide under the sky.
func _pours() -> void:
	var s: float = m._dead_for
	var a := clampf(s / 0.25, 0.0, 1.0) * clampf((2.6 - s) / 0.9, 0.0, 1.0)
	var L: Array = F.At.MOUTH["die"]
	var q: Vector3 = L[mini(L.size() - 1, int(s * 12.0))]
	var o := px(A1.beside(m.world, m.face, 1, q.x, q.y), q.z)
	for k in 4:
		var lf := PackedVector2Array()
		var rt := PackedVector2Array()
		for i in 15:
			var u := i / 14.0
			var y := -330.0 * u * minf(1.0, s * 2.4)
			var w: float = (5.0 + 120.0 * pow(u, 1.5)) * [1.0, 0.76, 0.52, 0.26][k]
			var mid := 26.0 * sin(u * 6.5 - s * 3.0) * u + 60.0 * u * u
			var j := int(i - s * 9.0)
			lf.append(o + Vector2(mid - w * (0.45 + 1.05 * h(j, 50 + k)), y))
			rt.append(o + Vector2(mid + w * (0.45 + 1.05 * h(j, 60 + k)), y))
		for i in 14:
			_quad(_air, [lf[i], rt[i], rt[i + 1], lf[i + 1]], Color(HUSH[k], a * (1.0 - 0.5 * i / 14.0) * 0.9))
