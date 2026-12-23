## WHAT LIVES IN THE PAINTED RIVER of the pyramid's floor (src/art/pyramid_river.ts painted it; pyramid_floor.gd makes this and steps it), and the light
## that is there before the beam. Nothing here hurts anybody.
##   THE FISH: flat in the floor, a school every five tiles. They shoot away from his steps and gather again behind him. They keep to painted
##     water (water.bin.gz: four squares to a tile each way). THE CROCODILE: once a laying it swims along under him for some ten tiles and is
##     gone under the bank. All of them ONE MultiMesh (MOST at once), their picture numbers as the ground's is, lit as the ground is.
##   THE LONG SHADOWS: whoever stands near the beam, or a bowl of fire, has one, hard, away from it: one MultiMesh (CASTS).
##   THE SHAFTS through the slots high in the wall: one mesh for all of them. THE BOWLS OF FIRE on the piers: eight pictures of a flame.
## (What the shafts and the bowls lay on floor and wall is in the ground's own picture.)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const MOST := 90
const CASTS := 30
const IN_SCHOOL := 4
const NEAR := 14.0
const SCARED := 1.75
const KINDS := ["tilapia", "mullet", "perch"]
var F
var _at := {}
var _wet := PackedByteArray()
var _w := 0
var _h := 0
var _swim: MultiMesh
var _casts: MultiMesh
var _schools: Array = []
var _flames: Array = []
var _t := 0.0
var _croc := {"is": "waits", "s": 0.0, "side": 0.0, "f": Vector2.ZERO}


func _init(on) -> void:
	F = on
	_w = int(F.land["w"]) * 4
	_h = int(F.land["h"]) * 4
	_wet = FileAccess.get_file_as_bytes(F.DIR + "water.bin.gz").decompress(ceili(_w * _h / 8.0), FileAccess.COMPRESSION_GZIP)
	_at = F._json("swim")
	_lay_swim()
	_lay_casts()
	_lay_shafts()
	_lay_fires()


const SWIM := """
shader_type canvas_item;
render_mode unshaded;
%s
varying vec2 world;
varying vec2 uv;
varying flat vec4 rect;
varying flat vec4 what;
void vertex() {
	what = COLOR;
	rect = INSTANCE_CUSTOM;
	uv = VERTEX;
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
void fragment() {
	// (it swims: its tail swings, its head hardly)
	float y = uv.y + 0.16 * sin(what.g + uv.x * 5.0) * (1.0 - uv.x) * (1.0 - uv.x);
	vec4 c = texture(TEXTURE, (floor(rect.xy + vec2(uv.x, y) * rect.zw) + 0.5) * TEXTURE_PIXEL_SIZE);
	vec2 w = floor(world) + 0.5;
	vec2 q = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	// (under the bank: what is past the water's edge of a passage)
	float over = what.b > 1000.0 ? abs(q.x - what.b + 2000.0) : (what.b > 0.0 ? abs(q.y - what.b) : 0.0);
	float v = clamp(c.g * 255.0 / 28.0 + what.r + lit(vec3(q, 0.0), vec3(0.0, 0.0, 1.0)), 0.0, 8.0);
	COLOR = vec4(texelFetch(tones, ivec2(int(v + 0.5), int(c.r * 255.0 / 8.0 + 0.5)), 0).rgb, y < 0.0 || y > 1.0 || over > 1.66 ? 0.0 : c.a * what.a);
}
"""
## A body's shadow: two legs, its trunk, its head (VERTEX.x across, .y from its feet).
const CAST := """
shader_type canvas_item;
render_mode unshaded;
varying vec2 at;
varying flat vec4 what;
void vertex() { at = VERTEX; what = COLOR; }
void fragment() {
	float u = abs(at.x - 0.5);
	float h = at.y;
	bool on = h < 0.42 ? (u > 0.07 - h * 0.1 && u < 0.3) : (h < 0.8 ? u < 0.38 - max(0.0, h - 0.66) * 1.4 : length(vec2(u, (h - 0.88) * 1.9)) < 0.2);
	COLOR = vec4(0.055, 0.055, 0.20, on ? what.a : 0.0);
}
"""
const SHAFT := """
shader_type canvas_item;
render_mode blend_add, unshaded;
varying vec2 at;
varying vec2 px;
void vertex() { at = UV; px = VERTEX; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	float now = mod(TIME, 600.0);
	vec2 c = floor(vec2(px.x + sin(px.y * 0.02 + now * 0.4) * 5.0, px.y - now * 7.0) / 2.0);
	float mote = r2(c) > 0.9935 ? 0.5 : 0.0;
	COLOR = vec4(vec3(1.0, 0.88, 0.62) * (0.17 + mote) * (at.y > 0.8 ? 0.72 : 1.0), 1.0);
}
"""


static func _many() -> MultiMesh:
	var m := MultiMesh.new()
	m.transform_format = MultiMesh.TRANSFORM_2D
	m.use_colors = true
	m.use_custom_data = true
	return m


func _show(m: MultiMesh, mat: ShaderMaterial, tex: Texture2D = null) -> void:
	var n := MultiMeshInstance2D.new()
	n.multimesh = m
	n.material = mat
	n.texture = tex
	F._ground.add_child(n)


func wet(p: Vector2) -> bool:
	var x := floori(p.x * 4.0)
	var y := floori(p.y * 4.0)
	if x < 0 or y < 0 or x >= _w or y >= _h:
		return false
	var k := y * _w + x
	return (_wet[k >> 3] >> (k & 7)) & 1 == 1


static func _way(f: Vector2) -> Vector2:
	return Vector2((f.x - f.y) * 32.0, (f.x + f.y) * 16.0)


# --- the fish ---

func _lay_swim() -> void:
	_swim = _many()
	_swim.mesh = F._quad()
	_swim.instance_count = MOST
	_show(_swim, F._mat(SWIM, true), load(F.SHARED + "swim.png"))
	var n := 0
	for q in F.land["schools"]:
		var S := {"at": Vector2(q[0], q[1]), "f": Vector2(q[2], q[3]), "fish": [], "own": 0.0}
		S["own"] = lamp(S["at"])
		for i in IN_SCHOOL:
			var o := Vector2.from_angle(i * 2.4 + n) * 0.5 * sqrt(float(i)) * Vector2(1.7, 0.75)
			if absf(S["f"].y) > 0.5:
				o = Vector2(o.y, o.x)
			S["fish"].append({"o": o, "p": S["at"] + o, "v": Vector2.ZERO, "f": S["f"], "ph": float(i) * 1.7, "far": 0.0, "k": KINDS[(n + (1 if i == 3 else 0)) % 3]})
		_schools.append(S)
		n += 1


func _swims(dt: float) -> void:
	var h: Vector2 = F.hero.world
	var n := 0
	for S in _schools:
		var near: float = S["at"].distance_squared_to(h)
		if near > NEAR * NEAR:
			continue
		for q in S["fish"]:
			if n >= MOST - 1:
				break
			_fish(S, q, h, dt)
			_put(n, q["k"], q["p"], q["f"], Color(S["own"], q["ph"], -1.0, 1.0))
			n += 1
	n = _crocodile(n, h, dt)
	_swim.visible_instance_count = n


func _fish(S: Dictionary, q: Dictionary, h: Vector2, dt: float) -> void:
	var p: Vector2 = q["p"]
	var v: Vector2 = q["v"]
	var off := p - h
	var goal: Vector2 = S["at"] + q["o"] + S["f"] * 0.22 * sin(_t * 0.7 + q["ph"])
	if off.length() < SCARED:
		# (off like a shot, up or down the water rather than across it)
		var a := off.normalized() if off.length() > 0.02 else S["f"] as Vector2
		var go: Vector2 = S["f"] * (1.0 if a.dot(S["f"]) >= 0.0 else -1.0)
		v = v.lerp((a + go * 0.9).normalized() * 7.5, minf(1.0, dt * 16.0))
		if q["far"] <= 0.0:
			F._say("fish")
		q["far"] = 0.7
	elif q["far"] > 0.0:
		q["far"] -= dt
		v *= pow(0.06, dt)
	elif goal.distance_to(h) < SCARED + 0.7:
		v *= pow(0.05, dt)
	else:
		v = v.lerp((goal - p).limit_length(1.0) * 1.7, minf(1.0, dt * 3.0))
	var to := p + v * dt
	if not wet(to + v.normalized() * 0.22):
		var free := false
		for a in [0.7, -0.7, 1.4, -1.4, 2.4]:
			var u: Vector2 = v.rotated(a)
			if wet(p + u * dt + u.normalized() * 0.22):
				v = u
				free = true
				break
		if not free:
			v = Vector2.ZERO if wet(p) else (S["at"] - p).limit_length(1.0) * 3.0
		to = p + v * dt
	q["v"] = v
	q["p"] = to
	var sp := v.length()
	q["ph"] = fmod(q["ph"] + dt * (2.5 + sp * 6.0), TAU)
	var look: Vector2 = v / sp if sp > 0.3 else S["f"]
	q["f"] = (q["f"] as Vector2).slerp(look, minf(1.0, dt * (14.0 if sp > 2.0 else 3.0))).normalized() if (q["f"] as Vector2).dot(look) > -0.98 else (q["f"] as Vector2).rotated(0.3)


## One of them in the floor: `f` the way its nose points; its back always up the picture.
func _put(n: int, k: String, p: Vector2, f: Vector2, c: Color) -> void:
	var r: Array = _at[k]
	var g := Vector2(-f.y, f.x)
	if g.x + g.y < 0.0:
		g = -g
	var a := _way(f) * float(r[2]) / 32.0
	var b := _way(g) * float(r[3]) / 32.0
	_swim.set_instance_transform_2d(n, Transform2D(a, b, Iso.to_screen(p.x, p.y) - (a + b) / 2.0))
	_swim.set_instance_custom_data(n, Color(r[0], r[1], r[2], r[3]))
	_swim.set_instance_color(n, c)


# --- the crocodile ---

const CROC_FAST := 7.2
func _crocodile(n: int, h: Vector2, dt: float) -> int:
	var L: Array = F.land["croc"]
	var a := Vector2(L[0], L[1])
	var long := a.distance_to(Vector2(L[2], L[3]))
	var f := (Vector2(L[2], L[3]) - a) / long
	var g := Vector2(f.y, f.x).abs()
	var s := (h - a).dot(f)
	var o := (h - a).dot(g)
	match _croc["is"]:
		"gone":
			return n
		"waits":
			if absf(o) > 2.4 or s < 1.2 or s > long - 1.2:
				return n
			_croc["is"] = "comes"
			# (out from under the bank behind him, whichever way he goes)
			_croc["way"] = 1.0 if s < long / 2.0 else -1.0
			_croc["s"] = s - 3.0 * _croc["way"]
			_croc["side"] = 3.0
			_croc["gone"] = 0.0
			F._say("the crocodile")
			F.main.sfx.play("f1_stone", -14.0)
	var w: float = _croc["way"]
	var leaves: bool = _croc["is"] == "leaves"
	var want := clampf(s - _croc["s"] + 0.5 * w, -CROC_FAST * dt, CROC_FAST * dt)
	if leaves:
		want = w * 3.4 * dt
	elif want * w < 0.0:
		# (never backwards: it lies there under him)
		want = 0.0
	var side := move_toward(_croc["side"], -3.4 if leaves else o * 0.7, (3.0 if not leaves else 2.2) * dt)
	var go: Vector2 = f * want + g * (side - _croc["side"])
	_croc["s"] += want
	_croc["side"] = side
	_croc["gone"] += dt
	if not leaves and (_croc["gone"] > 9.0 or absf(o) > 3.0 or (_croc["s"] > long - 1.0 if w > 0.0 else _croc["s"] < 1.0)):
		_croc["is"] = "leaves"
	elif leaves and side <= -3.3:
		_croc["is"] = "gone"
	var look := f * w
	if go.length() > 0.004:
		look = go.normalized()
	_croc["f"] = look if _croc["f"] == Vector2.ZERO else (_croc["f"] as Vector2).lerp(look, minf(1.0, dt * 6.0)).normalized()
	_croc["ph"] = fmod(_croc.get("ph", 0.0) + dt * (3.0 + go.length() / maxf(dt, 0.001) * 1.6), TAU)
	var mid: float = L[1] if absf(f.x) > 0.5 else L[0] + 2000.0
	var p: Vector2 = a + f * _croc["s"] + g * side
	_put(n, "crocodile", p, _croc["f"], Color(0.2, _croc["ph"], mid, 1.0))
	return n + 1


# --- the light that is there ---

## What the bowls and shafts lay on the floor at `p` (as the bake has it: pyramid_river.ts lamp).
func lamp(p: Vector2) -> float:
	var v := 0.0
	for q in F.land["fires"]:
		var d := p.distance_to(Vector2(q[0], q[1]))
		v = maxf(v, 2.9 if d < 1.15 else (1.9 if d < 2.1 else (1.05 if d < 3.4 else (0.45 if d < 5.0 else 0.0))))
	return v


func _lay_shafts() -> void:
	var S: Dictionary = F.land["shaft"]
	var V := PackedVector2Array()
	var U := PackedVector2Array()
	for q in F.land["shafts"]:
		var y: bool = q[2] == "y"
		var P := PackedVector2Array()
		for s in [-1.0, 1.0]:
			for z in [-0.24, 0.24]:
				var a := Vector2(q[0] + s * 0.2, q[1]) if y else Vector2(q[0], q[1] + s * 0.2)
				P.append(Iso.to_screen(a.x, a.y) - Vector2(0, (float(S["up"]) + z) * F.ZPX))
			for d in [S["near"], S["far"]]:
				var b := Vector2(q[0] + s * float(S["half"]), q[1] + d) if y else Vector2(q[0] + d, q[1] + s * float(S["half"]))
				P.append(Iso.to_screen(b.x, b.y))
		var H := Geometry2D.convex_hull(P)
		var top := H[0].y
		var low := H[0].y
		for p in H:
			top = minf(top, p.y)
			low = maxf(low, p.y)
		for i in range(1, H.size() - 2):
			for p in [H[0], H[i], H[i + 1]]:
				V.append(p)
				U.append(Vector2(0, (p.y - top) / (low - top)))
	if V.is_empty():
		return
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_TEX_UV] = U
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var n := MeshInstance2D.new()
	n.mesh = m
	n.material = F._mat(SHAFT)
	n.z_index = 1
	F.add_child(n)


func _lay_fires() -> void:
	for q in F.land["fires"]:
		F._put("bowl_" + str(q[2]), q[0], q[1], 0.0)
		var s: Sprite2D = F._put("flame0", q[0], q[1], 0.02)
		_flames.append({"s": s, "at": Vector2(q[0], q[1]), "in": randf() * 0.1, "i": randi() % 8})


func _burn(dt: float) -> void:
	for q in _flames:
		if q["at"].distance_squared_to(F.hero.world) > 700.0:
			continue
		q["in"] -= dt
		if q["in"] > 0.0:
			continue
		q["in"] = 0.085
		q["i"] = (int(q["i"]) + 1 + randi() % 6) % 8
		F._swap(q["s"], "flame%d" % q["i"], q["at"].x, q["at"].y, 0.02)
		q["s"].offset.y -= roundf(float(F.land["fire_up"]) * F.ZPX)


# --- the long shadows ---

func _lay_casts() -> void:
	_casts = _many()
	_casts.mesh = F._quad()
	_casts.instance_count = CASTS
	_show(_casts, F._mat(CAST))


const REACH := 4.4
func _cast() -> void:
	var h: Vector2 = F.hero.world
	var L: Array = [[h, 0.3]]
	for m in F.monsters.list:
		if L.size() >= CASTS:
			break
		if is_instance_valid(m) and not m.dead and m.kind != "tomb_scarab" and m.world.distance_squared_to(h) < 130.0 and not m.get_meta("row_hidden", false):
			L.append([m.world, m.r])
	var n := 0
	for q in L:
		var p: Vector2 = q[0]
		var from := Vector2.INF
		var d := REACH
		for s in F._segs:
			if not s[2]:
				continue
			var c := Geometry2D.get_closest_point_to_segment(p, Vector2(s[0].x, s[0].y), Vector2(s[1].x, s[1].y))
			if c.distance_to(p) < d:
				d = c.distance_to(p)
				from = c
		var k := 0.5
		if from == Vector2.INF:
			d = 3.4
			k = 0.36
			for f in F.land["fires"]:
				var c := Vector2(f[0], f[1])
				if c.distance_to(p) < d:
					d = c.distance_to(p)
					from = c
		if from == Vector2.INF or d < 0.3:
			continue
		var away := (p - from) / d
		var long := 1.0 + d * 0.8
		var go := 0.3
		while go < long and F._open(p + away * go):
			go += 0.2
		if go < 0.6:
			continue
		var wide := away.orthogonal() * (0.62 + float(q[1]) * 0.7)
		var a := _way(wide)
		var b := _way(away * minf(go, long))
		_casts.set_instance_transform_2d(n, Transform2D(a, b, Iso.to_screen(p.x, p.y) - a / 2.0))
		_casts.set_instance_color(n, Color(1, 1, 1, k * clampf((REACH - d) / 1.2, 0.0, 1.0)))
		n += 1
	_casts.visible_instance_count = n


func step(dt: float) -> void:
	_t += dt
	_swims(dt)
	_cast()
	_burn(dt)
