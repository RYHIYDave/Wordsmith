## THE PYRAMID, the desert's fourth floor, as it is walked (src/art/pyramid_floor.ts laid and painted it, tools/godot_pyramid_floor.ts
## baked it: assets/pyramid_floor/). Behind the desert's switch (desert.gd DESERT, off: `--desert=1`; main.gd _build, the place
## "pyramid_floor"). (The first look's five stills are pyramid.gd's, the place "pyramid".)
##   THE GROUND comes in by blocks round him, a picture of numbers: what a dot is made of, its own light, its height, its face. ONE
##     SHADER colours it and puts the beam's light to it, so the beam lights what it passes wherever it is turned.
##   THE PAINT IS ALIVE: every painted figure and every head is one instance of one MultiMesh; a head is dealt again as he passes. A
##     figure with pink eyes is one that will step out: a wall's pack is as many as are painted on it. Its white shape stays.
##   THE BEAM falls on the first mirror and goes from mirror to mirror (`_trace`). A turning mirror that is struck goes round one
##     notch; AS SOON AS ITS LIGHT FALLS ON THE NEXT it falls into its socket (`_catch`) and no blow turns it any more, and the beam
##     springs on. What stands in it burns: monsters only. The disc over the gold room's door blazes when it is reached, and the door
##     grinds open by it, a second in which nothing hurts him; the last hall cleared opens it too.
##   THREE LAYINGS (art/pyramid_floor.ts WAYS), one a visit (new_floor.gd): each its own files, the pictures they share in SHARED.
##   THE TRAPS hurt whoever is in them, him and them alike: plates (spears), blades, the painted archers.
##   THE PACKS wait held: in sight, under the floor, in a wall, a whole rank behind him; the great guardian by the last door.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const HideClip := preload("res://scripts/hide_clip.gd")
const Arrow := preload("res://scripts/arrow.gd")
const SHARED := "res://assets/pyramid_floor/"
const AWAKE_MOST := 46
const GIVE_UP := 24.0
const HERO_R := 0.3
const ZPX := 39.2
const SEGS := 6
## (how fast the beam springs on from a mirror that has caught, tiles a second)
const SPRING := 62.0
const FIRST := {"up": 13.0, "z": 1.6}

## (its files: the laying dealt this visit)
var DIR := SHARED
var main = null
var hero = null
var monsters = null
var map = null
var flats: Node2D
var stands: Node2D
var land := {}
## (for the checks: what has happened, how often)
var told := {}
var _t := 0.0
var _ground: Node2D
var _mats: Array[ShaderMaterial] = []
var _ground_mat: ShaderMaterial
var _front_mat: ShaderMaterial
var _tones: Texture2D
var _blocks := {}
var _coming := {}
var _all_blocks := {}
var _things: Texture2D
var _thing := {}
var _wall_at := {}
var _figs: MultiMesh
var _fig: Array = []
var _look_in := 0.0
var _mirrors: Array = []
var _segs: Array = []
var _beam_key := ""
var _beam_nodes: Array = []
var _beam_of := {}
var _beam_mat: ShaderMaterial
var _burn_in := 0.0
var _burning := {}
var _burn_mat: ShaderMaterial
var _glares: Array = []
var _packs := {}
var _plates: Array = []
var _blades: Array = []
var _bows := {"t": 0.0, "at": "rest", "left": 0}
var _shots: Array = []
var _props := {}
var _bits: Array = []
var _bit_node: Node2D
var _leaves: Array = []
var _door := 0.0
var _door_open := false
var _clear := 0.0
## WHAT LIVES IN THE PAINTED RIVER, and the light before the beam.
const River := preload("res://scripts/pyramid_river.gd")
var _river = null


static func _json(f: String, dir := SHARED):
	return JSON.parse_string(FileAccess.get_file_as_string(dir + f + ".json"))


func _init(from := SHARED) -> void:
	DIR = from
	land = _json("floor", DIR)
	for b in land["blocks"]:
		_all_blocks[Vector2i(int(b[0]), int(b[1]))] = true


func _say(what: String) -> void:
	told[what] = int(told.get(what, 0)) + 1


# --- the light ---

## What every lit thing here shares: the beam's pieces, the hero's own pool, a stuff's nine tones.
const LIGHT := """
uniform sampler2D tones : filter_nearest;
uniform vec4 seg_a[6];
uniform vec4 seg_b[6];
uniform int segs = 0;
uniform vec2 him = vec2(0.0);
// (in hard steps. On the floor: where the beam lies on it, then two steps and a breath of it; on a wall that faces it: two)
float lit(vec3 p, vec3 n) {
	float v = 0.0;
	bool ground = n.z > 0.5;
	for (int i = 0; i < segs; i++) {
		vec3 a = seg_a[i].xyz;
		vec3 d = seg_b[i].xyz - a;
		vec3 w = a - p;
		vec3 e = w + d + vec3(0.25, 0.25, 0.0);
		if (ground) {
			w.xy += d.xy * clamp(-dot(w.xy, d.xy) / max(0.001, dot(d.xy, d.xy)), 0.0, 1.0);
			float l = dot(w.xy, w.xy);
			float m = dot(e.xy, e.xy);
			v = max(v, l < 0.13 ? 4.9 : (l < 0.62 ? 2.7 : (l < 3.6 ? 1.3 : (l < 12.0 ? 0.55 : 0.0))));
			v = max(v, m < 1.1 ? 2.6 : (m < 5.0 ? 1.4 : 0.0));
		} else {
			w += d * clamp(-dot(w, d) / max(0.001, dot(d, d)), 0.0, 1.0);
			float l = dot(w, w);
			float m = dot(e, e);
			v = max(v, dot(w, n) < 0.0 ? 0.0 : (l < 3.6 || m < 3.0 ? 2.2 : (l < 13.0 ? 1.1 : 0.0)));
		}
	}
	return v + 0.8 * max(0.0, 1.0 - distance(him, p.xy) / 3.8);
}
"""
const NUMBERS := """
shader_type canvas_item;
render_mode unshaded;
%s
uniform float see = 1.0;
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	int r = int(c.r * 255.0 + 0.5);
	int stuff = r / 8;
	int f = r - stuff * 8;
	float v = c.g * 255.0 / 28.0;
	float z = c.b * 255.0 / 32.0;
	if (stuff < 31) {
		vec2 w = floor(world) + 0.5;
		vec2 q = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5 + 1.225 * z;
		vec3 n = f == 0 ? vec3(0.0, 0.0, 1.0) : (f == 1 ? vec3(0.0, 1.0, 0.0) : (f == 2 ? vec3(1.0, 0.0, 0.0) : vec3(0.7071, 0.7071, 0.0)));
		float add = lit(vec3(q, z), n);
		v += stuff == 13 ? min(add, 1.6) * 0.5 : add;
		float par = mod(floor(w.x) + floor(w.y), 2.0);
		v = clamp(v, 0.0, 8.0);
		float i = floor(v);
		i += (v - i) > 0.46 + 0.08 * par ? 1.0 : 0.0;
		COLOR = vec4(texelFetch(tones, ivec2(int(min(8.0, i)), stuff), 0).rgb, c.a * see);
	} else {
		COLOR = vec4(0.1059, 0.1059, 0.2588, c.a * see);
	}
}
"""
## A painted figure: lit as the plaster it is on is lit there. INSTANCE_CUSTOM: its picture on the sheet; COLOR: (where its wall is,
## which wall, whether it is bare plaster).
const PAINTED := """
shader_type canvas_item;
render_mode unshaded;
%s
uniform vec2 sheet = vec2(512.0);
uniform vec4 fires[3];
varying vec2 world;
varying vec2 uv;
varying flat vec4 what;
void vertex() {
	what = COLOR;
	uv = (INSTANCE_CUSTOM.xy + VERTEX * INSTANCE_CUSTOM.zw) / sheet;
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
void fragment() {
	vec4 c = texture(TEXTURE, uv);
	vec3 p;
	vec3 n;
	float own;
	if (what.g < 0.5) {
		p.y = what.r; p.x = world.x / 32.0 + p.y; n = vec3(0.0, 1.0, 0.0); own = 3.1;
	} else {
		p.x = what.r; p.y = p.x - world.x / 32.0; n = vec3(1.0, 0.0, 0.0); own = 2.3;
	}
	p.z = ((p.x + p.y) * 16.0 - world.y) / 39.2;
	// (the bowls of fire, as the bake has them on the plaster round it)
	float f = 0.0;
	for (int i = 0; i < 3; i++) {
		vec3 q = fires[i].xyz - p;
		float l = dot(q, q);
		f = max(f, fires[i].w * (dot(q, n) < 0.0 ? 0.0 : (l < 1.82 ? 2.5 : (l < 6.8 ? 1.3 : (l < 17.6 ? 0.55 : 0.0)))));
	}
	float v = clamp(own + max(f, lit(p, n)) + what.b * 1.1, 0.0, 7.99);
	v = floor(v * 2.0) / 2.0;
	int i = int(v);
	vec3 k = mix(texelFetch(tones, ivec2(i, 0), 0).rgb, texelFetch(tones, ivec2(min(8, i + 1), 0), 0).rgb, v - float(i)) / texelFetch(tones, ivec2(5, 0), 0).rgb;
	COLOR = vec4(min(vec3(1.0), c.rgb * k), c.a);
}
"""


func _mat(code: String, light := false) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code % LIGHT if light else code
	if light:
		m.set_shader_parameter("tones", _tones)
		_mats.append(m)
	return m


# --- laid ---

func lay(ground: Node2D, on) -> void:
	map = on
	_ground = ground
	_tones = load(SHARED + "tones.png")
	_things = load(SHARED + "things.png")
	_thing = _json("things")
	_ground_mat = _mat(NUMBERS, true)
	_front_mat = _mat(NUMBERS, true)
	_lay_people()
	_lay_stands()
	_lay_props()
	_lay_mirrors()
	_lay_traps()
	_lay_king()
	for x in range(int(land["front"]["door"][0]), int(land["front"]["door"][1])):
		map.shut[(int(land["front"]["y"]) - 1) * map.w + x] = 1
	_bit_node = Node2D.new()
	_bit_node.draw.connect(_draw_bits)
	_bit_node.z_index = 1
	_river = River.new(self)
	# (under the painted people)
	_ground.move_child(_people, -1)
	add_child(_bit_node)


func _quad() -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(0, 1), Vector2(1, 1)])
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, a)
	return m


## WHAT IS PAINTED ON THE WALLS: the guards and archers (`_fig`: two instances each, body and head), and the paintings (`_paint`: one for all
## that never moves, one for every head that can turn, one for a hand that pulls). The pictures are flat (art/pyramid_walls.ts), leant here
## to their wall and turned over for the other way.
func _lay_people() -> void:
	var W: Dictionary = _json("wall")
	_wall_at = W["at"]
	_scene = W["scenes"]
	var many: int = land["figures"].size() * 2
	for q in land["paintings"]:
		many += 1 + _scene[q["s"]]["heads"].size() + (1 if _scene[q["s"]].has("tug") else 0)
	_figs = MultiMesh.new()
	_figs.transform_format = MultiMesh.TRANSFORM_2D
	_figs.use_colors = true
	_figs.use_custom_data = true
	_figs.mesh = _quad()
	_figs.instance_count = many
	var n := 0
	for q in land["paintings"]:
		n = _lay_painting(q, n)
	for i in land["figures"].size():
		var f: Array = land["figures"][i]
		var onx: bool = f[1] == "x"
		var at := Iso.to_screen(f[3] if onx else f[2], f[2] if onx else f[3]) - Vector2(0, float(f[6]) * ZPX)
		var F := {"k": f[0], "x": onx, "along": float(f[2]), "at": float(f[3]), "dir": int(f[4]), "pack": f[5], "px": at.round(), "gone": false, "n": n, "turned": onx == (int(f[4]) < 0), "t": 0.0, "due": 0.3 + 2.3 * fmod(float(i) * 0.618, 1.0)}
		n += 2
		_fig.append(F)
		_dress(i, f[0])
	var node := MultiMeshInstance2D.new()
	node.multimesh = _figs
	node.texture = load(SHARED + "wall.png")
	node.material = _mat(PAINTED, true)
	node.material.set_shader_parameter("sheet", Vector2(W["size"][0], W["size"][1]))
	_ground.add_child(node)
	node.z_index = 0
	_people = node


var _people: Node2D
var _scene := {}
var _paint: Array = []


## Picture `key` as instance `n` of wall `on` ({"px": where its zero is on the screen, "at", "x"}), its own zero at (x, y) of it; `over`: turned over.
func _piece(n: int, key: String, on: Dictionary, x := 0.0, y := 0.0, over := false, bare := 0.0) -> void:
	var r: Array = _wall_at[key]
	# (a wall that runs along x falls away to the right on the screen; the other rises)
	var lean := -0.5 if on["x"] else 0.5
	var w: float = r[2]
	var x0: float = x + (1.0 - float(r[4]) if over else float(r[4]))
	var ax := Vector2(-w, -w * lean) if over else Vector2(w, w * lean)
	_figs.set_instance_transform_2d(n, Transform2D(ax, Vector2(0, r[3]), (on["px"] as Vector2) + Vector2(x0, x0 * lean - y - float(r[5]))))
	_figs.set_instance_custom_data(n, Color(r[0], r[1], r[2], r[3]))
	_figs.set_instance_color(n, Color(on["at"], 1.0 if on["x"] else 0.0, bare))


func _lay_painting(q: Dictionary, n: int) -> int:
	var onx: bool = q["wall"] == "x"
	var S: Dictionary = _scene[q["s"]]
	var w: float = S["w"]
	var left: float = float(q["from"]) + (w / 32.0 if onx else 0.0)
	var P := {"s": q["s"], "x": onx, "at": float(q["at"]), "from": float(q["from"]), "to": float(q["from"]) + w / 32.0, "mode": q["mode"], "t": 0.0, "heads": []}
	P["px"] = (Iso.to_screen(P["at"] if onx else left, left if onx else P["at"]) - Vector2(0, float(q["up"]) * ZPX)).round()
	var over: bool = q["turned"]
	_piece(n, q["s"], P, w - 1.0 if over else 0.0, 0.0, over)
	n += 1
	for i in S["heads"].size():
		var h: Array = S["heads"][i]
		var x: float = w - 1.0 - float(h[0]) if over else float(h[0])
		var H := {"n": n, "x": x, "y": float(h[1]), "f": -int(h[2]) if over else int(h[2]), "key": h[3], "look": "", "along": left - x / 32.0 if onx else left + x / 32.0, "way": "turn", "due": 0.0}
		var way = h[4]
		if way is String:
			H["way"] = way
			H["due"] = {"eyes": 1.0, "shy": 0.8, "last": 3.7}.get(way, 0.0)
		else:
			H["due"] = 0.35 + float(way) * 0.46 + 0.2 * fmod(float(i) * 0.618, 1.0)
		if q["mode"] == "door":
			# (these have long since turned to where he will come from: the last door; in his own room, the throne)
			var gold: Array = land["gold"]
			var to := Vector2(gold[0], gold[1]) if absf(P["at"] - float(gold[0] if onx else gold[1])) < 8.0 else Vector2((float(land["front"]["door"][0]) + float(land["front"]["door"][1])) / 2.0, land["front"]["y"])
			H["look"] = "a" if _side(P, H["along"], to) * float(H["f"]) > 0.0 else "b"
		else:
			H["look"] = "a"
		_head(P, H)
		P["heads"].append(H)
		n += 1
	if S.has("tug"):
		P["tug"] = {"n": n, "x": w - 1.0 if over else 0.0, "over": over, "before": int(S["tug"]), "is": 0}
		_piece(n, str(q["s"]) + "_tug0", P, P["tug"]["x"], 0.0, over)
		n += 1
	_paint.append(P)
	return n


## (how far to the right of `along` on the wall, as the screen has it, `p` is)
func _side(on: Dictionary, along: float, p: Vector2) -> float:
	return along - p.y if on["x"] else p.x - along


## A head as it looks: `a` its own way, `b` behind it (the same picture turned over), `o` out of the wall, `g` its own way, its eye gone back.
func _head(P: Dictionary, H: Dictionary) -> void:
	var over: bool = (int(H["f"]) > 0) != (H["look"] == "b")
	_piece(H["n"], "%s_%s" % [H["key"], "a" if H["look"] == "b" else H["look"]], P, H["x"], H["y"], over)


## Figure `i` as `kind`; "gone": only its white shape.
func _dress(i: int, kind: String) -> void:
	var f: Dictionary = _fig[i]
	if kind == "gone":
		f["gone"] = true
		_piece(f["n"], str(f["k"]) + "_gone", f, 0.0, 0.0, f["turned"], 1.0)
		_figs.set_instance_transform_2d(int(f["n"]) + 1, Transform2D(Vector2.ZERO, Vector2.ZERO, f["px"]))
		return
	_piece(f["n"], kind, f, 0.0, 0.0, f["turned"])
	var h: Array = _scene[kind]["heads"][0]
	f["head"] = {"n": int(f["n"]) + 1, "x": -float(h[0]) if f["turned"] else float(h[0]), "y": float(h[1]), "f": 1 if f["turned"] else -1, "key": h[3], "look": f["head"]["look"] if f.has("head") else "a", "along": f["along"], "way": "shy" if i % 5 == 3 else "turn", "due": f["due"]}
	_head(f, f["head"])


## Which look a head has, once its time has come; `t`: how long he has been near.
func _look_of(P: Dictionary, H: Dictionary, t: float, h: Vector2) -> String:
	if H["way"] == "never" or t < float(H["due"]):
		return "a"
	var side: float = _side(P, H["along"], h)
	var ahead: bool = side * float(H["f"]) > 0.0
	if H["way"] == "eyes":
		return "a" if ahead else "g"
	if H["way"] == "shy":
		# (it looks at him only as long as he does not look)
		var it := Vector2(P["at"], H["along"]) if P["x"] else Vector2(H["along"], P["at"])
		if (it - h).normalized().dot(hero.face) > (0.25 if H.get("away", false) else 0.5):
			H["away"] = true
			return "b" if ahead else "a"
		H["away"] = false
	# (a head does not dither at the edge of a turn: it holds till he is well over it)
	var wide: float = 3.6 if P.has("heads") else 1.7
	if absf(side) < wide + (0.7 if H["look"] == "o" else 0.0):
		return "o"
	return "a" if ahead else "b"


## THE PAINTED HEADS GO AFTER HIM, ten times a second, each in its own time: never all together.
func _turn_heads(dt: float) -> void:
	_look_in -= dt
	if _look_in > 0.0:
		return
	_look_in = 0.1
	var h: Vector2 = hero.world
	for P in _paint:
		if P["mode"] != "look":
			continue
		var along: float = h.y if P["x"] else h.x
		var off: float = (h.x if P["x"] else h.y) - float(P["at"])
		var near: bool = off > -1.0 and off < 13.0 and along > float(P["from"]) - 5.0 and along < float(P["to"]) + 5.0
		if not near and P["t"] <= 0.0:
			continue
		P["t"] = clampf(float(P["t"]) + (0.1 if near else -0.12), 0.0, 6.0)
		for H in P["heads"]:
			var look := _look_of(P, H, P["t"], h)
			if look != H["look"]:
				H["look"] = look
				_head(P, H)
				_say("heads")
		if P.has("tug"):
			var T: Dictionary = P["tug"]
			var now := int(P["t"] > 0.4 and P["t"] < float(P["heads"][T["before"]]["due"]) and fmod(P["t"], 0.5) < 0.25)
			if now != T["is"]:
				T["is"] = now
				_piece(T["n"], "%s_tug%d" % [P["s"], now], P, T["x"], 0.0, T["over"])
	for f in _fig:
		if f["gone"] or f.has("up"):
			continue
		var H: Dictionary = f["head"]
		var look: String
		if str(f["pack"]).begins_with("hall3"):
			look = "a" if _side(f, f["along"], Vector2((float(land["front"]["door"][0]) + float(land["front"]["door"][1])) / 2.0, land["front"]["y"])) * float(H["f"]) > 0.0 else "b"
		else:
			var past: float = (h.y if f["x"] else h.x) - float(f["along"])
			var near: bool = absf(past) < 11.0 and absf((h.x if f["x"] else h.y) - float(f["at"])) < 13.0
			if not near and f["t"] <= 0.0:
				continue
			f["t"] = clampf(float(f["t"]) + (0.1 if near else -0.1), 0.0, 4.0)
			look = _look_of(f, H, f["t"], h)
		if look != H["look"]:
			H["look"] = look
			_head(f, H)
			_say("heads")


func _stand(tex: Texture2D, r: Array, at: Vector2, d: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = tex
	s.centered = false
	s.region_enabled = true
	s.region_rect = Rect2(r[0], r[1], r[2], r[3])
	s.position = Vector2(0, d * Iso.HH)
	s.offset = at.round() + Vector2(r[4], r[5]) - s.position
	stands.add_child(s)
	return s


func _put(key: String, x: float, y: float, d := 0.0) -> Sprite2D:
	return _stand(_things, _thing[key], Iso.to_screen(x, y), x + y + d)


## A thing's picture changed for another, where it stands.
func _swap(s: Sprite2D, key: String, x: float, y: float, d := 0.0) -> void:
	var r: Array = _thing[key]
	s.region_rect = Rect2(r[0], r[1], r[2], r[3])
	s.position = Vector2(0, (x + y + d) * Iso.HH)
	s.offset = Iso.to_screen(x, y).round() + Vector2(r[4], r[5]) - s.position


func _lay_stands() -> void:
	var sheet: Texture2D = load(DIR + "stands.png")
	for e in _json("stands", DIR):
		var s := _stand(sheet, [e["sx"], e["sy"], e["w"], e["h"], 0, 0], Vector2(e["x"], e["y"]), e["d"])
		s.material = _ground_mat if e["id"] == "stump" else _front_mat
		if str(e["id"]).begins_with("leaf"):
			_leaves.append([s, -1.0 if e["id"] == "leaf1" else 1.0, s.offset])
	var F: Dictionary = land["front"]
	_disc = _put("disc", (float(F["door"][0]) + float(F["door"][1])) / 2.0, F["y"], 0.02)
	_disc.visible = false


func _lay_props() -> void:
	var chest: Texture2D = load("res://assets/dunes/chest.png")
	for p in map.props:
		if p["kind"] == "chest":
			_props[int(p["i"])] = [p, _stand(chest, [0, 0, 56, 64, -28, -48], Iso.to_screen(p["x"], p["y"]), p["x"] + p["y"])]
		else:
			_props[int(p["i"])] = [p, _put("jar%d" % int(p["pic"]), p["x"], p["y"])]


func _watch_props() -> void:
	for i in _props.keys():
		var p: Dictionary = _props[i][0]
		if int(p["state"]) == 0:
			continue
		var s: Sprite2D = _props[i][1]
		if p["kind"] == "chest":
			s.region_rect.position.x = 56
		else:
			_swap(s, "shards%d" % int(p["pic"]), p["x"], p["y"], -0.4)
			burst(Vector2(p["x"], p["y"]), 7, 80.0, ["#b8623c", "#3558bc", "#2f8a64"][int(p["pic"])])
			_say("jars")
		_props.erase(i)


## HIS THRONE'S KING on it, and his picture over him.
func _lay_king() -> void:
	var K: Dictionary = _json("king")
	var g := Vector2(land["gold"][0], land["gold"][1])
	var mid := float(land["apse"]) / 2.0
	var p := Sprite2D.new()
	p.texture = load(SHARED + "paint_seated.png")
	p.centered = false
	p.position = (Iso.to_screen(g.x + mid, g.y + mid) - Vector2(0, 0.74 * ZPX)).round() + Vector2(K["paint_seated"]["x"], K["paint_seated"]["y"])
	p.modulate = Color(0.94, 0.86, 0.78)
	_ground.add_child(p)
	_kings = [p]
	# (THE PHARAOH himself, standing before it: pharaoh2.gd; without him, his sleeping picture)
	if King2.PHARAOH_2:
		p.visible = false
		king2 = King2.new()
		king2.lay(self)
		return
	var m: Dictionary = K["king_seated"]
	var tex: Texture2D = load(SHARED + "king_seated.png")
	_stand(tex, [0, 0, m["w"], m["h"], m["x"], m["y"]], Iso.to_screen(g.x, g.y) - Vector2(0, float(land["dais"]) * ZPX), g.x + g.y - 0.2)


var _kings: Array = []
const King2 := preload("res://scripts/pharaoh2.gd")
var king2 = null


## THE HERO HAS FALLEN TO THE KING AND WAKES (main.gd _retry_wake): the king whole again on his feet, his hall as it was, none of his dead left.
func again() -> void:
	if king2 == null:
		return
	king2.gone()
	king2 = King2.new()
	king2.lay(self)
	for m in monsters.list:
		if is_instance_valid(m) and m.kind == "pharaoh2" and not m.dead and not m.is_queued_for_deletion():
			king2.take(m)


# --- the ground by blocks ---

func _stream(now := false) -> void:
	var cam := get_viewport().get_camera_2d()
	var c: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) if now or cam == null else cam.get_screen_center_position()
	var half := get_viewport_rect().size / 2.0
	var size := float(land["block"])
	var a := ((c - half - Vector2(190, 150)) / size).floor()
	var b := ((c + half + Vector2(190, 150)) / size).floor()
	for y in range(int(a.y), int(b.y) + 1):
		for x in range(int(a.x), int(b.x) + 1):
			var k := Vector2i(x, y)
			if _blocks.has(k) or not _all_blocks.has(k):
				continue
			var path := DIR + "g_%d_%d.png" % [x, y]
			if now:
				_put_block(k, load(path))
			elif not _coming.has(k):
				_coming[k] = path
				ResourceLoader.load_threaded_request(path)
	var put := 0
	for k in _coming.keys():
		if put >= 2:
			break
		var st := ResourceLoader.load_threaded_get_status(_coming[k])
		if st == ResourceLoader.THREAD_LOAD_LOADED:
			_put_block(k, ResourceLoader.load_threaded_get(_coming[k]))
			_coming.erase(k)
			put += 1
		elif st != ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			_coming.erase(k)
	var far := Rect2(c - half, half * 2.0).grow(size * 1.05)
	for k in _blocks.keys():
		if not far.intersects(Rect2(Vector2(k) * size, Vector2(size, size))):
			_blocks[k].queue_free()
			_blocks.erase(k)


func _put_block(k: Vector2i, tex: Texture2D) -> void:
	if _blocks.has(k):
		return
	var s := Sprite2D.new()
	s.texture = tex
	s.centered = false
	s.material = _ground_mat
	s.position = Vector2(k) * float(land["block"])
	_ground.add_child(s)
	# (under the painted people, who are on it)
	_ground.move_child(s, 0)
	_blocks[k] = s


# --- the beam ---

func _lay_mirrors() -> void:
	_beam_mat = _mat(BEAM)
	_burn_mat = _mat(BURNS)
	for q in land["mirrors"]:
		var outs: Array = []
		for o in q["outs"]:
			outs.append(Vector2(o[0], o[1]))
		var M := {"at": Vector2(q["x"], q["y"]), "outs": outs, "i": int(q["start"]), "right": int(q["right"]), "turns": q["turns"], "way": outs[int(q["start"])], "from": Vector2.ZERO, "swing": 1.0, "rest": 0.0, "lit": false, "caught": not q["turns"], "itch": 0.0, "back": Vector2.ZERO}
		M["pic"] = _put("mirror0", q["x"], q["y"])
		M["glare"] = _glare(105.0 if q["turns"] else 70.0)
		_mirrors.append(M)
	_sky = _glare(0.0)
	_trace()


var _sky


func _open(p: Vector2) -> bool:
	# (over a pit too: it is light)
	return map.tile(floori(p.x), floori(p.y)) in [1, 3] and map.shut[floori(p.y) * map.w + floori(p.x)] == 0


## THE WAY OF THE LIGHT, from the first mirror on: each piece [from, to, whether it burns]. Past the mirror that has just caught
## (`_from`) it has only come `_run` tiles yet.
var _from := -1
var _run := 0.0
func _trace() -> void:
	var up: float = land["beam_up"]
	for M in _mirrors:
		M["lit"] = false
	var a0: Vector2 = _mirrors[0]["at"]
	_segs = [[Vector3(a0.x - 0.25, a0.y - 0.25, FIRST["up"]), Vector3(a0.x, a0.y, FIRST["z"]), false]]
	_mirrors[0]["back"] = Vector2.ZERO
	var k := 0
	var left := 1e9
	var disc := false
	while k >= 0:
		var M: Dictionary = _mirrors[k]
		M["lit"] = true
		if k == _from:
			left = _run
		var p: Vector2 = M["at"]
		var way: Vector2 = M["way"]
		var next := -1
		var g := 0.0
		var end := p
		var high := up
		var last: bool = k == _mirrors.size() - 1
		var hit := false
		while g < 90.0 and left > 0.0:
			g += 0.1
			left -= 0.1
			end = p + way * g
			for j in _mirrors.size():
				if j != k and not _mirrors[j]["lit"] and end.distance_to(_mirrors[j]["at"]) < 0.3:
					next = j
					end = _mirrors[j]["at"]
			if next >= 0:
				break
			# (the disc over the door: up to it from the last mirror; and in through the open door to the king's)
			if last and way.y < -0.99:
				var door := float(land["front"]["y"])
				if _door <= 0.0 and end.y <= door:
					end.y = door
					high = 4.35
					hit = true
					break
				if _door > 0.0 and end.y < door - 3.0:
					end = Vector2(land["gold"][0], land["gold"][1]) + Vector2(0.25, 0.25)
					high = 5.36
					hit = true
					_say("the king lit")
					break
				if _door > 0.0 and end.y < door + 0.1:
					continue
			if not _open(end):
				break
		_segs.append([Vector3(p.x, p.y, up), Vector3(end.x, end.y, high), true])
		if next >= 0:
			_mirrors[next]["back"] = -way
		disc = disc or (hit and M["caught"])
		if (next >= 0 or hit) and M["swing"] >= 1.0 and int(M["i"]) == int(M["right"]) and not M["caught"]:
			_catch(k)
			break
		k = next
	if disc and not _disc_lit:
		_light_disc()
	_show_beam()


## A MIRROR THAT HAS FOUND THE NEXT ONE falls into its socket: a clang, a ring of dust, gold all round it; and the beam springs on.
func _catch(k: int) -> void:
	var M: Dictionary = _mirrors[k]
	M["caught"] = true
	M["drop"] = 0.0
	_from = k
	_run = 0.0
	_say("mirrors caught")
	main.sfx.play("gate_fall", -1.0)
	main.sfx.play("bell_ring", -4.0)
	hero.kick(2.4)
	var at: Vector2 = M["at"]
	for i in 26:
		var a := i / 26.0 * TAU
		var s := Iso.to_screen(at.x, at.y)
		_bits.append([s + Vector2(cos(a) * 26.0, sin(a) * 13.0), Vector2(cos(a) * 170.0, sin(a) * 85.0 - 24.0), 0.55, Color("#e8c98e").darkened(randf() * 0.3), 4.0])
	burst(at, 10, 150.0, "#ffe08a", 60.0)


var _disc_lit := false
var _disc: Sprite2D
var _disc_t := 0.0
## THE DISC OVER THE DOOR TAKES THE SUN: grey to blazing gold; and by its light the door goes.
func _light_disc() -> void:
	_disc_lit = true
	_say("the disc lit")
	if _door_open:
		return
	main.sfx.play("bell_ring", 0.0)
	main.sfx.play("seal_burn", -3.0)
	hero.kick(1.6)
	var x: float = (float(land["front"]["door"][0]) + float(land["front"]["door"][1])) / 2.0
	burst(Vector2(x, float(land["front"]["y"]) + 0.1), 16, 190.0, "#ffe08a", 4.35 * ZPX)
	# (one second in which nobody hits him)
	hero._invuln = maxf(hero._invuln, 1.1)
	_later = 0.45


var _later := 0.0
func _blaze(dt: float) -> void:
	if _later > 0.0:
		_later -= dt
		if _later <= 0.0:
			open_door("the sun")
	if _from >= 0 and _run < 400.0:
		_run += SPRING * dt
		_trace()
	for M in _mirrors:
		if M.has("drop"):
			M["drop"] = float(M["drop"]) + dt
			if M["drop"] > 0.16:
				M.erase("drop")
	if not _disc_lit:
		return
	_disc_t = minf(1.0, _disc_t + dt / 0.3)
	_disc.visible = true
	# (white hot as it takes, then gold, breathing a little)
	var k := 1.0 + 1.6 * pow(1.0 - _disc_t, 2.0) + 0.06 * sin(_t * 3.0)
	_disc.modulate = Color(k, k, k, _disc_t * (1.0 - 0.86 * _clear))


## (which of the eight pictures of a mirror faces between where the light comes from and where it goes)
func _facing(M: Dictionary) -> int:
	var v: Vector2 = M["way"] + (M["back"] if M["back"] != Vector2.ZERO else M["way"] * 0.01)
	if v.length() < 0.2:
		v = (M["way"] as Vector2).orthogonal()
	return posmod(roundi(v.angle() / (PI / 4.0)), 8)


func _show_beam() -> void:
	# (a piece that has not moved keeps its picture)
	var had := _beam_of
	_beam_of = {}
	for s in _segs:
		var a: Vector3 = s[0]
		var b: Vector3 = s[1]
		var key := [a, b]
		if had.has(key):
			_beam_of[key] = had[key]
			had.erase(key)
			continue
		_beam_nodes = []
		_beam_of[key] = _beam_nodes
		_strip(Iso.to_screen(a.x, a.y) - Vector2(0, a.z * ZPX), Iso.to_screen(b.x, b.y) - Vector2(0, b.z * ZPX), a.x + a.y, b.x + b.y, 1.0 if s[2] else 1.5)
	for key in had:
		for n in had[key]:
			n.queue_free()
	_sky_at()
	for M in _mirrors:
		_swap(M["pic"], ("caught%d" if M["caught"] and M["turns"] else "mirror%d") % _facing(M), M["at"].x, M["at"].y)
		M["pic"].position.x = M.get("lean", 0.0)
		M["pic"].self_modulate = Color.WHITE if M["lit"] else Color(0.42, 0.36, 0.44)
		M["glare"].visible = M["lit"]
		_glare_at(M["glare"], Iso.to_screen(M["at"].x, M["at"].y) - Vector2(0, 1.6 * ZPX), M["at"].x + M["at"].y + 0.6)


## Where the beam ends: on the disc, his or the door's; or on the wall that was cut away there, a small round of light.
func _sky_at() -> void:
	var last: Vector3 = _segs[-1][1]
	_sky.scale = Vector2.ONE * (1.0 if last.z > 3.0 else 0.45)
	_glare_at(_sky, Iso.to_screen(last.x, last.y) - Vector2(0, last.z * ZPX), last.x + last.y + 0.6)


func _strip(a: Vector2, b: Vector2, da: float, db: float, wide: float, mat: ShaderMaterial = null) -> void:
	var n := maxi(1, int(ceilf(absf(db - da) / 1.5)))
	var side := (b - a).normalized().orthogonal() * 12.0 * wide
	var long := a.distance_to(b)
	for i in n:
		var k0 := float(i) / n
		var k1 := float(i + 1) / n
		var p0 := a.lerp(b, k0)
		var p1 := a.lerp(b, k1)
		var pos := Vector2(0, lerpf(da, db, (k0 + k1) / 2.0) * Iso.HH)
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = PackedVector2Array([p0 - side - pos, p1 - side - pos, p0 + side - pos, p1 + side - pos])
		arr[Mesh.ARRAY_TEX_UV] = PackedVector2Array([Vector2(k0 * long, -1), Vector2(k1 * long, -1), Vector2(k0 * long, 1), Vector2(k1 * long, 1)])
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, arr)
		var node := MeshInstance2D.new()
		node.mesh = m
		node.material = mat if mat != null else _beam_mat
		node.position = pos
		stands.add_child(node)
		_beam_nodes.append(node)


## The beam's pieces nearest him are the ones the walls are lit by: SEGS of them.
func _light() -> void:
	var h := Vector2(hero.world.x, hero.world.y)
	var L := _segs.duplicate()
	# (the day at the head of the stairs)
	if h.y < 34.0 and h.x < 54.0:
		L.append([Vector3(9.5, 18.5, 5.2), Vector3(14.5, 18.5, 3.4), false])
	if L.size() > SEGS:
		L.sort_custom(func(p, q): return _off(p, h) < _off(q, h))
	var a: Array[Vector4] = []
	var b: Array[Vector4] = []
	for i in SEGS:
		if i < L.size() and _off(L[i], h) < 34.0:
			var p: Vector3 = L[i][0]
			var q: Vector3 = L[i][1]
			a.append(Vector4(p.x, p.y, p.z, 1.0))
			b.append(Vector4(q.x, q.y, q.z, 2.6))
	var n := a.size()
	while a.size() < SEGS:
		a.append(Vector4.ZERO)
		b.append(Vector4.ZERO)
	for m in _mats:
		m.set_shader_parameter("seg_a", a)
		m.set_shader_parameter("seg_b", b)
		m.set_shader_parameter("segs", n)
		m.set_shader_parameter("him", h)
	# (the three bowls nearest him light those who are painted beside them)
	var B: Array = land["fires"].duplicate()
	B.sort_custom(func(p, q): return h.distance_squared_to(Vector2(p[0], p[1])) < h.distance_squared_to(Vector2(q[0], q[1])))
	var f: Array[Vector4] = []
	for i in 3:
		f.append(Vector4(B[i][0], B[i][1], land["fire_up"], 1.0) if i < B.size() else Vector4.ZERO)
	_people.material.set_shader_parameter("fires", f)


func _off(s: Array, h: Vector2) -> float:
	return Geometry2D.get_closest_point_to_segment(h, Vector2(s[0].x, s[0].y), Vector2(s[1].x, s[1].y)).distance_to(h)


## A BLOW NEAR A MIRROR turns it one notch, if it is one that turns (hero.gd _break_props and bells_at_wall).
func struck(at: Vector2, rad: float) -> void:
	if king2 != null:
		king2.struck(at, rad)
	for M in _mirrors:
		if not M["turns"] or M["caught"] or M["rest"] > 0.0 or M["at"].distance_to(at) > rad + 0.8:
			continue
		M["i"] = (int(M["i"]) + 1) % M["outs"].size()
		M["from"] = M["way"]
		M["swing"] = 0.0
		M["rest"] = 0.6
		main.sfx.play("mirror_swing", -2.0)
		main.sfx.play("bell_ring", -14.0)
		burst(M["at"] + Vector2(0.3, 0.3), 8, 120.0, "#fff0b0", 50.0)
		hero.kick(0.7)
		_say("mirrors struck")


## A BODY THAT FALLS AGAINST A MIRROR knocks it on a notch, as a blow does: so a fight beside one turns it.
const FALLS := 3.0
var _down := {}
func _bodies() -> void:
	for m in monsters.list:
		if is_instance_valid(m) and m.dead and not _down.has(m.get_instance_id()):
			_down[m.get_instance_id()] = true
			for M in _mirrors:
				if M["turns"] and not M["caught"] and M["at"].distance_squared_to(m.world) < FALLS * FALLS:
					struck(M["at"], 0.0)


func _swing(dt: float) -> void:
	_bodies()
	var moved := false
	for M in _mirrors:
		M["rest"] = maxf(0.0, M["rest"] - dt)
		if M["swing"] >= 1.0:
			continue
		M["swing"] = minf(1.0, M["swing"] + dt / 0.42)
		var k: float = M["swing"]
		k = 1.0 - pow(1.0 - k, 3.0)
		var to: Vector2 = M["outs"][M["i"]]
		M["way"] = to if M["swing"] >= 1.0 else M["from"].rotated(wrapf(to.angle() - M["from"].angle(), -PI, PI) * k)
		moved = true
	if moved:
		_trace()


## A LIT MIRROR THAT DOES NOT STAND RIGHT IS RESTLESS: it shivers on its stand, and its beam swings a hand's breadth to and fro over
## the floor, again and again, while he is anywhere near; AND THE ONE IT LOOKS FOR ANSWERS: once the light is within a notch of it,
## the next glass (or the door's disc) glints, once, and a thread of light runs from it to this one.
const SHIVER := 1.3
const STILL := 0.9
const WIDE := 0.055
var _shake_in := 0.0
var _glints: Array = []
func _tempt(dt: float) -> void:
	_shake_in -= dt
	var tick := _shake_in <= 0.0
	if tick:
		_shake_in = 0.045
	var moved := false
	for k in _mirrors.size():
		var M: Dictionary = _mirrors[k]
		if not M["turns"] or not M["lit"] or M["caught"] or M["swing"] < 1.0 or int(M["i"]) == int(M["right"]):
			M["itch"] = 0.0
			M["lean"] = 0.0
			continue
		var was: float = M["itch"]
		M["itch"] = was + dt
		if M["itch"] > 0.12 and (int(M["i"]) + 1) % M["outs"].size() == int(M["right"]) and int(M.get("glint", -1)) != int(M["i"]):
			M["glint"] = M["i"]
			_glint(k)
		if not tick or M["at"].distance_squared_to(hero.world) > 26.0 * 26.0:
			continue
		var c := fmod(M["itch"], SHIVER + STILL) - STILL
		var a := 0.0 if c < 0.0 else sin(c * TAU * 2.3) * sin(PI * c / SHIVER) * WIDE
		var way: Vector2 = (M["outs"][M["i"]] as Vector2).rotated(a)
		if way != M["way"]:
			M["way"] = way
			moved = true
			M["lean"] = 0.0 if absf(a) < WIDE * 0.3 else signf(a)
		if c >= 0.0 and c < 0.05 and M["at"].distance_squared_to(hero.world) < 81.0:
			main.sfx.play("mirror_swing", -19.0)
	if moved:
		_trace()
	for g in _glints:
		g["t"] += dt
		var t: float = g["t"]
		var on := clampf(1.0 - t / 1.1, 0.0, 1.0)
		g["star"].scale = Vector2.ONE * (0.4 + 1.5 * sin(PI * clampf(t / 0.6, 0.0, 1.0)))
		g["star"].visible = t < 0.6
		g["mat"].set_shader_parameter("k", 1.7 * on * on)
		if t >= 1.1:
			g["star"].get_meta("hold").queue_free()
			for n in g["thread"]:
				n.queue_free()
	_glints = _glints.filter(func(g): return g["t"] < 1.1)


func _glint(k: int) -> void:
	var at: Vector2 = _mirrors[k]["at"]
	var to: Vector2
	var up: float = land["beam_up"]
	if k + 1 < _mirrors.size():
		to = _mirrors[k + 1]["at"]
	else:
		to = Vector2((float(land["front"]["door"][0]) + float(land["front"]["door"][1])) / 2.0, float(land["front"]["y"]))
		up = 4.35
	var s := Iso.to_screen(to.x, to.y) - Vector2(0, up * ZPX)
	var star := _glare(120.0)
	_glare_at(star, s, to.x + to.y + 0.7)
	var mat := _mat(BEAM)
	_beam_nodes = []
	_strip(s, Iso.to_screen(at.x, at.y) - Vector2(0, float(land["beam_up"]) * ZPX), to.x + to.y, at.x + at.y, 0.55, mat)
	_glints.append({"t": 0.0, "star": star, "mat": mat, "thread": _beam_nodes})
	_beam_nodes = []
	main.sfx.play("bell_ring", -12.0)
	_say("glints")


# --- the pit ---

## ONE THROWN OVER THE EDGE IS GONE (asked by monster.gd _fly, for every throw the game has): its cry, a long while nothing, a thud.
## It dies where it left the floor, so what it drops lies beside the pit. Never a boss, nor the great guardian: too heavy.
var _falling: Array = []
func over_edge(m, step: Vector2) -> bool:
	if land["pits"].is_empty() or m.dead or m.boss or m.kind in GREAT or step.length() < 0.001:
		return false
	var p: Vector2 = m.world + step + step.normalized() * (minf(m.r, 0.42) + 0.05)
	if map.tile(floori(p.x), floori(p.y)) != 3:
		return false
	var pit: Dictionary = {}
	for q in land["pits"]:
		if p.x >= q["x"] and p.y >= q["y"] and p.x < q["x"] + q["w"] and p.y < q["y"] + q["h"]:
			pit = q
	if pit.is_empty():
		return false
	_say("into the pit")
	var pic: Sprite2D = null
	if m._sprite != null and m._sprite.texture != null:
		pic = m._sprite.duplicate(0)
		# (the pyramid's own, whose pictures are numbers, keep the ink that gives them their colours: dunefolk/ink.gd)
		if pic.material == null or not pic.material.has_meta("figure"):
			pic.material = null
		stands.add_child(pic)
		pic.global_position = m._sprite.global_position
	# (well in, whatever threw it)
	var c := Vector2(pit["x"] + pit["w"] / 2.0, pit["y"] + pit["h"] / 2.0)
	var land_at: Vector2 = m.world + step.normalized() * 2.1
	land_at = Vector2(clampf(land_at.x, pit["x"] + 1.3, pit["x"] + pit["w"] - 0.9), clampf(land_at.y, pit["y"] + 1.3, pit["y"] + pit["h"] - 0.9))
	_falling.append({"pic": pic, "t": 0.0, "from": pic.position if pic != null else Vector2.ZERO, "go": Iso.to_screen(land_at.x, land_at.y) - Iso.to_screen(m.world.x, m.world.y), "pit": pit, "at": m.world, "c": c, "deep": false})
	m.thrown = {}
	m.set_meta("row_hidden", true)
	m.visible = false
	m.life = 0.0
	m._die()
	return true


const OVER := 0.26
const DROP := 0.62
const THUD := 1.75
func _plunge(dt: float) -> void:
	for f in _falling:
		f["t"] += dt
		var t: float = f["t"]
		var pic: Sprite2D = f["pic"]
		if pic != null:
			if t < OVER + DROP:
				var k := minf(1.0, t / OVER)
				var d := maxf(0.0, t - OVER)
				pic.position = f["from"] + (f["go"] as Vector2) * (k + d * 0.35) + Vector2(0, -26.0 * sin(PI * k * 0.8) + 620.0 * d * d)
				var dark := clampf(1.0 - d / DROP * 1.1, 0.0, 1.0)
				pic.modulate = Color(dark, dark, dark, minf(1.0, dark * 3.0))
				if d > 0.0 and not f["deep"]:
					f["deep"] = true
					# (from here on the pit's near edge hides it)
					var q: Dictionary = f["pit"]
					var l := Iso.to_screen(q["x"], q["y"] + q["h"])
					var b := Iso.to_screen(q["x"] + q["w"], q["y"] + q["h"])
					var e := Iso.to_screen(q["x"] + q["w"], q["y"])
					var under := Vector2(0, 700)
					HideClip.apply(pic, PackedVector2Array([l, b, b + under, b + under, l + under, l + under, b, e, e + under, e + under, b + under, b + under]))
			else:
				pic.queue_free()
				f["pic"] = null
		if t >= THUD:
			main.sfx.play("gate_fall", -11.0)
			if hero.world.distance_to(f["c"]) < 14.0:
				hero.kick(0.8)
			burst(f["c"], 7, 90.0, "#7a5a48", -10.0)
	_falling = _falling.filter(func(f): return f["t"] < THUD)


const TICK := 0.2
const GREAT := ["qgolem", "tomb_guardian"]
## ITS OWN MONSTERS (tombfolk/in_pyramid.gd), where they are on.
var _tomb = null
## WHAT STANDS IN IT BURNS, white and gold: monsters only, a tenth of its life each fifth of a second; the great ones a hundredth.
func _burn(dt: float) -> void:
	_burn_in -= dt
	if _burn_in > 0.0:
		return
	_burn_in = TICK
	var now := {}
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or (m.held_in and not _packs.get(m.pack_id, {}).get("bait", false)) or m._sprite == null or m.world.distance_squared_to(hero.world) > 900.0:
			continue
		for s in _segs:
			if s[2] and _off(s, m.world) < 0.36 + m.r * 0.4 and not (s[1].z > 3.0 and m.world.distance_to(Vector2(s[1].x, s[1].y)) < _off(s, m.world) + 5.0):
				now[m] = true
				break
	for m in now:
		if not _burning.has(m):
			m._sprite.material = _burn_mat
			_say("burned")
			if m.held_in:
				_packs[m.pack_id]["burnt"] = true
				_say("the first burned as they waited")
			if fmod(_t, 0.6) < 0.25:
				main.sfx.play("seal_burn", -12.0)
		m.damage(maxf(1.0, m.max_life * (0.012 if m.boss or m.kind in GREAT else 0.1)), "fire", false, false, [], false, true)
		burst(m.world, 2, 40.0, "#fff0b0", 34.0)
	for m in _burning:
		if is_instance_valid(m) and not now.has(m) and m._sprite != null and m._sprite.material == _burn_mat:
			m._sprite.material = null
	_burning = now


const BURNS := """
shader_type canvas_item;
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float l = dot(c.rgb, vec3(0.4, 0.45, 0.15));
	float flick = 0.06 * sin(TIME * 40.0 + UV.y * 300.0);
	COLOR = vec4(mix(vec3(0.98, 0.62, 0.16), vec3(1.0, 0.99, 0.90), smoothstep(0.05, 0.42, l + flick)), c.a);
}
"""
const BEAM := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform float k = 1.0;
varying vec2 at;
void vertex() { at = UV; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	float now = mod(TIME, 600.0);
	float v = abs(at.y);
	// (a slab with an edge, dust going through it; a breath of light either side)
	float a = v < 0.36 ? 0.74 + 0.1 * step(v, 0.14) : (v < 0.44 ? 0.4 : (v < 0.86 ? 0.07 : 0.0));
	a *= 0.92 + 0.08 * step(0.0, sin(at.x / 41.0 - now * 1.1 + at.y * 2.0));
	float m = r2(vec2(floor(at.x / 2.0 - now * 9.0), floor(at.y * 7.0)) + 7.0);
	a += m > 0.97 ? 0.6 * step(0.35, fract(m * 91.0 + now * 0.4)) : 0.0;
	COLOR = vec4(vec3(1.0, 0.89, 0.62) * a * k, 1.0);
}
"""
const GLARE := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform float size = 100.0;
varying vec2 at;
void vertex() { at = UV; }
void fragment() {
	vec2 p = floor(at * size / 2.0) * 2.0 / size;
	float d = length(p);
	float w = atan(p.y, p.x);
	float a = 0.24 * pow(max(0.0, 1.0 - d * 1.1), 2.0) + 0.4 * (pow(abs(cos(w * 3.0 + 0.5)), 26.0) + 0.7 * pow(abs(cos(w * 4.0 + 1.3)), 40.0)) * pow(max(0.0, 1.0 - d), 1.5);
	COLOR = vec4(vec3(1.0, 0.86, 0.55) * floor(a * 14.0 + 0.5) / 14.0, 1.0);
}
"""


func _glare(r: float) -> MeshInstance2D:
	r = maxf(r, 90.0)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = PackedVector2Array([Vector2(-r, -r), Vector2(r, -r), Vector2(-r, r), Vector2(r, r)])
	arr[Mesh.ARRAY_TEX_UV] = PackedVector2Array([Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1), Vector2(1, 1)])
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, arr)
	var n := MeshInstance2D.new()
	n.mesh = m
	n.material = _mat(GLARE)
	n.material.set_shader_parameter("size", r)
	var hold := Node2D.new()
	hold.add_child(n)
	stands.add_child(hold)
	n.set_meta("hold", hold)
	return n


func _glare_at(n: MeshInstance2D, at: Vector2, d: float) -> void:
	var hold: Node2D = n.get_meta("hold")
	hold.position = Vector2(0, d * Iso.HH)
	n.position = at.round() - hold.position


# --- the gold room's door ---

func open_door(why: String) -> void:
	if _door_open:
		return
	_door_open = true
	_say("door by " + why)
	main.sfx.play("gate_rise")
	main.sfx.play("sealed_door", -4.0)
	hero.kick(2.2)
	for x in range(int(land["front"]["door"][0]), int(land["front"]["door"][1])):
		map.shut[(int(land["front"]["y"]) - 1) * map.w + x] = 0
		burst(Vector2(x + 0.5, 92.2), 6, 90.0, "#dc9a34", 40.0)


func _slide_door(dt: float) -> void:
	if _door_open and _door < 1.0:
		var was := _door
		_door = minf(1.0, _door + dt / 1.7)
		if was <= 0.0:
			_trace()
		var k := _door * _door * (3.0 - 2.0 * _door)
		for l in _leaves:
			l[0].offset = l[2] + (Vector2(32, 16) * 2.62 * k * l[1]).round()
	# (the door's front turns clear while he is behind it)
	var h: Vector2 = hero.world
	var y := float(land["front"]["y"])
	var behind: bool = h.y < y + 0.1 and h.y > y - 7.0 and absf(h.x - float(land["gold"][0])) < 12.0
	_clear = move_toward(_clear, 1.0 if behind else 0.0, dt / 0.3)
	_front_mat.set_shader_parameter("see", 1.0 - 0.86 * _clear)


func _watch_hall() -> void:
	if _door_open or _packs.is_empty():
		return
	for id in _packs:
		var P: Dictionary = _packs[id]
		if str(P["name"]).begins_with("hall3") or (P["name"] == "guardian" and (_tomb == null or _tomb.row.is_empty() or _tomb.row["q"]["name"] == "hall3")):
			for m in P["all"]:
				if is_instance_valid(m) and not m.dead:
					return
	open_door("the hall cleared")


# --- the traps ---

func _lay_traps() -> void:
	for q in land["plates"]:
		var P := {"at": Rect2(q["x"], q["y"], q["w"], q["h"]), "is": "rest", "t": 0.0, "hit": [], "spears": [], "cover": []}
		for ty in range(int(q["y"]), int(q["y"] + q["h"])):
			for tx in range(int(q["x"]), int(q["x"] + q["w"])):
				var c := Polygon2D.new()
				c.polygon = PackedVector2Array([Iso.to_screen(tx, ty), Iso.to_screen(tx + 1, ty), Iso.to_screen(tx + 1, ty + 1), Iso.to_screen(tx, ty + 1)])
				c.color = Color(0.08, 0.02, 0.08, 0.55)
				c.visible = false
				flats.add_child(c)
				P["cover"].append(c)
				for uv in [Vector2(0.3, 0.3), Vector2(0.7, 0.3), Vector2(0.5, 0.5), Vector2(0.3, 0.7), Vector2(0.7, 0.7)]:
					var s := _put("spear", tx + uv.x, ty + uv.y)
					s.visible = false
					P["spears"].append([s, s.offset, s.region_rect])
		_plates.append(P)
	for q in land["blades"]:
		var s := _put("blade4", q["x"], q["y"])
		var rope := Line2D.new()
		rope.width = 3.0
		rope.default_color = Color("#6e3c24")
		var g := Gradient.new()
		g.colors = PackedColorArray([Color("#6e3c24"), Color(0.24, 0.13, 0.12, 0.0)])
		rope.gradient = g
		var hold := Node2D.new()
		hold.add_child(rope)
		stands.add_child(hold)
		_blades.append({"at": Vector2(q["x"], q["y"]), "reach": q["reach"], "phase": q["phase"], "pic": s, "rope": rope, "hold": hold, "hit": {}, "side": 0.0})


## Who is in the way of a trap: the hero, unless he lunges or cannot be hurt; and every monster that is up.
func _in_way(p: Vector2) -> bool:
	return hero.alive and hero._act != "lunge" and hero._invuln <= 0.0 and p != Vector2.INF


func _harm(m, share: float) -> void:
	m.damage(maxf(1.0, roundf(m.max_life * (share * 0.12 if m.boss or m.kind in GREAT else share))))
	_say("traps on them")


func _spears(dt: float) -> void:
	for P in _plates:
		var R: Rect2 = P["at"]
		P["t"] += dt
		var near: bool = R.get_center().distance_to(hero.world) < 12.0
		match P["is"]:
			"rest":
				if P["t"] < 1.5:
					continue
				var on: bool = hero.alive and R.has_point(hero.world)
				if not on and near:
					for m in monsters.list:
						if is_instance_valid(m) and not m.dead and not m.held_in and m.state != "sleep" and R.has_point(m.world):
							on = true
							break
				if on:
					P["is"] = "sunk"
					P["t"] = 0.0
					for c in P["cover"]:
						c.visible = true
					main.sfx.play("trap_plate", -1.0)
			"sunk":
				if P["t"] >= 0.62:
					P["is"] = "up"
					P["t"] = 0.0
					P["hit"] = []
					main.sfx.play("trap_spikes", -3.0)
					if near:
						hero.kick(0.6)
			"up":
				var k := clampf(P["t"] / 0.07, 0.0, 1.0) if P["t"] < 0.55 else clampf(1.0 - (P["t"] - 0.55) / 0.16, 0.0, 1.0)
				for q in P["spears"]:
					var s: Sprite2D = q[0]
					var r: Rect2 = q[2]
					var hi := roundf(r.size.y * k)
					s.visible = hi > 1.0
					s.region_rect = Rect2(r.position, Vector2(r.size.x, hi))
					s.offset = q[1] + Vector2(0, r.size.y - hi)
				if P["t"] < 0.5:
					if not P["hit"].has(0) and R.has_point(hero.world) and _in_way(hero.world):
						P["hit"].append(0)
						hero.hurt(hero.max_life * 0.18, true)
						_say("traps on him")
					for m in monsters.list:
						if is_instance_valid(m) and not m.dead and not m.held_in and R.has_point(m.world) and not P["hit"].has(m):
							P["hit"].append(m)
							_harm(m, 0.45)
				elif P["t"] > 0.72:
					P["is"] = "rest"
					P["t"] = 0.0
					for c in P["cover"]:
						c.visible = false


const ROPE := 5.6
const HUNG := 6.2
func _cut(dt: float) -> void:
	for B in _blades:
		var c: Vector2 = B["at"]
		if c.distance_squared_to(hero.world) > 900.0:
			continue
		var th := 0.545 * sin((_t / 2.7 + float(B["phase"])) * TAU)
		var s := ROPE * sin(th)
		var z := HUNG - ROPE * cos(th)
		var at := Vector2(c.x, c.y + s)
		var i := clampi(roundi(th / 0.545 * 4.0) + 4, 0, 8)
		_swap(B["pic"], "blade%d" % i, at.x, at.y, 0.2)
		B["pic"].offset.y -= roundf(z * ZPX)
		var top := Iso.to_screen(c.x, c.y) - Vector2(0, (HUNG + 0.6) * ZPX)
		var low := Iso.to_screen(c.x, c.y + (ROPE - 2.1) * sin(th)) - Vector2(0, (HUNG - (ROPE - 2.1) * cos(th)) * ZPX)
		B["hold"].position = Vector2(0, (at.x + at.y + 0.1) * Iso.HH)
		B["rope"].points = PackedVector2Array([low - B["hold"].position, top - B["hold"].position])
		if signf(s) != signf(B["side"]):
			if c.distance_to(hero.world) < 11.0:
				main.sfx.play("swing", -7.0)
			B["side"] = s
		for k in B["hit"].keys():
			if _t - B["hit"][k] > 0.9:
				B["hit"].erase(k)
		if absf(hero.world.x - at.x) < 0.42 and absf(hero.world.y - at.y) < 0.72 and not B["hit"].has(0) and _in_way(hero.world):
			B["hit"][0] = _t
			hero.hurt(hero.max_life * 0.2, true)
			_say("traps on him")
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and not m.held_in and absf(m.world.x - at.x) < 0.3 + m.r * 0.6 and absf(m.world.y - at.y) < 0.85 and not B["hit"].has(m):
				B["hit"][m] = _t
				_harm(m, 0.5)
				burst(m.world, 5, 90.0, "#e9dcc4", 24.0)


## THE PAINTED ARCHERS: he comes into their stretch, their bows go up, and then they really shoot, straight across.
func _shoot(dt: float) -> void:
	var A: Dictionary = land["archers"]
	_bows["t"] = float(_bows["t"]) + dt
	var h: Vector2 = hero.world
	match _bows["at"]:
		"rest":
			if _bows["t"] > 2.4 and hero.alive and h.x > A["at"] and h.x < A["to"] and h.y > A["near"][0] and h.y < A["near"][1]:
				_bows["at"] = "up"
				_bows["t"] = 0.0
				main.sfx.play("trap_plate", -4.0)
				_raise(true)
		"up":
			if _bows["t"] > 0.8:
				_bows["at"] = "loose"
				_bows["t"] = 0.0
				_bows["left"] = A["along"].size()
		"loose":
			if _bows["left"] > 0 and _bows["t"] > 0.09:
				_bows["t"] = 0.0
				_bows["left"] -= 1
				var n := Arrow.new()
				n.dir = Vector2(1, 0)
				var from := Vector2(A["at"] + 0.25, A["along"][_bows["left"]])
				n.position = Iso.to_screen(from.x, from.y)
				stands.add_child(n)
				_shots.append({"at": from, "node": n, "hit": []})
				main.sfx.play("shot", -5.0)
				_say("painted arrows")
			elif _bows["left"] <= 0 and _bows["t"] > 0.5:
				_bows["at"] = "rest"
				_bows["t"] = 0.0
				_raise(false)
	for s in _shots.duplicate():
		s["at"].x += 13.0 * dt
		var p: Vector2 = s["at"]
		s["node"].position = Iso.to_screen(p.x, p.y)
		var gone := not _open(p)
		if not gone and p.distance_to(h) < 0.16 + HERO_R and _in_way(h):
			hero.hurt(hero.max_life * 0.12, true)
			_say("traps on him")
			gone = true
		if not gone:
			for m in monsters.list:
				if is_instance_valid(m) and not m.dead and not m.held_in and p.distance_to(m.world) < 0.16 + m.r and not s["hit"].has(m):
					s["hit"].append(m)
					_harm(m, 0.3)
		if gone:
			s["node"].queue_free()
			_shots.erase(s)


func _raise(up: bool) -> void:
	for i in _fig.size():
		if _fig[i]["pack"] == "archers":
			if up:
				_fig[i]["up"] = true
			else:
				_fig[i].erase("up")
			_dress(i, str(_fig[i]["k"]).replace("bow", "draw") if up else str(_fig[i]["k"]))


# --- the packs ---

## Begun once everyone is on the floor: each pack held where it waits.
func begin() -> void:
	_packs = {}
	for m in monsters.list:
		if not is_instance_valid(m) or not land["packs"].has(str(m.pack_id)):
			continue
		var id: int = m.pack_id
		if not _packs.has(id):
			var w: Dictionary = land["packs"][str(id)]
			_packs[id] = {"name": w["name"], "how": w["how"], "at": Vector2(w["x"], w["y"]), "figs": w["figs"], "all": [], "out": false, "bait": w.get("bait", false)}
			# (one that waits by a mirror lets him come to it)
			_packs[id]["glass"] = _mirrors.any(func(M): return M["turns"] and M["at"].distance_to(_packs[id]["at"]) < 4.6)
		_packs[id]["all"].append(m)
		m.held_in = true
		if _packs[id]["how"] in ["under", "wall", "rank"]:
			m.set_meta("row_hidden", true)
	if load("res://scripts/dunefolk/folk.gd").ON and monsters.list.any(func(m): return is_instance_valid(m) and str(m.kind).begins_with("tomb_")):
		_tomb = load("res://scripts/tombfolk/in_pyramid.gd").new(self)
	_stream(true)
	_light()
	if king2 != null:
		king2.begun_in(monsters)


func _exit_tree() -> void:
	if _tomb != null:
		_tomb.gone()


func _wait_and_wake(dt: float) -> void:
	var awake := 0
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.held_in and m.state != "sleep":
			awake += 1
	var h: Vector2 = hero.world
	for id in _packs:
		var P: Dictionary = _packs[id]
		if P["out"]:
			if P.has("coming"):
				_come(P, dt)
			elif not P["all"].is_empty():
				var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
				P["all"] = L
				if not L.is_empty() and L.all(func(m): return m.world.distance_squared_to(h) > GIVE_UP * GIVE_UP):
					_rest(P)
			continue
		var near := 99.0
		var who = null
		for m in P["all"]:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h) < near:
				near = m.world.distance_to(h)
				who = m
		if who == null or near > 26.0:
			continue
		var go := false
		match P["how"]:
			"stand":
				# (THE FIRST the sun is to show him: it waits, till it burns or he is upon it)
				go = near < 3.4 or P.has("burnt") if P["bait"] else near < 4.5 or (near < (6.5 if P["glass"] else 11.0) and monsters.sees(who.world, h))
			"under":
				go = near < 3.0 and P["at"].distance_to(h) < 5.0
			"wall":
				go = near < 3.6 or (P["at"].distance_to(h) < 6.5 and monsters.sees(who.world, h))
			"rank":
				# (when he has all but gone by the whole of it, and none of it is before him)
				go = near < 9.0 and _gone_by(P, h)
			"guard":
				# (he sits as he is gone by; and gets up behind him)
				if near < 6.5:
					P["met"] = true
				# (or when he is leaned on, or nobody else of the hall is left to stand before him)
				go = P.has("met") and (near > 8.0 or near < 2.2 or h.y < float(land["front"]["y"]) + 1.0 or _alone(P))
				if _tomb != null:
					go = _tomb.passed(P, near, h)
		# (its own monsters come from two sides: one that another has called)
		if _tomb != null and not go:
			go = _tomb.called(P, dt)
		if not go or (awake + P["all"].size() > (AWAKE_MOST if _tomb == null else _tomb.AWAKE) and near > 3.5 and P["how"] != "guard" and not P.has("burnt")):
			continue
		P["out"] = true
		awake += P["all"].size()
		_say("pack " + str(P["how"]))
		if _tomb != null and _tomb.gets_up(P):
			continue
		if _tomb != null:
			_tomb.both_sides(P)
		if P["how"] in ["under", "wall", "rank"]:
			_begin_coming(P)
			continue
		for m in P["all"]:
			if is_instance_valid(m):
				m.held_in = false
		monsters.wake(who)
		for m in P["all"]:
			if is_instance_valid(m):
				m.wake_up()


## Whether he is in the corridor of a rank, and all of it is behind him.
func _gone_by(P: Dictionary, h: Vector2) -> bool:
	var f: Dictionary = _fig[int(P["figs"][0])]
	var off: float = (h.x if f["x"] else h.y) - float(f["at"])
	if off < 0.0 or off > 5.0:
		return false
	for i in P["figs"]:
		if ((h.y if f["x"] else h.x) - float(_fig[int(i)]["along"])) * int(f["dir"]) < -1.8:
			return false
	return true


## Whether the last hall's packs are all fallen but this one.
func _alone(P: Dictionary) -> bool:
	for id in _packs:
		var Q: Dictionary = _packs[id]
		if Q != P and str(Q["name"]).begins_with("hall3") and Q["all"].any(func(m): return is_instance_valid(m) and not m.dead):
			return false
	return true


## A pack gives him up: held again where its own stand, in plain sight.
func _rest(P: Dictionary) -> void:
	if _tomb != null and _tomb.rests(P):
		return
	P["out"] = false
	P["how"] = "stand"
	var c := Vector2.ZERO
	for m in P["all"]:
		m.state = "sleep"
		m.held_in = true
		c += m.world
	P["at"] = c / maxi(1, P["all"].size())


func _begin_coming(P: Dictionary) -> void:
	if _tomb != null:
		_tomb.begin_coming(P)
		return
	P["coming"] = 0.0
	var h: Vector2 = hero.world
	var L: Array = P["all"].filter(func(m): return is_instance_valid(m))
	var figs: Array = P["figs"]
	var order: Array = range(L.size())
	order.sort_custom(func(a, b): return L[a].world.distance_squared_to(h) < L[b].world.distance_squared_to(h))
	var gap: float = {"under": 0.04, "wall": 0.26, "rank": 0.045}[P["how"]]
	P["line"] = []
	for n in order.size():
		P["line"].append({"m": L[order[n]], "fig": int(figs[order[n]]) if order[n] < figs.size() else -1, "at": n * gap, "pic": null, "is": 0})
	if P["how"] == "rank":
		hero.kick(2.6)
		main.sfx.play("ledge_crumble", -1.0)
	elif P["how"] == "under":
		hero.kick(1.0)
		main.sfx.play("break_pottery", -6.0)


const STEP := 0.72
func _come(P: Dictionary, dt: float) -> void:
	if _tomb != null:
		if not _tomb.come(P, dt):
			P.erase("coming")
		return
	P["coming"] = float(P["coming"]) + dt
	var done := true
	for q in P["line"]:
		if q["is"] == 2:
			continue
		var m = q["m"]
		if not is_instance_valid(m) or m.dead:
			q["is"] = 2
			# (killed with one leg still in the wall: nothing of it is left standing there)
			if q["pic"] != null:
				q["pic"].queue_free()
				q["pic"] = null
				burst(q["foot"], 12, 90.0, "#fff3d6", 40.0)
			continue
		var k: float = (float(P["coming"]) - q["at"]) / (STEP if q["fig"] >= 0 else 0.34)
		if k < 0.0:
			done = false
			continue
		if q["is"] == 0:
			q["is"] = 1
			if q["fig"] >= 0:
				var f: Dictionary = _fig[q["fig"]]
				_dress(q["fig"], "gone")
				var foot := Vector2(f["at"], f["along"]) if f["x"] else Vector2(f["along"], f["at"])
				q["foot"] = foot
				q["pic"] = _put("mummy_%s0" % ("x" if f["x"] else "y"), foot.x, foot.y, 0.5)
				burst(foot + (Vector2(0.25, 0) if f["x"] else Vector2(0, 0.25)), 9, 80.0, "#fff3d6", 60.0)
				if P["how"] == "wall" or fmod(q["at"], 0.18) < 0.05:
					main.sfx.play("f1_stone", -7.0)
				_say("stepped out")
			else:
				# (never on top of him: those nearest stand off a step)
				var off: Vector2 = m.world - hero.world
				if off.length() < 1.6:
					m.world = main._free_near(hero.world + (off.normalized() if off.length() > 0.05 else Vector2.RIGHT.rotated(q["at"] * 60.0)) * 1.8)
				burst(m.world, 7, 90.0, "#d6a765")
				m.set_meta("row_hidden", false)
		if k < 1.0:
			done = false
			if q["fig"] >= 0:
				var i := mini(3, int(k * 4.0))
				_swap(q["pic"], "mummy_%s%d" % ["x" if _fig[q["fig"]]["x"] else "y", i], q["foot"].x, q["foot"].y, 0.5)
			else:
				m.pop = -22.0 * (1.0 - k) * (1.0 - k)
				var s := Iso.to_screen(m.world.x, m.world.y) + Vector2(0, 3)
				HideClip.apply(m._sprite, PackedVector2Array([s + Vector2(-90, 0), s, s + Vector2(90, 0), s + Vector2(90, 130), s + Vector2(0, 130), s + Vector2(-90, 130)]))
			continue
		q["is"] = 2
		if q["pic"] != null:
			q["pic"].queue_free()
			q["pic"] = null
			burst(m.world, 5, 60.0, "#fff3d6", 30.0)
		else:
			m.pop = 0.0
			HideClip.apply(m._sprite, PackedVector2Array())
		m.set_meta("row_hidden", false)
		m.held_in = false
		m.wake_up()
	if done:
		P.erase("coming")


# --- dust and flakes ---

## `n` flakes thrown up at `p`, `up` picture pixels off the floor.
func burst(p: Vector2, n: int, power: float, colour := "#d6a765", up := 6.0) -> void:
	var s := Iso.to_screen(p.x, p.y) - Vector2(0, up)
	for i in n:
		if _bits.size() > 220:
			return
		var a := randf() * TAU
		_bits.append([s + Vector2(randf_range(-9, 9), randf_range(-9, 9)), Vector2(cos(a), sin(a) * 0.6 - 0.8) * power * randf_range(0.4, 1.0), randf_range(0.3, 0.62), Color(colour).darkened(randf() * 0.25), 2.0 if randf() < 0.6 else 4.0])


func _fall(dt: float) -> void:
	if _bits.is_empty():
		return
	for b in _bits:
		b[2] -= dt
		b[1].y += 330.0 * dt
		b[0] += b[1] * dt
	_bits = _bits.filter(func(b): return b[2] > 0.0)
	_bit_node.queue_redraw()


func _draw_bits() -> void:
	for b in _bits:
		_bit_node.draw_rect(Rect2((b[0] as Vector2).snapped(Vector2(2, 2)), Vector2(b[4], b[4])), b[3])


func _process(dt: float) -> void:
	_t += dt
	if hero == null or not is_instance_valid(hero) or monsters == null:
		return
	_stream()
	_turn_heads(dt)
	_swing(dt)
	_tempt(dt)
	_plunge(dt)
	_light()
	_burn(dt)
	_slide_door(dt)
	_blaze(dt)
	_watch_props()
	_spears(dt)
	_cut(dt)
	_shoot(dt)
	_wait_and_wake(dt)
	if _tomb != null:
		_tomb.step(dt)
	_watch_hall()
	_fall(dt)
	_river.step(dt)
