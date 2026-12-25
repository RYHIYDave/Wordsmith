## THE SLUICES' WATER in the Rat King's fight (act2/ratking_fight.gd): TWO RIVERS at a time out of two of his four gates, never the same two twice running. The wheel turns, the
## grille lifts, threads run ahead over the stones; then it comes, a dark torn front higher in the middle, and behind it a film the paving is seen through; round the
## pillars, round the hero, round HIM; into the pool, out by the way, or down the drain in the floor. It carries what a sewer carries. Where and when it is and whom it
## strikes: act2/ratking.gd (`rivers`, flooded); how it looks: ratking_water.gdshader. Everything goes by the peril's own clock.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const RK := preload("res://scripts/act2/ratking.gd")
const Heap := preload("res://scripts/act2/ratking_heap.gd")
const DIR := "res://assets/ratking_pile/"
const SLABS := 7
const AHEAD := 1.5
## (how long after the last water the stones are dry)
const DRIES := 6.2
## The drain in the floor, for the gate nothing else takes the water of.
const DRAIN := Vector2(121.7, 93.4)
## The wheel by each gate: where its post stands.
const WHEELS := {0: Vector2(104.0, 78.3), 1: Vector2(104.0, 83.2), 3: Vector2(104.0, 92.8), 4: Vector2(104.0, 97.6)}
## What stands in the hall for good: the basin and what lies about it.
const ROCKS := [Vector3(108.25, 77.2, 1.15), Vector3(111.5, 76.5, 0.4), Vector3(112.5, 79.5, 0.4), Vector3(106.5, 80.5, 0.42)]

static var _tex: Texture2D
static var _j := {}
static var _afloat: ShaderMaterial

var m
var hero
var heap
var stands: Node
var t := -1.0
var _R: Array = []
var _x0 := 104.0
var _y := 86.0
var _mat: ShaderMaterial
var _flat: Node2D
var _slabs: Array = []
var _wheels := {}
var _turn := {}
var _drain: Sprite2D
var _things: Array = []
var _straw: Node2D


static func load_all() -> void:
	if _tex == null:
		Heap.load_all()
		_tex = load(DIR + "sluice.png")
		# (what floats: seen down to the water's own line, that goes up and down along it, dark, with a dash of light)
		_afloat = Heap._inks.duplicate()
		_afloat.shader = Shader.new()
		_afloat.shader.code = Heap._inks.shader.code.replace("varying vec4 tint;", "varying vec4 tint;\nvarying vec2 mine;").replace("tint = COLOR;", "tint = COLOR; mine = VERTEX;").replace("void fragment() {\n", "void fragment() {\n\tfloat line = floor(1.3 * sin(mine.x * 0.42 + place.x * 0.13 + TIME * 6.0) + 0.8 * sin(mine.x * 0.9 - TIME * 4.0) + 0.5);\n\tif (mine.y > line) discard;\n\tfloat foot = line - mine.y;\n")
		_afloat.shader.code = _afloat.shader.code.trim_suffix("}\n") + "\tif (foot < 1.0) COLOR.rgb = fract(place.x * 0.071 + TIME * 0.7) < 0.35 ? vec3(0.235, 0.478, 0.361) : vec3(0.035, 0.094, 0.110);\n\telse if (foot < 3.0) COLOR.rgb = mix(COLOR.rgb, vec3(0.047, 0.141, 0.149), 0.55);\n}\n"
		_j = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "sluice.json"))["at"]


func make(stands_: Node) -> void:
	load_all()
	stands = stands_
	_mat = ShaderMaterial.new()
	_mat.shader = load("res://scripts/act2/ratking_water.gdshader")
	var look = m.mgr.main.get("look") if m.mgr.main != null else null
	var place = look.get("anew") if look != null else null
	if place != null and place.get("_floor_tex") != null:
		_mat.set_shader_parameter("ground", place._floor_tex)
		_mat.set_shader_parameter("size", Vector2(place._floor_tex.get_size()))
		_mat.set_shader_parameter("lit", 1.0)
	_mat.set_shader_parameter("ahead", AHEAD)
	_mat.set_shader_parameter("runs", float(RK.FLOOD["runs"]))
	show_behind_parent = true
	_drain = _sprite(self, "d", 1.0)
	_drain.position = Iso.to_screen(DRAIN.x, DRAIN.y).round()
	_flat = Node2D.new()
	_flat.material = _mat
	_flat.draw.connect(_draw_flat)
	add_child(_flat)
	_straw = Node2D.new()
	_straw.draw.connect(_draw_straw)
	add_child(_straw)
	for i in 2 * SLABS:
		var n := Node2D.new()
		n.material = _mat
		n.visible = false
		n.draw.connect(_draw_slab.bind(i))
		stands.add_child(n)
		_slabs.append(n)
	for g in WHEELS:
		var s := _sprite(stands, "v0", 1.0)
		s.position = Iso.to_screen(WHEELS[g].x, WHEELS[g].y).round()
		_wheels[g] = s
		_turn[g] = 0.0


func _sprite(to: Node, name: String, coat: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = _tex
	s.region_enabled = true
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.material = Heap._inks
	s.self_modulate = Color(1, 1, 1, coat)
	to.add_child(s)
	_cut(s, _j, name, Vector2.ZERO)
	return s


static func _cut(s: Sprite2D, at: Dictionary, name: String, off: Vector2) -> void:
	var q: Array = at[name]
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.offset = (off - Vector2(q[4], q[5])).round()


func _exit_tree() -> void:
	for n in _slabs + _wheels.values() + _things.map(func(f): return f["s"]):
		if is_instance_valid(n):
			n.queue_free()
	RK.rivers = []


## Every frame: `p` the sluices' peril, null when there is none.
func tell(dt: float) -> void:
	var p = null
	for q in m.mgr.perils.list:
		if q is Dictionary and str(q.get("a1", "")) == "ratking:sluice":
			p = q
	var burst := float(RK.SLUICES["burst"])
	if p != null:
		if t < 0.0 or float(p["t"]) < t:
			_begins()
		t = float(p["t"])
	elif t >= 0.0:
		# (he fell while it ran: the gates shut)
		t = maxf(t + dt, burst + float(RK.FLOOD["runs"])) if t > burst else -1.0
		if t > burst + float(RK.FLOOD["runs"]) + 0.8 + DRIES:
			t = -1.0
	var on := t >= burst - AHEAD and not _R.is_empty()
	_flat.visible = on
	_straw.visible = on
	_iron(dt)
	_drift(dt, on)
	if not on:
		for n in _slabs:
			n.visible = false
		return
	var mids := PackedVector4Array()
	var wides := PackedVector4Array()
	var tells := PackedVector4Array()
	for r in _R:
		var c: Array = r["c"]
		var w: Array = r["h"]
		mids.append(Vector4(_y + c[0], _y + c[1], _y + c[2], _y + c[3]))
		wides.append(Vector4(w[0], w[1], w[2], w[3]))
		tells.append(Vector4(t - burst - float(r["late"]), r["end"], r["seed"], 1.0))
	_mat.set_shader_parameter("x0", _x0)
	_mat.set_shader_parameter("mid", mids)
	_mat.set_shader_parameter("wide", wides)
	_mat.set_shader_parameter("tell", tells)
	_mat.set_shader_parameter("pace", RK.front)
	_mat.set_shader_parameter("stands", _in_the_way())
	_flat.queue_redraw()
	_straw.queue_redraw()
	# (the front once more where it stands among them all: before those upstream of it)
	for i in _slabs.size():
		var r: Dictionary = _R[i / SLABS]
		var s := t - burst - float(r["late"])
		var u := RK.front * s
		var n: Node2D = _slabs[i]
		n.visible = s > 0.02 and u < float(r["end"]) + 1.0
		if n.visible:
			var v := (i % SLABS) - SLABS / 2.0 + 0.5
			var uu := maxf(0.2, u - 0.25 * v * v)
			n.position = Iso.to_screen(_x0 + uu, _y + RK.river_mid(r, uu) + v).round()
			n.set_meta("w", Vector2(_x0 + uu, _y + RK.river_mid(r, uu) + v))
			n.queue_redraw()


func _begins() -> void:
	_R = RK.rivers.duplicate()
	var C := RK.cistern_of(m)
	_x0 = float(C["x"]) - float(C["half"])
	_y = float(C["y"])
	_float_out()


func _in_the_way() -> PackedVector3Array:
	var out := PackedVector3Array(ROCKS)
	if hero != null and is_instance_valid(hero):
		out.append(Vector3(hero.world.x, hero.world.y, 0.34))
	if heap != null and is_instance_valid(heap) and not m.dead and heap.seen:
		var r: float = {"pile": 2.45, "walk": 2.35, "wheel": 1.1, "tower": 1.1, "star": 1.25}.get(heap.form, 0.0)
		if r > 0.0:
			if heap.form in ["pile", "walk"]:
				r *= [1.0, 0.8, 0.66][heap.size]
			out.append(Vector3(heap.at.x, heap.at.y, r))
	while out.size() < 8:
		out.append(Vector3.ZERO)
	return out


## The wheel by each gate that opens turns, one way and, as it shuts, back.
func _iron(dt: float) -> void:
	for g in _wheels:
		var go := 0.0
		for r in _R:
			if int(r["gate"]) == g and t >= 0.0:
				var s := t - float(r["late"])
				var shut := float(RK.SLUICES["burst"]) + float(RK.FLOOD["runs"])
				if s > 0.15 and s < float(RK.SLUICES["burst"]) + 0.1:
					go = 1.0
				elif s > shut - 0.1 and s < shut + 0.7:
					go = -2.2
		_turn[g] = float(_turn[g]) + go * dt * 9.0
		_cut(_wheels[g], _j, "v%d" % posmod(floori(float(_turn[g])), 8), Vector2.ZERO)


func _quad(node: Node2D, a: Vector2, b: Vector2, at: Vector2, col: Color, rise := 0.0) -> void:
	var P := PackedVector2Array([a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)])
	var S := PackedVector2Array()
	for q in P:
		S.append(Iso.to_screen(q.x, q.y) - at)
	node.draw_polygon(S, PackedColorArray([col, col, col, col]), P, null)


func _draw_flat() -> void:
	if _R.is_empty():
		return
	# (each its own field, so that what is dry costs nothing)
	var lo := INF
	var hi := -INF
	var end := 0.0
	for r in _R:
		for i in 4:
			lo = minf(lo, float(r["c"][i]) - 5.2)
			hi = maxf(hi, float(r["c"][i]) + 5.2)
		end = maxf(end, float(r["end"]))
	_quad(_flat, Vector2(_x0 - 1.3, _y + maxf(lo, -14.3)), Vector2(_x0 + end, _y + minf(hi, 12.95)), Vector2.ZERO, Color(0, 0, 0))


func _draw_slab(i: int) -> void:
	var n: Node2D = _slabs[i]
	var w: Vector2 = n.get_meta("w", Vector2.ZERO)
	var v := (i % SLABS) - SLABS / 2.0
	_quad(n, w - Vector2(3.4, 3.6), w + Vector2(1.6, 2.6), n.position, Color(1.0, (v + 4.0) / 8.0, 0))


# --- what it carries ---

## (a picture's own sixteenth for one that swims down the stream, a little this way and that)
func _float_out() -> void:
	for f in _things:
		if is_instance_valid(f["s"]):
			f["s"].queue_free()
	_things = []
	for k in _R.size():
		var L := ["r", "p", "r", "j", "r", "c", "r", "p", "r", "r"] if k == 0 else ["r", "r", "p", "c", "r", "j", "r", "r", "p"]
		for i in L.size():
			var what: String = L[i]
			var s: Sprite2D
			if what in ["r", "j"]:
				s = _sprite(stands, "p0", [1.0, 0.96, 0.92][i % 3] if what == "r" else 1.0)
				s.texture = Heap._tex
			else:
				s = _sprite(stands, "p0", 0.96)
			s.material = _afloat
			s.visible = false
			_things.append({"s": s, "what": what, "k": k, "i": i, "late": 0.22 + 0.27 * i + 0.16 * randf(), "v": randf_range(-0.72, 0.72), "u": randf(), "pace": randf_range(7.0, 8.6)})


func _drift(_dt: float, on: bool) -> void:
	if _things.is_empty():
		return
	for f in _things:
		var s: Sprite2D = f["s"]
		var r: Dictionary = _R[f["k"]]
		var tt := t - float(RK.SLUICES["burst"]) - float(r["late"]) - float(f["late"])
		var end: float = float(r["end"]) - 0.35
		var u := float(f["pace"]) * tt
		s.visible = on and tt > 0.05 and u < end
		if not s.visible:
			continue
		var w: Vector2 = where(r, u, float(f["v"]) + 0.12 * sin(u * 0.9 + float(f["u"]) * 6.0))
		var next: Vector2 = where(r, u + 0.4, float(f["v"]) + 0.12 * sin((u + 0.4) * 0.9 + float(f["u"]) * 6.0))
		var way := next - w
		# (it goes under at its end, and comes up as it leaves the gate)
		var low := Vector2(0, float({"r": 3.0, "j": 3.0, "c": 6.0, "p": 1.0}[f["what"]]) + 1.6 * sin(u * 1.9 + float(f["i"])) + 34.0 * smoothstep(end - 1.1, end, u) + 14.0 * (1.0 - smoothstep(0.0, 0.8, u)))
		var g := Iso.to_screen(w.x, w.y)
		s.position = g
		f["at"] = g
		match f["what"]:
			"r":
				_cut(s, Heap._j["at"], "r%d.2.%d" % [Heap.sixteenth(Vector3(way.x, way.y, 0.0)), int(u * 1.6 + float(f["u"]) * 6.0) % 6], low)
			"j":
				_cut(s, Heap._j["at"], "j%d" % (4 + int(u * 0.5) % 4), low)
			_:
				_cut(s, _j, "%s%d" % [f["what"], int(u * 0.42 + float(f["u"]) * 4.0) % 4], low)


## A place `u` tiles down river `r`, `v` of its half width aside (-1 to 1), gone round whatever stands there.
func where(r: Dictionary, u: float, v: float) -> Vector2:
	var w := Vector2(_x0 + u, _y + RK.river_mid(r, u) + v * RK.river_half(r, u) * 0.85)
	for o in _in_the_way():
		if o.z <= 0.0:
			continue
		var d := w - Vector2(o.x, o.y)
		var reach: float = o.z + 0.45
		if absf(d.x) < reach * 1.8 and absf(d.y) < reach:
			var to := reach * (1.0 if d.y >= 0.0 else -1.0)
			w.y += (to - d.y) * smoothstep(reach * 1.8, reach * 0.7, absf(d.x))
	return w


## Straw, in loose handfuls; and behind whatever floats two thin lines that part.
func _draw_straw() -> void:
	var W: Array = _things.filter(func(f): return f["s"].visible).map(func(f): return [f["at"], {"c": 1.25, "p": 0.6}.get(f["what"], 1.0)])
	if heap != null and is_instance_valid(heap):
		for r in heap.rats:
			if r.sunk > 0.0 and not r.gone:
				W.append([Iso.to_screen(r.pos.x, r.pos.y), 1.0])
	for q in W:
		var o: Vector2 = q[0]
		var k: float = q[1]
		for side in [-1.0, 1.0]:
			var line := PackedVector2Array()
			for i in 4:
				var e := i / 3.0
				line.append((o + Vector2(-2.0 - 26.0 * e, -3.0 - 13.0 * e) * k + Vector2(-0.45, 0.9) * side * (6.0 + 5.0 * e) * k + Vector2(0, 1.2 * sin(e * 5.0 + t * 9.0))).round())
			_straw.draw_polyline(line, Color(0.024, 0.055, 0.075, 0.8), 2.0)
			_straw.draw_line(line[1], line[2], Color(0.235, 0.478, 0.361, 0.9), 1.0)
	var burst := float(RK.SLUICES["burst"])
	for k in _R.size():
		var r: Dictionary = _R[k]
		for i in 16:
			var a := Heap.h(i + 20 * k, 81)
			var tt := t - burst - float(r["late"]) - 0.12 - 2.9 * a
			var u := (7.0 + 1.5 * Heap.h(i, 82)) * tt
			if tt < 0.0 or u > float(r["end"]) - 0.5:
				continue
			var v := (Heap.h(i + 20 * k, 83) - 0.5) * 1.7
			var w := where(r, u, v)
			var c := Iso.to_screen(w.x, w.y).round()
			for j in 3:
				var g := 0.42 + (Heap.h(i * 3 + j, 84) - 0.5) * 1.5 + 0.25 * sin(u * 0.8 + i)
				var d := Vector2(cos(g), sin(g) * 0.6) * (5.0 + 4.0 * Heap.h(i * 3 + j, 85))
				var o := Vector2((j - 1) * 4.0, (j % 2) * 3.0)
				_straw.draw_line((c + o - d + Vector2(0, 1)).round(), (c + o + d + Vector2(0, 1)).round(), Color(0.05, 0.07, 0.09), 2.0)
				_straw.draw_line((c + o - d).round(), (c + o + d).round(), [Color("#8a6a36"), Color("#b58c48"), Color("#6a4f2c")][j], 1.0)
