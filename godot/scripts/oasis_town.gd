## THE OASIS TOWN, OVERRUN, the desert's third floor (src/art/oasis_town.ts laid it, tools/godot_oasis_town.ts baked it:
## assets/oasis_town/). Behind OASIS: off, nothing here is ever made (`--oasis=1`; main.gd _build, the place "oasis_town").
## Built as the open dunes are (desert.gd, on art/desert-dunes), and with the same names, so that main.gd holds either in `desert`.
##   THE GROUND AND WHAT STANDS come in by blocks round him (512 dots a side, a byte a dot, each block with its own 255 colours); what
##     stands is slices among the figures, by how far forward each is. One that stands before him, or before a foe near him, turns
##     clear round them.
##   THE STALLS: painted once each, whole, smashed and burnt out (kit.png), and set many times. Each is three tiles that stop a body;
##     any blow that breaks a barrel breaks it (props.gd strike), and its spice bursts in the air.
##   THE CLOTH ROOFS: each a strip of a mesh and one shader (CLOTH): it sags and sways, is eaten by fire by one number, and falls by
##     another. Clear round the hero, and round every foe near him under it.
##   THE MARKET BURNS (_market): from the bazaar on, fire goes from stall to stall behind him, and up into the cloths. A FIRE ON THE
##     GROUND hurts whoever stands in it, him and them.
##   THREE LAYINGS, dealt one a visit as every floor's are (new_floor.gd): oasis_town, _n1 (the bazaar first), _n2 (the covered
##     bazaar). The stalls, the weaves, the flames and what lives there are the first's files (COMMON).
##   A STALL'S LAMPLIGHT AND A CLOTH'S SHADE are laid on the ground here, not painted in it: when one is smashed or burns, they go.
##   WHAT LIVES THERE (_live), never in anyone's way: cats on the roofs that run from fire, doves that go up as he comes, washing on
##     lines over the roofs that catches as the cloths do.
extends Node2D

## PICTURES FIRST: off until the yes (it hangs on the desert's: desert.gd HANGS).
static var OASIS := false

const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const Z := 39.2
const COMMON := "res://assets/oasis_town/"
const WEAVES := 22
const AWAKE_MOST := 50
const GIVE_UP := 22.0
const WAKE := {"open": 12.0, "charge": 17.0, "under": 4.2}
const GRAINS := 2400
## The fires: how long a stall burns, a smashed one's spilt lamp, a fallen cloth; how often the fire goes on; how many stalls at once.
const STALL_BURNS := 24.0
const LAMP_BURNS := 9.0
const CLOTH_BURNS := 7.0
const CATCHES := 4.0
const AT_ONCE := 6
## (each half second in it: this much of his whole life; of a foe's, so much, or a twelfth of its life if that is more)
const BURN_HIM := 0.035
const BURN_THEM := 13.0
## (how near him a foe under a cloth is seen: further than any of them can strike or shoot from)
const CLEAR_TO := 11.0
const HOLES := 16

var DIR := "res://assets/oasis_town/"
var main = null
var hero = null
var monsters = null
var flats: Node2D
var stands: Node2D
var land := {}
## (`fire_held`, for the checks: the market never catches of itself)
var fire_held := false
var market_lit := false
var _t := 0.0
var _ground: Node2D
var _tones: Texture2D
var _all := {}
var _blocks := {}
var _coming := {}
var _packs := {}
var _chests := {}
var _kit: Array = []
var _kit_sheet: Texture2D
var _kit_mats: Array = []
var _stalls: Array = []
var _cloths: Array = []
var _fires: Array = []
var _glow: MultiMesh
var _glow_n := 0
var _grains: MultiMesh
var _grain_mat: ShaderMaterial
var _next_grain := 0
var _born := PackedFloat32Array()
var _swept := 0
var _flame: Texture2D
var _halo: Texture2D
var _add: CanvasItemMaterial
var _catch_t := 2.5
var _hurt_t := 0.5
var _look_t := 0.0


func _init(dir := "res://assets/oasis_town/") -> void:
	_shining = load("res://scripts/djinn.gd").DJINN
	DIR = dir
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "land.json"))


static var _shaders := {}
static func _mat(code: String) -> ShaderMaterial:
	if _shining and (code == TONES or code == STANDS):
		code = _shone(code)
	if not _shaders.has(code):
		var s := Shader.new()
		s.code = code
		_shaders[code] = s
	var m := ShaderMaterial.new()
	m.shader = _shaders[code]
	return m


## The small map's colour of tile `i`: the walls, sand, a street, a lane, the pool's side, the bazaar, the square, water, a stall.
const CHART := ["#20244c", "#b08870", "#8c86a8", "#746e98", "#a08cac", "#c08868", "#c4a468", "#3464a8", "#a84040"]
var _chart_c: PackedColorArray = []
func chart(i: int, lit: bool) -> Color:
	if _chart_c.is_empty():
		for c in CHART:
			_chart_c.append(Color(c))
	var s: String = land["chart"]
	var c: Color = _chart_c[s.unicode_at(i) - 48 if i < s.length() else 0]
	return c if lit else c.darkened(0.4)


# --- laid ---

const TONES := """
shader_type canvas_item;
uniform sampler2D tones : filter_nearest;
uniform int row = 0;
void fragment() { COLOR = texelFetch(tones, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), row), 0); }
"""
## THE LIGHT OF THE DJINN'S FIGHT (djinn_place.gd; only with djinn.gd DJINN on is it ever in the shaders): what is painted here is painted by
## the evening and its lanterns. `night`, how dark the square has gone; `out_at`, how far from the lamp (x, y) a lantern still burns: beyond
## it what they lit goes blue; `fires`: his fires and the market's, on what faces them, in flat steps (`hue` 1 his, 0 the market's).
const SHINE := """
uniform bool shine = false;
uniform bool upright = false;
uniform vec4 fires[10];
uniform float hue[10];
uniform float night = 0.0;
uniform vec3 out_at = vec3(0.0, 0.0, 100000.0);
vec3 lit_by(vec3 c, vec2 at, float foot_y) {
	vec2 w = floor(at);
	float rough = fract(sin(dot(floor(w / 3.0), vec2(12.9898, 78.233))) * 43758.5453) * 0.05;
	float warm = 0.0;
	float pink = 0.0;
	for (int i = 0; i < 10; i++) {
		if (fires[i].w <= 0.0) { continue; }
		vec2 o = w - fires[i].xy;
		float k = 1.0;
		if (upright) {
			// (a wall behind the fire faces it; what stands before it shows its dark side)
			k = foot_y < fires[i].y + 10.0 ? 1.0 : 0.22;
			o.y = abs(foot_y - fires[i].y) * 1.5 + max(0.0, fires[i].y - 60.0 - w.y) * 0.35;
		} else { o.y *= 1.9; }
		float d = max(0.0, 1.0 - length(o) / fires[i].z);
		float g = d * d * fires[i].w * k;
		if (hue[i] > 0.5) { pink += g; } else { warm += g; }
	}
	warm = floor((warm + rough) * 7.0) / 7.0;
	pink = floor((pink + rough) * 7.0) / 7.0;
	vec2 far = w - out_at.xy;
	far.y = (upright ? foot_y - out_at.y : far.y) * 1.9;
	float lamps = floor(clamp((out_at.z - length(far)) / 150.0 + rough * 6.0, 0.0, 1.0) * 4.0) / 4.0;
	float warmth = smoothstep(0.1, 0.42, c.r - c.b);
	// (a lantern gone out: its glass and all it lit are the evening's own blue)
	c = mix(mix(c, vec3(dot(c, vec3(0.3, 0.45, 0.25))) * vec3(0.72, 0.74, 1.25), warmth), c, lamps);
	vec3 l = mix(vec3(1.0), vec3(0.42, 0.44, 0.7), night);
	l += warm * vec3(1.05, 0.56, 0.2) + pink * vec3(1.15, 0.3, 0.5);
	l = mix(l, vec3(1.0), night * warmth * lamps * 0.9);
	return min(vec3(1.0), c * l);
}
"""
static var _shining := false
var lit: Array = []


## A look of the town's with the djinn's light in it.
static func _shone(code: String) -> String:
	code = code.replace("shader_type canvas_item;\n", "shader_type canvas_item;\n" + SHINE)
	if not code.contains("varying vec2 world;"):
		code = code.replace("void fragment()", "varying vec2 world;\nvarying flat float foot;\nvoid vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; foot = MODEL_MATRIX[3].y; }\nvoid fragment()")
	var end := code.rfind("}")
	return code.substr(0, end) + "\tif (shine) { COLOR.rgb = lit_by(COLOR.rgb, world, foot); }\n}\n"


const STANDS := """
shader_type canvas_item;
uniform sampler2D tones : filter_nearest;
uniform int row = 0;
uniform vec4 win[4];
varying vec2 world;
varying flat float foot;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	foot = MODEL_MATRIX[3].y;
}
void fragment() {
	vec4 c = texelFetch(tones, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), row), 0);
	float cut = 0.0;
	for (int k = 0; k < 4; k++) {
		// (win: where, how far down the painter's order it stands, how open)
		if (win[k].w > 0.0 && foot > win[k].z) {
			vec2 r = k == 0 ? vec2(120.0, 96.0) : vec2(54.0, 56.0);
			cut = max(cut, win[k].w * (1.0 - smoothstep(0.5, 1.0, length((world - win[k].xy) / r))));
		}
	}
	// (cleared in flat steps, as everything here is painted)
	c.a *= 1.0 - 0.21 * floor(cut * 4.0 + 0.5);
	COLOR = c;
}
"""


## Laid as the place is built: the ground's blocks to come, the stalls, the cloths, the lamps' glow, the chests.
func lay(ground: Node2D, map) -> void:
	_ground = ground
	_tones = load(DIR + "tones.png")
	var B: Array = JSON.parse_string(FileAccess.get_file_as_string(DIR + "blocks.json"))
	for i in B.size():
		B[i]["row"] = i * 2
		_all[Vector2i(int(B[i]["at"][0]), int(B[i]["at"][1]))] = B[i]
	_flame = load(COMMON + "flame.png")
	_halo = _halo_pic()
	_add_mat()
	_lay_stalls(map)
	_lay_cloths()
	_lay_life()
	_make_glow()
	_make_grains()
	_lay_chests(map)


## Begun once everyone is on the floor: the packs held where they wait.
func begin() -> void:
	_packs = {}
	for m in monsters.list:
		if not is_instance_valid(m) or m.boss or not land["waits"].has(str(m.pack_id)):
			continue
		var id: int = m.pack_id
		if not _packs.has(id):
			var w: Dictionary = land["waits"][str(id)]
			_packs[id] = {"how": str(w["how"]), "at": Vector2(w["x"], w["y"]), "all": [], "out": false}
		_packs[id]["all"].append(m)
		m.held_in = true
		if _packs[id]["how"] == "under":
			m.set_meta("row_hidden", true)
	# (THE DESERT'S OWN MONSTERS, behind its switch: the ovens its lizards sleep in, the imps on the lamp strings: townfolk/fx.gd)
	if preload("res://scripts/townfolk/deal.gd").here:
		preload("res://scripts/townfolk/fx.gd").of(monsters).settle(self)
	_stream(true)


## (the djinn's entrance: his eye will be this far off in a moment; what it will see is fetched beforehand)
var far_eye := 1.0


## THE BLOCKS: those in sight and a margin asked for (on a thread), one put up each frame; those far off let go of.
func _stream(now := false) -> void:
	var cam := get_viewport().get_camera_2d()
	var c: Vector2 = cam.get_screen_center_position() if cam != null and not now else Iso.to_screen(hero.world.x, hero.world.y)
	var half := get_viewport_rect().size / 2.0 / ((cam.zoom if cam != null else Vector2.ONE).min(Vector2.ONE * far_eye) if far_eye < 1.0 else (cam.zoom if cam != null else Vector2.ONE))
	var size := float(land["block"])
	var a := ((c - half - Vector2(170, 130)) / size).floor()
	var b := ((c + half + Vector2(170, 130)) / size).floor()
	for y in range(int(a.y), int(b.y) + 1):
		for x in range(int(a.x), int(b.x) + 1):
			var k := Vector2i(x, y)
			if _blocks.has(k) or not _all.has(k):
				continue
			var paths := [DIR + "g_%d_%d.png" % [x, y]]
			if not (_all[k]["slices"] as Array).is_empty():
				paths.append(DIR + "s_%d_%d.png" % [x, y])
			if now:
				_put_block(k, paths.map(func(p): return load(p)))
			elif not _coming.has(k):
				_coming[k] = paths
				for p in paths:
					ResourceLoader.load_threaded_request(p)
	for k in _coming.keys():
		var st: Array = _coming[k].map(func(p): return ResourceLoader.load_threaded_get_status(p))
		if st.has(ResourceLoader.THREAD_LOAD_IN_PROGRESS):
			continue
		if st.all(func(q): return q == ResourceLoader.THREAD_LOAD_LOADED):
			var got: Array = _coming[k].map(func(p): return ResourceLoader.load_threaded_get(p))
			if not _blocks.has(k):
				_put_block(k, got)
		_coming.erase(k)
		break
	var far := Rect2(c - half, half * 2.0).grow(size * 1.0)
	for k in _blocks.keys():
		if not far.intersects(Rect2(Vector2(k) * size, Vector2(size, size))):
			for n in _blocks[k]["nodes"]:
				n.queue_free()
			lit.erase(_blocks[k]["ground"])
			lit.erase(_blocks[k]["mat"])
			lit.erase(_blocks[k].get("one_mat"))
			_blocks.erase(k)


func _put_block(k: Vector2i, tex: Array) -> void:
	var B: Dictionary = _all[k]
	var g := Sprite2D.new()
	g.texture = tex[0]
	g.centered = false
	g.material = _mat(TONES)
	g.material.set_shader_parameter("tones", _tones)
	g.material.set_shader_parameter("row", int(B["row"]))
	g.position = Vector2(k) * float(land["block"])
	_ground.add_child(g)
	var nodes: Array = [g]
	var mat: ShaderMaterial = null
	var tall: Array = []
	if tex.size() > 1:
		mat = _mat(STANDS)
		mat.set_shader_parameter("tones", _tones)
		mat.set_shader_parameter("row", int(B["row"]) + 1)
		mat.set_shader_parameter("win", _open_at)
		_slices(B["slices"], tex[1], mat, Vector2.ZERO, nodes, tall)
	if _shining:
		# (in the light of the moment from its first frame on)
		if not lit.is_empty():
			for u in ["fires", "hue", "night", "shine", "out_at"]:
				for m in [g.material, mat]:
					if m != null and lit[0].get_shader_parameter(u) != null:
						m.set_shader_parameter(u, lit[0].get_shader_parameter(u))
		lit.append(g.material)
		if mat != null:
			mat.set_shader_parameter("upright", true)
			lit.append(mat)
	_blocks[k] = {"nodes": nodes, "mat": mat, "tall": tall, "ground": g.material}
	if _room.size.x > 0.0:
		_gather(k)


# --- THE SQUARE SEEN FROM FAR (the djinn's fight): what stands about it in a few drawings instead of one a slice ---

## the room he is fought in (tiles); nothing: every slice by itself
var _room := Rect2()
static var _quad: ArrayMesh


## Of one block, all slices with nobody's way between them drawn in one: those behind the room, those before it, and what hangs over it
## (by its rows). Each keeps its own foot for the looks; what stands about the place (stalls, cloths) still comes between them.
func gather(room := Rect2()) -> void:
	_room = room
	for k in _blocks:
		if room.size.x > 0.0:
			_gather(k)
		elif _blocks[k].has("as_one"):
			for n in _blocks[k]["as_one"]:
				_blocks[k]["nodes"].erase(n)
				n.queue_free()
			for s in _blocks[k]["apart"]:
				if is_instance_valid(s):
					s.visible = true
			lit.erase(_blocks[k]["one_mat"])
			for q in ["as_one", "apart", "one_mat"]:
				_blocks[k].erase(q)


func _gather(k: Vector2i) -> void:
	var B: Dictionary = _blocks[k]
	if B["mat"] == null or B.has("as_one"):
		return
	var size := float(land["block"])
	var box := Rect2(Vector2(k) * size, Vector2(size, size))
	# (whose feet come between the rows: what stands there and is not a block's)
	var cuts: Array = []
	for S in _stalls:
		if box.grow(130.0).has_point(S["px"]):
			cuts.append(S["px"].y)
	for W in _wash:
		if box.grow(60.0).intersects(Rect2(Iso.to_screen(W["a"].x, W["a"].y), Vector2.ZERO).expand(Iso.to_screen(W["b"].x, W["b"].y)).expand(Iso.to_screen(W["a"].x, W["a"].y) - Vector2(0, W["z"] * Z))):
			cuts.append(W["node"].position.y)
	for q in _cats:
		var c := Iso.to_screen(q["at"].x, q["at"].y)
		if box.grow(60.0).has_point(c):
			cuts.append(c.y)
	cuts.sort()
	var sets := {}
	for s in B["nodes"]:
		if not (s is Sprite2D and s.region_enabled and s.visible and s.material == B["mat"]):
			continue
		var r := Rect2(s.position + s.offset, s.region_rect.size)
		var foot: float = s.position.y
		var w := Iso.to_world(Vector2(r.get_center().x, foot))
		var how := ""
		if not _room.grow(0.5).has_point(w):
			var up := w.x < _room.position.x or w.y < _room.position.y
			var down := w.x > _room.end.x or w.y > _room.end.y
			if up and down:
				up = w.x + w.y < _room.get_center().x + _room.get_center().y
			how = "behind" if up else "before"
		elif foot - r.end.y > 74.0:
			how = "over%d" % floori(foot / 72.0)
		else:
			continue
		how += "|%d" % cuts.filter(func(c): return c < foot).size()
		if not sets.has(how):
			sets[how] = []
		sets[how].append(s)
	var m: ShaderMaterial = B["mat"].duplicate()
	m.shader = _as_one(B["mat"].shader)
	m.set_shader_parameter("base", box.position.y)
	B["as_one"] = []
	B["apart"] = []
	B["one_mat"] = m
	for how in sets:
		var L: Array = sets[how]
		if L.size() < 2:
			continue
		L.sort_custom(func(a, b): return a.position.y < b.position.y)
		if _quad == null:
			var arr := []
			arr.resize(Mesh.ARRAY_MAX)
			arr[Mesh.ARRAY_VERTEX] = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
			arr[Mesh.ARRAY_TEX_UV] = arr[Mesh.ARRAY_VERTEX]
			arr[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3])
			_quad = ArrayMesh.new()
			_quad.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mm := MultiMesh.new()
		mm.use_custom_data = true
		mm.mesh = _quad
		mm.instance_count = L.size()
		var o := MultiMeshInstance2D.new()
		# (it is sorted among the others by its own place: that of the nearest of a set behind, the farthest of one before)
		o.position = Vector2(box.position.x, L[-1].position.y if not how.begins_with("before") else L[0].position.y)
		for i in L.size():
			var s: Sprite2D = L[i]
			var r: Rect2 = s.region_rect
			mm.set_instance_transform_2d(i, Transform2D(Vector2(r.size.x, 0), Vector2(0, r.size.y), s.position + s.offset - o.position))
			mm.set_instance_custom_data(i, Color(r.position.x, fmod(r.position.y, 1024.0), s.position.y - box.position.y, floorf(r.position.y / 1024.0)))
			s.visible = false
			B["apart"].append(s)
		o.multimesh = mm
		o.texture = L[0].texture
		o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		o.material = m
		stands.add_child(o)
		B["as_one"].append(o)
		B["nodes"].append(o)
	if _shining:
		lit.append(m)


## A stand's look, for many of them in one drawing: which part of the sheet, and its foot, told by each.
static var _ones := {}
static func _as_one(of: Shader) -> Shader:
	if not _ones.has(of):
		var s := Shader.new()
		s.code = of.code.replace("\tfoot = MODEL_MATRIX[3].y;\n", "\tfoot = base + INSTANCE_CUSTOM.z;\n\tUV = (vec2(INSTANCE_CUSTOM.x, INSTANCE_CUSTOM.y + 1024.0 * INSTANCE_CUSTOM.w) + UV * vec2(length(MODEL_MATRIX[0].xy), length(MODEL_MATRIX[1].xy))) * TEXTURE_PIXEL_SIZE;\n").replace("uniform int row = 0;", "uniform int row = 0;\nuniform float base = 0.0;")
		_ones[of] = s
	return _ones[of]


## The slices of a thing set down at `at`; `tall` told of those that could hide a body.
func _slices(list: Array, tex: Texture2D, mat: Material, at: Vector2, nodes: Array, tall: Array) -> void:
	for q in list:
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(q[5], q[6], q[3], q[4])
		s.material = mat
		s.position = Vector2(at.x, at.y + float(q[0]) * Iso.HH)
		s.offset = Vector2(q[1], float(q[2]) - float(q[0]) * Iso.HH)
		stands.add_child(s)
		nodes.append(s)
		if q[3] >= 20 and q[4] >= 24:
			tall.append([Rect2(at + Vector2(q[1], q[2]), Vector2(q[3], q[4])), s.position.y])


# --- who is behind something ---

var _open := [0.0, 0.0, 0.0, 0.0]
var _open_at := [Vector4.ZERO, Vector4.ZERO, Vector4.ZERO, Vector4.ZERO]
var _who: Array = [null, null, null, null]
var _win_shown := false


func _behind(p: Vector2, tall: Array) -> bool:
	var s := Iso.to_screen(p.x, p.y)
	# (his head and chest: a knee-high wall before him hides nothing that matters)
	var body := Rect2(s.x - 7.0, s.y - 46.0, 14.0, 20.0)
	for b in tall:
		if float(b[1]) > s.y + 4.0 and (b[0] as Rect2).intersects(body):
			return true
	return false


func _see_through(dt: float) -> void:
	_look_t -= dt
	if _look_t <= 0.0:
		_look_t = 0.12
		var tall: Array = []
		var here := Rect2(Iso.to_screen(hero.world.x, hero.world.y) - Vector2(420, 330), Vector2(840, 620))
		for k in _blocks:
			for b in _blocks[k]["tall"]:
				if here.intersects(b[0]):
					tall.append(b)
		for S in _stalls:
			if here.has_point(S["px"]):
				tall.append_array(S["tall"])
		_who = [hero if _behind(hero.world, tall) else null]
		for m in _near_foes(CLEAR_TO):
			if _who.size() >= 4:
				break
			if _behind(m.world, tall):
				_who.append(m)
	var any := false
	for k in 4:
		var w = _who[k] if k < _who.size() else null
		var on: bool = w != null and is_instance_valid(w)
		_open[k] = move_toward(_open[k], 1.0 if on else 0.0, dt / 0.2)
		var q: Vector4 = _open_at[k]
		if on:
			var s := Iso.to_screen(w.world.x, w.world.y)
			q = Vector4(s.x, s.y - 26.0, s.y + 4.0, 0)
		q.w = _open[k]
		_open_at[k] = q
		any = any or q.w > 0.0
	if any or _win_shown:
		for k in _blocks:
			if _blocks[k]["mat"] != null:
				_blocks[k]["mat"].set_shader_parameter("win", _open_at)
			if _blocks[k].has("one_mat"):
				_blocks[k]["one_mat"].set_shader_parameter("win", _open_at)
		for m in _kit_mats:
			m.set_shader_parameter("win", _open_at)
	_win_shown = any


## The living foes seen within `r` of him, the nearest first.
func _near_foes(r: float) -> Array:
	var h: Vector2 = hero.world
	var out: Array = []
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and m.visible and m.world.distance_squared_to(h) < r * r:
			out.append(m)
	out.sort_custom(func(a, b): return a.world.distance_squared_to(h) < b.world.distance_squared_to(h))
	return out


# --- the stalls ---

func _lay_stalls(map) -> void:
	_kit = JSON.parse_string(FileAccess.get_file_as_string(COMMON + "kit.json"))
	_kit_sheet = load(COMMON + "kit.png")
	var tones: Texture2D = load(COMMON + "kit_tones.png")
	for i in _kit.size():
		var m := _mat(STANDS)
		m.set_shader_parameter("tones", tones)
		m.set_shader_parameter("row", i)
		m.set_shader_parameter("win", _open_at)
		_kit_mats.append(m)
	for i in land["stalls"].size():
		var q: Dictionary = land["stalls"][i]
		var at := Vector2(q["x"], q["y"])
		var S := {"i": i, "at": at, "px": Iso.to_screen(at.x, at.y), "along": Vector2(1, 0) if q["along"] == "x" else Vector2(0, 1), "look": int(q["look"]), "market": bool(q["market"]), "state": -1, "nodes": [], "tall": [], "fire": null, "props": []}
		for p in q["props"]:
			S["props"].append(map.props[int(p)])
		# (its lamp's light on the ground: put out with it)
		var g := Sprite2D.new()
		g.texture = _lamplight()
		g.material = _add_mat()
		var l: Array = land["glow_stalls"][i]
		g.position = Iso.to_screen(l[0], l[1]).round()
		flats.add_child(g)
		S["light"] = g
		# (and what hangs over it: `lamps`, of the place's own)
		S["lamps"] = range(land["glows"].size()).filter(func(k): return at.distance_to(Vector2(land["glows"][k][0], land["glows"][k][1])) < 1.5)
		_stalls.append(S)
		_set_stall(S, 0)


func _set_stall(S: Dictionary, state: int) -> void:
	for n in S["nodes"]:
		n.queue_free()
	S["nodes"] = []
	S["tall"] = []
	S["state"] = state
	var K: Dictionary = _kit[S["look"]][state]
	var f := Sprite2D.new()
	f.texture = _kit_sheet
	f.centered = false
	f.region_enabled = true
	f.region_rect = Rect2(K["flat"][4], K["flat"][5], K["flat"][2], K["flat"][3])
	f.material = _kit_mats[S["look"]]
	f.position = S["px"] + Vector2(K["flat"][0], K["flat"][1])
	# (what of it lies on the ground is under every body: never cleared)
	f.material = _flat_mat(S["look"])
	flats.add_child(f)
	S["nodes"].append(f)
	_slices(K["slices"], _kit_sheet, _kit_mats[S["look"]], S["px"], S["nodes"], S["tall"])
	if state > 0:
		for p in S["props"]:
			if int(p["state"]) == 0:
				p["state"] = 1
			p["solid"] = false
			main.map.walk[int(p["ty"]) * main.map.w + int(p["tx"])] = 1
		S["light"].visible = false
		if _glow != null:
			_glow.set_instance_custom_data(_glow_n + int(S["i"]), Color(0, 0, 1, 0))
	if state == 2:
		_dim(S, 1.0)


var _gone_out := {}
## ITS LAMPS GO OUT AS IT CHARS: its own and those that hang over it, `k` 0 as they are, 1 out.
func _dim(S: Dictionary, k: float) -> void:
	S["light"].modulate.a = 1.0 - k
	if _glow == null:
		return
	if S["state"] == 0:
		_glow.set_instance_custom_data(_glow_n + int(S["i"]), Color(fmod((_glow_n + int(S["i"])) * 0.618, 1.0), k, 1.0 if k >= 1.0 else 0.0, 0))
	for i in S["lamps"]:
		if k >= 1.0:
			_gone_out[i] = true
		_glow.set_instance_custom_data(i, Color(fmod(i * 0.618, 1.0), k, 1.0 if k >= 1.0 else 0.0, 0))


var _flat_mats := {}
func _flat_mat(i: int) -> ShaderMaterial:
	if not _flat_mats.has(i):
		var m := _mat(TONES)
		m.set_shader_parameter("tones", load(COMMON + "kit_tones.png"))
		m.set_shader_parameter("row", i)
		_flat_mats[i] = m
	return _flat_mats[i]


## What each kind of stall flings when it breaks (of GRAIN's colours).
const FLINGS := [[0, 1, 2], [5, 4, 0], [6, 5, 1], [6, 1, 4], [3, 2, 0]]


func _broken(S: Dictionary) -> void:
	_set_stall(S, 1)
	var away: Vector2 = (S["at"] - hero.world).normalized()
	var c: Array = FLINGS[int(S["i"]) % 5]
	for k in 3:
		powder(S["at"] + S["along"] * (k - 1) * 0.9, c[k], 150, away)
	hero.kick(1.4)
	main.sfx.play("break_wood", 0.0)
	main.sfx.play("break_pottery", -5.0)
	# (its lamp is spilt: in the market, once that is alight, it catches)
	if market_lit and S["market"]:
		S["spilt"] = 1.1


# --- the cloth roofs ---

const CLOTH := """
shader_type canvas_item;
uniform float at_ = 0.0;
uniform float wide = 0.0625;
uniform float long = 9.0;
uniform float across_ = 2.7;
uniform float seed = 1.0;
uniform float sag = 0.55;
uniform float za = 3.7;
uniform float zb = 2.6;
uniform float burn = 0.0;
uniform float drop = 0.0;
uniform vec4 him;
uniform vec2 holes[16];
uniform int n_holes = 0;
varying vec2 world;
varying float slope;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
float hang(float t, float v) {
	float free = 4.0 * t * (1.0 - t);
	float gust = 0.6 + 0.4 * sin(TIME * 0.43 + seed * 1.7);
	return -sag * free * (1.0 - 1.4 * v * v) + (0.03 + 0.11 * gust * free) * sin(v * across_ * 2.2 + t * long * 0.8 - TIME * 1.7 + seed)
		+ (0.02 + 0.06 * gust * free) * sin(t * long * 1.9 + v * 2.0 - TIME * 2.6 + seed * 2.0);
}
void vertex() {
	float t = UV.y;
	float v = UV.x - 0.5;
	float z0 = mix(za, zb, t);
	float k = smoothstep(0.0, 1.0, clamp(drop * 1.7 - (1.0 - t) * 0.7, 0.0, 1.0));
	float z = mix(z0 + hang(t, v), 0.07 + 0.05 * sin(t * 9.0 + v * 7.0), k * k);
	VERTEX.y -= (z - z0) * 39.2;
	slope = (hang(t + 0.03, v) - hang(t - 0.03, v)) / (0.06 * long) + 0.5 * (hang(t, v + 0.06) - hang(t, v - 0.06)) / (0.12 * across_);
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
void fragment() {
	vec2 p = vec2(UV.y * long, (UV.x - 0.5) * across_);
	vec3 c = texture(TEXTURE, vec2(at_ + (0.02 + UV.x * 0.96) * wide, UV.y)).rgb;
	// (the evening on it in flat steps, by how it lies; the lamps' warmth through it in patches)
	float l = floor(clamp(0.62 + slope * 0.95, 0.0, 0.99) * 5.0);
	vec3 sky = l < 1.0 ? vec3(0.17, 0.18, 0.45) : (l < 2.0 ? vec3(0.27, 0.32, 0.66) : (l < 3.0 ? vec3(0.37, 0.46, 0.86) : vec3(0.48, 0.6, 1.0)));
	float w = floor(vn(p * 0.42 + seed * 3.0) * 4.0) / 4.0;
	c *= sky + w * vec3(0.72, 0.38, 0.12);
	float a = 1.0;
	if (burn > 0.0) {
		float q = UV.y - (1.0 - burn * 1.35) + 0.34 * (vn(p * 0.8 + seed) - 0.5) + 0.12 * (vn(p * 3.0 + seed) - 0.5);
		float live = vn(p * 4.0 + vec2(TIME * 2.2, -TIME * 1.4));
		if (q > 0.0) { a = 0.0; }
		else if (q > -0.012) { c = live > 0.4 ? vec3(1.0, 0.94, 0.7) : vec3(1.0, 0.72, 0.25); }
		else if (q > -0.03) { c = live > 0.5 ? vec3(0.93, 0.45, 0.12) : vec3(0.7, 0.2, 0.1); }
		else if (q > -0.09) { c = vec3(0.12, 0.08, 0.12); }
		else if (q > -0.13) { c *= 0.42; }
	}
	float cut = him.w * (1.0 - smoothstep(0.55, 1.0, length((world - him.xy) / vec2(190.0, 118.0))));
	for (int k = 0; k < n_holes; k++) {
		cut = max(cut, 1.0 - smoothstep(0.55, 1.0, length((world - holes[k]) / vec2(76.0, 66.0))));
	}
	// (right over him it is quite gone: two of them hang one over the other in the covered row; over a foe, all but gone)
	float own = floor(him.w * (1.0 - smoothstep(0.35, 0.8, length((world - him.xy) / vec2(190.0, 118.0)))) * 4.0 + 0.5) / 4.0;
	COLOR = vec4(c, a * (1.0 - max(own, 0.215 * floor(cut * 4.0 + 0.5))));
}
"""


func _lay_cloths() -> void:
	var tex: Texture2D = load(COMMON + "cloth.png")
	var n: int = land["cloths"].size()
	for i in n:
		var K: Dictionary = land["cloths"][i]
		var a := Vector2(K["a"][0], K["a"][1])
		var b := Vector2(K["b"][0], K["b"][1])
		var u := (b - a).normalized()
		var side := Vector2(-u.y, u.x) * float(K["w"])
		var v := PackedVector2Array()
		var uv := PackedVector2Array()
		var ix := PackedInt32Array()
		for j in 19:
			var t := j / 18.0
			for k in 4:
				var p: Vector2 = a.lerp(b, t) + side * (k / 3.0 - 0.5) * (1.0 - 0.07 * sin(t * PI))
				v.append(Iso.to_screen(p.x, p.y) - Vector2(0, lerpf(K["a"][2], K["b"][2], t) * Z))
				uv.append(Vector2(k / 3.0, t))
				if j < 18 and k < 3:
					var o := j * 4 + k
					ix.append_array([o, o + 1, o + 4, o + 1, o + 5, o + 4])
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = v
		arr[Mesh.ARRAY_TEX_UV] = uv
		arr[Mesh.ARRAY_INDEX] = ix
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mat := _mat(CLOTH)
		for q in [["at_", float(K["weave"]) / WEAVES], ["wide", 1.0 / WEAVES], ["long", a.distance_to(b)], ["across_", float(K["w"])], ["seed", float(K["seed"])], ["sag", float(K["sag"])], ["za", float(K["a"][2])], ["zb", float(K["b"][2])]]:
			mat.set_shader_parameter(q[0], q[1])
		var m := MeshInstance2D.new()
		m.mesh = mesh
		m.texture = tex
		m.material = mat
		add_child(m)
		_cloths.append({"node": m, "shade": _shade_of(K), "mat": mat, "a": Vector3(K["a"][0], K["a"][1], K["a"][2]), "b": Vector3(K["b"][0], K["b"][1], K["b"][2]), "w": float(K["w"]), "sag": float(K["sag"]), "px": Iso.to_screen((a.x + b.x) / 2, (a.y + b.y) / 2) - Vector2(0, 3.0 * Z), "burn": 0.0, "drop": 0.0, "wait": -1.0, "flames": [], "clear": 0.0})


## The shade a cloth throws on the ground, down the sky's own light (art/oasis_trace.ts KEY): it burns away with it.
const FALLS := Vector2(0.437, -0.535)
const SHADE := """
shader_type canvas_item;
uniform float burn = 0.0;
uniform float drop = 0.0;
uniform float seed = 1.0;
uniform float long = 9.0;
varying vec2 px;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
void vertex() { px = VERTEX; }
void fragment() {
	float n = vn(px / vec2(15.0, 8.0));
	float side = 0.5 - abs(UV.x - 0.5) - 0.07 * n;
	float end_ = min(UV.y, 1.0 - UV.y) * long - 0.25 * n;
	bool gone = burn > 0.0 && UV.y - (1.0 - burn * 1.35) + 0.3 * (n - 0.5) > 0.0;
	COLOR = vec4(0.07, 0.055, 0.21, side < 0.0 || end_ < 0.0 || gone ? 0.0 : (side < 0.045 ? 0.22 : 0.44) * (1.0 - drop));
}
"""


func _shade_of(K: Dictionary) -> MeshInstance2D:
	var a := Vector2(K["a"][0], K["a"][1])
	var b := Vector2(K["b"][0], K["b"][1])
	var u := (b - a).normalized()
	var side := Vector2(-u.y, u.x) * float(K["w"]) * 1.06
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	for j in 9:
		var t := j / 8.0
		var z := lerpf(K["a"][2], K["b"][2], t) - float(K["sag"]) * 4.0 * t * (1.0 - t)
		for k in 2:
			var p: Vector2 = a.lerp(b, t) + side * (k - 0.5) + FALLS * z
			v.append(Iso.to_screen(p.x, p.y))
			uv.append(Vector2(k, t))
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_TEX_UV] = uv
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, arr)
	var m := MeshInstance2D.new()
	m.mesh = mesh
	m.material = _mat(SHADE)
	m.material.set_shader_parameter("seed", float(K["seed"]))
	m.material.set_shader_parameter("long", a.distance_to(b))
	flats.add_child(m)
	return m


func _step_cloths(dt: float) -> void:
	var h := Iso.to_screen(hero.world.x, hero.world.y)
	var near: Array = _near_foes(CLEAR_TO)
	for C in _cloths.duplicate():
		if C["wait"] >= 0.0:
			C["wait"] = float(C["wait"]) - dt
			if C["wait"] < 0.0:
				C["burn"] = 0.02
		if C["burn"] > 0.0:
			_burn_cloth(C, dt)
			if C["node"] == null:
				_cloths.erase(C)
				continue
		var seen: bool = absf(C["px"].x - h.x) < 1000.0 and absf(C["px"].y - h.y) < 620.0
		C["node"].visible = seen
		if not seen:
			continue
		C["mat"].set_shader_parameter("him", Vector4(h.x, h.y - 24.0, 0, 1))
		# (who is under it: a body, and the ground it stands on, against the cloth's own band)
		var L := PackedVector2Array()
		for m in near:
			if L.size() >= HOLES:
				break
			var s := Iso.to_screen(m.world.x, m.world.y) - Vector2(0, 24)
			if _covers(C, s) and s.distance_to(h) > 70.0:
				var alone := true
				for q in L:
					alone = alone and q.distance_squared_to(s) > 600.0
				if alone:
					L.append(s)
		C["mat"].set_shader_parameter("n_holes", L.size())
		if not L.is_empty():
			var n := L.size()
			L.resize(HOLES)
			for k in range(n, HOLES):
				L[k] = Vector2(-1e6, -1e6)
			C["mat"].set_shader_parameter("holes", L)


## Whether a cloth hangs over the screen's point `s` (or within a hand of it).
func _covers(C: Dictionary, s: Vector2) -> bool:
	var a := _on_cloth(C, 0.0)
	var b := _on_cloth(C, 1.0)
	var d := b - a
	var u := Vector2(-(C["b"].y - C["a"].y), C["b"].x - C["a"].x).normalized() * float(C["w"]) / 2.0
	var side := Iso.to_screen(u.x, u.y)
	# (s = a + d t + side v)
	var det := d.x * side.y - d.y * side.x
	if absf(det) < 1.0:
		return false
	var q := s - a
	var t := (q.x * side.y - q.y * side.x) / det
	var v := (d.x * q.y - d.y * q.x) / det
	return t > -0.12 and t < 1.12 and absf(v) < 1.7


## The screen's point `t` along the middle of a cloth, as it hangs (its sway left out).
func _on_cloth(C: Dictionary, t: float) -> Vector2:
	var p: Vector3 = (C["a"] as Vector3).lerp(C["b"], t)
	var k := clampf(float(C["drop"]) * 1.7 - (1.0 - t) * 0.7, 0.0, 1.0)
	return Iso.to_screen(p.x, p.y) - Vector2(0, lerpf(p.z - float(C["sag"]) * 4.0 * t * (1.0 - t), 0.1, k * k) * Z)


## A cloth alight: eaten from its near end; past the half it is let go of, comes down in a slow sheet, and burns on the ground.
func _burn_cloth(C: Dictionary, dt: float) -> void:
	C["burn"] = float(C["burn"]) + dt / 15.0
	if C["burn"] > 0.42 and C["drop"] < 1.0:
		C["drop"] = minf(1.0, float(C["drop"]) + dt / 2.6)
		if C["drop"] >= 1.0:
			main.sfx.play("fire", -8.0)
			for t in [0.2, 0.5]:
				var p: Vector3 = (C["a"] as Vector3).lerp(C["b"], t)
				ignite(Vector2(p.x, p.y), 1.15, CLOTH_BURNS)
	C["mat"].set_shader_parameter("burn", C["burn"])
	C["mat"].set_shader_parameter("drop", C["drop"])
	C["shade"].material.set_shader_parameter("burn", C["burn"])
	C["shade"].material.set_shader_parameter("drop", C["drop"])
	if C["flames"].is_empty():
		for k in 3:
			var f := _flame_pic(k == 1)
			add_child(f)
			C["flames"].append(f)
	var edge := 1.0 - float(C["burn"]) * 1.35
	var u := Vector2(-(C["b"].y - C["a"].y), C["b"].x - C["a"].x).normalized() * float(C["w"])
	for k in 3:
		var f: Sprite2D = C["flames"][k]
		f.position = (_on_cloth(C, clampf(edge - 0.03, 0.0, 1.0)) + Iso.to_screen(u.x, u.y) * (k - 1) * 0.3).round() + Vector2(0, 6)
		f.visible = edge > 0.02 and C["drop"] < 1.0
		_flicker(f, k * 5)
	if randf() < dt * 9.0 and edge > 0.0:
		_ember(_on_cloth(C, edge), 14.0)
	if C["burn"] > 0.82:
		for f in C["flames"]:
			f.queue_free()
		C["node"].queue_free()
		C["shade"].queue_free()
		C["node"] = null


# --- fire ---

const FLAME_FRAMES := 12
func _flame_pic(big: bool) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _flame
	s.centered = false
	s.region_enabled = true
	s.region_rect = Rect2(0, 0, 96, 128) if big else Rect2(0, 128, 48, 64)
	s.offset = Vector2(-48, -122) if big else Vector2(-24, -61)
	return s


func _flicker(s: Sprite2D, k: int) -> void:
	s.region_rect.position.x = s.region_rect.size.x * ((int(_t * 14.0) + k) % FLAME_FRAMES)


func _add_mat() -> CanvasItemMaterial:
	if _add == null:
		_add = CanvasItemMaterial.new()
		_add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return _add


## A lamp's light on the stones: flat steps, torn at their rims as the painter's are.
var _lamp_pic: Texture2D
func _lamplight() -> Texture2D:
	if _lamp_pic == null:
		var n := FastNoiseLite.new()
		n.seed = 5
		n.frequency = 0.045
		var img := Image.create(248, 124, false, Image.FORMAT_RGBA8)
		for y in 124:
			for x in 248:
				var r := Vector2((x + 0.5 - 124.0) / 124.0, (y + 0.5 - 62.0) / 62.0).length() + 0.2 * n.get_noise_2d(x, y * 2.0)
				if r < 0.92:
					img.set_pixel(x, y, Color(1.0, 0.56, 0.24, 0.36 if r < 0.34 else (0.24 if r < 0.62 else 0.11)))
		_lamp_pic = ImageTexture.create_from_image(img)
	return _lamp_pic


func _halo_pic() -> Texture2D:
	var img := Image.create(96, 48, false, Image.FORMAT_RGBA8)
	for y in 48:
		for x in 96:
			var r := Vector2((x + 0.5 - 48.0) / 48.0, (y + 0.5 - 24.0) / 24.0).length() + 0.05 * sin(x * 0.7) * sin(y * 0.9)
			if r < 1.0:
				img.set_pixel(x, y, Color(1.0, 0.5, 0.16, 0.34 if r < 0.42 else (0.2 if r < 0.7 else 0.09)))
	return ImageTexture.create_from_image(img)


## A FIRE ON THE GROUND at `at`, `r` tiles round, `life` seconds: whoever stands in it burns. It takes hold in half a second, so that
## one beside it can step out.
func ignite(at: Vector2, r: float, life: float, along := Vector2.ZERO) -> Dictionary:
	var F := {"at": at, "r": r, "life": life, "t": 0.0, "along": along, "flames": [], "halo": null}
	var g := Sprite2D.new()
	g.texture = _halo
	g.material = _add
	g.position = Iso.to_screen(at.x, at.y)
	g.scale = Vector2.ONE * (r + (1.6 if along != Vector2.ZERO else 0.8)) * 1.5
	flats.add_child(g)
	F["halo"] = g
	var spots: Array = [[Vector2.ZERO, true], [Vector2(0.55, -0.45), false], [Vector2(-0.5, 0.5), false], [Vector2(0.45, 0.5), false]]
	if along != Vector2.ZERO:
		var o := Vector2(along.y, along.x)
		spots = [[along * -0.75, true], [along * 0.8, true], [o * 0.5, false], [along * 1.35 + o * 0.35, false], [along * -1.3 + o * 0.4, false]]
	for q in spots:
		var p: Vector2 = at + q[0] * (r if along == Vector2.ZERO else 1.0)
		var f := _flame_pic(q[1])
		f.position = Iso.to_screen(p.x, p.y)
		stands.add_child(f)
		F["flames"].append(f)
	_fires.append(F)
	return F


func _in_fire(F: Dictionary, p: Vector2, r: float) -> bool:
	if F["t"] < 0.5 or F["t"] > float(F["life"]) - 0.4:
		return false
	var d: Vector2 = p - F["at"]
	if F["along"] != Vector2.ZERO:
		d -= F["along"] * clampf(d.dot(F["along"]), -1.2, 1.2)
	return d.length() < float(F["r"]) + r * 0.5


## (they are of the fire: it does nothing to them)
const FIRES_OWN := ["town_imp", "town_lizard"]


func _step_fires(dt: float) -> void:
	var h := Iso.to_screen(hero.world.x, hero.world.y)
	for F in _fires.duplicate():
		F["t"] = float(F["t"]) + dt
		var left: float = float(F["life"]) - float(F["t"])
		if left <= 0.0:
			for f in F["flames"]:
				f.queue_free()
			F["halo"].queue_free()
			_fires.erase(F)
			continue
		var k := clampf(minf(float(F["t"]) / 0.5, left / 1.2), 0.0, 1.0)
		for i in F["flames"].size():
			var f: Sprite2D = F["flames"][i]
			_flicker(f, i * 5 + int(F["at"].x * 3))
			f.scale = Vector2(0.6 + 0.4 * k, 0.25 + 0.75 * k)
		F["halo"].modulate.a = k * (0.82 + 0.18 * sin(_t * 9.0 + F["at"].x))
		var p := Iso.to_screen(F["at"].x, F["at"].y)
		if absf(p.x - h.x) < 760.0 and absf(p.y - h.y) < 420.0 and randf() < dt * 7.0:
			_ember(p - Vector2(randf_range(-20, 20), 40), 26.0)
	_hurt_t -= dt
	if _hurt_t > 0.0 or _fires.is_empty():
		return
	_hurt_t = 0.5
	if hero.alive and _fires.any(func(F): return _in_fire(F, hero.world, 0.3)):
		hero.hurt_by(hero.max_life * BURN_HIM, "fire", [], {}, null, Vector2.INF, true)
	for m in monsters.list.duplicate():
		if not is_instance_valid(m) or m.dead or m.kind == "vulture" or m.kind in FIRES_OWN or m.has_meta("row_hidden") and m.get_meta("row_hidden"):
			continue
		if _fires.any(func(F): return _in_fire(F, m.world, m.r)):
			if m.held_in and _packs.has(m.pack_id):
				_out(_packs[m.pack_id])
			m.damage(maxf(BURN_THEM, m.max_life * 0.08), "fire", false, false, [], false, true)


## THE MARKET BURNS: begun once he is well into the bazaar and it has come to blows; then from stall to stall, always to one he has
## behind him or well away from him, and up into the cloths over it.
func _market(dt: float) -> void:
	var b: Array = land["bazaar"]
	var h: Vector2 = hero.world
	if not market_lit:
		if fire_held or not Rect2(b[0], b[1], float(b[2]) - float(b[0]), float(b[3]) - float(b[1])).grow(-3.0).has_point(h):
			return
		if not _packs.values().any(func(P): return P["out"] and Rect2(b[0], b[1], b[2] - b[0], b[3] - b[1]).has_point(P["at"])):
			return
		market_lit = true
		_catch_t = 1.0
	for S in _stalls:
		if S.has("spilt"):
			S["spilt"] = float(S["spilt"]) - dt
			if S["spilt"] <= 0.0:
				S.erase("spilt")
				_catch(S, LAMP_BURNS)
	_catch_t -= dt
	if _catch_t > 0.0 or fire_held:
		return
	_catch_t = CATCHES
	var hot: Array = _stalls.filter(func(S): return S["market"] and (S["fire"] != null or S["state"] == 2))
	if hot.filter(func(S): return S["fire"] != null).size() >= AT_ONCE:
		return
	var best = null
	var least := 1e9
	for S in _stalls:
		if not S["market"] or S["state"] == 2 or S["fire"] != null or S.has("spilt"):
			continue
		var d: float = S["at"].distance_to(h)
		if d < 5.6:
			continue
		var on := d
		for o in hot:
			on = minf(on, S["at"].distance_to(o["at"]))
		if on < least:
			least = on
			best = S
	if best != null:
		_catch(best, STALL_BURNS)


func _catch(S: Dictionary, life: float) -> void:
	if S["fire"] != null or S["state"] == 2:
		return
	S["fire"] = ignite(S["at"], 1.05, life, S["along"])
	S["char"] = life * 0.55
	S["whole"] = S["char"]
	if S["at"].distance_to(hero.world) < 18.0:
		main.sfx.play("fire", -4.0)
	for C in _cloths:
		if C["wait"] < 0.0 and C["burn"] == 0.0:
			for t in [0.1, 0.5, 0.9]:
				var p: Vector3 = (C["a"] as Vector3).lerp(C["b"], t)
				if Vector2(p.x, p.y).distance_to(S["at"]) < 4.6:
					C["wait"] = 2.5 + randf() * 2.0
					break
	for w in _wash:
		if w["wait"] < 0.0 and w["burn"] == 0.0 and Geometry2D.get_closest_point_to_segment(S["at"], w["a"], w["b"]).distance_to(S["at"]) < 8.5:
			w["wait"] = 3.0 + randf() * 3.0


func _step_stalls(dt: float) -> void:
	for S in _stalls:
		if S["state"] == 0 and S["props"].any(func(p): return int(p["state"]) != 0):
			_broken(S)
		if S["fire"] != null:
			S["char"] = float(S["char"]) - dt
			if S["state"] != 2:
				_dim(S, smoothstep(0.1, 0.75, 1.0 - float(S["char"]) / float(S["whole"])))
			if S["char"] <= 0.0 and S["state"] != 2:
				_set_stall(S, 2)
				if S["at"].distance_to(hero.world) < 15.0:
					main.sfx.play("break_wood", -9.0)
			if not _fires.has(S["fire"]):
				S["fire"] = null


# --- what flies: spice as fine powder, embers, smoke ---

## A grain: x when, y and z how fast (picture pixels a second), w which colour, and by its tens how it goes: under 10 spice, that hangs
## and drifts; 10 an ember, that rises; 11 smoke.
const GRAIN := """
shader_type canvas_item;
uniform float now = 0.0;
uniform vec3 tones[12];
varying flat vec4 c;
void vertex() {
	// (the clock goes round every 64 s: the renderer keeps these numbers short)
	float t = mod(now - INSTANCE_CUSTOM.x + 1.0, 64.0) - 1.0;
	float k = floor(max(INSTANCE_CUSTOM.w, 0.0));
	float r = fract(INSTANCE_CUSTOM.w);
	bool up = k > 9.5;
	float life = up ? 1.1 + r : 0.5 + 1.5 * r;
	float on = INSTANCE_CUSTOM.w >= 0.0 && t >= 0.0 && t < life ? 1.0 : 0.0;
	bool veil = !up && r > 0.74;
	// (flung out, then held by the air: fast at first, soon hanging, sinking slowly)
	float gone = up ? t : (1.0 - exp(-t * 5.0)) / 5.0;
	vec2 at = INSTANCE_CUSTOM.yz * gone + (up ? vec2(6.0 * sin(t * 5.0 + r * 30.0), 0.0) : vec2(10.0 * t, 16.0 * t * t + (r < 0.3 ? 120.0 * t * t : 0.0)));
	float size = k > 10.5 ? 6.0 : (veil ? 10.0 : (r > 0.5 && !up ? 4.0 : 2.0));
	VERTEX = on * (VERTEX * size + floor(at / 2.0) * 2.0);
	c = vec4(tones[int(k)] * (up ? 1.0 : 0.72 + 0.4 * fract(r * 7.0)), k > 10.5 ? 0.5 * (1.0 - t / life) : (up ? 1.0 : (veil ? 0.4 : (t > life * 0.7 ? 0.5 : 0.95))));
}
void fragment() { COLOR = c; }
"""


func _make_grains() -> void:
	_grains = MultiMesh.new()
	_grains.transform_format = MultiMesh.TRANSFORM_2D
	_grains.use_custom_data = true
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(0, 1), Vector2(1, 1)])
	var q := ArrayMesh.new()
	q.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, a)
	_grains.mesh = q
	_grains.instance_count = GRAINS
	for i in GRAINS:
		_grains.set_instance_custom_data(i, Color(0, 0, 0, -1))
	_born.resize(GRAINS)
	_born.fill(-1.0)
	_grain_mat = _mat(GRAIN)
	var T := PackedVector3Array()
	for c in ["#e0442a", "#ffc020", "#5048d0", "#a01c44", "#7c9c30", "#ff8418", "#f4ece0", "#ffffff", "#ffffff", "#ffffff", "#ffb840", "#2c2440"]:
		var k := Color(c)
		T.append(Vector3(k.r, k.g, k.b))
	_grain_mat.set_shader_parameter("tones", T)
	var n := MultiMeshInstance2D.new()
	n.multimesh = _grains
	n.material = _grain_mat
	add_child(n)


func _grain(s: Vector2, v: Vector2, kind: float, wait := 0.0) -> void:
	_grains.set_instance_transform_2d(_next_grain, Transform2D(0.0, s.round()))
	_grains.set_instance_custom_data(_next_grain, Color(fmod(_t + wait, 64.0), v.x, v.y, kind))
	_born[_next_grain] = _t
	_next_grain = (_next_grain + 1) % GRAINS


## Spice of the colour `c` flung up at `p`, `n` grains of it, the way of the blow.
func powder(p: Vector2, c: int, n: int, away := Vector2.ZERO) -> void:
	var s := Iso.to_screen(p.x, p.y) - Vector2(0, 26)
	var w := Iso.to_screen(away.x, away.y).normalized() * 110.0 if away != Vector2.ZERO else Vector2.ZERO
	for i in n:
		var d := Vector2.from_angle(randf() * TAU) * Vector2(1.0, 0.75) * (80.0 + 460.0 * randf() * randf())
		_grain(s + d * 0.04, d + w + Vector2(0, -150.0 * randf()), c + randf_range(0.02, 0.97), randf() * 0.05)


func _ember(s: Vector2, up: float) -> void:
	_grain(s, Vector2(randf_range(-14, 14), -up - randf() * 50.0), 10.0 + randf_range(0.02, 0.95))
	if randf() < 0.45:
		_grain(s - Vector2(0, 30), Vector2(randf_range(4, 22), -30.0 - randf() * 26.0), 11.0 + randf_range(0.02, 0.95), 0.15)


# --- the lamps' glow ---

const GLOW := """
shader_type canvas_item;
render_mode blend_add;
varying flat vec4 c;
void vertex() { c = INSTANCE_CUSTOM; if (c.z > 0.5) { VERTEX = vec2(0.0); } }
void fragment() {
	float r = length(UV - 0.5) * 2.0;
	float f = 0.86 + 0.09 * sin(TIME * (5.0 + c.x * 4.0) + c.x * 40.0) + 0.05 * sin(TIME * 17.0 + c.x * 90.0);
	COLOR = vec4(1.0, 0.62, 0.24, r < 0.3 * f ? 0.28 : (r < 0.6 * f ? 0.12 : (r < f ? 0.04 : 0.0)));
	COLOR.a *= 1.0 - c.y;
}
"""


func _make_glow() -> void:
	var L: Array = land["glows"]
	var S: Array = land["glow_stalls"]
	_glow_n = L.size()
	_glow = MultiMesh.new()
	_glow.use_custom_data = true
	_glow.mesh = QuadMesh.new()
	_glow.instance_count = L.size() + S.size()
	for i in L.size() + S.size():
		var q: Array = L[i] if i < L.size() else S[i - L.size()]
		_glow.set_instance_transform_2d(i, Transform2D(0.0, Vector2.ONE * (float(q[3]) if q.size() > 3 else 34.0) * 2.0, 0.0, Iso.to_screen(q[0], q[1]) - Vector2(0, float(q[2]) * Z)))
		_glow.set_instance_custom_data(i, Color(fmod(i * 0.618, 1.0), 0, 0, 0))
	var n := MultiMeshInstance2D.new()
	n.multimesh = _glow
	n.material = _mat(GLOW)
	add_child(n)


## (the djinn's) Every lantern further than `r` dots from `at` on the ground is out, the others burn.
func lamps_within(at: Vector2, r: float) -> void:
	var L: Array = land["glows"] + land["glow_stalls"]
	for i in L.size():
		var p := Iso.to_screen(L[i][0], L[i][1])
		if absf(p.x - at.x) > 1700.0 or absf(p.y - at.y) > 1000.0:
			continue
		if i >= _glow_n and int(_stalls[i - _glow_n]["state"]) != 0:
			continue
		lamp(i, ((p - at) * Vector2(1, 1.9)).length() <= r)


func lamp(i: int, on: bool) -> void:
	# (what hung over a stall that is char does not burn again)
	if _gone_out.has(i):
		return
	_glow.set_instance_custom_data(i, Color(fmod(i * 0.618, 1.0), 0, 0.0 if on else 1.0, 0))
	if i >= _glow_n:
		_stalls[i - _glow_n]["light"].visible = on


## (its string burnt through: the lantern lies on the stones, and so does its glow)
func lamp_down(i: int, down: bool) -> void:
	var q: Array = land["glows"][i]
	_glow.set_instance_transform_2d(i, Transform2D(0.0, Vector2.ONE * (float(q[3]) if q.size() > 3 else 34.0) * 2.0, 0.0, Iso.to_screen(q[0], q[1]) - Vector2(0, 9.0 if down else float(q[2]) * Z)))


func _lay_chests(map) -> void:
	var tex: Texture2D = load(COMMON + "chest.png")
	for p in map.props:
		if p["kind"] != "chest":
			continue
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(0, 0, 56, 64)
		s.position = Iso.to_screen(p["x"], p["y"])
		s.offset = Vector2(-28, -48)
		stands.add_child(s)
		_chests[int(p["i"])] = [p, s]


# --- what lives there ---

var _cats: Array = []
var _doves: Array = []
var _wash: Array = []
var _life: Texture2D

## Washing: each piece hangs from the line, swings from its foot, and burns from its foot up. (COLOR: which weave, how it is out of step)
const WASH := """
shader_type canvas_item;
uniform float burn = 0.0;
uniform float weaves = 22.0;
varying flat float which;
varying flat float seed;
varying float turn;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
void vertex() {
	which = floor(COLOR.r * 255.0 + 0.5);
	seed = COLOR.g * 20.0;
	turn = sin(TIME * 1.6 + seed * 3.0) * 0.6 + sin(TIME * 2.7 + seed * 5.0 + UV.x * 1.5) * 0.4;
	VERTEX += vec2(turn * 7.0, -abs(turn) * 2.0) * UV.y * UV.y;
}
void fragment() {
	vec3 c = texture(TEXTURE, vec2((which + 0.06 + UV.x * 0.88) / weaves, 0.1 + UV.y * 0.2 + seed * 0.03)).rgb;
	float l = 0.55 + 0.32 * turn * UV.y + 0.16 * sin(UV.x * 9.0 + seed * 4.0 + turn);
	c *= l < 0.35 ? vec3(0.27, 0.32, 0.66) : (l < 0.62 ? vec3(0.42, 0.5, 0.88) : vec3(0.58, 0.66, 1.0));
	float a = 1.0;
	if (burn > 0.0) {
		float q = UV.y - (1.0 - burn * 1.4) + 0.4 * (vn(vec2(UV.x * 4.0 + seed * 9.0, UV.y * 5.0)) - 0.5);
		a = q > 0.0 ? 0.0 : 1.0;
		c = q > -0.05 ? vec3(1.0, 0.75, 0.3) : (q > -0.11 ? vec3(0.8, 0.28, 0.1) : (q > -0.24 ? vec3(0.12, 0.08, 0.12) : c));
	}
	COLOR = vec4(c, a);
}
"""


func _lay_life() -> void:
	_life = load(COMMON + "life.png")
	for q in land["cats"]:
		var s := _creature(Rect2(0, 0, 48, 48))
		var way := (2 if float(q[4]) < 0.0 else 0) if int(q[3]) == 0 else (3 if float(q[4]) < 0.0 else 1)
		# (it sits looking down at the street; it runs along its wall)
		_cats.append({"node": s, "at": Vector3(q[0], q[1], q[2]), "way": way, "far": absf(q[4]), "run": -1.0, "sit": 1 if _cats.size() % 2 else 0, "k": randf() * 9.0})
	for q in land["pigeons"]:
		for i in 9:
			var s := _creature(Rect2(288, 0, 32, 32))
			var p := Vector2(q[0], q[1]) + Vector2.from_angle(i * 2.4) * (0.35 + 0.33 * sqrt(i)) + Vector2(randf() - 0.5, randf() - 0.5) * 0.3
			_doves.append({"node": s, "at": p, "flock": _doves.size() / 9, "way": randi() % 4, "up": -1.0, "k": randf() * 9.0, "to": Vector2.ZERO})
	var tex: Texture2D = load(COMMON + "cloth.png")
	for n in land["wash"].size():
		var q: Array = land["wash"][n]
		var a := Vector2(q[0], q[1])
		var b := Vector2(q[2], q[3])
		var v := PackedVector2Array()
		var uv := PackedVector2Array()
		var col := PackedColorArray()
		var ix := PackedInt32Array()
		var s := 0.15
		var i := 0
		var u := (b - a).normalized()
		while s < a.distance_to(b) - 0.8:
			var w := 0.55 + 0.35 * fmod(i * 0.618 + n * 0.37, 1.0)
			var long := 0.7 + 0.65 * fmod(i * 0.414 + n * 0.71, 1.0)
			for j in 6:
				for k in 3:
					var p: Vector2 = a + u * (s + w * k / 2.0)
					ix.append_array([] if j == 5 or k == 2 else [v.size(), v.size() + 1, v.size() + 3, v.size() + 1, v.size() + 4, v.size() + 3])
					v.append(Iso.to_screen(p.x, p.y) - Vector2(0, (float(q[4]) - long * j / 5.0) * Z))
					uv.append(Vector2(k / 2.0, j / 5.0))
					col.append(Color(float((i * 5 + n * 3) % 16) / 255.0, fmod(i * 0.377 + n * 0.2, 1.0), 0))
			s += w + 0.12
			i += 1
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = v
		arr[Mesh.ARRAY_TEX_UV] = uv
		arr[Mesh.ARRAY_COLOR] = col
		arr[Mesh.ARRAY_INDEX] = ix
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var m := MeshInstance2D.new()
		m.mesh = mesh
		m.texture = tex
		m.material = _mat(WASH)
		# (its place among what stands: its near end's)
		var y := (maxf(a.x + a.y, b.x + b.y) + 0.6) * Iso.HH
		var holder := Node2D.new()
		holder.position.y = y
		m.position.y = -y
		holder.add_child(m)
		stands.add_child(holder)
		_wash.append({"node": holder, "mat": m.material, "a": a, "b": b, "z": float(q[4]), "burn": 0.0, "wait": -1.0, "flames": []})


func _creature(r: Rect2) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _life
	s.centered = false
	s.region_enabled = true
	s.region_rect = r
	stands.add_child(s)
	return s


func _live(dt: float) -> void:
	var h: Vector2 = hero.world
	# (they look up eight times a second)
	var look := int(_t * 8.0) != int((_t - dt) * 8.0)
	for c in _cats.duplicate():
		var p: Vector3 = c["at"]
		var s: Sprite2D = c["node"]
		if c["run"] < 0.0:
			var px := Vector2(p.x, p.y)
			s.region_rect = Rect2(48.0 * (1 if fmod(_t + c["k"], 3.4) < 0.5 else 0), 48.0 * c["sit"], 48, 48)
			# (a fire near it, and it is off; the hero it only watches)
			if look and _fires.any(func(F): return F["at"].distance_to(px) < 9.0):
				c["run"] = 0.0
		else:
			c["run"] = float(c["run"]) + dt * 5.6
			var d: Vector2 = [Vector2.RIGHT, Vector2.DOWN, Vector2.LEFT, Vector2.UP][c["way"]]
			var k: float = c["run"]
			var over := maxf(0.0, k - float(c["far"]))
			p += Vector3(d.x, d.y, 0) * k + Vector3(0, 0, 1.1 * over - 1.5 * over * over)
			s.region_rect = Rect2(96.0 + 48.0 * (int(k * 2.6) % 4), 48.0 * c["way"], 48, 48)
			# (over the roof's end in one leap, and down behind it)
			if over > 1.5:
				s.queue_free()
				_cats.erase(c)
				continue
		s.position = Vector2((p.x - p.y) * Iso.HW, (p.x + p.y + 1.0) * Iso.HH).round()
		s.offset = Vector2(-24, -36.0 - Iso.HH - roundf(p.z * Z))
	for b in _doves.duplicate():
		var s: Sprite2D = b["node"]
		var at: Vector2 = b["at"]
		if b["up"] < 0.0:
			s.region_rect = Rect2(288.0 + 32.0 * (1 if fmod(_t * 1.7 + b["k"], 1.6) < 0.45 else 0), 48.0 * b["way"], 32, 32)
			s.position = Iso.to_screen(at.x, at.y).round()
			s.offset = Vector2(-16, -24)
			if look and (at.distance_to(h) < 4.6 or _fires.any(func(F): return F["at"].distance_to(at) < 5.0)):
				# (one goes, and they all go, a wing's beat apart)
				for o in _doves:
					if o["flock"] == b["flock"] and o["up"] < 0.0:
						o["up"] = -0.001 if o == b else 0.0
						o["wait"] = randf() * 0.22
						var away: Vector2 = (o["at"] - h).normalized().rotated(randf_range(-0.6, 0.6)) * randf_range(4.5, 6.5)
						o["to"] = away
						o["way"] = (0 if away.x > 0.0 else 2) if absf(away.x) > absf(away.y) else (1 if away.y > 0.0 else 3)
						o["up"] = 0.0
				if at.distance_to(h) < 14.0:
					main.sfx.play("atkSwan", -17.0)
			continue
		if float(b["wait"]) > 0.0:
			b["wait"] = float(b["wait"]) - dt
			continue
		b["up"] = float(b["up"]) + dt
		var t: float = b["up"]
		var p: Vector2 = at + b["to"] * t
		var z := 2.2 * t + 2.6 * t * t
		s.region_rect = Rect2(352.0 + 32.0 * (int(t * 17.0 + b["k"]) % 4), 48.0 * b["way"], 32, 32)
		s.position = Vector2((p.x - p.y) * Iso.HW, (p.x + p.y) * Iso.HH + z * Z).round()
		s.offset = Vector2(-16, -24.0 - roundf(2.0 * z * Z))
		s.modulate.a = 1.0 if t < 1.5 else (0.5 if t < 1.8 else 0.0)
		if t > 1.8:
			s.queue_free()
			_doves.erase(b)
	for w in _wash.duplicate():
		if w["wait"] >= 0.0:
			w["wait"] = float(w["wait"]) - dt
			if w["wait"] < 0.0:
				w["burn"] = 0.02
		if w["burn"] <= 0.0:
			continue
		w["burn"] = float(w["burn"]) + dt / 7.0
		w["mat"].set_shader_parameter("burn", w["burn"])
		if w["flames"].is_empty():
			for k in 4:
				var f := _flame_pic(false)
				w["node"].add_child(f)
				w["flames"].append(f)
		for k in 4:
			var p: Vector2 = (w["a"] as Vector2).lerp(w["b"], (k + 0.5) / 4.0)
			var f: Sprite2D = w["flames"][k]
			f.position = (Iso.to_screen(p.x, p.y) - Vector2(0, (float(w["z"]) - 1.15 * (1.0 - float(w["burn"]))) * Z - 8.0) - Vector2(0, w["node"].position.y)).round()
			_flicker(f, k * 5)
		if randf() < dt * 8.0:
			_ember(Iso.to_screen(w["a"].x, w["a"].y).lerp(Iso.to_screen(w["b"].x, w["b"].y), randf()) - Vector2(0, float(w["z"]) * Z), 20.0)
		if w["burn"] > 0.95:
			w["node"].queue_free()
			_wash.erase(w)


# --- each frame ---

func _process(dt: float) -> void:
	_t += dt
	_grain_mat.set_shader_parameter("now", fmod(_t, 64.0))
	# (the spent ones put away before the clock comes round to them again)
	for i in 60:
		_swept = (_swept + 1) % GRAINS
		if _born[_swept] >= 0.0 and _t - _born[_swept] > 4.0:
			_born[_swept] = -1.0
			_grains.set_instance_custom_data(_swept, Color(0, 0, 0, -1))
	if hero == null or not is_instance_valid(hero) or monsters == null:
		return
	_stream()
	_wait_and_wake(dt)
	_step_stalls(dt)
	_market(dt)
	_step_fires(dt)
	_step_cloths(dt)
	_live(dt)
	_see_through(dt)
	for i in _chests:
		var q: Array = _chests[i]
		if int(q[0]["state"]) != 0:
			q[1].region_rect.position.x = 56.0


# --- the packs (as the open dunes': desert.gd) ---

func _out(P: Dictionary) -> void:
	if P["out"]:
		return
	P["out"] = true
	for m in P["all"]:
		if is_instance_valid(m):
			m.set_meta("row_hidden", false)
			m.held_in = false
	for m in P["all"]:
		if is_instance_valid(m) and not m.dead:
			monsters.wake(m)
			break
	for m in P["all"]:
		if is_instance_valid(m):
			m.wake_up()


## (the djinn is fought: the horde outside his square is gone from sight, and waits; `on` false: as they were)
var _calm := false
func calm(on: bool, at := Vector2.ZERO) -> void:
	_calm = on
	for id in _packs:
		var P: Dictionary = _packs[id]
		if on:
			P["all"] = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
			if P["all"].is_empty():
				continue
			if P["out"]:
				P.erase("rising")
				_rest(P)
			if (P["at"] as Vector2).distance_to(at) < 34.0:
				P["away"] = true
				for m in P["all"]:
					m.set_meta("row_hidden", true)
					m.visible = false
					m.seen = false
		elif P.has("away"):
			P.erase("away")
			for m in P["all"]:
				if is_instance_valid(m):
					m.set_meta("row_hidden", false)
					m.visible = true


func _wait_and_wake(dt: float) -> void:
	if _calm:
		return
	var awake := 0
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.held_in and m.state != "sleep":
			awake += 1
	var h: Vector2 = hero.world
	for id in _packs:
		var P: Dictionary = _packs[id]
		if P["out"]:
			if P.has("rising"):
				_rise(P, dt)
			elif not P["all"].is_empty():
				# (run past and left behind: they give him up, and wait where they are till he comes again)
				var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
				P["all"] = L
				if not L.is_empty() and L.all(func(m): return m.world.distance_squared_to(h) > GIVE_UP * GIVE_UP):
					awake -= L.size()
					_rest(P)
			continue
		var c: Vector2 = P["at"]
		var d := h.distance_to(c)
		if d > 24.0:
			continue
		var how: String = P["how"]
		if how == "under":
			if d < float(WAKE["under"]):
				_erupt(P)
			continue
		var near := 99.0
		for m in P["all"]:
			if is_instance_valid(m):
				near = minf(near, m.world.distance_to(h))
		if near > float(WAKE[how]):
			continue
		# (more than a phone should move at once: those furthest from him rest first; none far enough, these wait)
		if awake + P["all"].size() > AWAKE_MOST:
			awake -= _rest_far(h, awake + P["all"].size() - AWAKE_MOST)
			if awake + P["all"].size() > AWAKE_MOST and near > 4.0:
				continue
		P["out"] = true
		awake += P["all"].size()
		for m in P["all"]:
			if is_instance_valid(m):
				m.held_in = false
		for m in P["all"]:
			if is_instance_valid(m) and not m.dead:
				monsters.wake(m)
				break
		for m in P["all"]:
			if is_instance_valid(m):
				m.wake_up()


## A pack gives him up: held again where its own stand, in plain sight.
func _rest(P: Dictionary) -> void:
	P["out"] = false
	P["how"] = "open"
	var c := Vector2.ZERO
	for m in P["all"]:
		m.state = "sleep"
		m.held_in = true
		c += m.world
	P["at"] = c / maxi(1, P["all"].size())


## The packs furthest behind rest till `n` fewer are awake: only those wholly off his screen. How many.
func _rest_far(h: Vector2, n: int) -> int:
	var out := 0
	var L: Array = _packs.values().filter(func(P): return P["out"] and not P.has("rising") and not P["all"].is_empty())
	for P in L:
		P["all"] = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
		P["near"] = P["all"].reduce(func(v, m): return minf(v, m.world.distance_to(h)), 99.0)
	L.sort_custom(func(a, b): return a["near"] > b["near"])
	for P in L:
		if out >= n or float(P["near"]) < 13.0:
			break
		out += P["all"].size()
		_rest(P)
	return out


## UP OUT OF THE FIRE, round him: the lizards, one after another, each in a burst of embers; a fire left where the first of them came.
func _erupt(P: Dictionary) -> void:
	P["rising"] = 0.0
	var h: Vector2 = hero.world
	var L: Array = P["all"].filter(func(m): return is_instance_valid(m))
	L.sort_custom(func(a, b): return a.world.distance_squared_to(h) < b.world.distance_squared_to(h))
	P["all"] = L
	P["out"] = true
	for i in L.size():
		var m = L[i]
		# (never on top of him: those nearest stand off a step)
		var off: Vector2 = m.world - h
		if off.length() < 2.0:
			m.world = main._free_near(h + (off.normalized() if off.length() > 0.05 else Vector2.RIGHT.rotated(i * 2.4)) * 2.2)
		if i % 4 == 1:
			ignite(m.world, 0.8, 5.0)
	hero.kick(1.2)
	main.sfx.play("explode", -6.0)


const RISE := 0.3
func _rise(P: Dictionary, dt: float) -> void:
	P["rising"] = float(P["rising"]) + dt
	var done := true
	for i in P["all"].size():
		var m = P["all"][i]
		if not is_instance_valid(m) or m.dead or not m.held_in:
			continue
		if float(P["rising"]) < 0.25 + i * 0.06:
			done = false
			continue
		var s := Iso.to_screen(m.world.x, m.world.y)
		for k in 9:
			_grain(s - Vector2(0, 8), Vector2(randf_range(-70, 70), randf_range(-150, -30)), 10.0 + randf_range(0.02, 0.9))
		m.set_meta("row_hidden", false)
		m.face = (hero.world - m.world).normalized()
		m.held_in = false
		m.wake_up()
	if done:
		P.erase("rising")
