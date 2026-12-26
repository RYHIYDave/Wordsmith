## THE DROWNED EYE, HE EATS THE FLOOR, DRAWN (eye_feast.gd his rules), as the owner picked him (docs/audit/2026-12-24/eye-look/approved.jpg). Every picture of him
## is built and painted by tools/eye3d (assets/eye_feast); his arms and his tongue are one whole skin each, bent here along 33 joints (eye_feast_limb.gdshader).
##   HIS LIGHT IS HIS EYE (`_light`): where it is in this frame, there the gold comes from: on him (eye_painted.gdshader), his arms, the stone and the water.
##   Each thing of him is a node among what stands (y-sorted), so that hero, wreck, obelisk and arm lie before and behind each other as they stand.
##   WHAT IS GONE OF THE STONE is water in the place's own shader (solid_place.gd `holes`), its broken edge laid round it. HIS LIGHT is the place's light.
## THE SPACE: his stone's middle; X across, Y up, Z toward us, in the painter's lengths, UNIT of them a tile; DOT picture dots to one.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")
const Feast := preload("res://scripts/act1/eye_feast.gd")
const Anew := preload("res://scripts/act1/eye_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const Inside := preload("res://scripts/act1/eye_belly_draw.gd")
const Giant := preload("res://scripts/act1/eye_giant.gd")
const B := preload("res://scripts/act1/eye_belly.gd")
const FenWater := preload("res://scripts/act1/fen_water.gd")
const FenWave := preload("res://scripts/act1/fen_wave.gd")
const Stone := preload("res://scripts/act1/eye_stone.gd")
const DIR := "res://assets/eye_feast/"
const UNIT := 640.0 / 17.0
const DOT := 1.202
const C30 := 0.8660254
const SEA := -24.0
const N := 33
const FRONT_V := -4.5
## Held all through; the rest as the fight wants it.
const ALWAYS := ["eye", "rim", "fly", "drift"]

static var man = null
static var held := {}
## All of what is shown now: {boss, S, low, pics, limbs, ...}; empty: nothing.
static var G := {}
static var _mesh := {}
static var _hide := {}
const PAINTED := "res://scripts/act1/eye_painted.gdshader"
const LEN := 44.0


# --- pictures ---

static func ask() -> void:
	if man == null:
		man = Feast.data()
		for g in man["groups"]:
			man["groups"][g]["dir"] = DIR
		Anew.material()
		var q: Dictionary = man["inks"]
		Anew.inks = ImageTexture.create_from_image(Image.create_from_data(int(q["w"]), int(q["h"]), false, Image.FORMAT_RGB8, FileAccess.get_file_as_bytes(DIR + str(q["file"]))))


static func want(groups: Array) -> void:
	ask()
	Anew.step(held)
	for g in groups + ALWAYS:
		if not held.has(g):
			# (some have a file in common: it is held once)
			for o in held:
				if held[o]["man"]["file"] == man["groups"][g]["file"]:
					held[g] = held[o]
					break
			if not held.has(g):
				held[g] = Anew.fetch("feast." + g, man["groups"][g])
				held[g]["man"] = man["groups"][g]
	for g in held.keys():
		if not groups.has(g) and not g in ALWAYS:
			var h_: Dictionary = held[g]
			held.erase(g)
			if not held.values().any(func(o): return is_same(o, h_)):
				Anew.let_go(h_)


## Bytes held on the card now (for the checks).
static func bytes() -> int:
	var n := 0
	var seen_: Array = []
	for g in held:
		if seen_.any(func(o): return is_same(o, held[g])):
			continue
		seen_.append(held[g])
		for t in held[g]["sheets"]:
			if t != null:
				n += t.get_width() * t.get_height() * (7 if held[g].has("lays") else 4) / 4
	return n


static func pic(group: String, k: int, over := false) -> Array:
	var h = held.get(group)
	if h == null:
		return []
	var P: Array = man["groups"][group]["over" if over else "pics"]
	var m: Array = P[clampi(k, 0, P.size() - 1)]
	var t := Anew.sheet(h, int(m[0]))
	return [t, m, h] if t != null else []


# --- the space ---

static func W(u: float, v: float, y := 0.0) -> Vector3:
	return Vector3((u - 8.5) * UNIT, y, (v - 5.5) * UNIT)


static func on(p: Vector3) -> Vector2:
	return Vector2(p.x, p.z * 0.5 - p.y * C30) * DOT


static func uv(u: float, v: float, y := 0.0) -> Vector2:
	return on(W(u, v, y))


static func h(a: float, b := 0.0) -> float:
	return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


static func sm(a: float, b: float, x: float) -> float:
	var k := clampf((x - a) / (b - a), 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)


# --- the nodes ---

## One picture among what stands.
class Pic extends Node2D:
	var tex: Texture2D
	var src := Rect2()
	var at := Vector2.ZERO
	var tint := Color.WHITE
	var used := 0
	var turned := false
	## (how much further down than its picture it is drawn: himself in the water)
	var deeper := 0.0
	## (painted, its light laid on in the game: its material its own; how much its frame is wider than its picture)
	var own: ShaderMaterial = null
	const ROOM := 14.0
	## (drawn so many times as big, about its own place: told after `put`, every time)
	var big := 1.0
	var heart := Vector2.ZERO
	func sized(v: float) -> void:
		if absf(v - big) > 0.004 or v != 1.0:
			big = v
			queue_redraw()
	## (his eye pink, 0 to 1: told after `put`, every time)
	func blush(v: float) -> void:
		tint.b = v
		queue_redraw()
	func put(p: Array, where: Vector2, deep: float, alpha := 1.0, place := Vector3.ZERO, sway := 0.0) -> void:
		var m: Array = p[1]
		if p[2].has("lays"):
			if own == null:
				own = ShaderMaterial.new()
				own.shader = load(PAINTED)
				own.set_shader_parameter("inks", Anew.inks)
				Stone.tell(own)
			material = own
			own.set_shader_parameter("lay", p[2]["lays"][int(m[0])])
			own.set_shader_parameter("ink", int(p[2]["man"]["ink"]))
			own.set_shader_parameter("many", int(p[2]["man"]["n"]))
			own.set_shader_parameter("white", 9 if int(p[2]["man"]["ink"]) == 0 else 7)
			own.set_shader_parameter("part", Vector4(m[1], m[2], m[3], m[4]))
			own.set_shader_parameter("corner", Vector2(m[5], m[6]))
			own.set_shader_parameter("at", place)
			own.set_shader_parameter("sway", sway)
			own.set_shader_parameter("alpha", alpha)
		elif own != null:
			own = null
			material = Anew.material()
		var s := Rect2(m[1], m[2], m[3], m[4])
		var c: Color = Anew.tint(p[2], alpha)
		var to := Vector2(where.x, deep).round()
		heart = where.round() - to
		if big != 1.0:
			big = 1.0
			queue_redraw()
		var a := (where + Vector2(m[5], m[6])).round() - to
		visible = true
		position = to
		if turned != (scale.x < 0.0):
			scale.x = -1.0 if turned else 1.0
		if tex != p[0] or src != s or at != a or tint != c:
			tex = p[0]
			src = s
			at = a
			tint = c
			queue_redraw()
	func _draw() -> void:
		if tex != null and own != null:
			var a := -Vector2(ROOM, 0.0)
			var b := src.size + Vector2(ROOM, deeper)
			draw_polygon(PackedVector2Array([at + a, at + Vector2(b.x, a.y), at + b, at + Vector2(a.x, b.y)]), PackedColorArray([Color.WHITE]), PackedVector2Array([a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)]), tex)
		elif tex != null:
			draw_texture_rect_region(tex, Rect2(heart + (at - heart) * big, src.size * big), src, tint)


## What stands in the water, once more upside down in it (act1/fen_water.gd): `n` the picture, `line` where the water is, in the world.
## `true_`: not a flat picture turned over but what the water sees of him, dot by dot (eye_painted.gdshader `flip` 2): his likeness begins where he leaves the water.
static func twin(n: Pic, line: float, row: float, deep: float, t: float, on_: Node2D, true_ := false) -> void:
	if on_ == null or not is_instance_valid(on_):
		return
	var m: Pic = n.get_meta("twin") if n.has_meta("twin") else null
	if m == null or not is_instance_valid(m):
		m = Pic.new()
		m.material = ShaderMaterial.new()
		m.material.shader = load("res://scripts/act1/fen_mirror.gdshader")
		m.material.set_shader_parameter("ink", Anew._lists_tex)
		on_.add_child(m)
		n.set_meta("twin", m)
	m.visible = n.visible and n.tex != null
	if not m.visible:
		return
	m.scale = Vector2(n.scale.x, n.scale.y if true_ else -n.scale.y)
	m.rotation = n.rotation if true_ else -n.rotation
	m.position = n.position if true_ else Vector2(n.position.x, 2.0 * line - n.position.y).round()
	if m.tex != n.tex or m.src != n.src or m.at != n.at or m.deeper != (deep if true_ else 0.0):
		m.deeper = deep if true_ else 0.0
		m.tex = n.tex
		m.src = n.src
		m.at = n.at
		m.queue_redraw()
	# (nothing is mirrored where he shines up through the water: he is seen)
	var pool: Vector4 = G["place"].glow if not G.is_empty() and is_instance_valid(G["place"]) and n.get_meta("alone", false) else Vector4.ZERO
	if n.own != null:
		# (a painted one: itself, told that it is upside down)
		if m.own == null or m.material != m.own:
			m.own = ShaderMaterial.new()
			m.own.shader = load(PAINTED)
			Stone.tell(m.own)
			m.material = m.own
			m.queue_redraw()
		for k in ["inks", "lay", "ink", "many", "white", "part", "corner", "at", "sway", "eye", "runs_down"]:
			var x = n.own.get_shader_parameter(k)
			if x != m.own.get_shader_parameter(k):
				m.own.set_shader_parameter(k, x)
		m.own.set_shader_parameter("flip", 2.0 if true_ else 1.0)
		m.own.set_shader_parameter("far_down", deep if true_ else 250.0)
		if true_:
			for k in ["bites", "bitten", "isle"]:
				m.own.set_shader_parameter(k, n.own.get_shader_parameter(k))
		m.own.set_shader_parameter("pool", pool)
		m.own.set_shader_parameter("line", line)
		m.own.set_shader_parameter("t", t)
		return
	if m.own != null:
		m.own = null
		m.material = ShaderMaterial.new()
		m.material.shader = load("res://scripts/act1/fen_mirror.gdshader")
		m.material.set_shader_parameter("ink", Anew._lists_tex)
		m.queue_redraw()
	m.material.set_shader_parameter("part", Vector4(n.src.position.x, n.src.position.y, n.src.size.x, n.src.size.y))
	m.material.set_shader_parameter("row", row)
	m.material.set_shader_parameter("line", line)
	m.material.set_shader_parameter("deep", deep)
	m.material.set_shader_parameter("t", t)


## The water told what stands in it and where he draws it: once a frame.
static func water_told(P, touch: Array, mid: Vector2, drinks := Vector4.ZERO) -> void:
	if not FenWater.ON or P == null or not is_instance_valid(P):
		return
	var T := PackedVector4Array(touch.slice(0, FenWater.MOST))
	var n := T.size()
	T.resize(FenWater.MOST)
	for m in P._seas:
		m.set_shader_parameter("touch", T)
		m.set_shader_parameter("touched", n)
		m.set_shader_parameter("stone", Vector4(mid.x, mid.y, 8.5 * UNIT * DOT, 5.5 * UNIT * 0.5 * DOT))
		m.set_shader_parameter("drinks", drinks)
		var hl: Vector4 = G.get("hill", Vector4.ZERO)
		var hr: float = G.get("hill_r", 1.0)
		m.set_shader_parameter("rings", _rings_now(mid))
		m.set_shader_parameter("hill", Vector4(mid.x + hl.x * DOT, mid.y + (hl.y * 0.5 - SEA * C30) * DOT, hl.z, hl.w))
		m.set_shader_parameter("hill_r", Vector2(212.0, 88.0) * DOT * hr)
		m.set_shader_parameter("whole", 0.0 if not G.is_empty() and not G["f"].isle.is_empty() and float(G["f"].isle["k"]) > 0.3 and float(G["f"].isle.get("up", 0.0)) < 0.9 and Stone.there == null else 1.0)
		m.set_shader_parameter("sunk", float(G.get("sunk", 0.0)))
		m.set_shader_parameter("cut", int(G.get("cut_n", 0)))
		m.set_shader_parameter("cuts", G.get("cuts", PackedVector4Array([Vector4.ONE, Vector4.ONE, Vector4.ONE, Vector4.ONE])))
		m.set_shader_parameter("solid", 1.0 if not G.is_empty() and int(G.get("cut_n", 0)) == 0 and (G.get("cut_isle", Vector4.ZERO) as Vector4).z <= 0.0 and G["f"].mode == "fight" else 0.0)


## Its rings as they are now: how far each has run, and what is left of it.
static func _rings_now(mid: Vector2) -> PackedVector4Array:
	var out := PackedVector4Array()
	# (the newest first: there is room for so many, and the oldest have all but gone)
	var all: Array = G.get("rings", [])
	for i in range(all.size() - 1, -1, -1):
		var q: Dictionary = all[i]
		var t: float = q["t"]
		if t < 0.0 or out.size() >= RINGS:
			continue
		var at: Vector3 = q["at"]
		out.append(Vector4(mid.x + at.x * DOT, mid.y + (at.z * 0.5 - SEA * C30) * DOT, (float(q["r"]) + 250.0 * (1.0 - exp(-1.15 * t))) * DOT, float(q["k"]) * sm(0.0, 0.08, t) * exp(-1.25 * t) * (1.0 - sm(2.0, 2.6, t)) + (2.0 if q.get("soft", false) else 0.0)))
	out.resize(RINGS)
	return out


## A run of a limb.
class Run extends Node2D:
	var meshes: Array = []
	var way := 0
	func _ready() -> void:
		RenderingServer.canvas_item_set_custom_rect(get_canvas_item(), true, Rect2(-2400, -1800, 4800, 3600))
	func _draw() -> void:
		draw_mesh(meshes[way], null)


## What lies on the stone, under everybody; and what is over everybody.
class Sheet extends Node2D:
	var paint: Callable
	func _draw() -> void:
		paint.call(self)


## A limb: its joints (place and thickness), its under side at each; drawn as runs of pieces.
class Limb extends RefCounted:
	var J := PackedVector4Array()
	var under := PackedVector3Array()
	var runs: Array = []
	var mat: ShaderMaterial
	var used := 0
	## (itself upside down in the water)
	var flips: Array = []
	var flip: ShaderMaterial
	## (the enemy's edge round it: itself once more, a dot wider, under all of it)
	var rims: Array = []
	var rim: ShaderMaterial

	func set_on(v: bool) -> void:
		for r in runs + flips + rims:
			if is_instance_valid(r):
				r.visible = v


static func _limb(kind: String, stands: Node2D, S: Vector2) -> Limb:
	var L := Limb.new()
	L.mat = ShaderMaterial.new()
	L.mat.shader = load("res://scripts/act1/eye_feast_limb.gdshader")
	L.mat.set_shader_parameter("inks", Anew.inks)
	L.mat.set_shader_parameter("hide", _hide[kind])
	L.mat.set_shader_parameter("ink", int(man["limbs"]["ink"]))
	L.mat.set_shader_parameter("mid", S)
	L.mat.set_shader_parameter("wet", 1.0 if kind == "arm" else 0.0)
	Stone.tell(L.mat)
	for i in _mesh[kind].size() / 2:
		var r := Run.new()
		r.meshes = [_mesh[kind][i * 2], _mesh[kind][i * 2 + 1]]
		r.material = L.mat
		r.set_meta("mon", true)
		stands.add_child(r)
		L.runs.append(r)
	L.rim = L.mat.duplicate()
	L.rim.set_shader_parameter("outline", 1.25)
	for q in L.runs:
		var r := Run.new()
		r.meshes = q.meshes
		r.material = L.rim
		r.set_meta("mon", true)
		stands.add_child(r)
		L.rims.append(r)
	# (his tongue too: its foot stands in the water between his halves)
	if FenWater.ON and G["place"] != null and is_instance_valid(G["place"]) and G["place"].mirrors != null:
		L.flip = L.mat.duplicate()
		L.flip.set_shader_parameter("flip", 1.0)
		for q in L.runs:
			var r := Run.new()
			r.meshes = q.meshes
			r.material = L.flip
			G["place"].mirrors.add_child(r)
			L.flips.append(r)
	return L


static func _meshes() -> void:
	if not _mesh.is_empty():
		return
	var M: Dictionary = man["limbs"]
	var f := FileAccess.open(DIR + "limb.bin", FileAccess.READ)
	var all := f.get_buffer(f.get_length()).decompress(int(M["bytes"]), FileAccess.COMPRESSION_BROTLI)
	for kind in ["arm", "tongue"]:
		_mesh[kind] = []
		var T: Array = M[kind]["tex"]
		_hide[kind] = ImageTexture.create_from_image(Image.create_from_data(int(T[1]), int(T[2]), false, Image.FORMAT_RGB8, all.slice(int(T[0]), int(T[0]) + int(T[1]) * int(T[2]) * 3)))
		for q in M[kind]["runs"]:
			var n := int(q[1])
			var raw := all.slice(int(q[0]), int(q[0]) + n * 32).to_float32_array()
			var V := PackedVector2Array()
			var U := PackedVector2Array()
			var C := PackedColorArray()
			V.resize(n)
			U.resize(n)
			C.resize(n)
			for i in n:
				var k := i * 8
				V[i] = Vector2(raw[k], raw[k + 1])
				U[i] = Vector2(raw[k + 2], raw[k + 6])
				C[i] = Color(raw[k + 3] * 0.5 + 0.5, raw[k + 4] * 0.5 + 0.5, raw[k + 5] * 0.5 + 0.5, 0.5 + (raw[k] - raw[k + 7]) * 10.0 if raw[k + 7] > 0.0 else 0.5)
			var A := []
			A.resize(Mesh.ARRAY_MAX)
			A[Mesh.ARRAY_VERTEX] = V
			A[Mesh.ARRAY_TEX_UV] = U
			A[Mesh.ARRAY_COLOR] = C
			A[Mesh.ARRAY_INDEX] = all.slice(int(q[2]), int(q[2]) + int(q[3]) * 4).to_int32_array()
			var m := ArrayMesh.new()
			m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A)
			_mesh[kind].append(m)


static func open(m, S: Vector2, f) -> void:
	close()
	ask()
	_meshes()
	preload("res://scripts/shadows.gd").own_shades = true
	var mid := Iso.to_screen(S.x, S.y)
	G = {"f": f, "boss": m, "S": S, "mid": mid, "stands": m.mgr.stands, "t": 0.0, "pics": {}, "limbs": {}, "fly": [], "hot": {}, "down": [], "grooves": [], "motes": [], "wisps": [], "splash": [], "rings": [], "drops": [], "heave": {}, "drips": [], "eye": Vector3(0, 60, -300), "eye_v": Vector3.ZERO, "tip": 0.0, "tip_v": 0.0,
		"place": m.mgr.main.prison_anew, "shown": {}, "end": -1.0, "sett": 0.0, "bed": null, "frame": 0}
	var low := Sheet.new()
	low.paint = _low
	low.show_behind_parent = true
	low.material = Anew.material()
	m.mgr.perils.add_child(low)
	low.position = mid
	G["low"] = low
	# (the shades on the stone fall on its paving alone; the blur of what comes down lies over them)
	for q in [["shades", _shades], ["blur", _blur]]:
		var n := Sheet.new()
		n.paint = q[1]
		n.show_behind_parent = true
		if q[0] == "shades":
			n.material = ShaderMaterial.new()
			n.material.shader = preload("res://scripts/act1/eye_on_stone.gdshader")
			Stone.tell(n.material)
		m.mgr.perils.add_child(n)
		n.position = mid
		G[q[0]] = n
	var air := Sheet.new()
	air.paint = _air
	air.z_index = 3
	air.material = Anew.material()
	m.mgr.stands.add_child(air)
	air.position = mid
	air.set_meta("mon", true)
	G["air"] = air
	var spill := Sheet.new()
	spill.paint = _gushes
	spill.material = ShaderMaterial.new()
	spill.material.shader = preload("res://scripts/act1/eye_gush.gdshader")
	m.mgr.stands.add_child(spill)
	spill.position = mid
	spill.set_meta("mon", true)
	G["spill"] = spill
	var pits := Sheet.new()
	pits.paint = _pit_front
	m.mgr.stands.add_child(pits)
	pits.position = mid
	pits.set_meta("mon", true)
	G["pits_"] = pits
	var swipe := Sheet.new()
	swipe.paint = _swipes
	m.mgr.stands.add_child(swipe)
	swipe.position = mid
	swipe.set_meta("mon", true)
	G["swipe_"] = swipe
	var lip := Sheet.new()
	lip.paint = _lips
	m.mgr.stands.add_child(lip)
	lip.set_meta("mon", true)
	G["lip_"] = lip
	var rub := Sheet.new()
	rub.paint = _broken_round
	rub.material = Anew.material()
	m.mgr.stands.add_child(rub)
	rub.set_meta("mon", true)
	G["rub_"] = rub
	var ray := Sheet.new()
	ray.paint = _ray
	ray.material = ShaderMaterial.new()
	ray.material.shader = preload("res://scripts/act1/eye_laser.gdshader")
	m.mgr.stands.add_child(ray)
	ray.position = mid
	ray.set_meta("mon", true)
	G["ray_"] = ray
	var runs := Sheet.new()
	runs.paint = _runs_out
	runs.show_behind_parent = true
	runs.material = ShaderMaterial.new()
	runs.material.shader = preload("res://scripts/act1/eye_run.gdshader")
	runs.material.set_shader_parameter("strokes", FenWater.strokes())
	Stone.tell(runs.material)
	m.mgr.perils.add_child(runs)
	runs.position = mid
	G["runs_"] = runs
	for q in [["bl", _belly_low, 0], ["ba", _belly_air, 3], ["black", _dark, 40]]:
		var n := Sheet.new()
		n.paint = q[1]
		n.z_index = q[2]
		n.visible = false
		if q[0] == "bl":
			n.show_behind_parent = true
			m.mgr.perils.add_child(n)
		else:
			n.set_meta("mon", true)
			m.mgr.stands.add_child(n)
		G[q[0]] = n
	want(["rise", "shut", "wreck", "bits"])


static func close() -> void:
	_unseen(false)
	if G.is_empty():
		return
	_no_evening(false)
	_clear(false)
	preload("res://scripts/shadows.gd").own_shades = false
	for k in ["low", "shades", "blur", "air", "spill", "pits_", "swipe_", "lip_", "rub_", "ray_", "runs_", "bed", "bl", "ba", "black", "sheet"]:
		if G.get(k) != null and is_instance_valid(G[k]):
			G[k].queue_free()
	for k in G["pics"]:
		if is_instance_valid(G["pics"][k]):
			if G["pics"][k].has_meta("twin") and is_instance_valid(G["pics"][k].get_meta("twin")):
				G["pics"][k].get_meta("twin").queue_free()
			G["pics"][k].queue_free()
	for k in G["limbs"]:
		for r in G["limbs"][k].runs + G["limbs"][k].flips + G["limbs"][k].rims:
			if is_instance_valid(r):
				r.queue_free()
	if G["place"] != null and is_instance_valid(G["place"]):
		G["place"].feast_light = {}
		G["place"].holes([], Vector4.ZERO, G["mid"])
		Stone.bitten([])
		G["place"].drunk(0.0)
	var gone_: Array = []
	for g in held.keys():
		if not gone_.any(func(o): return is_same(o, held[g])):
			gone_.append(held[g])
			Anew.let_go(held[g])
	held = {}
	G = {}
	if not Inside.own.is_empty():
		_out_of_him()


## (round and round)
const LOOPS := ["shut", "gape", "chew"]

## A picture shown this frame under a name of its own; where not named again it is hidden.
## (`ground`: so many dots under its place nothing of it is drawn: there is the stone it lies on)
static func put(name: String, group: String, k_: float, at: Vector3, deep := INF, over := false, alpha := 1.0, turned := false, ground := INF) -> void:
	var k := int(k_)
	var p := pic(group, k, over)
	if ground < INF and not p.is_empty() and float(p[1][6]) + float(p[1][4]) > ground:
		var cut: Array = (p[1] as Array).duplicate()
		cut[4] = maxf(1.0, floorf(ground - float(cut[6])))
		p = [p[0], cut, p[2]]
	var n: Pic = G["pics"].get(name)
	if p.is_empty():
		# (it comes: what was there stays a moment)
		if n != null:
			n.used = G["frame"]
		return
	if n == null:
		n = Pic.new()
		n.material = Anew.material()
		n.set_meta("mon", true)
		G["stands"].add_child(n)
		G["pics"][name] = n
	n.used = G["frame"]
	n.turned = turned
	var mid: Vector2 = G["mid"] + Vector2(0, G["tip"])
	var low := at
	var sway := 0.0
	if p[2].has("lays"):
		# (he rises, sinks and breathes from one of his pictures to the next without a step: `k_` may lie between two)
		var P: Array = man["groups"][group]["pics"]
		var here: Array = P[clampi(k, 0, P.size() - 1)]
		var next: Array = P[(k + 1) % P.size() if group in LOOPS else clampi(k + 1, 0, P.size() - 1)]
		low.y += lerpf(here[7], next[7], k_ - k)
		# (shut he is taller than open: he stands so much deeper, that the top of his head is seen)
		if G["f"].mode == "fight" and G["f"].mv.get("k", "") in ["eye", "laser", "drink"]:
			low.y -= {"rise": 46.0, "chew": 46.0, "split": lerpf(46.0, 14.0, clampf(k_ / 7.0, 0.0, 1.0)), "gape": 14.0, "spit": 14.0}.get(group, 0.0)
		sway = lerpf(here[8], next[8], k_ - k) + (float(G.get("wrench", 0.0)) if group == "maw" else 0.0)
		n.put(p, mid + on(low), mid.y + (at.z * 0.5 * DOT if deep == INF else deep * 0.5 * DOT), alpha, low, sway)
		if name == "him" and man["groups"][group].has("over") and group != "swallow":
			put("near", group, k_, at, at.z + 92.0, true, alpha)
	else:
		n.put(p, mid + on(at), mid.y + (at.z * 0.5 * DOT if deep == INF else deep * 0.5 * DOT), alpha)
	if name == "him":
		G["him_g"] = group
		n.set_meta("foot", (mid + on(Vector3(at.x, 0.0, at.z))).y)


static func limb(name: String, kind: String) -> Limb:
	var L: Limb = G["limbs"].get(name)
	if L == null:
		L = _limb(kind, G["stands"], G["mid"])
		G["limbs"][name] = L
	L.used = G["frame"]
	return L


## Whether there is paving under a place (lengths from the stone's middle).
static func paved(f, p: Vector3) -> bool:
	return absf(p.x) < 320.0 and absf(p.z) < 207.0 and f.holds_stone(Vector2(p.x / UNIT + 8.5, p.z / UNIT + 5.5), 0.0)


## NOTHING THROUGH AN EDGE. A limb's joints put right by the stone, wherever it still is: over it they lie on it, beside it they keep off its wall by their own
## thickness, and between the two it bends over the rim.
static func over_rim(f, P: PackedVector3Array, R: PackedFloat32Array) -> void:
	for i in N:
		var p := P[i]
		var r := R[i]
		var ox := absf(p.x) - 320.0
		var oz := absf(p.z) - 207.0
		if ox > r or oz > r or p.y > r:
			continue
		if ox < 0.0 and oz < 0.0:
			if f.holds_stone(Vector2(p.x / UNIT + 8.5, p.z / UNIT + 5.5), 0.0):
				P[i].y = maxf(p.y, r * 0.62)
			continue
		if not f.holds_stone(Vector2(clampf(p.x / UNIT + 8.5, 0.1, 16.9), clampf(p.z / UNIT + 5.5, 0.1, 10.9)), 0.0):
			continue
		# (beside it: out, till only its side touches the wall; the higher it is, the less, so that it comes round the rim)
		var out := Vector2(maxf(0.0, ox), maxf(0.0, oz))
		var far := out.length()
		var low := clampf(1.0 - p.y / maxf(1.0, r), 0.0, 1.0)
		if far < r * low:
			var push := r * low - far
			if ox > oz:
				P[i].x += push * signf(p.x)
			else:
				P[i].z += push * signf(p.z)
	# (where it leaves the stone: its first joint outside is over the rim still, so that it goes round the corner and not through it)
	for i in N - 1:
		var a := absf(P[i].x) < 320.0 and absf(P[i].z) < 207.0 and Stone.sett(Vector2(P[i].x / UNIT + 8.5, P[i].z / UNIT + 5.5))
		var b := absf(P[i + 1].x) < 320.0 and absf(P[i + 1].z) < 207.0 and Stone.sett(Vector2(P[i + 1].x / UNIT + 8.5, P[i + 1].z / UNIT + 5.5))
		if a == b:
			continue
		var o := i + 1 if a else i
		var n := i if a else i + 1
		if f.holds_stone(Vector2(P[n].x / UNIT + 8.5, P[n].z / UNIT + 5.5), 0.0):
			P[o].y = maxf(P[o].y, R[o] * 0.62)
	# (and nowhere between two joints does his middle dip into what is left of it, beside a bite)
	for i in N - 1:
		for q in 3:
			var c := P[i].lerp(P[i + 1], q / 3.0)
			if c.y <= 0.0 and paved(f, c):
				P[i].y = maxf(P[i].y, R[i] * 0.62)
				P[i + 1].y = maxf(P[i + 1].y, R[i + 1] * 0.62)


## Its joints laid: `P` places, `R` thickness, `U` under sides, 33 each.
static func lay(L: Limb, P: PackedVector3Array, R: PackedFloat32Array, U: PackedVector3Array, over := 0.0) -> void:
	if not G.get("inside", false):
		over_rim(G["f"], P, R)
	L.J.resize(N)
	for i in N:
		L.J[i] = Vector4(P[i].x, P[i].y, P[i].z, R[i])
	L.under = U
	L.mat.set_shader_parameter("J", L.J)
	L.mat.set_shader_parameter("D", U)
	L.mat.set_shader_parameter("mid", G["mid"] + Vector2(0, G["tip"]))
	L.mat.set_shader_parameter("edges", 0.0 if G.get("inside", false) else 1.0)
	L.mat.set_shader_parameter("bites", G.get("cuts", PackedVector4Array([Vector4.ONE, Vector4.ONE, Vector4.ONE, Vector4.ONE])))
	L.mat.set_shader_parameter("bitten", int(G.get("cut_n", 0)))
	L.mat.set_shader_parameter("isle", G.get("cut_isle", Vector4.ZERO))
	# (it flashes where the blow landed, no more of it)
	L.mat.set_shader_parameter("hurt", G["f"].struck)
	var where := 1.0
	if G["f"].mv.get("k", "") == "arm":
		var near := INF
		var o := W(G["hero"].x, G["hero"].y)
		for i in N:
			var d := Vector2(P[i].x - o.x, P[i].z - o.z).length()
			if d < near:
				near = d
				where = i / 32.0
	L.mat.set_shader_parameter("hurt_at", where)
	var n := L.runs.size()
	# (lying, an arm shows no end of a run: they lap one way from the water to its tip)
	var lies: bool = G["f"].mv.get("k", "") == "arm" and absf(P[20].y - P[8].y) < 40.0
	for c in n:
		var a := int(c * 32.0 / n)
		var b := mini(32, int((c + 1) * 32.0 / n) + 1)
		var way := (P[b] - P[a]).normalized()
		var toward := way.dot(Vector3(0, 0.5, C30)) if not lies else (P[32] - P[4]).normalized().dot(Vector3(0, 0.5, C30))
		var r: Run = L.runs[c]
		r.visible = true
		var z := (P[a].z + P[b].z) * 0.5 + R[a] * 0.35 + over
		# (each run laps over the next, but where it comes at us)
		r.position = Vector2(G["mid"].x, G["mid"].y + G["tip"] + z * 0.5 * DOT + (n - c) * (0.9 if toward < 0.25 else -0.9)).round()
		var w := 0 if toward < 0.25 else 1
		if r.way != w:
			r.way = w
			r.queue_redraw()
	# (its edge under all of it, as far back as the furthest piece of it stands)
	var back := INF
	for c in n:
		back = minf(back, L.runs[c].position.y)
	for k in ["J", "D", "mid", "edges", "bites", "bitten", "isle"]:
		L.rim.set_shader_parameter(k, L.mat.get_shader_parameter(k))
	for c in n:
		var r: Run = L.rims[c]
		r.visible = true
		r.position = Vector2(L.runs[c].position.x, back - 1.0)
		if r.way != L.runs[c].way:
			r.way = L.runs[c].way
			r.queue_redraw()
	if L.flip != null:
		for k in ["J", "D", "mid"]:
			L.flip.set_shader_parameter(k, L.mat.get_shader_parameter(k))
		L.flip.set_shader_parameter("clock", G["t"])
		for c in n:
			var r: Run = L.flips[c]
			if not is_instance_valid(r):
				continue
			# (where the stone is: left at the world's corner, it was never in the picture, and none of it was drawn)
			r.position = G["mid"].round()
			# (what is mirrored under the stone, or so deep that nothing is seen of it, is not drawn)
			var i0 := int(c * 32.0 / n)
			var i1 := mini(32, int((c + 1) * 32.0 / n) + 1)
			var a: Vector4 = L.J[i0]
			var b: Vector4 = L.J[i1]
			var under: bool = maxf(absf(a.x), absf(b.x)) < 300.0 and maxf(absf(a.z), absf(b.z)) < 200.0 and G.get("out", []).is_empty()
			r.visible = not G.get("inside", false) and not under and minf(a.y - a.w, b.y - b.w) < 230.0 and maxf(a.y + a.w, b.y + b.w) > SEA
			if r.way != L.runs[c].way:
				r.way = L.runs[c].way
				r.queue_redraw()


# --- every frame ---

static func show(m, S: Vector2, f, dt: float, hero) -> void:
	if f.mode == "idle":
		return
	if G.is_empty() or G["f"] != f:
		open(m, S, f)
	G["hero"] = F.world_to_stone(S, hero.world.x, hero.world.y)
	_step(f, dt)


static func _step(f, dt: float) -> void:
	G["frame"] += 1
	G["t"] += dt
	G["dt"] = dt
	G["tip_v"] += (-float(G["tip"]) * 240.0 - float(G["tip_v"]) * 12.0) * dt
	G["tip"] = float(G["tip"]) + float(G["tip_v"]) * dt
	if f.mode != "fight" or f.mv.get("k", "") != "laser":
		G["rose"] = 0.0
		G["sears"] = Vector4.ZERO
	var inside: bool = f.mode == "belly" or (f.mode == "won" and not Inside.now.is_empty())
	want(_wants(f))
	G["inside"] = inside
	_no_evening(inside)
	_heaves(dt)
	if G.get("unseen_", false) and f.mode != "swallow" and _black(f) < (0.72 if f.mode == "won" else 0.97):
		_unseen(false)
	elif f.mode == "won" and _black(f) >= 0.72:
		# (it is black: his blade does not shine through it)
		_unseen(true)
	if inside:
		_stomach(f, dt)
	else:
		_body(f, dt)
		_wrecks(f)
		_splashes(dt)
	_flying(dt, f)
	for k in G["pics"]:
		if G["pics"][k].used != G["frame"]:
			G["pics"][k].visible = false
	for k in G["limbs"]:
		if G["limbs"][k].used != G["frame"]:
			G["limbs"][k].set_on(false)
	_place(f, dt, inside)
	_light(dt)
	if FenWater.ON:
		_waters(f, inside)
	for k in ["low", "shades", "blur"]:
		G[k].visible = not inside
		G[k].queue_redraw()
	G["runs_"].visible = not inside and not G.get("runs", []).is_empty()
	G["runs_"].queue_redraw()
	var air0 = G["place"].get("_air") if is_instance_valid(G["place"]) else null
	if air0 != null and is_instance_valid(air0):
		air0.visible = not inside
	G["bl"].visible = inside
	G["ba"].visible = inside
	if inside:
		G["bl"].queue_redraw()
		G["ba"].queue_redraw()
	var dark: float = _black(f)
	G["black"].visible = dark > 0.0
	G["black"].set_meta("k", dark)
	G["black"].queue_redraw()
	G["air"].queue_redraw()
	G["spill"].queue_redraw()
	G["pits_"].visible = not inside and not G.get("pits", []).is_empty()
	G["pits_"].queue_redraw()
	G["swipe_"].visible = f.mode == "fight" and f.mv.get("k", "") == "eye" or f.mode == "belly" and f.belly != null and not f.belly.spent and f.belly.eye in ["strike", "stuck"]
	G["swipe_"].queue_redraw()
	var in_it: bool = f.mode == "belly" and f.belly != null and not f.belly.spent and not G.get("dent", {}).is_empty() and (f.belly.eye == "stuck" or f.belly.eye == "up" and float(f.belly.eye_t) < 0.10)
	G["lip_"].visible = in_it and G["dent"]["in"] == "flesh"
	G["rub_"].visible = in_it and G["dent"]["in"] != "flesh"
	G["rub_"].queue_redraw()
	G["lip_"].queue_redraw()
	G["ray_"].visible = f.mode == "fight" and f.mv.has("ray") or f.mode == "belly" and G.has("bray")
	G["ray_"].queue_redraw()


## The pictures his next moves need (fetched behind the game, so that none is waited for).
static func _wants(f) -> Array:
	var k: String = f.mv.get("k", "")
	if f.mode == "comes":
		return f.mv["scene"].wants()
	if f.mode == "belly":
		return ["room", "wreck", "melt", "drowned", "gullet", "peel"]
	if f.mode == "swallow":
		return ["swallow", "room", "wreck", "drowned", "gullet"]
	if f.mode == "won":
		return ["melt", "gape", "wreck", "bits", "peel"] + (["room", "gullet", "drowned"] if not Inside.now.is_empty() else [])
	if k == "close":
		return ["wreck", "bits", "swallow"]
	if k == "drink":
		return ["wreck", "bits", "bed", "rise", "split", "gape", "surge"]
	var out := ["wreck", "bits", "rise", "split", "gape"]
	# (and what they have in common with his entrance's: how he bursts up, how he shuts: one file, front.bin)
	out += ["looms", "shut", "maw", "piece"]
	if k in ["", "arm", "spit"]:
		out += ["chew", "spit"]
	if k in ["", "arm", "eye", "laser"]:
		out += ["spit", "lash"]
	if k == "bite" or k == "jam":
		return ["wreck", "bits", "maw", "piece"]
	if k == "rake":
		return ["wreck", "bits", "rakel" if f.side < 0 else "raker"] + (["roll", "held"] if not f.wrecks.is_empty() or f.mv.get("jam", false) else [])
	if f.ph == 2:
		out.erase("chew")
	return out


# --- his body ---

static func _body(f, dt: float) -> void:
	var M: Dictionary = f.mv
	# (his entrance, boss_cines/eye_anew.gd: what is seen of him is told there)
	if f.mode == "comes":
		M["scene"].draw_him(dt)
		return
	if f.mode == "swallow":
		_swallows(f, dt)
		return
	if f.mode == "won":
		_melts(f, dt)
		return
	if G.has("after") and (M.is_empty() or M.get("k", "") != "jam"):
		var x: float = (float(G["t"]) - float(G["after"]["from"]) - 0.16) / 0.40
		if x >= 1.0 or f.mode != "fight" or (not M.is_empty() and float(M["t"]) >= 0.0 and M["k"] != "arm"):
			G.erase("after")
		else:
			var d_ := _maw_down(clampf(x, 0.0, 1.0))
			var at_ := _maw_at(G["after"]["site"])
			G["wrench"] = 0.0
			G["went"] = G["t"]
			G["dark_"] = true
			put("him", "maw", d_[0], at_ + Vector3(0, float(d_[1]), 0), at_.z - 40.0)
	if M.is_empty() or f.mode != "fight":
		return
	var t: float = M["t"]
	if t < 0.0:
		return
	# (going under, the water closes over him)
	var under_: float = {"spit": 0.0, "eye": 0.0, "laser": 0.0, "rake": 0.0}.get(M["k"], -1.0)
	if under_ == 0.0 and not M.has("dived"):
		var E_: Dictionary = Feast.EYE
		var S_: Dictionary = Feast.SPIT
		var from_: float = float(M["hit"]) + float(E_["stuck"]) + float(E_["back"]) if M["k"] == "eye" else float(M["home"]) + float(Feast.LASER["back"]) if M["k"] == "laser" else (float(S_["rise"]) + float(S_["chew"]) + float(S_["split"]) + float(S_["throw"]) + float(S_["end"]) if M["k"] == "spit" else float(M["shuts"]) + (float(Feast.JAM["stay"]) if M.get("jam", false) else 0.0) + float(Feast.RAKE["shut"]) + float(Feast.RAKE["rest"]))
		var here_: Vector3 = M["here"] if M.has("here") else W(M["u"], FRONT_V) if M.has("u") else rake_at(f.side)
		if t > from_ + 0.10 and not M.has("closes"):
			M["closes"] = true
			for i in 3:
				ring(here_, 170.0, 0.9 - 0.2 * i, 0.12 * i)
		if t > from_ + Feast.DIVE * 0.62:
			M["dived"] = true
			heave(here_ + Vector3(-30.0, 0, 20.0), "down")
			G["went"] = G["t"]
			G["dark_"] = false
	match M["k"]:
		"arm":
			_the_arm(f, M, t)
		"bite":
			_bites(f, M, t - float(Feast.BITE["warn"]), dt)
		"jam":
			_jammed(f, M, t, dt)
		"spit":
			_spits(f, M, t, dt)
		"eye":
			_lashes(f, M, t, dt)
		"laser":
			_burns(f, M, t, dt)
		"rake":
			_rakes(f, M, t, dt)
		"drink":
			_drinks(f, M, t, dt)


# --- all of his head up behind the stone ---

## HOW HE STANDS THERE. Shut, his middle is so far behind the stone that open water is seen between them (`BEHIND`); the further he opens, the nearer he may come; and shut he is
## taller, and stands so much deeper (`DEEPER`). How far each picture's front reaches before his middle where the water cuts it: tools/eye6/near.py, on the raw pictures.
const EDGE := -292.0
const AFAR := -376.0
const DEEPER := 36.0
const BEHIND := -470.0
const OPENS := [5.0, 11.0, 15.0, 20.0, 26.0, 33.0, 41.0, 49.0, 56.0, 62.0, 67.0]
const NEARS := [170.0, 163.0, 154.0, 144.0, 142.0, 111.0, 101.0, 88.0, 85.0, 69.0, 58.0]
static func _near_by(open_: float) -> float:
	var i := 0
	while i < OPENS.size() - 2 and open_ > float(OPENS[i + 1]):
		i += 1
	return minf(AFAR, EDGE - lerpf(NEARS[i], NEARS[i + 1], clampf((open_ - float(OPENS[i])) / (float(OPENS[i + 1]) - float(OPENS[i])), 0.0, 1.0)))


const SPIT_OPEN := [6.0, 6.5, 7.0, 7.5, 8.0, 13.0, 20.0, 28.0, 40.0, 52.0, 62.0, 68.0, 70.0, 68.0, 65.0, 62.0, 60.0]
const SPIT_NEAR := [165.0, 157.0, 146.0, 155.0, 156.0, 144.0, 133.0, 75.0, 76.0, 88.0, 86.0, 81.0, 80.0, 81.0, 84.0, 81.0, 86.0]
static func _deep_by(open_: float) -> float:
	return -DEEPER * (1.0 - sm(36.0, 65.0, open_))


## WATER FALLS FROM THE UNDER EDGES of what hangs over on him (tools/eye6/hang.py).
static func _sheds(at: Vector3, open_: float, many: int, how := "") -> void:
	if not man.has("hangs") or (how != "" and not man["hangs"].has(how)):
		return
	var L: Array = man["hangs"][how if how != "" else ("shut" if open_ < 14.0 else ("half" if open_ < 40.0 else "open"))]
	for q in many:
		if G["drips"].size() > 80:
			return
		var p: Array = L[randi() % L.size()]
		var from := Vector3(at.x + float(p[0]) + randf_range(-4, 4), at.y + float(p[1]), at.z + float(p[2]))
		if from.y > SEA + 16.0:
			G["drips"].append({"p": from, "l": randf_range(14.0, 46.0), "t": 0.0, "v": 0.0})


## THE WATER ROUND HIM does not rest while he stands in it: one ring round him while he is shut, one round each half when they are apart.
static func _ripples(at: Vector3, open_: float, strong: float) -> void:
	if open_ < 30.0:
		ring(Vector3(at.x, 0.0, at.z), 188.0, strong)
	else:
		for s_ in [-1.0, 1.0]:
			ring(Vector3(at.x + s_ * 172.0, 0.0, at.z - 40.0), 146.0, strong)
		ring(Vector3(at.x + 14.0, 0.0, at.z + 20.0), 46.0, strong * 0.9)


## Splinters of the wood he has between his teeth.
static func _wood(at: Vector3, v: Vector3, big: float) -> void:
	_crumb(at, v, big)
	if not G["crumbs"].is_empty():
		G["crumbs"][-1]["w"] = randf()


## A plank of it.
static func _plank(at: Vector3, v: Vector3) -> void:
	if G["fly"].size() < 90:
		G["fly"].append({"p": at, "v": v, "k": 0, "plank": true, "t": 0.0, "s": randf(), "b": 0})


## HE SPITS WHAT HE DOES NOT LIKE. Shut he bursts up through the swamp; three crunches on it, one side and then the other, splinters flying; it will not go down: he rears back, away
## from the stone, and strains, it comes up in him, his jaws give, his light in the crack; and he is thrown forward, wide open over the water, and it flies out in a gush of the swamp.
## Then his jaws go to, and he is gone. (His eye stays down in him: it has a move of its own.)
const WHIP := 1.0 / 30.0 + 0.001
const CRUNCH := [0.14, 0.52, 0.79]
static func _spits(f, M: Dictionary, t: float, dt: float) -> void:
	var S: Dictionary = Feast.SPIT
	var a: float = S["rise"]
	var b: float = a + float(S["chew"])
	var c: float = b + float(S["split"])
	var d: float = c + float(S["throw"])
	var e: float = d + float(S["end"])
	var whip := d - WHIP
	var g := "shut"
	var k := 0
	var open_ := 8.0
	var lift := 0.0
	var aside := 0.0
	var z := BEHIND
	var lit := 0.0
	if t < a:
		var q := t / a
		lift = -440.0 * pow(1.0 - q, 1.6) + 13.0 * sm(0.72, 1.0, q)
	if t >= a - 0.06 and t < b:
		# (down on it at `CRUNCH`, when one hears it: assets/sound/eyf_chew_1.mp3)
		var n := 0
		while n < 2 and t > a + float(CRUNCH[n]) + (float(CRUNCH[n + 1]) - float(CRUNCH[n])) * 0.42:
			n += 1
		var x := t - a - float(CRUNCH[n])
		g = "chew"
		k = (4 if n == 1 else 0) + (0 if x < -0.20 else (1 if x < -0.15 else (2 if x < -0.045 else (3 if x < 0.0 else 0))))
		open_ = [5.0, 11.0, 18.0, 10.0][k % 4]
		lift = 13.0 * (1.0 - sm(a, a + 0.12, t)) * sm(0.72, 1.0, t / a) + 15.0 * sm(-0.20, -0.06, x) * (1.0 - sm(-0.05, 0.0, x)) - 20.0 * sm(-0.03, 0.02, x) * (1.0 - sm(0.03, 0.20, x))
		aside = 6.0 * sin(t * 92.0) * sm(0.0, 0.015, x) * (1.0 - sm(0.05, 0.22, x))
		lit = 0.16 * sm(-0.19, -0.10, x) * (1.0 - sm(-0.05, 0.0, x))
		if x >= 0.0 and int(M.get("bit", 0)) <= n:
			# (down on it: it splinters)
			M["bit"] = n + 1
			G["tip_v"] = float(G["tip_v"]) + 34.0
			ring(Vector3(x_of(M), 0.0, BEHIND), 190.0, 0.95)
			for i in 34:
				var up_ := randf_range(40.0, 200.0)
				_wood(Vector3(x_of(M) + randf_range(-52, 52) - 14.0, up_, BEHIND + 150.0 - up_ * 0.35), Vector3(randf_range(-340, 340), randf_range(60, 460), randf_range(60, 400)), 1.8 + 7.0 * pow(randf(), 2.2))
			for i in 3:
				_plank(Vector3(x_of(M) + randf_range(-40, 20), randf_range(70, 170), BEHIND + 120.0), Vector3(randf_range(-260, 260), randf_range(170, 420), randf_range(60, 260)))
			drops(Vector3(x_of(M), 40.0, BEHIND + 120.0), 9, 60.0, 190.0)
	elif t >= b and t < whip:
		g = "spit"
		if t < c:
			var q := (t - b) / (c - b)
			k = mini(4, int(pow(q, 0.8) * 5.0))
			lift = 30.0 * sm(0.0, 1.0, q)
		else:
			k = 5 + mini(2, int((t - c) / (whip - c) * 3.0))
			lift = 30.0 + 8.0 * sm(c, whip, t)
		var hard := sm(b + 0.12, whip, t)
		z -= 14.0 * sm(b, c, t)
		aside = (1.0 + 3.2 * hard) * sin(t * 81.0) * hard
		lit = 0.62 * sm(b + 0.2, whip, t)
	elif t >= whip and t < d:
		# (from there to the throw in two pictures of a film; what he had in him leaves him while his head is fastest, and that goes on forward after it)
		g = "spit"
		var q := (t - whip) / WHIP
		k = 8 if q < 0.45 else 9
		lift = lerpf(38.0, 14.0, q)
		lit = 0.70
	elif t >= d and t < e:
		var q := t - d
		lit = 0.8
		if q < 0.34:
			g = "spit"
			k = 10 if q < 0.016 else (11 if q < 0.05 else (12 if q < 0.13 else 13 + mini(3, int((q - 0.13) / 0.055))))
		else:
			g = "gape"
			k = int(fmod(G["t"] * 8.0, 8.0))
			open_ = 58.0
		lift = lerpf(6.0, -26.0, sm(0.0, 0.07, q)) * (1.0 - sm(0.10, 0.46, q))
	elif t >= e:
		# (his jaws go to as he sinks)
		var q := (t - e) / Feast.DIVE
		if q < 0.40:
			var n := int(roundf(lerpf(14.0, 1.0, pow(q / 0.40, 1.5))))
			g = "looms"
			k = 54 + n
			open_ = TORN[n]
		lift = -440.0 * pow(clampf((q - 0.18) / 0.82, 0.0, 1.0), 1.5)
		lit = 0.8 * (1.0 - sm(0.0, 0.34, q))
	if g == "spit":
		open_ = SPIT_OPEN[k]
		if k >= 8:
			# (thrown forward: as near as he may come, open water before him always)
			z = minf(lerpf(BEHIND - 14.0, AFAR, sm(0.0, 0.62, (t - whip) / WHIP)), EDGE - float(SPIT_NEAR[k]))
	elif t >= d:
		z = _near_by(open_) - 8.0
	var at := Vector3(x_of(M) + aside, _deep_by(open_) + lift, z)
	M["here"] = Vector3(x_of(M), 0.0, z)
	# (where his throat opens: with the way he leans)
	var lean: float = 0.0 if g != "spit" else float([-0.02, -0.10, -0.18, -0.25, -0.30, -0.32, -0.33, -0.32, -0.17, 0.06, 0.27, 0.44, 0.53, 0.44, 0.31, 0.19, 0.11][k])
	var mouth := at + Vector3(0.0, 128.0, 20.0 + 190.0 * lean)
	M["mouth"] = mouth
	put("him", g, k, at)
	G["lamp"] = Vector4(at.x, at.y + 140.0, at.z + 26.0 + 120.0 * lean, lit * EYE_LIT)
	G["lamp_n"] = G["frame"]
	# --- what he has in him: up out of the water in his throat, that runs off it; the water cuts it off as it does him ---
	if t >= c - 0.12 and t < d:
		var kind: int = {"wagon": 0, "ram": 1, "mast": 2}[M["what"]]
		var q := (t - whip) / WHIP
		var up_ := lerpf(-125.0, 14.0, sm(c - 0.12, whip, t)) if t < whip else lerpf(24.0, mouth.y, q * q)
		var p := Vector3(at.x + (3.0 * sin(t * 47.0) if t < whip else 0.0), up_, lerpf(at.z + 34.0, mouth.z, sm(whip, d, t)))
		put("spat", "wreck", 3 + kind + (12 if t >= whip else 0), p, at.z + 60.0)
		M["pours"] = float(M.get("pours", 0.0)) - dt
		if M["pours"] <= 0.0:
			M["pours"] = 0.07
			ring(Vector3(p.x, 0.0, p.z), 56.0, 1.0, 0.0, true)
		for i in 4:
			if up_ > -70.0 and G["drips"].size() < 90:
				G["drips"].append({"p": p + Vector3(randf_range(-66, 66), randf_range(-24, 26), 22.0), "l": randf_range(16.0, 44.0), "t": 0.0, "v": 0.0})
	# --- the water of it ---
	if t > 0.16:
		_sheds(at, open_, 4 if t < a + 0.15 else (1 if randf() < 0.45 else 0))
		M["stir"] = float(M.get("stir", 0.0)) - dt
		if M["stir"] <= 0.0 and t < e:
			M["stir"] = 0.16 if t < a + 0.1 else 0.5
			_ripples(at, open_, 1.0 if t < a + 0.1 else 0.62)


static func x_of(M: Dictionary) -> float:
	return (float(M["u"]) - 8.5) * UNIT


## (how far he is open in the last eighteen of his `looms`: he tears; read back, he shuts)
const TORN := [6.0, 8.0, 11.0, 15.0, 20.0, 26.0, 33.0, 41.0, 49.0, 56.0, 62.0, 66.0, 67.0, 65.0, 62.0, 60.0, 58.0, 58.0]


## HIS TONGUE AS IN THE APPROVED PICTURE: out of the water under his eye, thick, to the left in one bow, up behind it; never a heap of it. `grown` 0 to 1: how far it is up.
static func _neck(eye: Vector3, grown: float, over: float, t: float) -> void:
	var L := limb("tongue", "tongue")
	var W0 := [Vector3(18, -78, 2), Vector3(13, -33, 7), Vector3(1, 3, 13), Vector3(-21, 32, 19), Vector3(-46, 61, 23), Vector3(-53, 92, 27), Vector3(-34, 121, 32), Vector3(-4, 148, 50)]
	var base_ := Vector3(eye.x + 4.0, 0.0, eye.z - 66.0)
	var tall := clampf((eye.y + 78.0) / 226.0, 0.05, 1.3)
	var Q := []
	for i in W0.size():
		var w0: Vector3 = W0[i]
		var u := i / 7.0
		Q.append(Vector3(base_.x + w0.x * lerpf(0.4, 1.0, grown) + (7.0 * sin(t * 1.9 + u * 3.0)) * sin(u * PI), -78.0 + (w0.y + 78.0) * tall, base_.z + w0.z))
	Q[7] = eye + Vector3(0, 0, -14.0)
	var P := PackedVector3Array()
	var R := PackedFloat32Array()
	var U := PackedVector3Array()
	for i in 33:
		var g := i / 32.0 * 7.0
		var k := mini(6, int(g))
		P.append((Q[k] as Vector3).cubic_interpolate(Q[k + 1], Q[maxi(0, k - 1)], Q[mini(7, k + 2)], g - k))
		R.append(lerpf(40.0, 22.0, pow(i / 32.0, 0.8)))
		U.append(Vector3(0, -0.4, 1))
	lay(L, P, R, U, over)
	G["tongue"] = P


## The tongue from his mouth to where the eye is, S-bent; `root` where it comes out of his throat.
static func _tongue(e: Vector3, root: Vector3, slack: float, t: float, arch := 1.0, over := 26.0, name := "tongue", torn := false, way: Array = [], thick := 1.0, limp := 0.0) -> void:
	var L := limb(name, "tongue")
	var d := e - root
	var side := signf(d.x) if absf(d.x) > 20.0 else 1.0
	var high := maxf(0.0, 150.0 - e.y) * 0.75 * arch
	var p1 := root + Vector3(-side * 46.0 * slack, 96.0 * arch + 0.4 * high, 18.0)
	var p2 := root.lerp(e, 0.42) + Vector3(-side * 74.0 * slack + sin(t * 1.9) * 12.0, 96.0 * arch + high, 10.0)
	var p3 := root.lerp(e, 0.74) + Vector3(side * 52.0 * slack + sin(t * 1.9 + 1.4) * 9.0, 58.0 * arch + high * 0.8, 0.0)
	var Q: Array = [root, p1, p2, p3, e] if way.is_empty() else way
	var last := Q.size() - 1
	var P := PackedVector3Array()
	var R := PackedFloat32Array()
	var U := PackedVector3Array()
	P.resize(N)
	R.resize(N)
	U.resize(N)
	var far := PackedFloat32Array([0.0])
	for i in last:
		far.append(far[i] + (Q[i] as Vector3).distance_to(Q[i + 1]))
	for i in N:
		var g := i / 32.0 * last
		if limp > 0.0:
			# (lying, its joints are evenly apart)
			var q := 0
			while q < last - 1 and far[q + 1] < far[last] * i / 32.0:
				q += 1
			g = q + clampf((far[last] * i / 32.0 - far[q]) / maxf(1.0, far[q + 1] - far[q]), 0.0, 1.0)
		var k := mini(last - 1, int(g))
		var x := g - k
		var a: Vector3 = Q[maxi(0, k - 1)]
		var b: Vector3 = Q[k]
		var c: Vector3 = Q[k + 1]
		var z: Vector3 = Q[mini(last, k + 2)]
		P[i] = b.cubic_interpolate(c, a, z, x)
		R[i] = lerpf(46.0, 25.0, pow(i / 32.0, 0.7)) * thick
		if torn:
			# (headless: it runs out in a torn end)
			R[i] *= 1.0 - 0.72 * pow(maxf(0.0, i / 32.0 - 0.80) / 0.20, 1.6) + 0.10 * sin(i * 2.3) * sm(0.8, 0.95, i / 32.0)
		U[i] = Vector3(0, -0.4, 1) if limp <= 0.0 else Vector3(0, -1, 0.05)
	L.mat.set_shader_parameter("limp", limp)
	L.rim.set_shader_parameter("limp", limp)
	if L.flip != null:
		L.flip.set_shader_parameter("limp", limp)
	lay(L, P, R, U, over)
	G["tongue"] = P


## THE EYE on its end: which of its pictures looks that way.
static func _great(e: Vector3, look_at: Vector3, how: String, name := "great", deep := INF, alpha := 1.0, ground := INF) -> void:
	var d := (look_at - e).normalized()
	# (he turns to him a little further than he must: one sees at once whom he looks at)
	var yaw := atan2(d.x * 1.8, maxf(0.15, d.z + 0.5))
	var L: Dictionary = man["looks"]
	var best := 0
	for i in L["yaw"].size():
		if absf(float(L["yaw"][i]) - yaw) < absf(float(L["yaw"][best]) - yaw):
			best = i
	var row := 1 if d.y > -0.55 else 2
	if d.y > -0.15:
		row = 0
	var k := row * 7 + best
	match how:
		"thin":
			k = 31 + best
		"narrow":
			k = 24 + best
		"stuck":
			k = 38 if look_at.x < e.x else 40
		"hurt":
			k = 39 if look_at.x < e.x else 41
		"shut":
			k = 23
		"half":
			k = 22
	put(name, "eye", k, e, e.z + 74.0 if deep == INF else deep, false, alpha, false, ground)
	if float(G.get("rose", 0.0)) > 0.0 and G["pics"].has(name):
		G["pics"][name].blush(G["rose"])
	# (his light goes out from where he looks, a little before his eye; half shut it is half; shut it is out)
	var f := Vector3(sin(yaw * 0.72), 0.55, cos(yaw * 0.72)).normalized()
	G["lamp"] = Vector4(e.x + f.x * 100.0, e.y + f.y * 60.0 - 10.0, e.z + f.z * 100.0, {"shut": 0.0, "half": 0.75, "thin": 1.25, "hurt": 0.7}.get(how, 1.0) * EYE_LIT)
	G["lamp_n"] = G["frame"]


## HIS LIGHT, told to all it falls on, when all of him is where he is in this frame. No eye to be seen: it is down in his throat, and shines up out of his open mouth;
## he is shut or under the water: there is none on him.
const EYE_LIT := 0.75
const THROAT := {"gape": 0.8, "split": 0.55, "spit": 0.8}
static func _light(dt: float) -> void:
	var L: Vector4 = G.get("lamp", Vector4.ZERO)
	if G.get("lamp_n", -1) != G["frame"]:
		var him: Pic = G["pics"].get("him")
		var w := 0.0
		if G["f"].mode == "swallow":
			# (his light is his eye's alone: none before it is seen)
			w = 0.0
		elif him != null and him.visible and him.own != null and not G.get("inside", false):
			# (in his entrance his light is his eye's alone: none before it is seen, none when his jaws have shut over it)
			w = float(THROAT.get(G.get("him_g", ""), 0.0)) if G["f"].mode != "comes" else 0.0
			if w > 0.0:
				var at: Vector3 = him.own.get_shader_parameter("at")
				L = Vector4(at.x, maxf(at.y, -40.0) + 210.0, at.z + 20.0, L.w)
		L.w = move_toward(L.w, w * EYE_LIT, dt * 4.0)
	G["lamp"] = L
	var cuts: PackedVector4Array = G.get("cuts", PackedVector4Array([Vector4.ONE, Vector4.ONE, Vector4.ONE, Vector4.ONE]))
	var runs := _streams(G["f"])
	# (THE WATER WHERE IT IS NOW, lifted or hollowed: all of him is cut off at it)
	var hill_: Vector4 = G.get("hill", Vector4.ZERO)
	hill_ = Vector4(hill_.x, hill_.y, hill_.z / (C30 * DOT), float(G.get("hill_r", 1.0)))
	# (his eye lies on the stone: that has his light; a little of it comes up on him and on what he holds, none to the water beside and under it)
	var lies_: bool = G["f"].mode == "fight" and (G["f"].mv.get("k", "") == "jam" or G["f"].mv.get("k", "") == "rake" and G["f"].mv.get("jam", false) and float(G["f"].mv["t"]) > float(G["f"].mv["shuts"]) + 0.25)
	var lie := 1.0 if lies_ else 0.0
	if G["f"].mode == "fight" and G["f"].mv.get("k", "") == "eye":
		var h_: float = G["f"].mv["hit"]
		var t_: float = G["f"].mv["t"]
		lie = sm(h_ - 0.08, h_, t_) * (1.0 - sm(h_ + float(Feast.EYE["stuck"]) + 0.02, h_ + float(Feast.EYE["stuck"]) + 0.2, t_))
	elif G["f"].mode == "fight" and G["f"].mv.get("k", "") == "laser":
		var fell_: float = float(G["f"].mv["ends"]) + float(Feast.LASER["fall"])
		lie = sm(fell_ - 0.12, fell_, G["f"].mv["t"]) * (1.0 - sm(float(G["f"].mv["home"]) + 0.02, float(G["f"].mv["home"]) + 0.2, G["f"].mv["t"]))
	var on_him := Vector4(L.x, L.y, L.z, L.w * lerpf(1.0, 0.22, lie))
	var rose_: float = G.get("rose", 0.0)
	var sears_: Vector4 = G.get("sears", Vector4.ZERO)
	for k in G["pics"]:
		var n = G["pics"][k]
		if n.visible and n.own != null:
			n.own.set_shader_parameter("rose", rose_)
			# (what he holds is wood: in his gold it would be wire)
			n.own.set_shader_parameter("eye", on_him if not (lies_ and str(k).begins_with("wreck") or str(k).begins_with("ate") and G["f"].mode == "belly" and G["f"].belly.eye in ["strike", "stuck", "up"] and G["f"].belly.timber) else Vector4.ZERO)
			if G["f"].mode == "fight" and G["f"].mv.get("k", "") == "rake" and str(k).begins_with("wreck"):
				# (close by his eye a wagon in all his gold would be a wagon of wire)
				n.own.set_shader_parameter("eye", Vector4.ZERO)
			n.own.set_shader_parameter("t", G["t"])
			n.own.set_shader_parameter("hill", hill_)
			n.own.set_shader_parameter("run", runs if k in ["him", "near"] else 0.0)
			n.own.set_shader_parameter("runs_down", float(G.get("wax", 0.0)) if k in ["him", "near"] else 0.0)
			n.own.set_shader_parameter("hurt", G["f"].struck if k in ["him", "near"] and float(G["end"]) < 0.0 else 0.0)
			n.own.set_shader_parameter("bites", cuts)
			n.own.set_shader_parameter("bitten", int(G.get("cut_n", 0)))
			n.own.set_shader_parameter("isle", G.get("cut_isle", Vector4.ZERO))
			n.own.set_shader_parameter("bare", 1.0 if G.get("inside", false) else 0.0)
			n.own.set_shader_parameter("paler", int(G.get("paler", 0)) if lies_ and str(k).begins_with("wreck") else (1 if G["f"].mv.get("k", "") == "rake" and (str(k).begins_with("wreck") or str(k) == "held" and G["f"].side < 0) else 0))
			n.own.set_shader_parameter("inside", 1.0 if G.get("inside", false) else 0.0)
	for k in G["limbs"]:
		var q: Limb = G["limbs"][k]
		q.mat.set_shader_parameter("eye", L)
		q.mat.set_shader_parameter("clock", G["t"])
		q.mat.set_shader_parameter("rose", rose_)
		q.mat.set_shader_parameter("hill", hill_)
		q.mat.set_shader_parameter("run", runs if k == "arm" else 0.0)
		q.mat.set_shader_parameter("inside", 1.0 if G.get("inside", false) else 0.0)
		for k_ in ["clock", "hill", "inside"]:
			q.rim.set_shader_parameter(k_, q.mat.get_shader_parameter(k_))
		if q.flip != null:
			q.flip.set_shader_parameter("eye", L)
	var P = G["place"]
	if P != null and is_instance_valid(P):
		for m in P._seas:
			m.set_shader_parameter("lamp", Vector4(L.x, L.y, L.z, 0.0 if G.get("inside", false) else L.w))
			m.set_shader_parameter("falls", 1.0 - lie)
			m.set_shader_parameter("rose", rose_)
			m.set_shader_parameter("sears", sears_)


## How much of the swamp still runs off him: all of it as he comes out, most of it gone half a second later.
## (when he rises in his entrance: boss_cines/eye_anew.gd LOOM)
const LOOM := 7.62
static func _streams(f) -> float:
	if f.mode == "swallow":
		return 1.0 - 0.85 * sm(0.4, 1.0, f.ph_t) - 0.15 * sm(1.0, 1.9, f.ph_t)
	if f.mode == "comes":
		# (his entrance: all the while he rises, and a little longer)
		var s_: float = f.mv["scene"].t
		return sm(LOOM, LOOM + 0.2, s_) * (1.0 - 0.8 * sm(LOOM + 1.7, LOOM + 2.4, s_) - 0.2 * sm(LOOM + 2.4, LOOM + 3.4, s_))
	if f.mode != "fight" or f.mv.is_empty():
		return 0.0
	var out: float = {"bite": float(Feast.BITE["warn"]) + 0.12, "jam": 0.2, "arm": 0.45, "close": 9.0}.get(f.mv["k"], 0.42)
	var t: float = float(f.mv["t"]) - out
	return 1.0 - 0.80 * sm(0.05, 0.5, t) - 0.20 * sm(0.5, 1.5, t)


## HIS EYE STRIKES ON ITS TONGUE. He bursts up shut and tears open; it comes up out of his throat as it did when he first came, and looks for the hero. He gathers himself: his jaws draw
## together and rear back, his tongue is a drawn bow, the eye stands high over his crown. Then he is thrown wide open and forward, the tongue goes over from its root to its end, and the eye
## comes down on the stone, last and fastest, where the hero stood: into the paving to its lids. It is stuck. He pulls, all of him against his own tongue; again, harder; at the third it
## comes out, and stones with it. It is drawn home, his jaws go to over it, and he is gone.
## (his pictures while it is stuck, seconds after it struck: thrown forward, he hangs in his tongue; pulls; gives; pulls; gives; pulls it out)
const HANGS := [[0.0, "spit", 12], [0.10, "spit", 13], [0.20, "spit", 14], [0.32, "spit", 15], [0.46, "spit", 16], [0.56, "gape", 4], [0.64, "lash", 4], [0.84, "spit", 16], [0.92, "spit", 15], [1.03, "gape", 4],
	[1.10, "lash", 4], [1.16, "lash", 5], [1.32, "lash", 4], [1.38, "spit", 16], [1.44, "spit", 15], [1.50, "gape", 4], [1.54, "lash", 4], [1.58, "lash", 5]]
## (when he pulls, from and to, and how hard)
const PULLS := [[0.54, 0.86, 0.72], [1.02, 1.36, 0.86], [1.46, 1.76, 1.0]]
const LASH_OPEN := [50.0, 42.0, 36.0, 32.0, 60.0, 62.0]
static func _pulls(age: float) -> float:
	var p := 0.0
	for q in PULLS:
		p = maxf(p, float(q[2]) * sm(float(q[0]), float(q[0]) + 0.12, age) * (1.0 - sm(float(q[1]) - 0.06, float(q[1]) + 0.04, age)))
	return p


static func _lashes(f, M: Dictionary, t: float, dt: float) -> void:
	var E: Dictionary = Feast.EYE
	var a: float = float(E["rise"])
	var b: float = a + float(E["split"])
	var c: float = b + float(E["climb"])
	var hit: float = M["hit"]
	var goes: float = hit - float(E["strike"])
	var draws: float = goes - float(E["aim"])
	var free: float = hit + float(E["stuck"])
	var home: float = free + float(E["back"])
	var age := t - hit
	var pull := _pulls(age) if t >= hit else 0.0
	# --- all of him ---
	var g := "shut"
	var k := 0
	var open_ := 8.0
	var lift := 0.0
	var aside := 0.0
	var z := BEHIND
	if t < a:
		var q := t / a
		lift = -440.0 * pow(1.0 - q, 1.6) + 13.0 * sm(0.72, 1.0, q)
	elif t < b:
		var n := clampi(int((t - a) / (b - a) * 18.0), 0, 17)
		g = "looms"
		k = 54 + n
		open_ = TORN[n]
		lift = 13.0 * (1.0 - sm(0.0, 0.4, (t - a) / (b - a)))
	elif t < draws:
		g = "gape"
		k = int(fmod(G["t"] * 8.0, 8.0))
		open_ = 58.0
	elif t < goes:
		var q := (t - draws) / (goes - draws)
		g = "lash"
		k = 0 if q < 0.14 else (1 if q < 0.32 else (2 if q < 0.56 else 3))
		open_ = LASH_OPEN[k]
		lift = 30.0 * sm(0.0, 0.9, q)
		aside = 2.8 * sin(t * 83.0) * sm(0.5, 1.0, q)
	elif t < hit:
		var q := (t - goes) / (hit - goes)
		g = "spit"
		k = 9 if q < 0.25 else (10 if q < 0.5 else (11 if q < 0.75 else 12))
		open_ = SPIT_OPEN[k]
		lift = lerpf(30.0, -16.0, q)
	elif t < free:
		for q in HANGS:
			if age >= float(q[0]):
				g = q[1]
				k = int(q[2])
		open_ = SPIT_OPEN[k] if g == "spit" else (LASH_OPEN[k] if g == "lash" else 58.0)
		lift = -16.0 * (1.0 - sm(0.0, 0.4, age)) + 10.0 * pull
		aside = 3.2 * sin(t * 79.0) * pull
	elif t < home:
		# (it is loose: he is thrown back by his own pull)
		var q := t - free
		if not M.has("loose"):
			M["loose"] = true
			G["tip_v"] = float(G["tip_v"]) - 130.0
			if not G.get("pits", []).is_empty():
				G["pits"][-1]["out"] = G["pits"][-1]["t"]
			_stones(W(M["spot"].x, M["spot"].y, 10.0), 0.55)
		g = "lash" if q < 0.24 else "gape"
		k = 5 if q < 0.12 else (4 if q < 0.24 else int(fmod(G["t"] * 8.0, 8.0)))
		open_ = LASH_OPEN[k] if g == "lash" else 58.0
		lift = 14.0 * (1.0 - sm(0.0, 0.3, q))
	else:
		var q := (t - home) / Feast.DIVE
		if q < 0.40:
			var n := int(roundf(lerpf(14.0, 1.0, pow(q / 0.40, 1.5))))
			g = "looms"
			k = 54 + n
			open_ = TORN[n]
		lift = -440.0 * pow(clampf((q - 0.18) / 0.82, 0.0, 1.0), 1.5)
	if t >= a and t < hit or t >= free:
		z = _near_by(open_) - 8.0
	if t >= draws and t < goes:
		z = minf(z, lerpf(z, -452.0, sm(0.0, 0.8, (t - draws) / (goes - draws))))
	elif g == "spit":
		z = EDGE - float(SPIT_NEAR[k]) - 4.0
		if t < hit:
			z = minf(z, lerpf(-452.0, z, sm(0.0, 0.75, (t - goes) / (hit - goes))))
	elif t >= hit and t < free:
		z = _near_by(open_) - 8.0 - 10.0 * pull
	var at := Vector3(x_of(M) + aside, _deep_by(open_) + lift, z)
	M["here"] = Vector3(x_of(M), 0.0, z)
	put("him", g, k, at)
	# --- the water of it ---
	if t > 0.16:
		_sheds(at, open_, 4 if t < a + 0.15 else (2 if t >= draws and t < hit + 0.3 else (1 if randf() < 0.45 else 0)))
		M["stir"] = float(M.get("stir", 0.0)) - dt
		if M["stir"] <= 0.0 and t < home:
			M["stir"] = 0.16 if t < a + 0.1 else (0.12 if t >= goes and t < hit + 0.12 or pull > 0.5 else 0.5)
			_ripples(at, open_, 1.0 if t < a + 0.1 or t >= goes and t < hit + 0.3 or pull > 0.5 else 0.62)
	# --- the eye, and the tongue it is on ---
	var from_ := a + 0.14
	if t < from_ or t >= home and open_ <= 21.0:
		return
	var foot := Vector3(x_of(M) + 10.0, 0.0, -382.0)
	var hero := W(G["hero"].x, G["hero"].y, 34.0)
	var spot := W(M["spot"].x, M["spot"].y, 13.0)
	if not M.has("side"):
		M["side"] = 1.0 if spot.x >= foot.x else -1.0
	var s: float = M["side"]
	var within := false
	var how := ""
	var e := Vector3.ZERO
	var Q: Array = []
	if t < draws:
		# (as in his entrance: it lay coiled between his halves, shut; up and over in one heave, a little past its height and back; its lids part)
		var up_ := sm(from_, c - 0.05, t)
		var past := sin(clampf((t - c + 0.17) / 0.5, 0.0, 1.0) * PI)
		var look := foot + Vector3(clampf(hero.x - foot.x, -260.0, 260.0) * 0.20 + sin(G["t"] * 2.1) * 13.0, 186.0 + sin(G["t"] * 2.9) * 7.0, 72.0 + 9.0 * sin(G["t"] * 1.7))
		e = (foot + Vector3(4.0, 98.0, 8.0)).lerp(look, up_) + Vector3(-34.0 * sin(up_ * PI), 16.0 * past, 0.0)
		how = "shut" if t < b + 0.10 else ("half" if t < b + 0.20 else "")
		within = open_ < 45.0
		M["eye0"] = e
		Q = _neck_by(foot, e, up_)
	elif t < goes:
		# HE DRAWS IT BACK
		var q := (t - draws) / (goes - draws)
		var w := sm(0.0, 0.86, q)
		var top := _lash_top(foot, s)
		e = (M["eye0"] as Vector3).lerp(top, w) + Vector3(-s * 26.0 * sin(w * PI), 0.0, -30.0 * sin(w * PI))
		if q > 0.55:
			e += Vector3(sin(t * 97.0), cos(t * 121.0), 0.0) * 2.6 * sm(0.55, 0.9, q)
		how = "narrow" if q < 0.38 else "thin"
		Q = _mixed(_neck_by(foot, e, 1.0), _bow_by(foot, e, s), w)
	elif t < hit:
		# AND DOWN IT COMES: its root is over first, its end last
		var q := (t - goes) / (hit - goes)
		var top := _lash_top(foot, s)
		e = _lash_way(top, spot, q)
		how = "thin"
		Q = _mixed(_bow_by(foot, e, s), _whip_by(foot, top, spot, q, s), sm(0.0, 0.34, q))
	elif t < free:
		# STUCK: it is in the stone to its lids
		var sunk := 7.0 * sm(0.0, 0.05, age)
		var jerk := sin(t * 67.0) * 2.4 * pull + 7.0 * exp(-age * 9.0) * sin(age * 61.0)
		e = spot + Vector3(jerk, -sunk + 4.0 * pull + 1.6 * absf(sin(t * 53.0)) * pull, -5.0 * pull)
		how = "hurt" if f.struck > 0.3 else "stuck"
		Q = _mixed(_whip_by(foot, _lash_top(foot, s), e, 1.0, s), _taut_by(foot + Vector3(aside, 0.0, -16.0 * pull), e), pull)
	else:
		# DRAWN HOME
		var q := minf(1.0, (t - free) / (home - free))
		var w := sm(-0.12, 1.0, q)
		# (there his jaws shut over it; never so low that what hangs from it is in the water)
		var in_ := foot + Vector3(0.0, 98.0, 6.0)
		var over := spot.lerp(in_, 0.55) + Vector3(0.0, 200.0, 0.0)
		e = spot.lerp(over, w).lerp(over.lerp(in_, w), w)
		how = "hurt" if q < 0.22 else ("half" if q < 0.6 else "shut")
		within = q > 0.62
		Q = _mixed(_taut_by(foot, e), _neck_by(foot, e, 1.0), sm(0.0, 0.7, q))
	G["eye"] = e
	_tongue_along(Q, 26.0)
	# (looking it is held level, so that all of it is seen; it looks where it will strike)
	var to_ := e + Vector3(clampf(hero.x - e.x, -70.0, 70.0), -26.0, 100.0)
	if t >= draws and t < hit:
		to_ = e + Vector3(clampf(spot.x - e.x, -80.0, 80.0), -40.0, 80.0)
	elif t >= hit and t < free:
		to_ = hero
	# (in the stone it is seen no deeper than the setts that stand up before it)
	_great(e, to_, how, "great", (at.z + 80.0) if within else (e.z + 8.0 if t >= hit and t < free else INF), 1.0, 33.0 + 12.0 * pull if t >= hit and t < free else INF)
	if t < draws:
		G["lamp"].w *= sm(b + 0.06, b + 0.24, t)
	elif t > free:
		G["lamp"].w *= 1.0 - 0.9 * sm(free + 0.1, home, t)
	# (it is wet: as it goes over the water is flung off it, all along its way)
	if t >= goes and t < hit + 0.04:
		var P: PackedVector3Array = G["tongue"]
		var was_ = M.get("was")
		if was_ != null and was_.size() == P.size():
			for i in range(8, N):
				var v: Vector3 = (P[i] - was_[i]) / maxf(0.001, dt)
				if v.length() > 260.0 and G["drops"].size() < 220 and randf() < 0.4 + 0.6 * i / 32.0:
					G["drops"].append({"p": was_[i].lerp(P[i], randf()) + Vector3(randf_range(-26, 26), randf_range(-10, 26), randf_range(-20, 20)), "v": v * randf_range(0.05, 0.17) + Vector3(randf_range(-60, 60), randf_range(20, 190), randf_range(-50, 50)), "r": 1.0 + 2.6 * pow(randf(), 2.0), "t": 0.0, "c": 0})
	M["was"] = G["tongue"]
	if t >= goes and not M.has("swipe"):
		M["swipe"] = [_lash_top(foot, s), spot]
	if G["drips"].size() < 60 and randf() < (0.7 if t < c + 0.3 else 0.22):
		var T: PackedVector3Array = G["tongue"]
		var i := randi_range(8, 32)
		if T[i].y > 24.0:
			G["drips"].append({"p": T[i] + Vector3(randf_range(-26, 26), -18.0, 22.0), "l": randf_range(8.0, 28.0), "t": 0.2, "v": 0.0})


## HIS PINK LASER. He comes up and looks about as before his eye strikes. Then his gold goes out of the light, and it is pink: it is drawn in out of the air to his eye from all sides, his jaws
## draw together and rear back, the eye stands high over his crown, a thin line from it on the stone. He is thrown wide open, and it bursts out: his eye held against it on its shaking tongue, he
## braced behind it, giving way and leaning in again. It goes after the hero over the stone and what it goes over glows. It sputters and is out; the eye hangs, falls on the stone and lies there,
## smoking, half shut. Then it is drawn home as after its strike.
const BRACES := [[0.0, "spit", 9], [0.034, "spit", 11], [0.067, "spit", 12], [0.14, "spit", 13], [0.22, "spit", 14], [0.32, "spit", 15], [0.44, "spit", 16]]
static func _burns(f, M: Dictionary, t: float, dt: float) -> void:
	var E: Dictionary = Feast.LASER
	var a: float = float(E["rise"])
	var b: float = a + float(E["split"])
	var c: float = b + float(E["climb"])
	var fires: float = M["fires"]
	var ends: float = M["ends"]
	var fell: float = ends + float(E["fall"])
	var free: float = M["home"]
	var home: float = free + float(E["back"])
	var draws := fires - 0.62
	var s_ := t - fires
	# --- all of him ---
	var g := "gape"
	var k := int(fmod(G["t"] * 8.0, 8.0))
	var open_ := 58.0
	var lift := 0.0
	var aside := 0.0
	if t < a:
		var q := t / a
		g = "shut"
		k = 0
		open_ = 8.0
		lift = -440.0 * pow(1.0 - q, 1.6) + 13.0 * sm(0.72, 1.0, q)
	elif t < b:
		k = clampi(int((t - a) / (b - a) * 18.0), 0, 17)
		g = "looms"
		open_ = TORN[k]
		lift = 13.0 * (1.0 - sm(0.0, 0.4, (t - a) / (b - a)))
		k += 54
	elif t >= draws and t < fires:
		var q := (t - draws) / (fires - draws)
		g = "lash"
		k = 0 if q < 0.12 else (1 if q < 0.26 else (2 if q < 0.44 else 3))
		open_ = LASH_OPEN[k]
		lift = 30.0 * sm(0.0, 0.8, q)
		aside = 3.4 * sin(t * 83.0) * sm(0.3, 1.0, q)
	elif t >= fires and t < ends:
		# (thrown open by it; then he braces himself, gives way, leans in again)
		g = ""
		for q in BRACES:
			if s_ >= float(q[0]):
				g = q[1]
				k = int(q[2])
		if s_ > 0.56:
			var n := int((s_ - 0.56) / 0.17) % 6
			g = ["gape", "lash", "lash", "lash", "gape", "spit"][n]
			k = [4, 4, 5, 4, 3, 16][n]
		open_ = SPIT_OPEN[k] if g == "spit" else (LASH_OPEN[k] if g == "lash" else 58.0)
		lift = 30.0 * (1.0 - sm(0.0, 0.10, s_)) - 14.0 * sm(0.0, 0.10, s_) + 3.0 * sin(t * 47.0)
		aside = 3.4 * sin(t * 79.0)
	elif t >= home:
		var q := (t - home) / Feast.DIVE
		g = "shut"
		k = 0
		open_ = 8.0
		if q < 0.40:
			var n := int(roundf(lerpf(14.0, 1.0, pow(q / 0.40, 1.5))))
			g = "looms"
			k = 54 + n
			open_ = TORN[n]
		lift = -440.0 * pow(clampf((q - 0.18) / 0.82, 0.0, 1.0), 1.5)
	var z := BEHIND
	if t >= a:
		z = EDGE - float(SPIT_NEAR[k]) - 4.0 if g == "spit" else _near_by(open_) - 8.0
	if t >= draws and t < fires:
		z = minf(z, lerpf(z, -452.0, sm(0.0, 0.8, (t - draws) / (fires - draws))))
	elif t >= fires and t < ends:
		z = minf(z, lerpf(-452.0, z, sm(0.0, 0.09, s_))) - 7.0 * absf(sin(t * 5.3))
	var at := Vector3(x_of(M) + aside, _deep_by(open_) + lift, z)
	M["here"] = Vector3(x_of(M), 0.0, z)
	put("him", g, k, at)
	# --- the water of it ---
	var hard := t >= fires and t < ends
	if t > 0.16:
		_sheds(at, open_, 4 if t < a + 0.15 else (2 if t >= draws and t < fires + 0.4 else (1 if randf() < 0.45 else 0)))
		M["stir"] = float(M.get("stir", 0.0)) - dt
		if M["stir"] <= 0.0 and t < home:
			M["stir"] = 0.16 if t < a + 0.1 else (0.15 if hard else 0.5)
			_ripples(at, open_, 1.0 if t < a + 0.1 or hard else 0.62)
	# --- how pink his light is; how much of the ray there is ---
	G["rose"] = sm(c, c + 0.55, t) * (1.0 - sm(ends + 0.15, ends + 0.8, t))
	var on_ := 0.0
	if hard:
		on_ = (1.0 + 0.55 * exp(-s_ * 9.0)) * sm(-0.02, 0.04, s_) * (0.94 + 0.10 * sin(t * 61.0))
	elif t >= ends and t < ends + 0.30:
		# (it sputters: thin, out, thin once more, out)
		var q := t - ends
		on_ = 0.52 if q < 0.06 else (0.0 if q < 0.10 else (0.34 if q < 0.15 else (0.0 if q < 0.22 else 0.16)))
	var load_ := sm(c + 0.05, fires, t) if t < fires else 0.0
	# --- the eye, and the tongue it is on ---
	var from_ := a + 0.14
	G["sears"] = Vector4.ZERO
	if t < from_ or t >= home and open_ <= 21.0:
		M.erase("ray")
		return
	var foot := Vector3(x_of(M) + 10.0, 0.0, -382.0)
	var hero := W(G["hero"].x, G["hero"].y, 34.0)
	var spot := W(M["spot"].x, M["spot"].y, 0.0)
	var lies := W(M["lies"].x, M["lies"].y, 46.0)
	var s := 1.0 if lies.x >= foot.x else -1.0
	var top := foot + Vector3(-8.0, 312.0, -96.0)
	var within := false
	var how := ""
	var e := Vector3.ZERO
	var Q: Array = []
	var to_ := Vector3.ZERO
	if t < draws:
		var up_ := sm(from_, c - 0.05, t)
		var past := sin(clampf((t - c + 0.17) / 0.5, 0.0, 1.0) * PI)
		var look := foot + Vector3(clampf(hero.x - foot.x, -260.0, 260.0) * 0.20 + sin(G["t"] * 2.1) * 13.0, 186.0 + sin(G["t"] * 2.9) * 7.0, 72.0 + 9.0 * sin(G["t"] * 1.7))
		e = (foot + Vector3(4.0, 98.0, 8.0)).lerp(look, up_) + Vector3(-34.0 * sin(up_ * PI), 16.0 * past, 0.0)
		how = "shut" if t < b + 0.10 else ("half" if t < b + 0.20 else "")
		within = open_ < 45.0
		M["eye0"] = e
		Q = _neck_by(foot, e, up_)
		to_ = e + Vector3(clampf(hero.x - e.x, -70.0, 70.0), -26.0, 100.0)
	elif t < fires:
		var q := (t - draws) / (fires - draws)
		var w := sm(0.0, 0.72, q)
		e = (M["eye0"] as Vector3).lerp(top, w) + Vector3(0.0, 0.0, -30.0 * sin(w * PI)) + Vector3(sin(t * 97.0), cos(t * 121.0), 0.0) * 3.4 * load_
		how = "narrow" if q > 0.5 else ""
		Q = _mixed(_neck_by(foot, e, 1.0), _bow_by(foot, e, s), w)
		to_ = e + Vector3(clampf(spot.x - e.x, -80.0, 80.0), -46.0, 80.0)
	elif t < ends + 0.12:
		# IT BURNS: the eye comes down before his jaws and is held against it, pushed back from where it burns
		var w := sm(0.0, 0.13, s_)
		var aim := (spot - foot).limit_length(420.0)
		var hold := foot + Vector3(aim.x * 0.22, 226.0, 34.0) - aim.normalized() * (20.0 + 20.0 * exp(-s_ * 7.0) + 6.0 * sin(t * 7.0)) + Vector3(sin(t * 131.0), cos(t * 113.0), 0.0) * 2.8
		e = top.lerp(hold, w)
		if not M.has("held_"):
			M["held_"] = e
		M["held_"] = (M["held_"] as Vector3).lerp(e, minf(1.0, dt * 26.0))
		e = M["held_"]
		Q = _mixed(_bow_by(foot, e, s), _neck_by(foot, e, 1.0), w)
		to_ = e + Vector3(clampf(spot.x - e.x, -110.0, 110.0), -52.0, 80.0)
	elif t < fell:
		# (spent: it sags, tips over, falls on the stone)
		var q := (t - ends - 0.12) / (fell - ends - 0.12)
		var from0: Vector3 = M["held_"]
		e = from0.lerp(lies, q) + Vector3(0.0, 58.0 * sin(sqrt(q) * PI) * (1.0 - q) + (from0.y - lies.y) * (q - q * q) * 0.9, 0.0)
		how = "half"
		Q = _mixed(_neck_by(foot, e, 1.0), _lax_by(foot, e, s), sm(0.1, 1.0, q))
		to_ = e + Vector3(0.0, -40.0, 100.0)
	elif t < free:
		var age := t - fell
		e = lies + Vector3(0.0, 15.0 * absf(sin(age * 13.0)) * exp(-age * 7.0) + 1.5 * sin(age * 4.0), 0.0)
		if f.struck > 0.02:
			var d_ := Vector2(e.x - hero.x, e.z - hero.z).normalized()
			e += Vector3(d_.x, 0.35, d_.y) * 13.0 * float(f.struck) * absf(sin(f.struck * 7.0))
		how = "hurt" if f.struck > 0.3 else "half"
		Q = _lax_by(foot, e, s)
		to_ = hero + Vector3((hero.x - e.x) * 0.6, 0.0, 40.0)
	else:
		var q := minf(1.0, (t - free) / (home - free))
		var w := sm(-0.12, 1.0, q)
		var in_ := foot + Vector3(0.0, 98.0, 6.0)
		var over := lies.lerp(in_, 0.55) + Vector3(0.0, 200.0, 0.0)
		e = lies.lerp(over, w).lerp(over.lerp(in_, w), w)
		how = "half" if q < 0.6 else "shut"
		within = q > 0.62
		Q = _mixed(_lax_by(foot, e, s), _neck_by(foot, e, 1.0), sm(0.0, 0.7, q))
		to_ = e + Vector3(clampf(hero.x - e.x, -70.0, 70.0), -26.0, 100.0)
	G["eye"] = e
	_tongue_along(Q, 26.0)
	var on_stone := t >= fell and t < free
	_great(e, to_, how, "great", (at.z + 80.0) if within else (e.z + 8.0 if on_stone else INF), 1.0, maxf(24.0, (e.y * C30 + 13.0) * DOT) if on_stone else INF)
	if t < draws:
		G["lamp"].w *= sm(b + 0.06, b + 0.24, t)
	elif hard:
		G["lamp"].w = EYE_LIT * (1.05 + 0.15 * sin(t * 61.0))
	elif t >= ends:
		G["lamp"].w *= (0.40 if t < free else 0.40 * (1.0 - sm(free, home, t)))
	# --- the ray ---
	var o: Vector2 = G["mid"] + Vector2(0, G["tip"])
	if on_ > 0.0 or load_ > 0.0:
		# (out of the middle of his eye; the stone's own height at its end)
		M["ray"] = [on(e + Vector3(clampf(to_.x - e.x, -100.0, 100.0) * 0.16, -6.0, 40.0)), on(spot), on_, load_, spot.z]
		if on_ > 0.0:
			G["sears"] = Vector4(spot.x, 62.0, spot.z + 8.0, 0.9 * minf(1.0, on_) * (0.92 + 0.12 * sin(t * 53.0)))
	else:
		M.erase("ray")
	if load_ > 0.0:
		# (drawn in to it out of the air, from all sides, thicker and faster)
		for i in 1 + int(load_ * 4.0):
			if G["motes"].size() < 90:
				var v := Vector3(randf_range(-1, 1), randf_range(-0.8, 1), randf_range(-0.6, 0.6)).normalized()
				G["motes"].append({"v": v * randf_range(120.0, 330.0), "t": 0.0, "l": randf_range(0.22, 0.42), "r": randf_range(1.0, 3.2)})
	if hard:
		_sparks(f, M, spot, dt)
	if on_stone and randf() < 0.35 and G["wisps"].size() < 40:
		G["wisps"].append({"p": e + Vector3(randf_range(-40, 40), randf_range(8, 26), 20.0), "t": 0.0, "l": randf_range(0.7, 1.3), "s": randf()})


## WHERE IT BURNS: the setts it goes over glow, chips and drops of the stone fly out of it; over water it boils.
static func _sparks(f, M: Dictionary, spot: Vector3, dt: float) -> void:
	var p: Vector2 = M["spot"]
	var stone_: bool = p.x > 0.0 and p.x < 17.0 and p.y > 0.0 and p.y < 11.0 and f.holds_stone(p, 0.0)
	var hot: Dictionary = G["hot"]
	var n := 2
	for j in range(-n, n + 1):
		for i in range(-n, n + 1):
			var m := Stone.middle(p + Vector2(i - j, i + j) * 0.4384)
			if m.distance_to(p) < 0.86 and m.x > 0.0 and m.x < 17.0 and m.y > 0.0 and m.y < 11.0 and Stone.sett(m):
				hot[Vector2i((m * 16.0).round())] = [m, G["t"], h(m.x * 7.1, m.y * 3.3)]
	M["spits"] = float(M.get("spits", 0.0)) + dt * (90.0 if stone_ else 60.0)
	while M["spits"] >= 1.0:
		M["spits"] -= 1.0
		var a := randf() * TAU
		var v := Vector3(cos(a) * randf_range(60, 330), randf_range(120.0, 520.0), sin(a) * randf_range(50, 260))
		if G["drops"].size() < 320:
			G["drops"].append({"p": spot + Vector3(cos(a) * 20.0, 6.0 if stone_ else SEA + 4.0, sin(a) * 16.0), "v": v, "r": 1.0 + 2.2 * pow(randf(), 2.0), "t": 0.0, "c": 2 if stone_ or randf() < 0.4 else 0})
		if stone_ and randf() < 0.16:
			_crumb(spot + Vector3(cos(a) * 26.0, 2.0, sin(a) * 20.0), v * Vector3(0.9, 0.8, 0.9), 1.6 + 4.0 * pow(randf(), 2.0))
	if G["wisps"].size() < 60 and not stone_ and randf() < 0.8:
		G["wisps"].append({"p": spot + Vector3(randf_range(-30, 30), SEA, randf_range(-20, 20)), "t": 0.0, "l": randf_range(0.6, 1.2), "s": randf()})
	if not stone_:
		M["boils"] = float(M.get("boils", 0.0)) - dt
		if M["boils"] <= 0.0:
			M["boils"] = 0.12
			ring(Vector3(spot.x, 0.0, spot.z), 26.0, 1.0)


## What it went over: white for a moment, pink, wine, then black for good while, crack by crack.
const COOLS := [[0.16, "#fff4fb"], [0.42, "#ffc3e4"], [0.85, "#ff86cb"], [1.35, "#ff4db0"], [1.85, "#e02a98"], [2.35, "#a51a7c"], [2.9, "#6a115e"], [3.4, "#3d0f43"]]
const SEARED := 14.0
static func _seared(c: CanvasItem) -> void:
	var hot: Dictionary = G["hot"]
	const X := Vector2(19.84, 0.0)
	const Y := Vector2(0.0, 9.92)
	for key in hot.keys():
		var q: Array = hot[key]
		# (each cools in its own time)
		var age: float = (float(G["t"]) - float(q[1])) * lerpf(0.8, 1.35, q[2])
		if age > SEARED or not Stone.sett(q[0]):
			hot.erase(key)
			continue
		var o := uv(q[0].x, q[0].y).round()
		var col := Color("#201a33")
		for z in COOLS:
			if age < float(z[0]):
				col = Color(str(z[1]))
				break
		var P := PackedVector2Array([o - X, o - Y, o + X, o + Y])
		if age >= 3.4:
			# (burnt: its own stone, dark; it comes back)
			c.draw_colored_polygon(P, Color(col, 0.62 * (1.0 - sm(SEARED * 0.6, SEARED, age))))
		else:
			c.draw_colored_polygon(P, Color("#2a0b30"))
			c.draw_colored_polygon(PackedVector2Array([o - X * 0.92, o - Y * 0.92, o + X * 0.92, o + Y * 0.92]), col)
			c.draw_line(P[0] + Vector2(2, 0), P[1] + Vector2(0, 1), col.lightened(0.25), 1.0)
		if age > 0.7 and age < 3.6 and randf() < 0.012 and G["wisps"].size() < 60:
			G["wisps"].append({"p": W(q[0].x, q[0].y, 2.0), "t": 0.0, "l": randf_range(0.7, 1.4), "s": randf()})
		# (the cracks in it glow on)
		if age > 0.8 and age < 5.6:
			var h0 := h(float(q[2]) * 31.0, 2.0)
			var h1 := h(float(q[2]) * 17.0, 5.0)
			var m := o + Vector2((h0 - 0.5) * 12.0, (h1 - 0.5) * 6.0)
			var ink := Color("#fff4fb") if age < 1.6 else (Color("#ff9ad3") if age < 2.6 else (Color("#ff3fa6") if age < 3.7 else (Color("#b81c80") if age < 4.7 else Color("#5f1255"))))
			c.draw_line((P[0].lerp(P[1], h0)).round(), m.round(), ink, 1.0)
			c.draw_line(m.round(), (P[2].lerp(P[3], h1)).round(), ink, 1.0)
			if h1 > 0.45:
				c.draw_line(m.round(), (P[1].lerp(P[2], h0)).round(), ink, 1.0)


## The ray itself (eye_laser.gdshader), before him and his tongue, among what stands on the stone by where it strikes.
static func _ray(c: CanvasItem) -> void:
	if G.is_empty():
		return
	var in_: bool = G["f"].mode == "belly"
	if not (G.has("bray") if in_ else G["f"].mv.has("ray")):
		return
	var R: Array = G["bray"] if in_ else G["f"].mv["ray"]
	var struck_: Vector2 = B.to_stone(G["f"].belly.spot) if in_ else G["f"].mv["spot"]
	var o: Vector2 = G["mid"] + Vector2(0, G["tip"])
	# (who is burnt in it is seen in it: it goes behind him)
	var row := float(R[4]) * 0.5 * DOT + 14.0
	var hero := W(G["hero"].x, G["hero"].y)
	if (G["hero"] as Vector2).distance_to(struck_) < 1.7:
		row = minf(row, hero.z * 0.5 * DOT - 3.0)
	c.position = Vector2(o.x, o.y + row).round()
	var by: Vector2 = (o - c.position).round()
	var a: Vector2 = (R[0] as Vector2) + by
	var b: Vector2 = (R[1] as Vector2) + by
	c.material.set_shader_parameter("from", a)
	c.material.set_shader_parameter("to", b)
	c.material.set_shader_parameter("on", R[2])
	c.material.set_shader_parameter("load", R[3])
	c.material.set_shader_parameter("t", G["t"])
	var d := (b - a).normalized()
	var n := Vector2(-d.y, d.x) * 136.0
	c.draw_colored_polygon(PackedVector2Array([a - d * 120.0 - n, a - d * 120.0 + n, b + d * 110.0 + n, b + d * 110.0 - n]), Color.WHITE)


## (where it stands drawn back: over his crown, between his jaws, away from the hero's side)
static func _lash_top(foot: Vector3, s: float) -> Vector3:
	return foot + Vector3(-8.0 - s * 14.0, 312.0, -96.0)


## (the eye's way down, 0 to 1: up and over to the side he strikes at, wide of it, and down on it from above, fastest at the last)
static func _lash_way(top: Vector3, spot: Vector3, q: float) -> Vector3:
	var w := pow(clampf(q, 0.0, 1.0), 1.4)
	var s := 1.0 if spot.x >= top.x else -1.0
	return top.bezier_interpolate(Vector3(top.x + s * 170.0, 400.0, lerpf(top.z, spot.z, 0.20)), Vector3(spot.x + s * 150.0, 300.0, lerpf(top.z, spot.z, 0.85)), spot, w)


## THE TONGUE'S SHAPES, eight places of it each from its foot in his throat to the eye. As in the approved picture: up out of the water, thick, in one bow to the left, the eye on its end.
static func _neck_by(foot: Vector3, e: Vector3, grown: float) -> Array:
	var W0 := [Vector3(18, -78, 2), Vector3(13, -33, 7), Vector3(1, 3, 13), Vector3(-21, 32, 19), Vector3(-46, 61, 23), Vector3(-53, 92, 27), Vector3(-34, 121, 32), Vector3(-4, 148, 50)]
	var Q := []
	var tall := clampf((e.y + 78.0) / 226.0, 0.05, 2.2)
	var off := Vector3(e.x - foot.x, 0.0, e.z - foot.z - 64.0)
	for i in 8:
		var u := i / 7.0
		var w: Vector3 = W0[i]
		Q.append(foot + Vector3(w.x * lerpf(0.4, 1.0, grown) + 7.0 * sin(G["t"] * 1.9 + u * 3.0) * sin(u * PI), -78.0 + (w.y + 78.0) * tall, w.z) + off * pow(u, 1.7))
	Q[7] = e + Vector3(0, 0, -14.0)
	return Q


## Drawn back: bowed out toward us and to the hero's side, and back over to the other.
static func _bow_by(foot: Vector3, e: Vector3, s: float) -> Array:
	var Q := []
	var from_ := foot + Vector3(6.0, -78.0, 0.0)
	for i in 8:
		var u := i / 7.0
		Q.append(from_.lerp(e, u) + Vector3(s * (34.0 * sin(u * PI) - 30.0 * sin(u * TAU)), -10.0 * sin(u * PI), 78.0 * sin(u * PI) + 26.0 * sin(u * TAU)))
	Q[7] = e + Vector3(0, 0, -14.0)
	return Q


## Coming down, `q` 0 to 1: each place of it is as much further on its way as it is nearer to the root.
static func _whip_by(foot: Vector3, top: Vector3, spot: Vector3, q: float, s: float) -> Array:
	var Q := []
	var from_ := foot + Vector3(6.0, -78.0, 0.0)
	var far := Vector2(spot.x - foot.x, spot.z - foot.z).length()
	for i in 8:
		var u := i / 7.0
		var x := clampf(q * (1.0 + 0.55 * (1.0 - u)) + 0.10 * (1.0 - u) * q, 0.0, 1.0)
		var p := from_.lerp(_lash_way(top, spot, x), pow(u, 1.0 - 0.12 * q))
		Q.append(p + Vector3(-s * 40.0 * sin(u * TAU) * q + s * 26.0 * sin(u * PI) * q, (118.0 + 0.20 * far) * sin(pow(u, 0.72) * PI) * sm(0.15, 0.95, x), 30.0 * sin(u * PI) * (1.0 - q)))
	Q[7] = _lash_way(top, spot, q) + Vector3(0.0, 13.0 * q, -14.0)
	return Q


## Taut, he against it.
static func _taut_by(foot: Vector3, e: Vector3) -> Array:
	var up_ := foot + Vector3(0.0, 128.0, 6.0)
	var end := e + Vector3(0.0, 15.0, -14.0)
	return [foot + Vector3(6.0, -78.0, 0.0), foot + Vector3(4.0, 4.0, -2.0), foot + Vector3(1.0, 84.0, -4.0), up_, up_.lerp(end, 0.27) + Vector3(0, -5, 0), up_.lerp(end, 0.53) + Vector3(0, -8, 0), up_.lerp(end, 0.78) + Vector3(0, -5, 0), end]


## Spent: up a little way out of his throat, and down over the stone's edge to where the eye lies.
static func _lax_by(foot: Vector3, e: Vector3, s: float) -> Array:
	var end := e + Vector3(0.0, -8.0, -14.0)
	var up_ := foot + Vector3(-s * 16.0, 92.0, 26.0)
	return [foot + Vector3(6.0, -78.0, 0.0), foot + Vector3(0.0, 0.0, 4.0), foot + Vector3(-s * 12.0, 58.0, 12.0), up_, up_.lerp(end, 0.24) + Vector3(-s * 5.0, 14.0, 0.0), up_.lerp(end, 0.50) + Vector3(0.0, 10.0, 0.0), up_.lerp(end, 0.77) + Vector3(s * 10.0, 0.0, 0.0), end]


static func _mixed(A: Array, B_: Array, k: float) -> Array:
	var Q := []
	for i in A.size():
		Q.append((A[i] as Vector3).lerp(B_[i], k))
	return Q


## The tongue laid along eight places, its joints evenly apart; drawn out long it is thinner.
static func _tongue_along(Q: Array, over: float) -> void:
	var L := limb("tongue", "tongue")
	var n := Q.size() - 1
	# (its length along the rounded way, in small steps)
	const FINE := 8
	var W_ := PackedVector3Array()
	var far := PackedFloat32Array([0.0])
	for i in n * FINE + 1:
		var g := i / float(FINE)
		var k := mini(n - 1, int(g))
		W_.append((Q[k] as Vector3).cubic_interpolate(Q[k + 1], Q[maxi(0, k - 1)], Q[mini(n, k + 2)], g - k))
		if i > 0:
			far.append(far[i - 1] + W_[i].distance_to(W_[i - 1]))
	var thin := clampf(sqrt(330.0 / maxf(1.0, far[-1])), 0.74, 1.0)
	var P := PackedVector3Array()
	var R := PackedFloat32Array()
	var U := PackedVector3Array()
	var j := 0
	for i in N:
		var want_ := far[-1] * i / 32.0
		while j < W_.size() - 2 and far[j + 1] < want_:
			j += 1
		P.append(W_[j].lerp(W_[j + 1], clampf((want_ - far[j]) / maxf(0.01, far[j + 1] - far[j]), 0.0, 1.0)))
		R.append(lerpf(40.0, 22.0, pow(i / 32.0, 0.8)) * thin)
		U.append(Vector3(0, -0.4, 1))
	L.mat.set_shader_parameter("limp", 0.0)
	L.rim.set_shader_parameter("limp", 0.0)
	if L.flip != null:
		L.flip.set_shader_parameter("limp", 0.0)
	lay(L, P, R, U, over)
	G["tongue"] = P


# --- up through the floor ---

## HIS MAW IN THE HOLE HE MAKES (tools/eye6/shots6.py `maw`): narrow at his foot, so that he stands in the hole and nowhere in the stone. 0 a bud, 1 thicker, 2 wide open, 3 4 5 shut by steps,
## 6 7 grinding, 8 held open by what is in it, 9 10 straining to one side and the other, 11 giving back.
static func _maw_at(site: int) -> Vector3:
	var b: Dictionary = Feast.bite_at(site)
	return W(b["u"], b["v"])


## As he comes up, `s` seconds from when he is through: [which picture, how far he is lifted]. The floor bursts a picture before (`BURST`); in four he is up, in five wide open; no
## step of it is as great as the one in which his jaws go to (tools/eye6/bite_force.py).
const BURST := -0.034
static func _maw_up(s: float) -> Array:
	if s < -0.017:
		return [0, -300.0]
	if s < 0.017:
		return [0, -165.0]
	if s < 0.050:
		return [1, -40.0]
	if s < 0.083:
		return [3, 6.0]
	return [2, 16.0]


## As he goes down through it again, `q` 0 to 1; under 0 he is gone.
## (he draws himself in as he goes: whole he fits the hole only as long as he has hardly sunk, tools/eye6/mawfit.py)
static func _maw_down(q: float) -> Array:
	if q < 0.27:
		return [5, -30.0 * q / 0.27]
	if q < 0.36:
		return [1, -45.0]
	return [0, lerpf(-80.0, -425.0, pow((q - 0.36) / 0.64, 0.85))]


## THE FLOOR BURSTS: slabs of it, setts and crumbs fly, the swamp under it is thrown up round him, the paving beside it leaps.
static func _floor_bursts(at: Vector3, site: int, strong := 1.0) -> void:
	var b: Dictionary = Feast.bite_at(site)
	G["tip_v"] = float(G["tip_v"]) - 210.0 * strong
	var line := PackedVector2Array()
	for i in 9:
		var a := i / 8.0 * PI * (1.0 if float(b["v"]) < 5.5 else -1.0)
		line.append(Vector2(float(b["u"]) + cos(a) * float(b["ru"]) * 0.80, float(b["v"]) + sin(a) * float(b["rv"]) * 0.80))
	G["shock"] = {"t": 0.0, "line": line}
	for i in int(8 * strong):
		# (whole slabs of it, thrown out to all sides, the most toward us)
		var a := (i + randf() * 1.6) / 8.0 * TAU
		var o := Vector3(cos(a) * float(b["ru"]) * UNIT, 0.0, sin(a) * float(b["rv"]) * UNIT)
		if G["fly"].size() < 90:
			G["fly"].append({"p": at + o * randf_range(0.30, 0.86) + Vector3(0, randf_range(8.0, 74.0), 0), "v": Vector3(o.x * randf_range(1.0, 4.0), randf_range(240.0, 680.0), o.z * randf_range(1.0, 3.6)), "k": 0, "slab": i % 5, "z": randf_range(0.20, 0.40), "spin": randf_range(3.0, 8.0) * (1.0 if o.x > 0.0 else -1.0), "t": 0.0, "s": randf(), "b": 0})
	for i in int(24 * strong):
		_block(at + Vector3(randf_range(-1, 1) * float(b["ru"]), 0.2, randf_range(-1, 1) * float(b["rv"])) * UNIT * 0.72, Vector3(randf_range(-330, 330), randf_range(220.0, 700.0), randf_range(-220, 330)))
	for i in int(70 * strong):
		var a := randf() * TAU
		var o := Vector3(cos(a) * float(b["ru"]), 0.0, sin(a) * float(b["rv"])) * UNIT * randf_range(0.5, 1.02)
		_crumb(at + o + Vector3(0, 4, 0), Vector3(o.x * randf_range(0.6, 3.8), randf_range(120.0, 600.0), o.z * randf_range(0.6, 3.8)), 1.8 + 8.5 * pow(randf(), 2.2))
	for i in int(110 * strong):
		var a := randf() * TAU
		var o := Vector3(cos(a) * float(b["ru"]), 0.0, sin(a) * float(b["rv"])) * UNIT * randf_range(0.55, 0.95)
		if G["drops"].size() < 330:
			G["drops"].append({"p": at + o + Vector3(0, SEA, 0), "v": Vector3(o.x * randf_range(0.3, 2.8), randf_range(240.0, 760.0), o.z * randf_range(0.3, 2.8)), "r": 1.0 + 3.2 * pow(randf(), 2.0), "t": 0.0, "c": 0})
	G["runs"] = (G.get("runs", []) as Array).slice(-1)


## (the game holds its breath on a blow: what it throws is already under way in that picture)
static func _had() -> Dictionary:
	var had := {}
	for k in ["drops", "fly", "crumbs"]:
		had[k] = G.get(k, []).size()
	return had


static func _on_their_way(had: Dictionary) -> void:
	for k in had:
		for q in (G.get(k, []) as Array).slice(int(had[k])):
			q["p"] += (q["v"] as Vector3) * 0.06


## A sett thrown, big or small.
static func _block(at: Vector3, v: Vector3) -> void:
	if G["fly"].size() < 90:
		G["fly"].append({"p": at, "v": v, "k": 0, "z": 0.42 + 0.66 * pow(randf(), 1.6), "t": 0.0, "s": randf(), "b": 0})


## Stones and splinters out of his teeth.
static func _spills(at: Vector3, stones: int, wood: int) -> void:
	for i in stones:
		var y := randf_range(60.0, 210.0)
		var v := Vector3(randf_range(-260, 260), randf_range(40, 360), randf_range(80, 420))
		if i % 4 == 0:
			_block(at + Vector3(randf_range(-60, 60), y, 86.0), v)
		else:
			_crumb(at + Vector3(randf_range(-70, 70), y, 84.0), v, 1.8 + 6.5 * pow(randf(), 2.2))
	for i in wood:
		var y := randf_range(110.0, 210.0)
		_wood(at + Vector3(randf_range(-100, 100), y, 84.0), Vector3(randf_range(-320, 320), randf_range(30, 400), randf_range(60, 380)), 1.6 + 6.5 * pow(randf(), 2.2))


## HE BITES A PIECE OUT OF THE FLOOR: he comes up round it, a bud through the hole, opens over it, shuts on it, grinds it twice, and goes down with it; the hole stays.
static func _bites(_f, M: Dictionary, s: float, _dt: float) -> void:
	if s < BURST:
		var n := _knock(s + float(Feast.BITE["warn"]))
		if int(n.y) != int(M.get("knocked", -1)):
			M["knocked"] = int(n.y)
			G["tip_v"] = float(G["tip_v"]) - 10.0 - 46.0 * n.x
			var b_: Dictionary = Feast.bite_at(M["site"])
			for i in int(3 + 15 * n.x):
				var a := randf() * TAU
				var e := Vector2(float(b_["u"]) + cos(a) * float(b_["ru"]) * 0.8 * sqrt(randf()), float(b_["v"]) + sin(a) * float(b_["rv"]) * 0.8 * sqrt(randf()))
				if e.x > 0.3 and e.x < 16.7 and e.y > 0.3 and e.y < 10.7:
					_crumb(W(e.x, e.y, 6.0), Vector3(randf_range(-70, 70), randf_range(90.0, 170.0 + 190.0 * n.x), randf_range(-60, 90)), 1.4 + 4.2 * pow(randf(), 2.2))
		return
	var at := _maw_at(M["site"])
	if not M.get("burst", false):
		M["burst"] = true
		_floor_bursts(at, M["site"])
	var hit: float = Feast.BITE["hit"]
	var p := _maw_up(s)
	var aside := 0.0
	if s >= 0.099 and s < hit:
		# (wide open round it: a breath)
		p = [2, 16.0 + 3.0 * sm(0.099, hit - 0.05, s)]
		aside = 2.0 * sin(s * 190.0)
	if s >= hit:
		# (and to, in one picture)
		var x := s - hit
		var n := mini(2, int(x / 0.15))
		var q := x / 0.15 - n
		p = [[5, 6, 7][n] if q < 0.55 or n == 0 else 5, -4.0 + 16.0 * sin(PI * q)]
		aside = 6.0 * sin(s * 96.0) * exp(-q * 3.0)
		if int(M.get("ground", 0)) <= n and x < 0.45:
			M["ground"] = n + 1
			var had := _had()
			_spills(at, [44, 20, 16][n], 0)
			if n == 0:
				_on_their_way(had)
	if s > hit + 0.45:
		p = _maw_down((s - hit - 0.45) / 0.42)
	if s > hit + 0.87:
		return
	G["wrench"] = 0.0
	G["went"] = G["t"]
	G["dark_"] = true
	put("him", "maw", p[0], at + Vector3(aside, p[1], 0), at.z - 40.0)
	if s > 0.03 and s < hit:
		put("bitten", "piece", 1, at + Vector3(0, lerpf(0.0, 128.0, sm(0.03, hit, s)), 4.0), at.z + 40.0)
	if s < hit + 0.4 and s > 0.1:
		_sheds(at + Vector3(0, float(p[1]), 0), 99.0, 2, "maw")


## HIS JAWS JAM: he came up round the floor on which a wreck lies, and shut on that. It holds. He strains, one half and then the other, the wood groans and splinters, the stone under it falls
## out of his teeth; and his eye, flung out over his lip on its tongue, lies on the paving before whoever wants to strike it. Then it breaks, and he has what he came for.
const HOLDS := {"wagon": 150.0, "ram": 178.0, "mast": 204.0}
## (when he heaves, and to which side: with the groans one hears, assets/sound/eyf_jamloop_1.mp3; the last of it is all jerks)
const HEAVES := [[1.42, 2.42, -1.0], [3.42, 4.30, 1.0]]
static func _jammed(f, M: Dictionary, t: float, dt: float) -> void:
	var at := _maw_at(M["site"])
	var J: Dictionary = Feast.JAM
	var a: float = J["come"]
	var over: float = a + float(J["stay"])
	var cracks: float = over - float(J["cracks"])
	if not M.get("burst", false):
		M["burst"] = true
		_floor_bursts(at, M["site"])
	var p := _maw_up(t)
	var aside := 0.0
	var wrench := 0.0
	var hard := 0.0
	if t >= 0.133:
		# (down on it: it holds; his jaws spring back from it)
		p = [3, 14.0] if t < 0.166 else ([8, 6.0] if t < 0.233 else ([11, 0.0] if t < 0.40 else [8, 0.0]))
		aside = 9.0 * sin(t * 88.0) * exp(-(t - 0.133) * 9.0)
	if t > 0.5:
		p = [8, 4.0 * sin(t * 2.6)]
	for n in HEAVES.size():
		var H: Array = HEAVES[n]
		var x: float = t - float(H[0])
		if x < -0.24 or t > float(H[1]) + 0.36:
			continue
		if x < 0.0:
			# (he gives back to come down on it harder)
			p = [11, 9.0 * sm(-0.24, -0.04, x)]
			wrench = -0.022 * float(H[2]) * sm(-0.24, -0.04, x)
			continue
		hard = sm(0.0, 0.05, x) * (1.0 - sm(float(H[1]), float(H[1]) + 0.30, t))
		p = [3 if x < 0.067 else (9 if float(H[2]) < 0.0 else 10), lerpf(-8.0, 12.0, sm(0.03, 0.30, x)) * hard]
		if t > float(H[1]):
			p[0] = 8
		wrench = float(H[2]) * hard * (0.074 + 0.030 * exp(-x * 9.0) * cos(x * 38.0))
		aside = (4.5 * exp(-x * 7.0) + 2.4 * hard) * sin(t * 83.0)
		if int(M.get("heaved", 0)) <= n:
			M["heaved"] = n + 1
			G["tip_v"] = float(G["tip_v"]) + 70.0
			_spills(at + Vector3(0, float(HOLDS[M["w"]]) - 130.0, 0), 6, 30)
			for i in 3:
				_plank(at + Vector3(randf_range(-80, 80), float(HOLDS[M["w"]]), 80.0), Vector3(randf_range(-300, 300), randf_range(120, 420), randf_range(60, 300)))
	if t >= cracks and t < over:
		# (it gives: he feels it, and throws himself from side to side)
		var x := t - cracks
		var turns := int(x / 0.158)
		var y := x / 0.158 - turns
		var s := 1.0 if turns % 2 == 0 else -1.0
		hard = 1.0
		p = [10 if s > 0.0 else 9, 8.0 - 14.0 * sm(0.0, 0.25, y) * (1.0 - sm(0.3, 0.8, y))]
		wrench = s * lerpf(-1.0, 1.0, sm(0.0, 0.42, y)) * lerpf(0.050, 0.092, x / float(J["cracks"]))
		aside = 3.0 * sin(t * 97.0)
		if int(M.get("jerks", -1)) < turns:
			M["jerks"] = turns
			G["tip_v"] = float(G["tip_v"]) + 40.0
			_spills(at + Vector3(0, float(HOLDS[M["w"]]) - 130.0, 0), 0, 16)
			_plank(at + Vector3(randf_range(-80, 80), float(HOLDS[M["w"]]), 80.0), Vector3(s * randf_range(120, 380), randf_range(120, 420), randf_range(60, 300)))
	if t >= over:
		# (through it: his jaws go to in one picture, he shakes on the blow, and goes down with it)
		var x := t - over
		p = [5, 0.0]
		aside = 8.0 * sin(t * 96.0) * exp(-x * 12.0)
		if x > 0.16:
			p = _maw_down((x - 0.16) / 0.40)
		G["went"] = G["t"]
	G["wrench"] = wrench
	var o := at + Vector3(aside, float(p[1]), 0.0)
	G["paler"] = 2 if t < over else 0
	put("him", "maw", p[0], o, at.z - 40.0)
	# --- what he has between his teeth ---
	var kind: int = {"wagon": 0, "ram": 1, "mast": 2}[M["w"]]
	var hold: float = HOLDS[M["w"]]
	var up_ := sm(0.0, 0.133, t)
	var from := W(M["was"].x, M["was"].y) if M.has("was") else at
	# (it goes with him as he wrenches, and bends)
	var goes := Vector3(wrench * 118.0, 2.6 * hard * sin(t * 61.0) - 9.0 * sm(cracks, over, t), 0.0)
	if t < over:
		put("wreck%d" % int(M.get("id", 90)), "wreck", kind + (3 if hard > 0.4 else 0), from.lerp(o + Vector3(0, hold, 22.0) + goes, up_), at.z + 62.0)
		if t < 1.66 and t > 0.03:
			put("bitten", "piece", 1 if hard < 0.5 else 2, (at + Vector3(0, 2, 0)).lerp(o + Vector3(0, hold - 58.0, 14.0) + goes * 0.8, up_), at.z + 50.0)
	if t >= 1.66 and not M.has("stone_out"):
		# (the stone gives first)
		M["stone_out"] = true
		var q := at + Vector3(0, hold - 60.0, 60.0)
		for i in 4:
			if G["fly"].size() < 90:
				G["fly"].append({"p": q + Vector3([-62, -14, 30, 66][i], [4, -10, 6, -6][i], 0), "v": Vector3([-170, -40, 60, 190][i], randf_range(-20, 90), randf_range(60, 210)), "k": 0, "slab": i, "z": [0.34, 0.42, 0.38, 0.30][i], "spin": [-3.4, 2.2, -2.6, 4.0][i], "t": 0.0, "s": [0.02, 0.97, 0.03, 0.98][i], "b": 0})
		for i in 16:
			_block(q + Vector3(randf_range(-80, 80), randf_range(-18, 14), 0), Vector3(randf_range(-150, 150), randf_range(-60, 150), randf_range(30, 230)))
		_spills(at - Vector3(0, 20, 0), 46, 3)
	M["chips"] = float(M.get("chips", 0.0)) - dt
	if t > 0.13 and t < over and M["chips"] <= 0.0:
		M["chips"] = 0.05 if hard > 0.4 else 0.22
		_spills(at + Vector3(0, hold - 130.0, 0), 1 if t < 1.66 else 0, 2 if hard > 0.4 else 1)
	if t >= 0.133 and not M.has("shut_on"):
		M["shut_on"] = true
		G["tip_v"] = float(G["tip_v"]) + 130.0
		var had := _had()
		_spills(at + Vector3(0, hold - 130.0, 0), 26, 46)
		for i in 4:
			_plank(at + Vector3(randf_range(-80, 80), hold, 80.0), Vector3(randf_range(-380, 380), randf_range(120, 460), randf_range(60, 340)))
		_on_their_way(had)
	if t >= over and not M.has("broke"):
		# IT BREAKS
		M["broke"] = true
		var had := _had()
		_spills(at + Vector3(0, hold - 120.0, 0), 6, 90)
		for i in 16:
			_plank(at + Vector3(randf_range(-90, 90), hold + randf_range(-20, 30), 70.0), Vector3(randf_range(-520, 520), randf_range(120, 600), randf_range(40, 400)))
		_on_their_way(had)
		G["after"] = {"site": M["site"], "from": float(G["t"]) - (t - over)}
	if t > 0.12 and t < over + 0.1:
		_sheds(o, 99.0, 3 if t < 0.7 else (1 if randf() < 0.4 else 0), "maw")
	if t > a and t < over:
		# (how far his mouth has moved, low in it where his tongue comes out: eye_painted.gdshader `sway`)
		_eye_out(f, M, at, t, a, over, hard, Vector3(aside + wrench * 44.0, float(p[1]), 0.0))


## HIS EYE ON THE PAVING. His tongue lolls out over his lip between his teeth, down the outside of him and along the stone to where it lies; it runs out along that way and is drawn back
## along it. At each of his five places a way of its own, for his two halves are not alike: found and measured on his own skin (tools/eye6/tongue_way.py), nowhere nearer to his jaws than five
## lengths (the owner, 25 December 2026: "sometimes the tongue is clipping through the mouth"). Lengths, from where he stands; from there on to where his eye lies.
const TONGUE_WAY := [
	[Vector3(0, 30, 0), Vector3(-11, 100, 52), Vector3(-14, 90, 108), Vector3(35, 19, 136), Vector3(85, 20, 145)],
	[Vector3(0, 30, 0), Vector3(0, 100, 65), Vector3(-10, 91, 110), Vector3(15, 22, 137), Vector3(30, 15, 164)],
	[Vector3(0, 30, 0), Vector3(-8, 80, 43), Vector3(-28, 98, 102), Vector3(-55, 80, 130), Vector3(-93, 43, 124)],
	[Vector3(0, 30, 0), Vector3(-14, 102, 78), Vector3(-30, 83, 140), Vector3(5, 31, 141), Vector3(139, 15, 65)],
	[Vector3(0, 30, 0), Vector3(-13, 90, 62), Vector3(-40, 93, 121), Vector3(-78, 57, 123), Vector3(-164, 16, 47)]]
static func _eye_out(f, M: Dictionary, at: Vector3, t: float, a: float, over: float, hard := 0.0, moved := Vector3.ZERO) -> void:
	var j: Vector2 = f.jam_eye()
	var tw := sin(G["t"] * 9.0) * exp(-3.0 * fposmod(float(G["t"]), 0.9))
	var e := W(j.x, j.y, 46.0) + Vector3(9.0 * tw, 4.0 * absf(tw), 0.0)
	# (as he heaves he drags at it)
	e += Vector3(at.x - e.x, 0.0, at.z - e.z).normalized() * (7.0 * hard + 2.0 * hard * sin(t * 31.0))
	# (struck, it draws back from the blow)
	var hero := W(G["hero"].x, G["hero"].y, 34.0)
	if f.struck > 0.02:
		var d_ := Vector2(e.x - hero.x, e.z - hero.z).normalized()
		e += Vector3(d_.x, 0.35, d_.y) * 13.0 * float(f.struck) * absf(sin(f.struck * 7.0))
	var d := e - at
	var s := signf(d.x)
	var way: Array = []
	for i in 5:
		# (what of it lies in his mouth goes with his mouth)
		way.append(at + (TONGUE_WAY[M["site"]][i] as Vector3) + moved * [1.0, 1.0, 1.0, 0.4, 0.0][i])
	if M["site"] < 3:
		way.append(e + Vector3(-s * 34.0, -20.0, -6.0))
		way.append(e + Vector3(0, -6, -14))
	else:
		way.append(at + Vector3(lerpf(s * 150.0, d.x, 0.62), 18.0, lerpf(62.0, d.z, 0.62)))
		way.append(e + Vector3(-s * 12.0, -14, 6))
	var out := sm(0.0, 1.0, (t - a) / 0.35) * (1.0 - sm(over - 0.14, over - 0.01, t))
	way = _part_of(way, out)
	if out < 1.0:
		e = (way[-1] as Vector3) + Vector3(0, 6, 14)
	G["eye"] = e
	_tongue(e, way[0], 0.0, 0.0, 0.0, 0.0, "tongue", false, way, 0.78)
	var lids := "half" if fposmod(float(G["t"]), 1.7) < 0.10 or out < 0.5 else ""
	# (what hangs from its lids ends on the stone it lies on, or on the water)
	var floor_ := 0.0 if paved(f, e) else SEA
	_great(e, hero + Vector3((hero.x - e.x) * 0.6, 0, 40.0), "hurt" if f.struck > 0.3 else lids, "great", e.z + 8.0, 1.0, maxf(24.0, ((e.y - floor_) * C30 + 13.0) * DOT))
	# (it is wider than the gap between his teeth: it is squeezed through, and swells as it comes free)
	if out < 1.0 and G["pics"].has("great"):
		G["pics"]["great"].sized(lerpf(0.42, 1.0, sm(0.34, 0.86, out)))
	# (its light comes out with it, and goes in with it)
	G["lamp"] = (G["lamp"] as Vector4) * Vector4(1, 1, 1, sm(0.45, 0.95, out))
	# (gold runs out of it where it is struck)
	if f.struck > 0.86 and float(M.get("bled", -1.0)) < float(G["t"]) - 0.12:
		M["bled"] = G["t"]
		for i in 26:
			var v := (e - hero).normalized() * randf_range(-60, 260) + Vector3(randf_range(-190, 190), randf_range(90, 430), randf_range(-60, 200))
			if G["drops"].size() < 330:
				G["drops"].append({"p": e + Vector3(randf_range(-46, 46), randf_range(-14, 20), 30.0), "v": v, "r": 1.0 + 3.0 * pow(randf(), 2.0), "t": 0.0, "c": 1})


## So much of a way, 0 to 1, rounded, in eleven places evenly apart.
static func _part_of(way: Array, k: float) -> Array:
	var P := PackedVector3Array()
	var far := PackedFloat32Array([0.0])
	var last := way.size() - 1
	for i in 61:
		var g := i / 60.0 * last
		var n := mini(last - 1, int(g))
		P.append((way[n] as Vector3).cubic_interpolate(way[n + 1], way[maxi(0, n - 1)], way[mini(last, n + 2)], g - n))
		if i > 0:
			far.append(far[i - 1] + P[i].distance_to(P[i - 1]))
	var out := []
	var q := 0
	for i in 11:
		var l: float = maxf(k, 0.02) * far[60] * i / 10.0
		while q < 59 and far[q + 1] < l:
			q += 1
		out.append(P[q].lerp(P[q + 1], clampf((l - far[q]) / maxf(0.01, far[q + 1] - far[q]), 0.0, 1.0)))
	return out


static func rake_at(side: int) -> Vector3:
	return W(Feast.RAKES_AT.x if side < 0 else 17.0 - Feast.RAKES_AT.x, Feast.RAKES_AT.y)


## (how far open he is in each of his pictures `rakel`, `raker`: tools/eye6/shots6.py RAKE)
const RAKE_OPEN := [8.0, 14.0, 24.0, 35.0, 42.0, 39.0, 37.0, 40.0, 44.0, 27.0, 10.0, 6.0, 8.0, 8.0, 29.0, 26.0, 26.0]
## HE RAKES THE STONE CLEAN. He bursts up behind one end of it, turned to it, and tears open. His two arms rear out of the water, one behind its far edge, one before its end, as they do when one of
## them slams; and both come down along it, the far one, then the near one, all the way to its other end, bent in there like a rake. They drag: everything before them goes to his mouth, their ends
## plough the paving. He leans over it; the arms run back into the water; his jaws slam on what came; he grinds it, and lies there a moment: one strikes his side.
static func _rakes(f, M: Dictionary, t: float, dt: float) -> void:
	var K: Dictionary = Feast.RAKE
	var e_ := 1.0 if f.side < 0 else -1.0
	var g := "rakel" if f.side < 0 else "raker"
	var at := rake_at(f.side)
	var rise: float = K["rise"]
	var slam: float = rise + float(K["reach"])
	var shuts: float = M["shuts"]
	var jam: bool = M.get("jam", false)
	var over: float = shuts + (float(Feast.JAM["stay"]) if jam else 0.0)
	var gone: float = over + float(K["shut"]) + float(K["rest"])
	var k := 0
	var lift := 0.0
	var aside := 0.0
	var into := 0.0
	if t < rise:
		lift = -440.0 * pow(1.0 - minf(1.0, t / 0.27), 1.6)
		if t > 0.29:
			k = 1 + mini(3, int((t - 0.29) / (rise - 0.29) * 4.0))
	elif t < slam:
		# (as his arms draw back he gives back)
		k = 5 if t < slam - 0.42 else (7 if t > slam - 0.30 else 5)
		aside = 2.6 * sin(t * 83.0) * sm(slam - 0.42, slam - 0.1, t)
	elif t < shuts and t < slam + 0.10:
		k = 4
	elif t < shuts - 0.07:
		# (they pull, and he with them, hand over hand)
		k = [6, 5, 7, 5][int((t - slam) / 0.13) % 4] if t < shuts - 0.40 else 8
		aside = 2.4 * sin(t * 71.0)
		into = 20.0 * sm(shuts - 0.45, shuts - 0.05, t)
	elif t < shuts:
		# (what comes flying holds them open: they never go to)
		k = (9 if t < shuts - 0.034 else 10) if not f.wrecks.any(func(w): return w.get("dragged", false)) else 8
		into = 24.0
	elif t < over:
		# (what came with it holds his jaws open)
		var x := t - shuts
		var hard := sm(0.9, 1.0, fmod(x, 1.7)) * (1.0 - sm(1.5, 1.6, fmod(x, 1.7)))
		if t > over - float(Feast.JAM["cracks"]):
			hard = 1.0
		k = 14 if hard < 0.3 else (15 if int(x / 0.16) % 2 == 0 else 16)
		aside = 9.0 * sin(x * 88.0) * exp(-x * 9.0) + 2.8 * hard * sin(t * 83.0)
		into = 12.0
	elif t < gone:
		var x := t - over
		if jam and not M.has("snapped"):
			# (it breaks: his jaws go to through it)
			M["snapped"] = true
			_splinters(at + Vector3(e_ * 38.0, 126.0, 52.0), 1.5)
		k = 11 if x < 0.10 else ((12 if int(x / 0.10) % 2 == 0 else 13) if x < 0.62 else 0)
		aside = 8.0 * sin(t * 96.0) * exp(-x * 11.0) + 2.0 * sin(t * 2.9)
		into = 24.0 * (1.0 - sm(0.3, 0.9, x))
		lift = -13.0 * f.struck * absf(sin(f.struck * 7.0))
	else:
		lift = -440.0 * pow((t - gone) / Feast.DIVE, 1.5)
	var open_: float = RAKE_OPEN[k]
	var o := at + Vector3(aside + e_ * into * 0.62, _deep_by(open_) + lift, into * 0.5)
	M["here"] = Vector3(at.x, 0.0, at.z)
	put("him", g, k, o)
	if t > 0.14:
		_sheds(o, open_, 4 if t < rise + 0.1 else (1 if randf() < 0.5 else 0))
		M["stir"] = float(M.get("stir", 0.0)) - dt
		if M["stir"] <= 0.0 and t < gone:
			M["stir"] = 0.15 if t < rise + 0.1 or absf(t - shuts) < 0.2 else 0.45
			ring(Vector3(at.x, 0.0, at.z), 190.0, 1.0 if t < rise + 0.1 or absf(t - shuts) < 0.2 else 0.6)
	# --- his arms ---
	for i in 2:
		_rakes_arm(f, M, i, t, e_)
	# --- his eye in his mouth: it looks over what comes; before his jaws shut it is gone ---
	var hero := W(G["hero"].x, G["hero"].y, 34.0)
	if jam and t >= shuts and t < over:
		# (IT STANDS ACROSS HIS MOUTH, broken in the middle, each end on the teeth of one of his halves: rendered with him, tools/eye6/jam6.py; so what of him lies before it hides it)
		put("held", "held", (0 if f.side < 0 else 9) + (k - 14) * 3 + int(KINDS_[M["w"]]), o, o.z + 96.0)
		var c_ := o + Vector3(e_ * 38.0, 126.0, 52.0)
		if not M.has("crunch"):
			M["crunch"] = true
			G["tip_v"] = float(G["tip_v"]) - 120.0
			_splinters(c_, 1.0)
		elif randf() < (0.10 if k == 14 else 0.55):
			_wood(c_ + Vector3(randf_range(-50, 50), randf_range(-30, 30), 20.0), Vector3(randf_range(-90, 90), randf_range(20, 160), randf_range(20, 160)), 1.4 + 2.6 * randf())
		var way := 1.0 - (1.0 - sm(0.05, 0.40, t - shuts)) - sm(over - 0.30, over - 0.05, t)
		var e := (o + Vector3(e_ * 60.0, 90.0, 60.0)).lerp(W(2.3 if f.side < 0 else 14.7, 4.9, 46.0) + Vector3(9.0 * sin(t * 9.0) * exp(-3.0 * fposmod(t, 0.9)), 0.0, 0.0), way)
		if f.struck > 0.02:
			var d_ := Vector2(e.x - hero.x, e.z - hero.z).normalized()
			e += Vector3(d_.x, 0.35, d_.y) * 13.0 * float(f.struck) * absf(sin(f.struck * 7.0))
		G["eye"] = e
		var up_ := o + Vector3(e_ * 88.0, 116.0, 104.0)
		var end := e + Vector3(0.0, -8.0, -14.0)
		_tongue_along([o + Vector3(e_ * 10.0, -40.0, 10.0), o + Vector3(e_ * 26.0, 30.0, 34.0), o + Vector3(e_ * 56.0, 90.0, 70.0), up_, up_.lerp(end, 0.26) + Vector3(0, 14, 0), up_.lerp(end, 0.52) + Vector3(0, 10, 0), up_.lerp(end, 0.78), end], 26.0)
		_great(e, hero + Vector3((hero.x - e.x) * 0.6, 0.0, 40.0), "hurt" if f.struck > 0.3 else "", "great", e.z + 8.0, 1.0, maxf(24.0, (e.y * C30 + 13.0) * DOT) if way > 0.9 else INF)
		# (it opens again as it comes down on the stone: no flash of it before)
		G["lamp"].w *= sm(0.12, 0.42, t - shuts)
	elif t > rise - 0.12 and t < shuts - 0.10:
		var up_ := sm(rise - 0.12, rise + 0.34, t)
		var home := sm(shuts - 0.42, shuts - 0.12, t)
		var low := o + Vector3(e_ * 26.0, 98.0, 34.0)
		var look := o + Vector3(e_ * 78.0 + 8.0 * sin(t * 2.3), 182.0 + 6.0 * sin(t * 3.1), 104.0)
		var e := low.lerp(look, up_ * (1.0 - home)) + Vector3(0.0, 14.0 * sin(clampf((t - rise - 0.2) / 0.4, 0.0, 1.0) * PI), 0.0)
		G["eye"] = e
		_neck(e, up_, 26.0, t)
		_great(e, e + Vector3(clampf(hero.x - e.x, -90.0, 90.0), -30.0, 90.0), "shut" if t < rise + 0.02 or home > 0.6 else ("half" if t < rise + 0.10 or home > 0.2 else ""), "great", INF)
		G["lamp"].w *= sm(rise, rise + 0.2, t) * (1.0 - home)


## Where one of them lies (`i` 0 behind, 1 before) while its end is at `u`: places of its middle from under the water to its tip, as at the left end (tiles; its height in lengths).
static func _rake_lies(i: int, u: float) -> Array:
	var tip := minf(u + 0.75, 16.9)
	if i == 0:
		var e := lerpf(1.7, 4.6, sm(0.6, 6.0, u))
		return [Vector3(2.4, -150, -2.9), Vector3(2.4, -60, -2.9), Vector3(2.6, 12, -2.5), Vector3(lerpf(2.6, e, 0.45), 58, -1.1), Vector3(e, 50, 0.6), Vector3(lerpf(e, u, 0.5), 36, 1.1), Vector3(u - 0.5, 28, 1.3), Vector3(lerpf(u, tip, 0.2), 22, 2.6), Vector3(lerpf(u, tip, 0.65), 15, 4.4), Vector3(tip, 7, 6.1)]
	var e := lerpf(-0.6, 0.7, sm(0.6, 3.5, u))
	return [Vector3(-2.2, -150, 8.7), Vector3(-2.2, -60, 8.7), Vector3(-2.0, 12, 8.8), Vector3(lerpf(-2.0, e, 0.5), 58, 9.2), Vector3(e, 50, 9.6), Vector3(lerpf(e, u, 0.5), 36, 9.8), Vector3(u - 0.5, 28, 9.6), Vector3(lerpf(u, tip, 0.2), 22, 8.4), Vector3(lerpf(u, tip, 0.65), 15, 6.8), Vector3(tip, 7, 5.0)]


## How one of them stands drawn back: up out of the water, back over itself, its end hanging before it.
static func _rake_rears(i: int) -> Array:
	var r := Vector3(2.4, 0, -2.9) if i == 0 else Vector3(-2.2, 0, 8.7)
	var out := []
	# (the one before leans in over the stone: behind it one sees into his mouth)
	for q in ([[0.0, -150.0], [0.0, -60.0], [-4.0, 36.0], [-32.0, 114.0], [-70.0, 186.0], [-78.0, 258.0], [-30.0, 314.0], [50.0, 326.0], [116.0, 288.0], [138.0, 222.0]] if i == 0 else [[0.0, -150.0], [0.0, -60.0], [16.0, 34.0], [56.0, 96.0], [66.0, 164.0], [40.0, 226.0], [58.0, 282.0], [130.0, 296.0], [186.0, 254.0], [196.0, 192.0]]):
		out.append(r + Vector3(float(q[0]) / UNIT, float(q[1]), 0.0))
	return out


## A way's joints, evenly laid, from its end back: `long` lengths in all; `in_` drawn back so far; what there is no way for goes straight down under its foot.
static func _along_way(Q: Array, long: float, in_: float, e_: float) -> PackedVector3Array:
	var P := PackedVector3Array()
	var far := PackedFloat32Array([0.0])
	var n := Q.size() - 1
	for j in n * 8 + 1:
		var g := j / 8.0
		var k := mini(n - 1, int(g))
		var q: Vector3 = (Q[k] as Vector3).cubic_interpolate(Q[k + 1], Q[maxi(0, k - 1)], Q[mini(n, k + 2)], g - k)
		P.append(W(q.x if e_ > 0.0 else 17.0 - q.x, q.z, q.y))
		if j > 0:
			far.append(far[j - 1] + P[j].distance_to(P[j - 1]))
	var out := PackedVector3Array()
	var z := 0
	for i in N:
		var x := far[-1] - (1.0 - i / 32.0) * long - in_
		if x <= 0.0:
			out.append(P[0] + Vector3(0, x, 0))
			continue
		while z < P.size() - 2 and far[z + 1] < x:
			z += 1
		out.append(P[z].lerp(P[z + 1], clampf((x - far[z]) / maxf(0.01, far[z + 1] - far[z]), 0.0, 1.0)))
	return out


static func _rakes_arm(f, M: Dictionary, i: int, t: float, e_: float) -> void:
	var K: Dictionary = Feast.RAKE
	var slam: float = float(K["rise"]) + float(K["reach"]) + i * float(K["next"])
	var sets_off: float = float(K["rise"]) + float(K["reach"]) + float(K["holds"]) + i * float(K["lag"])
	var done: float = sets_off + float(K["sweep"])
	var up_: float = float(K["rise"]) - 0.20 + 0.08 * i
	if t < up_ or t > done + 0.50:
		return
	if not M.has("rk%d" % i):
		M["rk%d" % i] = {"past": [], "long": 0.0}
	var A: Dictionary = M["rk%d" % i]
	const FALLS := 0.135
	const LONG := 930.0
	var P := PackedVector3Array()
	var fall := clampf((t - slam + 0.022 + FALLS) / FALLS, 0.0, 1.0)
	var R := PackedFloat32Array()
	var U := PackedVector3Array()
	R.resize(N)
	U.resize(N)
	var u := 17.2
	if t >= sets_off:
		var was_: float = f.rake_front(i)
		u = 0.6 if was_ == INF else (was_ if e_ > 0.0 else 17.0 - was_)
	var lies := PackedVector3Array()
	if fall > 0.0:
		lies = _along_way(_rake_lies(i, u), LONG, 1000.0 * pow(clampf((t - done) / 0.48, 0.0, 1.0), 1.7), e_)
	if fall < 1.0:
		# (up out of the water, its end first; drawn back; held, straining)
		var out_ := clampf((t - up_) / 0.42, 0.0, 1.0)
		P = _along_way(_rake_rears(i), LONG, 640.0 * pow(1.0 - out_, 1.8), e_)
		var hard := sm(slam - 0.42, slam - FALLS, t)
		for j in N:
			var s := j / 32.0
			if P[j].y > 0.0:
				P[j] += Vector3(-e_ * 46.0 * hard * s + 5.0 * sin(t * 7.0 - s * 9.0) + 2.6 * hard * sin(t * 79.0 + s * 5.0), 24.0 * hard * s, 9.0 * sin(t * 4.0 + s * 6.0 + i * 2.0))
			if fall > 0.0:
				var w := pow(clampf(fall * 1.34 - s * 0.34, 0.0, 1.0), 3.0)
				P[j] = P[j].lerp(lies[j], w) + Vector3(0.0, 150.0 * s * sin(w * PI), 0.0)
	else:
		P = lies
		var age := t - slam
		for j in N:
			var s := j / 32.0
			if P[j].y > -20.0:
				# (it bounces once along its length; as it drags, its muscles go along it, and its end claws)
				P[j].y += maxf(0.0, 13.0 * exp(-age * 7.0) * sin(age * 32.0 - s * 8.0)) * s
				P[j].z += (3.5 * sin(age * 9.0 - s * 13.0) + 5.0 * sin(age * 17.0) * pow(s, 3.0)) * sm(0.15, 0.4, s)
	var inner := e_ * (1.0 if i == 0 else -1.0)
	for j in N:
		var s := j / 32.0
		R[j] = girth(s) * (1.0 + 0.05 * sin(t * 8.0 - s * 14.0))
		if P[j].y > 0.0 and fall >= 1.0:
			P[j].y = maxf(P[j].y, R[j] * 0.60)
		var w := (P[mini(32, j + 1)] - P[maxi(0, j - 1)]).normalized()
		# (standing it shows its suckers half to us; lying they are on the inner side of its bend)
		var stands_ := Vector3(e_ * w.y, -e_ * w.x, 1.7 * absf(w.y) + 0.2)
		U[j] = stands_.lerp(Vector3(-w.z * inner, -0.55, w.x * inner), pow(clampf(fall * 1.34 - s * 0.34, 0.0, 1.0), 2.0))
	for n in 3:
		for j in range(1, N - 1):
			U[j] = (U[j - 1] + U[j] * 2.0 + U[j + 1]) * 0.25
	lay(limb("rake%d" % i, "arm"), P, R, U)
	# (the streak of its hide behind it as it comes down: as the arm that slams; and the water flung off it)
	var t_ := t - slam + float(Feast.ARM["hit"])
	var past: Array = A["past"]
	if t_ > float(Feast.ARM["up"]) - 0.05 and t < slam + 0.1:
		var had = past[-1][1] if not past.is_empty() else null
		if past.is_empty() or float(past[-1][0]) < t_ - 0.004:
			past.append([t_, P])
		A["past"] = past.slice(-8)
		if had != null and fall > 0.05 and fall < 1.0:
			for j in range(9, N):
				var v: Vector3 = (P[j] - had[j]) / maxf(0.001, float(G["dt"]))
				if v.length() > 260.0 and G["drops"].size() < 260 and randf() < 0.3 + 0.6 * j / 32.0:
					G["drops"].append({"p": had[j].lerp(P[j], randf()), "v": v * randf_range(0.05, 0.15) + Vector3(randf_range(-60, 60), randf_range(20, 150), randf_range(-60, 60)), "r": 1.0 + 2.6 * pow(randf(), 2.0), "t": 0.0, "c": 0})
	A["t_"] = t_
	if G["drips"].size() < 40 and randf() < 0.5:
		var j := randi_range(4, 30)
		if P[j].y > 0.0:
			G["drips"].append({"p": P[j] + Vector3(0, -0.4 * R[j], 0.8 * R[j]), "l": randf_range(5.0, 16.0), "t": 0.3, "v": 0.0})
	# IT PLOUGHS: what lies before it is shoved along, setts torn up; grooves behind it
	if t >= sets_off and t < done:
		var go := -e_
		for n in 5:
			var j := randi_range(22, 32)
			var p := Vector2(P[j].x / UNIT + 8.5, P[j].z / UNIT + 5.5)
			if not f.holds_stone(p, 0.0) or p.x < 0.2 or p.x > 16.8:
				continue
			_crumb(P[j] + Vector3(go * (R[j] + 6.0), 3.0 - P[j].y, randf_range(-16, 16)), Vector3(go * randf_range(160.0, 640.0), randf_range(60.0, 300.0), randf_range(-110, 130)), 1.6 + 5.5 * pow(randf(), 2.3))
			if randf() < 0.10:
				_block(P[j] + Vector3(go * (R[j] + 10.0), 6.0, 0.0), Vector3(go * randf_range(200.0, 620.0), randf_range(120.0, 380.0), randf_range(-90, 120)))
		var row: Array = G["grooves"]
		for n in 9:
			# (here and there its end bites into the paving: short gouges, never two alike, none in a line with the next)
			var p := Vector2(P[22 + n].x / UNIT + 8.5, P[22 + n].z / UNIT + 5.5)
			var cell := floorf(p.x / 0.9 + n * 0.37)
			var key := "g%d" % n
			if A.get(key, INF) != cell:
				A[key] = cell
				if h(cell + n * 13.0, 3.0 + i) < 0.15 and row.size() < 90:
					var from := p + Vector2(0.0, 0.5 * (h(cell, n * 5.0 + i) - 0.5))
					var to := from + Vector2(go * lerpf(0.7, 1.9, h(cell * 3.0, n + 1.0)), 0.42 * (h(cell * 7.0, n + 4.0) - 0.5))
					if Stone.sett(from) and Stone.sett(to) and minf(from.x, to.x) > 0.2 and maxf(from.x, to.x) < 16.8:
						row.append([from, to, G["t"], h(from.x * 3.1, from.y * 7.7)])


## What their ends tore in the paving: gouges, deep where they begin, running out; the stone they threw up lies along them. They fade.
const GROOVES := 12.0
static func _grooves(c: CanvasItem) -> void:
	var row: Array = G["grooves"]
	for q in row:
		var age: float = float(G["t"]) - float(q[2])
		var z: float = q[3]
		if age < 0.0 or z < sm(GROOVES * 0.55, GROOVES, age):
			continue
		var a := uv(q[0].x, q[0].y)
		var b := uv(q[1].x, q[1].y).lerp(a, 1.0 - sm(0.0, 0.10, age))
		if a.distance_to(b) < 4.0:
			continue
		var n := (b - a).normalized().orthogonal() * lerpf(2.6, 4.6, z)
		var m := a.lerp(b, 0.35) + Vector2(0, 2.0 * (z - 0.5))
		c.draw_colored_polygon(PackedVector2Array([a.round(), (m - n).round(), b.round(), (m + n).round()]), Color("#1c1931"))
		c.draw_line((a + Vector2(0, 3)).round(), (m + n + Vector2(0, 1)).round(), Color("#8b8999"), 1.0)
		c.draw_line((m + n + Vector2(0, 1)).round(), b.round(), Color("#6a6987"), 1.0)
		for i in 3:
			var p := (a.lerp(b, h(z, i + 1.0)) + Vector2(6.0 * (h(z * 3.0, i) - 0.5), 5.0 + 4.0 * h(z * 5.0, i))).round()
			c.draw_rect(Rect2(p, Vector2(3, 2)), Color("#5f5f7d"))
			c.draw_rect(Rect2(p + Vector2(0, 2), Vector2(3, 1)), Color("#1f1c38"))
	G["grooves"] = row.filter(func(q): return float(G["t"]) - float(q[2]) < GROOVES)


## A limb strung through places: rounded between them, its under side down.
static func _strung(name: String, Q: Array, r: Array, inner := 1.0) -> void:
	var L := limb(name, "arm")
	var P := PackedVector3Array()
	var R := PackedFloat32Array()
	var U := PackedVector3Array()
	P.resize(N)
	R.resize(N)
	U.resize(N)
	var n := Q.size() - 1
	# (its pieces as long as they are painted: even steps along the way of it, not from place to place)
	var far := PackedFloat32Array([0.0])
	for i in n:
		far.append(far[i] + (Q[i] as Vector3).distance_to(Q[i + 1]))
	for i in N:
		var want_ := far[n] * i / 32.0
		var q := 0
		while q < n - 1 and far[q + 1] < want_:
			q += 1
		var g := q + clampf((want_ - far[q]) / maxf(1.0, far[q + 1] - far[q]), 0.0, 1.0)
		var k := mini(n - 1, int(g))
		P[i] = (Q[k] as Vector3).cubic_interpolate(Q[k + 1], Q[maxi(0, k - 1)], Q[mini(n, k + 2)], g - k)
		R[i] = lerpf(r[k], r[k + 1], g - k)
		# (its suckers on the inner side of its bend, in line with it, turned a little to us: along the far edge one sees them, of the near arm one sees the back)
		var w: Vector3 = (Q[mini(n, k + 1)] as Vector3) - (Q[k] as Vector3)
		U[i] = Vector3(-w.z * inner, 0.0, w.x * inner).normalized() + Vector3(0, -0.45, 0.0)
	for t in 3:
		for i in range(1, N - 1):
			U[i] = (U[i - 1] + U[i] * 2.0 + U[i + 1]) * 0.25
	lay(L, P, R, U)


# --- THE ARM: up out of the water along its own bow, drawn back like a snake, over, down; it lies; and back into the water along the way it lies ---

## As thick as in the picture the owner said yes to, foot to tip (boss_cines/eye_anew.gd has the same two arms).
const GIRTH := [50.0, 49.0, 48.0, 46.0, 44.0, 42.0, 39.0, 34.0, 29.0, 23.5, 17.5, 11.0, 4.0]
static func girth(s: float) -> float:
	var g := clampf(s, 0.0, 1.0) * 12.0
	var i := mini(11, int(g))
	return lerpf(GIRTH[i], GIRTH[i + 1], g - i)


## How far under the water it begins, lengths; and how much of it is under when it stands.
const DEEP_ := 150.0
const UNDER_ := DEEP_ + SEA
## The way it stands (degrees from the way it will fall, by how much of it is out): it hooks over as it comes; DRAWN BACK, its foot leans off and the rest of it folds forward over it.
const STANDS_BY := [0.0, 0.18, 0.38, 0.52, 0.70, 0.86, 1.0]
const STANDS := [90.0, 96.0, 100.0, 70.0, 8.0, -52.0, -96.0]
const DRAWN_BY := [0.0, 0.12, 0.30, 0.44, 0.60, 0.78, 1.0]
const DRAWN := [96.0, 122.0, 141.0, 112.0, 34.0, -14.0, 28.0]


static func _by(at: Array, of: Array, x: float) -> float:
	for i in range(1, at.size()):
		if x <= float(at[i]):
			return lerpf(of[i - 1], of[i], clampf((x - float(at[i - 1])) / (float(at[i]) - float(at[i - 1])), 0.0, 1.0))
	return of[-1]


## WHERE IT STANDS IN THE WATER: [its foot, lengths; how far that is behind the place the rules reckon from; how far to the stone's edge the way it falls]. Before the far side,
## and at a corner, it stands further off than they say, so that open water is seen between it and the stone; what it reaches and strikes stays theirs.
static func arm_foot(M: Dictionary) -> Array:
	var way := Vector2.from_angle(float(M["way"]) + float(M.get("swept", 0.0)))
	var r := Vector2((float(M["root"].x) - 8.5) * UNIT, (float(M["root"].y) - 5.5) * UNIT)
	# (found to a hair: it goes sideways through the water while it rears and as it drags, and must not go in steps)
	var free := func(x: float) -> bool: return absf(r.x - way.x * x) >= 398.0 or r.y - way.y * x <= -340.0
	var more := _first(free, 150.0)
	var foot := r - way * more
	return [foot, more, _first(func(x: float) -> bool: return absf(foot.x + way.x * x) <= 320.0 and absf(foot.y + way.y * x) <= 207.0, 420.0)]


## How far along something is first so, between 0 and `most`.
static func _first(so: Callable, most: float) -> float:
	var x := 0.0
	while x < most and not so.call(x):
		x += 14.0
	if x <= 0.0 or x >= most:
		return clampf(x, 0.0, most)
	var a := x - 14.0
	for i in 6:
		var m := (a + x) * 0.5
		if so.call(m):
			x = m
		else:
			a = m
	return x


## HOW IT LIES, seen from its side: [along, height]: up out of the water, over the rim clear of it, down, and flat to its end.
static func _lies_so(edge: float, more: float) -> PackedVector2Array:
	var e := minf(edge, 420.0)
	# (the more room it has, the flatter it comes out: no tight bend, in which its suckers would lie over each other)
	var lean := 62.0 * clampf((e - 70.0) / 70.0, 0.0, 1.0)
	var out := PackedVector2Array([Vector2(-lean * 1.25, -DEEP_), Vector2(-lean * 0.55, -78)])
	var a := out[1]
	var b := Vector2(-lean * 0.05, 14)
	var c := Vector2(maxf(e - 74.0, e * 0.36), 57)
	var d := Vector2(e - 2.0, 57)
	for i in range(1, 25):
		out.append(a.bezier_interpolate(b, c, d, i / 24.0))
	out.append_array([Vector2(e + 34, 52), Vector2(e + 68, 42), Vector2(e + 104, 33), Vector2(maxf(e + 180, more + float(Feast.ARM["long"]) * UNIT), 20)])
	return out


## (before the far side it coils ACROSS the picture, its head folded over toward the middle, so that one sees it coil; it comes round as it falls)
static func _coils(M: Dictionary) -> float:
	var way := Vector2.from_angle(float(M["way"]))
	if float(M["root"].y) > 0.0 or way.y < 0.4:
		return 0.0
	return way.angle_to(Vector2(1.0 if float(M["root"].x) < 8.5 else -1.0, 0.30).normalized())


## Its joints at a time of its move: angles along it, added up from its foot; it goes over from its foot out, the tip last and fastest.
static func arm_joints(M: Dictionary, t: float) -> PackedVector3Array:
	var A: Dictionary = Feast.ARM
	var up: float = A["up"]
	var hit: float = A["hit"]
	var end: float = float(M["end"])
	var way := Vector2.from_angle(float(M["way"]) + float(M.get("swept", 0.0)))
	var side := Vector2(way.y, -way.x) * -1.0
	var S_ := arm_foot(M)
	var foot: Vector2 = S_[0]
	var more: float = S_[1]
	var edge: float = S_[2]
	var fall := clampf((t - up) / (hit - up), 0.0, 1.0)
	var age := t - hit
	var pull := clampf((t - end) / float(A["pull"]), 0.0, 1.0)
	# (how it will lie, in even steps)
	var L := _lies_so(edge, more)
	var far := PackedFloat32Array([0.0])
	for i in range(1, L.size()):
		far.append(far[i - 1] + L[i - 1].distance_to(L[i]))
	var one: float = far[-1] / 32.0
	var flat := PackedVector2Array()
	var q := 1
	for i in N:
		while q < L.size() - 1 and far[q] < one * i:
			q += 1
		flat.append(L[q - 1].lerp(L[q], clampf((one * i - far[q - 1]) / maxf(0.01, far[q] - far[q - 1]), 0.0, 1.0)))
	var out_ := 32.0 * one - UNDER_
	# (it draws back, and strains so for a moment before it comes)
	var draw := sm(up * 0.50, up + 0.02, t)
	var strain := sm(up * 0.80, up, t) * (1.0 - fall)
	var P := PackedVector3Array()
	P.resize(N)
	var turn := _coils(M)
	# (held a moment longer; then down in four pictures: tools/eye6/arm_force.py measures it against the strongest boss blow in the game)
	var k := pow(clampf(fall * 1.34, 0.0, 1.0), 4.0)
	# (o: over the ground from its foot; p: how far along the way it falls, how high)
	var p := Vector2(flat[0].x * k, flat[0].y)
	var o := way * p.x
	for i in N:
		var s := i / 32.0
		if i > 0:
			var x := (i - 0.5) * one - UNDER_
			var ang := lerpf(_by(STANDS_BY, STANDS, x / out_), _by(DRAWN_BY, DRAWN, x / out_), draw)
			ang += (3.5 * sin(t * 7.0 - x * 0.012) + 1.6 * strain * sin(t * 74.0 + x * 0.03)) * clampf(x / 200.0, 0.0, 1.0)
			var d := flat[i] - flat[i - 1]
			var lie := rad_to_deg(atan2(d.y, d.x))
			# (over it goes: slow out of its coil, then all at once, its foot first, its end last)
			k = pow(clampf(fall * 1.34 - (s - 0.5 / 32.0) * 0.34, 0.0, 1.0), 4.0)
			ang = lerpf(ang, lie, k)
			if age > 0.0:
				# (it bounces once along its length, then only twitches)
				ang += (13.0 * exp(-age * 7.0) * sin(age * 34.0 - s * 9.0) * s + 2.4 * sin(age * 11.0 - s * 14.0) * s * sm(0.3, 0.6, age)) * (1.0 - pull)
			var go := Vector2.from_angle(deg_to_rad(ang)) * one
			o += (way.rotated(turn * (1.0 - k)) if turn != 0.0 else way) * go.x
			p = Vector2(o.dot(way), p.y + go.y)
		var g := girth(s) * 0.62
		var y := p.y
		if k > 0.75 and p.x > edge + 40.0:
			y = maxf(y, g)
			if age >= 0.0:
				y = lerpf(y, g + maxf(0.0, 10.0 * exp(-age * 5.0) * sin(age * 30.0 - s * 8.0)), 0.8 * sm(edge + 40.0, edge + 120.0, p.x))
		# HE NEVER LIES STRAIGHT (eye_feast.gd `bend`): it winds as it comes down, and goes on winding a little; its end feels about
		var off := Feast.bend(M, clampf((p.x - more) / (float(A["long"]) * UNIT), 0.0, 1.05)) * k
		off += 0.30 * sin(t * 2.6 + 1.0) * clampf((s - 0.3) / 0.7, 0.0, 1.0) * (1.0 - k)
		if age > 0.0:
			off += (0.13 * sin(age * 3.1 - s * 11.0) * smoothstep(0.1, 0.4, s) + 0.42 * sin(age * 4.3 + 1.0) * pow(maxf(0.0, s - 0.74) / 0.26, 1.6)) * (1.0 - pull)
		P[i] = Vector3(foot.x + o.x + side.x * off * UNIT, y, foot.y + o.y + side.y * off * UNIT)
	if age > 0.12 and pull < 0.6:
		var g := sm(0.12, 0.6, age) * (1.0 - sm(0.0, 0.35, pull))
		for i in range(26, N):
			var e := (i - 26) / 6.0
			# (off the stone it hangs over the edge and holds it; on it, the last of it stands up and looks for him. Over the far edge too: hung down there the stone would cut it off)
			var u: float = P[i].x / UNIT + 8.5
			var v: float = P[i].z / UNIT + 5.5
			if v > 0.0 and (u < 0.0 or u > 17.0 or v > 11.0):
				P[i].y = lerpf(P[i].y, -20.0 * e, g)
			else:
				P[i].y += (34.0 * e * e + 8.0 * sin(age * 7.0) * e) * g
	for q_ in F.EYE3["pillars"]:
		_round_post(P, W(q_.x, q_.y))
	# (wherever it was turned aside it goes round in a bow: nowhere a corner)
	if age > 0.0:
		for n in 7:
			var Q := P.duplicate()
			for i in range(10, 27):
				P[i] = Q[i] * 0.4 + (Q[i - 1] + Q[i + 1]) * 0.3
		for q_ in F.EYE3["pillars"]:
			_round_post(P, W(q_.x, q_.y))
	# IT COMES ALONG ITS OWN BOW, tip first; and is drawn back into the water along the way it lies, slow at first, then all at once
	var in_ := 0.0
	if t < up * 0.74:
		in_ = (out_ + 70.0) * pow(1.0 - clampf(t / (up * 0.74), 0.0, 1.0), 1.5)
	elif pull > 0.0:
		in_ = (out_ + 90.0) * pow(pull, 1.7)
	return _slid(P, in_) if in_ > 0.5 else P


## Drawn back so many lengths along the way it goes; under its foot, straight down.
static func _slid(P: PackedVector3Array, by: float) -> PackedVector3Array:
	var far := PackedFloat32Array([0.0])
	for i in range(1, N):
		far.append(far[i - 1] + P[i - 1].distance_to(P[i]))
	var out := PackedVector3Array()
	var q := 1
	for i in N:
		var x := far[i] - by
		if x <= 0.0:
			out.append(P[0] + Vector3(0, x, 0))
			continue
		while q < N - 1 and far[q] < x:
			q += 1
		out.append(P[q - 1].lerp(P[q], clampf((x - far[q - 1]) / maxf(0.01, far[q] - far[q - 1]), 0.0, 1.0)))
	return out


## Where it stands in the water.
static func _foot_of(M: Dictionary) -> Vector3:
	var o: Vector2 = arm_foot(M)[0]
	return Vector3(o.x, 0.0, o.y)


## WHERE AN OBELISK STANDS IN ITS WAY it lies round the foot of it, pressed to it, never through it.
static func _round_post(P: PackedVector3Array, post: Vector3) -> void:
	var c := -1
	var best := 130.0
	for i in range(7, N):
		var d := Vector2(P[i].x - post.x, P[i].z - post.z).length() - girth(i / 32.0)
		if P[i].y < 150.0 and d < best:
			best = d
			c = i
	if c < 0 or best > 24.0:
		return
	var a: Vector3 = P[maxi(0, c - 1)]
	var b: Vector3 = P[mini(N - 1, c + 1)]
	var go := Vector2(b.x - a.x, b.z - a.z).normalized()
	var n := go.orthogonal()
	if n.dot(Vector2(P[c].x - post.x, P[c].z - post.z)) < 0.0:
		n = -n
	for i in range(maxi(6, c - 6), mini(N, c + 7)):
		var d := Vector2(P[i].x - post.x, P[i].z - post.z)
		var room := (girth(i / 32.0) + 24.0) * 1.12
		var along := d.dot(go)
		if absf(along) < room:
			var need := sqrt(room * room - along * along) - d.dot(n)
			if need > 0.0:
				P[i] += Vector3(n.x, 0.0, n.y) * need


static func _the_arm(f, M: Dictionary, t: float) -> void:
	var L := limb("arm", "arm")
	var P := arm_joints(M, t)
	var way := Vector2.from_angle(float(M["way"]) + float(M.get("swept", 0.0)))
	var R := PackedFloat32Array()
	var U := PackedVector3Array()
	R.resize(N)
	U.resize(N)
	var age := t - float(Feast.ARM["hit"])
	var gone := t - float(M["end"])
	# (struck, it flinches from the blow where that landed)
	if f.struck > 0.02 and age > 0.0:
		var o := W(G["hero"].x, G["hero"].y)
		for i in range(6, N):
			var d := Vector2(P[i].x - o.x, P[i].z - o.z)
			var by: float = 11.0 * float(f.struck) * exp(-pow(d.length() / 105.0, 2.0)) * sin(f.struck * 9.0)
			P[i] += Vector3(d.normalized().x * by, 0.0, d.normalized().y * by)
	# (fallen, it does not turn about itself on the way from the water to the stone)
	var fallen_ := sm(float(Feast.ARM["up"]), float(Feast.ARM["hit"]), t)
	var turn_ := _coils(M)
	var hd := way.rotated(turn_ * (1.0 - fallen_))
	for i in N:
		var s := i / 32.0
		# (it lives: a slow wave of muscle goes along it)
		R[i] = girth(s) * (1.0 + (0.035 * sin(t * 5.0 - s * 15.0) if age < 0.0 else 0.05 * sin(age * 6.0 - s * 13.0)))
		var w := (P[mini(32, i + 1)] - P[maxi(0, i - 1)]).normalized()
		var flat := Vector2(w.x, w.z).dot(hd)
		# (standing, he shows his suckers half to us; lying, they are under him)
		# (fallen, it does not turn about itself on the way from the water to the stone: its under side stays under it)
		U[i] = Vector3(hd.x * w.y, -flat, hd.y * w.y + (1.9 if turn_ == 0.0 else 1.1) * absf(w.y) * (1.0 - fallen_))
		# (in its bow it turns its inner side to us: the row of its suckers from the water up; on the stone they lie under it. It turns slowly, over half its length)
		var to_us := 1.0 if way.x >= 0.0 else -1.0
		# (where it stands up out of the water its suckers are on the inner side of its bow, toward where it lies)
		var lies_ := Vector3(-w.z * to_us, -0.35, w.x * to_us + 0.25 * absf(w.y)).lerp(Vector3(way.x, 0.0, way.y + 0.50), smoothstep(0.30, 0.85, w.y))
		U[i] = U[i].lerp(lies_, fallen_)
	lay(L, P, R, U)
	# (THE WATER IN ITS HIDE IS FLUNG OFF IT as it whips over: a torn arc of it, all along its way, most from its end)
	var was_ = M.get("was")
	var dt_: float = maxf(0.001, float(G["dt"]))
	if was_ != null and t > float(Feast.ARM["up"]) + 0.08 and age < 0.05:
		for i in range(9, N):
			var v: Vector3 = (P[i] - was_[i]) / dt_
			if v.length() < 260.0:
				continue
			for n_ in 2:
				if G["drops"].size() < 200 and randf() < 0.35 + 0.65 * i / 32.0:
					var back_: float = randf()
					G["drops"].append({"p": was_[i].lerp(P[i], back_) + Vector3(randf_range(-0.8, 0.8), randf_range(0.0, 1.0), randf_range(-0.8, 0.8)) * R[i], "v": v * randf_range(0.05, 0.17) + Vector3(randf_range(-60, 60), randf_range(10, 120), randf_range(-60, 60)), "r": 1.0 + 2.4 * pow(randf(), 2.2), "t": 0.0, "c": 0})
	M["was"] = P
	if t > float(Feast.ARM["up"]) - 0.05 and age < 0.2:
		var past_: Array = M.get("past", [])
		if past_.is_empty() or float(past_[-1][0]) < t - 0.004:
			past_.append([t, P])
		M["past"] = past_.slice(-8)
	G["arm"] = P
	# (water runs off it, thick at first; drawn off, it takes with it what it lay on)
	if G["drips"].size() < 26 and randf() < (0.95 if age < 0.5 else 0.3):
		for n_ in 3 if age < 0.0 else 1:
			var i := randi_range(4, 30)
			if P[i].y > 0.0:
				G["drips"].append({"p": P[i] + Vector3(randf_range(-0.9, 0.9), -0.4, 0.8) * R[i], "l": randf_range(5.0, 16.0), "t": 0.3, "v": 0.0})
	if gone > 0.10 and gone < 0.52:
		for n_ in 3:
			var i := randi_range(9, 32)
			if absf(P[i].x) < 312.0 and absf(P[i].z) < 200.0 and P[i].y > -4.0 and P[i].y < R[i] * 1.3:
				_crumb(Vector3(P[i].x, 5.0, P[i].z + R[i] * 0.9), Vector3(-way.x * randf_range(60.0, 380.0), randf_range(30.0, 150.0), -way.y * randf_range(60.0, 380.0)), 1.5 + 3.5 * pow(randf(), 2.5))
	# (DRAGGED ACROSS THE STONE it shoves before it what it broke)
	var swept_ := float(M.get("swept", 0.0))
	var turns := (swept_ - float(M.get("swept_was", swept_))) / dt_
	M["swept_was"] = swept_
	if absf(turns) > 0.12:
		var to_ := -way.orthogonal() * signf(turns)
		for n_ in 6:
			var i := randi_range(9, 30)
			var at_ := Vector2(P[i].x, P[i].z) + to_ * R[i]
			if absf(at_.x) < 312.0 and absf(at_.y) < 200.0:
				_crumb(Vector3(at_.x, 4.0, at_.y), Vector3(to_.x * randf_range(80.0, 380.0) + randf_range(-60, 60), randf_range(50.0, 230.0), to_.y * randf_range(80.0, 380.0) + randf_range(-60, 60)), 1.5 + 5.0 * pow(randf(), 2.4))
	if gone >= 0.0 and not M.has("wet"):
		# (what it leaves on the stone: the wet of it, the slabs it broke)
		M["wet"] = true
		G["trails"] = (G.get("trails", []) as Array).slice(-1) + [{"M": M.duplicate(), "t": 0.0}]


# --- what he spat ---

const KINDS_ := {"wagon": 0, "ram": 1, "mast": 2}
## Boards, splinters, dust of wood, out to all sides.
static func _splinters(at: Vector3, hard: float) -> void:
	for i in int(70 * hard):
		var a := randf() * TAU
		_wood(at + Vector3(cos(a) * 40.0, randf_range(-26, 26), 14.0), Vector3(cos(a) * randf_range(60, 430), randf_range(-40, 420), randf_range(-60, 260)) * (0.7 + 0.3 * hard), 1.6 + 6.0 * pow(randf(), 2.2))
	for i in int(9 * hard):
		var a := randf() * TAU
		_plank(at + Vector3(cos(a) * 30.0, randf_range(-10, 30), 16.0), Vector3(cos(a) * randf_range(90, 360), randf_range(120, 430), randf_range(-40, 220)))


## THE ARM ROLLS IT BEFORE ITSELF (`roll`, tools/eye6/jam6.py): over and over about its own length, as fast as it goes along, boards off it at every turn; and with the last of its swing
## throws it up off the edge into his open mouth, in time for his jaws. What it does not bring so far lies there as it fell.
const ROLLS := 12
const FLUNG := 0.36
static func _rolled(f, w: Dictionary, k: int, at: Vector3) -> void:
	var M: Dictionary = f.mv
	var dt: float = G["dt"]
	var was: float = w.get("wasx", at.x)
	w["wasx"] = at.x
	if not w.has("roll"):
		w["roll"] = 0.0
		G["tip_v"] = float(G["tip_v"]) + 60.0
		_splinters(at + Vector3(0, 34.0, 10.0), 0.6)
	var s := -1.0 if f.side < 0 else 1.0
	var going: bool = w.get("dragged", false) and M.get("k", "") == "rake" and not M.has("done")
	w["roll"] = float(w["roll"]) + (at.x - was) / 40.0
	var p := at + Vector3(0, 9.0 * absf(sin(float(w["roll"]) * 2.0)) if going else 0.0, 0)
	var deep := INF
	if going:
		var x := absf(at.x - was)
		if x > 1.0:
			for i in 2:
				_wood(at + Vector3(randf_range(-40, 40), 8.0, randf_range(-20, 40)), Vector3(s * randf_range(60, 420), randf_range(60, 300), randf_range(-120, 200)), 1.4 + 4.2 * pow(randf(), 2.2))
			if randf() < 0.07:
				_plank(at + Vector3(0, 30.0, 10.0), Vector3(s * randf_range(120, 420), randf_range(160, 380), randf_range(-60, 200)))
		var shuts: float = M["shuts"]
		var q := clampf((float(M["t"]) - shuts + FLUNG) / FLUNG, 0.0, 1.0)
		if q > 0.0:
			var o := rake_at(f.side)
			w["flew"] = float(w.get("flew", 0.0)) + dt * 15.0 * s
			p = at.lerp(o + Vector3(-s * 38.0, 74.0, 52.0), q) + Vector3(0, 4.0 * 78.0 * q * (1.0 - q), 0)
			deep = lerpf(at.z, o.z + 100.0, sm(0.0, 0.5, q))
	var n := posmod(int(floorf((float(w["roll"]) + float(w.get("flew", 0.0))) / TAU * ROLLS)), ROLLS)
	put("wreck%d" % w["id"], "roll", k * ROLLS + n, p, deep)


static func _wrecks(f) -> void:
	for w in f.wrecks:
		if w.has("roll") or w.get("dragged", false):
			_rolled(f, w, KINDS_[w["k"]], W(w["at"].x, w["at"].y))
			continue
		var k: int = {"wagon": 0, "ram": 1, "mast": 2}[w["k"]]
		var at := W(w["at"].x, w["at"].y)
		var t: float = float(w["t"]) / float(Feast.SPIT["fly"])
		if t < 1.0:
			var from: Vector3 = w["mouth"] if w.has("mouth") else W(w["from"], FRONT_V + 0.6, 130.0)
			var p := from.lerp(at + Vector3(0, 20, 0), t) + Vector3(0, 4.0 * 320.0 * t * (1.0 - t), 0)
			put("wreck%d" % w["id"], "wreck", 3 + k + 3 * (int(t * 9.0) % 6), p, p.z + 30.0)
			# (the swamp streams off it all the way)
			for i in 3:
				if G["drops"].size() < 230:
					G["drops"].append({"p": p + Vector3(randf_range(-62, 62), randf_range(-34, 30), randf_range(-24, 24)), "v": (at - from) * 0.5 + Vector3(randf_range(-40, 40), randf_range(-60, 140), randf_range(-40, 40)), "r": 1.0 + 2.6 * pow(randf(), 2.0), "t": 0.0, "c": 0})
		else:
			var a := float(w["t"]) - float(Feast.SPIT["fly"])
			var hop := 13.0 * absf(sin(a * 13.0)) * exp(-a * 6.0)
			if not w.has("fell"):
				w["fell"] = w["at"]
			if a < float(Feast.SPIT["skid"]) * 0.7:
				# (it skids on, splinters and wet before it)
				for i in 3:
					_wood(at + Vector3(randf_range(-70, 70), 5.0, 26.0), Vector3(float(w["skids"]) * 60.0 + randf_range(-160, 160), randf_range(50, 210), randf_range(60, 300)), 1.3 + 3.6 * pow(randf(), 2.2))
			# (it lies where he knocks: it leaps with the stone under it, and rocks)
			var tilt := 0
			if f.mv.get("k", "") == "bite" and float(f.mv["t"]) >= 0.0 and Feast.out_of(Feast.bite_at(f.mv["site"]), w["at"].x, w["at"].y) < 0.12:
				var n := _knock(float(f.mv["t"]) - 0.02)
				var age: float = float(f.mv["t"]) - 0.02 - float(KNOCKS[maxi(0, int(n.y))][0])
				hop += float(KNOCKS[maxi(0, int(n.y))][1]) * 24.0 * sin(PI * clampf(age / 0.10, 0.0, 1.0)) + 9.0 * sm(0.50, 0.90, float(f.mv["t"]))
				tilt = 3 if int(n.y) >= 4 and int(n.y) % 2 == 0 else 0
			put("wreck%d" % w["id"], "wreck", k + tilt, at + Vector3(0, hop + (3.0 * sin(G["t"] * 31.0) if w.get("dragged", false) else 0.0), 0))


# --- he drinks ---

static func _drinks(f, M: Dictionary, t: float, dt: float) -> void:
	_drinks_it(f, Feast.DRINK, W(8.5, FRONT_V), t)


## HE DRINKS, IN THREE GULPS: his mouth opens wide and all the water leans to it and runs in, with what floats on it; his jaws go to, it goes down him, his sides swell; and
## the water stands a step lower on the wall. After the third there is only the bed, he upon it; then he gives it back.
static func _drinks_it(f, K: Dictionary, at: Vector3, t: float) -> void:
	var a: float = K["split"]
	var b: float = K["sink"]
	var g: Vector2 = Feast.gulp_at(t)
	var gone: float = Feast.gone_down(t)
	var pull: float = Feast.draws(t)
	var mid: Vector2 = G["mid"] + Vector2(0, G["tip"])
	var rolls: bool = t > float(K["back"])
	var v: float = f.wave_v()
	# (the bed comes bare with the last of it)
	G["dry"] = 0.0 if rolls and v > 12.0 else sm(0.70, 0.99, gone)
	if float(G["dry"]) > 0.7:
		G["dry"] = 1.0
	G["sunk"] = FenWater.FALLS * floorf(gone * 24.0) / 24.0 if not (rolls and v > -1.0) else 0.0
	# (between two gulps it still runs a little: it does not stand)
	var run: float = float(G.get("run_", 0.0)) + (0.35 + 3.4 * pull) * float(G.get("dt", 0.016)) if t > a and t < b else 0.0
	G["run_"] = run
	G["draws"] = Vector4(mid.x, mid.y - 196.0, maxf(pull, 0.22 * sm(a, a + 0.2, t)) * (1.0 - sm(b - 0.1, b + 0.2, t)), run * 2.2)
	G["takes"] = clampf((t - a) / (b - a), 0.0, 1.0)
	var swells := 0.0
	if t < 0.5:
		put("him", "rise", t / 0.5 * 8.0, at)
	elif t < a:
		put("him", "split", int((t - 0.5) / (a - 0.5) * 8.0), at)
	elif float(G["dry"]) < 1.0 and t < b + 0.1:
		# (wide open while he draws; to with a snap; a bulge goes down him; open again)
		var y := g.y
		if y < 0.62:
			put("him", "gape", fmod(G["t"] * 12.0, 8.0), at + Vector3(0, -10.0 * pull, 0))
		else:
			var q := (y - 0.62) / 0.38
			put("him", "split", [6, 4, 2, 1, 1, 2, 3, 4, 5, 6][clampi(int(q * 10.0), 0, 9)], at + Vector3(0, 13.0 * sin(PI * minf(1.0, q * 1.6)), 0))
			swells = sin(PI * clampf(q * 1.25, 0.0, 1.0))
	if G["pics"].has("him"):
		var fat := 1.0 + (0.05 * (g.x if t < b else 0.0) + 0.05 * swells if t > a and t < b + 0.1 else 0.0)
		for n in ["him", "near"]:
			if G["pics"].has(n):
				G["pics"][n].scale = Vector2(fat, 1.0 + (fat - 1.0) * 0.35 - 0.03 * swells)
	if t > a - 0.3 and t < b + 0.2:
		_floats(t, a, b)
	# (its front is seen from the far edge of the picture on, before it is anywhere near)
	if rolls or (float(G["dry"]) >= 1.0 and f.wave_v(0) > -20.0):
		_rolls(f, mid)


## What floats in the swamp, each at its place till the pull has it: it turns, drifts, races, and goes up over his lip into him. A third of it with each gulp.
const FLOATS := 34
static func _floats(t: float, a: float, b: float) -> void:
	var mouth := Vector2(8.5, FRONT_V + 0.5)
	var one := (b - a) / Feast.GULPS
	for i in FLOATS:
		var n := i % Feast.GULPS
		var ang := TAU * (0.5 + 0.5 * h(i, 31.0)) if i % 5 != 0 else TAU * 0.5 * h(i, 32.0)
		var far := lerpf(6.5, 15.0, h(i, 33.0))
		var from := Vector2(8.5 + cos(ang) * far * 1.35, FRONT_V + sin(ang) * far * 0.85)
		if from.y > -0.4 and from.x > -0.8 and from.x < 17.8:
			from.x = -1.6 - 3.0 * h(i, 34.0) if from.x < 8.5 else 18.6 + 3.0 * h(i, 34.0)
		var goes := t - a - n * one - 0.10 * h(i, 35.0)
		var k := clampf(goes / (one * lerpf(0.52, 0.70, (far - 6.5) / 8.5)), 0.0, 1.0)
		if k >= 1.0:
			continue
		# (it is felt by all of them before it is their turn)
		var e := pow(k, 2.3) + 0.05 * sm(0.0, one, t - a) * (1.0 - k)
		var p := from.lerp(mouth, e)
		var side := (mouth - from).orthogonal().normalized() * sin(PI * e) * 1.5 * (1.0 if from.x < 8.5 else -1.0)
		p += side
		# (round his stone, not through it)
		if p.y > -0.5 and p.x > -0.7 and p.x < 17.7:
			p.x = -0.7 if p.x < 8.5 else 17.7
		var up := sm(0.80, 0.97, e)
		var kind: int = [0, 1, 4, 2, 11, 7, 0, 5, 9, 1, 2, 12, 13, 6, 0, 1, 4][i % 17]
		if k > 0.55 and kind in [0, 1, 2, 7, 9]:
			kind = {0: 2, 1: 3, 2: 3, 7: 8, 9: 10}[kind]
		var y := SEA - float(G["sunk"]) / (C30 * DOT) * (1.0 - up) + 2.0 * sin(G["t"] * 3.0 + i) + up * 176.0
		put("float%d" % i, "drift", kind, W(p.x, p.y, y), W(p.x, p.y).z if up <= 0.0 else W(8.5, FRONT_V).z + 60.0, false, 1.0, from.x > 8.5)


## THE TWO WAVES where the fight has them (tools/eye3d/water.py, group `surge`: 0 to 8 the great one, from a swell to its lip on the ground; 9 to 13 a churning front, lower
## and lower). The first is such a front and no more. The second comes as one long bow, throws its lip, and breaks on the stone's far part; what is left runs over the paving.
const FALLS_AT := 1.3
## (how far down each of the running fronts reaches, column by column, and the picture of the highest: the bed asks both, solid_place.gd BED_FEN)
static var _foot: ImageTexture = null
static func _fronts(m: ShaderMaterial) -> void:
	if _foot == null:
		_foot = ImageTexture.create_from_image(Image.create_from_data(1944, 5, false, Image.FORMAT_R8, Marshalls.base64_to_raw(str(man["groups"]["surge"]["foot"]))))
	m.set_shader_parameter("foot", _foot)
	var p := pic("surge", 12)
	if not p.is_empty():
		m.set_shader_parameter("waves", p[0])
		m.set_shader_parameter("wave_row", int(p[2]["row"]))
		m.set_shader_parameter("strip", Vector4(p[1][1], p[1][2], p[1][3], p[1][4]))


static func _rolls(f, mid: Vector2) -> void:
	if G.get("sheet") == null or not is_instance_valid(G["sheet"]):
		G["sheet"] = FenWave.Sheet.new()
		G["low"].get_parent().add_child(G["sheet"])
		G["sheet"].show_behind_parent = true
	var was: Array = G.get("wave_was", [-9.0, -9.0])
	for n in 2:
		var v: float = f.wave_v(n)
		if v > (-20.0 if n == 0 else -6.9) and v < 14.6:
			var k := 0
			# (as its lip falls it runs slower; what is left of it runs on from where it lay down, over whoever stands there)
			var lag := 0.0
			var front := v
			if n == 1 and v < FALLS_AT:
				k = clampi(int((v + 6.6) / (FALLS_AT + 6.6) * 9.0), 0, 8)
				lag = 2.5 * sm(-3.0, FALLS_AT, v)
			elif n == 1:
				# (THE SAME WAVE goes on falling: the hollow shuts, its crest at half its height, at a third; that heap is the front that runs on)
				var x := (v - FALLS_AT) / (14.6 - FALLS_AT)
				k = 9 + int(x / 0.42 * 3.0) if x < 0.42 else 12 + clampi(int((x - 0.42) / 0.58 * 5.0), 0, 4)
				var at_ := FALLS_AT + 5.8 + 7.8 * x
				lag = v - (at_ - ([9.4, 10.4, 11.4][k - 9] if k < 12 else 1.6))
				front = at_ - (2.0 if k < 12 else 1.6)
			else:
				k = 14 + clampi(int((v + 1.0) / 15.6 * 3.0), 0, 2)
			# (over the stone it lies on the stone)
			var y := 24.0 * sm(-1.2, 0.4, v)
			put("wave%d" % n, "surge", k, W(8.5, v - lag, y), W(8.5, front).z + 30.0)
			if n == 0 and G["bed"] != null and G["pics"].has("wave0") and not pic("surge", k).is_empty():
				# (the dry bed begins where this picture ends)
				var w_: Pic = G["pics"]["wave0"]
				w_.scale.x = 1.05          # (to both edges of the picture, however far it is drawn back)
				G["bed"].material.set_shader_parameter("front_at", w_.position + w_.at * w_.scale)
				G["bed"].material.set_shader_parameter("which", float(k - 12))
			G["under"] = n == 1 and k >= 9 and k < 12
		if n == 0 and float(was[n]) < -0.7 and v >= -0.7:
			for i in 4:
				splash(W(1.6 + 4.6 * i + randf_range(-0.7, 0.7), -0.7), false, 0.03 * i)
			G["tip_v"] = float(G["tip_v"]) + 60.0
		if n == 1 and float(was[n]) < FALLS_AT and v >= FALLS_AT:
			# (its lip strikes the stone)
			G["tip_v"] = float(G["tip_v"]) + 210.0
		was[n] = v
	G["wave_was"] = was
	var v0: float = f.wave_v(0) if f.wave_v(1) < FALLS_AT else maxf(f.wave_v(0), f.wave_v(1))
	G["sheet"].tell(mid, v0, 1.0 - sm(20.0, 34.0, v0), 1.0 - sm(32.0, 48.0, v0), 2.0, G["t"], G.get("cuts", PackedVector4Array([Vector4.ONE, Vector4.ONE, Vector4.ONE, Vector4.ONE])), int(G.get("cut_n", 0)))


# --- what flies, what splashes, what drips ---

static func burst(at: Vector3, n: int, fast: float, kinds: Array, up := 1.0) -> void:
	for i in n:
		if G["fly"].size() > 90:
			return
		var a := randf() * TAU
		var v := Vector3(cos(a) * fast * randf_range(0.3, 1.0), up * fast * randf_range(0.5, 1.35), sin(a) * fast * randf_range(0.3, 1.0))
		G["fly"].append({"p": at + v * 0.03, "v": v, "k": kinds[randi() % kinds.size()], "t": 0.0, "s": randf(), "b": 0})


## WATER STIRRED at a place, `r` round what stirs it: RINGS OF LIGHT run out from it over the dark water (fen_water.gd `rings`): strong and close at first, then wide and thin.
const RINGS := 12
## `soft`: a broad crest besides, as round his arm's foot, where his light lies.
static func ring(at: Vector3, r: float, strong := 1.0, late := 0.0, soft := false) -> void:
	G["rings"].append({"at": at, "r": r, "k": strong, "t": -late, "soft": soft})
	if G["rings"].size() > 26:
		G["rings"].pop_front()


static func drops(at: Vector3, n: int, wide: float, fast: float, tint := 0) -> void:
	for i in n:
		if G["drops"].size() > 110:
			return
		var a := randf() * TAU
		var v := Vector3(cos(a), 0.0, sin(a))
		G["drops"].append({"p": at + v * wide * randf_range(0.7, 1.05), "v": v * fast * randf_range(0.25, 0.9) + Vector3(0, fast * randf_range(0.5, 1.2), 0), "r": 1.0 + 2.2 * pow(randf(), 2.5), "t": 0.0, "c": tint})


static func splash(at: Vector3, big := true, late := 0.0) -> void:
	for i in 5 if big else 4:
		ring(at, 150.0 if big else 44.0, 1.0 - 0.14 * i, late + [0.0, 0.10, 0.27, 0.36, 0.60][i], not big)
	drops(at + Vector3(0, 6, 0), 14 if big else 6, 150.0 if big else 44.0, 210.0 if big else 150.0)


static func _splashes(dt: float) -> void:
	for q in G["rings"]:
		q["t"] += dt
	G["rings"] = G["rings"].filter(func(q): return q["t"] < 2.6)
	# (while he stands in the water, and an arm of his, it does not come to rest)
	G["stirs"] = float(G.get("stirs", 0.0)) - dt
	if G["stirs"] <= 0.0:
		G["stirs"] = 0.62
		var him: Pic = G["pics"].get("him")
		if him != null and him.visible and him.own != null and WIDE.has(G.get("him_g", "")) and G["f"].mode != "comes":
			var at: Vector3 = him.own.get_shader_parameter("at")
			ring(Vector3(at.x, 0.0, at.z), float(WIDE[G["him_g"]]) * 0.96, 0.62)
		if G["f"].mv.get("k", "") == "arm":
			ring(_foot_of(G["f"].mv), 50.0, 0.62)
	# (THE WATER BOILS where an arm is about to come: small rings, closer and harder, drops thrown out of it)
	var boils: Dictionary = G.get("boils", {})
	if not boils.is_empty():
		boils["t"] += dt
		while float(boils["t"]) > float(boils["n"]) * 0.055 and int(boils["n"]) < 8:
			boils["n"] += 1
			var hot: float = float(boils["n"]) / 8.0
			var by := Vector3(randf_range(-38, 38), 0, randf_range(-30, 30)) * (1.15 - hot)
			ring(boils["at"] + by, 9.0 + 20.0 * hot, 0.55 + 0.45 * hot, 0.0, true)
			drops(boils["at"] + by, 3, 7.0, 70.0 + 110.0 * hot)
		if int(boils["n"]) >= 8:
			G["boils"] = {}
	for q in G.get("pits", []):
		q["t"] += dt
	for q in G.get("trails", []):
		q["t"] += dt
	G["trails"] = (G.get("trails", []) as Array).filter(func(q): return q["t"] < 3.0)
	if not G.get("shock", {}).is_empty():
		G["shock"]["t"] += dt
	for q in G["drops"]:
		q["t"] += dt
		q["v"].y -= 620.0 * dt
		q["p"] += q["v"] * dt
	G["drops"] = G["drops"].filter(func(q): return q["t"] < 1.6 and q["p"].y > SEA - 4.0)


# --- the water lifted by him ---

## THE HILL: he comes, his light grows under the water, and it swells over him into one broad low hill; what floats on it slides off its sides; he breaks through and it runs
## off outward. Going under it closes over him from the side he leans to: a hollow, then one swell.
static func heave(at: Vector3, how: String, wide := 1.0, lean := 0.0) -> void:
	G["heave"] = {"at": at, "how": how, "t": 0.0, "wide": wide, "lean": lean}


static func _heaves(dt: float) -> void:
	var H: Dictionary = G["heave"]
	G["hill"] = Vector4.ZERO
	if H.is_empty():
		return
	H["t"] += dt
	var t: float = H["t"]
	var w: float = H["wide"]
	var at: Vector3 = H["at"]
	var high := 0.0
	var r := 1.0
	var lit := 0.0
	if H["how"] == "up":
		var x := t / Feast.HILL
		high = 54.0 * sm(0.0, 1.0, x) * (1.0 - sm(1.05, 1.75, x)) * w
		r = 1.0 + 0.5 * sm(1.0, 2.0, x)
		lit = sm(0.05, 0.9, x) * (1.0 - sm(1.2, 1.9, x))
		if x > 1.08 and not H.has("broke"):
			H["broke"] = true
			# (he is through)
			for i in 5:
				ring(at, [204.0, 186.0, 178.0, 176.0, 176.0][i] * w, [1.0, 1.15, 0.8, 1.1, 0.9][i], [0.0, 0.0, 0.05, 0.17, 0.38][i])
			if w > 0.8:
				drops(at + Vector3(0, 40, 0), 22, 150.0, 230.0)
		if w > 0.8:
			# (pushed off to both sides, clear of all of him, of his arms and of the stone, and there they lie)
			for i in 5:
				var to: Vector2 = [Vector2(-404, -30), Vector2(412, 34), Vector2(-372, -150), Vector2(392, -128), Vector2(-446, 66)][i]
				var k := lerpf(0.58, 1.0, 1.0 - pow(1.0 - clampf((x - 0.15) / 3.4, 0.0, 1.0), 2.2))
				var p := at + Vector3(to.x * k, 0.0, to.y * k)
				if x > 0.1 and x < 11.0:
					put("slides%d" % i, "drift", [0, 1, 4, 2, 1][i], p + Vector3(2.5 * sin(t * 4.1 + i * 2.0), SEA + _hill_h(at, r * w, high, p) + 2.6 * sin(t * 5.3 - k * 5.0 + i) * exp(-t * 0.8), 0), p.z - 60.0, false, sm(0.1, 0.6, x) * (1.0 - sm(9.4, 11.0, x)), i % 2 == 0)
		if x > 11.0:
			G["heave"] = {}
	else:
		# (a hollow where he was, then one swell)
		high = -30.0 * sm(0.0, 0.16, t) * (1.0 - sm(0.16, 0.36, t)) + 40.0 * sm(0.26, 0.46, t) * (1.0 - sm(0.50, 1.0, t))
		high *= w
		r = 0.66 + 0.5 * sm(0.26, 0.9, t)
		lit = 0.55 * (1.0 - sm(0.0, 0.42, t))
		if t > 0.30 and not H.has("broke"):
			H["broke"] = true
			for i in 4:
				ring(at, 30.0 * w, 1.05 - 0.12 * i, [0.0, 0.12, 0.33, 0.45][i])
		if t > 1.1:
			G["heave"] = {}
	G["hill"] = Vector4(at.x, at.z, high, lit * (0.0 if H.get("dark", false) else 1.0))
	G["hill_r"] = r * w


static func _hill_h(at: Vector3, r: float, high: float, p: Vector3) -> float:
	var e := Vector2((p.x - at.x) / (212.0 * r), (p.z - at.z) / (176.0 * r))
	var d := e.length_squared()
	return high / (C30 * DOT) * (1.0 - d) * (1.0 - d) if d < 1.0 else 0.0


static func _swell_at(p: Vector3) -> float:
	var q: Vector4 = G.get("hill", Vector4.ZERO)
	return _hill_h(Vector3(q.x, 0, q.y), float(G.get("hill_r", 1.0)), q.z, p) if absf(q.z) > 0.5 else 0.0


## A crumb of the paving, thrown: how big, dots to a side.
static func _crumb(at: Vector3, v: Vector3, big: float) -> void:
	if not G.has("crumbs"):
		G["crumbs"] = []
	if G["crumbs"].size() < 170:
		G["crumbs"].append({"p": at, "v": v, "t": 0.0, "r": big, "c": randf(), "b": 0})


static func _flying(dt: float, f) -> void:
	for q in G.get("crumbs", []):
		q["t"] += dt
		if q["b"] < 2:
			q["v"].y -= 900.0 * dt
			q["p"] += q["v"] * dt
			if q["p"].y < 1.0 and q["p"].y > -20.0 and q["v"].y < 0.0 and paved(f, q["p"]):
				q["b"] += 1
				q["p"].y = 1.0
				q["v"] = Vector3(q["v"].x * 0.3, -q["v"].y * 0.25, q["v"].z * 0.3)
	G["crumbs"] = (G.get("crumbs", []) as Array).filter(func(q): return q["p"].y > SEA and q["t"] < 1.5 + q["c"])
	for q in G["fly"]:
		q["t"] += dt
		q["v"].y -= 760.0 * dt
		q["p"] += q["v"] * dt
		if q["p"].y < 3.0 and q["v"].y < 0.0 and q["b"] < 1 and f.mode != "belly":
			var u: float = q["p"].x / UNIT + 8.5
			var v: float = q["p"].z / UNIT + 5.5
			if u > 0.0 and u < 17.0 and v > 0.0 and v < 11.0 and f.holds(Vector2(u, v), 0.0):
				q["b"] += 1
				q["fell"] = q["t"]
				q["v"] = Vector3(q["v"].x * 0.35, -q["v"].y * 0.28, q["v"].z * 0.35)
	# (what falls into the water: a ring, a few drops)
	for q in G["fly"]:
		if q["p"].y <= SEA and float(q["t"]) < 1.5 and G["rings"].size() < 9 and (q.has("slab") or float(q.get("z", 0.0)) > 0.75):
			ring(Vector3(q["p"].x, 0.0, q["p"].z), 10.0, 0.75 if q.has("slab") else 0.5)
			drops(Vector3(q["p"].x, SEA + 6.0, q["p"].z), 4, 8.0, 130.0)
	G["fly"] = G["fly"].filter(func(q): return q["t"] < 1.5 and q["p"].y > SEA and (q["b"] == 0 or q["t"] < 0.9))


static func _drip(at: Vector3, on_: bool, dt: float) -> void:
	G["sett"] += dt
	if on_ and G["sett"] > 0.05:
		G["sett"] = 0.0
		var s := -1.0 if randf() < 0.5 else 1.0
		G["drips"].append({"p": at + Vector3(s * randf_range(70.0, 270.0), randf_range(60.0, 230.0), randf_range(20.0, 90.0)), "l": randf_range(14.0, 46.0), "t": 0.0, "v": 0.0})


# --- the water anew: what is mirrored in it, what stirs it ---

## How wide he stands in the water, lengths to each side, by which of his pictures.
const WIDE := {"rise": 186.0, "shut": 186.0, "split": 192.0, "gape": 194.0, "chew": 186.0, "spit": 194.0, "rakel": 186.0, "raker": 186.0, "looms": 186.0, "melt": 200.0, "maw": 116.0}

static func _waters(f, inside: bool) -> void:
	var mid: Vector2 = G["mid"] + Vector2(0, G["tip"])
	var T: Array = []
	var P = G["place"]
	var on_: Node2D = P.mirrors if P != null and is_instance_valid(P) else null
	var him: Pic = G["pics"].get("him")
	if him != null:
		var h = held.get(G.get("him_g", ""))
		if h != null:
			var line: float = him.get_meta("foot", him.position.y) - SEA * C30 * DOT
			var near0: Pic = G["pics"].get("near")
			twin(him, line, float(h["row"]), 210.0, G["t"], on_, true)
			if near0 != null:
				twin(near0, line, float(h["row"]), 210.0, G["t"], on_, true)
			var there: bool = WIDE.has(G["him_g"]) and him.visible and not inside
			if there:
				T.append(Vector4(him.position.x, line, float(WIDE[G["him_g"]]) * DOT, 2.5))
			var near_: Pic = G["pics"].get("near")
			for n in [him, near_]:
				if n != null and n.has_meta("twin"):
					n.get_meta("twin").visible = there and n.visible and on_ != null
	for k in G["limbs"]:
		var L: Limb = G["limbs"][k]
		if L.used != G["frame"] or inside:
			continue
		for i in N - 1:
			if (L.J[i].y - SEA) * (L.J[i + 1].y - SEA) < 0.0:
				var a := L.J[i].lerp(L.J[i + 1], (SEA - L.J[i].y) / (L.J[i + 1].y - L.J[i].y))
				T.append(Vector4(mid.x + a.x * DOT, mid.y + (a.z * 0.5 - SEA * C30) * DOT, a.w * DOT * 1.05, 1.0))
	for q in G.get("stands_in", []):
		T.append(q)
	water_told(P, T, mid, G.get("draws", Vector4.ZERO))


# --- his place: the holes, the light, the bed ---

## The hole he is making now, before the fight counts it as gone: [which place, how much of it is open]; under 0: none.
static func _opens(f) -> Vector2:
	var k: String = f.mv.get("k", "") if f.mode == "fight" else ""
	var s := -1.0
	if k == "jam":
		s = float(f.mv["t"])
	elif k == "bite":
		s = float(f.mv["t"]) - float(Feast.BITE["warn"]) - BURST
	if s < 0.0 or f.bites.has(f.mv["site"]):
		return Vector2(-1.0, 0.0)
	return Vector2(float(f.mv["site"]), 1.0)


static func _place(f, dt: float, inside: bool) -> void:
	var P = G["place"]
	if P == null or not is_instance_valid(P):
		return
	var H: Array = []
	for i in f.bites:
		var b: Dictionary = Feast.bite_at(i)
		H.append(Vector4(b["u"], b["v"], b["ru"], b["rv"]))
	var opens := _opens(f)
	if opens.x >= 0.0:
		var b: Dictionary = Feast.bite_at(int(opens.x))
		H.append(Vector4(b["u"], b["v"], float(b["ru"]) * opens.y, float(b["rv"]) * opens.y))
	var isle := Vector4.ZERO
	if not f.isle.is_empty() and float(f.isle["k"]) > 0.0:
		var g := lerpf(3.4, 1.0, float(f.isle["k"])) * (1.0 + 3.0 * float(f.isle.get("up", 0.0)))
		isle = Vector4(f.isle["u"], f.isle["v"], float(f.isle["ru"]) * g, float(f.isle["rv"]) * g)
	G["out"] = H.duplicate()
	if Stone.there != null:
		# (his stone as it is painted: what he bites out of it is gone by whole setts, and every shader knows them)
		Stone.bitten(H)
		H = []
		_goes_down(f)
		isle = Vector4.ZERO
	P.holes(H, isle, G["mid"] + (Vector2(0, G["tip"]) if Stone.there == null else Vector2.ZERO))
	var four := PackedVector4Array(H)
	G["cut_n"] = four.size()
	four.resize(4)
	G["cuts"] = four
	G["cut_isle"] = isle
	var l: Vector2 = G["mid"] + uv(f.light.x, f.light.y)
	var k: String = f.mv.get("k", "")
	var reach := 330.0
	var power := 0.85 * float(f.lit)
	if k == "" and f.mode == "fight":
		reach = 300.0 + 26.0 * sin(G["t"] * 3.0)
	elif k in ["spit", "eye", "laser", "rake", "drink", "jam"]:
		reach = 560.0
		power = 1.0
	elif k == "arm":
		reach = 400.0
		power = 0.95
	elif k == "bite":
		reach = 380.0
	if f.mode == "swallow":
		reach = 620.0
	if f.mode == "won":
		power = 1.0 - sm(OUT + 2.4, OUT + 4.0, float(G["end"]))
		reach = 520.0
	if FenWater.ON:
		# HIS LIGHT IS HIS EYE: one pool where he is under the water; as he comes up it climbs out with him
		reach = 88.0
		var up_: float = {"arm": 99.0, "bite": 9.0, "close": 9.0}.get(k, 0.35)
		power = float(f.lit) if f.mode == "fight" and (k == "" or float(f.mv.get("t", 0.0)) < up_) else 0.0
		if k == "close":
			# (the stone breaks up: light comes out of its joints alone (`_falls`), not along the old crack in its flags)
			power = 0.0
		# (gone under, his light goes down with him; it comes again)
		var since: float = float(G["t"]) - float(G.get("went", -9.0))
		if since < 1.4:
			power *= maxf(0.55 * (1.0 - sm(0.0, 0.5, since)) if not G.get("dark_", false) else 0.0, sm(0.7, 1.4, since))
		if f.mode == "won" or inside:
			power = 0.0
	P.feast_light = {"at": l, "reach": reach, "power": power, "wide": 0.0 if inside else (86.0 if k in ["", "arm"] and f.mode == "fight" else 0.0)}
	# (it is his eye that looks up out of the water, at the hero; it blinks, and shuts before he comes)
	var beat := fposmod(float(G["t"]), 2.7)
	var blink := 1.0 - sm(2.44, 2.54, beat) + sm(2.6, 2.7, beat)
	if k == "arm" or f.next_ == "arm":
		# (HIS ARMS COME UP ELSEWHERE: his eye stays where it is, and looks on all the while; struck on his arm, it winces)
		blink *= 1.0 - 0.85 * (f.struck if k == "arm" else 0.0)
	else:
		blink = minf(blink, sm(0.0, 0.22, float(f.rest))) if k == "" else 0.0
	P.feast_light["open"] = blink * sm(0.9, 1.15, float(G["t"]) - float(G.get("went", -9.0)))
	P.feast_light["slit"] = 0.17 - 0.07 * sm(0.7, 0.3, float(f.rest))
	if P.get("glow") is Vector4:
		# (in the very same frame: the water is not left to hear of it in the next)
		P.glow = Vector4(l.x, l.y, P.glow.z, P.glow.w)
		for m in P._seas:
			m.set_shader_parameter("glow", P.glow)
	P.feast_light["look"] = clampf((G["hero"].x - f.light.x) / 7.0, -1.0, 1.0)
	# THE SWAMP WITHOUT ITS WATER: one picture under the stone, laid bare from him outward
	var dry: float = G.get("dry", 0.0) if k == "drink" else 0.0
	if k != "drink" and G.get("takes", 0.0) > 0.0:
		for q in ["sunk", "takes"]:
			G[q] = 0.0
		G["draws"] = Vector4.ZERO
		if is_instance_valid(G.get("sheet")):
			G["wave_was"] = [-9.0, -9.0]
			G["sheet"].visible = false
	if dry > 0.0:
		if G["bed"] == null:
			var p := pic("bed", 0)
			if not p.is_empty():
				G["bed"] = P.feast_bed(p, G["mid"], Anew._lists_tex, float(p[2]["row"]))
				_fronts(G["bed"].material)
		if G["bed"] != null:
			G["bed"].material.set_shader_parameter("dry", dry)
	P.drunk(dry if G["bed"] != null else 0.0)
	if dry <= 0.0 and G["bed"] != null:
		G["bed"].queue_free()
		G["bed"] = null


# --- drawn on the stone ---

static func _pic_on(c: CanvasItem, group: String, k: int, at: Vector2, alpha := 1.0) -> void:
	var p := pic(group, k)
	if p.is_empty():
		return
	var m: Array = p[1]
	c.draw_texture_rect_region(p[0], Rect2((at + Vector2(m[5], m[6])).round(), Vector2(m[3], m[4])), Rect2(m[1], m[2], m[3], m[4]), Anew.tint(p[2], alpha))


## (the same, so many times as big, turned)
static func _turned(c: CanvasItem, group: String, k: int, at: Vector2, big: float, round_: float) -> void:
	var p := pic(group, k)
	if p.is_empty():
		return
	var m: Array = p[1]
	c.draw_set_transform(at.round(), round_, Vector2(big, big))
	c.draw_texture_rect_region(p[0], Rect2(-Vector2(m[3], m[4]) * 0.5, Vector2(m[3], m[4])), Rect2(m[1], m[2], m[3], m[4]), Anew.tint(p[2], 1.0))
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


const SHADE := Color(0.055, 0.035, 0.12)
const GOLD := [Color("#72542c"), Color("#b27e36"), Color("#d49a3e"), Color("#fcd068")]
## (his stone's own inks: tools/eye3d/paint.py STONE)
const SETT := Color("#585772")

static func _low(c: CanvasItem) -> void:
	if G.is_empty():
		return
	var f = G["f"]
	c.position = G["mid"] + Vector2(0, G["tip"])
	_rims(c, f)
	for q in G.get("trails", []):
		_trail(c, f, q)
	_shocks(c, f)
	var M: Dictionary = f.mv
	var t: float = M.get("t", 0.0)
	match M.get("k", ""):
		"arm":
			_cracks(c, f, M, t - float(Feast.ARM["hit"]), 0.0)
			_sinks(c, f, M, t - float(Feast.ARM["hit"]), 0.0)
		"bite":
			if t < float(Feast.BITE["warn"]) and not M.get("burst", false):
				_knocked(c, f, Feast.bite_at(M["site"]), t)
		"close":
			_falls(c, f, t)
	_dropping(c)
	for q in G.get("pits", []):
		_pit(c, f, q, false)
	_seared(c)
	_grooves(c)
	for w in f.wrecks:
		if float(w["t"]) >= float(Feast.SPIT["fly"]):
			_wet_by(c, f, w)
			_pic_on(c, "bits", int(w["id"]) % 3, uv(w["at"].x, w["at"].y))


static func _blur(c: CanvasItem) -> void:
	if G.is_empty():
		return
	c.position = G["mid"] + Vector2(0, G["tip"])
	var M: Dictionary = G["f"].mv
	if M.get("k", "") == "arm":
		_swept(c, M, float(M["t"]))
	elif M.get("k", "") == "rake":
		for i in 2:
			if M.has("rk%d" % i) and M["rk%d" % i].has("t_"):
				_swept(c, M["rk%d" % i], M["rk%d" % i]["t_"])


## THE SHADES ON THE STONE (eye_on_stone.gdshader): on its paving and nowhere else.
static func _shades(c: CanvasItem) -> void:
	if G.is_empty():
		return
	var f = G["f"]
	c.position = G["mid"] + Vector2(0, G["tip"])
	c.material.set_shader_parameter("bites", G.get("cuts", PackedVector4Array([Vector4.ONE, Vector4.ONE, Vector4.ONE, Vector4.ONE])))
	c.material.set_shader_parameter("bitten", int(G.get("cut_n", 0)))
	c.material.set_shader_parameter("isle", G.get("cut_isle", Vector4.ZERO))
	var M: Dictionary = f.mv
	var t: float = M.get("t", 0.0)
	match M.get("k", ""):
		"arm":
			if t < float(Feast.ARM["hit"]):
				_arm_shade(c, M, t)
			else:
				_under_it(c, G["limbs"].get("arm"), 0.50)
		"jam":
			if t > float(Feast.JAM["come"]) and t < float(Feast.JAM["come"]) + float(Feast.JAM["stay"]):
				# (under what of him lies on the stone)
				_under_it(c, G["limbs"].get("tongue"), 0.50)
				var e_: Vector3 = G["eye"]
				_blot(c, on(Vector3(e_.x, 0.0, e_.z + 10.0)), Vector2(92.0, 34.0), 0.40)
		"eye":
			var hit: float = M["hit"]
			var k := sm(float(Feast.EYE["rise"]) + float(Feast.EYE["split"]) + float(Feast.EYE["climb"]), hit, t) * (1.0 - sm(hit + float(Feast.EYE["stuck"]), hit + float(Feast.EYE["stuck"]) + 0.3, t))
			if k > 0.0:
				_blot(c, uv(M["spot"].x, M["spot"].y), Vector2(70.0, 33.0) * (0.55 + 0.5 * k), 0.2 + 0.4 * k)
			if t >= hit and t < hit + float(Feast.EYE["stuck"]) + 0.1:
				_under_it(c, G["limbs"].get("tongue"), 0.50)
		"rake":
			for i in 2:
				var L = G["limbs"].get("rake%d" % i)
				if L != null and L.used == G["frame"]:
					_strip(c, L.J, 0.42)
	for w in f.wrecks:
		var k := clampf(float(w["t"]) / float(Feast.SPIT["fly"]), 0.0, 1.0)
		var wide: Vector2 = {"wagon": Vector2(82, 34), "ram": Vector2(118, 20), "mast": Vector2(150, 18)}[w["k"]]
		_blot(c, uv(w["at"].x, w["at"].y) + Vector2(8, 3), wide * (0.35 + 0.65 * k), 0.2 + 0.36 * k)


## WATER THROWN (eye_gush.gdshader): sheets of it, laid out along its way. `out`: after what he spits, in one arc from his throat to the stone; `up`: thrown up where his lips strike the water.
const GIVES := 0.24
static func _arc(g: Dictionary, e: float, side: float, near: float) -> Vector3:
	var u := (float(g["t"]) - e) / float(Feast.SPIT["fly"])
	var late := e / GIVES
	var from: Vector3 = g["from"]
	var to: Vector3 = g["to"]
	var reach := lerpf(1.0, 0.46, late)
	# (its head is right behind what he throws; its foot, as long as it comes, in the water of his throat)
	var up_ := lerpf(from.y, 2.0, sm(0.0, 1.0, e / maxf(0.001, minf(float(g["t"]), GIVES * 0.4))))
	return Vector3(lerpf(from.x, to.x, u * reach) + side * ((46.0 + 58.0 * exp(-u * 24.0)) * (1.0 + 0.09 * sin(e * 74.0 + side * 1.7 + float(g.get("seed", 0.0))) + 0.07 * sin(e * 171.0 - side * 2.3)) + 26.0 * exp(-e * 40.0) + 118.0 * u * u), lerpf(up_, 0.0, u) + 4.0 * 320.0 * lerpf(1.0, 0.58, late) * (1.0 - 0.16 * absf(side)) * u * (1.0 - u), lerpf(from.z, to.z, u * reach) + near * (8.0 + 60.0 * u))


static func _gushes(c: CanvasItem) -> void:
	if G.is_empty():
		return
	var L: Array = G.get("gush", [])
	if L.is_empty():
		return
	# (behind what he threw, which it carries; before him and all that stands further back)
	var row := 0.0
	var W_: Array = G["f"].wrecks
	if not W_.is_empty():
		var w_: Dictionary = W_[-1]
		var u_ := float(w_["t"]) / float(Feast.SPIT["fly"])
		var z_ := (float(w_["at"].y) - 5.5) * UNIT
		row = (z_ if u_ >= 1.0 else lerpf((w_["mouth"] as Vector3).z if w_.has("mouth") else z_, z_, u_) + 30.0) * 0.5 * DOT - 2.0
	c.position = (G["mid"] + Vector2(0, G["tip"] + row)).round()
	const A := 18
	const B := 8
	for g in L:
		g["t"] += float(G["dt"])
		var t: float = g["t"]
		if t <= 0.0:
			continue
		var out_: bool = g["how"] == "out"
		for lay_ in (2 if out_ else 1):
			var at := PackedVector2Array()
			var of := PackedColorArray()
			var uvs := PackedVector2Array()
			var ix := PackedInt32Array()
			var no: float = fmod(float(g["seed"]) + lay_ * 9.0, 40.0) / 40.0
			var gold := clampf(1.0 - t / 0.40, 0.0, 1.0) if out_ else 0.55 * clampf(1.0 - t / 0.34, 0.0, 1.0)
			for k in A + 1:
				var e := k / float(A)
				for j in B + 1:
					var side := j / float(B) * 2.0 - 1.0
					var p: Vector3
					var old := 0.0
					if out_:
						# (not yet out of him: it lies in his throat, all in one place)
						var e_ := minf(e * GIVES, t)
						old = clampf((t - e_) / float(Feast.SPIT["fly"]), 0.0, 1.25)
						p = _arc(g, e_, side * [1.0, 0.74][lay_], [-0.6, 0.7][lay_])
						# (it lies on the stone where there is stone; past its edges it goes down)
						p.y = maxf(p.y, 0.0 if paved(G["f"], p) else SEA)
					else:
						var high := 1.0 - e
						old = clampf(t / 0.52, 0.0, 1.0)
						var up_ := 128.0 * sin(PI * minf(1.0, 0.10 + 0.90 * pow(old, 0.72)))
						p = (g["from"] as Vector3) + Vector3(side * 132.0 + (side * 0.55 + float(g["side"]) * 0.45) * high * 150.0 * old, high * up_, 14.0 * high)
					at.append(on(p) - Vector2(0, row))
					uvs.append(Vector2(minf(e, t / GIVES) if out_ else e, j / float(B)))
					of.append(Color(minf(1.0, old), 0.45 * clampf(1.0 - (p.y + 4.0) / 30.0, 0.0, 1.0) * (1.0 if p.z < -207.0 else 0.0) if out_ else 1.0, gold * (1.0 if out_ else 0.25 + 0.75 * e), no))
					if k > 0 and j > 0:
						var i := at.size() - 1
						ix.append_array([i, i - 1, i - B - 1, i - 1, i - B - 2, i - B - 1])
			RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), ix, at, of, uvs)
		if out_ and t < 0.30:
			# (spray, out of its sides, in his light)
			for i in 9:
				var e := randf() * minf(GIVES, t)
				var p := _arc(g, e, 1.05 if i % 2 == 0 else -1.05, randf_range(-0.6, 0.8))
				if G["drops"].size() < 300 and p.y > -10.0:
					G["drops"].append({"p": p, "v": Vector3((1.0 if i % 2 == 0 else -1.0) * randf_range(30, 330), randf_range(160, 760), randf_range(-40, 120)), "r": 1.0 + 2.2 * pow(randf(), 2.0), "t": 0.0, "c": 1 if t < 0.16 else 0})
		if t > 0.05 and randf() < 0.9:
			# (all along it drops tear off; where it comes down on the stone it is thrown on over it)
			for i in (7 if out_ else 3):
				var e := randf() * minf(GIVES, t)
				if G["drops"].size() > 240:
					break
				if out_ and (t - e) / float(Feast.SPIT["fly"]) < 1.0:
					var p := _arc(g, e, randf_range(-1.1, 1.1), randf_range(-1, 1))
					var q := _arc({"t": t - 0.03, "from": g["from"], "to": g["to"]}, minf(e, t - 0.031), 0.0, 0.0)
					var v: Vector3 = (_arc(g, minf(e, t - 0.001), 0.0, 0.0) - q) / 0.03
					if p.y > 4.0:
						G["drops"].append({"p": p, "v": v * 0.55 + Vector3(randf_range(-130, 130), randf_range(-40, 160), randf_range(-60, 60)), "r": 1.0 + 2.4 * pow(randf(), 2.0), "t": 0.0, "c": 0})
				elif out_:
					var p := _arc(g, maxf(0.0, t - float(Feast.SPIT["fly"])), randf_range(-1.0, 1.0), randf_range(-1.0, 1.0))
					G["drops"].append({"p": Vector3(p.x, 3.0, maxf(p.z, -200.0)), "v": Vector3(randf_range(-260, 260), randf_range(60, 300), randf_range(60, 420)), "r": 1.0 + 2.6 * pow(randf(), 2.0), "t": 0.0, "c": 0})
	G["gush"] = L.filter(func(g): return float(g["t"]) < (0.94 if g["how"] == "out" else 0.54))


## The broken edges of what he bit off, under all that is drawn here: in his light like him.
static func _rims(c: CanvasItem, f) -> void:
	var have: Dictionary = G.get("rims", {})
	G["rims"] = have
	var shown: Array = f.bites.duplicate() if f.isle.is_empty() or float(f.isle["k"]) < 0.4 else []
	if _opens(f).y >= 1.0:
		shown.append(int(_opens(f).x))
	for i in shown if Stone.there == null else []:
		for q in 2:
			var name := "rim%d%d" % [i, q]
			var p := pic("rim", i * 2 + q)
			if p.is_empty():
				continue
			if not have.has(name):
				var n := Pic.new()
				n.show_behind_parent = true
				c.add_child(n)
				have[name] = n
			var b: Dictionary = Feast.bite_at(i)
			have[name].put(p, uv(b["u"], b["v"]), uv(b["u"], b["v"]).y, 1.0, W(b["u"], b["v"]))
			have[name].own.set_shader_parameter("bare", 1.0)
			# (where another hole has run into this one there is no edge any more)
			have[name].own.set_shader_parameter("bites", G.get("cuts", PackedVector4Array([Vector4.ONE, Vector4.ONE, Vector4.ONE, Vector4.ONE])))
			have[name].own.set_shader_parameter("bitten", int(G.get("cut_n", 0)))
			have[name].own.set_shader_parameter("mine", f.bites.find(i) if f.bites.has(i) else f.bites.size())
			have[name].own.set_shader_parameter("eye", G.get("lamp", Vector4.ZERO) if f.mv.get("k", "") != "jam" else Vector4.ZERO)
	# (and what the bite did to the paving round it: drawn once, and again when he has bitten somewhere else)
	for i in shown:
		var name := "torn%d" % i
		if not have.has(name):
			var n := Sheet.new()
			n.show_behind_parent = true
			n.paint = _torn.bind(f, i) if Stone.there == null else _loosened.bind(f, i)
			c.add_child(n)
			have[name] = n
		var of_: int = shown.size() * 10 + f.bites.size()
		if have[name].get_meta("of", -1) != of_:
			have[name].set_meta("of", of_)
			have[name].queue_redraw()
	for k in have:
		have[k].visible = shown.any(func(i): return k.begins_with("rim%d" % i) or k == "torn%d" % i)


## THE PAVING ROUND A PIECE HE BIT OUT, as it is painted, sett for sett (eye_stone.gd): loosened, tipped in toward the hole, one here and there fallen in; its joints torn open away
## from it.
static func _loosened(c: CanvasItem, f, site: int) -> void:
	var b: Dictionary = Feast.bite_at(site)
	var o := Vector2(float(b["u"]), float(b["v"]))
	var w := minf(float(b["ru"]), float(b["rv"]))
	var seed_ := site * 13.0
	const X := Vector2(19.84, 0.0)
	const Y := Vector2(0.0, 9.92)
	# (what lies round the hole: [sett, its middle, how far from the hole])
	var L: Array = []
	var edge: Array = []
	for j in range(1, Stone.MANY - 1):
		for i in range(1, Stone.MANY - 1):
			var q: Array = Stone.one(i, j)
			# (whole ones only: along its old edge they are cut)
			if not q[1] or q[0].x < 0.45 or q[0].x > 16.55 or q[0].y < 0.45 or q[0].y > 10.55:
				continue
			var d := Feast.out_of(b, q[0].x, q[0].y) * w
			if d > 1.7:
				continue
			L.append([Vector2i(i, j), q[0], d])
			if d < 0.75:
				edge.append([Vector2i(i, j), q[0], d])
	# THE JOINTS: from the hole outward, along the setts, stepping aside now and then
	var on_ := func(i: int, j: int) -> bool: return i > 0 and j > 0 and i < Stone.MANY and j < Stone.MANY and Stone.one(i, j)[1]
	for n in mini(15, edge.size()):
		var e: Array = edge[int(h(n, seed_ + 1.0) * edge.size())]
		var at: Vector2i = e[0]
		var away: Vector2 = (e[1] - o).normalized()
		# (along the world's lines: one goes down to the right of the picture, one down to the left)
		var ways := [Vector2i(1, 0), Vector2i(0, 1)]
		if absf(away.x + away.y) < absf(away.y - away.x):
			ways = [Vector2i(0, 1), Vector2i(1, 0)]
		var many := 2 + int(h(n, seed_ + 2.0) * 5.0)
		for z in many:
			var way: Vector2i = ways[0] if h(n * 3.0 + z, seed_ + 4.0) < 0.64 else ways[1]
			if Vector2(way.x - way.y, way.x + way.y).dot(away) < 0.0:
				way = -way
			var to: Vector2i = at + way
			# (the two setts it runs between)
			var lo := Vector2i(mini(at.x, to.x), mini(at.y, to.y))
			var beside := lo - (Vector2i(0, 1) if way.y == 0 else Vector2i(1, 0))
			if on_.call(lo.x, lo.y) and on_.call(beside.x, beside.y):
				var u0 := _corner(at)
				var u1 := _corner(to)
				if maxf(absf(u0.x), absf(u1.x)) > 383.0 or maxf(absf(u0.y), absf(u1.y)) > 123.0:
					break
				var wide := maxf(1.0, 4.6 - 3.8 * z / many)
				c.draw_line(u0, u1, Color(0.055, 0.043, 0.110, 0.96), wide)
				c.draw_line(u0 + Vector2(0, wide * 0.5 + 0.5), u1 + Vector2(0, wide * 0.5 + 0.5), Color(0.47, 0.46, 0.58, 0.75), 1.0)
			at = to
	# THE SETTS, from the back to the front
	L.sort_custom(func(x, y): return x[1].y < y[1].y)
	for q in L:
		var i: int = q[0].x
		var j: int = q[0].y
		var near := clampf(1.0 - (float(q[2]) - 0.1) / 1.45, 0.0, 1.0)
		var s := h(i * 3.1 + seed_, j * 1.7)
		if s > 0.66 * near * near + 0.10 * near:
			continue
		var at := uv(q[1].x, q[1].y).round()
		c.draw_colored_polygon(PackedVector2Array([at - X, at - Y, at + X, at + Y]), Color(0.063, 0.055, 0.129))
		var inside := true
		for k in [[-1, 0], [1, 0], [0, -1], [0, 1]]:
			inside = inside and on_.call(i + k[0], j + k[1])
		if s < 0.16 * near and inside:
			# (it fell in: one looks at the far sides of where it lay)
			c.draw_colored_polygon(PackedVector2Array([at - X, at - Y, at + Vector2(0, -3.7), at + Vector2(-13.4, 3.0)]), Color("#19172e"))
			c.draw_colored_polygon(PackedVector2Array([at + X, at - Y, at + Vector2(0, -3.7), at + Vector2(13.4, 3.0)]), Color("#444361"))
			c.draw_line(at + Vector2(1, -8), at + Vector2(18, 0), Color("#717086"), 1.0)
			continue
		# (tipped toward the hole: that side of it sunk, the other standing up)
		var to_ := ((o - (q[1] as Vector2)) * Vector2(1.0, 0.5)).normalized()
		var tip := lerpf(1.5, 7.0, near) * (0.5 + 0.9 * h(s * 91.0, 2.0))
		var P := PackedVector2Array()
		for e in [-X * 0.94, -Y * 0.92, X * 0.94, Y * 0.92]:
			var d := (e as Vector2) * Vector2(1.0, 2.0) / 19.84
			P.append((at + (e as Vector2) + to_ * 1.6 * near + Vector2(0, tip * d.dot((to_ * Vector2(1.0, 2.0)).normalized() * 1.2) - 1.0)).round())
		var th := Vector2(0, 5)
		c.draw_colored_polygon(PackedVector2Array([P[0], P[3], P[3] + th, P[0] + th]), Color("#444361"))
		c.draw_colored_polygon(PackedVector2Array([P[3], P[2], P[2] + th, P[3] + th]), Color("#25233f"))
		var a := h(s * 57.0, 9.0)
		c.draw_colored_polygon(P, Color("#515175") if a < 0.45 else Color("#5f5f7d") if a < 0.8 else Color("#444361"))
		c.draw_line(P[0], P[1], Color("#8b8999"), 1.0)
	# (and crumbs of it lie about)
	for i in 26:
		var a := h(i, seed_ + 7.0) * TAU
		var p := o + Vector2(cos(a) * float(b["ru"]), sin(a) * float(b["rv"])) * (1.10 + 0.55 * h(i, seed_ + 8.0))
		if p.x < 0.3 or p.x > 16.7 or p.y < 0.3 or p.y > 10.7 or not f.holds_stone(p, 0.2) or not Stone.sett(p):
			continue
		var at := uv(p.x, p.y).round()
		var big := 2.0 + floorf(4.0 * h(i, seed_ + 9.0))
		c.draw_colored_polygon(PackedVector2Array([at + Vector2(-big, 1), at + Vector2(-big * 0.3, -big * 0.6), at + Vector2(big, 0), at + Vector2(big * 0.4, big * 0.7 + 1)]), Color(0.11, 0.10, 0.20))
		c.draw_colored_polygon(PackedVector2Array([at + Vector2(-big, 0), at + Vector2(-big * 0.3, -big * 0.6 - 1), at + Vector2(big, -1), at + Vector2(big * 0.4, big * 0.6 - 1)]), Color("#5f5f7d") if h(i, seed_ + 5.0) > 0.4 else Color("#717086"))


## (the far corner of a sett, where the picture has it)
static func _corner(at: Vector2i) -> Vector2:
	var p: Vector2 = (Stone.one(at.x, at.y)[0] + Stone.one(at.x - 1, at.y - 1)[0]) * 0.5
	return uv(p.x, p.y).round()


## (the same where the stone is the old box, its edges the pictures of `rim`)
static func _torn(c: CanvasItem, f, site: int) -> void:
	const A := 0.44
	var b: Dictionary = Feast.bite_at(site)
	var o := Vector2(float(b["u"]), float(b["v"]))
	var seed_ := site * 13.0
	# (what is left of the stone, the hole he opens in this moment counted)
	var opens := _opens(f)
	var there := func(p: Vector2, r: float) -> bool: return f.holds_stone(p, r) and (opens.x < 0.0 or int(opens.x) == site or Feast.out_of(Feast.bite_at(int(opens.x)), p.x, p.y) > 0.02)
	# (the joints: they run away from the hole, and step aside now and then)
	for i in 17:
		var a := (i + 0.7 * h(i, seed_ + 1.0)) / 17.0 * TAU
		var away := Vector2(cos(a), sin(a))
		var p := o + away * Vector2(float(b["ru"]), float(b["rv"])) * 1.03
		p = Vector2(roundf((p.x + p.y) / 0.88), roundf((p.y - p.x) / 0.88)) * A
		p = Vector2(p.x - p.y, p.x + p.y)
		var j0 := Vector2(A, A) * (1.0 if Vector2(A, A).dot(away) > 0.0 else -1.0)
		var j1 := Vector2(-A, A) * (1.0 if Vector2(-A, A).dot(away) > 0.0 else -1.0)
		if absf(j1.dot(away)) > absf(j0.dot(away)):
			var j2 := j0
			j0 = j1
			j1 = j2
		var n := 2 + int(h(i, seed_ + 2.0) * 5.0)
		for z in n:
			var q := p + (j0 if h(i * 3.0 + z, seed_ + 4.0) < 0.62 else j1)
			if p.x < 0.2 or p.x > 16.8 or p.y < 0.2 or p.y > 10.8 or q.x < 0.2 or q.x > 16.8 or q.y < 0.2 or q.y > 10.8 or not there.call(q, 0.1) or not there.call(p, 0.0):
				p = q
				continue
			var u0 := uv(p.x, p.y).round()
			var u1 := uv(q.x, q.y).round()
			var wide := maxf(1.0, 5.0 - 4.0 * z / n)
			c.draw_line(u0, u1, Color(0.055, 0.043, 0.110, 0.95), wide)
			c.draw_line(u0 + Vector2(0, wide * 0.5 + 0.5), u1 + Vector2(0, wide * 0.5 + 0.5), Color(0.53, 0.52, 0.64, 0.70), 1.0)
			p = q
	# (the setts: from the back to the front)
	var L: Array = []
	for j in range(-13, 14):
		for i in range(-13, 14):
			var g := Vector2(roundf((o.x + o.y) / 0.88) + i, roundf((o.y - o.x) / 0.88) + j) * A
			var p := Vector2(g.x - g.y, g.x + g.y)
			var off := Feast.out_of(b, p.x, p.y)
			var s := h(i * 3.1 + seed_, j * 1.7)
			if off < 0.03 or off > 0.30 or s > 1.05 - 2.9 * off or p.x < 0.35 or p.x > 16.65 or p.y < 0.35 or p.y > 10.65 or not there.call(p, 0.30):
				continue
			L.append([p, off, s])
	L.sort_custom(func(x, y): return x[0].y < y[0].y)
	for q in L:
		var p: Vector2 = q[0]
		var s: float = q[2]
		var near: float = clampf(1.0 - float(q[1]) / 0.30, 0.0, 1.0)
		var at := uv(p.x, p.y).round()
		var x := Vector2(18.4, 0.0)
		var y := Vector2(0.0, 9.2)
		c.draw_colored_polygon(PackedVector2Array([at - x, at - y, at + x, at + y]), Color(0.055, 0.047, 0.118, 0.94))
		if s < 0.13 * near:
			continue
		# (tipped toward the hole: that side of it sunk, the other standing up)
		var to_ := ((o - p) * Vector2(1.0, 0.5)).normalized()
		var tip := lerpf(1.5, 7.0, near) * (0.5 + 0.9 * h(s * 91.0, 2.0))
		var P := PackedVector2Array()
		for e in [-x * 0.93, -y * 0.90, x * 0.93, y * 0.90]:
			var d := (e as Vector2) * Vector2(1.0, 2.0) / 18.4
			P.append((at + (e as Vector2) + to_ * 1.6 * near + Vector2(0, tip * d.dot(to_ * Vector2(1.0, 2.0).normalized() * 1.2) - 1.0)).round())
		var th := Vector2(0, 5)
		var tone := 0.70 + 0.30 * h(s * 57.0, 9.0)
		c.draw_colored_polygon(PackedVector2Array([P[0], P[3], P[3] + th, P[0] + th]), Color("#33325a"))
		c.draw_colored_polygon(PackedVector2Array([P[3], P[2], P[2] + th, P[3] + th]), Color("#25233f"))
		c.draw_colored_polygon(P, SETT * Color(tone, tone, tone, 1.0))
		c.draw_line(P[0], P[1], Color("#8d8b97"), 1.0)
	# (and crumbs of it lie about)
	for i in 26:
		var a := h(i, seed_ + 7.0) * TAU
		var r := 1.10 + 0.55 * h(i, seed_ + 8.0)
		var p := o + Vector2(cos(a) * float(b["ru"]), sin(a) * float(b["rv"])) * r
		if p.x < 0.3 or p.x > 16.7 or p.y < 0.3 or p.y > 10.7 or not there.call(p, 0.2):
			continue
		var at := uv(p.x, p.y).round()
		var big := 2.0 + floorf(4.0 * h(i, seed_ + 9.0))
		var tone := 0.8 + 0.4 * h(i, seed_ + 5.0)
		c.draw_colored_polygon(PackedVector2Array([at + Vector2(-big, 1), at + Vector2(-big * 0.3, -big * 0.6), at + Vector2(big, 0), at + Vector2(big * 0.4, big * 0.7 + 1)]), Color(0.11, 0.10, 0.20))
		c.draw_colored_polygon(PackedVector2Array([at + Vector2(-big, 0), at + Vector2(-big * 0.3, -big * 0.6 - 1), at + Vector2(big, -1), at + Vector2(big * 0.4, big * 0.6 - 1)]), SETT * Color(tone, tone, tone, 1.0))


## A shade with a torn edge.
## (one face of a stone; one that lies edge on to us for a moment is not seen, and not drawn)
static func _face(c: CanvasItem, P: PackedVector2Array, col: Color) -> void:
	if Geometry2D.triangulate_polygon(P).size() > 0:
		c.draw_colored_polygon(P, col)


static func _blot(c: CanvasItem, at: Vector2, r: Vector2, a: float) -> void:
	for q in 2:
		var pts := PackedVector2Array()
		for i in 26:
			var g := i / 26.0 * TAU
			pts.append((at + Vector2(cos(g), sin(g)) * r * (1.0 - 0.22 * q) * (0.9 + 0.2 * h(i, 3.0 + q))).round())
		c.draw_colored_polygon(pts, Color(SHADE, a * 0.6))


static func _strip(c: CanvasItem, J: PackedVector4Array, a: float) -> void:
	# (straight under it, a little to the side the light falls to)
	for i in range(0, N - 1):
		var p := Vector3(J[i].x + 0.3 * J[i].y, 0.0, J[i].z)
		var q := Vector3(J[i + 1].x + 0.3 * J[i + 1].y, 0.0, J[i + 1].z)
		if J[i].y < -4.0 or absf(p.x) > 324.0 or absf(p.z) > 210.0:
			continue
		var d := (on(q) - on(p))
		if d.length() < 0.5:
			continue
		var n := d.normalized().orthogonal() * Vector2(1.0, 0.62)
		c.draw_colored_polygon(PackedVector2Array([on(p) - n * J[i].w * 1.05, on(q) - n * J[i + 1].w * 1.05, on(q) + n * J[i + 1].w * 1.3, on(p) + n * J[i].w * 1.3]), Color(SHADE, a))


## WHERE HIS EYE WENT INTO THE STONE. Its place, the setts round it (their middle, how far off, a number of their own), the joints that ran open from it. DEEP: so far from its middle they are
## crushed under it; ROUND: so far they stand up round it (tiles).
const DEEP := 1.12
const ROUND := 1.95
static func _dug(f, at: Vector2) -> void:
	var L: Array = []
	for j in range(-7, 8):
		for i in range(-7, 8):
			var p := Stone.middle(at + Vector2(i - j, i + j) * 0.4384)
			var d := p.distance_to(at)
			if d > 2.8 or p.x < 0.45 or p.x > 16.55 or p.y < 0.45 or p.y > 10.55 or not f.holds_stone(p, 0.0) or L.any(func(q): return (q[0] as Vector2).distance_to(p) < 0.1):
				continue
			L.append([p, d, h(p.x * 7.1, p.y * 3.3)])
	L.sort_custom(func(x, y): return x[0].y < y[0].y)
	var ran: Array = []
	for n in 13:
		var away := Vector2.from_angle((n + 0.7 * h(n, at.x)) / 13.0 * TAU)
		var p := Stone.corner(at + away * 1.75)
		var ways := [Vector2(0.4384, 0.4384), Vector2(-0.4384, 0.4384)]
		for k in 2:
			if (ways[k] as Vector2).dot(away) < 0.0:
				ways[k] = -ways[k]
		if absf((ways[1] as Vector2).dot(away)) > absf((ways[0] as Vector2).dot(away)):
			ways.reverse()
		var many := 2 + int(h(n, at.y + 2.0) * 4.0)
		for z in many:
			var q: Vector2 = p + (ways[0] if h(n * 3.0 + z, at.x + 4.0) < 0.66 else ways[1])
			if q.x < 0.2 or q.x > 16.8 or q.y < 0.2 or q.y > 10.8 or not f.holds_stone(q, 0.2):
				break
			ran.append([p, q, maxf(1.0, 4.4 - 3.4 * z / many), float(z)])
			p = q
	G["pits"] = (G.get("pits", []) as Array).slice(-1) + [{"at": at, "t": 0.0, "out": 1e9, "setts": L, "ran": ran}]


## His gold on a sett that is drawn here, as the ground's own shader lays it on those it has (fen_water.gd `gilt`): `p` where it lies, tiles.
const HIS := [Color(0.094, 0.133, 0.196), Color(0.125, 0.188, 0.227), Color(0.173, 0.251, 0.259), Color(0.243, 0.322, 0.282), Color(0.329, 0.400, 0.306), Color(0.447, 0.494, 0.329), Color(0.588, 0.596, 0.376), Color(0.745, 0.722, 0.494), Color(0.886, 0.839, 0.651),
	Color(0.157, 0.165, 0.188), Color(0.243, 0.235, 0.204), Color(0.361, 0.322, 0.212), Color(0.494, 0.416, 0.227), Color(0.627, 0.510, 0.251), Color(0.761, 0.612, 0.290), Color(0.878, 0.722, 0.369), Color(0.953, 0.824, 0.502), Color(0.988, 0.922, 0.690),
	Color(0.275, 0.196, 0.173), Color(0.400, 0.282, 0.173), Color(0.549, 0.384, 0.188), Color(0.698, 0.494, 0.212), Color(0.831, 0.604, 0.243), Color(0.933, 0.714, 0.306), Color(0.988, 0.816, 0.408), Color(1.000, 0.894, 0.573), Color(1.000, 0.957, 0.784)]
static func _shone(p: Vector2) -> int:
	var L: Vector4 = G.get("lamp", Vector4.ZERO)
	if L.w < 0.01:
		return -1
	var v := (Vector3(L.x, L.y, L.z) - W(p.x, p.y)) / LEN
	var d2 := maxf(0.6, v.length_squared())
	if d2 > 900.0:
		return -1
	var g := log(1.0 + 9.0 * maxf(0.0, v.y) / sqrt(d2) / d2 * 65.86 * L.w) / log(2.0) / 6.3
	return 2 if g > 0.565 else (1 if g > 0.49 else (0 if g > 0.365 else -1))


static func _gilt(c: Color, z: int) -> Color:
	if z < 0:
		return c
	var k := clampi(int((c.r * 0.3 + c.g * 0.59 + c.b * 0.11) * 14.5) + z + 1, 0, 8)
	return Color(minf(1.0, c.r * 1.08), minf(1.0, c.g * 1.08), minf(1.0, c.b * 1.08)).lerp(HIS[z * 9 + k], [0.40, 0.54, 0.62][z])


## Stones out of it: whole slabs, setts, crumbs. To both sides and toward us: what flew back would fly over his tongue, and he pulls that way.
static func _stones(at: Vector3, strong: float) -> void:
	for i in int(7 * strong):
		var a := lerpf(-0.10, 1.10, (i + randf()) / (7.0 * strong)) * PI
		if G["fly"].size() < 90:
			G["fly"].append({"p": at + Vector3(cos(a) * 62.0, randf_range(4, 26), sin(a) * 52.0), "v": Vector3(cos(a) * randf_range(170, 460), randf_range(230.0, 560.0), sin(a) * randf_range(90, 300)), "k": 0, "slab": i % 5, "z": randf_range(0.17, 0.30), "spin": randf_range(3.0, 8.0) * (1.0 if cos(a) > 0.0 else -1.0), "t": 0.0, "s": randf(), "b": 0})
	for i in int(22 * strong):
		var a := randf_range(-0.16, 1.16) * PI
		_block(at + Vector3(cos(a) * 60.0, randf_range(0, 24), sin(a) * 50.0), Vector3(cos(a) * randf_range(90, 500), randf_range(170.0, 620.0), sin(a) * randf_range(60, 340)))
	for i in int(64 * strong):
		var a := randf() * TAU
		_crumb(at + Vector3(cos(a) * 66.0, 2.0, sin(a) * 54.0), Vector3(cos(a) * randf_range(80, 560), randf_range(90.0, 520.0), sin(a) * randf_range(70, 440)), 1.8 + 7.0 * pow(randf(), 2.3))


## The setts it went in between stand up round it, their outer edges in the air: those before it (`front`) hide what of it is in the stone. As it is torn out they are dragged up and fall;
## crushed and askew they lie there from then on. One walks over them.
static func _pit(c: CanvasItem, _f, q: Dictionary, front: bool) -> void:
	var at: Vector2 = q["at"]
	var t: float = q["t"]
	var out: float = t - float(q["out"])
	# (while it is in it they are before it; after that they are the stone again)
	var before := out < 0.34
	if front and not before:
		return
	var up_ := 1.0 + 1.2 * exp(-t * 15.0)
	if out > 0.0:
		up_ = lerpf(1.0 + 0.8 * sin(minf(out * 16.0, PI)), 0.48, sm(0.08, 0.34, out))
	const X := Vector2(19.84, 0.0)
	const Y := Vector2(0.0, 9.92)
	if not front:
		for r in q["ran"]:
			var k := clampf(t / 0.10 * 5.0 - float(r[3]), 0.0, 1.0)
			if k <= 0.0 or not Stone.sett(r[1] * 0.98 + at * 0.02):
				continue
			var u0 := uv(r[0].x, r[0].y).round()
			var u1 := uv(lerpf(r[0].x, r[1].x, k), lerpf(r[0].y, r[1].y, k)).round()
			c.draw_line(u0, u1, Color(0.055, 0.043, 0.110, 0.96), float(r[2]))
			c.draw_line(u0 + Vector2(0, float(r[2]) * 0.5 + 0.5), u1 + Vector2(0, float(r[2]) * 0.5 + 0.5), Color(0.47, 0.46, 0.58, 0.75), 1.0)
	for g in q["setts"]:
		var p: Vector2 = g[0]
		var d: float = g[1]
		var s: float = g[2]
		# (torn out, it took some of those round it with it: they lie in pieces too)
		var gone := d < DEEP or not before and d < 1.5 and h(s * 19.0, 5.0) < 0.42
		if (before and p.y > at.y + 0.30 and d >= DEEP and d < ROUND) != front or d >= ROUND and s > 0.55 or not Stone.sett(p):
			continue
		var o := uv(p.x, p.y).round()
		var lit := _shone(p)
		var a := h(s * 57.0, 9.0)
		c.draw_colored_polygon(PackedVector2Array([o - X, o - Y, o + X, o + Y]), _gilt(Color("#211e38") if gone else Color(0.063, 0.055, 0.129), lit))
		var n := (p - at).normalized()
		var P := PackedVector2Array()
		var low := PackedVector2Array()
		if gone:
			# (crushed under it: sunk, and in pieces, each askew; the nearer its middle the deeper and the smaller)
			var deep := maxf(0.0, 1.0 - d / DEEP)
			var K := [-X, -Y, X, Y]
			var z0 := int(s * 4.0)
			var m0: Vector2 = (K[z0] as Vector2).lerp(K[(z0 + 1) % 4], 0.28 + 0.44 * a)
			var m1: Vector2 = (K[(z0 + 2) % 4] as Vector2).lerp(K[(z0 + 3) % 4], 0.28 + 0.44 * h(s * 31.0, 3.0))
			var bits := [[K[z0], m0, m1, K[(z0 + 3) % 4]], [m0, K[(z0 + 1) % 4], K[(z0 + 2) % 4], m1]]
			if a > 0.35:
				var m2: Vector2 = m0.lerp(m1, 0.35 + 0.3 * s)
				bits[1] = [m0, K[(z0 + 1) % 4], m2]
				bits.append([m2, K[(z0 + 1) % 4], K[(z0 + 2) % 4], m1])
			for n_ in bits.size():
				var s1 := h(s * 71.0 + n_ * 5.0, 2.0)
				var s2 := h(s * 43.0 + n_ * 9.0, 6.0)
				var mid_ := Vector2.ZERO
				for q_ in bits[n_]:
					mid_ += (q_ as Vector2) / bits[n_].size()
				var P1 := PackedVector2Array()
				var by_ := Vector2((s1 - 0.5) * 9.0, 1.0 + 7.0 * deep + 4.0 * s2)
				for q_ in bits[n_]:
					var v_: Vector2 = (q_ - mid_) * (1.0 - 0.10 * deep)
					P1.append((o + mid_ + by_ + v_ + Vector2(0, v_.x * (s1 - 0.5) * 0.34)).round())
				var side_ := PackedVector2Array()
				for v_ in P1:
					side_.append(v_ + Vector2(0, 3))
				c.draw_colored_polygon(side_, _gilt(Color("#1f1c38"), mini(lit, 0)))
				c.draw_colored_polygon(P1, _gilt([Color("#2f2d4a"), Color("#3b3957"), Color("#444361"), Color("#4d4c6c")][int(s2 * 2.99) + (1 if deep < 0.35 else 0)], lit))
				if s1 > 0.35:
					c.draw_line(P1[0], P1[1], _gilt(Color("#6a6987"), lit), 1.0)
			continue
		var high: float = (lerpf(24.0, 12.0, (d - DEEP) / (ROUND - DEEP)) if d < ROUND else lerpf(7.0, 2.5, (d - ROUND) / (2.8 - ROUND))) * (0.62 + 0.72 * s) * up_
		# (their inner edge is pressed down, their outer one is up)
		for e in [-X, -Y, X, Y]:
			var w: float = clampf(((e as Vector2) / Vector2(19.84, 9.92)).dot(n), -1.0, 1.0)
			var in_ := (e as Vector2) * 0.94 - Vector2(n.x * 45.25, n.y * 22.63) * 0.05 * minf(1.0, high / 14.0)
			low.append((o + in_).round())
			P.append((o + in_ - Vector2(0, high * (0.5 + 0.5 * w) + (s - 0.5) * 3.0 * (1.0 if e == -X or e == Y else -1.0) * minf(1.0, high / 8.0))).round())
		var th := Vector2(0, 6)
		_face(c, PackedVector2Array([P[0], P[3], low[3] + Vector2(0, 2), low[0] + Vector2(0, 1)]), _gilt(Color("#1d1a33"), mini(lit, 0)))
		_face(c, PackedVector2Array([P[3], P[2], low[2] + Vector2(0, 1), low[3] + Vector2(0, 2)]), Color("#17142a"))
		_face(c, PackedVector2Array([P[0], P[3], P[3] + th, P[0] + th]), _gilt(Color("#444361"), lit))
		_face(c, PackedVector2Array([P[3], P[2], P[2] + th, P[3] + th]), _gilt(Color("#25233f"), lit))
		_face(c, P, _gilt(Color("#515175") if a < 0.45 else (Color("#5f5f7d") if a < 0.8 else Color("#444361")), lit))
		c.draw_line(P[0], P[1], _gilt(Color("#8b8999"), lit), 1.0)


## (those before his eye: a sheet of their own among what stands)
static func _pit_front(c: CanvasItem) -> void:
	if G.is_empty() or G.get("pits", []).is_empty():
		return
	var q: Dictionary = G["pits"][-1]
	var row := ((float(q["at"].y) - 5.5) * UNIT + 30.0) * 0.5 * DOT
	c.position = (G["mid"] + Vector2(0, G["tip"] + row)).round()
	c.draw_set_transform(Vector2(0, -row).round())
	_pit(c, G["f"], q, true)


## IT COMES OVER FASTER THAN THE EYE FOLLOWS: its own hide is drawn out behind it, whole at the arm, torn into tongues where it was; streaks of its dark and its flesh in it. Paint,
## not light: nothing of it shines, nothing shows through it, and it is gone the moment it lands.
const BLUR := 0.060
static func _swept(c: CanvasItem, M: Dictionary, t: float) -> void:
	var past: Array = M.get("past", [])
	if past.size() < 3 or t < float(Feast.ARM["up"]) + 0.05 or t > float(Feast.ARM["hit"]) - 0.020:
		return
	# (the nearer it is to the stone the shorter they are: at the last a torn fringe, no spikes)
	var blur := BLUR * clampf((float(Feast.ARM["hit"]) - t) / 0.05, 0.24, 1.0)
	# (where every edge of a stroke was, picture by picture; between two pictures its way is rounded)
	const TONGUES := 24
	const ALL := 3 * TONGUES
	var by := PackedFloat32Array([0.0])
	for k in ALL:
		by.append(by[k] + 0.25 + h(k * 2.7, 3.1))
	var row := []
	for q in past:
		var P: PackedVector3Array = q[1]
		var R_ := PackedVector2Array()
		for k in ALL + 1:
			var i := lerpf(9.0, 31.95, by[k] / by[ALL])
			R_.append(on(P[int(i)].lerp(P[int(i) + 1], fmod(i, 1.0))))
		row.append(R_)
	var place := func(n: int, at_: float) -> Vector2:
		var j := past.size() - 2
		while j > 0 and float(past[j][0]) > at_:
			j -= 1
		var x := clampf((at_ - float(past[j][0])) / maxf(0.001, float(past[j + 1][0]) - float(past[j][0])), 0.0, 1.0)
		return (row[j][n] as Vector2).cubic_interpolate(row[j + 1][n], row[maxi(0, j - 1)][n], row[mini(past.size() - 1, j + 2)][n], x)
	var at := PackedVector2Array()
	var of := PackedColorArray()
	var ix := PackedInt32Array()
	var stroke := func(n0: int, n1: int, u0: float, u1: float, col: Color, both: bool) -> void:
		var from := at.size()
		var long := 0.0
		var far_: float = (place.call(n0, t) as Vector2).distance_to(place.call(n0, t - blur * u1))
		# (what of it lies already leaves nothing in the air: only what is still coming down)
		if far_ < lerpf(34.0, 100.0, clampf((blur / BLUR - 0.3) / 0.7, 0.0, 1.0)) or (place.call(n0, t) as Vector2).distance_to(place.call(n0, t - 0.016)) < 30.0:
			return
		# (no wires: what is too narrow to be a stroke of paint is not drawn)
		if (place.call(n0, t - blur * u0) as Vector2).distance_to(place.call(n1, t - blur * u0)) < (4.5 if both else 6.0):
			return
		var whole := lerpf(0.72, 0.34, clampf((far_ - 70.0) / 150.0, 0.0, 1.0))
		for z in 10:
			var x := z / 9.0
			var u := lerpf(u0, u1, x)
			var l: Vector2 = place.call(n0, t - blur * u)
			var r: Vector2 = place.call(n1, t - blur * u)
			var thin := 0.5 * pow(clampf((x - whole) / (1.0 - whole), 0.0, 1.0), 1.5)
			if both:
				thin = maxf(thin, 0.5 * pow(clampf((0.4 - x) / 0.4, 0.0, 1.0), 1.5))
			if z > 0:
				long += l.lerp(r, 0.5).distance_to(at[at.size() - 2].lerp(at[at.size() - 1], 0.5))
			at.append(l.lerp(r, thin))
			at.append(r.lerp(l, thin))
			of.append(col)
			of.append(col)
		if long < 30.0:
			at.resize(from)
			of.resize(from)
			return
		for m in range(from, at.size() - 2, 2):
			ix.append_array([m, m + 1, m + 2, m + 1, m + 3, m + 2])
	for k in TONGUES:
		var a := h(k * 3.7, 1.3)
		var b := h(k * 1.9, 7.7)
		stroke.call(k * 3, k * 3 + 3, 0.0, 0.42 + 0.58 * a, Color("#54475f") if b < 0.55 else (Color("#3f3249") if b < 0.85 else Color("#6b4350")), false)
	for k in ALL:
		var a := h(k * 4.1, 6.3)
		if a < 0.42:
			var b := h(k * 2.3, 8.8)
			stroke.call(k, k + 1, 0.02 + 0.3 * b, 0.40 + 0.55 * h(k * 6.1, 1.7), Color("#261c32") if b < 0.62 else (Color("#75687f") if b < 0.84 else Color("#8a5a5e")), true)
	if ix.size() > 0:
		RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), ix, at, of)


## HIS EYE COMES DOWN FASTER THAN ONE FOLLOWS: one stroke of a broad brush behind it, along the way it came, laid on in its own colours from side to side: the dark of its lids, their red, the
## dull gold of the eye and the dark of its slit; whole where the eye is, dry and torn at its tail. As the eye goes into the stone the tail comes in after it. Paint, not light.
static func _swipes(c: CanvasItem) -> void:
	if G.is_empty():
		return
	var M: Dictionary = G["f"].mv
	var L: Limb = G["limbs"].get("tongue")
	if L == null or G["f"].mode == "fight" and (M.get("k", "") != "eye" or not M.has("swipe")):
		return
	# (before his jaws, behind his tongue)
	var o: Vector2 = G["mid"] + Vector2(0, G["tip"])
	c.position = Vector2(o.x, L.rims[0].position.y - 1.0).round()
	c.draw_set_transform((o - c.position).round())
	if G["f"].mode == "belly":
		var b = G["f"].belly
		if b != null and (b.eye == "strike" or b.eye == "stuck"):
			var top := _high_in(b, Inside.L.get("side", 1.0))
			var lies := _lies_in(b)
			var K := UNIT / B.TILE
			_swiped(c, func(q: float) -> Vector2: return on(_way_in(top, lies, q) * K), float(b.eye_t) + (float(B.EYE["strike"]) if b.eye == "stuck" else 0.0), float(B.EYE["strike"]), float(B.EYE["strike"]) - WAITS)
		return
	var way: Array = M["swipe"]
	_swiped(c, func(q: float) -> Vector2: return on(_lash_way(way[0], way[1], q)), float(M["t"]), float(M["hit"]), float(Feast.EYE["strike"]))


const HAIRS := 52
const FLESH := [Color("#2a0f1c"), Color("#45192a"), Color("#632a38"), Color("#7f3c46"), Color("#96494f"), Color("#ab5f5a"), Color("#c08068")]
static func _swiped(c: CanvasItem, way: Callable, t: float, hit: float, long: float) -> void:
	var goes := hit - long
	if t < goes + 0.02 or t > hit + 0.05:
		return
	const STEPS := 18
	var q0 := clampf((t - BLUR - goes) / long, 0.0, 1.0)
	var q1 := clampf((t - goes) / long, 0.0, 1.0)
	# (its middle line on the picture, how far along it each place is, and how wide the eye is across it there)
	var P := PackedVector2Array()
	for i in STEPS + 1:
		P.append(way.call(lerpf(q1, q0, i / float(STEPS))))
	var far := PackedFloat32Array([0.0])
	for i in STEPS:
		far.append(far[i] + P[i].distance_to(P[i + 1]))
	if far[-1] < 40.0:
		return
	var N_ := PackedVector2Array()
	for i in STEPS + 1:
		var d := (P[maxi(0, i - 1)] - P[mini(STEPS, i + 1)]).normalized()
		var n := Vector2(-d.y, d.x)
		N_.append(n * Vector2(64.0 * n.x, 38.0 * n.y).length() * (1.0 - 0.62 * pow(i / float(STEPS), 1.3)))
	var at := PackedVector2Array()
	var of := PackedColorArray()
	var ix := PackedInt32Array()
	var soft := func(x: float, z: float) -> float:
		return lerpf(h(floorf(x), z), h(floorf(x) + 1.0, z), sm(0.0, 1.0, x - floorf(x)))
	for k in HAIRS:
		var v0 := k / float(HAIRS) * 2.0 - 1.0
		var v1 := (k + 1) / float(HAIRS) * 2.0 - 1.0
		var v := (v0 + v1) * 0.5
		# (how long it is: the middle longest, in five or six tongues, and a little ragged)
		var most: float = clampf((1.0 - 0.60 * v * v) * (0.50 + 0.62 * float(soft.call((v + 1.0) * 2.9, 5.1))) - 0.13 * h(k * 3.1, 2.2), 0.0, 1.0)
		var tone := 4.3 - 3.6 * pow(absf(v), 1.6) + 2.6 * (float(soft.call((v + 1.0) * 8.0, 9.7)) - 0.5) + 1.2 * (h(k * 1.7, 4.4) - 0.5) + (0.8 if v < 0.0 else 0.0)
		if absf(v) < 0.045:
			tone = 0.4
		elif absf(v) > 0.93:
			tone = 0.0
		var from := at.size()
		var last := 0
		for i in STEPS + 1:
			var u := far[i] / far[-1]
			# (drier toward its tail, by steps)
			var dry := 0.0 if u < 0.30 + 0.30 * h(k * 2.3, 1.1) else (0.8 if u < 0.62 + 0.3 * h(k * 5.3, 6.1) else 1.7)
			var col: Color = FLESH[clampi(int(roundf(tone - dry)), 0, 6)]
			var p := P[i]
			var n := N_[i]
			if u > most:
				var w := (most - far[i - 1] / far[-1]) / maxf(0.001, u - far[i - 1] / far[-1]) if i > 0 else 0.0
				p = P[maxi(0, i - 1)].lerp(p, w)
				n = N_[maxi(0, i - 1)].lerp(n, w)
			at.append(p + n * v0)
			at.append(p + n * v1)
			of.append(col)
			of.append(col)
			last = i
			if u > most:
				break
		for i in last:
			var m := from + i * 2
			ix.append_array([m, m + 1, m + 2, m + 1, m + 3, m + 2])
	if ix.size() > 0:
		RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), ix, at, of)


## The shade of the arm where it will lie, from the water across the whole stone; nearer, blacker.
static func _arm_shade(c: CanvasItem, M: Dictionary, t: float) -> void:
	var A: Dictionary = Feast.ARM
	var k := sm(0.05, float(A["up"]), t)
	if k <= 0.0:
		return
	var near: float = sm(float(A["up"]), float(A["hit"]), t)
	_band(c, M, lerpf(0.60, 0.94, k), Color(SHADE, 0.30 + 0.24 * k + 0.16 * near))


## A band along the way it lies, `wide` times its own breadth.
static func _band(c: CanvasItem, M: Dictionary, wide: float, col: Color) -> void:
	var way := Vector2.from_angle(float(M["way"]) + float(M.get("swept", 0.0)))
	var a := way.orthogonal()
	var L := PackedVector2Array()
	var R := PackedVector2Array()
	for i in 34:
		var s := i / 33.0
		var p: Vector2 = (M["root"] as Vector2) + way * float(Feast.ARM["long"]) * s - a * Feast.bend(M, s)
		if p.x < 0.0 or p.x > 17.0 or p.y < 0.0 or p.y > 11.0:
			continue
		var w := girth(0.16 + 0.84 * s) / UNIT * wide * (0.94 + 0.12 * h(i, 2.0))
		L.append(uv(p.x - a.x * w, p.y - a.y * w).round())
		R.append(uv(p.x + a.x * w * 1.12, p.y + a.y * w * 1.12).round())
	if L.size() < 2:
		return
	R.reverse()
	L.append_array(R)
	if Geometry2D.triangulate_polygon(L).size() > 0:
		c.draw_colored_polygon(L, col)


## THE SHADE RIGHT UNDER A LIMB where it lies on the stone or hangs a little over it: one piece, from its own joints.
static func _under_it(c: CanvasItem, L, a: float) -> void:
	if L == null or L.J.size() < N:
		return
	var A := PackedVector2Array()
	var B_ := PackedVector2Array()
	for i in N:
		var j: Vector4 = L.J[i]
		var on_: bool = absf(j.x) < 319.0 and absf(j.z) < 206.0 and j.y > -4.0 and j.y - j.w < 46.0
		if on_:
			var n0: Vector4 = L.J[maxi(0, i - 1)]
			var n1: Vector4 = L.J[mini(N - 1, i + 1)]
			var d := Vector2(n1.x - n0.x, n1.z - n0.z).normalized().orthogonal()
			# (lit from the upper left: it falls a little to the right and toward us)
			var o := Vector2(j.x, j.z) + Vector2(0.24, 0.16) * j.y
			var p := o - d * j.w * 0.98
			var q := o + d * j.w * 0.98
			A.append(on(Vector3(clampf(p.x, -319.0, 319.0), 0.0, clampf(p.y, -206.0, 206.0))).round())
			B_.append(on(Vector3(clampf(q.x, -319.0, 319.0), 0.0, clampf(q.y, -206.0, 206.0))).round())
		if (not on_ or i == N - 1) and A.size() > 1:
			B_.reverse()
			A.append_array(B_)
			if Geometry2D.triangulate_polygon(A).size() > 0:
				c.draw_colored_polygon(A, Color(SHADE, a))
		if not on_:
			A = PackedVector2Array()
			B_ = PackedVector2Array()


## WHERE IT LAY: wet and dark, single lights on it, drying; the slabs it broke lie as they fell a while, and settle.
## WHERE WHAT HE SPAT CAME DOWN the stone is wet, splashed out round it; it dries.
static func _wet_by(c: CanvasItem, f, w: Dictionary) -> void:
	var t := float(w["t"]) - float(Feast.SPIT["fly"])
	if t < 0.0 or t > 5.0 or not w.has("fell"):
		return
	var k := sm(0.0, 0.10, t) * (1.0 - sm(2.4, 5.0, t))
	var o: Vector2 = w["fell"]
	var seed_ := float(w["id"]) * 7.0 + o.x
	for z in 2:
		var P := PackedVector2Array()
		for i in 44:
			var a := i / 44.0 * TAU
			var r: float = [1.0, 0.66][z] * (0.80 + (0.62 * h(i, seed_) if i % 3 == 0 else 0.16 * h(i, seed_ + 2.0))) * sm(-0.05, 0.12, t)
			var p := o
			for j in 9:
				var x := o + Vector2(cos(a) * 2.5, sin(a) * (1.7 if sin(a) > 0.0 else 3.2)) * r * (j + 1) / 9.0
				if x.x < 0.05 or x.x > 16.95 or x.y < 0.05 or x.y > 10.95 or not f.holds_stone(x, 0.05):
					break
				p = x
			P.append(uv(p.x, p.y))
		if not Geometry2D.triangulate_polygon(P).is_empty():
			c.draw_colored_polygon(P, Color(0.047, 0.043, 0.125, [0.40, 0.30][z] * k))
	for i in 34:
		var a := h(i, seed_ + 5.0) * TAU
		var r := 0.95 * sqrt(h(i, seed_ + 6.0))
		var p := o + Vector2(cos(a) * 2.5, sin(a) * (1.7 if sin(a) > 0.0 else 3.2)) * r
		if h(i, 8.0) < k and p.x > 0.1 and p.x < 16.9 and p.y > 0.1 and p.y < 10.9 and f.holds_stone(p, 0.1):
			c.draw_rect(Rect2(uv(p.x, p.y).round(), Vector2(3.0 + floorf(5.0 * h(i, 9.0)), 1.0)), Color(0.46, 0.45, 0.62, 0.62 * k))


static func _trail(c: CanvasItem, f, q: Dictionary) -> void:
	var M: Dictionary = q["M"]
	var t: float = q["t"]
	var k := 1.0 - sm(0.9, 3.0, t)
	if k > 0.02:
		_band(c, M, 0.92, Color(0.047, 0.043, 0.125, 0.40 * k))
		_band(c, M, 0.60, Color(0.047, 0.043, 0.125, 0.22 * k))
		var way := Vector2.from_angle(float(M["way"]) + float(M.get("swept", 0.0)))
		var a := way.orthogonal()
		for i in 46:
			var s := h(i, 3.0)
			if h(i, 8.0) > k:
				continue
			var p: Vector2 = (M["root"] as Vector2) + way * float(Feast.ARM["long"]) * s - a * (Feast.bend(M, s) + (h(i, 5.0) - 0.5) * 1.5 * girth(0.16 + 0.84 * s) / UNIT)
			if p.x > 0.1 and p.x < 16.9 and p.y > 0.1 and p.y < 10.9:
				c.draw_rect(Rect2(uv(p.x, p.y).round(), Vector2(3.0 + floorf(4.0 * h(i, 9.0)), 1.0)), Color(0.46, 0.45, 0.62, 0.62 * k))
	_cracks(c, f, M, 9.0, sm(1.3, 2.9, t))
	_sinks(c, f, M, 9.0, sm(1.2, 1.9, t))


## FROM UNDER IT THE PAVING HAS CRACKED, out along its own joints, a side at a time, in the time it takes to land.
static func _cracks(c: CanvasItem, f, M: Dictionary, age: float, gone: float) -> void:
	if age < 0.0 or gone >= 1.0:
		return
	var way := Vector2.from_angle(float(M["way"]))
	var a := way.orthogonal()
	var seed_ := float(M["way"]) * 7.0 + (M["root"] as Vector2).x
	for i in 15:
		var s := 0.20 + 0.055 * i
		var e := 1.0 if i % 2 == 0 else -1.0
		var p: Vector2 = (M["root"] as Vector2) + way * float(Feast.ARM["long"]) * s - a * (Feast.bend(M, s) + e * girth(0.16 + 0.84 * s) / UNIT * 0.7)
		p = Vector2(roundf((p.x + p.y) / 0.88), roundf((p.y - p.x) / 0.88)) * 0.44
		p = Stone.corner(Vector2(p.x - p.y, p.x + p.y))
		# (the two ways its joints run: it keeps to the one that leads away, and steps aside now and then)
		var j0 := Vector2(1.0, 1.0) * (0.4384 if Stone.there != null else 0.44)
		var j1 := Vector2(-j0.x, j0.y)
		var out_ := -a * e
		if j0.dot(out_) < 0.0:
			j0 = -j0
		if j1.dot(out_) < 0.0:
			j1 = -j1
		if absf(j1.dot(out_)) > absf(j0.dot(out_)):
			var j2 := j0
			j0 = j1
			j1 = j2
		var n := 3 + int(h(i, seed_) * 4.0)
		var run := clampf(age / 0.10, 0.0, 1.0) * n
		for z in n:
			if float(z) > run:
				break
			var q := p + (j0 if h(i * 3.0 + z, seed_ + 4.0) < 0.66 else j1) * minf(1.0, run - z)
			if q.x < 0.2 or q.x > 16.8 or q.y < 0.2 or q.y > 10.8 or not f.holds_stone(q, 0.2):
				break
			var u0 := uv(p.x, p.y).round()
			var u1 := uv(q.x, q.y).round()
			var wide := maxf(1.0, 4.0 - 3.0 * z / n)
			c.draw_line(u0, u1, Color(0.055, 0.043, 0.110, 0.95 * (1.0 - gone)), wide)
			c.draw_line(u0 + Vector2(0, wide * 0.5 + 0.5), u1 + Vector2(0, wide * 0.5 + 0.5), Color(0.53, 0.52, 0.64, 0.75 * (1.0 - gone)), 1.0)
			p = q


## THE BLOW GOES THROUGH THE PAVING: from the line it came down on its setts hop, row after row outward, and fall back.
static func _shocks(c: CanvasItem, f) -> void:
	var q: Dictionary = G.get("shock", {})
	if q.is_empty():
		return
	var t: float = q["t"]
	if t > 0.62:
		G["shock"] = {}
		return
	var L: PackedVector2Array = q["line"]
	const A := 0.44
	var done := {}
	for l in L:
		for j in range(-6, 7):
			for i in range(-6, 7):
				var a := roundi((l.x + l.y) / 0.88) + i
				var b := roundi((l.y - l.x) / 0.88) + j
				# (the sett that lies there)
				var m_ := Stone.middle(Vector2((a - b) * A, (a + b) * A))
				var id := Vector2i((m_ * 100.0).round())
				if done.has(id):
					continue
				done[id] = true
				var u := m_.x
				var v := m_.y
				if u < 0.3 or u > 16.7 or v < 0.3 or v > 10.7:
					continue
				var d := INF
				for z in range(1, L.size()):
					d = minf(d, Vector2(u, v).distance_to(Geometry2D.get_closest_point_to_segment(Vector2(u, v), L[z - 1], L[z])))
				if d < 0.75 or d > 3.1 or not f.holds_stone(Vector2(u, v), 0.3):
					continue
				var x := (t + 0.035 - (d - 0.75) / 9.5 - 0.04 * h(a, b)) / 0.26
				if x <= 0.0 or x >= 1.0 or h(a * 1.7, b * 2.3) > 1.15 - 0.22 * d:
					continue
				_hop(c, uv(u, v), 4.0 * x * (1.0 - x) * lerpf(30.0, 4.0, sqrt((d - 0.75) / 2.35)) * (0.6 + 0.8 * h(b, a)), h(a, b * 3.0))


## One sett in the air, its hole under it.
static func _hop(c: CanvasItem, p: Vector2, up: float, s: float) -> void:
	var x := Vector2(19.84 if Stone.there != null else 18.4, 0.0)
	var y := Vector2(0.0, x.x * 0.5)
	c.draw_colored_polygon(PackedVector2Array([p - x, p - y, p + x, p + y]), Color(0.055, 0.047, 0.118, 0.96))
	var o := (p - Vector2(0, up)).round()
	var lean := Vector2(0, (s - 0.5) * minf(9.0, up * 0.6))
	var top := PackedVector2Array([o - x * 0.94 - lean, o - y * 0.92, o + x * 0.94 + lean, o + y * 0.92])
	var th := Vector2(0, 6)
	var tone := 0.80 + 0.26 * s
	c.draw_colored_polygon(PackedVector2Array([top[0], top[3], top[3] + th, top[0] + th]), Color("#33325a"))
	c.draw_colored_polygon(PackedVector2Array([top[3], top[2], top[2] + th, top[3] + th]), Color("#25233f"))
	c.draw_colored_polygon(top, SETT * Color(tone, tone, tone, 1.0))
	c.draw_line(top[0], top[1], Color("#8d8b97"), 1.0)


## THE STONE UNDER IT, once it has landed: three slabs beside it gave way along their own joints: one sunk, one tipped, one stands up; their edges catch the light, and from
## each a joint or two has opened.
static func _sinks(c: CanvasItem, f, M: Dictionary, age: float, gone: float) -> void:
	var A: Dictionary = Feast.ARM
	if age < 0.0 or gone >= 1.0:
		return
	var way := Vector2.from_angle(float(M["way"]))
	var a := way.orthogonal()
	var k := sm(0.0, 0.10, age) * (1.0 - gone)
	var seed_ := float(M["way"]) * 9.0 + (M["root"] as Vector2).x
	for i in 3:
		var s: float = [0.36, 0.55, 0.74][i] + 0.05 * (h(i, seed_) - 0.5)
		var e := (1.0 if i != 1 else -1.0) * (1.0 if h(5.0, seed_) > 0.5 else -1.0)
		var p: Vector2 = (M["root"] as Vector2) + way * float(A["long"]) * s - a * (Feast.bend(M, s) + e * lerpf(1.55, 1.0, s))
		# (on the paving's own joints)
		p = Vector2(roundf((p.x + p.y) / 0.88), roundf((p.y - p.x) / 0.88)) * 0.44
		p = Stone.corner(Vector2(p.x - p.y, p.x + p.y))
		if p.x < 1.1 or p.x > 15.9 or p.y < 1.1 or p.y > 9.9 or not f.holds_stone(p, 0.8):
			continue
		var o := uv(p.x, p.y)
		var x := Vector2(39.7 if Stone.there != null else 37.0, 0.0)
		var y := Vector2(0.0, x.x * 0.5)
		# (its joints open first: thin, along the joints, one side lit)
		for q in 2:
			var from := o + (x if q == 0 else -x) + Vector2(0, 1)
			var to := from
			for z in 1 + int(h(i, 9.0 + q) * 2.0):
				var step := Vector2(x.x * 0.5 * (1.0 if q == 0 else -1.0), y.y * 0.5 * (1.0 if (z + i + q) % 2 == 0 else -1.0))
				to = from + step * k
				c.draw_line(from, to, Color("#17142a"), 2.0)
				c.draw_line(from + Vector2(0, 1.6), to + Vector2(0, 1.6), Color("#7c7a90"), 1.0)
				from = to
		c.draw_colored_polygon(PackedVector2Array([o - x, o - y, o + x, o + y]), Color("#14112a"))
		var low := Vector2(0, [11.0, 3.0, -2.0][i] * k)
		var tip := Vector2(0, [0.0, 9.0, -10.0][i] * k)
		var top := PackedVector2Array([o - x * 0.97 + low - tip, o - y * 0.95 + low - tip * 0.3, o + x * 0.97 + low + tip, o + y * 0.95 + low + tip * 0.3])
		var th := Vector2(0, 8.0)
		c.draw_colored_polygon(PackedVector2Array([top[0], top[3], top[3] + th, top[0] + th]), Color("#33325a"))
		c.draw_colored_polygon(PackedVector2Array([top[3], top[2], top[2] + th, top[3] + th]), Color("#25233f"))
		var tone: float = [0.80, 0.94, 1.06][i]
		c.draw_colored_polygon(top, SETT * Color(tone, tone, tone, 1.0))
		# (four setts to a slab)
		c.draw_line((top[0] + top[1]) * 0.5, (top[2] + top[3]) * 0.5, Color("#33325a"), 1.0)
		c.draw_line((top[1] + top[2]) * 0.5, (top[3] + top[0]) * 0.5, Color("#33325a"), 1.0)
		c.draw_line(top[0], top[1], Color("#a09eac"), 2.0)
		c.draw_line(top[1], top[2], Color("#7c7a90"), 1.0)


## HE KNOCKS AT IT FROM BELOW: when, and how hard, as one hears it (assets/sound/eyf_knock_1.mp3). With every knock the paving over him leaps, a wave of it from his middle outward, higher and
## higher; at last it stands up over him, ajar. No light comes through it (the owner: "I don't like that the glow from the eye shows through the platform").
const KNOCKS := [[0.02, 0.16], [0.16, 0.20], [0.30, 0.26], [0.42, 0.32], [0.53, 0.42], [0.63, 0.62], [0.72, 0.74], [0.80, 0.90], [0.86, 1.0]]
static func _knocked(c: CanvasItem, f, b: Dictionary, t: float) -> void:
	const A := 0.44
	var ajar := sm(0.50, 0.90, t)
	# (the stone's own setts, where it is painted: eye_stone.gd)
	var own := Stone.there != null
	var many := Stone.MANY if own else 27
	for n in 2 * many - 1:
		for k in range(maxi(0, n - many + 1), mini(n, many - 1) + 1):
			# (from the back to the front, so that each covers the hole of the one behind it)
			var i := k if own else k - 13
			var j := n - k if own else n - k - 13
			var at := Vector2(float(b["u"]) + (i - j) * A, float(b["v"]) + (i + j) * A)
			if own:
				var q: Array = Stone.one(i, j)
				if not q[1]:
					continue
				at = q[0]
			var u := at.x
			var v := at.y
			if u < 0.3 or u > 16.7 or v < 0.3 or v > 10.7:
				continue
			var o := Feast.out_of(b, u, v)
			if o > 0.10 or not f.holds_stone(Vector2(u, v), 0.0):
				continue
			var s := h(i * 3.1 + 40.0, j * 1.7)
			var r := clampf(1.0 + o, 0.0, 1.1)
			var up := 0.0
			for q in KNOCKS:
				var x := (t - float(q[0]) - 0.055 * r - 0.018 * s) / (0.11 + 0.05 * float(q[1]))
				if x > 0.0 and x < 1.0:
					up = maxf(up, 4.0 * x * (1.0 - x) * lerpf(5.0, 27.0, float(q[1])) * (1.0 - 0.72 * r * r) * (0.65 + 0.7 * s))
			up += 13.0 * ajar * maxf(0.0, 1.0 - r * r) * (0.55 + 0.9 * h(s * 91.0, 2.0))
			if up < 1.2:
				continue
			_hop(c, uv(u, v), up, s)


## (how hard he knocks now, 0 to 1, and which knock it is)
static func _knock(t: float) -> Vector2:
	for i in range(KNOCKS.size() - 1, -1, -1):
		if t >= float(KNOCKS[i][0]):
			return Vector2(float(KNOCKS[i][1]) * maxf(0.0, 1.0 - (t - float(KNOCKS[i][0])) / 0.13), i)
	return Vector2(0.0, -1.0)


static func _sett(c: CanvasItem, p: Vector2, s: float, k: float, big: float) -> void:
	var beat := fposmod(float(G["t"]) * (2.6 + 1.6 * s) + s * 7.0, 1.0)
	var up := (26.0 * k * k + 5.0) * 4.0 * beat * (1.0 - beat) * (1.0 + 0.6 * h(s * 91.0, 2.0))
	var x := Vector2(18.4, 0.0) * big
	var y := Vector2(0.0, 9.2) * big
	c.draw_colored_polygon(PackedVector2Array([p - x, p - y, p + x, p + y]), Color("#181528"))
	var lean := Vector2(0, (s - 0.5) * 11.0 * k)
	var q := p - Vector2(0, up + 2.0)
	var tone := 0.86 + 0.24 * h(s * 57.0, 9.0)
	var top := PackedVector2Array([q - x * 0.95 - lean, q - y * 0.95, q + x * 0.95 + lean, q + y * 0.95])
	var th := Vector2(0, 9)
	c.draw_colored_polygon(PackedVector2Array([top[0], top[3], top[3] + th, top[0] + th]), Color("#33325a"))
	c.draw_colored_polygon(PackedVector2Array([top[3], top[2], top[2] + th, top[3] + th]), Color("#25233f"))
	c.draw_colored_polygon(top, SETT * Color(tone, tone, tone, 1.0))
	c.draw_line(top[0], top[1], Color("#8d8b97"), 1.0)


## ALL OF THE STONE BUT AN ISLAND BREAKS UP: every sett hops on its place, higher and higher, till its own time comes (eye_stone.gd `when`): then it drops, a hole with a broken wall where it was,
## the water closes over it. No light under it: he is far down.
static func _falls(c: CanvasItem, f, t: float) -> void:
	if Stone.there == null or f.isle.is_empty():
		return
	var k := Feast.goes_down(t)
	var at := Vector2(f.isle["u"], f.isle["v"])
	var r := Vector2(f.isle["ru"], f.isle["rv"])
	var strong := sm(0.0, 0.5, t)
	var all: Array = []
	for j in Stone.MANY:
		for i in Stone.MANY:
			var q: Array = Stone.one(i, j)
			if q[1]:
				all.append(q[0])
	all.sort_custom(func(a, b): return a.y < b.y)
	for p: Vector2 in all:
		var w := Stone.when(p, at, r)
		var s := h(p.x * 7.1, p.y * 3.3)
		var near := w - k
		if near > 0.55 and s > 0.35 * strong or w > 1.5 and s > 0.16 * strong:
			continue
		var x := fposmod(t * (3.4 + 2.2 * s) + s * 9.0, 1.0)
		if x > 0.62:
			continue
		var up := 4.0 * (x / 0.62) * (1.0 - x / 0.62) * strong * (lerpf(17.0, 4.0, sm(0.0, 0.5, near)) if w < 1.5 else 3.5)
		if up > 1.5:
			_hop(c, uv(p.x, p.y).round(), up, s)


## The setts that have just gone, dropping; and what stood on them goes too.
static func _goes_down(f) -> void:
	if f.isle.is_empty():
		return
	var at := Vector2(f.isle["u"], f.isle["v"])
	var r := Vector2(f.isle["ru"], f.isle["rv"])
	var went := PackedVector2Array()
	if f.mode == "fight" and f.mv.get("k", "") == "close":
		went = Stone.sinks(at, r, Feast.goes_down(float(f.mv["t"])))
	elif f.mode == "swallow":
		# (his jaws take its rim, more and more of it)
		went = Stone.sinks(at, r * GULP_LEAVES[_gulp_pic(f.ph_t)], 1.0)
	elif f.isle.has("up"):
		if float(f.isle["up"]) > 0.0:
			for p in Stone.returns(at, float(f.isle["up"])):
				if randf() < 0.22:
					ring(W(p.x, p.y), 14.0, 0.8)
					drops(W(p.x, p.y, SEA + 4.0), 3, 16.0, 170.0)
			_props(true)
		return
	for p in went:
		(G["down"] as Array).append([p, float(G["t"]), h(p.x * 7.1, p.y * 3.3)])
	if not went.is_empty():
		_props(false)


## (what is painted standing on the stone, the low posts at its near edge: gone with the sett it stood on; its obelisks stand beside it)
static func _props(back: bool) -> void:
	var P = G["place"]
	if P == null or not is_instance_valid(P):
		return
	for n in P._own:
		if not is_instance_valid(n) or n.region_rect.size.y > 130.0:
			continue
		var foot: Vector2 = Vector2(n.offset.x + n.region_rect.size.x * 0.5, 0.0) + n.position - (G["mid"] as Vector2)
		var p := Vector2(foot.x / 45.2548 + 8.5, foot.y / 22.6274 + 5.5)
		if p.x < 0.0 or p.x > 17.0 or p.y < 0.0 or p.y > 11.0:
			continue
		if back and Stone.sett(p):
			n.visible = true
		elif not back and not Stone.sett(p) and n.visible:
			n.visible = false
			for i in 10:
				_crumb(W(p.x, p.y, randf_range(4, 30)), Vector3(randf_range(-150, 150), randf_range(40, 260), randf_range(-90, 120)), 1.6 + 3.0 * randf())


## A sett on its way down: it drops, turns a little, the water takes it.
static func _dropping(c: CanvasItem) -> void:
	const LONG := 0.26
	for q in G["down"]:
		var x := (float(G["t"]) - float(q[1])) / LONG
		if x < 0.0 or x >= 1.0:
			continue
		var o := uv(q[0].x, q[0].y) + Vector2(8.0 * (q[2] - 0.5) * x, 21.0 * x * x)
		var a := Vector2(19.0, 0.0).rotated((q[2] - 0.5) * 1.3 * x)
		var b := Vector2(0.0, 9.5).rotated((q[2] - 0.5) * 0.9 * x)
		# (the nearer to the water the less of it is seen)
		var left := 1.0 - sm(0.62, 1.0, x)
		var top := PackedVector2Array([(o - a).round(), (o - b * left).round(), (o + a).round(), (o + b * left).round()])
		var th := Vector2(0, roundf(9.0 * left))
		if th.y >= 1.0:
			c.draw_colored_polygon(PackedVector2Array([top[0], top[3], top[3] + th, top[0] + th]), Color("#33325a"))
			c.draw_colored_polygon(PackedVector2Array([top[3], top[2], top[2] + th, top[3] + th]), Color("#25233f"))
		if left > 0.06:
			var tone: float = (0.78 + 0.26 * q[2]) * (1.0 - 0.45 * x)
			c.draw_colored_polygon(top, SETT * Color(tone, tone, tone, 1.0))
	for q in G["down"]:
		if float(G["t"]) - float(q[1]) >= LONG and randf() < 0.30:
			var p := W(q[0].x, q[0].y)
			if G["rings"].size() < 11:
				ring(p, 12.0 + 16.0 * randf(), 0.95)
			if G["drops"].size() < 300:
				drops(Vector3(p.x, SEA + 4.0, p.z), 3, 14.0, 210.0)
	G["down"] = (G["down"] as Array).filter(func(q): return float(G["t"]) - float(q[1]) < LONG)


## HE SWALLOWS THE HERO, and the last of the stone with him (tools/eye6/shots6.py `swallow`): his two halves burst up on both sides of it, the water pouring off them; his eye comes up behind it and
## looks down on him; they close over him, slow, slower; and all at once. When each picture begins, seconds; how much of the island is left in it; how far open he is.
const GULP_AT := [0.0, 0.26, 0.40, 0.62, 0.95, 1.30, 1.56, 1.76, 1.90, 1.98, 2.03, 2.10]
const GULP_LEAVES := [1.0, 1.0, 1.0, 1.0, 0.96, 0.84, 0.70, 0.60, 0.52, 0.46, 0.46, 0.46]
const GULP_OPEN := [64.0, 56.0, 48.0, 41.0, 35.0, 28.0, 22.0, 17.0, 12.0, 7.0, 5.0, 6.0]
static func _gulp_pic(t: float) -> int:
	var k := 0
	while k < 11 and t >= float(GULP_AT[k + 1]):
		k += 1
	return k


## (the hero within: not to be seen from without, nor in the black)
## (no evening goes into him: nobody throws the swamp's long shadow in there; the hero stands in a small dark of his own, `_belly_low`)
static func _no_evening(yes: bool) -> void:
	var cast = G["place"].get("_cast") if G.get("place") != null and is_instance_valid(G["place"]) else null
	if cast is CanvasItem and cast.visible == yes:
		cast.visible = not yes


static func _unseen(yes: bool) -> void:
	var hero = G["boss"].mgr.hero if G.has("boss") and is_instance_valid(G["boss"]) else null
	if hero == null or yes == bool(G.get("unseen_", false)):
		return
	G["unseen_"] = yes
	hero.visible = not yes


static func _swallows(f, dt: float) -> void:
	var t: float = f.ph_t
	var k := _gulp_pic(t)
	var at := W(f.isle["u"], f.isle["v"])
	var lift := -330.0 * pow(1.0 - minf(1.0, t / 0.30), 1.6) + 10.0 * sm(0.30, 0.42, t) * (1.0 - sm(0.45, 0.8, t))
	var hard := sm(0.8, 1.7, t)
	var o := at + Vector3((1.4 + 2.2 * hard) * sin(t * 77.0), lift + 3.0 * sin(t * 3.0), 0.0)
	put("him", "swallow", k, o, at.z - 150.0)
	put("over", "swallow", k, o, at.z + 190.0, true)
	var open_: float = GULP_OPEN[k]
	# (the water that came up on them pours off, inside and out)
	for n in 5 if t < 0.8 else 2:
		var s_ := 1.0 if randf() < 0.5 else -1.0
		if G["drips"].size() < 90:
			G["drips"].append({"p": Vector3(at.x + s_ * randf_range(130.0, 270.0) * (0.5 + open_ / 90.0), o.y + randf_range(30.0, 170.0), at.z + randf_range(-60.0, 70.0)), "l": randf_range(14.0, 46.0), "t": 0.0, "v": 0.0})
	f.isle["stir"] = float(f.isle.get("stir", 0.0)) - dt
	if f.isle["stir"] <= 0.0:
		f.isle["stir"] = 0.10 if t < 0.6 else 0.26
		for s_ in [-1.0, 1.0]:
			ring(Vector3(at.x + s_ * 200.0, 0.0, at.z - 20.0), 120.0 + 60.0 * randf(), 1.1 if t < 0.6 else 0.7)
	if t < 0.34:
		for n in 9:
			var s_ := 1.0 if randf() < 0.5 else -1.0
			if G["drops"].size() < 340:
				G["drops"].append({"p": Vector3(at.x + s_ * randf_range(150, 330), SEA + 4.0, at.z + randf_range(-140, 90)), "v": Vector3(s_ * randf_range(-60, 260), randf_range(220, 640), randf_range(-90, 160)), "r": 1.0 + 3.4 * pow(randf(), 2.0), "t": 0.0, "c": 0})
	# --- his eye: up out of the water behind the island with them, and down at him ---
	if t > 0.10 and t < 1.93:
		var up_ := sm(0.10, 0.80, t)
		var past := sin(clampf((t - 0.60) / 0.45, 0.0, 1.0) * PI)
		var e := at + Vector3(4.0 + 9.0 * sin(t * 2.4) - 26.0 * sin(up_ * PI), lerpf(-70.0, 190.0, up_) + 15.0 * past - 26.0 * sm(1.3, 1.95, t), -146.0 + 16.0 * sm(1.0, 1.8, t))
		var hero := W(G["hero"].x, G["hero"].y, 34.0)
		G["eye"] = e
		_neck(e, sm(0.0, 1.0, up_), 26.0, t)
		if e.y > SEA - 34.0:
			_great(e, e + Vector3(clampf(hero.x - e.x, -60.0, 60.0), -52.0, 90.0), "shut" if t < 0.66 else ("half" if t < 0.76 else ("" if t < 1.5 else "narrow")), "great", e.z + 60.0, 1.0, (e.y - SEA) * C30 * DOT if e.y < 60.0 else INF)
		G["lamp"].w *= sm(0.66, 0.9, t)
	# (his teeth take the island's rim)
	if k >= 8:
		# (they are shut: nothing of what is in there is seen through them, nor he)
		G["crumbs"] = []
		G["fly"] = []
	_unseen(k >= 9)
	if k >= 5 and k < 8 and k != int(f.isle.get("took", 4)):
		f.isle["took"] = k
		G["tip_v"] = float(G["tip_v"]) + 60.0
		for n in 60:
			var a := randf() * TAU
			var e: float = GULP_LEAVES[k]
			_crumb(at + Vector3(cos(a) * float(f.isle["ru"]) * e * UNIT, 4.0, sin(a) * float(f.isle["rv"]) * e * UNIT), Vector3(cos(a) * randf_range(-160, 120), randf_range(90.0, 420.0), sin(a) * randf_range(-120, 120)), 1.6 + 5.5 * pow(randf(), 2.3))
			if n % 10 == 0:
				_block(at + Vector3(cos(a) * float(f.isle["ru"]) * e * UNIT, 8.0, sin(a) * float(f.isle["rv"]) * e * UNIT), Vector3(cos(a) * randf_range(-120, 120), randf_range(120, 380), randf_range(-60, 120)))


## THE WATER HE THROWS UP AS HE FALLS BACK runs out over what is left of the stone (eye_run.gdshader): as far and as fast as it strikes (eye_feast.gd `_surge`); then it lies, tears open and
## is gone, and the paving is wet for a while.
static func _runs_out(c: CanvasItem) -> void:
	if G.is_empty():
		return
	c.position = G["mid"] + Vector2(0, G["tip"])
	var L: Array = G.get("runs", [])
	if L.is_empty():
		return
	const A := 120
	const B := 9
	for q in L:
		q["t"] += float(G["dt"])
		var t: float = q["t"]
		var o: Vector2 = q["at"]
		var most: float = Feast.BITE["run"]
		var r := 2.6 + float(Feast.BITE["fast"]) * t
		if r > most:
			r = most + 0.9 * (1.0 - exp(-(r - most) / 2.6))
		var wide := lerpf(1.5, 3.7, sm(0.0, 0.7, t))
		var high := 30.0 * sm(0.0, 0.05, t) * (1.0 - sm(0.34, 0.95, t))
		var m: ShaderMaterial = c.material
		for u in [["t", t], ["seed", q["seed"]], ["far", r], ["wide", wide], ["bites", G.get("cuts")], ["bitten", int(G.get("cut_n", 0))], ["isle", G.get("cut_isle", Vector4.ZERO)]]:
			if u[1] != null:
				m.set_shader_parameter(u[0], u[1])
		for lay_ in 2:
			if lay_ == 1 and t > 1.25:
				continue
			var at := PackedVector2Array()
			var of := PackedColorArray()
			var uvs := PackedVector2Array()
			var ix := PackedInt32Array()
			for i in A + 1:
				# (from the back round to us; and where it comes at us its end first, that its front stands before it)
				var a := i / float(A) * TAU - PI * 0.5
				# (it does not come as a hoop: here it is ahead, there it hangs back)
				var ahead := 1.0 + 0.10 * (sin(a * 3.0 + float(q["seed"])) * 0.5 + sin(a * 7.0 - float(q["seed"]) * 2.0) * 0.35) + 0.016 * sin(a * 19.0 + float(q["seed"]) * 3.0) + 0.012 * sin(a * 31.0 - float(q["seed"]))
				var d := Vector2(cos(a), sin(a))
				for k in B + 1:
					var e := pow(k / float(B), 1.4)
					var rr := (r * ahead - e * wide) if lay_ == 1 else lerpf(minf(r, most + 0.4) * ahead, 1.6, e)
					var p := o + d * rr
					var y := high * (sm(0.0, 0.09, e) * (1.0 - 0.72 * sm(0.09, 0.42, e)) * (1.0 - sm(0.6, 1.0, e))) if lay_ == 1 else 0.0
					at.append(on(W(p.x, p.y, y)))
					of.append(Color(p.x / 17.0, p.y / 11.0, maxf(0.0, d.y), float(lay_)))
					uvs.append(Vector2(e, i / float(A)))
				if i > 0:
					for k_ in B:
						var z := at.size() - 1 - (k_ if d.y > 0.0 else B - 1 - k_)
						ix.append_array([z, z - 1, z - B - 1, z - 1, z - B - 2, z - B - 1])
			RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), ix, at, of, uvs)
		if t < 0.62:
			# (spray off its front)
			for i in 5:
				var a := randf() * TAU
				var d := Vector2(cos(a), sin(a))
				var p := o + d * r
				if p.x > 0.2 and p.x < 16.8 and p.y > 0.2 and p.y < 10.8 and G["f"].holds_stone(p, 0.1) and G["drops"].size() < 300:
					G["drops"].append({"p": W(p.x, p.y, 14.0), "v": Vector3(d.x * randf_range(180, 430), randf_range(60, 240), d.y * randf_range(180, 430)), "r": 1.0 + 2.2 * pow(randf(), 2.0), "t": 0.0, "c": 0})
	G["runs"] = L.filter(func(q): return float(q["t"]) < 3.8)


static func _air(c: CanvasItem) -> void:
	if G.is_empty():
		return
	c.position = G["mid"] + Vector2(0, G["tip"])
	for q in G["fly"]:
		if q.has("plank"):
			# (a plank turning over as it flies: its three pictures, one after the other)
			_pic_on(c, "drift", [4, 5, 6, 5, 4, 6][int((float(q["t"]) if int(q["b"]) < 1 else 0.3) * 15.0 + float(q["s"]) * 6.0) % 6], on(q["p"]))
			continue
		if q.has("slab"):
			# (a piece of the paving, its setts still together, turning over)
			_turned(c, "piece", int(q["slab"]), on(q["p"]), float(q["z"]), float(q["s"]) * TAU + float(q["spin"]) * (float(q["t"]) if int(q["b"]) < 1 else float(q.get("fell", 0.4))))
			continue
		var k: int = q["k"]
		var n: int = (int(q["t"] * 14.0 + q["s"] * 8.0) % 8) if k == 0 else [0, 8, 12, 16, 20][k] + int(q["s"] * 3.99)
		if q.has("z"):
			_turned(c, "fly", n, on(q["p"]), float(q["z"]), 0.0)
			continue
		_pic_on(c, "fly", n, on(q["p"]))
	# (crumbs of the paving: light above, dark below; those that lie go out one after another)
	for q in G.get("crumbs", []):
		var p1 := on(q["p"]).round()
		var r1 := roundf(q["r"])
		var fade_ := 1.0 - sm(1.0 + q["c"], 1.5 + q["c"], q["t"])
		var tone_: float = 0.72 + 0.5 * q["c"]
		if q.has("w"):
			# (of wood: long and thin, some of it the wagon's red)
			var wood_: Color = Color("#a8432f") if q["w"] > 0.86 else (Color("#8f7663") if q["w"] > 0.40 else Color("#6b5348"))
			var aw: float = q["c"] * TAU + (q["t"] if q["b"] < 1 else 0.25) * 11.0 * (1.0 if q["c"] > 0.5 else -1.0)
			var xw: Vector2 = Vector2(cos(aw), sin(aw) * 0.7) * (r1 * 2.3 + 1.0)
			var yw: Vector2 = Vector2(-sin(aw), cos(aw) * 0.7) * maxf(1.0, r1 * 0.42)
			c.draw_colored_polygon(PackedVector2Array([p1 - xw + yw * 0.4, p1 - xw * 0.7 - yw, p1 + xw - yw * 0.5, p1 + xw * 0.8 + yw]), Color(0.17, 0.10, 0.15, fade_))
			c.draw_line(p1 - xw * 0.85 - yw * 0.3, p1 + xw * 0.85 - yw * 0.3, Color(wood_ * Color(tone_, tone_, tone_, 1.0), fade_), maxf(1.0, r1 * 0.55))
			continue
		if r1 < 3.0:
			c.draw_rect(Rect2(p1 - Vector2(r1, r1), Vector2(r1 * 2.0, r1 * 2.0 - 1.0)), Color(0.17, 0.16, 0.27, fade_))
			c.draw_rect(Rect2(p1 - Vector2(r1, r1), Vector2(maxf(1.0, r1 * 2.0 - 1.0), r1)), Color(SETT * Color(tone_, tone_, tone_, 1.0), fade_))
			continue
		# (a splinter of a sett, turning as it flies: its face light, its side dark)
		var a1: float = q["c"] * TAU + (q["t"] if q["b"] < 1 else 0.3) * 9.0 * (1.0 if q["c"] > 0.5 else -1.0)
		var x1: Vector2 = Vector2(cos(a1), sin(a1) * 0.55) * r1 * 1.25
		var y1: Vector2 = Vector2(-sin(a1), cos(a1) * 0.55) * r1 * (0.55 + 0.4 * float(q["c"]))
		var th1 := Vector2(0, maxf(2.0, roundf(r1 * 0.55)))
		c.draw_colored_polygon(PackedVector2Array([p1 - x1 + th1, p1 - y1 * 0.8 + th1, p1 + x1 * 0.9 + th1, p1 + y1 + th1]), Color(0.16, 0.15, 0.26, fade_))
		c.draw_colored_polygon(PackedVector2Array([p1 - x1, p1 - y1 * 0.8, p1 + x1 * 0.9, p1 + y1]), Color(SETT * Color(tone_, tone_, tone_, 1.0), fade_))
	# (drops of water, of three sizes; a dark one under each light one)
	for q in G["drops"]:
		var p_ := on(q["p"]).round()
		var r_: float = q["r"]
		var C_: Array = [Color("#c9d6c0"), Color("#5e8a7c"), Color("#22384e")] if q["c"] == 0 else ([Color("#d9a34d"), Color("#76401a"), Color("#2f1312")] if q["c"] == 1 else [Color("#ffd5ec"), Color("#ff4fb0"), Color("#7a125e")])
		var n_ := 1.0 if r_ < 1.6 else (2.0 if r_ < 2.4 else 3.0)
		if q.has("v") and (q["v"] as Vector3).length() > 260.0:
			# (one that flies fast is drawn out behind it)
			var tail_ := on(q["p"] - (q["v"] as Vector3) * 0.024)
			c.draw_line(tail_.lerp(p_, 0.4), p_, C_[1], n_ + 1.0)
			c.draw_line(tail_, p_, C_[2], 1.0)
		if n_ < 2.0:
			c.draw_rect(Rect2(p_, Vector2(1.0, 2.0)), C_[0])
			c.draw_rect(Rect2(p_ + Vector2(1.0, 1.0), Vector2(1.0, 1.0)), C_[1])
			continue
		c.draw_rect(Rect2(p_ - Vector2(n_, n_ - 1.0), Vector2(2.0 * n_, 2.0 * n_ - 2.0)), C_[1])
		c.draw_rect(Rect2(p_ - Vector2(n_ - 1.0, n_), Vector2(2.0 * n_ - 2.0, 2.0 * n_)), C_[1])
		c.draw_rect(Rect2(p_ + Vector2(1.0 - n_, n_ - 1.0), Vector2(2.0 * n_ - 2.0, 1.0)), C_[2])
		c.draw_rect(Rect2(p_ - Vector2(n_ - 1.0, n_ - 1.0), Vector2(n_ - 1.0, n_ - 1.0)), C_[0])
	# (his light drawn in to his eye: short strokes that quicken toward it)
	for q in G["motes"]:
		q["t"] += float(G.get("dt", 0.016))
		var x_: float = clampf(q["t"] / q["l"], 0.0, 1.0)
		var e_: Vector3 = G["eye"] + Vector3(0, -6, 40)
		var p0 := on(e_ + (q["v"] as Vector3) * (1.0 - x_ * x_))
		var p1_ := on(e_ + (q["v"] as Vector3) * (1.0 - pow(maxf(0.0, x_ - 0.16), 2.0)))
		c.draw_line(p1_.round(), p0.round(), Color("#ff4fb0") if x_ < 0.55 else Color("#ff9ad3"), q["r"])
		if q["r"] > 1.8:
			c.draw_rect(Rect2(p0.round() - Vector2(1, 1), Vector2(2, 2)), Color("#ffe9f6"))
	G["motes"] = G["motes"].filter(func(q): return q["t"] < q["l"])
	# (smoke off what it burnt: thin torn lengths, one over another, drifting up)
	for q in G["wisps"]:
		q["t"] += float(G.get("dt", 0.016))
		if q.has("in"):
			_strand(c, q)
			continue
		var x_: float = q["t"] / q["l"]
		var o_ := on(q["p"])
		for i in 7:
			var y_ := 8.0 + 74.0 * x_ - i * 7.0
			if y_ < 0.0 or h(float(q["s"]) * 40.0 + i, floorf(float(q["t"]) * 9.0) * 0.1) < 0.30 + 0.5 * x_:
				continue
			var w_ := (3.0 + 8.0 * x_) * (0.5 + h(float(q["s"]) * 9.0, float(i)))
			var x0 := 9.0 * sin(y_ * 0.07 + float(q["s"]) * 9.0) * x_ + 12.0 * x_
			c.draw_rect(Rect2((o_ + Vector2(x0 - w_, -y_)).round(), Vector2(roundf(w_ * 2.0), 2.0)), Color("#6b5f86") if i % 2 == 0 else Color("#4d4568"))
	G["wisps"] = G["wisps"].filter(func(q): return q["t"] < q["l"])
	# (torn leaves of moss fall from him, and turn as they fall)
	for d in G["drips"]:
		d["t"] += 0.016
		if not d.has("k"):
			d["k"] = 1 if randf() < 0.3 else 0
			d["s"] = randf() * TAU
			if d["k"] == 0:
				# (a drop, no thread)
				G["drops"].append({"p": d["p"], "v": Vector3(0, -20.0, 0), "r": 1.0 + 1.6 * pow(randf(), 2.0), "t": 0.0, "c": 0})
				d["t"] = 9.0
		var p := on(d["p"]).round()
		d["v"] += 9.0 * maxf(0.0, 1.0 - float(d["v"]) / 34.0)
		d["p"].y -= float(d["v"]) * 0.016 * 3.0
		if d["k"] == 1:
			var a: float = float(d["s"]) + float(d["t"]) * 7.0
			var x := Vector2(cos(a), sin(a) * 0.6)
			var y := Vector2(-sin(a), cos(a)) * (0.35 + 0.65 * absf(cos(a * 0.7 + 1.0)))
			p += Vector2(3.0 * sin(a * 0.6), 0.0)
			c.draw_colored_polygon(PackedVector2Array([p - x * 5.0, p - x * 1.5 + y * 2.6, p + x * 2.0 + y * 1.6, p + x * 5.0 + y * 0.6, p + x * 2.2 - y * 2.0, p - x * 1.0 - y * 1.2]), Color("#3d5232"))
			c.draw_line(p - x * 4.0, p + x * 3.5, Color("#6f8048"), 1.0)
	G["drips"] = G["drips"].filter(func(d): return d["p"].y > SEA and d["t"] < 1.6)


# --- told by the fight ---

static func told(_m, _S: Vector2, f, e: Dictionary) -> void:
	if G.is_empty():
		return
	var M: Dictionary = f.mv
	match str(e["t"]):
		"drinks":
			heave(W(8.5, FRONT_V), "up", 1.0, -0.8)
		"armStirs":
			G["boils"] = {"at": _foot_of({"root": Vector2(e["u"], e["v"]), "way": e["way"]}), "t": 0.0, "n": 0}
		"armUp2":
			var foot_ := _foot_of(M)
			heave(foot_, "up", 0.42)
			splash(foot_, false, 0.06)
			drops(foot_ + Vector3(0, 10, 0), 16, 40.0, 300.0)
		"armHit":
			G["tip_v"] = float(G["tip_v"]) + 190.0
			var had := {}
			for k in ["drops", "fly", "crumbs"]:
				had[k] = G.get(k, []).size()
			var way_ := Vector2.from_angle(float(M["way"]))
			var side_ := way_.orthogonal()
			var line := PackedVector2Array()
			for i in 12:
				var k_ := 0.14 + 0.86 * i / 11.0
				var p: Vector2 = (M["root"] as Vector2) + way_ * float(Feast.ARM["long"]) * k_ - side_ * Feast.bend(M, k_)
				if p.x > 0.0 and p.x < 17.0 and p.y > 0.0 and p.y < 11.0:
					line.append(p)
					# (chips fly out from under it on the side to us, and up from behind it)
					for s_ in [-1.0, 1.0]:
						var out_: Vector2 = side_ * s_ * (girth(k_) / UNIT + 0.15)
						if p.x + out_.x < 0.3 or p.x + out_.x > 16.7 or p.y + out_.y < 0.3 or p.y + out_.y > 10.7:
							continue
						var from := W(p.x + out_.x, p.y + out_.y, 6.0 if out_.y > 0.0 else girth(k_) * 1.7)
						for n_ in 7:
							_crumb(from + Vector3(randf_range(-26, 26), randf_range(-3, 10), randf_range(-26, 26)), Vector3(side_.x * s_ * randf_range(40.0, 340.0) + randf_range(-90, 90), randf_range(110.0, 470.0), side_.y * s_ * randf_range(40.0, 340.0)), 2.0 + 7.5 * pow(randf(), 2.6))
						if randf() < 0.36 and G["fly"].size() < 90:
							G["fly"].append({"p": from + Vector3(randf_range(-30, 30), 0, randf_range(-20, 20)), "v": Vector3(side_.x * s_ * randf_range(60.0, 380.0) + randf_range(-90, 90), randf_range(150.0, 420.0), side_.y * s_ * randf_range(60.0, 380.0)), "k": [0, 0, 1][randi() % 3], "t": 0.0, "s": randf(), "b": 0})
				elif i > 6:
					# (its end over the far edge strikes the water there)
					if not M.has("wets"):
						M["wets"] = true
						splash(W(p.x, p.y), false)
			if line.size() > 1:
				G["shock"] = {"t": 0.0, "line": line}
			# (and where it falls across the water before the stone's edge, that is thrown up in a wall)
			var from_ := _foot_of(M)
			var to_ := from_ + Vector3(way_.x, 0, way_.y) * float(arm_foot(M)[2])
			splash(from_, false)
			# (and out from under all of it, low and wide)
			for i in 96:
				var k_ := randf_range(0.16, 1.0)
				var p_: Vector2 = (M["root"] as Vector2) + way_ * float(Feast.ARM["long"]) * k_ - side_ * Feast.bend(M, k_)
				var s_ := -1.0 if i % 3 == 0 else 1.0
				if side_.y * s_ < 0.0:
					s_ = -s_ if randf() < 0.6 else s_
				if G["drops"].size() < 200 and p_.x > 0.0 and p_.x < 17.0 and p_.y > 0.0 and p_.y < 11.0:
					G["drops"].append({"p": W(p_.x, p_.y, 5.0) + Vector3(side_.x, 0, side_.y) * s_ * girth(k_), "v": Vector3(side_.x * s_ * randf_range(140.0, 560.0), randf_range(40.0, 230.0), side_.y * s_ * randf_range(140.0, 560.0)), "r": 1.0 + 2.6 * pow(randf(), 2.0), "t": 0.0, "c": 0})
			for i in 34:
				var at_ := from_.lerp(to_, randf_range(0.1, 0.95))
				var s_ := -1.0 if i % 2 == 0 else 1.0
				if G["drops"].size() < 240:
					G["drops"].append({"p": at_ + Vector3(side_.x, 0, side_.y) * s_ * 46.0 + Vector3(0, SEA, 0), "v": Vector3(side_.x * s_ * randf_range(30.0, 150.0), randf_range(150.0, 430.0), side_.y * s_ * randf_range(30.0, 150.0)), "r": 1.0 + 2.8 * pow(randf(), 2.0), "t": 0.0, "c": 0})
			# (the game holds its breath on this picture: all of it is already under way in it)
			for k in had:
				for q in (G.get(k, []) as Array).slice(int(had[k])):
					q["p"] += (q["v"] as Vector3) * 0.05
		"bites":
			G["tip_v"] = float(G["tip_v"]) - 230.0
			if not M.get("k", "") in ["bite", "jam"]:
				splash(W(e["u"], e["v"]))
				burst(W(e["u"], e["v"], 20.0), 20, 430.0, [0, 0, 0, 1], 1.1)
		"falls":
			# (he falls back: the swamp closes over him, is thrown up, and runs out over the stone)
			G["tip_v"] = float(G["tip_v"]) + 200.0
			var o_ := W(e["u"], e["v"])
			splash(o_)
			G["runs"] = (G.get("runs", []) as Array).slice(-1) + [{"at": Vector2(e["u"], e["v"]), "t": 0.0, "seed": randf() * 20.0}]
			for i in 90:
				var a_ := randf() * TAU
				if G["drops"].size() < 330:
					G["drops"].append({"p": o_ + Vector3(cos(a_) * randf_range(20, 100), SEA + 4.0, sin(a_) * randf_range(20, 90)), "v": Vector3(cos(a_) * randf_range(40, 330), randf_range(190, 640), sin(a_) * randf_range(30, 260)), "r": 1.0 + 3.2 * pow(randf(), 2.0), "t": 0.0, "c": 0})
		"wreck":
			# IT CRASHES DOWN: the paving leaps round it, its wood flies, and the swamp that came with it
			G["tip_v"] = float(G["tip_v"]) + 170.0
			var o_ := W(e["u"], e["v"], 10.0)
			var half_: float = {"wagon": 1.2, "ram": 1.7, "mast": 2.2}.get(e["k"], 1.2)
			G["shock"] = {"t": 0.0, "line": PackedVector2Array([Vector2(e["u"] - half_, e["v"] - 0.1), Vector2(e["u"] + half_, e["v"] + 0.1)])}
			var had_ := {}
			for k_ in ["drops", "fly", "crumbs"]:
				had_[k_] = G.get(k_, []).size()
			for i in 64:
				var a_ := randf() * TAU
				var go_ := Vector3(cos(a_), 0.0, sin(a_) * 0.8)
				_wood(o_ + go_ * Vector3(half_ * UNIT, 0.0, 26.0) * randf() + Vector3(0, randf_range(0, 40), 0), go_ * randf_range(90.0, 520.0) + Vector3(0, randf_range(120.0, 520.0), 0), 1.6 + 8.0 * pow(randf(), 2.5))
			for i in 34:
				var a_ := randf() * TAU
				_crumb(o_ + Vector3(cos(a_) * half_ * UNIT, 0.0, sin(a_) * 30.0), Vector3(cos(a_) * randf_range(60, 380), randf_range(110, 440), sin(a_) * randf_range(60, 340)), 1.8 + 6.0 * pow(randf(), 2.6))
			for i in 70:
				var a_ := randf() * TAU
				if G["drops"].size() < 240:
					G["drops"].append({"p": o_ + Vector3(cos(a_) * half_ * UNIT, 0.0, sin(a_) * 30.0), "v": Vector3(cos(a_) * randf_range(120, 560), randf_range(50, 330), sin(a_) * randf_range(90, 460)), "r": 1.0 + 3.0 * pow(randf(), 2.0), "t": 0.0, "c": 0})
			for i in 11:
				var a_ := (i + randf()) / 11.0 * TAU
				_plank(o_ + Vector3(cos(a_) * half_ * UNIT * 0.7, randf_range(8, 40), sin(a_) * 20.0), Vector3(cos(a_) * randf_range(140, 460), randf_range(190, 520), sin(a_) * randf_range(110, 360)))
			for k_ in had_:
				for q in (G.get(k_, []) as Array).slice(int(had_[k_])):
					q["p"] += (q["v"] as Vector3) * 0.05
		"spits":
			# OUT IT GOES, and half the swamp with it; and where his lips strike the water it is thrown up to both sides
			var from_: Vector3 = M.get("mouth", W(M["u"], FRONT_V + 1.0, 120.0))
			f.wrecks[-1]["mouth"] = from_
			var way3 := (W(f.wrecks[-1]["at"].x, f.wrecks[-1]["at"].y) - from_).normalized()
			G["tip_v"] = float(G["tip_v"]) - 90.0
			for i in 96:
				var q_ := pow(randf(), 0.7)
				if G["drops"].size() < 230:
					G["drops"].append({"p": from_ + Vector3(randf_range(-70, 70), randf_range(-60, 40), randf_range(-40, 30)), "v": way3 * randf_range(180.0, 760.0) * q_ + Vector3(randf_range(-190, 190), randf_range(160, 760) * q_, randf_range(-90, 120)), "r": 1.0 + 2.6 * pow(randf(), 2.0), "t": 0.0, "c": 0})
			# (the swamp he had in him, after it and round it)
			G["gush"] = [{"t": 0.0, "from": Vector3(from_.x, from_.y - 26.0, float(M["here"].z) + 40.0), "to": W(f.wrecks[-1]["at"].x, f.wrecks[-1]["at"].y), "how": "out", "seed": randf() * 50.0}]
			for i in 26:
				_wood(from_ + Vector3(randf_range(-60, 60), randf_range(-40, 40), 0), way3 * randf_range(140.0, 620.0) + Vector3(randf_range(-190, 190), randf_range(120, 520), 0), 1.6 + 6.0 * pow(randf(), 2.4))
			var h_: Vector3 = M.get("here", from_)
			for s_: float in [-1.0, 1.0]:
				for i in 3:
					ring(Vector3(h_.x + s_ * 190.0, 0.0, h_.z + 30.0), [120.0, 150.0, 96.0][i], 1.15 - 0.15 * i, 0.09 * i)
				for i in 60:
					if G["drops"].size() < 340:
						G["drops"].append({"p": Vector3(h_.x + s_ * randf_range(90, 300), 0.0, h_.z + randf_range(20, 80)), "v": Vector3(s_ * randf_range(10, 190), randf_range(150, 430), randf_range(-40, 90)), "r": 1.0 + 3.4 * pow(randf(), 2.0), "t": 0.0, "c": 0})
		"rises2":
			heave(Vector3(x_of(M), 0.0, BEHIND) if M["k"] == "spit" else W(M["u"], FRONT_V) if M.has("u") else rake_at(f.side), "up", 1.0, -0.8)
		"eyeStrikes":
			# INTO THE STONE: the paving round it is thrown up and stands, slabs and setts fly, the blow runs out through the rest
			G["tip_v"] = float(G["tip_v"]) + 230.0
			var had_ := _had()
			var line := PackedVector2Array()
			for i in 9:
				line.append(Vector2(e["u"], e["v"]) + Vector2.from_angle(i / 8.0 * TAU) * 1.5)
			G["shock"] = {"t": 0.0, "line": line}
			_dug(f, Vector2(e["u"], e["v"]))
			_stones(W(e["u"], e["v"], 8.0), 1.0)
			_on_their_way(had_)
		"rakeSlams":
			# BOTH ALONG IT, one after the other: the paving leaps the whole length of it
			G["tip_v"] = float(G["tip_v"]) + 170.0
			var had_ := _had()
			var v_ := 1.2 if int(e["i"]) == 0 else 9.6
			G["shock"] = {"t": 0.0, "line": PackedVector2Array([Vector2(2.0, v_), Vector2(8.5, v_), Vector2(15.4, v_)])}
			for i in 150:
				var u_ := randf_range(1.0, 16.4)
				var s_ := 1.0 if randf() < 0.7 else -1.0
				if f.holds_stone(Vector2(u_, v_), 0.0):
					_crumb(W(u_, v_, 6.0) + Vector3(0, 0, s_ * randf_range(26, 46)), Vector3(randf_range(-120, 120), randf_range(110.0, 480.0), s_ * randf_range(40.0, 320.0)), 1.6 + 6.0 * pow(randf(), 2.4))
					if i % 9 == 0:
						_block(W(u_, v_, 8.0) + Vector3(0, 0, s_ * 40.0), Vector3(randf_range(-110, 110), randf_range(160.0, 480.0), s_ * randf_range(60.0, 300.0)))
			_on_their_way(had_)
		"laserLoads":
			G["dent"] = {}
		"laserBurns":
			G["tip_v"] = float(G["tip_v"]) + 150.0
		"eyeFalls":
			G["tip_v"] = float(G["tip_v"]) + 60.0
			if f.mode == "belly":
				G["dent"] = {}
				_gore(_spent_in(f.belly), 0.3, "flesh")
				return
			for i in 26:
				var a_ := randf() * TAU
				_crumb(W(e["u"], e["v"], 4.0) + Vector3(cos(a_) * 56.0, 2.0, sin(a_) * 40.0), Vector3(cos(a_) * randf_range(60, 260), randf_range(60.0, 240.0), sin(a_) * randf_range(50, 200)), 1.6 + 3.5 * pow(randf(), 2.3))
		"crushed":
			for m_ in f.belly.men:
				if m_.id == int(e["id"]):
					_gore(Vector3(m_.p.x, B.ground(m_.p) + 14.0, m_.p.y), 0.22, "man")
					if e.get("by", "") == "laser":
						# (he is burnt where he stands)
						for i in 5:
							_smoke(Vector3(m_.p.x, B.ground(m_.p) + 4.0 + 7.0 * i, m_.p.y) * (UNIT / B.TILE) + Vector3(randf_range(-16, 16), 0, 12.0))
						for i in 26:
							G["drops"].append({"p": Vector3(m_.p.x, B.ground(m_.p) + randf_range(4.0, 34.0), m_.p.y) * (UNIT / B.TILE), "v": Vector3(randf_range(-190, 190), randf_range(40.0, 380.0), randf_range(-90, 120)), "r": 1.0 + 2.0 * randf() * randf(), "t": 0.0, "c": 2})
		"eyeHit":
			# INTO HIS OWN FLESH: it is pressed in under it and heaves up round it, a fold runs out from there through all of his floor, shreds and slime fly
			var on_ := _lies_in(f.belly)
			var in_: String = "wood" if f.belly.timber else ("stone" if _on_slab(f.belly.spot) else "flesh")
			G["tip_v"] = float(G["tip_v"]) + 230.0
			G["dent"] = {"at": f.belly.spot, "t": 0.0, "in": in_}
			_gore(on_, 1.0, in_)
			if in_ != "flesh":
				_gore(on_, 0.35, "flesh")
		"cracks":
			if M.get("k", "") != "jam":
				burst(W(f.light.x, f.light.y, 170.0), 12, 220.0, [2])
		"sinks":
			G["tip_v"] = float(G["tip_v"]) + 260.0
			if Stone.there != null:
				# (setts go down one by one: each has its own ring, and no more)
				return
			for i in 4:
				splash(W(1.5 + 4.6 * i + randf(), [0.6, 9.4, 1.4, 8.8][i]))
			for i in 9:
				var u := randf_range(0.5, 16.5)
				splash(W(u, randf_range(0.5, 10.5)), false)
				burst(W(u, randf_range(0.5, 10.5), 6.0), 3, 260.0, [0])


## It is black: he is within; what of the fight is told to his stomach.
## (three places for the stone he bit off, the first for the island he took last, where the hero comes to; three for what he spat and ate again)
const LIES := [Vector2(-52, 70), Vector2(-186, -44), Vector2(176, -58), Vector2(196, 88)]
const STANDS_ := [Vector2(52, -34), Vector2(-206, 72), Vector2(70, 148)]
static func gulp(f) -> void:
	Giant.ask()
	Giant._begin(f)
	var pieces: Array = []
	var n := clampi(f.bites.size(), 2, 3)
	for i in n + 1:
		pieces.append([LIES[i], 55.0 if i == 0 else 51.0, 29.0])
	var kinds: Array = []
	for k in f.fed:
		if k != "stone" and not kinds.has(k) and kinds.size() < 3:
			kinds.append(k)
	if not kinds.has("wagon"):
		kinds.push_front("wagon")
	kinds.sort_custom(func(a, _b): return a == "wagon")
	kinds = kinds.slice(0, 3)
	var hides: Array = []
	var timber: Array = []
	for i in kinds.size():
		hides.append([STANDS_[i], 36.0 if kinds[i] == "wagon" else 46.0, 44.0 if kinds[i] == "wagon" else 34.0])
		timber.append([STANDS_[i], 52.0])
	while hides.size() < 3:
		hides.append([Vector2(0, -9000), 1.0, 1.0])
	B.laid(DIR + str(man["belly"]["file"]), man["belly"]["land"], pieces, hides, timber, STANDS_[0])
	G["fed"] = {"pieces": pieces, "kinds": kinds}
	Inside._data = null
	Inside._land = null
	var few := pieces.size() < 4
	# (nothing of the hall's air and water comes in with the hero)
	for k in ["drops", "rings", "fly", "crumbs", "drips", "motes", "wisps", "gobs"]:
		G[k] = []
	G["dent"] = {}
	G["chars"] = []
	G.erase("scars")
	G.erase("scars_")
	G.erase("bray")
	Inside.own = {"man": man["belly"], "dir": DIR, "data": "data3" if few else "data", "room": func(): return pic("room", 1 if few else 0), "tell": _tells, "eye": _eye_in}


static func _out_of_him() -> void:
	Inside.close()
	Inside.own = {}
	Inside._data = null
	Inside._land = null
	B.as_it_was()


## His stomach: the pieces of the stone, the wrecks, his eye on its tongue, by this painter; the rest as it was built (eye_belly_draw.gd).
static func _stomach(f, _dt: float) -> void:
	_smokes(float(G["dt"]))
	if f.belly == null or not G.has("fed"):
		return
	var t: float = G["t"]
	var lv: float = f.belly.level
	var K := UNIT / B.TILE
	for i in G["fed"]["kinds"].size():
		var at: Vector2 = STANDS_[i]
		var float_ := maxf(B.ground(at), lv - 7.0)
		var kind_: int = {"wagon": 0, "ram": 1, "mast": 2}[G["fed"]["kinds"][i]]
		if f.mode == "won" and float(G["end"]) > LANDS:
			# (the honey lifts it, tips it over and carries it off to the side, away from him)
			var e_: float = float(G["end"]) - LANDS
			var off_: float = at.x - float(Inside.L.get("e", Vector3.ZERO).x)
			var way_ := signf(off_) if absf(off_) > 60.0 else (1.0 if at.x < 60.0 else -1.0)
			at += Vector2(way_ * 150.0, 34.0) * sm(0.05, 1.7, e_)
			at.x = clampf(at.x, -290.0, 290.0)
			float_ = maxf(float_, tide() - 5.0) + 5.0 * sin(clampf(e_ / 0.5, 0.0, 1.0) * PI)
			kind_ += 3 if e_ > 0.16 else 0
		put("ate%d" % i, "wreck", kind_, Vector3(at.x, float_ + 1.4 * sin(t * 1.3 + i * 2.0) - _pressed(at), at.y) * K, (at.y - 12.0) * K)
	var L: Dictionary = Inside.L
	put("gullet", "gullet", roundi(float(L.get("gape", 0.0)) * 4.0) if f.mode != "won" else 4, (Inside.GULLET as Vector3) * K, -470.0)
	for m in f.belly.men:
		# (who is under his eye is gone under it)
		if m.state == "fall" and f.belly.eye == "stuck" and not f.belly.spent and m.p.distance_to(f.belly.spot) < float(B.EYE["crush"]) * B.TILE:
			continue
		_man(m, f.belly, K)
	for q in G["drops"]:
		q["t"] += float(G["dt"])
		q["v"].y -= 620.0 * float(G["dt"])
		q["p"] += q["v"] * float(G["dt"])
	G["drops"] = (G["drops"] as Array).filter(func(q): return q["t"] < 1.2 and q["p"].y > (tide() if f.mode == "won" else -14.0) * K - 3.0)
	if f.mode == "won":
		_gobs_fly(float(G["dt"]))
		_bursts(f)
		return
	if f.belly.eye == "away" or not L.has("e"):
		return
	if f.belly.eye in ["aim", "strike", "stuck", "up", "load", "burn", "falls"]:
		L["e"] = _eye_in(f.belly, L["e"])
	var e: Vector3 = L["e"] * K
	var root := (Inside.GULLET + Vector3(0, 0, -16)) * K
	var how := ""
	match f.belly.eye:
		"aim":
			how = "thin" if f.belly.eye_t > 0.3 else "narrow"
		"strike":
			how = "thin"
		"stuck":
			how = "hurt" if f.struck > 0.3 else ("stuck" if not f.belly.spent else "half")
		"load":
			how = "narrow" if f.belly.eye_t > 0.7 else ""
		"falls":
			how = "half"
		"down", "leave":
			how = "half" if float(L["lids"]) < 0.8 else ""
		"look":
			how = "half" if float(L["lids"]) < 0.3 else ""
	var see := Vector3(f.belly.light.x, 0.0, f.belly.light.y) * K
	if f.belly.eye in ["stuck", "up", "look", "aim"]:
		see = W(G["hero"].x, G["hero"].y)
	elif f.belly.eye == "strike":
		see = Vector3(f.belly.spot.x, 0.0, f.belly.spot.y) * K
	G["eye"] = e
	var k: String = f.belly.eye
	var pull := _tugs(f.belly) if k == "stuck" and not f.belly.spent else 0.0
	if k in ["load", "burn", "falls"] or f.belly.spent and k in ["stuck", "up"]:
		_burns_in(f, e, root, K)
		_gobs_fly(float(G["dt"]))
		return
	G.erase("bray")
	if k in ["aim", "strike", "stuck", "up"]:
		var s: float = L.get("side", 1.0)
		var u: float = f.belly.eye_t
		var Q: Array = []
		match k:
			"aim":
				Q = _mixed(_hung_by(root, e), _coil_by(root, e, s), sm(0.0, 0.30, u))
			"strike":
				Q = _mixed(_coil_by(root, e, s), _over_by(root, e, s), sm(0.0, 0.62, _strikes_in(u)))
			"stuck":
				Q = _mixed(_over_by(root, e, s), _tight_by(root, e), maxf(pull, 0.35 * sm(0.0, 0.5, u)))
			_:
				Q = _mixed(_tight_by(root, e), _hung_by(root, e), sm(0.0, 0.32, u))
		_tongue_along(Q, 26.0)
	else:
		_tongue_along(_hung_by(root, e), 26.0)
	# (in his flesh: what of it lies deeper than the folds before it is not seen)
	var deep := e.z + (8.0 if k == "stuck" else (74.0 if k == "strike" else 420.0))
	if k == "stuck" and f.belly.timber:
		deep = maxf(deep, (_wood_by(f.belly.spot).y - 12.0) * K + 6.0)
	# (on stone, in wood, what hangs from its lids lies behind what is broken up before it)
	_great(e, see, how, "great", deep, 1.0, 38.0 + 10.0 * pull if k == "stuck" and G.get("dent", {}).get("in", "flesh") != "flesh" else INF)
	_gobs_fly(float(G["dt"]))


## HIS EYE'S BLOW IN HERE: it hangs over the hero; it is drawn off to one side and up, high under his roof, his tongue gathered in a loop under it; there it trembles; then it goes up and over and
## comes down eye first where the hero stands, into his own flesh to its lids. It is stuck; he pulls, the tongue taut from his gullet; the last pull brings it out. All in his belly's measure.
## (seconds of the strike that it still stands: then it is down in four pictures)
const WAITS := 0.03
static func _strikes_in(u: float) -> float:
	return clampf((u - WAITS) / (float(B.EYE["strike"]) - WAITS), 0.0, 1.0)


static func _high_in(b, s: float) -> Vector3:
	return Vector3(clampf(b.spot.x + s * 132.0, -262.0, 262.0), 146.0, lerpf(b.spot.y, -172.0, 0.72))


static func _lies_in(b) -> Vector3:
	if b.timber:
		# (down through what he ate, its boards broken up round it)
		var w := _wood_by(b.spot)
		return Vector3(lerpf(b.spot.x, w.x, 0.6), maxf(B.ground(w), b.level) + 27.0, maxf(lerpf(b.spot.y, w.y, 0.6), w.y + 2.0))
	return Vector3(b.spot.x, maxf(B.ground(b.spot), b.level) + (17.0 if not _on_slab(b.spot) else 19.0), b.spot.y)


static func _on_slab(p: Vector2) -> bool:
	return (G["fed"]["pieces"] as Array).any(func(q): return p.distance_to(q[0]) < float(q[1]) - 4.0)


static func _wood_by(p: Vector2) -> Vector2:
	var best := p
	var far := INF
	for q in B.TIMBER:
		if p.distance_to(q[0]) < far:
			far = p.distance_to(q[0])
			best = q[0]
	return best


## (up and over to beyond the place, and down on it, fastest at the last)
static func _way_in(top: Vector3, spot: Vector3, q: float) -> Vector3:
	var s := 1.0 if spot.x >= top.x else -1.0
	return top.bezier_interpolate(Vector3(top.x + s * 24.0, 196.0, lerpf(top.z, spot.z, 0.14)), Vector3(spot.x + s * 66.0, 158.0, lerpf(top.z, spot.z, 0.80)), spot, pow(clampf(q, 0.0, 1.0), 1.35))


## How hard he pulls at it now, 0 to 1: twice, or three times where it is wood that holds it, and once more as it comes out.
static func _tugs(b) -> float:
	var n := 4 if b.timber else 3
	var each: float = (b.stays() - 0.42) / n
	var x: float = b.eye_t - 0.42
	if x < 0.0:
		return 0.0
	var i := mini(n - 1, int(x / each))
	var q := x / each - i
	return (0.60 + 0.40 * i / float(n - 1)) * sm(0.0, 0.34, q) * (1.0 - (sm(0.72, 0.90, q) if i < n - 1 else 0.0))


static func _eye_in(b, e: Vector3) -> Vector3:
	var L: Dictionary = Inside.L
	var t: float = G["t"]
	var u: float = b.eye_t
	var lies := _lies_in(b)
	match b.eye:
		"aim":
			if L.get("aims", -1) != b.struck or not L.has("e0"):
				L["aims"] = b.struck
				L["e0"] = e
				L["side"] = -1.0 if b.spot.x > 24.0 else 1.0
			var top := _high_in(b, L["side"])
			var w := sm(0.0, 0.34, u)
			var p: Vector3 = (L["e0"] as Vector3).lerp(top, w) + Vector3(0.0, -20.0 * sin(w * PI), 16.0 * sin(w * PI))
			return p + Vector3(sin(t * 97.0), cos(t * 121.0), 0.0) * 1.7 * sm(0.26, 0.42, u)
		"strike":
			return _way_in(_high_in(b, L.get("side", 1.0)), lies, _strikes_in(u))
		"load", "burn":
			# (it is drawn back to the back of him, high under the roof, so that all of the ray is seen; there it is held against it)
			if L.get("loads", -1) != b.visits * 4 + b.struck or not L.has("e0"):
				L["loads"] = b.visits * 4 + b.struck
				L["e0"] = e
				L["held"] = e
			var on_: float = u if b.eye == "burn" else 0.0
			var hold := Vector3(b.spot.x * 0.34, 132.0, -112.0 + b.spot.y * 0.16)
			var aim_ := Vector3(b.spot.x, 0.0, b.spot.y) - hold
			if b.eye == "burn":
				hold -= aim_.normalized() * (9.0 + 15.0 * exp(-on_ * 7.0) + 3.0 * sin(t * 7.0))
				hold += Vector3(sin(t * 131.0), cos(t * 113.0), 0.0) * 1.7
				L["held"] = (L["held"] as Vector3).lerp(hold, minf(1.0, float(G["dt"]) * 26.0))
				return L["held"]
			var p1: Vector3 = (L["e0"] as Vector3).lerp(hold, sm(0.0, 0.62, u))
			L["held"] = p1
			return p1 + Vector3(sin(t * 97.0), cos(t * 121.0), 0.0) * 2.0 * sm(0.4, 1.2, u)
		"falls":
			var q := clampf(u / float(B.LASER["fall"]), 0.0, 1.0)
			var from0: Vector3 = L.get("held", e)
			return from0.lerp(_spent_in(b), q) + Vector3(0.0, 34.0 * sin(sqrt(q) * PI) * (1.0 - q) + (from0.y - 24.0) * (q - q * q) * 0.9, 0.0)
		"stuck" when b.spent:
			var bob := Vector3(0.0, 9.0 * absf(sin(u * 13.0)) * exp(-u * 7.0) + 0.9 * sin(u * 4.0), 0.0)
			var f_ = G["f"]
			if f_.struck > 0.02:
				bob += Vector3(signf(_spent_in(b).x - float(L.get("hero", Vector2.ZERO).x)) * 0.9, 0.35, 0.0) * 8.0 * float(f_.struck) * absf(sin(float(f_.struck) * 7.0))
			return _spent_in(b) + bob
		"stuck":
			var pull := _tugs(b)
			return lies + Vector3(sin(t * 67.0) * 1.5 * pull + 4.5 * exp(-u * 9.0) * sin(u * 61.0), -5.0 * sm(0.0, 0.05, u) + 5.0 * pull + absf(sin(t * 53.0)) * pull, -3.0 * pull)
		_:
			if b.spent:
				lies = _spent_in(b)
			elif not L.has("tore") or L["tore"] != b.struck:
				# (it comes out, and some of him with it)
				L["tore"] = b.struck
				_gore(lies, 0.55, G["dent"].get("in", "flesh"))
				G["tip_v"] = float(G["tip_v"]) - 110.0
			var w := sm(-0.10, 0.62, u / float(B.EYE["up"]))
			var over: Vector3 = b.eye_at(b.spot) + Vector3(0.0, 26.0, -20.0)
			return lies.lerp(over, w).lerp(over.lerp(b.eye_at(b.spot), w), w)


static func _spent_in(b) -> Vector3:
	return Vector3(b.spot.x, maxf(B.ground(b.spot), b.level) + 25.0, b.spot.y)


## HIS PINK LASER IN HERE (the owner: "I want the laser to also be an option in the belly"): as on his stone (`_burns`): his gold goes pink and is drawn into the eye, a thin line shows where it begins; it bursts
## out, the eye held against it on its shaking tongue; it goes after the hero over his own flesh, which it chars; it sputters, the eye drops, and lies there smoking, half shut.
static func _burns_in(f, e: Vector3, root: Vector3, K: float) -> void:
	var b = f.belly
	var L: Dictionary = Inside.L
	var k: String = b.eye
	var u: float = b.eye_t
	var t: float = G["t"]
	var load_ := sm(0.02, float(B.LASER["load"]), u) if k == "load" else 0.0
	var on_ := 0.0
	if k == "burn":
		on_ = (1.0 + 0.55 * exp(-u * 9.0)) * sm(-0.02, 0.04, u) * (0.94 + 0.10 * sin(t * 61.0))
	elif k == "falls" and u < 0.30:
		on_ = 0.52 if u < 0.06 else (0.0 if u < 0.10 else (0.34 if u < 0.15 else (0.0 if u < 0.22 else 0.16)))
	G["rose"] = {"load": sm(0.0, 0.55, u), "burn": 1.0, "falls": 1.0 - sm(0.1, 0.44, u) * 0.8}.get(k, 0.2 * (1.0 - sm(0.0, 0.5, u)) if k == "stuck" else 0.0)
	var spot2: Vector2 = b.spot if k != "falls" else L.get("burnt_at", b.spot)
	if k == "burn":
		L["burnt_at"] = b.spot
	var spot := Vector3(spot2.x, maxf(B.ground(spot2), b.level), spot2.y) * K
	# --- the tongue ---
	var Q: Array = []
	var side := 1.0 if e.x < root.x else -1.0
	match k:
		"load":
			Q = _mixed(_hung_by(root, e), _coil_by(root, e, side), 0.55 * sm(0.0, 0.7, u))
		"burn":
			Q = _mixed(_hung_by(root, e), _coil_by(root, e, side), 0.45 + 0.06 * sin(t * 5.3))
			for i in range(1, 7):
				Q[i] += Vector3(sin(t * 71.0 + i), cos(t * 83.0 + i * 2.0), 0.0) * 2.2
		"falls":
			Q = _mixed(_mixed(_hung_by(root, e), _coil_by(root, e, side), 0.45), _limp_in(root, e, K), sm(0.1, 1.0, u / float(B.LASER["fall"])))
		"stuck":
			Q = _limp_in(root, e, K)
		_:
			Q = _mixed(_limp_in(root, e, K), _hung_by(root, e), sm(0.0, 0.40, u))
	_tongue_along(Q, 26.0)
	# --- the eye ---
	var see := Vector3(b.spot.x, 0.0, b.spot.y) * K
	var how := ""
	match k:
		"load":
			how = "narrow" if u > 0.6 else ""
		"falls":
			how = "half"
		"stuck":
			how = "hurt" if f.struck > 0.3 else "half"
			see = W(G["hero"].x, G["hero"].y, 40.0)
		"up":
			how = "half" if u < 0.3 else ""
			see = W(G["hero"].x, G["hero"].y)
	# (its ray goes before it, as on his stone)
	_great(e, see, how, "great", e.z + (8.0 if k == "stuck" else 420.0) if k in ["stuck", "up"] or k == "falls" and u > 0.18 else spot.z - 12.0)
	if k in ["falls", "stuck"]:
		G["lamp"].w *= 0.40
	# --- the ray (`_ray`), what it does to him ---
	if on_ > 0.0 or load_ > 0.0:
		G["bray"] = [on(e + Vector3(clampf(see.x - e.x, -100.0, 100.0) * 0.16, -6.0, 40.0)), on(spot), on_, load_, spot.z]
	else:
		G.erase("bray")
	L["burns"] = Vector4(spot2.x, spot2.y, 104.0, 0.95 * minf(1.0, on_) * (0.92 + 0.12 * sin(t * 53.0)))
	if load_ > 0.0:
		for i in 1 + int(load_ * 4.0):
			if G["motes"].size() < 90:
				var v := Vector3(randf_range(-1, 1), randf_range(-0.8, 1), randf_range(-0.6, 0.6)).normalized()
				G["motes"].append({"v": v * randf_range(120.0, 330.0), "t": 0.0, "l": randf_range(0.22, 0.42), "r": randf_range(1.0, 3.2)})
	if k == "burn":
		_chars(b, spot, float(G["dt"]))
	if k == "stuck" and u < 1.1 and randf() < 0.16:
		_smoke(e + Vector3(randf_range(-40, 40), randf_range(14, 30), 20.0))


## Where it goes over him: his flesh burns (eye_feast_room.gdshader `burnt`: on the grid of his floor, when and how deep); it spits, and smokes.
const SCAR := 27.0
static func _chars(b, spot: Vector3, dt: float) -> void:
	var L: Dictionary = Inside.L
	var now_: float = G["t"]
	if not G.has("scars"):
		G["scars"] = Image.create(190, 134, false, Image.FORMAT_RGF)
		G["scars_"] = ImageTexture.create_from_image(G["scars"])
	var I: Image = G["scars"]
	var c: Vector2 = (b.spot + Vector2(380.0, 268.0)) / 4.0
	var n := int(ceilf(SCAR / 4.0)) + 2
	for j in range(maxi(0, int(c.y) - n), mini(133, int(c.y) + n) + 1):
		for i in range(maxi(0, int(c.x) - n), mini(189, int(c.x) + n) + 1):
			var deep := clampf(1.0 - Vector2(i - c.x, j - c.y).length() * 4.0 / SCAR, 0.0, 1.0)
			var was := I.get_pixel(i, j)
			# (the rim is out before the middle; what is gone over twice is fresh again. Round it the clock alone is set: between two places of the grid it is read off both)
			if deep > 0.0 or was.g <= 0.0:
				var fresh := now_ - (1.0 - deep) * 1.5
				var old_: float = was.g if now_ - was.r < 12.0 else 0.0
				I.set_pixel(i, j, Color(maxf(was.r, fresh) if was.g > 0.0 else fresh, maxf(old_, minf(1.0, deep * 1.25)), 0.0))
	(G["scars_"] as ImageTexture).update(I)
	var row: Array = G["chars"]
	if row.is_empty() or (row[-1][0] as Vector2).distance_to(b.spot) > 9.0:
		row.append([b.spot, now_])
		if row.size() > 60:
			row.pop_front()
	L["spits"] = float(L.get("spits", 0.0)) + dt * 90.0
	while float(L["spits"]) >= 1.0:
		L["spits"] = float(L["spits"]) - 1.0
		var a := randf() * TAU
		if G["drops"].size() < 320:
			G["drops"].append({"p": spot + Vector3(cos(a) * 20.0, 6.0, sin(a) * 16.0), "v": Vector3(cos(a) * randf_range(60, 330), randf_range(120.0, 520.0), sin(a) * randf_range(50, 260)), "r": 1.0 + 2.2 * pow(randf(), 2.0), "t": 0.0, "c": 2})
	if randf() < 0.45:
		_gore(Vector3(b.spot.x, B.ground(b.spot) + 6.0, b.spot.y), 0.022, "stone" if _on_slab(b.spot) else "flesh")


## (what of it still smokes)
static func _smokes(dt: float) -> void:
	for q in G.get("chars", []):
		var age: float = float(G["t"]) - float(q[1])
		if age > 1.1 and age < 6.0 and randf() < dt * 0.42 * (1.0 - age / 6.5):
			var p: Vector2 = q[0] + Vector2(randf_range(-14, 14), randf_range(-12, 12))
			_smoke(Vector3(p.x, B.ground(p) + 1.0, p.y) * (UNIT / B.TILE))


static func _smoke(p: Vector3) -> void:
	if G["wisps"].size() < 30:
		G["wisps"].append({"p": p, "t": 0.0, "l": randf_range(1.4, 2.3), "s": randf(), "in": true})


## Smoke in here: one strand that climbs, wavers, widens and wears through; no wind goes in him.
static func _strand(c: CanvasItem, q: Dictionary) -> void:
	var x_: float = clampf(q["t"] / q["l"], 0.0, 1.0)
	var o_ := on(q["p"])
	var s: float = float(q["s"]) * 40.0
	var top := (92.0 + 70.0 * h(s, 1.0)) * sin(x_ * PI * 0.5)
	var foot := top * sm(0.42, 1.0, x_) * 0.75
	for pass_ in 2:
		var one := PackedVector2Array()
		var two := PackedVector2Array()
		for i in 15:
			var u := i / 14.0
			var y_ := lerpf(foot, top, u)
			var m := Vector2(sin(y_ * 0.052 + s - float(q["t"]) * 1.9) * (1.0 + y_ * 0.11) + sin(y_ * 0.13 + s * 2.0) * (1.0 + y_ * 0.03), -y_)
			var w_ := (0.8 + 6.2 * pow(sin(PI * pow(u, 0.62)), 1.3)) * (0.7 + 0.6 * h(s + i, 4.0)) * (1.0 - 0.6 * x_ * x_) * (1.0 if pass_ == 0 else 0.42)
			one.append((o_ + m + Vector2(-w_, 0)).round())
			two.append((o_ + m + Vector2(w_ + 1.0, 0)).round())
		two.reverse()
		one.append_array(two)
		if Geometry2D.triangulate_polygon(one).size() > 0:
			c.draw_colored_polygon(one, Color("#4a2f58", 0.50 * (1.0 - x_)) if pass_ == 0 else Color("#9a7aa3", 0.38 * (1.0 - x_)))


## Spent: down out of his gullet, along his floor, one loose bend, to the eye.
static func _limp_in(root: Vector3, e: Vector3, K: float) -> Array:
	var out := []
	var flat := Vector3(root.x - e.x, 0.0, root.z - e.z)
	var way := flat.normalized()
	var s := 1.0 if e.x < root.x else -1.0
	var low := func(p: Vector3, up: float) -> Vector3:
		var q := Vector2(clampf(p.x / K, -330.0, 330.0), clampf(p.z / K, -215.0, 215.0))
		return Vector3(p.x, maxf(B.ground(q), G["f"].belly.level) * K + up, p.z)
	var end := e + Vector3(0.0, -8.0, -14.0)
	var far := flat.length()
	out = [root, root + Vector3(-6.0 * s, -46.0, 34.0), root.lerp(end, 0.22) + Vector3(-22.0 * s, 26.0, 20.0)]
	out.append(low.call(end + way * far * 0.52 + Vector3(-34.0 * s, 0, 0), 62.0))
	out.append(low.call(end + way * far * 0.36 + Vector3(-22.0 * s, 0, 0), 26.0))
	out.append(low.call(end + way * minf(far * 0.24, 120.0) + Vector3(20.0 * s, 0, 0), 22.0))
	out.append(low.call(end + way * minf(far * 0.12, 60.0) + Vector3(14.0 * s, 0, 0), 24.0))
	out.append(end)
	return out


## THE TONGUE'S SHAPES IN HERE, eight places each from his gullet to the eye. Hanging: forward out of it and down, its own weight in it.
static func _hung_by(root: Vector3, e: Vector3) -> Array:
	var Q := []
	for i in 8:
		var u := i / 7.0
		Q.append(root.lerp(e, u) + Vector3(9.0 * sin(G["t"] * 1.9 - u * 4.0) * sin(u * PI), 34.0 * sin(pow(u, 0.7) * PI), 22.0 * sin(u * PI)))
	Q[7] = e + Vector3(0, 6.0, -14.0)
	return Q


## Gathered: a loop of it hangs down before his gullet, and goes up again to the eye.
static func _coil_by(root: Vector3, e: Vector3, s: float) -> Array:
	var Q := []
	for i in 8:
		var u := i / 7.0
		Q.append(root.lerp(e, u) + Vector3(-s * (58.0 * sin(u * PI) + 40.0 * sin(u * TAU)), -150.0 * pow(sin(u * PI), 1.15), 64.0 * sin(u * PI)))
	Q[7] = e + Vector3(0, -6.0, -16.0)
	return Q


## Thrown over: a high bow, down at its end.
static func _over_by(root: Vector3, e: Vector3, s: float) -> Array:
	var Q := []
	var far := Vector2(e.x - root.x, e.z - root.z).length()
	for i in 8:
		var u := i / 7.0
		Q.append(root.lerp(e, u) + Vector3(s * 34.0 * sin(u * PI), (34.0 + 0.20 * far) * sin(pow(u, 1.2) * PI), 12.0 * sin(u * PI)))
	Q[7] = e + Vector3(0, 15.0, -14.0)
	return Q


static func _tight_by(root: Vector3, e: Vector3) -> Array:
	var Q := []
	var end := e + Vector3(0, 14.0, -14.0)
	for i in 8:
		var u := i / 7.0
		Q.append(root.lerp(end, u) + Vector3(0, 7.0 * sin(u * PI), 0))
	return Q


## HIS FLESH HAS CLOSED ON IT: what of it stands up between the eye and us, the very picture of the room once more (eye_feast_room.gdshader `front`).
static func _lips(c: CanvasItem) -> void:
	var node = Inside.now.get("node")
	var p := pic("room", 1 if (G["fed"]["pieces"] as Array).size() < 4 else 0) if G.has("fed") else []
	if node == null or not is_instance_valid(node) or p.is_empty():
		return
	var m: ShaderMaterial = node.material
	if c.material == null or c.material.shader != m.shader:
		c.material = ShaderMaterial.new()
		c.material.shader = m.shader
	for q in m.shader.get_shader_uniform_list():
		c.material.set_shader_parameter(q["name"], m.get_shader_parameter(q["name"]))
	c.material.set_shader_parameter("front", 1.0)
	c.material.set_shader_parameter("row", float(p[2]["row"]))
	var b = G["f"].belly
	var o: Vector2 = Inside.middle(G["S"]) * 2.0 + Vector2(0, roundf(G["tip"]) * 2.0)
	var at := Inside.on(b.spot, B.ground(b.spot)) * 2.0
	c.position = Vector2(0.0, roundf(o.y + b.spot.y + 11.0))
	var src := Rect2((at + Vector2(-150, -70)).round() - Vector2(p[1][5], p[1][6]), Vector2(300, 170))
	c.draw_texture_rect_region(p[0], Rect2(o + Vector2(p[1][5], p[1][6]) + src.position - c.position, src.size), src)


## OUT OF HIS OWN FLESH where it comes down: shreds of it, his bile and slime, low and wide, some high; they lie where they fall.
const GORE := {"flesh": [[Color("#fff3c4"), Color("#d0bd68"), Color("#5e4a2c")], [Color("#eba48c"), Color("#a8434a"), Color("#3a1226")]], "man": [[Color("#fff3c4"), Color("#d0bd68"), Color("#5e4a2c")], [Color("#a9bd8e"), Color("#5f7a5c"), Color("#17211f")]],
	"stone": [[Color("#a9a8b8"), Color("#6e6d88"), Color("#25233f")], [Color("#8b8999"), Color("#515175"), Color("#1f1c38")]], "wood": [[Color("#c9a68c"), Color("#8f7663"), Color("#3a2430")], [Color("#a8755f"), Color("#6b5348"), Color("#2a1824")]]}
static func _gore(at: Vector3, hard: float, of := "flesh") -> void:
	for i in int(190 * hard):
		var a := randf() * TAU
		# (most of it drops and small stuff, near; some shreds, a few far)
		var kind_ := 0 if i % 4 != 0 else (1 if i % 12 != 0 or of in ["stone", "wood"] else 2)
		var fast := pow(randf(), 0.8 if kind_ == 0 else 1.1) * 0.85 + 0.15
		var v := Vector3(cos(a) * 430.0 * fast, randf_range(50.0, 310.0) * (1.2 - 0.6 * fast), sin(a) * 340.0 * fast) * (0.55 + 0.45 * hard)
		(G["gobs"] as Array).append({"p": at + Vector3(cos(a) * randf_range(12.0, 30.0), -4.0, sin(a) * randf_range(10.0, 26.0)) + v * randf_range(0.02, 0.10), "v": v, "k": kind_, "of": of, "r": (randf_range(0.45, 1.5) if of != "stone" else randf_range(0.25, 0.85)) if kind_ == 1 else (randf_range(0.45, 0.95) if kind_ == 2 else 1.0 + 1.6 * pow(randf(), 2.0)), "c": randf(), "t": 0.0, "lies": -1.0})


## How far down the wreck at this place is pressed while his eye is in it.
static func _pressed(at: Vector2) -> float:
	var D_: Dictionary = G.get("dent", {})
	if D_.is_empty() or D_["in"] != "wood" or not G["f"].belly.eye in ["stuck", "up"] or _wood_by(D_["at"]).distance_to(at) > 4.0:
		return 0.0
	return 9.0 * sm(0.0, 0.05, D_["t"])


## WHERE IT IS STONE OR WOOD HE HAS COME DOWN ON, that is broken up round it: blocks of the paving, or the wagon's boards, stand and lie before its lower lid. They shake as he pulls.
static func _broken_round(c: CanvasItem) -> void:
	if not G.has("fed") or G.get("dent", {}).is_empty():
		return
	var b = G["f"].belly
	var D_: Dictionary = G["dent"]
	if b == null or D_["in"] == "flesh":
		return
	var lies := _lies_in(b)
	var o: Vector2 = Inside.middle(G["S"]) * 2.0 + Vector2(0, G["tip"])
	var at := o + Inside.on(Vector2(lies.x, lies.z), lies.y - 17.0) * 2.0
	var pull := _tugs(b)
	c.position = Vector2(0.0, roundf(o.y + lies.z + 13.0))
	at -= c.position
	var out := sm(0.0, 0.06, float(D_["t"]))
	var s: float = float(b.struck) * 7.0 + b.spot.x
	if D_["in"] == "stone":
		for i in 15:
			var a := lerpf(-0.30, PI + 0.30, (i + 0.5) / 15.0) + (h(s + i, 1.0) - 0.5) * 0.16
			var p := at + Vector2(cos(a) * (58.0 + 15.0 * h(s + i, 2.0)), sin(a) * (24.0 + 13.0 * h(s + i, 3.0)) + 4.0) * lerpf(0.7, 1.0, out)
			p += Vector2(sin(G["t"] * 71.0 + i * 2.0), cos(G["t"] * 83.0 + i)) * 1.3 * pull
			_turned(c, "fly", int(h(s + i, 4.0) * 7.99), p, 0.62 + 0.62 * h(s + i, 5.0) * (1.0 - 0.4 * absf(cos(a))), snappedf((h(s + i, 6.0) - 0.5) * 1.6, 0.13))
		return
	for i in 13:
		var a := lerpf(-0.55, PI + 0.55, (i + 0.5) / 13.0) + (h(s + i, 1.0) - 0.5) * 0.2
		var foot := at + Vector2(cos(a) * (52.0 + 9.0 * h(s + i, 2.0)), sin(a) * 24.0 + 6.0)
		var way := Vector2(cos(a) * (0.75 + 0.4 * h(s + i, 3.0)), -1.0 + 0.55 * maxf(0.0, sin(a))).normalized()
		way = way.rotated(0.05 * sin(G["t"] * 61.0 + i) * pull)
		var long := (22.0 + 30.0 * h(s + i, 4.0) * (1.0 - 0.5 * maxf(0.0, sin(a)))) * out
		var n := Vector2(-way.y, way.x) * (4.0 + 3.0 * h(s + i, 5.0))
		var tip_ := foot + way * long
		var tone: Array = GORE["wood"][1 if h(s + i, 6.0) > 0.45 else 0]
		var P := PackedVector2Array([foot - n, tip_ - n + way * 5.0, tip_ - n * 0.3 - way * 5.0, tip_ + n * 0.35 + way * 8.0 * h(s + i, 7.0), tip_ + n - way * 3.0, foot + n])
		for z in P.size():
			P[z] = P[z].round()
		var low := PackedVector2Array()
		for z in P:
			low.append(z + Vector2(2, 2))
		c.draw_colored_polygon(low, tone[2])
		c.draw_colored_polygon(P, tone[1])
		c.draw_line(P[0] + n * 0.3, P[1] + n * 0.3, tone[0], 2.0)
		c.draw_line((foot + n * 0.3).round(), (tip_ + n * 0.2 - way * 6.0).round(), tone[2], 1.0)


static func _gobs_fly(dt: float) -> void:
	for q in G.get("gobs", []):
		q["t"] += dt
		if float(q["lies"]) >= 0.0:
			q["lies"] += dt
			continue
		q["v"].y -= 560.0 * dt
		q["p"] += q["v"] * dt
		var g := B.ground(Vector2(clampf(q["p"].x, -330.0, 330.0), clampf(q["p"].z, -230.0, 230.0)))
		if q["p"].y < g + 1.0 and q["v"].y < 0.0:
			q["p"].y = g + 1.0
			q["lies"] = 0.0
	G["gobs"] = (G.get("gobs", []) as Array).filter(func(q): return float(q["lies"]) < 0.5 + float(q["c"]))
	if not G.get("dent", {}).is_empty():
		G["dent"]["t"] += dt


## (shreds as they are painted, `fly`: of his flesh, of his slime, of what the drowned wore; between them drops, one that flies fast drawn out behind it)
static func _gobs_drawn(c: CanvasItem) -> void:
	var o: Vector2 = Inside.middle(G["S"]) * 2.0 + Vector2(0, G["tip"])
	for q in G.get("gobs", []):
		var v: Vector3 = q["v"]
		var lies: float = q["lies"]
		var p: Vector2 = o + Inside.on(Vector2(q["p"].x, q["p"].z), q["p"].y) * 2.0
		var gone := 1.0 - 0.7 * sm(0.3, 0.5 + float(q["c"]), lies)
		if int(q["k"]) > 0:
			var w := Inside.on(Vector2(v.x, v.z), v.y)
			var turn := (w.angle() - PI * 0.5) if int(q["k"]) == 2 and lies < 0.0 else float(q["c"]) * TAU + (float(q["t"]) if lies < 0.0 else float(q["t"]) - lies) * 13.0 * (1.0 if q["c"] > 0.5 else -1.0)
			if gone < 0.35:
				continue
			if q["of"] == "wood":
				var x_ := Vector2.from_angle(turn) * float(q["r"]) * 9.0 * gone
				var y_ := Vector2(-x_.y, x_.x).normalized() * (1.5 + float(q["r"]))
				var W_: Array = GORE["wood"][0 if q["c"] < 0.5 else 1]
				c.draw_colored_polygon(PackedVector2Array([p - x_ - y_, p + x_ - y_ * 0.4, p + x_ * 0.8 + y_ + Vector2(0, 1), p - x_ * 0.9 + y_ + Vector2(0, 1)]), W_[2])
				c.draw_line((p - x_ * 0.9).round(), (p + x_ * 0.9).round(), W_[1], maxf(1.0, y_.length()))
				c.draw_line((p - x_ * 0.9 - y_ * 0.5).round(), (p + x_ * 0.7 - y_ * 0.4).round(), W_[0], 1.0)
				continue
			var from_: int = 20 if int(q["k"]) == 2 else {"flesh": 16, "man": 12, "stone": 0}[q["of"]]
			_turned(c, "fly", from_ + int(float(q["c"]) * 39.99) % (8 if q["of"] == "stone" else 4), p, float(q["r"]) * gone, snappedf(turn, 0.2618))
			continue
		var r := maxf(1.0, roundf(float(q["r"]) * gone))
		var C_: Array = GORE[q["of"]][0 if q["c"] < 0.5 else 1]
		p = p.round()
		if lies < 0.0 and v.length() > 130.0:
			var tail := (o + Inside.on(Vector2(q["p"].x - v.x * 0.022, q["p"].z - v.z * 0.022), q["p"].y - v.y * 0.022) * 2.0).round()
			c.draw_line(tail, p, C_[2], 1.0)
			c.draw_line(tail.lerp(p, 0.45), p, C_[1], r)
		c.draw_rect(Rect2(p - Vector2(r, r - 1.0), Vector2(2.0 * r, 2.0 * r - 1.0)), C_[1])
		c.draw_rect(Rect2(p + Vector2(-r, r), Vector2(2.0 * r, 1.0)), C_[2])
		c.draw_rect(Rect2(p - Vector2(r - 1.0, r - 1.0), Vector2(maxf(1.0, r), 1.0)), C_[0])


## One of the drowned (src/art/eye_feast_more.ts `drowned`, as eye_belly_draw.gd DOES counts them).
static func _man(m, b, K: float) -> void:
	var a := atan2(m.face.x, m.face.y)
	var turn := clampi(roundi(absf(a) / 0.785), 0, 4)
	var D: Array = Inside.DOES["walk"]
	var k := 0
	match m.state:
		"walk":
			k = int(fposmod(m.walked, 1.0) * 8.0) % 8
		"wake":
			D = Inside.DOES["wake"]
			k = clampi(int(m.t / float(B.MEN["wake"]) * 6.0), 0, 5)
		"strike":
			D = Inside.DOES["strike"]
			var w: float = B.MEN["wind"]
			k = clampi(int(m.t / w * 3.0), 0, 2) if m.t < w else clampi(3 + int((m.t - w) / float(B.MEN["after"]) * 3.0), 3, 5)
		"reel":
			D = Inside.DOES["fall"]
			k = 1 if m.t < 0.5 else 0
		"fall":
			D = Inside.DOES["fall"]
			k = clampi(int(m.t / float(B.MEN["fall"]) * 5.0), 0, 4)
	var hop := 16.0 * maxf(0.0, sin(clampf(m.t / 0.4, 0.0, 1.0) * PI)) if m.state == "reel" else 0.0
	put("man%d" % m.id, "drowned", (125 if m.id % 2 == 0 else 0) + int(D[0]) + turn * int(D[1]) + k, Vector3(m.p.x, maxf(B.ground(m.p), minf(b.level - 9.0, 40.0)) + hop, m.p.y) * K, INF, false, 1.0, a < 0.0)


## (his stomach's own shader: his heart, his light, where the eye is in him, where his laser burns, what his eye spills)
static func _tells(m: ShaderMaterial, b) -> void:
	var won: bool = G["f"].mode == "won"
	var q := fmod(b.t, float(B.CLENCH["beat"]))
	var beat := maxf(exp(-q * 7.0), 0.8 * exp(-maxf(0.0, q - 0.3) * 6.0) * float(q > 0.3))
	m.set_shader_parameter("beat", 0.12 + 0.88 * beat if not won else (0.0 if float(G["end"]) < TEARS else 0.45))
	# HIS GOLD ON HIS OWN FLOOR: under his eye wherever it goes; high up wide and thin, in his flesh small and strong; the wrecks throw their shades in it
	var e_: Vector3 = Inside.L.get("e", Vector3.ZERO)
	var over: float = clampf((e_.y - B.ground(Vector2(clampf(e_.x, -330.0, 330.0), clampf(e_.z, -230.0, 230.0)))) / 130.0, 0.0, 1.4)
	m.set_shader_parameter("lamp", Vector4(e_.x, e_.z + lerpf(8.0, 34.0, minf(1.0, over)), lerpf(74.0, 128.0, over), float(Inside.L["lamp"]) * lerpf(1.0, 0.62, minf(1.0, over)) * clampf(float(Inside.L["lids"]) * 1.4, 0.0, 1.0) if not won and b.eye != "away" else 0.0))
	m.set_shader_parameter("hot", G.get("rose", 0.0))
	m.set_shader_parameter("sear", Inside.L.get("burns", Vector4.ZERO) if b.eye in ["burn", "falls"] and not won else Vector4.ZERO)
	m.set_shader_parameter("burn_t", G["t"] if G.has("scars_") and not won else -1.0)
	if G.has("scars_"):
		m.set_shader_parameter("burnt", G["scars_"])
	m.set_shader_parameter("lamp_eye", Vector3(e_.x, maxf(e_.y, 30.0), e_.z + 20.0))
	var D_: Dictionary = G.get("dent", {})
	m.set_shader_parameter("dent", Vector4(D_["at"].x, D_["at"].y, D_["t"], (1.0 if b.eye == "stuck" else maxf(0.0, 1.0 - 3.0 * float(b.eye_t))) if b.eye in ["stuck", "up"] else 0.0) if not D_.is_empty() else Vector4(0, 0, 9, 0))
	m.set_shader_parameter("dent_by", Vector2({"wood": 0.35, "stone": 0.0}.get(D_.get("in", "flesh"), 1.0), _tugs(b) if b.eye == "stuck" else 0.0))
	if won:
		# (across, toward us: where it falls; how far it has run; how high it stands)
		m.set_shader_parameter("spilt", _spilt())
		m.set_shader_parameter("strokes", FenWater.strokes())
		m.set_shader_parameter("fall", _strikes())
		m.set_shader_parameter("lip", _lip())
		m.set_shader_parameter("t", G["t"])
	else:
		m.set_shader_parameter("spilt", Vector4.ZERO)


static func _belly_low(c: CanvasItem) -> void:
	if G.is_empty() or Inside.now.is_empty() or not G.has("fed"):
		return
	var f = G["f"]
	c.material = Anew.material()
	var mid: Vector2 = Inside.middle(G["S"]) * 2.0 + Vector2(0, G["tip"])
	var dry_: bool = f.mode != "won" or float(G["end"]) < BURSTS
	# (the pieces of his platform lie in his flesh, in the very picture of the room: tools/eye3d/belly.py `slab`)
	for i in G["fed"]["kinds"].size() if dry_ else 0:
		_blot(c, mid + Inside.on(STANDS_[i], maxf(B.ground(STANDS_[i]), f.belly.level)) * 2.0, Vector2(92, 34), 0.55)
	for q in f.belly.men if f.belly != null and dry_ else []:
		_blot(c, mid + Inside.on(q.p, maxf(B.ground(q.p), f.belly.level)) * 2.0, Vector2(27, 11), 0.62)
	if f.belly != null and f.mode == "belly":
		var h_: Vector2 = B.to_px(G["hero"])
		_blot(c, mid + Inside.on(h_, maxf(B.ground(h_), f.belly.level)) * 2.0, Vector2(19, 8), 0.66)
	if f.belly != null and f.mode == "belly" and f.belly.eye == "look" and Inside.L.has("e"):
		# (its shade goes round the hall under it)
		var e_: Vector3 = Inside.L["e"]
		_blot(c, mid + Inside.on(Vector2(e_.x, e_.z), maxf(B.ground(Vector2(e_.x, e_.z)), f.belly.level)) * 2.0, Vector2(66, 30), 0.34)
	if f.belly != null and f.mode == "belly" and f.belly.eye in ["aim", "strike"]:
		# (where it will come down: the dark of it, growing)
		var k := clampf(f.belly.eye_t / float(B.CLAPPER["aim"]), 0.0, 1.0) if f.belly.eye == "aim" else 1.0
		_blot(c, mid + Inside.on(f.belly.spot, maxf(B.ground(f.belly.spot), f.belly.level)) * 2.0, Vector2(74, 36) * (0.5 + 0.55 * k), 0.35 + 0.4 * k)
	if G["bl"].get_index() < G["bl"].get_parent().get_child_count() - 1:
		G["bl"].get_parent().move_child.call_deferred(G["bl"], -1)
	Inside.draw({"c": c}, G["S"], f, G["boss"].mgr.hero.world, G["t"])


static func _belly_air(c: CanvasItem) -> void:
	if G.is_empty() or Inside.now.is_empty() or not G.has("fed"):
		return
	c.material = Anew.material()
	Inside.air({"c": c}, G["S"], G["f"])
	c.draw_set_transform_matrix(Transform2D.IDENTITY)
	_gobs_drawn(c)


static func _black(f) -> float:
	if f.mode == "swallow":
		var shut := float(Feast.CLOSE["rise"]) + float(Feast.CLOSE["shut"])
		return sm(shut - 0.12, shut + 0.12, f.ph_t)
	if f.mode == "belly":
		return 1.0 - sm(0.25, 0.9, f.ph_t)
	if f.mode == "won":
		return sm(OUT - 0.55, OUT - 0.1, float(G["end"])) * (1.0 - sm(OUT + 0.05, OUT + 0.4, float(G["end"])))
	return 0.0


static func _dark(c: CanvasItem) -> void:
	c.draw_rect(Rect2(G["mid"] - Vector2(3000, 2200), Vector2(6000, 4400)), Color(0.02, 0.01, 0.03, float(c.get_meta("k", 0.0))))


static func end(_m, _S: Vector2, _f, _was: String, _hero) -> void:
	if G.is_empty():
		return
	G["end"] = 0.0 if _was == "belly" else OUT
	if _f.isle.is_empty():
		_f.isle = {"u": 8.5, "v": 6.0, "ru": 3.3, "rv": 2.7, "k": 1.0}


## HIS END. Within: the eye swells and bursts, the light of it over everything. Without: he hangs open before the island, what is left of his tongue falls, and
## he runs down into the water like wax; the light under it goes out; and the stone he held under comes up again, but for what he bit off.
## (the wound from end to end; what is in it falls; it floods his stomach; it is dark)
const TEARS := 0.36
## (what slides out of it lands)
const LANDS := 0.74
const BURSTS := 0.80
const OUT := 3.4
static func ending(dt: float, hero) -> void:
	var f = G["f"]
	if f == null:
		return
	var was: float = G["end"]
	G["end"] = was + dt
	var e: float = G["end"]
	for q in G.get("says", []):
		if was < float(q[0]) and e >= float(q[0]) and is_instance_valid(G["sfx"]):
			G["sfx"].play(q[1], 0.0)
	if e < OUT + 0.9:
		hero._invuln = maxf(hero._invuln, 0.3)
	# (nothing stands before it: what flew is gone, and what the hero says of it is seen after)
	var said = G["boss"].mgr.main.get("_speech") if is_instance_valid(G["boss"]) else null
	if said != null:
		said.modulate.a = float(e > OUT + 0.6)
	if e < TEARS:
		G["fly"] = []
	# (his blow's sparks and dust, the numbers, the marks on the floor: none of them in his end, till he is gone)
	_clear(e < 8.7)
	if was < TEARS and e >= TEARS and not Inside.now.is_empty():
		hero.kick(9.0)
	if not Inside.now.is_empty():
		# (it takes the hero off their feet)
		hero.ride_lift = maxf(0.0, 2.0 * sin(e * 7.0)) * sm(1.0, 1.4, e)
		# (and carries the hero off, clear of what hangs there, so that they are seen in it)
		var gone_ := (2.6 + 9.0 * (1.0 - sm(LANDS, LANDS + 0.35, e))) * sm(TEARS, TEARS + 0.12, e) * (1.0 - sm(OUT - 0.7, OUT, e)) * dt
		if gone_ > 0.0:
			var now_: Vector2 = F.world_to_stone(G["S"], hero.world.x, hero.world.y)
			if not G.has("carried"):
				# (away from where it comes down, but not where a wall is near)
				var from_: float = 8.5 + float(Inside.L.get("e", Vector3.ZERO).x) / B.TILE
				G["carried"] = 1.0 if now_.x > from_ else -1.0
				if not B.inside(now_ + Vector2(3.2 * float(G["carried"]), 0.0), 0.5):
					G["carried"] = -float(G["carried"])
			var to := now_ + Vector2(float(G["carried"]), 0.42) * gone_
			if B.inside(to, 0.5):
				hero.world = F.stone_to_world(G["S"], to.x, to.y)
	if e >= OUT and not Inside.now.is_empty():
		_out_of_him()
		hero.ride_lift = 0.0
		hero.kick(12.0)
	if e >= OUT and e < OUT + 0.62 and not f.isle.is_empty():
		# (his mouth throws the hero out onto what is left of the stone)
		var x := clampf((e - OUT) / 0.6, 0.0, 1.0)
		# (to one side of where his eye comes down)
		var there := Vector2(f.isle["u"], FRONT_V + 1.0).lerp(Vector2(f.isle["u"] - 1.5, f.isle["v"] + 0.4), x)
		hero.world = F.stone_to_world(G["S"], there.x, there.y)
		hero.ride_lift = (70.0 * (1.0 - x) + 4.0 * 60.0 * x * (1.0 - x)) if x < 1.0 else 0.0
	elif was < OUT + 0.62 and e >= OUT + 0.62:
		hero.ride_lift = 0.0
	G["hero"] = F.world_to_stone(G["S"], hero.world.x, hero.world.y)
	if e > OUT + 4.1 and not f.isle.is_empty():
		f.isle["up"] = clampf((e - OUT - 4.1) / 1.45, 0.0, 1.0)
		if e > OUT + 5.6:
			f.isle = {}
	if e < OUT + 9.0:
		_step(f, dt)


## (his end's sounds: it bursts at 0.42 s, within; without, he melts; the stone comes up again)
static func tells_end(sfx) -> void:
	if G.is_empty():
		return
	var e: float = maxf(0.0, float(G["end"]))
	for q in [[LANDS - 0.26, "eyf_flood"], [BURSTS - 0.2, "eyf_burst"], [OUT + 0.06, "eyf_thrown"], [OUT + 0.30, "eyf_limp"], [OUT + 0.75, "eyf_melt"], [OUT + 4.4, "eyf_stoneup"]]:
		if q[0] >= e:
			G["says"] = G.get("says", []) + [q]
	G["sfx"] = sfx
	# (his heart stands still)
	for p in sfx._voices:
		if p.playing and p.stream != null and ("eyf_stomach" in p.stream.resource_path or "eyf_clench" in p.stream.resource_path):
			p.stop()


## (the sparks, the numbers and the strokes over everybody, put away while his eye is seen to end)
static func _clear(away: bool) -> void:
	if not is_instance_valid(G["boss"]) or (not away and not G.get("cleared", false)):
		return
	G["cleared"] = away
	var fx = G["boss"].mgr.main.get("fx") if G["boss"].mgr.main != null else null
	# (nobody aims at him any more: no ring where he was struck)
	var hand = G["boss"].mgr.main.get("_touch") if G["boss"].mgr.main != null else null
	if away and hand != null and is_instance_valid(hand) and is_same(hand.get("lock"), G["boss"]):
		hand.lock = null
	if hand != null and is_instance_valid(hand):
		hand.modulate.a = 0.0 if away else 1.0
	# (the swamp's midges and dust neither)
	var air_ = G["place"].get("_air") if is_instance_valid(G["place"]) else null
	for n in [fx, air_]:
		if n != null and is_instance_valid(n):
			n.modulate.a = 0.0 if away else 1.0



## Where his eye ends: lifted a little from where it lay, clear of the floor; and how near the picture goes to it (act1/stone.gd), 0 to 1.
static func _last_at() -> Vector3:
	return (Inside.L.get("e", Vector3(0, 60, 0)) as Vector3) * (UNIT / B.TILE) + Vector3(0, 58.0 * sm(0.0, 0.12, float(G["end"])) + 44.0 * sm(0.10, TEARS + 0.06, float(G["end"])), 0)


static func near() -> float:
	if G.is_empty() or Inside.now.is_empty() or float(G["end"]) < 0.0:
		return 0.0
	# (and back again as it gushes, so that all of his floor is seen)
	return sm(0.0, 0.22, float(G["end"])) * (1.0 - 0.85 * sm(BURSTS - 0.04, BURSTS + 0.8, float(G["end"])))


static func near_at() -> Vector2:
	# (so that where it lands is seen too)
	return G["mid"] + on(_last_at()) + Vector2(0, 92.0 * sm(0.0, 0.3, float(G["end"])))


## How high what was in his eye stands in him now, his own measure.
static func tide() -> float:
	return 15.0 * sm(1.6, 2.7, float(G["end"]))


static func _bursts(_f) -> void:
	var e: float = G["end"]
	var K := UNIT / B.TILE
	var root := (Inside.GULLET + Vector3(0, 0, -16)) * K
	var at := _last_at()
	# (ONE WOUND: the slit tears on down through the white; then his iris is gone, a round torn hole, and one heavy fall out of it; the lids sink to half over it)
	# (torn open by 0.24; the round hole, dark; then what is in it comes up, a drop, and grows, till it runs over)
	var k := int(e / 0.08) if e < 0.24 else (3 if e < 0.33 else (4 if e < 0.41 else (5 if e < BURSTS else 6 + int((e - BURSTS) / 0.17))))
	# (it is torn back and up as it bursts; empty, it falls onto the slab)
	var low := 96.0 * pow(clampf((e - BURSTS - 0.05) / 0.5, 0.0, 1.0), 1.8)
	at.y = maxf(at.y - low, tide() * K + 6.0)
	_tongue(at + Vector3(0, 6.0 - 40.0 * sm(BURSTS - 0.12, BURSTS + 0.1, e), -30), root, 0.5 - 0.3 * sm(BURSTS, BURSTS + 0.5, e), 0.0, 1.0, -300.0)
	put("great", "peel", mini(11, k), at, 2000.0)
	# WHAT WAS IN IT: one thick lobe slides out of the wound, sags, tears, lands; from there it runs out over all his floor (`_lip`)
	if e >= TEARS and e < 2.6:
		var n: Flat = _flat("gush", "eye_feast_gush")
		var fall: float = (at.y - _last_floor() * K) * C30 * DOT + 23.0
		var x := clampf((e - TEARS) / (LANDS - TEARS), 0.0, 2.0)
		n.position = G["mid"] + Vector2(0, G["tip"]) + on(at) + Vector2(1.0, 15.0)
		n.position = Vector2(n.position.x, n.position.y).round()
		n.box = Rect2(-190, -20, 380, fall + 110.0)
		# (at first before all that stands there; the bag, as it falls, lies on what has run out of it)
		n.z_index = 1 if e < BURSTS + 0.24 else 0
		for q in [["t", e], ["wide", (25.0 + 5.0 * sm(0.0, 0.6, x)) * (1.0 - 0.25 * sm(1.0, 1.8, e))], ["fall", fall], ["head", 1.1 * pow(x, 2.1) if x < 1.0 else 1.1], ["thin", sm(LANDS + 0.14, BURSTS + 0.6, e)], ["tail", 1.1 * sm(BURSTS + 0.26, BURSTS + 0.62, e)], ["gone", sm(2.2, 2.58, e)], ["open", sm(0.45, 1.25, x)], ["lies", (62.0 if _last_floor() > 3.0 else 0.0) * sm(LANDS - 0.03, LANDS + 0.20, e)], ["hard", _strikes()], ["rim", 1.0 - sm(1.2, 1.6, e)], ["mid", Inside.middle(G["S"]) * 2.0 + Vector2(0, G["tip"]) - n.position]]:
			n.material.set_shader_parameter(q[0], q[1])
		if e > LANDS and e < 1.2 and randf() < 0.5:
			drops(at + Vector3(0, 14.0 - fall / (C30 * DOT), 30.0), 1, 70.0, 150.0, 1)
	_shins(K)
	# (his light has run out of him: it comes from the floor now)
	if e > LANDS - 0.1:
		G["lamp"] = Vector4(at.x, tide() * K + 16.0, at.z + 70.0, 1.1 * sm(LANDS - 0.1, LANDS + 0.4, e))
		G["lamp_n"] = G["frame"]


## (a sheet with a shader of its own among what stands)
class Flat extends Node2D:
	var used := 0
	var own = null
	var box := Rect2():
		set(v):
			if v != box:
				box = v
				queue_redraw()
	func _draw() -> void:
		draw_rect(box, Color.WHITE)


static func _flat(name: String, shader: String) -> Flat:
	var n = G["pics"].get(name)
	if n == null:
		n = Flat.new()
		n.material = ShaderMaterial.new()
		n.material.shader = load("res://scripts/act1/%s.gdshader" % shader)
		n.material.set_shader_parameter("grain", Anew.material().get_shader_parameter("grain"))
		n.material.set_shader_parameter("strokes", FenWater.strokes())
		n.set_meta("mon", true)
		G["stands"].add_child(n)
		G["pics"][name] = n
	n.used = G["frame"]
	n.visible = true
	return n


## (how high the slab stands under his eye)
static func _last_floor() -> float:
	var e: Vector3 = Inside.L.get("e", Vector3.ZERO)
	return maxf(B.ground(Vector2(e.x, e.z)), 0.0)


## WHAT STANDS IN IT STANDS IN IT: over the foot of the slabs, the cart, the drowned, the hero the same amber once more, with a light line where it meets them.
static func _shins(K: float) -> void:
	var lv := tide()
	if lv < 1.0:
		return
	var mid: Vector2 = Inside.middle(G["S"]) * 2.0 + Vector2(0, G["tip"])
	var deep := lv * 2.0 * C30 * 0.52
	var all: Array = []
	for k in G["pics"]:
		var n = G["pics"][k]
		if not n is Pic or not n.visible or n.tex == null or not (k.begins_with("ate") or k.begins_with("man")):
			continue
		var foot: Vector2 = n.position + n.at + Vector2(n.src.size.x * (0.40 if k.begins_with("ate") else 0.5), n.src.size.y)
		if n.scale.x < 0.0:
			foot.x = n.position.x - (n.at.x + n.src.size.x * 0.5)
		var wide: float = n.src.size.x * 0.36 if k.begins_with("ate") else 24.0
		if k.begins_with("man"):
			foot.x = n.position.x
		all.append([k, foot - Vector2(0, wide * 0.30), Vector2(wide, wide * 0.30), deep + (7.0 if k.begins_with("ate") else 2.0), n.position.y + 1.0, 3.0])
	var h_: Vector2 = G["mid"] + Vector2(0, G["tip"]) + on(W(G["hero"].x, G["hero"].y))
	all.append(["hero", h_ - Vector2(0, 1), Vector2(26.0, 8.0), deep + 3.0, h_.y + 2.0, 2.0])
	# (and mirrored in it: dark, brown, torn by its lines)
	if G.get("amir") == null or not is_instance_valid(G["amir"]):
		G["amir"] = Node2D.new()
		G["bl"].add_child(G["amir"])
	for k in G["pics"].keys():
		var n = G["pics"][k]
		if not n is Pic or not n.visible or not (k.begins_with("ate") or k.begins_with("man")):
			continue
		var of_: String = {"a": "wreck", "m": "drowned"}[k[0]]
		twin(n, n.position.y + n.at.y + n.src.size.y - deep - 5.0, float(held[of_].get("row", 0.0)), 130.0, G["t"], G["amir"])
		if n.has_meta("twin"):
			var w_: Pic = n.get_meta("twin")
			w_.material.set_shader_parameter("sunk_in", Vector4(0.30, 0.140, 0.070, 0.58))
			if w_.own != null:
				w_.own.set_shader_parameter("bare", 1.0)
	for q in all:
		var n: Flat = _flat("shin_" + str(q[0]), "eye_feast_shin")
		var c: Vector2 = (q[1] as Vector2).round()
		var r: Vector2 = q[2]
		n.position = Vector2(c.x, roundf(q[4]))
		n.box = Rect2(-r.x, c.y - n.position.y - r.y - deep - 8.0, 2.0 * r.x, 2.0 * r.y + deep + 16.0)
		for x in [["mid", mid], ["foot", Vector4(c.x, c.y, r.x, r.y)], ["deep", float(q[3])], ["square", q[5]], ["spilt", _spilt()], ["fall", _strikes()], ["t", G["t"]]]:
			n.material.set_shader_parameter(x[0], x[1])


## How hard the gush still strikes what it made.
static func _strikes() -> float:
	return 0.15 + 1.1 * sm(LANDS - 0.05, LANDS + 0.1, float(G["end"])) * (1.0 - sm(1.4, 2.7, float(G["end"])))


## How far it has run over his floor, 0 to 1: fast where it lands, slower and slower.
static func _runs() -> float:
	return 1.0 - pow(1.0 - clampf((float(G["end"]) - LANDS) / 1.75, 0.0, 1.0), 1.35)


## How high its front stands: knee-high to the hero; at his walls it lies down.
static func _lip() -> float:
	var e: float = G["end"]
	return 17.0 * sm(LANDS, LANDS + 0.10, e) * (1.0 - sm(LANDS + 1.1, LANDS + 1.9, e))


static func _spilt() -> Vector4:
	var at: Vector3 = _last_at() / (UNIT / B.TILE)
	return Vector4(at.x, at.z, 760.0 * _runs(), tide())


## HE IS DEAD. His mouth gives up the hero and all the gold that was in him; his light goes down and out; his halves sag away from each other, and he runs down into the water in strands, like wax.
## His tongue hangs out of his throat over the edge of what is left of the stone, the empty eye on its end; it goes with him.
static func _melts(f, dt: float) -> void:
	var e: float = float(G["end"]) - OUT
	G["wax"] = 0.0
	if f.isle.is_empty() or e > 4.3:
		return
	var isle := Vector2(f.isle["u"], f.isle["v"])
	if not f.isle.has("whole"):
		f.isle["whole"] = true
		Stone.island(isle, Vector2(f.isle["ru"], f.isle["rv"]))
		_props(false)
	var x := W(isle.x, 0.0).x
	var z := _near_by(60.0) - 8.0
	var at := Vector3(x, 0.0, z)
	var goes := pow(clampf((e - 2.9) / 1.4, 0.0, 1.0), 1.5)
	if e < 0.75:
		put("him", "gape", fmod(G["t"] * 5.0, 8.0), at + Vector3(0, -8.0 * sm(0.0, 0.7, e), 0))
	else:
		G["wax"] = sm(0.95, 5.1, e)
		put("him", "melt", minf(6.99, (e - 0.75) / 3.5 * 6.0), at - Vector3(0, 8.0 + 80.0 * goes, 0))
	# --- what was in him comes out with the hero ---
	if not f.isle.has("gave") and e > 0.18:
		f.isle["gave"] = true
		G["tip_v"] = float(G["tip_v"]) - 90.0
		for i in 190:
			var q_ := pow(randf(), 0.7)
			if G["drops"].size() < 320:
				G["drops"].append({"p": at + Vector3(randf_range(-70, 70), randf_range(20, 90), randf_range(20, 90)), "v": Vector3(randf_range(-300, 300) * q_, randf_range(160, 640) * q_, randf_range(60, 470) * q_), "r": 1.2 + 3.4 * pow(randf(), 1.6), "t": 0.0, "c": 1})
	if e > 0.75 and e < 4.1:
		# (it drips off him wherever he stands, and rings run out from it)
		var wide := lerpf(250.0, 190.0, goes)
		for i in 3 if e < 3.4 else 1:
			var s_ := -1.0 if randf() < 0.5 else 1.0
			if G["drops"].size() < 200:
				G["drops"].append({"p": at + Vector3(s_ * randf_range(70.0, wide), randf_range(30.0, 170.0) * (1.0 - goes), randf_range(-20.0, 90.0)), "v": Vector3(0, -30.0, 0), "r": 1.0 + 1.8 * pow(randf(), 2.0), "t": 0.0, "c": 0 if randf() < 0.75 else 1})
		if int(e * 5.0) != int((e - dt) * 5.0):
			ring(at + Vector3((-1.0 if randf() < 0.5 else 1.0) * randf_range(90.0, 220.0), 0, randf_range(10.0, 90.0)), randf_range(18.0, 46.0), 0.85, 0.0, true)
		if int(e * 1.7) != int((e - dt) * 1.7):
			ring(at + Vector3(0, 0, 10.0), 200.0, 0.9)
	# --- his light: it goes down in his throat, flickers, and is out ---
	var w := 0.95 * (1.0 - sm(0.5, 2.3, e)) * (1.0 - 0.28 * h(floorf(e * 11.0), 3.0) * sm(0.6, 1.0, e))
	G["lamp"] = Vector4(at.x, lerpf(150.0, -30.0, sm(0.3, 2.3, e)), at.z + 20.0, w)
	G["lamp_n"] = G["frame"]
	# --- the dead tongue, and the empty eye ---
	var slides := sm(1.9, 3.6, e)
	var down_ := 230.0 * sm(2.3, 4.1, e)
	var foot := at + Vector3(4.0, -down_, 6.0)
	var lies := W(isle.x + 2.0, isle.y - 1.1, 15.0)
	var edge := W(isle.x + 0.8, isle.y - 3.7, 15.0)
	var eye_ := lies.lerp(edge, slides)
	# (over the edge it goes, and under)
	eye_.z -= 60.0 * sm(0.70, 1.0, slides)
	eye_.y -= 150.0 * sm(0.78, 1.0, slides)
	eye_.y += 44.0 * pow(maxf(0.0, 1.0 - e / 0.34), 2.0) + 7.0 * absf(sin(e * 11.0)) * exp(-e * 4.0)
	# (limp: no higher out of his throat than its own thickness, then it lies in the water, one loose bend, and up over the edge by its own weight at both ends)
	var rim := W(isle.x + 0.6, isle.y - 2.75)
	rim = Vector3(lerpf(rim.x, eye_.x, 0.35), lerpf(26.0, minf(26.0, eye_.y + 14.0), sm(0.5, 0.95, slides)), minf(rim.z, eye_.z - 12.0) - 8.0)
	var limp := 4.0 * sin(e * 8.0) * exp(-e * 2.2)
	var Q := [foot + Vector3(0, -84, 0), foot + Vector3(-2, -30, 4), foot + Vector3(-12, 24 + limp, 22), foot + Vector3(-34, 34 + limp, 62), Vector3(at.x - 62.0, -16.0 - 0.5 * down_, lerpf(at.z + 60.0, rim.z, 0.48)), Vector3(lerpf(at.x - 62.0, rim.x, 0.62), -6.0 - 0.35 * down_, lerpf(at.z + 60.0, rim.z, 0.82)), rim, eye_ + Vector3(0, 4.0, -14.0)]
	if foot.y > -225.0 and eye_.y > SEA - 120.0:
		_tongue_along(Q, 26.0)
	if eye_.y > SEA - 36.0:
		put("great", "peel", 12 if e < 0.62 else (13 if e < 0.78 else 14), eye_, eye_.z + 40.0, false, 1.0, false, (eye_.y - SEA) * C30 * DOT if eye_.y < 8.0 else INF)
