## THE FOREMAN'S CLEARING (foreman.gd; `--camp=1 --foreman=1 --place=foremanground`): the camp's floor (logcamp.gd) with its own ground and SIX STANDING GIANTS in it.
## One is sawn through and goes over (`fell`): its shade lies two seconds where it will lie, then it is down in 0.72; THE TRUNK STAYS, a wall as high as the hero's chest,
## three at most; the oldest is dragged off by creepers. A blade stops at it (`first_wood`), or, drawn taut by two, goes through it (`halve`).
## Its pictures: assets/foremanground/ (tools/foreman_ground2.ts), cut in upright strips, each of a lying trunk's strips standing at its own depth.
extends "res://scripts/jungle/logcamp.gd"

const Gear := preload("res://scripts/jungle/foreman_gear.gd")
const Marks := preload("res://scripts/jungle/foreman_marks.gd")
const Boss := preload("res://scripts/jungle/foreman.gd")
const Cine := preload("res://scripts/boss_cines/camp_foreman.gd")
const GD := "res://assets/foremanground/"
const TILE := 45.2548
## Six ways they go: right and toward the eye.
const MOST := 3
## (how much of a trunk is a wall; how far off its middle one is kept, tiles)
const SOLID := 0.64
const THICK := 0.62
const FELL_SIGN := 2.0
const FELL_FALLS := 0.72
## THE ONE KEPT FOR HIS END: he never saws it before.
const KEPT := 2
const TREE_LOOK := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
uniform float thin = 0.0;
uniform float from_y = -70.0;
// (an opening round whoever is behind the leaves of one that lies: x, y, how far it is open)
uniform vec3 hole_a = vec3(0.0);
uniform vec3 hole_b = vec3(0.0);
uniform float dots = 1.0;
varying flat vec4 tint;
varying float up;
varying vec2 at;
void vertex() { tint = COLOR; up = VERTEX.y; at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float open(vec3 h) { return h.z * smoothstep(1.0, 0.62, length((at - h.xy) / dots / vec2(112.0, 92.0))); }
void fragment() {
	int i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);
	if (i == 0) discard;
	float k = max(up < from_y ? thin : 0.0, max(open(hole_a), open(hole_b)));
	if (k > 0.0) {
		ivec2 q = ivec2(FRAGCOORD.xy) % 4;
		int b = (q.x ^ q.y) * 4 / 1 + q.y * 2 + (q.x & 1);
		float d = fract(float(b) * 0.137 + float(q.x * 7 + q.y * 3) / 16.0);
		if (d < k) discard;
	}
	float gone = tint.a;
	if (gone < 0.99) { ivec2 q = ivec2(FRAGCOORD.xy) % 4; if (float((q.x * 5 + q.y * 7) % 16) / 16.0 > gone) discard; }
	COLOR = vec4(texelFetch(inks, ivec2(i, 0), 0).rgb * tint.rgb, 1.0);
}
"""

var G := {}
var trees: Array = []
var boss = null
var marks: Node2D
var _sh: Node2D
var _order := 0
var _tx := {}
var _shaft: Node2D
var _dark: Node2D
var light := 0.0
var light_at := Vector2.ZERO
## (for the checks)
var cut_down := 0
var _path: Array = []


func _pic(name: String) -> Texture2D:
	if not _tx.has(name):
		var b := FileAccess.get_file_as_bytes(GD + name + ".bin")
		var w := b.decode_u32(0)
		var h := b.decode_u32(4)
		_tx[name] = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE)))
	return _tx[name]


func _matter(name: String, code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	m.set_shader_parameter("inks", load(GD + name + "_inks.png"))
	return m


## (main.gd _build: the floor's monsters before they are made) HIS WORDS, as every boss has them, new each visit; `--words=none`, none.
static func words_of(data: Dictionary, loot, only: Array) -> void:
	var Visit = load("res://scripts/shuffle_visit.gd")
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var ws: Array = Visit.draw_words(loot.words_found_at(9), 2, rng) if only.is_empty() else only.filter(func(w): return w != "none")
	var B: Dictionary = data["monsters"][0]
	B["words"] = ws
	B["carries"] = ws.slice(0, 1)
	var made: Dictionary = Visit.boss_made(B, ws, data["defs"][B["kind"]], 9)
	var bare: Dictionary = Visit.boss_made(B, [], data["defs"][B["kind"]], 9)
	B["name"] = made["name"]
	for k in ["life", "maxLife", "dmgMin", "dmgMax"]:
		B[k] = roundf(float(B[k]) * float(made[k]) / float(bare[k]))
	B["shield"] = roundf(float(B["life"]) * float(made["shield"]) / float(made["life"]))


func lay(ground: Node2D, place: Node2D) -> void:
	G = JSON.parse_string(FileAccess.get_file_as_string(GD + "ground.json"))
	P = {"long": G["long"]}
	Ink.set_light(3.0)
	var g := Node2D.new()
	g.material = _matter("ground", Folk.LOOK)
	g.draw.connect(func(): g.draw_texture(_pic("ground"), mid() - Vector2(G["ground"][2], G["ground"][3])))
	ground.add_child(g)
	_sh = Node2D.new()
	_sh.draw.connect(_draw_shades)
	ground.add_child(_sh)
	marks = Marks.new()
	marks.ground = self
	ground.add_child(marks)
	_shaft = Node2D.new()
	_shaft.z_index = 40
	_shaft.material = _light_matter()
	_shaft.draw.connect(func(): _shaft.draw_rect(Rect2(-260, -560, 520, 640), Color.WHITE))
	_shaft.visible = false
	place.add_child(_shaft)
	# (logcamp.gd's own, empty here: what of it is still used asks nothing of them)
	_tree_n = Node2D.new()
	_shade_n = Node2D.new()
	place.add_child(_tree_n)
	place.add_child(_shade_n)
	for i in (G["giants"] as Array).size():
		var at := Vector2(G["giants"][i][0], G["giants"][i][1])
		var T := {"i": i, "at": at + mid(), "w": Iso.to_world(at + mid()), "s": "stands", "cut": 0.0, "nodes": [], "m": _matter("tree", TREE_LOOK), "t": 0.0, "f": 0, "way": 0}
		trees.append(T)
		_stand(T)
	_bits_n = Node2D.new()
	_bits_n.draw.connect(_draw_bits)
	place.add_child(_bits_n)
	_path = []
	set_process(true)


func mid() -> Vector2:
	return Iso.to_screen(map.w * 0.5, map.h * 0.5)


func people() -> void:
	monsters.carried = self
	for m in monsters.list:
		if m.kind == "camp_foreman":
			boss = Boss.new()
			boss.S = self
			boss.n = m.id
			m.h2 = boss
			boss.begin(m)
	if Cine.FOREMAN_INTRO and load("res://scripts/boss_cine.gd").BOSS_INTROS and boss != null:
		_big_lay()


## (his people run in, made like the camp's own)
func call_in(kind: String, at: Vector2, share: float) -> Object:
	var d: Dictionary = monsters._defs[kind]
	var o = monsters.call_up_as({"kind": kind, "name": d["name"], "r": d["radius"], "life": float(d["life"]) * share, "maxLife": float(d["life"]) * share, "dmgMin": d["dmgMin"], "dmgMax": d["dmgMax"],
		"speed": d["speed"], "elite": false, "champion": false, "boss": false, "figure": "skeleton", "words": [], "half": [], "carries": []}, at, 7, hero.world - at)
	if o != null:
		dress(o, int(o.id))
		o.set_meta("his", true)
	return o


static func side_of(_m) -> String:
	return "men"


func step(m, dt: float) -> void:
	if boss != null and not boss.ended.is_empty() and m.has_meta("his") and not m.dead:
		_flees(m, dt)
		return
	if m.kind == "camp_foreman" or m.kind == "camp_root":
		m.step(dt, hero)
		return
	super(m, dt)


func dress(m, i: int) -> void:
	super(m, i)


# ------------------------------------------------------------------------------------------------ THE GIANTS

func _rects(n: Node2D, name: String, off := Vector2.ZERO, only := -1) -> void:
	var L: Array = G["at"][name]
	var tex := _pic("tree")
	var i := 0
	while i < L.size():
		if only < 0 or only == i / 6:
			n.draw_texture_rect_region(tex, Rect2(Vector2(L[i + 4], L[i + 5]) + off, Vector2(L[i + 2], L[i + 3])), Rect2(L[i], L[i + 1], L[i + 2], L[i + 3]))
		i += 6


func _clear_nodes(T: Dictionary) -> void:
	for n in T["nodes"]:
		n.queue_free()
	T["nodes"] = []


func _stand(T: Dictionary) -> void:
	_clear_nodes(T)
	var n := Node2D.new()
	n.position = T["at"]
	n.material = T["m"]
	n.draw.connect(func():
		_rects(n, "stands")
		# (how far he is through it: raw wood, open on his side, dust running out of it)
		if T["cut"] > 0.0:
			var w := float(G["r"]) * 2.0
			var y := -float(G["cut"]) * 0.866
			var from := 1.0 if T.get("side", 1) > 0 else -1.0
			for x in range(0, int(w * minf(1.0, T["cut"])), 2):
				var X := from * (w * 0.5 - x)
				n.draw_rect(Rect2(X, y - 1.0 + 3.0 * sqrt(maxf(0.0, 1.0 - pow(X / (w * 0.5), 2.0))), 2, 3), Color(0.02, 0.02, 0.02)))
	stands.add_child(n)
	T["nodes"] = [n]


## The stump of it, and the trunk in its strips, each at its own depth along the way it lies.
func _go(T: Dictionary) -> void:
	_clear_nodes(T)
	var st := Node2D.new()
	st.position = T["at"]
	st.material = T["m"]
	st.draw.connect(func(): _rects(st, "stump"))
	stands.add_child(st)
	T["nodes"] = [st]
	_strips(T)


func way_of(T: Dictionary) -> Vector2:
	return Vector2(G["ways"][T["way"]][0], G["ways"][T["way"]][1])


func _strips(T: Dictionary) -> void:
	while (T["nodes"] as Array).size() > 1:
		T["nodes"].pop_back().queue_free()
	var name := "go_%d_%d" % [T["way"], T["f"]]
	var L: Array = G["at"][name]
	var v := way_of(T)
	for k in L.size() / 6:
		var x: float = L[k * 6 + 4] + L[k * 6 + 2] * 0.5
		var y := 0.0
		if absf(v.x) > 0.01:
			y = clampf(x / v.x, 0.0, float(G["long"]) * 1.1) * v.y * 0.5
		var n := Node2D.new()
		n.position = T["at"] + Vector2(0, y + (3.0 if v.y >= 0.0 else -3.0))
		n.material = T["m"]
		var off := Vector2(0, -(y + (3.0 if v.y >= 0.0 else -3.0)))
		n.set_meta("x", absf(x / v.x) / float(G["long"]) if absf(v.x) > 0.01 else 0.0)
		n.set_meta("sx", x)
		n.draw.connect(func(): _rects(n, name, off, k))
		stands.add_child(n)
		T["nodes"].append(n)


## IT GOES: `way`, which of the six; its shade first.
func shade_on(T: Dictionary, way: int) -> void:
	T["way"] = way
	T["s"] = "shade"
	T["t"] = 0.0
	_order += 1
	T["order"] = _order


## How far it is along the way of a giant's fall (dots), and off its middle.
func along_of(T: Dictionary, w: Vector2) -> Vector2:
	var d: Vector2 = Gear.plane(w) - Vector2(T["at"].x, T["at"].y * 2.0)
	var v := way_of(T)
	return Vector2(d.dot(v), d.dot(v.orthogonal()))


func _half(f: float) -> float:
	return 1.15 * TILE if f < float(G["long"]) * 0.66 else 1.9 * TILE


func _under(T: Dictionary, w: Vector2, more := 0.0) -> bool:
	var q := along_of(T, w)
	return q.x > 34.0 and q.x < float(G["long"]) + 1.6 * TILE and absf(q.y) < _half(q.x) + more * TILE


## (camp_folk.gd: whoever of his men sees a shade over him runs)
func under(w: Vector2, more := 0.0) -> bool:
	for T in trees:
		if (T["s"] == "shade" or T["s"] == "falls") and _under(T, w, more):
			tree = {"t": T["t"], "T": T}
			return true
	return false


func out_of(w: Vector2) -> Vector2:
	var T = tree.get("T")
	if T == null:
		return Vector2.RIGHT
	var o := way_of(T).orthogonal()
	if along_of(T, w).y < 0.0:
		o = -o
	return Gear.world(o).normalized()


func dark_at(w: Vector2) -> float:
	for T in trees:
		if (T["s"] == "shade" or T["s"] == "falls") and _under(T, w):
			return 0.42 * clampf(float(T["t"]) / FELL_SIGN, 0.0, 1.0)
	return 0.0


func _step_tree(dt: float) -> void:
	for T in trees:
		var s: String = T["s"]
		if s == "stands" or s == "stump":
			continue
		T["t"] += dt
		var t: float = T["t"]
		if s == "shade" and t >= FELL_SIGN:
			T["s"] = "falls"
			_go(T)
			sfx.play("gust", 0.0)
			sfx.play("break_wood", 1.0)
			leaves(T["w"], 10)
		elif s == "falls":
			var k := clampf((t - FELL_SIGN) / FELL_FALLS, 0.0, 1.0)
			var last := int(G["moments"]) - 1
			var f := mini(last, int((last + 0.99) * k * k * (0.45 + 0.55 * k)))
			if f != T["f"]:
				T["f"] = f
				_strips(T)
			if k >= 1.0:
				_landed(T)
		elif s == "drag":
			var k := t / 1.5
			for i in range(1, T["nodes"].size()):
				var n = T["nodes"][i]
				n.position += Vector2(-1.0, -0.42) * (30.0 + 420.0 * k * k) * dt
				n.self_modulate.a = clampf(1.6 - k * 1.7, 0.0, 1.0)
			if fmod(t, 0.12) < dt:
				landed(T["w"] + Gear.world(way_of(T) * 200.0) + Vector2.from_angle(randf() * TAU), 4)
			if k >= 1.0:
				T["s"] = "stump"
				while (T["nodes"] as Array).size() > 1:
					T["nodes"].pop_back().queue_free()
		elif s == "halves":
			for i in range(1, T["nodes"].size()):
				var n = T["nodes"][i]
				var v: Array = n.get_meta("v")
				v[1] -= 760.0 * dt
				v[2] = maxf(0.0, v[2] + v[1] * dt)
				if v[2] <= 0.0 and v[1] < 0.0:
					v[1] = -v[1] * 0.25
					v[0] *= 0.4
				n.position += (v[0] as Vector2) * dt
				n.set_meta("up", v[2])
				n.self_modulate.a = clampf(2.4 - t * 1.6, 0.0, 1.0)
				n.queue_redraw()
			if t > 1.5:
				T["s"] = "stump"
				while (T["nodes"] as Array).size() > 1:
					T["nodes"].pop_back().queue_free()
	_sh.queue_redraw()


func _landed(T: Dictionary) -> void:
	T["s"] = "lies"
	if T.get("away", false):
		hero.kick(7.0)
		sfx.play("slam", 0.0)
		sfx.play("slab_quake", -4.0)
		return
	cut_down += 1
	var out := out_way(T, hero.world)
	if hero.alive and _under(T, hero.world):
		boss.strikes("tree", hero, out)
	for m in monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead and KINDS.has(m.kind) and _under(T, m.world):
			between(null, m, m.life + 1.0)
	hero.kick(9.0)
	sfx.play("slam", 2.0)
	sfx.play("slab_quake", -1.0)
	sfx.play("break_wood", 1.0)
	var v := way_of(T)
	for i in 12:
		for o in [-1.0, 1.0]:
			burst(T["w"] + Gear.world(v * (60.0 + i * 46.0) + v.orthogonal() * o * 46.0), 4, [Color("#8e5636"), Color("#d8a262"), Color("#4a2a2e")], 40, 130, Gear.world(v.orthogonal() * o))
	for i in 5:
		leaves(T["w"] + Gear.world(v * (float(G["long"]) * 0.74 + i * 34.0)), 12)
	# (three lie at once at most: the forest takes the oldest)
	var down: Array = trees.filter(func(q): return q["s"] == "lies")
	if down.size() > MOST:
		down.sort_custom(func(a, b): return a["order"] < b["order"])
		down[0]["s"] = "drag"
		down[0]["t"] = 0.0
		sfx.play("princess_vine_1", -4.0)


func out_way(T: Dictionary, w: Vector2) -> Vector2:
	var o := way_of(T).orthogonal()
	if along_of(T, w).y < 0.0:
		o = -o
	return Gear.world(o).normalized()


## CUT THROUGH by the blade the two of them pull: its halves fly.
func halve(T: Dictionary, at: Vector2) -> void:
	if T["s"] != "lies":
		return
	T["s"] = "halves"
	T["t"] = 0.0
	var v := way_of(T)
	var here := (Gear.plane(at) - Vector2(T["at"].x, T["at"].y * 2.0)).dot(v) * v.x
	for i in range(1, T["nodes"].size()):
		var n = T["nodes"][i]
		var far: float = n.get_meta("sx") - here
		var s := signf(far)
		n.set_meta("v", [Vector2(s * 120.0, 10.0 * s), 250.0, 0.0])
		n.set_meta("up", 0.0)
		var name := "go_%d_%d" % [T["way"], T["f"]]
		for c in n.draw.get_connections():
			n.draw.disconnect(c["callable"])
		var off := Vector2(0, T["at"].y - n.position.y)
		n.draw.connect(func(): _rects(n, name, off - Vector2(0, n.get_meta("up")), i - 1))
	burst(at, 40, [Color("#e0964c"), Color("#f8c470"), Color("#ffe6a0"), Color("#7c5a46")], 130, 260)
	sfx.play("break_wood", 3.0)
	sfx.play("slam", -2.0)


## THE FIRST WOOD a blade meets that goes round `c` (tiles) from angle `a0` (on the plane) by `turn` radians, between `r0` and `r1` tiles: {a: how far it came, tree} or {}.
func first_wood(c: Vector2, a0: float, turn: float, r0: float, r1: float) -> Dictionary:
	var o := Gear.plane(c)
	var n := int(absf(turn) / 0.035)
	for i in n + 1:
		var a := a0 + turn * i / maxf(1.0, n)
		var d := Vector2.from_angle(a)
		for T in _wood():
			var S: Array = _axis(T)
			var q: PackedVector2Array = Geometry2D.get_closest_points_between_segments(o + d * r0 * TILE, o + d * r1 * TILE, S[0], S[1])
			if q[0].distance_to(q[1]) < S[2]:
				return {"a": absf(turn) * i / maxf(1.0, n), "tree": T, "at": Gear.world(q[1])}
	return {}


## How far a blade can run along the ground from `w` the way `d` (plane) before wood, tiles, at most `most`.
func free_run(w: Vector2, d: Vector2, most: float, half := 0.3) -> float:
	var o := Gear.plane(w)
	var s := 0.6
	while s < most:
		var p := o + d * s * TILE
		for T in _wood(true):
			var S: Array = _axis(T)
			if Geometry2D.get_closest_point_to_segment(p, S[0], S[1]).distance_to(p) < S[2] + half * TILE:
				return s
		s += 0.15
	return most


## What stands or lies in the way: the lying trunks, the standing giants; their stumps too for what runs along the ground.
func _wood(low := false) -> Array:
	return trees.filter(func(T): return T["s"] in ["lies", "stands", "shade"] or (low and T["s"] != "lies"))


func _axis(T: Dictionary) -> Array:
	var a := Vector2(T["at"].x, T["at"].y * 2.0)
	if T["s"] != "lies":
		return [a, a + Vector2(1, 0), float(T.get("r", G["r"])) + 2.0]
	var v := way_of(T)
	return [a + v * 40.0, a + v * float(G["long"]) * SOLID, 27.0]


## Nobody walks through wood: out of it, on the side he was on. `r`, his own body, tiles.
func keep_off(w: Vector2, r: float) -> Vector2:
	var p := Gear.plane(w)
	for T in trees:
		var a := Vector2(T["at"].x, T["at"].y * 2.0)
		var d := p - a
		var need := float(T.get("r", G["r"])) * 1.05 + r * TILE
		if d.length() < need:
			p = a + (d.normalized() if d.length() > 0.5 else Vector2(0, 1)) * need
		if T["s"] == "lies":
			var S := _axis(T)
			var c := Geometry2D.get_closest_point_to_segment(p, S[0], S[1])
			var e := p - c
			need = THICK * TILE + r * TILE
			if e.length() < need:
				p = c + (e.normalized() if e.length() > 0.5 else way_of(T).orthogonal()) * need
	return Gear.world(p)


## The way for one who walks to `to`: round the end of a trunk that lies between.
func round_about(w: Vector2, to: Vector2, r: float) -> Vector2:
	var a := Gear.plane(w)
	var b := Gear.plane(to)
	# (THE STUMP HE ARRIVES BY and the giant left of it stand too close for one as broad as he is: from behind them he goes round by the left, never between)
	if r > 0.6 and not big.is_empty():
		var o := Gear.plane(Iso.to_world(mid()))
		var p := a - o
		var q := b - o
		if p.y < -395.0 and p.x > -175.0 and p.x < 330.0 and q.y > p.y + 30.0 and q.y > -440.0:
			return Gear.world((Vector2(-195, -545) if p.x > -125.0 else Vector2(-195, -300)) - p).normalized()
	# (a trunk or a stump that stands between: round it, by the side that is nearer)
	for T in trees:
		var c := Vector2(T["at"].x, T["at"].y * 2.0)
		var need := float(T.get("r", G["r"])) * 1.05 + r * TILE
		var e := a - c
		if e.length() > need + 1.6 * TILE or b.distance_to(c) < need or Geometry2D.get_closest_point_to_segment(c, a, b).distance_to(c) > need * 0.98:
			continue
		var side := e.orthogonal().normalized()
		if side.dot(b - a) < 0.0 or absf(side.dot((b - a).normalized())) < 0.12 and side.x < 0.0:
			side = -side
		return Gear.world(side + e.normalized() * clampf((need + 8.0 - e.length()) / 20.0, -0.15, 0.6)).normalized()
	for T in trees:
		if T["s"] != "lies":
			continue
		var S := _axis(T)
		var q: PackedVector2Array = Geometry2D.get_closest_points_between_segments(a, b, S[0], S[1])
		if q[0].distance_to(q[1]) > (THICK + r) * TILE * 0.9 or Geometry2D.get_closest_point_to_segment(b, S[0], S[1]).distance_to(b) < (THICK + r) * TILE * 0.9 and a.distance_to(b) < 2.4 * TILE:
			continue
		var v := way_of(T)
		var best := Vector2.INF
		var L := INF
		for e in [S[1] + v * (THICK + r + 0.5) * TILE, S[0] - v * (THICK + r + 1.5) * TILE]:
			var w2 := Gear.world(e)
			if not map.open_at(floori(w2.x), floori(w2.y)):
				continue
			var l: float = a.distance_to(e) + e.distance_to(b)
			if l < L:
				L = l
				best = e
		if best != Vector2.INF:
			# (well off its side first, then along it, then round)
			var c := Geometry2D.get_closest_point_to_segment(a, S[0], S[1])
			var off := a - c
			var go := (best - a).normalized()
			if off.length() < (THICK + r + 0.25) * TILE:
				go = (go + off.normalized() * 0.5).normalized()
			return Gear.world(go).normalized()
	return (to - w).normalized()


# ------------------------------------------------------------------------------------------------ SHADE AND LIGHT

func _draw_shades() -> void:
	for T in trees:
		var s: String = T["s"]
		var p: Vector2 = T["at"]
		if s == "stands" or s == "shade" or (s == "falls" and T["f"] == 0):
			# (what each throws as it stands: a long bar down to the right, its edge torn)
			var x := 14.0
			while x < 560.0:
				var r := 13.0 + 2.6 * sin(x * 0.047 + T["i"]) + 2.0 * sin(x * 0.11)
				_sh.draw_rect(Rect2((p + Vector2(x, x * 0.32 - r)).round(), Vector2(4, roundf(r))), Color(0.07, 0.05, 0.2, 0.34 * clampf((560.0 - x) / 160.0, 0.0, 1.0)))
				x += 4.0
		elif s == "lies":
			# (a dark edge under it, toward the eye)
			var v := way_of(T)
			for i in range(34, int(float(G["long"]) * 0.98), 6):
				var q: Vector2 = p + Vector2(v.x * i, v.y * i * 0.5)
				_sh.draw_rect(Rect2((q + Vector2(-3, -6)).round(), Vector2(12, 24 if i < 430 else 34)), Color(0.07, 0.05, 0.2, 0.1))
		if s == "shade" or s == "falls":
			_fall_shade(T)


func _fall_shade(T: Dictionary) -> void:
	var t: float = T["t"]
	var k := clampf(t / FELL_SIGN, 0.0, 1.0)
	var v := way_of(T)
	var L := float(G["long"])
	var a := 0.24 + 0.42 * k
	var to := L * (0.35 + 0.65 * minf(1.0, k * 1.5)) + 60.0
	var p: Vector2 = T["at"]
	var o := v.orthogonal()
	# (slices across it, each as broad as what will lie there; the same places `_under` asks)
	var x := 34.0
	var P0 := PackedVector2Array()
	var P1 := PackedVector2Array()
	while x < to:
		var r := lerpf(0.4, 1.0, k) * _half(x) * (0.9 if x < L * 0.66 else 0.72 + 0.28 * sin(x * 0.041 + 1.0)) + 3.0 * sin(x * 0.047) + 2.0 * sin(x * 0.113)
		if x > L * 0.62 and x < L * 0.7:
			r = lerpf(lerpf(0.4, 1.0, k) * _half(0.0) * 0.9, r, (x / L - 0.62) / 0.08)
		r *= minf(1.0, (to - x) / 60.0 + 0.2)
		var c := v * x
		var u := c + o * r
		var d := c - o * r
		P0.append(p + Vector2(u.x, u.y * 0.5))
		P1.append(p + Vector2(d.x, d.y * 0.5))
		x += 8.0
	P1.reverse()
	P0.append_array(P1)
	if P0.size() > 5:
		_sh.draw_colored_polygon(P0, Color(0.07, 0.05, 0.2, a))


## The light let in where a giant is gone: it lies on his end.
func _light_matter() -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = """
shader_type canvas_item;
render_mode blend_add;
uniform float k = 0.0;
varying vec2 v;
void vertex() { v = VERTEX; }
void fragment() {
	// (blades of it in the picture's own dots, dark bars between them, wide where they land)
	vec2 q = floor(v / 2.0) * 2.0;
	float up = -q.y;
	float x = q.x + up * 0.62;
	float w = 150.0 - up * 0.10;
	float s = x / w;
	float bar = 0.55 + 0.45 * sin(s * 11.0 + 1.3) * sin(s * 4.3 + 0.4);
	float edge = smoothstep(1.0, 0.72, abs(s));
	float foot = up < 0.0 ? smoothstep(60.0, 0.0, -up) * smoothstep(1.0, 0.6, length(vec2(q.x / 210.0, q.y / 62.0))) : 1.0;
	float d = fract(dot(floor(v / 2.0), vec2(0.754, 0.569)));
	float a = edge * bar * foot * smoothstep(560.0, 200.0, up) * k;
	a = floor(a * 5.0 + d) / 5.0;
	COLOR = vec4(vec3(1.0, 0.86, 0.52) * a * 0.34, 1.0);
}
"""
	return m


## Whether what stands at `at`, so wide, is between the eye and `q`.
func _hides(at: Vector2, q: Vector2, wide: float) -> bool:
	return at.y > q.y + 1.0 and at.y < q.y + 210.0 and absf(at.x - q.x) < wide


## The opening in one of the trees round the hero and round the Foreman (`who`), each while `hid` says so.
func _open(T: Dictionary, who: Array, dt: float, hid: Callable) -> void:
	var g := stands.get_global_transform()
	for i in 2:
		var key: String = ["open_a", "open_b"][i]
		var was: float = T.get(key, 0.0)
		var now := move_toward(was, 0.8 if i < who.size() and hid.call(who[i]) else 0.0, dt * 4.0)
		if now <= 0.0 and was <= 0.0:
			continue
		T[key] = now
		var c: Vector2 = g * ((who[i] if i < who.size() else Vector2.ZERO) + Vector2(0, -34))
		(T["m"] as ShaderMaterial).set_shader_parameter(["hole_a", "hole_b"][i], Vector3(c.x, c.y, now if i < who.size() else 0.0))
		(T["m"] as ShaderMaterial).set_shader_parameter("dots", g.get_scale().x)


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or monsters == null:
		return
	# (a giant between the eye and him, or between it and the Foreman, is broken into dots; its foot stays)
	var who: Array = [hero.position]
	if boss != null and boss.me != null and is_instance_valid(boss.me) and boss.ended.is_empty():
		who.append(boss.me.position)
	# (a standing trunk is seen through for his men too)
	var seen: Array = who.duplicate()
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not seen.has(m.position):
			seen.append(m.position)
	for T in trees:
		var want := 0.0
		for q in seen:
			var d: Vector2 = T["at"] - q
			if T["s"] in ["stands", "shade"] and d.y > 6.0 and absf(d.x) < 84.0 and d.y < 640.0:
				want = 0.72
		var now: float = T.get("thin", 0.0)
		now = move_toward(now, want, dt * 4.0)
		if now != T.get("thin", -1.0):
			T["thin"] = now
			(T["m"] as ShaderMaterial).set_shader_parameter("thin", now)
			(T["m"] as ShaderMaterial).set_shader_parameter("from_y", -52.0)
		# (and it is opened round whoever stands behind it: a trunk's foot and roots, the leaves of one that lies)
		if T["s"] == "lies":
			_open(T, who, dt, func(q): return (T["nodes"] as Array).slice(1).any(func(n): return n.position.y > q.y - 8.0 and n.position.y < q.y + 190.0 and absf(T["at"].x + float(n.get_meta("sx")) - q.x) < 60.0 and float(n.get_meta("x")) >= 0.6))
		elif T["s"] in ["stands", "shade", "stump"]:
			_open(T, who, dt, func(q): return (boss == null or boss.me == null or not is_instance_valid(boss.me) or boss.me.cine == null) and _hides(T["at"], q, 112.0))
	if not big.is_empty():
		var scene: bool = boss != null and boss.me != null and is_instance_valid(boss.me) and boss.me.cine != null
		_open(big, who, dt, func(q): return not scene and _hides(big["at"], q, 150.0))
	if not big.is_empty():
		_big_step(dt)
	if hero._act != "lunge":
		hero.world = keep_off(hero.world, 0.24)
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and KINDS.has(m.kind):
			m.world = keep_off(m.world, 0.24)
	if light > 0.0:
		_shaft.visible = true
		_shaft.position = light_at
		(_shaft.material as ShaderMaterial).set_shader_parameter("k", light)


func mgr_clear(w: Vector2) -> bool:
	if not monsters.clear(w.x, w.y, 0.45):
		return false
	var p := Gear.plane(w)
	for T in trees:
		if T["s"] != "lies" and p.distance_to(Vector2(T["at"].x, T["at"].y * 2.0)) < 35.0 + float(T.get("r", G["r"])):
			return false
		if T["s"] == "lies":
			var X := _axis(T)
			if Geometry2D.get_closest_point_to_segment(p, X[0], X[1]).distance_to(p) < 60.0:
				return false
	return true


## (only what stands: the taut blade goes through what lies)
func first_wood_standing(c: Vector2, a0: float, turn: float, r0: float, r1: float) -> Dictionary:
	var o := Gear.plane(c)
	var n := int(absf(turn) / 0.05)
	for i in n + 1:
		var d := Vector2.from_angle(a0 + turn * i / maxf(1.0, n))
		for T in trees:
			if T["s"] in ["stands", "shade"]:
				var p := Vector2(T["at"].x, T["at"].y * 2.0)
				if Geometry2D.get_closest_point_to_segment(p, o + d * r0 * TILE, o + d * r1 * TILE).distance_to(p) < float(G["r"]) + 12.0:
					return {"a": absf(turn) * i / maxf(1.0, n), "tree": T}
	return {}


## Sawdust out of a cut, at a place of the screen: it falls.
func pour(p: Vector2, k: int) -> void:
	for i in k:
		_bits.append({"p": p + Vector2(randf_range(-5, 5), 56.0), "z": 56.0 + randf_range(-3, 3), "v": Vector2(randf_range(-26, 26), randf_range(-4, 10)), "up": randf_range(-20, 50), "c": [Color("#f8c868"), Color("#ffe49a"), Color("#e4a44c")][i % 3], "s": 2 + i % 2, "t": 0.0})


# ------------------------------------------------------------------------------------------------ HIS END

## (foreman.gd died) The last giant goes over, away; the blade is fast in its stump; he hauls; the far gloves PULL. He looks up. The forest takes him as it took the other man:
## dragged into the green on his heels, one hand still on the grip till the glove comes off. The saw stays, ringing, slower and slower, two empty gloves at both its ends.
const LEAN := 2.4
const GREEN := -395.0
var _end_saw: Node2D
var _vines: Node2D
var _vh = Gear.Heap.new()
var _wraps: Node2D
var _wh = Gear.Heap.new()
var _eh = Gear.Heap.new()
var _g0 := Vector3.ZERO
var end_t := -1.0


func _flees(m, dt: float) -> void:
	var f = m.h2
	f.act = ""
	f.go(m, Gear.world(Vector2(1.0, 0.25)).normalized(), 4.6, dt, 0.2)
	f.look(Gear.world(Vector2(1.0, 0.25)))
	f.play(f.run_clip)
	m._place()
	m._show()
	m.modulate.a = clampf((720.0 - (m.position.x - mid().x)) / 120.0, 0.0, 1.0)
	if m.position.x - mid().x > 700.0 or end_t > 6.0:
		monsters.list.erase(m)
		m.queue_free()


func end_go(F) -> void:
	var T: Dictionary = trees[KEPT]
	F.ended = {"s": "reels", "t": 0.0, "T": T}
	end_t = 0.0
	F.play("clang")
	F.gear.ring(10.0, 50.0)
	F.low("unfinished_hurt", 2.0, 0.8)
	Ink.ask("folk_foreman_end")
	# (what lies where he will be dragged is taken out of the way first)
	for q in trees:
		if q["s"] == "lies":
			q["s"] = "drag"
			q["t"] = 0.0
		elif q["s"] == "shade":
			q["s"] = "stands"
	_vines = Node2D.new()
	_vines.material = Gear.mat()
	_vines.draw.connect(func(): _vh.draw(_vines))
	stands.add_child(_vines)
	_wraps = Node2D.new()
	_wraps.material = Gear.mat()
	_wraps.draw.connect(func(): _wh.draw(_wraps))
	stands.add_child(_wraps)


func end_step(F, dt: float) -> void:
	var E: Dictionary = F.ended
	var T: Dictionary = E["T"]
	var m = F.me
	E["t"] += dt
	end_t += dt
	F.ct += dt
	F.clock += dt
	var t: float = E["t"]
	var at: Vector2 = F.stand_at(T, 1)
	var base := Vector2(T["at"].x, T["at"].y * 2.0)
	_vh.clear()
	_wh.clear()
	match E["s"]:
		"reels":
			if t > 0.5:
				_say(E, "walks")
				F.play("walk")
		"walks":
			var v: Vector2 = at - m.world
			var pace := maxf(3.4, v.length() / maxf(0.4, 2.8 - t))
			var way := round_about(m.world, at, 0.6) if v.length() > 0.6 else v.normalized()
			m.world = m.world.move_toward(m.world + way, minf(pace * dt, v.length()))
			F.turn_to(Gear.plane(way).angle(), 7.0 * dt)
			F.ct += (pace * 1.2 / 3.9 - 1.0) * dt
			if v.length() < 0.1:
				m.world = at
				F.turn = 0.0
				_say(E, "sets")
				F.play("set")
		"sets":
			F.turn = 0.0
			if t > 0.6:
				_say(E, "hauls")
				F.play("haul")
				F.low("scraper_claw", 1.0, 0.5)
				T["cut"] = maxf(float(T["cut"]), 0.7)
		"hauls":
			# (home: it goes, away from everybody, and the light comes in)
			T["cut"] = minf(0.97, float(T["cut"]) + dt * 0.4)
			if t < 0.5:
				pour(T["at"] + Vector2(-float(G["r"]), -56.0), 1)
			if T["s"] == "stands" and t > 0.45:
				T["way"] = 5
				T["s"] = "falls"
				T["t"] = FELL_SIGN
				T["away"] = true
				_go(T)
				sfx.play("break_wood", 2.0)
				sfx.play("gust", 0.0)
			# (and again: it is fast)
			if t > 1.2 and not E.get("fast", false):
				E["fast"] = true
				F.low("anvil", 2.0, 0.5)
				F.gear.ring(6.0, 50.0)
				hero.kick(2.0)
			if t > 1.75 and not E.get("again", false):
				E["again"] = true
				F.ct = 0.72
			if t > 2.15 and not E.get("again2", false):
				E["again2"] = true
				F.low("anvil", 0.0, 0.45)
				F.gear.ring(6.0, 46.0)
			if t > 2.9:
				_say(E, "pulls")
				F.play("jerked")
				F.gear.closed = 0.0
				F.low("chain_snap", 4.0, 0.55)
				F.low("scraper_claw", 2.0, 0.4)
				F.gear.ring(5.0, 60.0)
				hero.kick(6.0)
				_g0 = Vector3.ZERO
		"pulls":
			# (it jerks him forward; from there the grip stands still, and it is he who moves)
			_hold_grip(F, t > 0.1)
			if t > 1.95:
				_say(E, "taken")
				F.play("taken")
				F.low("princess_vine", 4.0, 0.7)
				F.low("gust", -2.0, 0.7)
				hero.kick(4.0)
		"taken":
			_hold_grip(F, true)
			_reach(F, clampf(t / 0.2, 0.0, 1.0))
			if t > 0.2:
				F._furrows()
				if fmod(t, 0.3) < dt:
					F.gear.ring(3.0, 40.0)
					F.low("colossus_tentacle_drag", -4.0, 0.8)
			if t > 0.62 and not E.get("one", false):
				E["one"] = true
				F.low("chain_snap", -2.0, 1.2)
			if t > 2.35:
				_say(E, "gone")
				F.play("gone")
				E["free"] = true
				E["v"] = 90.0
				E["y"] = m.position.y
				_make_end(F)
				F.low("chain_snap", 2.0, 0.9)
				F.low("anvil", 3.0, 0.62)
				F.low("unfinished_hurt", 0.0, 0.75)
				hero.kick(5.0)
		"gone":
			E["v"] = minf(330.0, float(E["v"]) + 260.0 * dt)
			m.world += Gear.world(Vector2(-float(E["v"]) * dt, 0.0))
			_reach(F, 1.0)
			F._furrows()
			if randf() < 0.6:
				burst(m.world, 3, [Color("#8e5636"), Color("#6b3d30"), Color("#d8a262")], 50, 90)
			var x: float = m.position.x - mid().x
			E["a"] = clampf((x - GREEN + 70.0) / 70.0, 0.0, 1.0)
			if E["a"] < 1.0 and not E.get("in", false):
				E["in"] = true
				leaves(m.world, 60)
				F.low("princess_vine", 3.0, 0.6)
				F.low("gust", 0.0, 0.6)
			if E["a"] <= 0.0:
				E["hidden"] = true
				leaves(m.world, 30)
				_say(E, "rings")
				_vines.visible = false
		"rings":
			pass
	if _end_saw != null:
		# (it rings, slower and slower)
		var r: float = end_t - float(E.get("rang", end_t))
		F.gear._ringing = 11.0 * exp(-r * 0.42)
		F.gear._beat = 0.0
		E["ph"] = float(E.get("ph", 0.0)) + dt * lerpf(9.0, 44.0, exp(-r * 0.5))
		F.gear.taut(_g0, _g0 + Vector3(270.0, 0.0, 0.0), dt, 200.0)
		F.gear._ringing = 11.0 * exp(-r * 0.42) * sin(E["ph"])
		_eh.clear()
		var h = _eh
		F.gear.pieces(func(_p): return h, F.sunk)
		F.gear.hands(h)
		F.gear.hands(h, false, true)
		_end_saw.queue_redraw()
		if fmod(r, 1.1 + r * 0.25) < dt and r < 7.0:
			F.low("anvil", -8.0 - r * 2.0, 0.6 - r * 0.02)
	m.position = Iso.to_screen(m.world.x, m.world.y)
	# (what drags him comes from behind him, so that he is seen; only its turns round him lie over him)
	_vines.position = m.position - Vector2(0, 1)
	_vines.queue_redraw()
	_wraps.position = m.position + Vector2(0, 1)
	_wraps.visible = _vines.visible
	_wraps.queue_redraw()
	# THE LIGHT where the giant stood, and the picture drawn over to him
	if T["s"] != "stands":
		light = move_toward(light, 1.0, dt * 0.8)
		light_at = T["at"] + Vector2(-60, 0)
	var want := Vector2.ZERO
	if E["s"] != "rings" or t < 4.5:
		var look: Vector2 = T["at"] + Vector2(-40, -10)
		if E["s"] == "gone" or (E["s"] == "rings" and t < 0.6):
			look = Vector2(lerpf(look.x, m.position.x, 0.45), look.y)
		want = look - hero.position + Vector2(0, 40)
		E["lean"] = (E.get("lean", Vector2.ZERO) as Vector2).lerp(want, 1.0 - exp(-dt * LEAN))
	else:
		E["lean"] = (E.get("lean", Vector2.ZERO) as Vector2).move_toward(Vector2.ZERO, dt * 420.0)
	hero.lean = (E["lean"] as Vector2).round()


func _say(E: Dictionary, s: String) -> void:
	E["s"] = s
	E["t"] = 0.0
	print("END %s %.1f" % [s, end_t]) if OS.has_environment("WS_FOREMAN_TRACE") else null


## The grip stands still where it is, stuck; he is where his arms let him be.
func _hold_grip(F, still: bool) -> void:
	var g: Array = F.info_(F.clip)["grip"][F._pic(F.clip, F._time(F.clip))]
	var p: Vector2 = F.me.position
	if not still or _g0 == Vector3.ZERO:
		_g0 = Vector3(p.x + float(g[0]), p.y * 2.0, 0.0)
		if not still:
			return
	F.me.world = Gear.world(Vector2(move_toward(p.x, _g0.x - float(g[0]), 5.0), p.y * 2.0))
	F.me.position = Iso.to_screen(F.me.world.x, F.me.world.y)


## The creepers that have him: round his ankles, his belt, his chest, out of the green.
func _reach(F, k: float) -> void:
	var p: Vector2 = F.me.position
	var far := Vector3(mid().x + GREEN - 60.0 - p.x, 8.0, 26.0)
	Gear.creepers(_vh, far, Vector3(-52.0, 8.0, 62.0), k, F.clock, 0.9, 0, 3)
	Gear.creepers(_vh, far + Vector3(0, 20, -14), Vector3(22.0, 14.0, 13.0), k, F.clock, 0.9, 2, 2)
	if k >= 1.0:
		# (a turn of them round his body)
		for j in 3:
			var pts: Array = []
			for i in 7:
				var a := PI * i / 6.0
				pts.append(Vector3(-40.0 - 16.0 * cos(a) + j * 9.0, 24.0 * sin(a), 52.0 + j * 15.0 - 10.0 * cos(a)))
			Gear.strip(_wh, pts, 4.2, "creeper%d" % j, 96.0, 16.0)


## From now the saw is nobody's: it stands in the stump.
func _make_end(F) -> void:
	var p: Vector2 = F.me.position
	var g: Array = F.info_("taken")["grip"][-1]
	_end_saw = Node2D.new()
	_end_saw.material = Gear.mat()
	_end_saw.position = Vector2(p.x, trees[KEPT]["at"].y - 1.0)
	_g0 = Vector3(float(g[0]), (p.y - _end_saw.position.y) * 2.0 - float(g[1]), float(G["cut"]) + 8.0)
	_end_saw.draw.connect(func(): _eh.draw(_end_saw))
	stands.add_child(_end_saw)
	F.ended["rang"] = end_t
	F.gear._t = PI * 0.5


# ------------------------------------------------------------------------------------------------ HE ARRIVES (boss_cines/camp_foreman.gd)

## A tree as thick as a house at the clearing's edge, a saw going to and fro through it, and only our side of it seen: {at, node, k ..}. It is there only while his entrance is
## in the game; what is left of it in the fight is its stump.
const BIG_AT := Vector2(92, -236)
## (how far behind its middle he stands, dots of the plane)
const BEHIND := 112.0
var big := {}
var _big_n: Array = []


func _big_lay() -> void:
	big = {"at": mid() + BIG_AT, "s": "stands", "f": 0, "t": 0.0, "cut": 0.45, "m": _matter("bigtree", TREE_LOOK), "met": false}
	var T := {"i": 9, "at": big["at"], "w": Iso.to_world(big["at"]), "s": "stump", "cut": 0.0, "nodes": [], "m": big["m"], "t": 0.0, "f": 0, "way": 0, "r": float(G["big"])}
	trees.append(T)
	big["T"] = T
	_big_draw()
	var m = boss.me
	m.world = Gear.world(Vector2(big["at"].x, big["at"].y * 2.0 - BEHIND))
	m.state = "sleep"
	m.position = Iso.to_screen(m.world.x, m.world.y)
	boss.turn = PI * 0.5
	boss.act = "arrive"
	boss.play("behind")
	Ink.ask("folk_foreman_come")


func _big_rects(n: Node2D, name: String, off := Vector2.ZERO, only := -1) -> void:
	var L: Array = G["at_big"][name]
	var tex := _pic("bigtree")
	for i in L.size() / 6:
		if only < 0 or only == i:
			var k := i * 6
			n.draw_texture_rect_region(tex, Rect2(Vector2(L[k + 4], L[k + 5]) + off, Vector2(L[k + 2], L[k + 3])), Rect2(L[k], L[k + 1], L[k + 2], L[k + 3]))


func _big_draw() -> void:
	for n in _big_n:
		n.queue_free()
	_big_n = []
	var st := Node2D.new()
	st.position = big["at"]
	st.material = big["m"]
	var up: bool = big["s"] == "stands"
	st.draw.connect(func():
		_big_rects(st, "big" if up else "bigstump")
		if up:
			# (the cut in our side of it, as deep as it is)
			var r: float = G["big"]
			for x in range(-int(r), int(r), 2):
				var y := -float(G["cut"]) * 0.866 + r * 0.5 * sqrt(maxf(0.0, 1.0 - pow(x / r, 2.0)))
				st.draw_rect(Rect2(x, y - 2.0, 2, 4), Color(0.02, 0.02, 0.02))
				st.draw_rect(Rect2(x, y + 2.0, 2, 2), Color(0.55, 0.55, 0.55)))
	stands.add_child(st)
	_big_n.append(st)
	if big["s"] in ["falls", "lies"]:
		var name := "big_5_%d" % big["f"]
		var v := Vector2(G["ways"][5][0], G["ways"][5][1])
		var L: Array = G["at_big"][name]
		for k in L.size() / 6:
			var x: float = L[k * 6 + 4] + L[k * 6 + 2] * 0.5
			var y := clampf(x / v.x, 0.0, 860.0) * v.y * 0.5 - 3.0
			var n := Node2D.new()
			n.position = big["at"] + Vector2(0, y)
			n.material = big["m"]
			n.draw.connect(func(): _big_rects(n, name, Vector2(0, -y), k))
			stands.add_child(n)
			_big_n.append(n)


func big_goes() -> void:
	big["s"] = "falls"
	big["t"] = 0.0
	sfx.play("break_wood", 3.0)
	sfx.play("gust", 0.0)
	leaves(Iso.to_world(big["at"]), 20)
	_big_draw()


func _big_step(dt: float) -> void:
	var m = boss.me
	var c = m.cine
	if not big["met"]:
		m.waits = true
		if hero.alive and hero.world.distance_to(Iso.to_world(big["at"])) < Cine.MEET:
			big["met"] = true
			m.set_meta("met", true)
			# (a floor with no door of any kind has no doors.gd to begin it and to keep him waiting: so here)
			if main._doors != null:
				main._doors._intro(m)
			else:
				load("res://scripts/boss_cine.gd").begin(m, hero, main)
			c = m.cine
	if big["met"] and main._doors == null:
		m.waits = c != null
		if c == null and m.state == "sleep":
			monsters.wake(m)
	if big["s"] == "falls":
		big["t"] += dt
		var k := clampf(big["t"] / 1.12, 0.0, 1.0)
		var last := int(G["moments"]) - 1
		var f := mini(last, int((last + 0.99) * k * k * (0.35 + 0.65 * k)))
		if f != big["f"]:
			big["f"] = f
			_big_draw()
		if k >= 1.0:
			big["s"] = "lies"
			hero.kick(9.0)
			sfx.play("slam", 2.0)
			sfx.play("slab_quake", 0.0)
			sfx.play("colossus_water_slam", 0.0)
			var v := Vector2(G["ways"][5][0], G["ways"][5][1])
			for i in 14:
				var p: Vector2 = Iso.to_world(big["at"]) + Gear.world(v * (110.0 + i * 46.0))
				# (where it lies in the stream the water goes up)
				var wet := i in [2, 3, 4, 5]
				burst(p, 12 if wet else 5, [Color("#c4c0e8"), Color("#8f93c0"), Color("#5f669c")] if wet else [Color("#8e5636"), Color("#d8a262"), Color("#4a2a2e")], 60, 230 if wet else 120)
			leaves(Iso.to_world(big["at"]) + Gear.world(v * 620.0), 50)
	if big["s"] in ["falls", "lies"]:
		light = move_toward(light, 0.55, dt * 0.5) if c != null else move_toward(light, 0.0, dt * 0.5)
		light_at = big["at"] + Vector2(10, 4)
		if light <= 0.0 and c == null:
			_shaft.visible = false
	if boss.act == "arrive":
		_arrive(dt, c)


## Him, by the scene's clock: behind the trunk he saws; then he looks along the blade, at the hero, and takes it on his shoulder.
func _arrive(dt: float, c) -> void:
	var t: float = c.t if c != null else 0.0
	boss.clock += dt
	boss.turn = PI * 0.5
	if c != null and t < Cine.GOES or c == null:
		# (to and fro, long and slow; the gloves draw back of themselves)
		var ph: float = boss.clock * TAU / 1.7
		boss.arr = 36.0 * sin(ph)
		if int(ph / PI) != int((ph - dt * TAU / 1.7) / PI):
			boss.low("scraper_claw", -5.0 if c != null else -13.0, 0.5 if int(ph / PI) % 2 == 0 else 0.62)
		if c != null and randf() < 0.8 and absf(cos(ph)) > 0.3:
			pour(big["at"] + Vector2(randf_range(-24, 24), -24.0), 1)
	else:
		boss.arr = move_toward(boss.arr, 0.0, dt * 60.0)
	if t < Cine.GLOVES:
		boss.clip = "behind"
		boss.ct = 0.0
	elif t < Cine.TAKES:
		boss.clip = "behind"
		boss.ct = t - Cine.GLOVES + 0.9 if t >= Cine.LOOKS - 0.0 else 0.4 * (t - Cine.GLOVES)
	elif t < Cine.OVER:
		if boss.clip != "shoulder":
			boss.gear.ring(8.0, 44.0)
		boss.clip = "shoulder"
		boss.ct = t - Cine.TAKES
	if big["met"] and c == null:
		# (over: the fight goes on from this picture)
		boss.act = ""
		boss.arr = 0.0
		boss.rest = 1.0
		boss.play("stand")
		Ink.drop("folk_foreman_come")
